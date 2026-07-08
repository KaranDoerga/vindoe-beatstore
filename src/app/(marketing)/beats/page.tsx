import { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { BeatGrid } from "@/components/beats/BeatGrid";
import { BeatFilters } from "@/components/beats/BeatFilters";
import { BPM_RANGES } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Browse Beats",
  description: "Filter and explore Vindoe's full catalog of Afro, Dancehall, Shatta, Basshall and Urban instrumentals.",
};

interface BeatsPageProps {
  searchParams: Promise<{
    genre?: string;
    bpm?: string;
    sort?: string;
  }>;
}

export default async function BeatsPage({ searchParams }: BeatsPageProps) {
  const params = await searchParams;
  const { genre, bpm, sort } = params;

  // Build where clause
  const where: Prisma.BeatWhereInput = { isPublished: true };

  if (genre && genre !== "all") {
    where.genres = { has: genre };
  }

  if (bpm && bpm !== "all") {
    const [minStr, maxStr] = bpm.split("-");
    const min = Number(minStr);
    const max = Number(maxStr);
    if (!isNaN(min) && !isNaN(max)) {
      where.bpm = { gte: min, lte: max };
    }
  }

  // Build order clause
  let orderBy: Prisma.BeatOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "oldest") orderBy = { createdAt: "asc" };
  else if (sort === "bpm-asc") orderBy = { bpm: "asc" };
  else if (sort === "bpm-desc") orderBy = { bpm: "desc" };

  const beats = await prisma.beat.findMany({
    where,
    include: { licenses: true },
    orderBy,
  });

  // Price sort (done in JS since it requires joining license prices)
  const sortedBeats =
    sort === "price-asc"
      ? [...beats].sort((a, b) => {
          const aMin = Math.min(...a.licenses.map((l) => l.price));
          const bMin = Math.min(...b.licenses.map((l) => l.price));
          return aMin - bMin;
        })
      : beats;

  const bpmLabel =
    bpm && bpm !== "all"
      ? BPM_RANGES.find((r) => {
          const [min, max] = bpm.split("-").map(Number);
          return r.min === min && r.max === max;
        })?.label ?? ""
      : "";

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e63946] mb-2">
            Catalog
          </p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
            Browse Beats
          </h1>
          <p className="text-[#a0a0a0] mt-3">
            {sortedBeats.length} beat{sortedBeats.length !== 1 ? "s" : ""}
            {genre && genre !== "all" ? ` in ${genre}` : ""}
            {bpmLabel ? ` · ${bpmLabel}` : ""}
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <Suspense>
            <BeatFilters />
          </Suspense>
        </div>

        {/* Grid */}
        <BeatGrid beats={sortedBeats} />
      </div>
    </div>
  );
}
