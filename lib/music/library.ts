import fs from "node:fs/promises";
import path from "node:path";

import type { MusicTrack } from "@/lib/music/types";

const musicDirectory = path.join(process.cwd(), "public", "music");
const supportedExtensions = new Set([".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac"]);

function createTitleFromFilename(filename: string) {
  return filename
    .replace(path.extname(filename), "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferArtist(filename: string) {
  const base = createTitleFromFilename(filename);
  return base.toLowerCase() === "space lion" ? "Seatbelts" : "未知艺术家";
}

function trackFromFilename(filename: string): MusicTrack {
  return {
    id: filename.toLowerCase(),
    title: createTitleFromFilename(filename),
    artist: inferArtist(filename),
    src: `/music/${encodeURIComponent(filename)}`,
    filename,
  };
}

export async function ensureMusicDirectory() {
  await fs.mkdir(musicDirectory, { recursive: true });
}

export async function listMusicTracks() {
  await ensureMusicDirectory();

  const entries = await fs.readdir(musicDirectory, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && supportedExtensions.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "zh-CN"));

  const prioritized = files.sort((a, b) => {
    if (a.toLowerCase() === "space lion.mp3") return -1;
    if (b.toLowerCase() === "space lion.mp3") return 1;
    return 0;
  });

  return prioritized.map(trackFromFilename);
}

export function sanitizeMusicFilename(filename: string) {
  const ext = path.extname(filename).toLowerCase();

  if (!supportedExtensions.has(ext)) {
    throw new Error("UNSUPPORTED_AUDIO_TYPE");
  }

  const base = path
    .basename(filename, ext)
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s/g, "-");

  if (!base) {
    throw new Error("INVALID_FILENAME");
  }

  return `${base}${ext}`;
}

export async function saveMusicFile(filename: string, bytes: Uint8Array) {
  await ensureMusicDirectory();
  const target = path.join(musicDirectory, filename);
  await fs.writeFile(target, bytes);
  return trackFromFilename(filename);
}
