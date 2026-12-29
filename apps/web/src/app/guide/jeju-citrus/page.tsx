// 한라봉, 천혜향, 레드향을 한 표에서 비교하고 상품으로 갈 수 있는 안내 화면.
// 품종 설명은 아래 목록에 적고, 사진·가격·재고는 열 때마다 데이터베이스에서 읽는다.

import Image from "next/image";
import Link from "next/link";
import { prisma } from "@farm-mall/db";
import { formatWon } from "@/lib/format";
import { buildPageMetadata, getSellablePrices } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "한라봉·천혜향·레드향 비교",
  description: "한라봉, 천혜향, 레드향의 모양과 맛, 나오는 때를 비교하고 지금 가격을 확인하세요.",
  path: "/guide/jeju-citrus",
});

// 다른 상품으로 바꾸려면 productId(상품 주소의 마지막 부분)를 바꾼다.
// photoNumber는 상품 사진 중 몇 번째를 쓸지 정한다. 한라봉의 첫 사진은 포장 상자라서
// 볼록한 꼭지가 잘 보이는 4번째 사진을 쓴다.
const VARIETIES = [
  {
    name: "한라봉",
    productId: "cmy24fa7u0098l007tpe5omek",
    photoNumber: 4,
    shape: "꼭지가 봉우리처럼 볼록",
    taste: "새콤달콤하고 향이 진함",
    season: "1~3월",
  },
  {
    name: "천혜향",
    productId: "cmxqohf83000bl4083nhcvvh3",
    photoNumber: 1,
    shape: "납작하고 껍질이 매끄럽고 얇음",
    taste: "신맛이 적고 순하며 과즙이 많음",
    season: "2~3월",
  },
  {
    name: "레드향",
    productId: "cmxqohf6l0002l40806ee61hd",
    photoNumber: 1,
    shape: "납작하고 껍질과 속에 붉은빛",
    taste: "신맛이 적고 알맹이가 굵음",
    season: "1~2월",
  },
];

const ROW_HEADER_CLASS = "py-3 pr-1 text-left align-top text-xs font-medium text-foreground/60";
const CELL_CLASS = "px-1.5 py-3 align-top";

/**
 * 세 품종의 상품을 읽어 품종 설명과 합친다.
 *
 * 돌려주는 값: 품종 설명에 thumbnailUrl(사진)과 minPrice(가장 싼 가격)를 더한 목록.
 *             상품이 없거나 내려갔거나 품절이면 minPrice가 null이다
 */
async function getVarietiesWithPrice() {
  const products = await prisma.product.findMany({
    where: { id: { in: VARIETIES.map((variety) => variety.productId) } },
    select: {
      id: true,
      thumbnailUrl: true,
      thumbnailImages: true,
      isActive: true,
      options: { where: { isHidden: false }, select: { sellingPrice: true, isAvailable: true } },
    },
  });

  return VARIETIES.map((variety) => {
    const product = products.find((p) => p.id === variety.productId);
    const sellablePrices = product ? getSellablePrices(product.isActive, product.options) : [];
    return {
      ...variety,
      // 정한 번호의 사진이 없으면 대표 사진을 쓴다
      thumbnailUrl: product?.thumbnailImages[variety.photoNumber - 1] ?? product?.thumbnailUrl ?? null,
      minPrice: sellablePrices.length > 0 ? Math.min(...sellablePrices) : null,
    };
  });
}

export default async function JejuCitrusGuidePage() {
  const varieties = await getVarietiesWithPrice();

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-serif text-2xl font-bold text-foreground mb-2">
        한라봉, 천혜향, 레드향은 어떻게 다를까요?
      </h1>
      <p className="text-[15px] text-foreground/70 mb-6">
        이름은 헷갈려도, 모양을 보면 고르기 쉬워요.
      </p>

      {/* 칸 너비를 고정해 휴대폰에서도 세 품종이 한 화면에 나란히 보이게 한다 */}
      <table className="w-full table-fixed border-collapse text-[13px] sm:text-[15px] leading-normal text-foreground">
        <colgroup>
          <col className="w-11 sm:w-24" />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <td />
            {varieties.map((variety) => (
              <th key={variety.name} scope="col" className="px-1.5 pb-3 text-left align-top">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-sand mb-2">
                  {variety.thumbnailUrl && (
                    <Image
                      src={variety.thumbnailUrl}
                      alt={`${variety.name} 상품 사진`}
                      fill
                      sizes="(max-width: 768px) 30vw, 220px"
                      className="object-cover"
                    />
                  )}
                </div>
                <span className="font-serif text-lg font-bold">{variety.name}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-sand">
            <th scope="row" className={ROW_HEADER_CLASS}>모양</th>
            {varieties.map((variety) => (
              <td key={variety.name} className={CELL_CLASS}>{variety.shape}</td>
            ))}
          </tr>
          <tr className="border-t border-sand">
            <th scope="row" className={ROW_HEADER_CLASS}>맛</th>
            {varieties.map((variety) => (
              <td key={variety.name} className={CELL_CLASS}>{variety.taste}</td>
            ))}
          </tr>
          <tr className="border-t border-sand">
            <th scope="row" className={ROW_HEADER_CLASS}>나오는 때</th>
            {varieties.map((variety) => (
              <td key={variety.name} className={CELL_CLASS}>{variety.season}</td>
            ))}
          </tr>
          <tr className="border-t border-sand">
            <th scope="row" className={ROW_HEADER_CLASS}>지금 가격</th>
            {varieties.map((variety) => (
              <td key={variety.name} className={CELL_CLASS}>
                {variety.minPrice !== null ? (
                  <>
                    <p className="font-bold text-gold mb-2">{formatWon(variety.minPrice)}부터</p>
                    <Link
                      href={`/products/${variety.productId}`}
                      aria-label={`${variety.name} 상품 보기`}
                      className="flex min-h-11 items-center justify-center rounded-lg bg-primary text-white font-medium hover:bg-primary-hover active:scale-95 transition-transform"
                    >
                      상품 보기
                    </Link>
                  </>
                ) : (
                  <p className="text-foreground/60">지금은 판매하지 않아요</p>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      <p className="mt-6 text-xs text-foreground/60 leading-relaxed">
        맛은 일반적인 품종 특징이며 상품마다 다를 수 있어요.
        <br />
        출처: 모양과 맛은{" "}
        <a href="https://v.daum.net/v/20250322080026279" className="underline hover:text-primary">
          아이뉴스24(2025-03-22)
        </a>
        , 나오는 때는{" "}
        <a
          href="https://www.rda.go.kr/middlePopOpenPopNongsaroDBView.do?no=1825"
          className="underline hover:text-primary"
        >
          농촌진흥청 농사로
        </a>
      </p>
    </main>
  );
}
