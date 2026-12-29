import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@farm-mall/db";
import { OptionSelector } from "@/components/OptionSelector";
import { ProductGallery } from "@/components/ProductGallery";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { TrackViewContent } from "@/components/TrackViewContent";
import { auth } from "@/lib/auth";
import { getStorefrontName, sanitizeDescriptionHtml, sanitizeSupplierNoticeText } from "@/lib/productDisplay";
import { RestockSubscribeButton } from "@/components/RestockSubscribeButton";
import {
  buildPageMetadata,
  buildProductDescription,
  buildProductJsonLd,
  getSellablePrices,
  toSafeJsonLdText,
} from "@/lib/seo";
import { getLimitedEventStatus } from "@/lib/limitedEvent";

// 카카오톡/문자/인스타그램 바이오 링크 등으로 상품이 공유될 때 실제 상품 사진·이름·가격이
// 미리보기 카드에 뜨도록 한다(레이아웃 기본값은 사이트 대표 이미지라, 여기서 상품별로 덮어쓴다).
export async function generateMetadata(props: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const product = await prisma.product.findUnique({
    where: { id },
    select: {
      name: true,
      displayName: true,
      thumbnailUrl: true,
      origin: true,
      isActive: true,
      options: { where: { isHidden: false }, select: { sellingPrice: true, isAvailable: true } },
    },
  });
  if (!product) return {};

  return buildPageMetadata({
    title: getStorefrontName(product),
    description: buildProductDescription(
      product.origin,
      getSellablePrices(product.isActive, product.options)
    ),
    path: `/products/${id}`,
    imageUrl: product.thumbnailUrl,
  });
}

