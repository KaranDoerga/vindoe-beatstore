"use client";

import Image from "next/image";
import Link from "next/link";
import { Play, Pause } from "lucide-react";
import { useState, useRef } from "react";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils";
import type { BeatWithLicenses } from "@/types";

interface BeatCardProps {
  beat: BeatWithLicenses;
}

export function BeatCard({ beat }: BeatCardProps) {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const lowestPrice = beat.licenses.reduce(
    (min: number, l: { price: number }) => (l.price < min ? l.price : min),
    Infinity
  );

  const togglePlay = async (e: React.MouseEvent) => {
    e.preventDefault();
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      setLoading(true);
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        // autoplay blocked or error
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Link href={`/beats/${beat.slug}`} className="group block">
      <div className="bg-[#111111] border border-[#1a1a1a] rounded-lg overflow-hidden transition-all duration-200 hover:border-[#333333] hover:translate-y-[-2px]">
        {/* Cover art */}
        <div className="relative aspect-square bg-[#1a1a1a] overflow-hidden">
          <Image
            src={beat.coverImage}
            alt={beat.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {/* Play overlay */}
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label={playing ? "Pause preview" : "Play preview"}
          >
            <span className="w-12 h-12 rounded-full bg-[#e63946] flex items-center justify-center shadow-lg">
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : playing ? (
                <Pause size={20} className="text-white" />
              ) : (
                <Play size={20} className="text-white ml-0.5" />
              )}
            </span>
          </button>
          {/* Playing indicator */}
          {playing && (
            <div className="absolute bottom-2 left-2 flex items-end gap-0.5 h-4">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="w-0.5 bg-[#e63946] rounded-full animate-pulse"
                  style={{
                    height: `${Math.random() * 12 + 4}px`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          )}
          <audio
            ref={audioRef}
            src={beat.previewUrl}
            onEnded={() => setPlaying(false)}
            preload="none"
          />
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-bold text-white truncate">{beat.title}</h3>
            <div className="flex flex-wrap gap-1 justify-end">
              {beat.genres.map((genre) => (
                <Badge key={genre} variant="accent">{genre}</Badge>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-[#a0a0a0]">
            <span>{beat.bpm} BPM · {beat.key}</span>
            <span className="font-semibold text-white">
              from {formatPrice(lowestPrice)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
