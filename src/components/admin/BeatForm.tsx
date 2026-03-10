"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { slugify, formatPrice, GENRES } from "@/lib/utils";
import type { Beat, License } from "@/generated/prisma/client";

interface BeatFormProps {
  beat?: Beat & { licenses: License[] };
}

const DEFAULT_LICENSES = [
  { type: "BASIC", name: "Basic", price: 2999, features: ["MP3 + WAV files", "Up to 100,000 streams", "Must credit Vindoe"] },
  { type: "PREMIUM", name: "Premium", price: 5999, features: ["MP3 + WAV + stems", "Up to 500,000 streams", "Must credit Vindoe"] },
  { type: "UNLIMITED", name: "Unlimited", price: 9999, features: ["MP3 + WAV + stems", "Unlimited streams", "Must credit Vindoe"] },
  { type: "EXCLUSIVE", name: "Exclusive", price: 49900, features: ["Full exclusive rights", "Beat removed from store"] },
];

export function BeatForm({ beat }: BeatFormProps) {
  const router = useRouter();
  const isEditing = !!beat;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState(beat?.title ?? "");
  const [slug, setSlug] = useState(beat?.slug ?? "");
  const [bpm, setBpm] = useState(String(beat?.bpm ?? 100));
  const [key, setKey] = useState(beat?.key ?? "Am");
  const [genre, setGenre] = useState(beat?.genre ?? "Afro");
  const [tags, setTags] = useState((beat?.tags ?? []).join(", "));
  const [description, setDescription] = useState(beat?.description ?? "");
  const [previewUrl, setPreviewUrl] = useState(beat?.previewUrl ?? "");
  const [coverImage, setCoverImage] = useState(beat?.coverImage ?? "");
  const [isFeatured, setIsFeatured] = useState(beat?.isFeatured ?? false);
  const [isPublished, setIsPublished] = useState(beat?.isPublished ?? false);

  const [licenses, setLicenses] = useState(
    beat?.licenses.map((l) => ({
      type: l.type as string,
      name: l.name,
      price: l.price,
      features: l.features,
      priceStr: String(l.price / 100),
    })) ??
    DEFAULT_LICENSES.map((l) => ({ ...l, priceStr: String(l.price / 100) }))
  );

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing) setSlug(slugify(val));
  };

  const updateLicense = (index: number, key: string, value: unknown) => {
    setLicenses((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        if (key === "priceStr") {
          const num = parseFloat(value as string);
          return { ...l, priceStr: value as string, price: isNaN(num) ? 0 : Math.round(num * 100) };
        }
        return { ...l, [key]: value };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      title,
      slug,
      bpm: Number(bpm),
      key,
      genre,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      description,
      previewUrl,
      coverImage,
      isFeatured,
      isPublished,
      ...(isEditing ? {} : { licenses: licenses.map(({ type, name, price, features }) => ({ type, name, price, features })) }),
    };

    const url = isEditing
      ? `/api/admin/beats/${beat!.id}`
      : "/api/admin/beats";
    const method = isEditing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);

    if (res.ok) {
      router.push("/admin/beats");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ? JSON.stringify(data.error) : "Failed to save beat");
    }
  };

  const handleDelete = async () => {
    if (!beat || !confirm(`Delete "${beat.title}"? This cannot be undone.`)) return;
    setLoading(true);
    await fetch(`/api/admin/beats/${beat.id}`, { method: "DELETE" });
    router.push("/admin/beats");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Basic info */}
      <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-6 flex flex-col gap-4">
        <h2 className="font-bold text-sm uppercase tracking-wider text-[#555555]">Beat Info</h2>
        <Input label="Title" value={title} onChange={(e) => handleTitleChange(e.target.value)} required />
        <Input label="Slug (URL)" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        <div className="grid grid-cols-2 gap-4">
          <Input label="BPM" type="number" value={bpm} onChange={(e) => setBpm(e.target.value)} required />
          <Input label="Key (e.g. Am, F#m)" value={key} onChange={(e) => setKey(e.target.value)} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[#a0a0a0]">Genre</label>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="bg-[#111111] border border-[#222222] text-white rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[#e63946]"
          >
            {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <Input label="Tags (comma-separated)" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="afrobeats, vibes, melodic" />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[#a0a0a0]">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="bg-[#111111] border border-[#222222] text-white rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[#e63946] resize-none"
            placeholder="Describe the vibe of this beat..."
          />
        </div>
      </div>

      {/* Files */}
      <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-6 flex flex-col gap-4">
        <h2 className="font-bold text-sm uppercase tracking-wider text-[#555555]">Files</h2>
        <Input label="Preview URL (MP3)" value={previewUrl} onChange={(e) => setPreviewUrl(e.target.value)} placeholder="https://..." required />
        <Input label="Cover Image URL" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="https://..." required />
        <p className="text-xs text-[#555555]">Upload files to S3 first via the Upload API, then paste the URL here.</p>
      </div>

      {/* Licenses — only shown for new beats */}
      {!isEditing && (
        <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-6 flex flex-col gap-5">
          <h2 className="font-bold text-sm uppercase tracking-wider text-[#555555]">License Pricing</h2>
          {licenses.map((license, i) => (
            <div key={license.type} className="border border-[#222222] rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-sm">{license.name}</span>
                <span className="text-xs text-[#555555]">{license.type}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Price (USD)"
                  type="number"
                  step="0.01"
                  value={license.priceStr}
                  onChange={(e) => updateLicense(i, "priceStr", e.target.value)}
                />
                <div className="flex items-end pb-2">
                  <span className="text-sm text-[#a0a0a0]">= {formatPrice(license.price)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Visibility */}
      <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-6 flex flex-col gap-4">
        <h2 className="font-bold text-sm uppercase tracking-wider text-[#555555]">Visibility</h2>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="w-4 h-4 accent-[#e63946]"
          />
          <span className="text-sm text-white">Published (visible on store)</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="w-4 h-4 accent-[#e63946]"
          />
          <span className="text-sm text-white">Featured on homepage</span>
        </label>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" loading={loading} size="lg" className="flex-1">
          {isEditing ? "Save Changes" : "Create Beat"}
        </Button>
        {isEditing && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={handleDelete}
            className="text-red-500 hover:bg-red-900/20"
          >
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}
