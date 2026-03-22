import Link from "next/link";
import { redirect } from "next/navigation";

import { updateArticleAction } from "@/app/articles/actions";
import { ArticleEditorForm } from "@/components/articles/article-editor-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentAccess } from "@/lib/auth/access";
import { getEditableContentEntry, type ArticleFrontmatter } from "@/lib/content";

type ArticleEditPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function ArticleEditPage({ params, searchParams }: ArticleEditPageProps) {
  const access = await getCurrentAccess();

  if (!access.hasRole("admin")) {
    redirect("/articles");
  }

  const [{ slug }, { error }, article] = await Promise.all([
    params,
    searchParams,
    params.then(({ slug: articleSlug }) =>
      getEditableContentEntry<ArticleFrontmatter>("articles", articleSlug),
    ),
  ]);

  const updateAction = updateArticleAction.bind(null, slug);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-[118rem] px-6 py-14 sm:px-10 lg:px-14 lg:py-18">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">Edit Article</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">编辑文章</h1>
              <p className="mt-4 text-base leading-8 text-zinc-300">
                在不打断既有内容结构的前提下，继续使用左右双卡片工作台完成修订、补图与正文迭代。
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/articles/${slug}`}
                className="rounded-full border border-sky-300/20 bg-sky-300/12 px-4 py-2 text-sm text-sky-100 transition-colors hover:bg-sky-300/18"
              >
                查看文章
              </Link>
              <Link
                href="/articles"
                className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-zinc-100 transition-colors hover:bg-white/10"
              >
                返回文章列表
              </Link>
            </div>
          </div>

          <ArticleEditorForm
            formAction={updateAction}
            submitLabel="发布文章"
            modeLabel="Update Article"
            title={article.meta.title}
            description="编辑将直接更新 content/articles 下的现有 MDX 文件，适合做正式上线前的内容修订与长期迭代。"
            error={error}
            initialValues={{
              title: article.meta.title,
              slug: article.meta.slug,
              description: article.meta.description,
              date: article.meta.date.slice(0, 10),
              category: article.meta.category ?? "",
              tags: article.meta.tags?.join(", ") ?? "",
              content: article.content,
              published: article.meta.published,
            }}
          />
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
