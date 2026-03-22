"use client";

import type { ChangeEvent } from "react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import Image from "next/image";

export type ArticleEditorValues = {
  title: string;
  slug: string;
  description: string;
  date: string;
  category: string;
  tags: string;
  content: string;
  published: boolean;
};

type UploadedImage = {
  src: string;
  fileName: string;
};

type ImportedArticle = ArticleEditorValues & {
  sourceFormat: string;
};

type ArticleEditorFormProps = {
  formAction: (formData: FormData) => void | Promise<void>;
  submitLabel: string;
  modeLabel: string;
  title: string;
  description: string;
  error?: string;
  initialValues: ArticleEditorValues;
};

function insertTextAtCursor(
  textarea: HTMLTextAreaElement,
  nextText: string,
  setValue: (value: string) => void,
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const currentValue = textarea.value;
  const value = `${currentValue.slice(0, start)}${nextText}${currentValue.slice(end)}`;

  setValue(value);

  requestAnimationFrame(() => {
    const nextPosition = start + nextText.length;
    textarea.focus();
    textarea.setSelectionRange(nextPosition, nextPosition);
  });
}

function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ArticleEditorForm({
  formAction,
  submitLabel,
  modeLabel,
  title,
  description,
  error,
  initialValues,
}: ArticleEditorFormProps) {
  const [values, setValues] = useState<ArticleEditorValues>(initialValues);
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [isUploading, startUpload] = useTransition();
  const [isImporting, startImport] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const contentStats = useMemo(() => {
    const charCount = values.content.length;
    const paragraphCount = values.content
      .split(/\n\s*\n/)
      .map((item) => item.trim())
      .filter(Boolean).length;

    return {
      charCount,
      paragraphCount,
    };
  }, [values.content]);

  const updateField = <K extends keyof ArticleEditorValues>(key: K, value: ArticleEditorValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    startUpload(async () => {
      setUploadError(null);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/article-images", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(payload?.error || "图片上传失败，请稍后重试。");
        }

        const payload = (await response.json()) as UploadedImage;
        setUploadedImage(payload);

        if (textareaRef.current) {
          insertTextAtCursor(
            textareaRef.current,
            `\n![${payload.fileName}](${payload.src})\n`,
            (nextValue) => updateField("content", nextValue),
          );
        } else {
          updateField("content", `${values.content}\n![${payload.fileName}](${payload.src})\n`);
        }
      } catch (uploadActionError) {
        const message =
          uploadActionError instanceof Error ? uploadActionError.message : "图片上传失败，请稍后重试。";
        setUploadError(message);
      } finally {
        event.target.value = "";
      }
    });
  };

  const handleArticleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    startImport(async () => {
      setImportError(null);
      setImportMessage(null);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/article-import", {
          method: "POST",
          body: formData,
        });

        const payload = (await response.json().catch(() => null)) as
          | { error?: string; article?: ImportedArticle }
          | null;

        if (!response.ok || !payload?.article) {
          throw new Error(payload?.error || "文章导入失败，请检查文件内容。");
        }

        const article = payload.article;

        setValues((current) => ({
          ...current,
          ...article,
          slug: article.slug || slugify(article.title),
        }));

        setImportMessage(`已导入 ${article.sourceFormat} 文件，并自动解析到表单中。`);
      } catch (importActionError) {
        const message =
          importActionError instanceof Error ? importActionError.message : "文章导入失败，请稍后重试。";
        setImportError(message);
      } finally {
        event.target.value = "";
      }
    });
  };

  return (
    <div className="mt-10 rounded-[34px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_20px_55px_rgba(4,12,28,0.24)] backdrop-blur-xl lg:p-8">
      <div className="max-w-4xl">
        <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">{modeLabel}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">{title}</h1>
        <p className="mt-4 text-base leading-8 text-zinc-300">{description}</p>
      </div>

      {error ? (
        <div className="mt-8 rounded-[24px] border border-rose-400/20 bg-rose-400/10 px-5 py-4 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      <form action={formAction} className="mt-8">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <section className="rounded-[30px] border border-white/10 bg-black/18 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">Meta Workspace</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">文章资料卡片</h2>
              </div>
              <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300">
                左侧整理标题、摘要、标签与素材
              </div>
            </div>

            <div className="grid gap-5">
              <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                <div className="rounded-[24px] border border-white/10 bg-black/18 p-4">
                  <div>
                    <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">图片上传</p>
                    <p className="mt-2 text-sm leading-6 text-zinc-300">
                      上传后会自动生成可直接插入正文的 Markdown 图片链接。
                    </p>
                  </div>

                  <label className="mt-4 flex cursor-pointer items-center justify-center rounded-2xl border border-dashed border-sky-300/22 bg-sky-300/8 px-4 py-5 text-sm text-sky-100 transition-colors hover:bg-sky-300/12">
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleImageUpload}
                      disabled={isUploading}
                    />
                    {isUploading ? "上传中..." : "上传正文配图"}
                  </label>

                  {uploadError ? (
                    <p className="mt-3 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                      {uploadError}
                    </p>
                  ) : null}

                  {uploadedImage ? (
                    <div className="mt-4 overflow-hidden rounded-[22px] border border-white/10 bg-white/5">
                      <div className="relative aspect-[16/9] w-full">
                        <Image
                          src={uploadedImage.src}
                          alt={uploadedImage.fileName}
                          fill
                          sizes="(max-width: 1024px) 100vw, 22rem"
                          className="object-cover"
                        />
                      </div>
                      <div className="border-t border-white/10 px-4 py-3 text-xs text-zinc-300">
                        已插入正文：
                        <code className="ml-2 rounded bg-black/30 px-2 py-1 text-[11px] text-sky-100">
                          {uploadedImage.src}
                        </code>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-[24px] border border-white/10 bg-black/18 p-4">
                  <div>
                    <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">本地文章导入</p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-xs leading-6 text-zinc-400">
                    支持格式：MD、MDX、MARKDOWN、TXT、HTML、JSON
                  </div>

                  <label className="mt-4 flex cursor-pointer items-center justify-center rounded-2xl border border-dashed border-emerald-300/22 bg-emerald-300/8 px-4 py-5 text-sm text-emerald-100 transition-colors hover:bg-emerald-300/12">
                    <input
                      type="file"
                      accept=".md,.mdx,.markdown,.txt,.html,.htm,.json,text/markdown,text/plain,text/html,application/json"
                      className="sr-only"
                      onChange={handleArticleImport}
                      disabled={isImporting}
                    />
                    {isImporting ? "解析中..." : "上传本地文章并自动解析"}
                  </label>

                  {importError ? (
                    <p className="mt-3 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                      {importError}
                    </p>
                  ) : null}

                  {importMessage ? (
                    <div className="mt-4 rounded-[22px] border border-emerald-300/16 bg-emerald-300/8 px-4 py-4">
                      <p className="text-sm text-emerald-50">{importMessage}</p>
                      <div className="mt-3 grid gap-3 text-sm text-zinc-300 sm:grid-cols-2">
                        <div>
                          <span className="text-zinc-500">标题：</span>
                          <span className="text-zinc-100">{values.title || "未解析到"}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">Slug：</span>
                          <span className="text-zinc-100">{values.slug || "未生成"}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">日期：</span>
                          <span className="text-zinc-100">{values.date || "未解析到"}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">标签：</span>
                          <span className="text-zinc-100">{values.tags || "未解析到"}</span>
                        </div>
                      </div>
                    </div>
                  ) : null}

                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm text-zinc-200">文章标题</span>
                  <input
                    name="title"
                    type="text"
                    required
                    value={values.title}
                    onChange={(event) => updateField("title", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
                    placeholder="输入正式发布的文章标题"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-zinc-200">Slug</span>
                  <input
                    name="slug"
                    type="text"
                    value={values.slug}
                    onChange={(event) => updateField("slug", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
                    placeholder="可选，不填写则根据标题自动生成"
                  />
                </label>

                <label className="block lg:col-span-2">
                  <span className="mb-2 block text-sm text-zinc-200">摘要</span>
                  <textarea
                    name="description"
                    required
                    rows={3}
                    value={values.description}
                    onChange={(event) => updateField("description", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
                    placeholder="为文章写一段清晰、准确的摘要说明"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-zinc-200">发布日期</span>
                  <input
                    name="date"
                    type="date"
                    value={values.date}
                    onChange={(event) => updateField("date", event.target.value)}
                    required
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-zinc-200">分类</span>
                  <input
                    name="category"
                    type="text"
                    value={values.category}
                    onChange={(event) => updateField("category", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
                    placeholder="例如 Engineering / Design / Thinking"
                  />
                </label>

                <label className="block lg:col-span-2">
                  <span className="mb-2 block text-sm text-zinc-200">标签</span>
                  <input
                    name="tags"
                    type="text"
                    value={values.tags}
                    onChange={(event) => updateField("tags", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
                    placeholder="多个标签请用英文逗号分隔，例如：工程, 架构, 设计"
                  />
                </label>

                <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/16 px-4 py-3 text-sm text-zinc-200 lg:col-span-2">
                  <input
                    name="published"
                    type="checkbox"
                    checked={values.published}
                    onChange={(event) => updateField("published", event.target.checked)}
                    className="size-4 rounded border-white/20 bg-black/20 accent-sky-300"
                  />
                  保存后立即作为已发布文章对外展示
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-[30px] border border-white/10 bg-black/18 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">Body Workspace</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">正文编辑卡片</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  右侧卡片专门用于长文编写，保留更完整的沉浸式正文编辑空间。
                </p>
              </div>

              <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-right text-sm text-zinc-300">
                <p>
                  <span className="text-zinc-500">字符数：</span>
                  <span className="text-zinc-100">{contentStats.charCount}</span>
                </p>
                <p className="mt-1">
                  <span className="text-zinc-500">段落数：</span>
                  <span className="text-zinc-100">{contentStats.paragraphCount}</span>
                </p>
              </div>
            </div>

            <label className="mt-5 block">
              <span className="mb-2 block text-sm text-zinc-200">正文（MDX）</span>
              <textarea
                ref={textareaRef}
                name="content"
                required
                rows={24}
                value={values.content}
                onChange={(event) => updateField("content", event.target.value)}
                className="min-h-[44rem] w-full rounded-[24px] border border-white/10 bg-black/20 px-4 py-4 font-mono text-sm leading-7 text-zinc-100 outline-none transition-colors focus:border-sky-300/40"
                placeholder={`## 开场\n\n在这里编写正文内容，可直接使用 Markdown / MDX。\n\n- 支持标题结构\n- 支持代码块\n- 支持图片嵌入\n`}
              />
            </label>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-zinc-400">
                提交后会同步更新{" "}
                <code className="rounded bg-black/20 px-2 py-1 text-zinc-200">content/articles</code> 中的 MDX 文件。
              </p>

              <button
                type="submit"
                className="rounded-full border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-300/18"
              >
                {submitLabel}
              </button>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
