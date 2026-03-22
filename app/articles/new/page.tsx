import Link from "next/link";
import { redirect } from "next/navigation";

import { createArticleAction } from "@/app/articles/actions";
import { ArticleEditorForm } from "@/components/articles/article-editor-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentAccess } from "@/lib/auth/access";

type ArticleEditorPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ArticleEditorPage({ searchParams }: ArticleEditorPageProps) {
  const access = await getCurrentAccess();

  if (!access.hasRole("admin")) {
    redirect("/articles");
  }

  const { error } = await searchParams;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-[118rem] px-6 py-14 sm:px-10 lg:px-14 lg:py-18">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">Article Studio</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">新建文章</h1>
            </div>

            <Link
              href="/articles"
              className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-zinc-100 transition-colors hover:bg-white/10"
            >
              返回文章列表
            </Link>
          </div>

          <ArticleEditorForm
            formAction={createArticleAction}
            submitLabel="发布文章"
            modeLabel="Create Article"
            title="文章编辑工作台"
            description="将工作台拆分为资料卡片与正文卡片，左侧聚合标题、摘要、标签、图片与本地导入，右侧保留更完整的沉浸式正文编辑空间。"
            error={error}
            initialValues={{
              title: "",
              slug: "",
              description: "",
              date: today,
              category: "",
              tags: "",
              content: "",
              published: true,
            }}
          />
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