export default async function ProductDetailPage(props: PageProps<"/products/[id]">) {
  const { id } = await props.params;

  const [product, session] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { category: true, options: { where: { isHidden: false }, orderBy: { sellingPrice: "asc" } } },
    }),
    auth(),
  ]);

  // 전체품절로 자동 비공개된 상품도 페이지 자체는 보여준다("품절되었습니다" + 재입고 알림
  // 신청 없이 그냥 404로 사라지면 재입고 알림 기능을 쓸 방법이 없다). 옵션이 아예 없던
  // 적 없는(등록 자체가 잘못된) 상품만 진짜 404로 처리한다.
  if (!product || product.options.length === 0) notFound();

  const [isWishlisted, reviews, isRestockSubscribed] = await Promise.all([
    session?.user
      ? prisma.wishlist
          .findUnique({
            where: { userId_productId: { userId: session.user.id, productId: product.id } },
          })
          .then(Boolean)
      : Promise.resolve(false),
    prisma.review.findMany({
      where: { productId: product.id, isHidden: false },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    session?.user
      ? prisma.restockSubscription
          .findUnique({
            where: { userId_productId: { userId: session.user.id, productId: product.id } },
          })
          .then(Boolean)
      : Promise.resolve(false),
  ]);

  const myReview = session?.user
    ? reviews.find((r) => r.userId === session.user!.id)
    : undefined;
  const avgRating =
    reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

  const detailImages =
    product.images.length > 0 ? product.images : product.thumbnailUrl ? [product.thumbnailUrl] : [];
  const thumbnailImages =
    product.thumbnailImages.length > 0
      ? product.thumbnailImages
      : product.thumbnailUrl
        ? [product.thumbnailUrl]
        : [];
  const hasAvailableOption = product.options.some((o) => o.isAvailable);
  const limitedEventStatuses = await Promise.all(
    product.options.map((o) => getLimitedEventStatus(o))
  );
  const displayName = getStorefrontName(product);
  const viewPrices = product.options.map((o) => o.sellingPrice).filter((n) => n > 0);
  const viewMinPrice = viewPrices.length ? Math.min(...viewPrices) : null;
  // 최고집에서 매일 자동으로 가져오는 값이라 "<p></p>" 같은 실질적으로 빈 HTML이 들어올 수 있고,
  // 판매자(우리)만 봐야 할 내부 CS 대응 안내문이 섞여 있을 수 있어 걸러낸 뒤 노출한다.
  const sanitizedDescription = sanitizeDescriptionHtml(product.description);
  const hasMeaningfulDescription = Boolean(sanitizedDescription.replace(/<[^>]*>/g, "").trim());
  const sanitizedSupplierNotice = sanitizeSupplierNoticeText(product.supplierNotice);

  const jsonLd = buildProductJsonLd({
    id: product.id,
    name: displayName,
    origin: product.origin,
    isActive: product.isActive,
    imageUrls: thumbnailImages,
    options: product.options,
    reviewRatings: reviews.map((r) => r.rating),
  });

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      {/* 검색 로봇만 읽는 상품 정보(구조화 데이터). 손님 눈에는 보이지 않는다. */}
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toSafeJsonLdText(jsonLd) }}
        />
      )}
      <TrackViewContent productId={product.id} productName={displayName} value={viewMinPrice} />
      <div className="grid md:grid-cols-2 gap-8">
        <ProductGallery
          images={thumbnailImages}
          alt={displayName}
          soldOut={!hasAvailableOption}
          productId={product.id}
          isWishlisted={isWishlisted}
        />

        <div>
          <div className="flex items-center gap-2 mb-1">
            {product.category && (
              <p className="text-sm text-primary font-medium">{product.category.name}</p>
            )}
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary">
              무료배송
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{displayName}</h1>

          {avgRating !== null && (
            <Link href={`/products/${product.id}/reviews`} className="block text-sm text-amber-500 mb-1 hover:underline">
              ★ {avgRating.toFixed(1)}{" "}
              <span className="text-gray-400">({reviews.length}개 리뷰) 리뷰 보기 →</span>
            </Link>
          )}

          <p className="text-xs text-gray-400 mb-1">
            원산지: {product.origin ?? "상품 상세페이지 참고 (미표기 시 판매자에게 문의)"}
          </p>
          <p className="text-xs text-gray-400 mb-6">배송기간: 결제 확인 후 2~3일 이내 발송</p>

          {sanitizedSupplierNotice && (
            <div className="mb-6 rounded-lg bg-amber-50 text-amber-800 text-xs px-3 py-2.5 whitespace-pre-wrap leading-relaxed">
              {sanitizedSupplierNotice}
            </div>
          )}

          <OptionSelector
            product={{ id: product.id, name: displayName, thumbnailUrl: product.thumbnailUrl }}
            options={product.options.map((o, i) => ({
              id: o.id,
              optionName: o.optionName,
              price: o.sellingPrice,
              compliancePrice: o.compliancePrice,
              isAvailable: o.isAvailable,
              limitedEvent: limitedEventStatuses[i],
            }))}
          />

          {!hasAvailableOption && (
            <RestockSubscribeButton
              productId={product.id}
              isLoggedIn={Boolean(session?.user)}
              initialSubscribed={isRestockSubscribed}
            />
          )}
        </div>
      </div>

      {(detailImages.length > 0 || hasMeaningfulDescription) && (
        <section className="mt-16">
          <h2 className="text-lg font-bold text-gray-900 mb-4">상세정보</h2>
          {hasMeaningfulDescription && (
            <div
              className="max-w-2xl mb-6 text-sm text-gray-700 leading-relaxed [&_p]:mb-3 [&_img]:max-w-full [&_img]:h-auto"
              dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
            />
          )}
          <div className="flex flex-col">
            {detailImages.map((src, i) => (
              <div key={src} className="relative w-full">
                <Image
                  src={src}
                  alt={`${displayName} 상세이미지 ${i + 1}`}
                  width={1000}
                  height={1000}
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="w-full h-auto"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="review" className="mt-16 max-w-2xl scroll-mt-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            상품 리뷰{" "}
            {reviews.length > 0 && <span className="text-gray-400 font-normal">({reviews.length})</span>}
          </h2>
          {reviews.length > 0 && (
            <Link href={`/products/${product.id}/reviews`} className="text-sm text-primary hover:underline">
              리뷰만 보기 →
            </Link>
          )}
        </div>

        {session?.user ? (
          <div className="mb-6">
            <ReviewForm
              productId={product.id}
              existing={myReview ? { rating: myReview.rating, content: myReview.content } : null}
            />
          </div>
        ) : (
          <p className="text-sm text-gray-500 mb-6">
            <Link href={`/login?callbackUrl=/products/${product.id}`} className="text-primary hover:underline">
              로그인
            </Link>{" "}
            후 리뷰를 작성할 수 있습니다.
          </p>
        )}

        <ReviewList reviews={reviews} />
      </section>
    </main>
  );
}
