import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BgmControlCard } from "@/components/shared/bgm-control-card";
import { ContentCard } from "@/components/shared/content-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { ToolCard } from "@/components/shared/tool-card";
import { WeatherMiniCard } from "@/components/shared/weather-mini-card";
import { getLatestArticles } from "@/lib/content";
import { toolEntries } from "@/lib/config/site";

export default async function Home() {
  const latestArticles = await getLatestArticles(3);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.18),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.1),transparent_28%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-35" />

      <div className="relative z-10">
        <SiteHeader />

        <section className="mx-auto w-full px-6 pb-16 pt-12 sm:px-8 lg:px-10 xl:px-12 2xl:px-14 lg:pb-24 lg:pt-18">
          <div className="grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] xl:gap-10">
            <div>
              <div className="mb-6">
                <WeatherMiniCard />
              </div>

              <div className="mb-8 max-w-[38rem]">
                <BgmControlCard />
              </div>

              <div className="mb-8 flex flex-wrap gap-3">
                <Link
                  href="/articles"
                  className="rounded-full border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-300/18"
                >
                  进入文章矩阵
                </Link>
                <Link
                  href="/tools"
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/9"
                >
                  查看工具舰桥
                </Link>
              </div>

            </div>

            <div className="rounded-[30px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_20px_55px_rgba(4,12,28,0.24)] backdrop-blur-xl lg:-ml-20 xl:-ml-24">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">Latest Writing</p>
                  <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                    最新文章
                  </h2>
                </div>

                <Link
                  href="/articles"
                  className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200 transition-colors hover:bg-white/9 lg:inline-flex"
                >
                  查看全部
                </Link>
              </div>

              <div className="mt-8 grid gap-5">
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
            </div>
          </div>

          <div className="mt-6 flex justify-center lg:mt-8">
            <div className="relative w-full max-w-4xl text-center">
              <div className="pointer-events-none absolute inset-x-[18%] top-1/2 h-14 -translate-y-1/2 rounded-full bg-white/7 blur-3xl" />
              <p
                className="relative mx-auto whitespace-nowrap text-center text-[1.5rem] font-normal leading-none text-white/72 sm:text-[1.8rem] lg:text-[2.2rem]"
                style={{
                  fontFamily: '"STKaiti","KaiTi","Kaiti SC","DFKai-SB","Songti SC",serif',
                  textShadow:
                    "0 0 10px rgba(255,255,255,0.12), 0 0 22px rgba(191,219,254,0.08), 0 1px 0 rgba(255,255,255,0.12)",
                  letterSpacing: "0.04em",
                }}
              >
                技术是打破边界的羽翼，思想是永恒自由的苍穹。
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full px-6 py-16 sm:px-8 lg:px-10 xl:px-12 2xl:px-14 lg:py-24">
          <SectionHeading
            eyebrow="Toolbox"
            title="工具矩阵"
            description="这里展示正在构建或持续迭代的工具模块，每一个条目都对应一条真实的执行链路。"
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

        <section className="mx-auto w-full px-6 pb-18 pt-16 sm:px-8 lg:px-10 xl:px-12 2xl:px-14 lg:pb-24 lg:pt-24">
          <div className="grid gap-6 rounded-[32px] border border-white/10 bg-white/5 p-6 backdrop-blur-md lg:grid-cols-[0.9fr_1.1fr] lg:p-8">
            <div>
              <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">About This Site</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                一个为长期构建者准备的个人技术中枢
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-8 text-zinc-300 sm:text-base">
              <p>
                这里同时承载正式文章、工具原型、实验记录与个人联系方式，目标不是堆积信息，而是建立一套持续演进、彼此联动的数字工作台。
              </p>
              <p>
                它既是公开表达的界面，也是内部方法论的沉淀仓。每一篇文章、每一个工具、每一次更新，都指向更高密度的判断与更稳定的执行。
              </p>
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
