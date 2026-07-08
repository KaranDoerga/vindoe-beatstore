import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const beatSchema = z.object({
  title: z.string().min(1),
  slug: z.string().optional(),
  bpm: z.number().int().positive(),
  key: z.string().min(1),
  genres: z.array(z.string()).min(1),
  tags: z.array(z.string()),
  description: z.string().optional(),
  previewUrl: z.string().url(),
  coverImage: z.string().url(),
  audioFileKey: z.string().optional(),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
});

const licenseSchema = z.object({
  type: z.enum(["BASIC", "PREMIUM", "UNLIMITED", "EXCLUSIVE"]),
  name: z.string(),
  price: z.number().int().positive(),
  features: z.array(z.string()),
});

const createSchema = beatSchema.extend({
  licenses: z.array(licenseSchema).min(1),
});

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const beats = await prisma.beat.findMany({
    include: { licenses: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(beats);
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { licenses, ...beatData } = createSchema.parse(body);

    const slug = beatData.slug ?? slugify(beatData.title);

    const beat = await prisma.beat.create({
      data: {
        ...beatData,
        slug,
        licenses: { create: licenses },
      },
      include: { licenses: true },
    });

    return NextResponse.json(beat, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    console.error("[admin/beats POST]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
