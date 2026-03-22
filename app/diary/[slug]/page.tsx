import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ContentRich } from "@/components/shared/content-rich";
import { getCurrentAccess } from "@/lib/auth/access";
import {
  DiaryFrontmatter,
  formatContentDate,
  getAllContentMeta,
  getContentEntry,
  renderMdx,
} from "@/lib/content";

type DiaryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const entries = await getAllContentMeta<DiaryFrontmatter>("diary");

  return entries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: DiaryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getContentEntry<DiaryFrontmatter>("diary", slug);

  return {
    title: entry.meta.title,
    description: entry.meta.description,
  };
}

export default async function DiaryDetailPage({ params }: DiaryPageProps) {
  const { slug } = await params;
  const [entry, access] = await Promise.all([
    getContentEntry<DiaryFrontmatter>("diary", slug),
    getCurrentAccess(),
  ]);
  const MDXContent = await renderMdx(entry.content);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-4xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <header className="mb-10">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="max-w-3xl">
                <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">
                  {formatContentDate(entry.meta.date)}
                </p>
                <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">
                  {entry.meta.title}
                </h1>
                <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
                  {entry.meta.description}
                </p>
              </div>

              {access.hasRole("admin") ? (
                <Link
                  href={`/diary/${slug}/edit`}
                  className="rounded-full border border-sky-300/20 bg-sky-300/12 px-4 py-2 text-sm text-sky-100 transition-colors hover:bg-sky-300/18"
                >
                  编辑日记
                </Link>
              ) : null}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {entry.meta.mood ? (
                <span className="rounded-full border border-sky-300/14 bg-sky-300/10 px-3 py-1 text-xs text-sky-100">
                  心情：{entry.meta.mood}
                </span>
              ) : null}
              {entry.meta.tags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/8 bg-black/12 px-3 py-1 text-xs text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </header>

          <ContentRich content={<MDXContent />} />
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
