import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@farm-mall/db";
import { ProductCard } from "@/components/ProductCard";
import { PromoBanner } from "@/components/PromoBanner";
import { PromoPopup } from "@/components/PromoPopup";
import { BulkOrderBanner } from "@/components/BulkOrderBanner";
import { SearchInput } from "@/components/SearchInput";
import { getStorefrontName } from "@/lib/productDisplay";
import { auth } from "@/lib/auth";
import { getHomepageSharedData } from "@/lib/homepageData";
import {
  HOME_TITLE,
  SITE_DESCRIPTION,
  SITE_NAME,
  buildListPath,
  buildPageMetadata,
  parsePageNumber,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

interface HomePageProps {
  searchParams: Promise<{ category?: string; q?: string; page?: string; focus?: string }>;
}

// 첫 화면, 카테고리, 검색 결과가 모두 이 파일을 쓰므로 주소에 따라 제목과 설명을 나눈다.
// layout.tsx의 " | 싱싱콕" 붙이기는 하위 폴더의 화면에만 적용되므로 여기서는 직접 붙인다.
export async function generateMetadata({ searchParams }: HomePageProps): Promise<Metadata> {
  const { category: categorySlug, q, page: pageRaw } = await searchParams;

  // 검색 결과 화면은 검색어마다 끝없이 생기므로 검색 사이트에 넣지 않는다
  if (q) {
    return { title: `상품 검색 | ${SITE_NAME}`, robots: { index: false, follow: true } };
  }

  const path = buildListPath(categorySlug, parsePageNumber(pageRaw));
  if (!categorySlug) {
    return buildPageMetadata({ title: HOME_TITLE, description: SITE_DESCRIPTION, path, isFullTitle: true });
  }

  const { categories } = await getHomepageSharedData();
  const category = categories.find((c) => c.slug === categorySlug);
  // 없는 카테고리 주소는 빈 화면이라 검색 사이트에 넣지 않는다
  if (!category) return { robots: { index: false, follow: true } };

  return buildPageMetadata({
    title: `${category.name} | ${SITE_NAME}`,
    description: `싱싱콕에서 판매하는 ${category.name} 상품과 가격을 한눈에 보고 고르세요.`,
    path,
    isFullTitle: true,
  });
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { category: categorySlug, q, page: pageRaw, focus } = await searchParams;
  const page = parsePageNumber(pageRaw);
  const shouldFocusSearch = focus === "search";

  const where = {
    isActive: true,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { displayName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const session = await auth();
  const isDefaultView = !categorySlug && !q && page === 1;

  // 카테고리/추천상품/카테고리별 섹션/리뷰통계/배너설정은 모든 방문자에게 동일한 데이터라
  // 90초간 캐시된 값을 재사용한다(lib/homepageData.ts). 회원별로 달라지는 찜/포인트·쿠폰
  // 상태만 매 요청마다 새로 조회한다. 상품이 늘어날수록 무제한 조회가 느려지는 문제 때문에
  // 카테고리마다 개수를 제한해서 가져온다 — id IN (...) 목록으로 한 번에 묶는 방식도
  // 시도해봤는데 오히려 더 느려서 카테고리별 병렬 쿼리 방식을 유지한다.
  const [shared, products, totalCount, wishlistedIds, currentUser] = await Promise.all([
    getHomepageSharedData(),
    // 기본(전체) 화면에서는 카테고리별 섹션으로 대체 노출하므로, 검색/카테고리 필터/페이지네이션이
    // 실제로 걸려있을 때만 이 평면 목록 쿼리를 사용한다.
    isDefaultView
      ? Promise.resolve([])
      : prisma.product.findMany({
          where,
          // description 등 무거운 필드(최고집 원본에 이미지가 base64로 박혀 최대 9MB)까지
          // 딸려오지 않도록 카드 렌더링에 실제로 쓰는 필드만 select한다.
          select: {
            id: true,
            name: true,
            displayName: true,
            thumbnailUrl: true,
            options: { where: { isHidden: false }, select: { sellingPrice: true, compliancePrice: true, isAvailable: true } },
          },
          orderBy: { updatedAt: "desc" },
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
        }),
    isDefaultView ? Promise.resolve(0) : prisma.product.count({ where }),
    session?.user
      ? prisma.wishlist.findMany({ where: { userId: session.user.id }, select: { productId: true } })
      : Promise.resolve([]),
    session?.user
      ? prisma.user.findUnique({
          where: { id: session.user.id },
          select: { hasFirstPurchaseCoupon: true, firstPurchaseCouponUsed: true },
        })
      : Promise.resolve(null),
  ]);

  const { categories, featuredProducts, setting, categorySections } = shared;
  const reviewStats = new Map(shared.reviewStatsEntries);
  // 히어로 문구가 "사과만 팔던 사장님" 창업 스토리라, 그때그때 바뀌는 제철 베스트 순서에
  // 휘둘리지 않고 사과 사진만 쓴다. 사과가 없으면 사진을 아예 보여주지 않는다
  // (다른 상품 사진이 설명 없이 나오면 이야기와 맞지 않는다).
  // "시나노골드"처럼 품종명만 쓰고 "사과"라는 글자가 안 들어간 상품도 있어 품종명 몇 개를
  // 같이 체크한다 - 글자 하나만 보면 그 상품이 품절돼 제철목록에서 빠질 때 히어로 사진이
  // 엉뚱한 상품(예: 복숭아)으로 바뀌어버리는 문제가 실제로 있었다.
  const APPLE_KEYWORDS = ["사과", "홍로", "시나노", "부사", "감홍", "아오리"];
  const heroImage =
    featuredProducts.find((p) => APPLE_KEYWORDS.some((k) => p.name.includes(k)) && p.thumbnailUrl)
      ?.thumbnailUrl ?? null;

  const firstPurchaseCouponEligible = Boolean(
    currentUser?.hasFirstPurchaseCoupon && !currentUser?.firstPurchaseCouponUsed
  );

  const wishlistedSet = new Set(wishlistedIds.map((w) => w.productId));
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function toCardData(p: { id: string; name: string; displayName: string | null; thumbnailUrl: string | null; options: { sellingPrice: number; compliancePrice: number | null; isAvailable: boolean }[] }) {
    const availableOptions = p.options.filter((o) => o.isAvailable);
    const priceSource = availableOptions.length > 0 ? availableOptions : p.options;
    const cheapest =
      priceSource.length > 0
        ? priceSource.reduce((min, o) => (o.sellingPrice < min.sellingPrice ? o : min))
        : null;
    return {
      id: p.id,
      name: getStorefrontName(p),
      minPrice: cheapest?.sellingPrice ?? null,
      compareAtPrice: cheapest?.compliancePrice ?? null,
      hasAvailableOption: availableOptions.length > 0,
      thumbnailUrl: p.thumbnailUrl,
      isWishlisted: wishlistedSet.has(p.id),
      avgRating: reviewStats.get(p.id)?.avgRating,
      reviewCount: reviewStats.get(p.id)?.count,
    };
  }

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (categorySlug) params.set("category", categorySlug);
    if (q) params.set("q", q);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }

  return (
    <>
      {setting?.promoBannerEnabled &&
        setting.promoBannerText &&
        // 신규가입 유도 배너는 이미 로그인한 회원에게는 의미가 없으니 숨긴다.
        !(setting.promoBannerLink === "/signup" && session?.user) && (
          <PromoBanner text={setting.promoBannerText} link={setting.promoBannerLink} />
        )}
      {firstPurchaseCouponEligible && (
        <PromoBanner text="🎁 첫구매 감사 쿠폰 5,000원이 기다리고 있어요! (5만원 이상 구매 시 결제창에서 사용)" link={null} />
      )}
      {setting?.bulkOrderBannerEnabled && <BulkOrderBanner />}
      {/* 검색하러 온 손님에게는 혜택 창이 검색칸을 가리지 않게 띄우지 않는다 */}
      {isDefaultView && !shouldFocusSearch && <PromoPopup isLoggedIn={Boolean(session?.user)} />}
      {isDefaultView && (
        <section className="bg-forest">
          <div className="max-w-6xl mx-auto px-4 py-14 md:py-16 flex flex-col md:flex-row items-center gap-10 md:gap-14">
            <div className="flex-1 flex flex-col gap-4 md:gap-5">
              <h1 className="font-serif font-bold text-3xl md:text-[2.75rem] leading-snug text-background whitespace-pre-line">
                {"쿠팡에서 사과만 팔던 사장님이,\n작은 시장을 차렸습니다"}
              </h1>
              <p className="text-lg text-[#C9D2C2]">과일부터 반찬거리까지, 한곳에서 편하게 고르세요</p>
            </div>
            {heroImage && (
              <div className="relative w-full md:w-[380px] h-56 md:h-72 rounded-2xl overflow-hidden shrink-0">
                <Image src={heroImage} alt="" fill sizes="(max-width: 768px) 100vw, 380px" className="object-cover" />
              </div>
            )}
          </div>
        </section>
      )}
      <main className="max-w-6xl mx-auto px-4 py-8">
      <form action="/" className="mb-6 flex gap-2 max-w-md">
        {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
        <SearchInput defaultValue={q} shouldFocus={shouldFocusSearch} />
        <button
          type="submit"
          className="px-4 py-2 text-sm rounded-lg border border-sand hover:border-primary active:scale-95 transition-transform"
        >
          검색
        </button>
      </form>

      {/* 전체·카테고리·쪽 번호는 Link 대신 a를 쓴다. 같은 첫 화면 주소에서 ? 뒤만 바뀌면
          화면 제목과 대표 주소가 앞 화면 것으로 남아, 화면을 새로 열어야 맞게 나온다. */}
      <nav className="flex flex-wrap gap-6 mb-8 border-b border-sand overflow-x-auto">
        <a
          href={q ? `/?q=${encodeURIComponent(q)}` : "/"}
          className={`pb-3 -mb-px text-[15px] whitespace-nowrap border-b-2 transition-colors ${
            !categorySlug
              ? "border-primary text-primary font-semibold"
              : "border-transparent text-foreground/60 hover:text-foreground"
          }`}
        >
          전체
        </a>
        {categories.map((c) => (
          <a
            key={c.id}
            href={`/?category=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={`pb-3 -mb-px text-[15px] whitespace-nowrap border-b-2 transition-colors ${
              categorySlug === c.slug
                ? "border-primary text-primary font-semibold"
                : "border-transparent text-foreground/60 hover:text-foreground"
            }`}
          >
            {c.name}
          </a>
        ))}
      </nav>

      {isDefaultView && featuredProducts.length > 0 && (
        <section className="mb-10">
          <h2 className="font-serif text-xl font-bold text-foreground mb-4">
            싱싱콕 추천 상품
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={toCardData(p)} />
            ))}
          </div>
        </section>
      )}

      {isDefaultView ? (
        categorySections.every((s) => s.products.length === 0) && featuredProducts.length === 0 ? (
          <p className="text-center text-gray-400 py-24">
            아직 등록된 상품이 없습니다.{" "}
            <Link href="/admin/products/import" className="text-primary hover:underline">
              상품 업로드하러 가기
            </Link>
          </p>
        ) : (
          categorySections.map(
            ({ category, products: sectionProducts }) =>
              sectionProducts.length > 0 && (
                <section key={category.id} className="mb-10">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-xl font-bold text-foreground">
                      {category.name}
                    </h2>
                    <a
                      href={`/?category=${category.slug}`}
                      className="text-sm text-foreground/40 hover:text-primary"
                    >
                      더보기 →
                    </a>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {sectionProducts.map((p) => (
                      <ProductCard key={p.id} product={toCardData(p)} />
                    ))}
                  </div>
                </section>
              )
          )
        )
      ) : products.length === 0 ? (
        <p className="text-center text-gray-400 py-24">
          {q ? `"${q}"에 대한 검색 결과가 없습니다.` : "해당 카테고리에 등록된 상품이 없습니다."}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={toCardData(p)} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-2 mt-10">
              <a
                href={pageHref(Math.max(1, page - 1))}
                aria-disabled={page <= 1}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-transform active:scale-95 ${
                  page <= 1
                    ? "border-gray-200 text-gray-300 pointer-events-none"
                    : "border-gray-300 text-gray-600 hover:border-primary"
                }`}
              >
                이전
              </a>
              <span className="text-sm text-gray-500">
                {page} / {totalPages}
              </span>
              <a
                href={pageHref(Math.min(totalPages, page + 1))}
                aria-disabled={page >= totalPages}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-transform active:scale-95 ${
                  page >= totalPages
                    ? "border-gray-200 text-gray-300 pointer-events-none"
                    : "border-gray-300 text-gray-600 hover:border-primary"
                }`}
              >
                다음
              </a>
            </nav>
          )}
        </>
      )}
      </main>
    </>
  );
}
