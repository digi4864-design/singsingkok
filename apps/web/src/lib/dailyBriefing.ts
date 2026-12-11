import { prisma } from "@farm-mall/db";
import { getStorefrontName } from "@/lib/productDisplay";

// 마케팅팀·CS팀 예약 에이전트가 매일 아침 확인하는 요약 데이터.
// /api/admin/daily-briefing(관리자 직접 조회용)와 /api/cron/publish-briefing(깃허브 저장소에
// 스냅샷을 기록해 예약 에이전트 샌드박스의 아웃바운드 차단을 우회하는 용도) 양쪽에서 공유한다.
export async function getDailyBriefingData() {
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const since3d = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

  const [newProducts, featuredProducts, setting, lowRatedReviews, returnRequests, instagramPendingCount] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, createdAt: { gte: since24h } },
      select: {
        id: true,
        name: true,
        displayName: true,
        thumbnailUrl: true,
        createdAt: true,
        options: { where: { isHidden: false }, select: { sellingPrice: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      select: {
        id: true,
        name: true,
        displayName: true,
        thumbnailUrl: true,
        createdAt: true,
        options: { where: { isHidden: false }, select: { sellingPrice: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    prisma.storeSetting.findUnique({ where: { id: "default" } }),
    prisma.review.findMany({
      where: { rating: { lte: 2 }, isHidden: false, createdAt: { gte: since7d } },
      include: { product: { select: { name: true, displayName: true } }, user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.order.findMany({
      where: { status: "RETURN_REQUESTED" },
      select: { id: true, orderNo: true, recipientName: true, returnReason: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 20,
    }),
    // /admin/instagram에서 관리자 승인을 기다리는 상품 수(신상품 3일 이내 또는 베스트 지정,
    // 아직 게시 안 한 것). 예약 에이전트가 매일 브리핑에 리마인드 문구로 포함시킨다.
    prisma.product.count({
      where: {
        isActive: true,
        thumbnailUrl: { not: null },
        instagramPostedAt: null,
        OR: [{ createdAt: { gte: since3d } }, { isFeatured: true }],
      },
    }),
  ]);

  function cardData(p: (typeof newProducts)[number]) {
    const prices = p.options.map((o) => o.sellingPrice).filter((n) => n > 0);
    return {
      id: p.id,
      name: getStorefrontName(p),
      thumbnailUrl: p.thumbnailUrl,
      minPrice: prices.length ? Math.min(...prices) : null,
      url: `https://www.singsingkok.co.kr/products/${p.id}`,
    };
  }

  return {
    date: new Date().toISOString().slice(0, 10),
    marketing: {
      newProductsLast24h: newProducts.map(cardData),
      featuredProducts: featuredProducts.map(cardData),
      promoBanner: {
        enabled: setting?.promoBannerEnabled ?? false,
        text: setting?.promoBannerText ?? null,
        link: setting?.promoBannerLink ?? null,
      },
      instagramPendingCount,
      instagramAdminUrl: "https://www.singsingkok.co.kr/admin/instagram",
    },
    cs: {
      lowRatedReviewsLast7d: lowRatedReviews.map((r) => ({
        id: r.id,
        productName: r.product.displayName ?? r.product.name,
        rating: r.rating,
        content: r.content,
        userName: r.user.name ?? "구매자",
        createdAt: r.createdAt,
      })),
      returnRequests: returnRequests.map((o) => ({
        orderId: o.id,
        orderNo: o.orderNo,
        recipientName: o.recipientName,
        returnReason: o.returnReason,
        updatedAt: o.updatedAt,
        adminUrl: `https://www.singsingkok.co.kr/admin/orders/${o.id}`,
      })),
    },
  };
}
