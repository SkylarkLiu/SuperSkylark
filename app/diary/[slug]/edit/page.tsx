import Link from "next/link";
import { redirect } from "next/navigation";

import { ArticleEditorForm } from "@/components/articles/article-editor-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentAccess } from "@/lib/auth/access";
import { getEditableContentEntry, type DiaryFrontmatter } from "@/lib/content";

import { updateDiaryAction } from "../../actions";

type DiaryEditPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function DiaryEditPage({ params, searchParams }: DiaryEditPageProps) {
  const access = await getCurrentAccess();

  if (!access.hasRole("admin")) {
    redirect("/diary");
  }

  const [{ slug }, { error }, diary] = await Promise.all([
    params,
    searchParams,
    params.then(({ slug: diarySlug }) => getEditableContentEntry<DiaryFrontmatter>("diary", diarySlug)),
  ]);

  const updateAction = updateDiaryAction.bind(null, slug);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10">
        <SiteHeader />
        <section className="mx-auto w-full max-w-[118rem] px-6 py-14 sm:px-10 lg:px-14 lg:py-18">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">Edit Diary</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">编辑日记</h1>
              <p className="mt-4 text-base leading-8 text-zinc-300">
                延续左右双卡片工作台，继续调整摘要、状态、标签与正文内容，适合做阶段回看与细节修订。
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/diary/${slug}`}
                className="rounded-full border border-sky-300/20 bg-sky-300/12 px-4 py-2 text-sm text-sky-100 transition-colors hover:bg-sky-300/18"
              >
                查看日记
              </Link>
              <Link
                href="/diary"
                className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-zinc-100 transition-colors hover:bg-white/10"
              >
                返回日记列表
              </Link>
            </div>
          </div>

          <ArticleEditorForm
            formAction={updateAction}
            submitLabel="发布日记"
            modeLabel="Update Diary"
            title={diary.meta.title}
            description="编辑将直接更新 content/diary 下的现有 MDX 文件，适合持续沉淀阶段记录与日常思考。"
            error={error}
            initialValues={{
              title: diary.meta.title,
              slug: diary.meta.slug,
              description: diary.meta.description,
              date: diary.meta.date.slice(0, 10),
              category: diary.meta.mood ?? "",
              tags: diary.meta.tags?.join(", ") ?? "",
              content: diary.content,
              published: diary.meta.published,
            }}
          />
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
