"use client";

import type { ChangeEvent } from "react";
import { useRef, useState, useTransition } from "react";

import Image from "next/image";

type ArticleEditorValues = {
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

export function ArticleEditorForm({
  formAction,
  submitLabel,
  modeLabel,
  title,
  description,
  error,
  initialValues,
}: ArticleEditorFormProps) {
  const [content, setContent] = useState(initialValues.content);
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, startUpload] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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
            setContent,
          );
        } else {
          setContent((current) => `${current}\n![${payload.fileName}](${payload.src})\n`);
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

  return (
    <div className="mt-10 rounded-[32px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_20px_55px_rgba(4,12,28,0.24)] backdrop-blur-xl lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-[0.28em] text-sky-200 uppercase">{modeLabel}</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">{title}</h1>
          <p className="mt-4 text-base leading-8 text-zinc-300">{description}</p>
        </div>

        <div className="w-full max-w-sm rounded-[28px] border border-white/10 bg-black/20 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">图片上传</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                上传后会自动生成可直接插入正文的 Markdown 图片链接。
              </p>
            </div>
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
            <div className="mt-4 overflow-hidden rounded-[24px] border border-white/10 bg-white/5">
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
      </div>

      {error ? (
        <div className="mt-8 rounded-[24px] border border-rose-400/20 bg-rose-400/10 px-5 py-4 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      <form action={formAction} className="mt-8">
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm text-zinc-200">文章标题</span>
            <input
              name="title"
              type="text"
              required
              defaultValue={initialValues.title}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
              placeholder="输入正式发布的文章标题"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-zinc-200">Slug</span>
            <input
              name="slug"
              type="text"
              defaultValue={initialValues.slug}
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
              defaultValue={initialValues.description}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
              placeholder="为文章写一段清晰、准确的摘要说明"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-zinc-200">发布日期</span>
            <input
              name="date"
              type="date"
              defaultValue={initialValues.date}
              required
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-zinc-200">分类</span>
            <input
              name="category"
              type="text"
              defaultValue={initialValues.category}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
              placeholder="例如 Engineering / Design / Thinking"
            />
          </label>

          <label className="block lg:col-span-2">
            <span className="mb-2 block text-sm text-zinc-200">标签</span>
            <input
              name="tags"
              type="text"
              defaultValue={initialValues.tags}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition-colors focus:border-sky-300/40"
              placeholder="多个标签请用英文逗号分隔，例如：工程, 架构, 设计"
            />
          </label>

          <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/16 px-4 py-3 text-sm text-zinc-200 lg:col-span-2">
            <input
              name="published"
              type="checkbox"
              defaultChecked={initialValues.published}
              className="size-4 rounded border-white/20 bg-black/20 accent-sky-300"
            />
            保存后立即作为已发布文章对外展示
          </label>

          <label className="block lg:col-span-2">
            <span className="mb-2 block text-sm text-zinc-200">正文（MDX）</span>
            <textarea
              ref={textareaRef}
              name="content"
              required
              rows={18}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="min-h-[28rem] w-full rounded-[24px] border border-white/10 bg-black/20 px-4 py-4 font-mono text-sm leading-7 text-zinc-100 outline-none transition-colors focus:border-sky-300/40"
              placeholder={`## 开场\n\n在这里编写正文内容，可直接使用 Markdown / MDX。\n\n- 支持标题结构\n- 支持代码块\n- 支持图片嵌入\n`}
            />
          </label>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-zinc-400">
            提交后会同步更新 <code className="rounded bg-black/20 px-2 py-1 text-zinc-200">content/articles</code>{" "}
            中的 MDX 文件。
          </p>

          <button
            type="submit"
            className="rounded-full border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-300/18"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
