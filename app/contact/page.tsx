import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { contactLinks, siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "联系方式",
  description: "查看 SuperSkylark 的静态联系方式，并预览后续将接入的联系表单区域。",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="Contact"
                title="联系方式"
                description="这一页先提供静态联系方式与联系表单占位，后续可以再接入真实邮件投递、消息通知或后台收件流程。"
              />

              <div className="mt-8 space-y-4 rounded-[28px] border border-white/10 bg-card/70 p-6">
                {contactLinks.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/8 bg-black/10 px-4 py-4"
                  >
                    <p className="text-xs tracking-[0.22em] text-zinc-500 uppercase">
                      {item.label}
                    </p>
                    <Link
                      href={item.href}
                      className="mt-2 block text-sm leading-7 text-zinc-100 transition-colors hover:text-sky-200"
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                    >
                      {item.value}
                    </Link>
                  </div>
                ))}

                <div className="rounded-2xl border border-white/8 bg-black/10 px-4 py-4">
                  <p className="text-xs tracking-[0.22em] text-zinc-500 uppercase">
                    Base
                  </p>
                  <p className="mt-2 text-sm leading-7 text-zinc-100">
                    {siteConfig.location}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[32px] border border-white/10 bg-white/5 p-6 backdrop-blur-md sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">
                    Message Placeholder
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-white">
                    联系表单占位
                  </h2>
                </div>

                <span className="rounded-full border border-sky-400/18 bg-sky-400/8 px-3 py-1 text-xs tracking-[0.2em] text-sky-100 uppercase">
                  Placeholder
                </span>
              </div>

              <div className="mt-8 grid gap-4">
                <div>
                  <label className="mb-2 block text-sm text-zinc-300">你的名字</label>
                  <div className="rounded-2xl border border-white/10 bg-black/12 px-4 py-3 text-sm text-zinc-500">
                    表单输入框占位
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">邮箱</label>
                  <div className="rounded-2xl border border-white/10 bg-black/12 px-4 py-3 text-sm text-zinc-500">
                    表单输入框占位
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">消息内容</label>
                  <div className="min-h-40 rounded-2xl border border-white/10 bg-black/12 px-4 py-3 text-sm text-zinc-500">
                    多行输入框占位
                  </div>
                </div>

                <div className="rounded-2xl border border-dashed border-white/12 bg-black/10 px-4 py-4 text-sm leading-7 text-muted-foreground">
                  当前阶段仅保留 UI 占位，不提交数据。下一阶段如果需要，可以接入真实联系表单、邮件服务或消息通知链路。
                </div>

                <button
                  type="button"
                  className="inline-flex w-fit rounded-full border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-sm font-medium text-sky-100 opacity-80"
                >
                  提交按钮占位
                </button>
              </div>
            </div>
          </div>
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
