import Image from "next/image";
import Link from "next/link";

import { Menu } from "lucide-react";

import { HeaderAuth } from "@/components/layout/header-auth";
import { siteConfig } from "@/lib/config/site";

export async function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-background/78 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-6 py-4 sm:px-10 lg:px-12">
        <Link
          href="/"
          className="flex min-w-0 flex-1 items-center gap-4 transition-opacity hover:opacity-90"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/6 shadow-[0_0_24px_rgba(56,189,248,0.08)]">
            <Image
              src="/brand/superskylark-logo.svg"
              alt="SuperSkylark placeholder logo"
              width={34}
              height={34}
              priority
            />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-[0.26em] text-sky-100 uppercase">
              {siteConfig.name}
            </p>
            <p className="hidden text-sm text-muted-foreground lg:block">
              {siteConfig.slogan}
            </p>
            <p className="text-xs text-muted-foreground lg:hidden">
              {siteConfig.nameZh}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 md:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/8 hover:text-white"
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex md:items-center md:gap-3">
          <HeaderAuth />
        </div>

        <details className="group md:hidden">
          <summary className="flex list-none items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-zinc-100 transition-colors hover:bg-white/8">
            <Menu className="size-5" />
          </summary>

          <div className="absolute right-6 top-[calc(100%+0.75rem)] w-[min(22rem,calc(100vw-3rem))] rounded-[28px] border border-white/10 bg-background/96 p-4 shadow-2xl backdrop-blur-xl sm:right-10">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-2">
              {siteConfig.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-2xl px-4 py-3 text-sm text-zinc-200 transition-colors hover:bg-white/7"
                >
                  {item.title}
                </Link>
              ))}
            </div>

            <div className="mt-3 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="mb-3 text-sm text-zinc-100">用户区域</p>
              <HeaderAuth compact />
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
