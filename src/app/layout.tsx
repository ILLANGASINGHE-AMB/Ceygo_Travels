import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { getDatabase } from "@/lib/db";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#043D4D",
};

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getDatabase();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ceygotravel.com";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${settings.brandName} — ${settings.tagline}`,
      template: settings.seoTitleTemplate || "%s | CeyGo Travels",
    },
    description: settings.seoDefaultDescription,
    keywords: settings.seoKeywords,
    icons: {
      icon: settings.logoUrl || "/images/logo-tp.png",
      apple: settings.logoUrl || "/images/logo-tp.png",
    },
    openGraph: {
      type: "website",
      siteName: settings.brandName,
      title: `${settings.brandName} — ${settings.tagline}`,
      description: settings.seoDefaultDescription,
      images: [
        {
          url: settings.heroImageUrl || "/images/hero-bg.png",
          width: 1600,
          height: 900,
          alt: settings.brandName,
        },
      ],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} overflow-x-clip`}>
      <body className="min-h-screen w-full overflow-x-clip bg-white font-sans text-slate-900 antialiased selection:bg-[#16B9D4]/25 selection:text-[#043D4D]">
        {children}
      </body>
    </html>
  );
}
