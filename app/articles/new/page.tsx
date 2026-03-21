import Link from "next/link";
import { redirect } from "next/navigation";

import { createArticleAction } from "@/app/articles/actions";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ArticleEditorForm } from "@/components/articles/article-editor-form";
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
        <section className="mx-auto w-full max-w-6xl px-6 py-14 sm:px-10 lg:px-12 lg:py-18">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">Article Studio</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">新建文章</h1>
              <p className="mt-4 text-base leading-8 text-zinc-300">
                面向管理员与超级管理员的内容工作台。这里可以直接创建站内 MDX 文章，并上传正文所需配图。
              </p>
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
            description="保持网站当前的冷色、克制与科技感，完成标题、摘要、正文、标签与图片素材的统一录入。"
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
