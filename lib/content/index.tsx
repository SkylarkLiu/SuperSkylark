import fs from "node:fs/promises";
import path from "node:path";

import { evaluate } from "@mdx-js/mdx";
import matter from "gray-matter";
import type { MDXComponents } from "mdx/types";
import { notFound } from "next/navigation";
import * as runtime from "react/jsx-runtime";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

import { useMDXComponents } from "@/mdx-components";

type ContentCollection = "articles" | "diary";

type BaseFrontmatter = {
  title: string;
  description: string;
  date: string;
  published: boolean;
  tags?: string[];
};

export type ArticleFrontmatter = BaseFrontmatter & {
  category?: string;
};

export type DiaryFrontmatter = BaseFrontmatter & {
  mood?: string;
};

export type ContentMeta<T extends BaseFrontmatter = BaseFrontmatter> = T & {
  slug: string;
};

type ContentEntry<T extends BaseFrontmatter = BaseFrontmatter> = {
  meta: ContentMeta<T>;
  content: string;
};

const contentDirectories: Record<ContentCollection, string> = {
  articles: path.join(process.cwd(), "content", "articles"),
  diary: path.join(process.cwd(), "content", "diary"),
};

function resolveCollectionDir(collection: ContentCollection) {
  return contentDirectories[collection];
}

async function readCollectionFilenames(collection: ContentCollection) {
  const directory = resolveCollectionDir(collection);
  const entries = await fs.readdir(directory, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
    .map((entry) => entry.name);
}

function parseFile<T extends BaseFrontmatter>(slug: string, raw: string) {
  const { data, content } = matter(raw);

  const meta = {
    slug,
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    date: String(data.date ?? ""),
    published: Boolean(data.published ?? false),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    ...(data.category ? { category: String(data.category) } : {}),
    ...(data.mood ? { mood: String(data.mood) } : {}),
  } as ContentMeta<T>;

  return { meta, content };
}

async function readEntry<T extends BaseFrontmatter>(
  collection: ContentCollection,
  slug: string,
) {
  const filepath = path.join(resolveCollectionDir(collection), `${slug}.mdx`);
  const file = await fs.readFile(filepath, "utf8");

  return parseFile<T>(slug, file);
}

export async function getAllContentMeta<T extends BaseFrontmatter>(
  collection: ContentCollection,
) {
  const filenames = await readCollectionFilenames(collection);

  const entries = await Promise.all(
    filenames.map(async (filename) => {
      const slug = filename.replace(/\.mdx$/, "");
      const filepath = path.join(resolveCollectionDir(collection), filename);
      const file = await fs.readFile(filepath, "utf8");

      return parseFile<T>(slug, file).meta;
    }),
  );

  return entries
    .filter((entry) => entry.published)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export async function getContentEntry<T extends BaseFrontmatter>(
  collection: ContentCollection,
  slug: string,
) {
  try {
    const entry = await readEntry<T>(collection, slug);

    if (!entry.meta.published) {
      notFound();
    }

    return entry as ContentEntry<T>;
  } catch {
    notFound();
  }
}

export async function getEditableContentEntry<T extends BaseFrontmatter>(
  collection: ContentCollection,
  slug: string,
) {
  try {
    return (await readEntry<T>(collection, slug)) as ContentEntry<T>;
  } catch {
    notFound();
  }
}

export async function getLatestArticles(limit = 3) {
  const articles = await getAllContentMeta<ArticleFrontmatter>("articles");

  return articles.slice(0, limit);
}

export async function renderMdx(source: string, components?: MDXComponents) {
  const evaluated = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeHighlight],
    useMDXComponents: () => ({
      ...useMDXComponents(),
      ...components,
    }),
  });

  return evaluated.default;
}

export function formatContentDate(date: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}
