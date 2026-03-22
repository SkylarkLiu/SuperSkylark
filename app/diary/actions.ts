"use server";

import fs from "node:fs/promises";
import path from "node:path";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireMinimumRole } from "@/lib/auth/access";

type DiaryPayload = {
  title: string;
  slug: string;
  description: string;
  date: string;
  tags: string[];
  mood: string;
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

function normalizePayload(formData: FormData): DiaryPayload {
  const title = String(formData.get("title") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const tagsInput = String(formData.get("tags") ?? "").trim();
  const mood = String(formData.get("mood") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const intent = String(formData.get("intent") ?? "publish");
  const published = intent === "draft" ? false : formData.get("published") === "on";

  return {
    title,
    slug: sanitizeSlug(slugInput || title) || `diary-${Date.now()}`,
    description,
    date,
    tags: tagsInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    mood,
    content,
    published,
  };
}

function assertRequiredFields(payload: DiaryPayload, redirectPath: string) {
  if (!payload.title || !payload.description || !payload.date || !payload.content) {
    toEditorErrorRoute(redirectPath, "请完整填写标题、摘要、发布日期和正文内容。");
  }
}

function buildDiarySource(payload: DiaryPayload) {
  return [
    "---",
    `title: "${payload.title.replaceAll('"', '\\"')}"`,
    `description: "${payload.description.replaceAll('"', '\\"')}"`,
    `date: "${payload.date}"`,
    `published: ${payload.published ? "true" : "false"}`,
    "tags:",
    ...(payload.tags.length ? payload.tags.map((tag) => `  - ${tag}`) : ["  - 未分类"]),
    `mood: "${(payload.mood || "Calm").replaceAll('"', '\\"')}"`,
    "---",
    "",
    payload.content,
    "",
  ].join("\n");
}

function getDiaryPath(slug: string) {
  return path.join(process.cwd(), "content", "diary", `${slug}.mdx`);
}

async function ensureSlugAvailable(slug: string, redirectPath: string, ignoreSlug?: string) {
  if (ignoreSlug && slug === ignoreSlug) {
    return;
  }

  try {
    await fs.access(getDiaryPath(slug));
    toEditorErrorRoute(redirectPath, "该 slug 已存在，请更换后再试。");
  } catch {
    // File does not exist, which is expected.
  }
}

function revalidateDiaryRoutes(slug: string, previousSlug?: string) {
  revalidatePath("/");
  revalidatePath("/diary");
  revalidatePath(`/diary/${slug}`);

  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/diary/${previousSlug}`);
  }
}

export async function createDiaryAction(formData: FormData) {
  await requireMinimumRole("admin");

  const payload = normalizePayload(formData);
  assertRequiredFields(payload, "/diary/new");
  await ensureSlugAvailable(payload.slug, "/diary/new");

  const diaryPath = getDiaryPath(payload.slug);
  await fs.mkdir(path.dirname(diaryPath), { recursive: true });
  await fs.writeFile(diaryPath, buildDiarySource(payload), "utf8");

  revalidateDiaryRoutes(payload.slug);
  redirect(payload.published ? `/diary/${payload.slug}` : `/diary/${payload.slug}/edit`);
}

export async function updateDiaryAction(originalSlug: string, formData: FormData) {
  await requireMinimumRole("admin");

  const redirectPath = `/diary/${originalSlug}/edit`;
  const payload = normalizePayload(formData);
  assertRequiredFields(payload, redirectPath);
  await ensureSlugAvailable(payload.slug, redirectPath, originalSlug);

  const originalPath = getDiaryPath(originalSlug);
  const targetPath = getDiaryPath(payload.slug);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, buildDiarySource(payload), "utf8");

  if (payload.slug !== originalSlug) {
    await fs.unlink(originalPath);
  }

  revalidateDiaryRoutes(payload.slug, originalSlug);
  redirect(payload.published ? `/diary/${payload.slug}` : `/diary/${payload.slug}/edit`);
}
