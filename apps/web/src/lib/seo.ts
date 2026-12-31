// 검색 결과와 공유 카드에 나올 제목, 설명, 대표 주소, 구조화 데이터를 만드는 파일.
// 데이터베이스를 읽지 않고 계산만 한다. 그래서 seo.test.ts에서 바로 시험할 수 있다.

import type { Metadata } from "next";
// 자동 시험(node --test)이 파일을 바로 찾을 수 있게 확장자(.ts)까지 적는다.
import { formatWon } from "./format.ts";

export const SITE_URL = "https://www.singsingkok.co.kr";
export const SITE_NAME = "싱싱콕";
export const HOME_TITLE = "싱싱콕 | 과일·채소·수산물·반찬 쇼핑몰";
export const SITE_DESCRIPTION = "과일, 채소, 수산물, 반찬거리를 한곳에서 만나보세요";

const DEFAULT_SHARE_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME };

interface PriceOption {
  sellingPrice: number;
  isAvailable: boolean;
}

/**
 * 지금 살 수 있는 옵션의 가격만 고른다.
 *
 * 받는 값: isActive - 판매 중인 상품인지, options - 손님에게 보이는 옵션 목록
 * 돌려주는 값: 가격 목록(원). 살 수 있는 옵션이 없으면 빈 목록
 */
export function getSellablePrices(isActive: boolean, options: PriceOption[]): number[] {
  if (!isActive) return [];
  return options
    .filter((option) => option.isAvailable && option.sellingPrice > 0)
    .map((option) => option.sellingPrice);
}

/**
 * 원산지 칸에서 실제 원산지만 꺼낸다.
 * 공급사가 "상세페이지 참조"처럼 안내 글을 넣은 상품이 있어, 그런 값은 모르는 것으로 본다.
 *
 * 받는 값: origin - 원산지 칸의 글(없으면 null)
 * 돌려주는 값: 원산지. 모르면 null
 */
export function getKnownOrigin(origin: string | null): string | null {
  const trimmedOrigin = origin?.trim();
  if (!trimmedOrigin || /참조|참고|상세/.test(trimmedOrigin)) return null;
  return trimmedOrigin;
}

/**
 * 상품의 검색 설명을 만든다. 예: "원산지 제주 · 23,430원부터 · 싱싱콕"
 *
 * 받는 값: origin - 원산지(모르면 null), sellablePrices - 살 수 있는 옵션의 가격 목록
 * 돌려주는 값: 설명 글. 모르는 부분은 뺀다
 */
export function buildProductDescription(origin: string | null, sellablePrices: number[]): string {
  const knownOrigin = getKnownOrigin(origin);
  const parts: string[] = [];
  if (knownOrigin) parts.push(`원산지 ${knownOrigin}`);
  if (sellablePrices.length > 0) parts.push(`${formatWon(Math.min(...sellablePrices))}부터`);

  // 둘 다 모르면 "싱싱콕" 한 낱말만 남아 어색하므로 가게 설명을 쓴다
  if (parts.length === 0) return SITE_DESCRIPTION;

  return [...parts, SITE_NAME].join(" · ");
}

/**
 * 주소의 page 값을 쪽 번호로 바꾼다.
 *
 * 받는 값: rawPage - 주소에 적힌 글자
 * 돌려주는 값: 1 이상의 정수. 숫자가 아니면 1
 */
export function parsePageNumber(rawPage: string | undefined): number {
  const pageNumber = Math.floor(Number(rawPage));
  return Number.isSafeInteger(pageNumber) && pageNumber > 1 ? pageNumber : 1;
}

/**
 * 상품 목록 화면의 대표 주소를 만든다. 광고 꼬리표(utm)처럼 여기서 모르는 값은 들어가지 않는다.
 *
 * 받는 값: categorySlug - 카테고리의 주소 이름(없으면 전체 목록), page - 쪽 번호
 * 돌려주는 값: "/"로 시작하는 주소
 */
