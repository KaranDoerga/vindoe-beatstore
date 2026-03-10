import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BeatCard } from "@/components/beats/BeatCard";
import type { BeatWithLicenses } from "@/types";

interface FeaturedBeatsProps {
  beats: BeatWithLicenses[];
}

export function FeaturedBeats({ beats }: FeaturedBeatsProps) {
  if (beats.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e63946] mb-2">
            Featured
          </p>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            Latest Drops
          </h2>
        </div>
        <Link
          href="/beats"
          className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-[#a0a0a0] hover:text-white transition-colors"
        >
          View all beats <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {beats.map((beat) => (
          <BeatCard key={beat.id} beat={beat} />
        ))}
      </div>

      <div className="mt-8 sm:hidden text-center">
        <Link
          href="/beats"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#a0a0a0] hover:text-white transition-colors"
        >
          View all beats <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
