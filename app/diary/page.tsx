import type { Metadata } from "next";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ContentCard } from "@/components/shared/content-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { DiaryFrontmatter, getAllContentMeta } from "@/lib/content";

export const metadata: Metadata = {
  title: "日记",
  description: "浏览 SuperSkylark 的日常技术记录、项目推进笔记与轻量思考。",
  alternates: {
    canonical: "/diary",
  },
};

export default async function DiaryPage() {
  const entries = await getAllContentMeta<DiaryFrontmatter>("diary");

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <SectionHeading
            eyebrow="Diary"
            title="日记"
            description="更轻量的记录，更贴近日常推进过程，用来留下项目、思考与情绪的切片。"
          />

          {entries.length ? (
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {entries.map((entry) => (
                <ContentCard
                  key={entry.slug}
                  href={`/diary/${entry.slug}`}
                  title={entry.title}
                  description={entry.description}
                  date={entry.date}
                  tags={entry.tags}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                eyebrow="No Diary Entries"
                title="日记区暂时还是空的"
                description="这里会保留更轻量的推进记录、阶段思考和日常碎片。"
              />
            </div>
          )}
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
