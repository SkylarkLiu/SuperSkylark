import type { Metadata } from "next";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ContentCard } from "@/components/shared/content-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { ArticleFrontmatter, getAllContentMeta } from "@/lib/content";

export const metadata: Metadata = {
  title: "文章",
  description: "浏览 SuperSkylark 的技术文章、方法论思考与工程实践记录。",
  alternates: {
    canonical: "/articles",
  },
};

export default async function ArticlesPage() {
  const articles = await getAllContentMeta<ArticleFrontmatter>("articles");

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <SectionHeading
            eyebrow="Articles"
            title="文章"
            description="围绕技术成长、产品判断、工程实践与个人表达整理的较完整内容。"
          />

          {articles.length ? (
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {articles.map((article) => (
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
          ) : (
            <div className="mt-10">
              <EmptyState
                eyebrow="No Articles"
                title="文章还在整理中"
                description="当前还没有可展示的文章内容，稍后这里会出现新的技术文章与长期思考。"
              />
            </div>
          )}
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
