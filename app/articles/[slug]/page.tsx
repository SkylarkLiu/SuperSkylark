import type { Metadata } from "next";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ContentRich } from "@/components/shared/content-rich";
import {
  ArticleFrontmatter,
  formatContentDate,
  getAllContentMeta,
  getContentEntry,
  renderMdx,
} from "@/lib/content";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const articles = await getAllContentMeta<ArticleFrontmatter>("articles");

  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getContentEntry<ArticleFrontmatter>("articles", slug);

  return {
    title: article.meta.title,
    description: article.meta.description,
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getContentEntry<ArticleFrontmatter>("articles", slug);
  const MDXContent = await renderMdx(article.content);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-4xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <header className="mb-10">
            <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">
              {formatContentDate(article.meta.date)}
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">
              {article.meta.title}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
              {article.meta.description}
            </p>
            {article.meta.tags?.length ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {article.meta.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/8 bg-black/12 px-3 py-1 text-xs text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </header>

          <ContentRich content={<MDXContent />} />
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
