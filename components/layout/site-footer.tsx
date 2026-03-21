import Link from "next/link";

import { siteConfig } from "@/lib/config/site";

export function SiteFooter() {
  return (
    <footer className="relative border-t border-white/8 bg-black/12">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-12">
        <div>
          <p className="text-sm font-semibold tracking-[0.24em] text-sky-100 uppercase">
            {siteConfig.title}
          </p>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
            一个面向长期构建的个人技术站点，聚合写作、工具、实验与产品化思考。
            当前版本聚焦稳定内容层与账号底座，后续将继续扩展更完整的工具协同能力。
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-zinc-100">导航</p>
            <div className="mt-3 flex flex-col gap-2">
              {siteConfig.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-white"
                >
                  {item.title}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-zinc-100">联系</p>
            <div className="mt-3 space-y-2 text-sm text-muted-foreground">
              <p>{siteConfig.email}</p>
              <p>© 2026 SuperSkylark</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
