"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { GENRES, BPM_RANGES } from "@/lib/utils";

export function BeatFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentGenre = searchParams.get("genre") ?? "all";
  const currentBpm = searchParams.get("bpm") ?? "all";
  const currentSort = searchParams.get("sort") ?? "newest";

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      router.push(`/beats?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex flex-wrap gap-3 items-center">
      {/* Genre */}
      <select
        value={currentGenre}
        onChange={(e) => updateFilter("genre", e.target.value)}
        className="bg-[#111111] border border-[#222222] text-sm text-white rounded px-3 py-2 focus:outline-none focus:border-[#e63946] cursor-pointer"
      >
        <option value="all">All Genres</option>
        {GENRES.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>

      {/* BPM */}
      <select
        value={currentBpm}
        onChange={(e) => updateFilter("bpm", e.target.value)}
        className="bg-[#111111] border border-[#222222] text-sm text-white rounded px-3 py-2 focus:outline-none focus:border-[#e63946] cursor-pointer"
      >
        {BPM_RANGES.map((r, i) => (
          <option key={i} value={i === 0 ? "all" : `${r.min}-${r.max}`}>
            {r.label}
          </option>
        ))}
      </select>

      {/* Sort */}
      <select
        value={currentSort}
        onChange={(e) => updateFilter("sort", e.target.value)}
        className="bg-[#111111] border border-[#222222] text-sm text-white rounded px-3 py-2 focus:outline-none focus:border-[#e63946] cursor-pointer"
      >
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
        <option value="bpm-asc">BPM: Low to High</option>
        <option value="bpm-desc">BPM: High to Low</option>
        <option value="price-asc">Price: Low to High</option>
      </select>
    </div>
  );
}
