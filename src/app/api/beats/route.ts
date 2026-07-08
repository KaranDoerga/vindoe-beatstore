import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const genre = searchParams.get("genre");
  const bpm = searchParams.get("bpm");
  const sort = searchParams.get("sort") ?? "newest";

  const where: Prisma.BeatWhereInput = { isPublished: true };

  if (genre && genre !== "all") where.genres = { has: genre };

  if (bpm && bpm !== "all") {
    const [min, max] = bpm.split("-").map(Number);
    if (!isNaN(min) && !isNaN(max)) {
      where.bpm = { gte: min, lte: max };
    }
  }

  let orderBy: Prisma.BeatOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "oldest") orderBy = { createdAt: "asc" };
  else if (sort === "bpm-asc") orderBy = { bpm: "asc" };
  else if (sort === "bpm-desc") orderBy = { bpm: "desc" };

  const beats = await prisma.beat.findMany({
    where,
    include: { licenses: true },
    orderBy,
  });

  return NextResponse.json(beats);
}
