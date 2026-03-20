import type { Metadata } from "next";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { ToolCard } from "@/components/shared/tool-card";
import { toolEntries } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "工具",
  description: "查看 SuperSkylark 正在构思、试验与准备持续迭代的小工具。",
  alternates: {
    canonical: "/tools",
  },
};

export default function ToolsPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <SectionHeading
            eyebrow="Tools"
            title="工具列表"
            description="这里集中展示我正在构思、试验或准备持续迭代的小工具。当前以静态入口形式呈现，后续会逐步接入真实功能。"
          />

          {toolEntries.length ? (
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {toolEntries.map((tool) => (
                <ToolCard
                  key={tool.name}
                  id={tool.href.split("#")[1]}
                  name={tool.name}
                  summary={tool.summary}
                  status={tool.status}
                  href={tool.href}
                  accent={tool.accent}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                eyebrow="No Tools"
                title="工具区还在准备中"
                description="这里后续会陆续加入更多可访问的小工具和实验项目入口。"
              />
            </div>
          )}
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
