"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { siteConfig } from "@/lib/config/site";

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <>
        {siteConfig.nav.map((item) => {
          const active = isActivePath(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-2xl px-4 py-3 text-sm transition-all ${
                active
                  ? "border border-sky-300/16 bg-[linear-gradient(180deg,rgba(186,230,253,0.16),rgba(255,255,255,0.06))] text-white shadow-[0_0_18px_rgba(125,211,252,0.1)]"
                  : "text-zinc-200 hover:bg-white/7"
              }`}
            >
              {item.title}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1.5">
      {siteConfig.nav.map((item) => {
        const active = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-full px-5 py-2.5 text-base transition-all ${
              active
                ? "border border-sky-300/18 bg-[linear-gradient(180deg,rgba(186,230,253,0.18),rgba(255,255,255,0.07))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_18px_rgba(125,211,252,0.12)] backdrop-blur-xl"
                : "text-zinc-300 hover:bg-white/8 hover:text-white"
            }`}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
