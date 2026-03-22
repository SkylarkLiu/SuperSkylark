import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ContentCard } from "@/components/shared/content-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { getCurrentAccess } from "@/lib/auth/access";
import { type DiaryFrontmatter, getAllContentMeta } from "@/lib/content";

export const metadata: Metadata = {
  title: "日记",
  description: "浏览 SuperSkylark 的日常技术记录、阶段推进笔记与轻量思考。",
  alternates: {
    canonical: "/diary",
  },
};

export default async function DiaryPage() {
  const [entries, access] = await Promise.all([
    getAllContentMeta<DiaryFrontmatter>("diary"),
    getCurrentAccess(),
  ]);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionHeading
              eyebrow="Diary"
              title="日记"
              description="保留更轻量的推进记录、实验片段与阶段心境，用来沉淀那些不必写成长文却值得留下的瞬间。"
            />

            {access.hasRole("admin") ? (
              <Link
                href="/diary/new"
                className="rounded-full border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-300/18"
              >
                上传
              </Link>
            ) : null}
          </div>

          {entries.length ? (
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {entries.map((entry) => (
                <ContentCard
                  key={entry.slug}
                  href={`/diary/${entry.slug}`}
                  editHref={access.hasRole("admin") ? `/diary/${entry.slug}/edit` : undefined}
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
