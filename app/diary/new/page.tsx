import Link from "next/link";
import { redirect } from "next/navigation";

import { ArticleEditorForm } from "@/components/articles/article-editor-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentAccess } from "@/lib/auth/access";

import { createDiaryAction } from "../actions";

type DiaryEditorPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function DiaryEditorPage({ searchParams }: DiaryEditorPageProps) {
  const access = await getCurrentAccess();

  if (!access.hasRole("admin")) {
    redirect("/diary");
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
              <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">Diary Studio</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">新建日记</h1>
            </div>

            <Link
              href="/diary"
              className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-zinc-100 transition-colors hover:bg-white/10"
            >
              返回日记列表
            </Link>
          </div>

          <ArticleEditorForm
            formAction={createDiaryAction}
            submitLabel="发布日记"
            modeLabel="Create Diary"
            title="日记编辑工作台"
            description="复用同一套双卡片工作台，左侧整理标题、摘要、状态与素材，右侧专注于日记正文的持续记录。"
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
