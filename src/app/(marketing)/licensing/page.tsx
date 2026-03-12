import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Licensing",
  description: "Understand your rights with Vindoe's 4 licensing tiers — Basic, Premium, Unlimited, and Exclusive.",
};

const TIERS = [
  {
    name: "Basic",
    price: "€39.95",
    color: "#a0a0a0",
    description: "For artists getting started. Stream on SoundCloud, YouTube, and small platforms.",
    features: [
      { label: "MP3 file", included: true },
      { label: "WAV file", included: false },
      { label: "STEM files", included: false },
      { label: "Up to 100,000 streams", included: true },
      { label: "Up to 2,500 sales", included: true },
      { label: "Monetization (Spotify, Apple Music, etc.)", included: false },
      { label: "Music video usage", included: false },
      { label: "Live performances", included: false },
      { label: "Radio broadcast", included: false },
      { label: "Non-Profit use", included: true },
      { label: "Content ID registration", included: false },
      { label: "Credit required (Prod. Vindoe)", included: true },
      { label: "Exclusive ownership", included: false },
      { label: "Instant download after purchase", included: true },
    ],
  },
  {
    name: "Premium",
    price: "€69.95",
    color: "#e63946",
    description: "The most popular choice. Includes stems and larger distribution rights.",
    isPopular: true,
    features: [
      { label: "MP3 file", included: true },
      { label: "WAV file", included: true },
      { label: "STEM files", included: false },
      { label: "Up to 500,000 streams", included: true },
      { label: "Up to 10,000 sales", included: true },
      { label: "Monetization (Spotify, Apple Music, etc.)", included: true },
      { label: "Music video usage", included: true },
      { label: "Live performances", included: true },
      { label: "Radio broadcast", included: true },
      { label: "Non-Profit use", included: true },
      { label: "Content ID registration", included: false },
      { label: "Credit required (Prod. Vindoe)", included: true },
      { label: "Exclusive ownership", included: false },
      { label: "Instant download after purchase", included: true },
    ],
  },
  {
    name: "Unlimited",
    price: "€109.95",
    color: "#f4a261",
    description: "Unlimited streaming and sales. Perfect for major label or large indie releases.",
    features: [
      { label: "MP3 file", included: true },
      { label: "WAV file", included: true },
      { label: "STEM files", included: true },
      { label: "Unlimited streams", included: true },
      { label: "Unlimited sales", included: true },
      { label: "Monetization (Spotify, Apple Music, etc.)", included: true },
      { label: "Music video usage", included: true },
      { label: "Live performances", included: true },
      { label: "Radio broadcast", included: true },
      { label: "Non-Profit use", included: true },
      { label: "Content ID registration", included: true },
      { label: "Credit required (Prod. Vindoe)", included: true },
      { label: "Exclusive ownership", included: false },
      { label: "Instant download after purchase", included: true },
    ],
  },
  {
    name: "Exclusive",
    price: "€499.95",
    color: "#c77dff",
    description: "Full ownership. Beat removed from store. Negotiate price for major releases.",
    features: [
      { label: "MP3 file", included: true },
      { label: "WAV file", included: true },
      { label: "STEM files", included: true },
      { label: "Unlimited streams", included: true },
      { label: "Unlimited sales", included: true },
      { label: "Monetization (Spotify, Apple Music, etc.)", included: true },
      { label: "Music video usage", included: true },
      { label: "Live performances", included: true },
      { label: "Radio broadcast", included: true },
      { label: "Non-Profit use", included: true },
      { label: "Content ID registration", included: true },
      { label: "Exclusive ownership (beat removed from store)", included: true },
      { label: "Instant download after purchase", included: true },
    ],
  },
];

export default function LicensingPage() {
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e63946] mb-3">
            Licensing
          </p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Know Your Rights
          </h1>
          <p className="text-[#a0a0a0] max-w-xl mx-auto leading-relaxed">
            Every beat on this store is available under 4 clear license tiers.
            Choose the one that fits your project and budget.
          </p>
        </div>

        {/* Tier cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-20">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative bg-[#111111] border rounded-xl p-6 flex flex-col ${
                tier.isPopular ? "border-[#e63946]" : "border-[#222222]"
              }`}
            >
              {tier.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#e63946] text-white text-xs font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}
              <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: tier.color }}>
                {tier.name}
              </div>
              <div className="text-2xl font-black text-white mb-1">{tier.price}</div>
              <p className="text-xs text-[#555555] mb-5 leading-relaxed">{tier.description}</p>

              <ul className="space-y-2.5 flex-1">
                {tier.features.map((feature) => (
                  <li key={feature.label} className="flex items-center gap-2.5 text-xs">
                    {feature.included ? (
                      <Check size={13} style={{ color: tier.color }} className="flex-shrink-0" />
                    ) : (
                      <X size={13} className="text-[#333333] flex-shrink-0" />
                    )}
                    <span className={feature.included ? "text-[#a0a0a0]" : "text-[#333333]"}>
                      {feature.label}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/beats"
                className="mt-6 block text-center text-sm font-semibold py-2.5 rounded border border-current transition-colors hover:bg-white/5"
                style={{ color: tier.color, borderColor: tier.color + "40" }}
              >
                Browse Beats
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-black mb-8 text-center">Common Questions</h2>
          <div className="space-y-6">
            {[
              {
                q: "Can multiple people buy the same beat?",
                a: "Yes, all licenses except Exclusive are non-exclusive. Once an Exclusive license is purchased, the beat is removed from the store.",
              },
              {
                q: "Do I need to credit Vindoe?",
                a: "Basic, Premium, and Unlimited licenses require you to credit \"Prod. by Vindoe\" in your song title or credits. Exclusive licenses do not require credit.",
              },
              {
                q: "What does 'streams' mean?",
                a: "Streams are counted across all platforms — Spotify, Apple Music, YouTube, SoundCloud, etc. If you expect to exceed 500K streams, choose Unlimited.",
              },
              {
                q: "Can I use a licensed beat for a music video?",
                a: "Yes. All licenses include music video rights for personal and commercial use.",
              },
              {
                q: "What about exclusive rights?",
                a: "Contact me directly for exclusive negotiations on specific beats. Pricing varies based on the beat's popularity and your project's scope.",
              },
            ].map(({ q, a }) => (
              <div key={q} className="border-b border-[#1a1a1a] pb-6">
                <h3 className="font-bold text-white mb-2">{q}</h3>
                <p className="text-sm text-[#a0a0a0] leading-relaxed">{a}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-[#555555] text-sm mb-4">
              Still have questions about licensing?
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#e63946] hover:text-[#c1121f] transition-colors"
            >
              Contact Vindoe →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
