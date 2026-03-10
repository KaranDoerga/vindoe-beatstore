import { BeatCard } from "./BeatCard";
import type { BeatWithLicenses } from "@/types";

interface BeatGridProps {
  beats: BeatWithLicenses[];
}

export function BeatGrid({ beats }: BeatGridProps) {
  if (beats.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-4">🎵</p>
        <p className="text-[#a0a0a0]">No beats found. Try adjusting the filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {beats.map((beat) => (
        <BeatCard key={beat.id} beat={beat} />
      ))}
    </div>
  );
}
