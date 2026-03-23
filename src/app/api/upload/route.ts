import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPresignedPutUrl } from "@/lib/s3";
import { isAdminAuthenticated } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

const schema = z.object({
  filename: z.string().min(1),
  contentType: z.string().min(1),
  folder: z.enum(["previews", "covers", "audio"]),
});

// Folders where objects are publicly readable (no presigned GET needed)
const PUBLIC_FOLDERS = new Set(["previews", "covers"]);

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { filename, contentType, folder } = schema.parse(body);

    const ext = filename.split(".").pop() ?? "bin";
    const key = `${folder}/${uuidv4()}.${ext}`;

    const url = await getPresignedPutUrl(key, contentType);

    const publicUrl = PUBLIC_FOLDERS.has(folder)
      ? `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION ?? "eu-west-1"}.amazonaws.com/${key}`
      : null;

    return NextResponse.json({ url, key, publicUrl });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    console.error("[upload]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
