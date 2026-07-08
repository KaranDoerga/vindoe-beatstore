import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Music, Clock, Hash } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AudioPlayer } from "@/components/beats/AudioPlayer";
import { LicenseCard } from "@/components/beats/LicenseCard";
import { Badge } from "@/components/ui/Badge";

interface BeatPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ success?: string; session_id?: string }>;
}

export async function generateMetadata({ params }: BeatPageProps): Promise<Metadata> {
  const { slug } = await params;
  const beat = await prisma.beat.findUnique({ where: { slug } });
  if (!beat) return {};
  return {
    title: beat.title,
    description: beat.description ?? `${beat.title} — ${beat.genres.join(", ")} instrumental by Vindoe. ${beat.bpm} BPM, Key of ${beat.key}.`,
    openGraph: {
      images: [beat.coverImage],
    },
  };
}

export async function generateStaticParams() {
  const beats = await prisma.beat.findMany({
    where: { isPublished: true },
    select: { slug: true },
  });
  return beats.map((b) => ({ slug: b.slug }));
}

const LICENSE_ORDER = ["BASIC", "PREMIUM", "UNLIMITED", "EXCLUSIVE"];

export default async function BeatPage({ params, searchParams }: BeatPageProps) {
  const { slug } = await params;
  const { success, session_id } = await searchParams;

  // Look up download token when user returns from Stripe
  let downloadToken: string | null = null;
  if (success && session_id) {
    const order = await prisma.order.findUnique({
      where: { stripeSessionId: session_id },
      select: { downloadToken: true, downloadExpiry: true, status: true },
    });
    if (
      order?.status === "COMPLETED" &&
      order.downloadToken &&
      order.downloadExpiry &&
      order.downloadExpiry > new Date()
    ) {
      downloadToken = order.downloadToken;
    }
  }

  const beat = await prisma.beat.findUnique({
    where: { slug, isPublished: true },
    include: {
      licenses: {
        orderBy: { price: "asc" },
      },
    },
  });

  if (!beat) notFound();

  const sortedLicenses = [...beat.licenses].sort(
    (a, b) =>
      LICENSE_ORDER.indexOf(a.type as string) -
      LICENSE_ORDER.indexOf(b.type as string)
  );

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back */}
        <Link
          href="/beats"
          className="inline-flex items-center gap-2 text-sm text-[#a0a0a0] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft size={16} /> Back to Beats
        </Link>

        {/* Success banner */}
        {success && (
          <div className="mb-8 bg-green-900/30 border border-green-700 rounded-lg px-5 py-4">
            <p className="text-green-400 font-semibold mb-2">
              ✓ Payment successful! Thank you for your purchase.
            </p>
            {downloadToken ? (
              <a
                href={`/api/download/${downloadToken}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-green-700 hover:bg-green-600 px-4 py-2 rounded-lg transition-colors"
              >
                Download your beat
              </a>
            ) : (
              <p className="text-green-300 text-sm">
                Your download link will be sent to your email shortly. Links are valid for 48 hours.
              </p>
            )}
          </div>
        )}

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Left: Cover + audio */}
          <div>
            <div className="relative aspect-square rounded-xl overflow-hidden bg-[#1a1a1a] mb-6">
              <Image
                src={beat.coverImage}
                alt={beat.title}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <AudioPlayer src={beat.previewUrl} title={beat.title} />
          </div>

          {/* Right: Metadata */}
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              {beat.genres.map((genre) => (
                <Badge key={genre} variant="accent">{genre}</Badge>
              ))}
              {beat.tags.map((tag) => (
                <Badge key={tag} variant="default">
                  {tag}
                </Badge>
              ))}
            </div>

            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-6">
              {beat.title}
            </h1>

            {beat.description && (
              <p className="text-[#a0a0a0] text-base leading-relaxed mb-8">
                {beat.description}
              </p>
            )}

            {/* Beat specs */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { icon: Clock, label: "BPM", value: String(beat.bpm) },
                { icon: Music, label: "Key", value: beat.key },
                { icon: Hash, label: "Genre", value: beat.genres.join(", ") },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-[#111111] border border-[#1a1a1a] rounded-lg p-4 text-center"
                >
                  <Icon size={16} className="text-[#e63946] mx-auto mb-2" />
                  <div className="text-xs text-[#555555] uppercase tracking-wider mb-1">
                    {label}
                  </div>
                  <div className="text-base font-bold text-white">{value}</div>
                </div>
              ))}
            </div>

            {/* License hint */}
            <div className="bg-[#111111] border border-[#1a1a1a] rounded-lg px-5 py-4">
              <p className="text-sm text-[#a0a0a0]">
                <span className="text-white font-semibold">Note:</span> All
                purchases include an MP3 preview only license for streaming. For
                WAV + stems + full rights, choose Premium or above.
              </p>
            </div>
          </div>
        </div>

        {/* License cards */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e63946] mb-2">
            Choose Your License
          </p>
          <h2 className="text-3xl font-black tracking-tight mb-8">
            Licensing Options
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {sortedLicenses.map((license) => (
              <LicenseCard
                key={license.id}
                license={license}
                beatId={beat.id}
                isPopular={license.type === "PREMIUM"}
              />
            ))}
          </div>
        </div>

        {/* License comparison CTA */}
        <div className="mt-12 text-center">
          <p className="text-[#555555] text-sm mb-2">
            Not sure which license to pick?
          </p>
          <Link
            href="/licensing"
            className="text-sm font-semibold text-[#e63946] hover:text-[#c1121f] transition-colors"
          >
            View full license comparison →
          </Link>
        </div>
      </div>
    </div>
  );
}
