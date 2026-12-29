// 검색 로봇에게 주는 주소 목록(sitemap)을 만드는 파일.
// 상품과 카테고리를 데이터베이스에서 읽고, 그 결과를 1시간 동안 다시 쓴다.

import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";
import { prisma } from "@farm-mall/db";
import { isVisibleCategory } from "@/lib/categoryOrder";
import { SITE_URL, buildListPath } from "@/lib/seo";

// 사이트를 공개할 때 한 번만 만들면 새 상품이 빠진 채로 굳는다. 그래서 요청이 올 때 만든다.
// 이렇게 하면 공개 작업 중에 데이터베이스에 연결되지 않아도 실패하지 않는다.
export const dynamic = "force-dynamic";

const ONE_HOUR_SECONDS = 60 * 60;

/**
 * 판매 중인 상품과, 그런 상품이 있는 카테고리를 읽는다. 1시간에 한 번만 실제로 읽는다.
 *
 * 돌려주는 값: categorySlugs - 카테고리 주소 이름 목록, products - 상품 번호와 고친 때 목록
 */
const getSitemapData = unstable_cache(
  async () => {
    const [categories, products] = await Promise.all([
      prisma.category.findMany({
        where: { products: { some: { isActive: true } } },
        select: { name: true, slug: true },
        orderBy: { name: "asc" },
      }),
      prisma.product.findMany({
        // 보이는 옵션이 하나도 없는 상품은 화면이 "없는 주소"로 나오므로 뺀다
        where: { isActive: true, options: { some: { isHidden: false } } },
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return {
      categorySlugs: categories.filter((c) => isVisibleCategory(c.name)).map((c) => c.slug),
      // 저장해 두면 날짜가 글자로 바뀌므로 처음부터 글자로 맞춘다
      products: products.map((p) => ({ id: p.id, updatedAt: p.updatedAt.toISOString() })),
    };
  },
  ["sitemap-data-v1"],
  { revalidate: ONE_HOUR_SECONDS }
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categorySlugs, products } = await getSitemapData();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/guide/jeju-citrus`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/bulk-order`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/orders/lookup`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.1 },
  ];

  const categoryPages: MetadataRoute.Sitemap = categorySlugs.map((slug) => ({
    url: `${SITE_URL}${buildListPath(slug, 1)}`,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/products/${p.id}`,
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...categoryPages, ...productPages];
}
