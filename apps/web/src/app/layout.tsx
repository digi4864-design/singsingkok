import type { Metadata, Viewport } from "next";
import { Gowun_Batang, IBM_Plex_Sans_KR } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { CartBadge } from "@/components/CartBadge";
import { AuthHeader } from "@/components/AuthHeader";
import { PwaRegister } from "@/components/PwaRegister";
import { InstallPrompt } from "@/components/InstallPrompt";
import { BottomNav } from "@/components/BottomNav";
import { Logo } from "@/components/Logo";
import { MetaPixel } from "@/components/MetaPixel";
import { prisma } from "@farm-mall/db";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, buildSiteVerification } from "@/lib/seo";

const gowunBatang = Gowun_Batang({
  variable: "--font-gowun-batang",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const plexSansKR = IBM_Plex_Sans_KR({
  variable: "--font-plex-kr",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

// 네이버 서치어드바이저에서 받은 주인 확인 값. 누구나 볼 수 있는 값이라 비밀이 아니다.
// 지우면 네이버 등록이 풀릴 수 있다.
const NAVER_VERIFICATION_CODE = "35708808e3ec483b29ef86aa59beed9081f97e37";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // 검색 회사에서 받은 주인 확인 값. 구글 값은 비어 있으면 화면에 나오지 않는다.
  verification: buildSiteVerification(
    process.env.NAVER_SITE_VERIFICATION || NAVER_VERIFICATION_CODE,
    process.env.GOOGLE_SITE_VERIFICATION
  ),
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
  // 카카오톡/문자/SNS로 링크를 공유했을 때(친구추천 링크, 상품 링크 등) 미리보기 카드가
  // 뜨도록 하는 기본값. 상품 상세페이지는 products/[id]/page.tsx의 generateMetadata가
  // 이 값을 상품별로 덮어써서 실제 상품 사진이 뜨게 한다.
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2F5D3F",
};

// 루트 레이아웃이 DB(StoreSetting)를 조회하므로, 빌드 시 정적 프리렌더링을 시도하지 않도록 강제한다.
export const dynamic = "force-dynamic";
// 참고: DB(Neon)가 싱가포르(ap-southeast-1)인데 Vercel 함수는 기본값인 미국(iad1)에서 실행되고
// 있어 모든 쿼리가 태평양을 왕복한다. Next.js 16에서는 `preferredRegion` route segment config가
// 제거되어 코드로는 리전을 지정할 수 없고, Vercel Pro 플랜의 프로젝트 설정(Function Region)에서만
// 바꿀 수 있다.

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const setting = await prisma.storeSetting.findUnique({ where: { id: "default" } });
  const hasBusinessInfo = Boolean(setting?.businessName && setting?.businessRegistrationNo);

  return (
    <html
      lang="ko"
      className={`${gowunBatang.variable} ${plexSansKR.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <MetaPixel />
        <PwaRegister />
        <CartProvider>
          <InstallPrompt />
          <header className="border-b border-sand">
            <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
              <Link
                href="/"
                className="inline-block shrink-0 active:scale-95 transition-transform"
              >
                <Logo />
              </Link>
              <nav className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-foreground/60 whitespace-nowrap overflow-x-auto">
                <Link href="/wishlist" className="hidden sm:inline hover:text-primary">
                  찜
                </Link>
                <AuthHeader />
                <span className="text-sand">|</span>
                <CartBadge />
              </nav>
            </div>
          </header>
          <div className="flex-1 pb-16 md:pb-0">{children}</div>
          <footer className="border-t border-sand mt-16">
            <div className="max-w-6xl mx-auto px-4 py-8 text-xs text-foreground/50 space-y-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>싱싱콕 · 문의: {setting?.contactPhone ?? "준비 중"}</span>
                <span className="text-sand">|</span>
                <Link href="/orders/lookup" className="hover:text-primary">
                  비회원 주문조회
                </Link>
                <span className="text-sand">|</span>
                <Link href="/terms" className="hover:text-primary">
                  이용약관
                </Link>
                <span className="text-sand">|</span>
                <Link href="/privacy" className="hover:text-primary">
                  개인정보처리방침
                </Link>
              </div>
              {hasBusinessInfo ? (
                <p className="leading-relaxed">
                  {setting!.businessName} · 대표 {setting!.representativeName} · 사업자등록번호{" "}
                  {setting!.businessRegistrationNo}
                  {setting!.mailOrderSalesNo ? ` · 통신판매업신고 ${setting!.mailOrderSalesNo}` : ""}
                  {setting!.businessAddress ? ` · ${setting!.businessAddress}` : ""}
                </p>
              ) : (
                <p>사업자 정보 등록 예정</p>
              )}
            </div>
          </footer>
          <BottomNav />
        </CartProvider>
      </body>
    </html>
  );
}
