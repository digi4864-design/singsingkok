// seo.ts의 계산이 맞는지 확인하는 자동 시험. 실행: npm test -w web

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SITE_DESCRIPTION,
  buildListPath,
  buildPageMetadata,
  buildProductDescription,
  buildProductJsonLd,
  buildSiteVerification,
  getSellablePrices,
  parsePageNumber,
  toSafeJsonLdText,
} from "./seo.ts";

const sampleProduct = {
  id: "sample",
  name: "시험 귤",
  origin: "제주",
  isActive: true,
  imageUrls: ["https://example.com/a.jpg", "/products/b.jpg"],
  options: [
    { sellingPrice: 30000, isAvailable: true },
    { sellingPrice: 20000, isAvailable: true },
    { sellingPrice: 10000, isAvailable: false },
  ],
  reviewRatings: [] as number[],
};

test("살 수 있는 옵션의 가격만 고른다", () => {
  assert.deepEqual(getSellablePrices(true, sampleProduct.options), [30000, 20000]);
  assert.deepEqual(getSellablePrices(true, [{ sellingPrice: 0, isAvailable: true }]), []);
  assert.deepEqual(getSellablePrices(false, sampleProduct.options), []);
});

test("상품 설명에서 모르는 부분은 뺀다", () => {
  assert.equal(buildProductDescription("제주", [25560, 23430]), "원산지 제주 · 23,430원부터 · 싱싱콕");
  assert.equal(buildProductDescription(null, [23430]), "23,430원부터 · 싱싱콕");
  assert.equal(buildProductDescription("제주", []), "원산지 제주 · 싱싱콕");
  assert.equal(buildProductDescription("  ", []), SITE_DESCRIPTION);
});

test("쪽 번호는 1 이상의 정수로 바꾼다", () => {
  assert.equal(parsePageNumber("3"), 3);
  for (const wrongValue of [undefined, "", "0", "-2", "abc", "Infinity"]) {
    assert.equal(parsePageNumber(wrongValue), 1);
  }
  assert.equal(parsePageNumber("2.7"), 2);
});

test("목록의 대표 주소에는 카테고리와 2쪽부터의 쪽 번호만 들어간다", () => {
  assert.equal(buildListPath(undefined, 1), "/");
  assert.equal(buildListPath("국내과일", 1), "/?category=%EA%B5%AD%EB%82%B4%EA%B3%BC%EC%9D%BC");
  assert.equal(buildListPath("gift", 2), "/?category=gift&page=2");
});

test("상품 사진이 없으면 공유 카드에 가게 그림을 쓴다", () => {
  const input = { title: "시험 귤", description: "설명", path: "/products/sample" };
  assert.match(JSON.stringify(buildPageMetadata(input).openGraph), /og-image\.png/);
  const withPhoto = buildPageMetadata({ ...input, imageUrl: "https://example.com/a.jpg" });
  assert.doesNotMatch(JSON.stringify(withPhoto), /og-image\.png/);
});

test("주인 확인 값이 비어 있으면 아무것도 만들지 않는다", () => {
  assert.deepEqual(buildSiteVerification(undefined, " "), {});
  assert.deepEqual(buildSiteVerification("naver-code", "google-code"), {
    google: "google-code",
    other: { "naver-site-verification": "naver-code" },
  });
});

test("구조화 데이터에 살 수 있는 옵션의 가격 범위와 원산지가 들어간다", () => {
  const data = buildProductJsonLd(sampleProduct);
  assert.ok(data);
  assert.equal(data.offers.lowPrice, 20000);
  assert.equal(data.offers.highPrice, 30000);
  assert.equal(data.offers.offerCount, 2);
  assert.equal(data.offers.availability, "https://schema.org/InStock");
  assert.equal(data.additionalProperty?.[0].value, "제주");
  assert.deepEqual(data.image, [
    "https://example.com/a.jpg",
    "https://www.singsingkok.co.kr/products/b.jpg",
  ]);
});

test("품절이거나 판매를 멈춘 상품은 품절로 알린다", () => {
  const soldOutOptions = sampleProduct.options.map((option) => ({ ...option, isAvailable: false }));
  const soldOut = buildProductJsonLd({ ...sampleProduct, options: soldOutOptions });
  const stopped = buildProductJsonLd({ ...sampleProduct, isActive: false });
  assert.equal(soldOut?.offers.availability, "https://schema.org/OutOfStock");
  assert.equal(stopped?.offers.availability, "https://schema.org/OutOfStock");
});

test("적을 가격이 없으면 구조화 데이터를 만들지 않는다", () => {
  assert.equal(buildProductJsonLd({ ...sampleProduct, options: [] }), null);
});

test("별점은 실제 후기가 있을 때만 들어간다", () => {
  assert.equal("aggregateRating" in buildProductJsonLd(sampleProduct)!, false);
  const reviewed = buildProductJsonLd({ ...sampleProduct, reviewRatings: [5, 4, 4] });
  assert.deepEqual(reviewed?.aggregateRating, {
    "@type": "AggregateRating",
    ratingValue: 4.3,
    reviewCount: 3,
  });
});

test("상품 이름에 <가 있어도 화면 코드로 실행되지 않는다", () => {
  const name = "</script><script>alert(1)</script>";
  const text = toSafeJsonLdText({ name });
  assert.equal(text.includes("<"), false);
  assert.equal(JSON.parse(text).name, name);
});

test("원산지 칸에 안내 글이 들어 있으면 원산지를 빼고 만든다", () => {
  for (const origin of ["상세페이지 참조", "상품 상세 참고"]) {
    assert.equal(buildProductDescription(origin, [12000]), "12,000원부터 · 싱싱콕");
    assert.equal("additionalProperty" in buildProductJsonLd({ ...sampleProduct, origin })!, false);
  }
});
