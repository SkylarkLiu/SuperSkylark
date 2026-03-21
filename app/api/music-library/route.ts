import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { hasMinimumRole } from "@/lib/auth/roles";
import { listMusicTracks, sanitizeMusicFilename, saveMusicFile } from "@/lib/music/library";

export async function GET() {
  const tracks = await listMusicTracks();
  return NextResponse.json({ tracks });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user || !hasMinimumRole(session.user.role, "admin")) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "MISSING_FILE" }, { status: 400 });
  }

  try {
    const filename = sanitizeMusicFilename(file.name);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const track = await saveMusicFile(filename, bytes);

    return NextResponse.json({ track });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UPLOAD_FAILED";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
