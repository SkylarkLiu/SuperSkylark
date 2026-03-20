import type { MetadataRoute } from "next";

import { getAllContentMeta } from "@/lib/content";
import { siteConfig } from "@/lib/config/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, diary] = await Promise.all([
    getAllContentMeta("articles"),
    getAllContentMeta("diary"),
  ]);

  const staticRoutes = ["", "/articles", "/tools", "/diary", "/contact"].map(
    (route) => ({
      url: `${siteConfig.siteUrl}${route}`,
      lastModified: new Date(),
    }),
  );

  const articleRoutes = articles.map((article) => ({
    url: `${siteConfig.siteUrl}/articles/${article.slug}`,
    lastModified: new Date(article.date),
  }));

  const diaryRoutes = diary.map((entry) => ({
    url: `${siteConfig.siteUrl}/diary/${entry.slug}`,
    lastModified: new Date(entry.date),
  }));

  return [...staticRoutes, ...articleRoutes, ...diaryRoutes];
}
