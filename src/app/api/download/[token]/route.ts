import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPresignedGetUrl } from "@/lib/s3";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const order = await prisma.order.findUnique({
    where: { downloadToken: token },
    include: { beat: { select: { audioFileKey: true, title: true } } },
  });

  if (!order || order.status !== "COMPLETED") {
    return NextResponse.json({ error: "Invalid download link" }, { status: 404 });
  }

  if (!order.downloadExpiry || order.downloadExpiry < new Date()) {
    return NextResponse.json(
      { error: "This download link has expired. Please contact support." },
      { status: 410 }
    );
  }

  if (!order.beat.audioFileKey) {
    return NextResponse.json(
      { error: "File not yet available. Please contact support." },
      { status: 404 }
    );
  }

  // Presigned URL valid for 5 minutes — enough time to start the download
  const url = await getPresignedGetUrl(order.beat.audioFileKey, 300);

  return NextResponse.redirect(url);
}