export function buildListPath(categorySlug: string | undefined, page: number): string {
  const params = new URLSearchParams();
  if (categorySlug) params.set("category", categorySlug);
  if (page > 1) params.set("page", String(page));
  const queryText = params.toString();
  return queryText ? `/?${queryText}` : "/";
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  imageUrl?: string | null;
  // true면 제목 뒤에 " | 싱싱콕"을 붙이지 않는다. 제목에 이미 가게 이름이 들어 있을 때 쓴다.
  isFullTitle?: boolean;
}

/**
 * 화면 하나의 제목, 설명, 대표 주소, 공유 카드를 한꺼번에 만든다.
 * 공유 카드 정보는 화면에서 일부만 적으면 공통 값이 통째로 사라지므로 매번 전부 채운다.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  imageUrl,
  isFullTitle = false,
}: PageMetadataInput): Metadata {
  const shareImage = imageUrl ? { url: imageUrl } : DEFAULT_SHARE_IMAGE;
  return {
    title: isFullTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      url: path,
      siteName: SITE_NAME,
      title,
      description,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}

/**
 * 네이버와 구글에 "이 사이트의 주인"임을 알리는 값을 만든다.
 *
 * 받는 값: 각 회사에서 받은 확인 값. 비어 있으면 그 회사 것은 화면에 나오지 않는다
 */
export function buildSiteVerification(
  naverCode: string | undefined,
  googleCode: string | undefined
): Metadata["verification"] {
  const naver = naverCode?.trim();
  const google = googleCode?.trim();
  return {
    ...(google ? { google } : {}),
    ...(naver ? { other: { "naver-site-verification": naver } } : {}),
  };
}

interface ProductJsonLdInput {
  id: string;
  name: string;
  origin: string | null;
  isActive: boolean;
  imageUrls: string[];
  options: PriceOption[];
  reviewRatings: number[];
}

/**
 * 검색 로봇이 읽는 상품 정보(구조화 데이터)를 만든다.
 *
 * 돌려주는 값: 상품 정보 묶음. 적을 가격이 하나도 없으면 검색 회사가 오류로 보므로 null
 */
export function buildProductJsonLd(product: ProductJsonLdInput) {
  const sellablePrices = getSellablePrices(product.isActive, product.options);
  const isInStock = sellablePrices.length > 0;
  // 품절이면 화면에 보이는 가격을 "품절" 표시와 함께 알린다
  const shownPrices = isInStock
    ? sellablePrices
    : product.options.map((option) => option.sellingPrice).filter((price) => price > 0);
  if (shownPrices.length === 0) return null;

  const productUrl = `${SITE_URL}/products/${product.id}`;
  const origin = getKnownOrigin(product.origin);
  const ratings = product.reviewRatings;
  const ratingSum = ratings.reduce((sum, rating) => sum + rating, 0);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: productUrl,
    ...(product.imageUrls.length > 0
      ? { image: product.imageUrls.map((imageUrl) => new URL(imageUrl, SITE_URL).href) }
      : {}),
    // "제주"처럼 나라가 아닌 원산지도 있어 나라 전용 칸 대신 자유롭게 적는 칸을 쓴다
    ...(origin
      ? { additionalProperty: [{ "@type": "PropertyValue", name: "원산지", value: origin }] }
      : {}),
    offers: {
      "@type": "AggregateOffer",
      url: productUrl,
      priceCurrency: "KRW",
      lowPrice: Math.min(...shownPrices),
      highPrice: Math.max(...shownPrices),
      offerCount: shownPrices.length,
      availability: isInStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    // 후기가 없는데 별점을 적으면 거짓 정보가 되므로 있을 때만 넣는다
    ...(ratings.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number((ratingSum / ratings.length).toFixed(1)),
            reviewCount: ratings.length,
          },
        }
      : {}),
  };
}

/**
 * 구조화 데이터를 화면에 넣을 글자로 바꾼다.
 * 상품 이름에 "</script>"가 들어 있어도 화면 코드로 실행되지 않게 "<"를 다른 표기로 바꾼다.
 */
export function toSafeJsonLdText(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
