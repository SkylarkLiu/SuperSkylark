import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { hasMinimumRole } from "@/lib/auth/roles";

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

function sanitizeFileName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user || !hasMinimumRole(session.user.role, "admin")) {
    return NextResponse.json({ error: "当前账号无权上传文章配图。" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "未检测到可上传的图片文件。" }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json({ error: "仅支持 PNG、JPG、WEBP、GIF、SVG 图片。" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const extension = path.extname(file.name) || ".png";
  const safeFileName = sanitizeFileName(path.basename(file.name, extension)) || "article-image";
  const fileName = `${Date.now()}-${safeFileName}${extension}`;
  const uploadDirectory = path.join(process.cwd(), "public", "uploads", "articles");
  const outputPath = path.join(uploadDirectory, fileName);

  await fs.mkdir(uploadDirectory, { recursive: true });
  await fs.writeFile(outputPath, buffer);

  return NextResponse.json({
    src: `/uploads/articles/${fileName}`,
    fileName,
  });
}
