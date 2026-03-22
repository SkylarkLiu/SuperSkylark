"use server";

import fs from "node:fs/promises";
import path from "node:path";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireMinimumRole } from "@/lib/auth/access";

type ArticlePayload = {
  title: string;
  slug: string;
  description: string;
  date: string;
  tags: string[];
  category: string;
  content: string;
  published: boolean;
};

function toEditorErrorRoute(basePath: string, message: string): never {
  const params = new URLSearchParams({ error: message });
  redirect(`${basePath}?${params.toString()}`);
}

function sanitizeSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizePayload(formData: FormData): ArticlePayload {
  const title = String(formData.get("title") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const tagsInput = String(formData.get("tags") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const intent = String(formData.get("intent") ?? "publish");
  const published = intent === "draft" ? false : formData.get("published") === "on";

  return {
    title,
    slug: sanitizeSlug(slugInput || title) || `article-${Date.now()}`,
    description,
    date,
    tags: tagsInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    category,
    content,
    published,
  };
}

function assertRequiredFields(payload: ArticlePayload, redirectPath: string) {
  if (!payload.title || !payload.description || !payload.date || !payload.content) {
    toEditorErrorRoute(redirectPath, "请完整填写标题、摘要、发布日期和正文内容。");
  }
}

function buildArticleSource(payload: ArticlePayload) {
  return [
    "---",
    `title: "${payload.title.replaceAll('"', '\\"')}"`,
    `description: "${payload.description.replaceAll('"', '\\"')}"`,
    `date: "${payload.date}"`,
    `published: ${payload.published ? "true" : "false"}`,
    "tags:",
    ...(payload.tags.length ? payload.tags.map((tag) => `  - ${tag}`) : ["  - 未分类"]),
    `category: "${(payload.category || "General").replaceAll('"', '\\"')}"`,
    "---",
    "",
    payload.content,
    "",
  ].join("\n");
}

function getArticlePath(slug: string) {
  return path.join(process.cwd(), "content", "articles", `${slug}.mdx`);
}

async function ensureSlugAvailable(slug: string, redirectPath: string, ignoreSlug?: string) {
  if (ignoreSlug && slug === ignoreSlug) {
    return;
  }

  try {
    await fs.access(getArticlePath(slug));
    toEditorErrorRoute(redirectPath, "该 slug 已存在，请更换后再试。");
  } catch {
    // File does not exist, which is expected.
  }
}

function revalidateArticleRoutes(slug: string, previousSlug?: string) {
  revalidatePath("/");
  revalidatePath("/articles");
  revalidatePath(`/articles/${slug}`);

  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/articles/${previousSlug}`);
  }
}

export async function createArticleAction(formData: FormData) {
  await requireMinimumRole("admin");

  const payload = normalizePayload(formData);
  assertRequiredFields(payload, "/articles/new");
  await ensureSlugAvailable(payload.slug, "/articles/new");

  const articlePath = getArticlePath(payload.slug);
  await fs.mkdir(path.dirname(articlePath), { recursive: true });
  await fs.writeFile(articlePath, buildArticleSource(payload), "utf8");

  revalidateArticleRoutes(payload.slug);
  redirect(payload.published ? `/articles/${payload.slug}` : `/articles/${payload.slug}/edit`);
}

export async function updateArticleAction(originalSlug: string, formData: FormData) {
  await requireMinimumRole("admin");

  const redirectPath = `/articles/${originalSlug}/edit`;
  const payload = normalizePayload(formData);
  assertRequiredFields(payload, redirectPath);
  await ensureSlugAvailable(payload.slug, redirectPath, originalSlug);

  const originalPath = getArticlePath(originalSlug);
  const targetPath = getArticlePath(payload.slug);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, buildArticleSource(payload), "utf8");

  if (payload.slug !== originalSlug) {
    await fs.unlink(originalPath);
  }

  revalidateArticleRoutes(payload.slug, originalSlug);
  redirect(payload.published ? `/articles/${payload.slug}` : `/articles/${payload.slug}/edit`);
}
