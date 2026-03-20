import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ContentCard } from "@/components/shared/content-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { ToolCard } from "@/components/shared/tool-card";
import { getLatestArticles } from "@/lib/content";
import {
  siteConfig,
  siteHighlights,
  toolEntries,
} from "@/lib/config/site";

export default async function Home() {
  const latestArticles = await getLatestArticles(3);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.18),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.1),transparent_28%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-35" />

      <div className="relative z-10">
        <SiteHeader />

        <section className="mx-auto w-full max-w-7xl px-6 pb-16 pt-12 sm:px-10 lg:px-12 lg:pb-24 lg:pt-18">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-sky-400/16 bg-sky-400/8 px-4 py-2 text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">
                Personal Tech Brand
              </div>

              <h1 className="mt-7 max-w-5xl text-4xl leading-[1.04] font-semibold tracking-[-0.05em] text-white sm:text-5xl lg:text-7xl">
                用克制而清晰的结构，承载文章、工具、日记与长期思考。
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-300 sm:text-lg">
                {siteConfig.title} 是一个围绕内容表达与工具探索构建的个人站点。
                它既是博客，也是实验场，强调安静、精确、可扩展的产品底座。
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/articles"
                  className="rounded-full border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-300/18"
                >
                  浏览最新文章
                </Link>
                <Link
                  href="/tools"
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/9"
                >
                  查看工具入口
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="rounded-full border border-border bg-card/60 px-4 py-2">
                  Next.js App Router
                </span>
                <span className="rounded-full border border-border bg-card/60 px-4 py-2">
                  Tailwind CSS v4
                </span>
                <span className="rounded-full border border-border bg-card/60 px-4 py-2">
                  shadcn/ui
                </span>
                <span className="rounded-full border border-border bg-card/60 px-4 py-2">
                  Responsive MVP
                </span>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="rounded-[28px] border border-white/10 bg-white/6 p-6 backdrop-blur-md">
                <p className="text-sm font-medium tracking-[0.22em] text-sky-200 uppercase">
                  Site Focus
                </p>
                <div className="mt-5 space-y-4">
                  {siteHighlights.map((item, index) => (
                    <div
                      key={item}
                      className="flex gap-4 rounded-2xl border border-white/6 bg-black/10 px-4 py-4"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-sky-300/16 bg-sky-300/10 text-sm text-sky-100">
                        {index + 1}
                      </span>
                      <p className="text-sm leading-7 text-zinc-200">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-white/6 to-white/[0.03] p-6">
                <p className="text-sm font-medium tracking-[0.22em] text-zinc-400 uppercase">
                  Building Direction
                </p>
                <p className="mt-4 text-lg leading-8 text-zinc-100">
                  先完成可上线的内容与展示层，再逐步接入 MDX、数据库、认证与部署能力。
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
          <SectionHeading
            eyebrow="Latest Writing"
            title="最新文章"
            description="这里已经开始读取真实 MDX 内容，后续会继续扩展标签、归档与更完整的阅读结构。"
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {latestArticles.map((article) => (
              <ContentCard
                key={article.slug}
                href={`/articles/${article.slug}`}
                title={article.title}
                description={article.description}
                date={article.date}
                tags={article.tags}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
          <SectionHeading
            eyebrow="Toolbox"
            title="工具区"
            description="这里承载我持续打磨的小工具与效率实验。首页与工具页现在复用同一份真实数据。"
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {toolEntries.map((tool) => (
              <ToolCard
                key={tool.name}
                name={tool.name}
                summary={tool.summary}
                status={tool.status}
                href={tool.href}
                accent={tool.accent}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-6 pb-18 pt-16 sm:px-10 lg:px-12 lg:pb-24 lg:pt-24">
          <div className="grid gap-6 rounded-[32px] border border-white/10 bg-white/5 p-6 backdrop-blur-md lg:grid-cols-[0.9fr_1.1fr] lg:p-8">
            <div>
              <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">
                About This Site
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                一个更偏长期主义的个人技术站点
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-8 text-zinc-300 sm:text-base">
              <p>
                这里会同时承载正式文章、实验型工具、轻量日记和个人联系方式。
                结构上尽量保持干净，不追求花哨，而是希望每个模块都能被持续维护。
              </p>
              <p>
                当前首页先搭好静态骨架，下一步再继续接入 MDX 内容源与具体栏目页面，
                让站点从“好看”逐步走向“真正可持续更新”。
              </p>
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
