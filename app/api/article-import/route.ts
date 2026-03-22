import path from "node:path";

import matter from "gray-matter";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { hasMinimumRole } from "@/lib/auth/roles";

const SUPPORTED_EXTENSIONS = [".md", ".mdx", ".markdown", ".txt", ".html", ".htm", ".json"] as const;

type ParsedArticlePayload = {
  title: string;
  slug: string;
  description: string;
  date: string;
  category: string;
  tags: string;
  content: string;
  published: boolean;
  sourceFormat: string;
};

function sanitizeSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeDate(input?: string) {
  if (!input) {
    return new Date().toISOString().slice(0, 10);
  }

  const normalized = new Date(input);
  return Number.isNaN(normalized.getTime())
    ? new Date().toISOString().slice(0, 10)
    : normalized.toISOString().slice(0, 10);
}

function stripHtml(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<\/(p|div|section|article|h1|h2|h3|h4|h5|h6|li)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function firstMeaningfulParagraph(content: string) {
  return (
    content
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.replace(/^#+\s*/g, "").trim())
      .find(Boolean) || ""
  );
}

function parseMarkdownLike(fileName: string, raw: string): ParsedArticlePayload {
  const { data, content } = matter(raw);
  const title =
    String(data.title ?? "").trim() ||
    content.match(/^#\s+(.+)$/m)?.[1]?.trim() ||
    path.basename(fileName, path.extname(fileName));
  const description =
    String(data.description ?? data.summary ?? data.excerpt ?? "").trim() || firstMeaningfulParagraph(content);
  const tags = Array.isArray(data.tags) ? data.tags.map(String).join(", ") : String(data.tags ?? "").trim();
  const category = String(data.category ?? data.section ?? "").trim();

  return {
    title,
    slug: sanitizeSlug(String(data.slug ?? title)),
    description,
    date: normalizeDate(String(data.date ?? "")),
    category,
    tags,
    content: content.trim(),
    published: Boolean(data.published ?? true),
    sourceFormat: path.extname(fileName).replace(".", "").toUpperCase(),
  };
}

function parseJson(fileName: string, raw: string): ParsedArticlePayload {
  const data = JSON.parse(raw) as Record<string, unknown>;
  const title = String(data.title ?? data.name ?? data.subject ?? path.basename(fileName, path.extname(fileName))).trim();
  const description = String(data.description ?? data.summary ?? data.excerpt ?? "").trim();
  const content = String(data.content ?? data.body ?? data.markdown ?? data.text ?? "").trim();
  const tagsValue = data.tags;
  const tags = Array.isArray(tagsValue) ? tagsValue.map(String).join(", ") : String(tagsValue ?? "").trim();

  return {
    title,
    slug: sanitizeSlug(String(data.slug ?? title)),
    description: description || firstMeaningfulParagraph(content),
    date: normalizeDate(String(data.date ?? data.publishedAt ?? "")),
    category: String(data.category ?? data.section ?? "").trim(),
    tags,
    content,
    published: Boolean(data.published ?? true),
    sourceFormat: "JSON",
  };
}

function parseText(fileName: string, raw: string): ParsedArticlePayload {
  const title = path.basename(fileName, path.extname(fileName));
  const content = raw.trim();

  return {
    title,
    slug: sanitizeSlug(title),
    description: firstMeaningfulParagraph(content),
    date: normalizeDate(),
    category: "",
    tags: "",
    content,
    published: true,
    sourceFormat: path.extname(fileName).replace(".", "").toUpperCase() || "TEXT",
  };
}

function parseHtml(fileName: string, raw: string): ParsedArticlePayload {
  const titleMatch = raw.match(/<title>(.*?)<\/title>/i)?.[1]?.trim();
  const content = stripHtml(raw);
  const title = titleMatch || path.basename(fileName, path.extname(fileName));

  return {
    title,
    slug: sanitizeSlug(title),
    description: firstMeaningfulParagraph(content),
    date: normalizeDate(),
    category: "",
    tags: "",
    content,
    published: true,
    sourceFormat: "HTML",
  };
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user || !hasMinimumRole(session.user.role, "admin")) {
    return NextResponse.json({ error: "当前账号无权导入文章。" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "未检测到可导入的文章文件。" }, { status: 400 });
  }

  const extension = path.extname(file.name).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.includes(extension as (typeof SUPPORTED_EXTENSIONS)[number])) {
    return NextResponse.json(
      {
        error: `当前仅支持 ${SUPPORTED_EXTENSIONS.join(" / ")} 格式导入。`,
      },
      { status: 400 },
    );
  }

  const raw = await file.text();

  try {
    let payload: ParsedArticlePayload;

    if (extension === ".md" || extension === ".mdx" || extension === ".markdown") {
      payload = parseMarkdownLike(file.name, raw);
    } else if (extension === ".html" || extension === ".htm") {
      payload = parseHtml(file.name, raw);
    } else if (extension === ".json") {
      payload = parseJson(file.name, raw);
    } else {
      payload = parseText(file.name, raw);
    }

    if (!payload.content) {
      return NextResponse.json({ error: "文件已读取，但未解析出可用的正文内容。" }, { status: 400 });
    }

    return NextResponse.json({
      article: payload,
      supportedFormats: SUPPORTED_EXTENSIONS,
    });
  } catch {
    return NextResponse.json({ error: "文章解析失败，请检查文件格式是否完整。" }, { status: 400 });
  }
}
