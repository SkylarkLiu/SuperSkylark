import Image from "next/image";
import Link from "next/link";

import { Menu } from "lucide-react";

import { HeaderAuth } from "@/components/layout/header-auth";
import { HeaderNav } from "@/components/layout/header-nav";
import { siteConfig } from "@/lib/config/site";

export async function SiteHeader() {
  return (
    <>
      <div className="h-[6.8rem]" aria-hidden="true" />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/8 bg-background/78 backdrop-blur-xl">
        <div className="relative mx-auto flex w-full items-center gap-6 px-6 py-1 sm:px-8 lg:px-10 xl:px-12 2xl:px-14">
          <Link
            href="/"
            className="flex min-w-[34rem] items-center gap-2 transition-opacity hover:opacity-90 lg:min-w-[40rem]"
          >
            <Image
              src="/brand/superskylark.png"
              alt="SuperSkylark logo"
              width={176}
              height={108}
              className="h-[6.4rem] w-[10.8rem] shrink-0 object-contain"
              priority
            />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-4 whitespace-nowrap">
                <p className="font-mono text-[1.45rem] font-semibold tracking-[0.3em] text-sky-100 uppercase [text-shadow:0_0_18px_rgba(125,211,252,0.18)] lg:text-[1.65rem]">
                  {siteConfig.name}
                </p>
                <p className="text-[1.7rem] font-semibold tracking-[0.22em] text-white [text-shadow:0_0_14px_rgba(255,255,255,0.08)] lg:text-[2rem]">
                  {siteConfig.nameZh}
                </p>
              </div>
            </div>
          </Link>

          <div className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 justify-center md:flex">
            <div className="pointer-events-auto">
              <HeaderNav />
            </div>
          </div>

          <div className="ml-auto hidden md:flex md:items-center md:gap-3">
            <HeaderAuth />
          </div>

          <details className="group md:hidden">
            <summary className="flex list-none items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-zinc-100 transition-colors hover:bg-white/8">
              <Menu className="size-5" />
            </summary>

            <div className="absolute right-6 top-[calc(100%+0.75rem)] w-[min(22rem,calc(100vw-3rem))] rounded-[28px] border border-white/10 bg-background/96 p-4 shadow-2xl backdrop-blur-xl sm:right-10">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-2">
                <HeaderNav mobile />
              </div>

              <div className="mt-3 rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="mb-3 text-sm text-zinc-100">用户区域</p>
                <HeaderAuth compact />
              </div>
            </div>
          </details>
        </div>
      </header>
    </>
  );
}
