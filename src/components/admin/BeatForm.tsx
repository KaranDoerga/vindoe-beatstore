"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { slugify, formatPrice, GENRES } from "@/lib/utils";
import type { Beat, License } from "@/generated/prisma/client";

// Beat type extended to include the new audioFileKey field (available after prisma db push)
type BeatWithAudio = Beat & { licenses: License[]; audioFileKey?: string | null };

interface BeatFormProps {
  beat?: BeatWithAudio;
}

const DEFAULT_LICENSES = [
  { type: "BASIC",     name: "Basic",     price: 2999,  features: ["MP3 + WAV files", "Up to 100,000 streams", "Must credit Vindoe"] },
  { type: "PREMIUM",   name: "Premium",   price: 5999,  features: ["MP3 + WAV + stems", "Up to 500,000 streams", "Must credit Vindoe"] },
  { type: "UNLIMITED", name: "Unlimited", price: 9999,  features: ["MP3 + WAV + stems", "Unlimited streams", "Must credit Vindoe"] },
  { type: "EXCLUSIVE", name: "Exclusive", price: 49900, features: ["Full exclusive rights", "Beat removed from store"] },
];

// ---------------------------------------------------------------------------
// FileUploadField
// ---------------------------------------------------------------------------

type UploadFolder = "covers" | "previews" | "audio";
type UploadStatus = "idle" | "uploading" | "done" | "error";

interface FileUploadFieldProps {
  label: string;
  accept: string;
  folder: UploadFolder;
  currentValue: string;
  onComplete: (result: { key: string; publicUrl: string | null }) => void;
  hint?: string;
}

function FileUploadField({ label, accept, folder, currentValue, onComplete, hint }: FileUploadFieldProps) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus("uploading");
    setProgress(0);

    try {
      // 1. Request presigned PUT URL
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type, folder }),
      });
      if (!res.ok) throw new Error("Failed to get upload URL");
      const { url, key, publicUrl } = await res.json();

      // 2. PUT file directly to S3 with progress tracking
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => (xhr.status === 200 ? resolve() : reject(new Error("S3 upload failed")));
        xhr.onerror = () => reject(new Error("S3 upload failed"));
        xhr.open("PUT", url);
        xhr.setRequestHeader("Content-Type", file.type);
        xhr.send(file);
      });

      setStatus("done");
      onComplete({ key, publicUrl });
    } catch {
      setStatus("error");
    }

    // Reset so the same file can be re-selected
    if (inputRef.current) inputRef.current.value = "";
  };

  const displayValue = currentValue
    ? currentValue.length > 55
      ? "…" + currentValue.slice(-45)
      : currentValue
    : null;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#a0a0a0]">{label}</label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={status === "uploading"}
          className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded bg-[#1a1a1a] border border-[#333] text-white hover:border-[#555] disabled:opacity-50 transition-colors"
        >
          {status === "uploading" ? `Uploading ${progress}%` : "Choose file"}
        </button>
        <span className="text-xs text-[#555555] truncate min-w-0">
          {status === "done" ? (
            <span className="text-green-500">Uploaded successfully</span>
          ) : status === "error" ? (
            <span className="text-red-500">Upload failed — try again</span>
          ) : displayValue ? (
            displayValue
          ) : (
            "No file chosen"
          )}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      {hint && <p className="text-xs text-[#555555] mt-0.5">{hint}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// BeatForm
// ---------------------------------------------------------------------------

export function BeatForm({ beat }: BeatFormProps) {
  const router = useRouter();
  const isEditing = !!beat;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle]           = useState(beat?.title ?? "");
  const [slug, setSlug]             = useState(beat?.slug ?? "");
  const [bpm, setBpm]               = useState(String(beat?.bpm ?? 100));
  const [key, setKey]               = useState(beat?.key ?? "Am");
  const [genre, setGenre]           = useState(beat?.genre ?? "Afro");
  const [tags, setTags]             = useState((beat?.tags ?? []).join(", "));
  const [description, setDescription] = useState(beat?.description ?? "");
  const [previewUrl, setPreviewUrl] = useState(beat?.previewUrl ?? "");
  const [coverImage, setCoverImage] = useState(beat?.coverImage ?? "");
  const [audioFileKey, setAudioFileKey] = useState(beat?.audioFileKey ?? "");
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

  const updateLicense = (index: number, field: string, value: unknown) => {
    setLicenses((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        if (field === "priceStr") {
          const num = parseFloat(value as string);
          return { ...l, priceStr: value as string, price: isNaN(num) ? 0 : Math.round(num * 100) };
        }
        return { ...l, [field]: value };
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
      ...(audioFileKey ? { audioFileKey } : {}),
      isFeatured,
      isPublished,
      ...(isEditing ? {} : {
        licenses: licenses.map(({ type, name, price, features }) => ({ type, name, price, features })),
      }),
    };

    const url = isEditing ? `/api/admin/beats/${beat!.id}` : "/api/admin/beats";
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
      <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-6 flex flex-col gap-6">
        <h2 className="font-bold text-sm uppercase tracking-wider text-[#555555]">Files</h2>

        {/* Cover image */}
        <div className="flex flex-col gap-2">
          <FileUploadField
            label="Cover Image"
            accept="image/jpeg,image/png,image/webp"
            folder="covers"
            currentValue={coverImage}
            onComplete={({ publicUrl }) => { if (publicUrl) setCoverImage(publicUrl); }}
          />
          <Input
            label=""
            placeholder="Or paste image URL"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            required
          />
        </div>

        {/* Preview audio */}
        <div className="flex flex-col gap-2">
          <FileUploadField
            label="Preview Audio (MP3)"
            accept="audio/mpeg,audio/mp3,audio/*"
            folder="previews"
            currentValue={previewUrl}
            onComplete={({ publicUrl }) => { if (publicUrl) setPreviewUrl(publicUrl); }}
            hint="Short clip played on the beat page. Should be watermarked."
          />
          <Input
            label=""
            placeholder="Or paste audio URL"
            value={previewUrl}
            onChange={(e) => setPreviewUrl(e.target.value)}
            required
          />
        </div>

        {/* Full audio download */}
        <FileUploadField
          label="Full Audio (customer download)"
          accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/*"
          folder="audio"
          currentValue={audioFileKey}
          onComplete={({ key }) => setAudioFileKey(key)}
          hint="Full-quality file delivered after purchase. Stored privately — customers access via a time-limited link."
        />
        {audioFileKey && (
          <p className="text-xs text-[#555555] -mt-4">S3 key: {audioFileKey}</p>
        )}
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
                  label="Price (EUR)"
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
