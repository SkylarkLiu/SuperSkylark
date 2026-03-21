import type { Metadata, Viewport } from "next";
import "@fontsource/space-grotesk/latin.css";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

import { auth } from "@/auth";
import { BgmPlayerProvider } from "@/components/shared/bgm-player-provider";
import { BgmSideDock } from "@/components/shared/bgm-side-dock";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: ["SuperSkylark", "超级云雀", "博客", "技术博客", "工具展示", "Next.js", "MDX"],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  category: "technology",
  openGraph: {
    title: siteConfig.title,
    description: "一个深色、克制、现代，并带少量未来感的个人博客与工具展示网站。",
    url: siteConfig.siteUrl,
    siteName: siteConfig.title,
    locale: "zh_CN",
    type: "website",
    images: [
      {
        url: siteConfig.ogImage,
        width: 512,
        height: 512,
        alt: `${siteConfig.title} logo`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c111a",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="zh-CN"
      className="dark h-full scroll-smooth antialiased"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full bg-background font-sans text-foreground">
        <BgmPlayerProvider initialUserRole={session?.user?.role}>
          {children}
          <BgmSideDock />
        </BgmPlayerProvider>
      </body>
    </html>
  );
}
