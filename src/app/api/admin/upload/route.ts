import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getAdminSession, hasRole } from "@/lib/auth";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 35 * 1024 * 1024; // 35 MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "staff")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      {
        error:
          "Unsupported file format. Please upload JPG, PNG, WebP, GIF, PDF, MP4, or WebM.",
      },
      { status: 400 }
    );
  }

  const isVideo = file.type.startsWith("video/");
  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    return NextResponse.json(
      {
        error: `File exceeds the ${isVideo ? "35 MB" : "10 MB"} size limit.`,
      },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeBase = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40);
  const fileName = `${Date.now()}-${safeBase || "media"}-${crypto
    .randomBytes(4)
    .toString("hex")}${ext}`;

  // Upload to Supabase Storage when configured
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "ceygo-media";
    const { error } = await supabase.storage
      .from(bucket)
      .upload(`uploads/${fileName}`, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (!error) {
      const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(`uploads/${fileName}`);
      return NextResponse.json({
        url: data.publicUrl,
        provider: "supabase",
        fileName,
      });
    }
  }

  // Fallback: save locally into public/uploads/
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  fs.writeFileSync(path.join(uploadDir, fileName), buffer);

  return NextResponse.json({
    url: `/uploads/${fileName}`,
    provider: "local",
    fileName,
  });
}
