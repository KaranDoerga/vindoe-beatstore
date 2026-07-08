import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  bpm: z.number().int().positive().optional(),
  key: z.string().min(1).optional(),
  genres: z.array(z.string()).min(1).optional(),
  tags: z.array(z.string()).optional(),
  description: z.string().optional(),
  previewUrl: z.string().url().optional(),
  coverImage: z.string().url().optional(),
  audioFileKey: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const beat = await prisma.beat.findUnique({
    where: { id },
    include: { licenses: true, orders: { orderBy: { createdAt: "desc" }, take: 10 } },
  });

  if (!beat) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(beat);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const data = updateSchema.parse(body);

    const beat = await prisma.beat.update({
      where: { id },
      data,
      include: { licenses: true },
    });

    return NextResponse.json(beat);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    console.error("[admin/beats PUT]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.beat.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
