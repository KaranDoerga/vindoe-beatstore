import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#e63946] opacity-[0.04] rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-3xl">
          {/* Genre tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            {["Afro", "Dancehall", "Shatta", "Basshall", "Urban"].map(
              (genre) => (
                <span
                  key={genre}
                  className="text-xs font-medium px-3 py-1 rounded-full border border-[#222222] text-[#a0a0a0] uppercase tracking-wider"
                >
                  {genre}
                </span>
              )
            )}
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-none tracking-tight mb-6">
            BEATS THAT
            <br />
            <span className="text-[#e63946]">MOVE</span> CULTURE.
          </h1>

          <p className="text-lg text-[#a0a0a0] leading-relaxed max-w-xl mb-10">
            Premium instrumentals crafted for artists who don&apos;t compromise.
            License a beat, own your sound.
          </p>

          {/* CTA */}
          <div className="flex flex-wrap gap-4">
            <Link
              href="/beats"
              className="inline-flex items-center gap-2 bg-[#e63946] hover:bg-[#c1121f] text-white font-semibold px-8 py-4 rounded text-base transition-colors"
            >
              Browse All Beats
            </Link>
            <Link
              href="/licensing"
              className="inline-flex items-center gap-2 border border-[#333333] text-[#a0a0a0] hover:text-white hover:border-[#555555] font-medium px-8 py-4 rounded text-base transition-colors"
            >
              View Licensing
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-20 flex flex-wrap gap-8 pt-8 border-t border-[#1a1a1a]">
          {[
            { value: "100+", label: "Beats Available" },
            { value: "4", label: "License Tiers" },
            { value: "5", label: "Genres" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-black text-[#e63946]">
                {stat.value}
              </div>
              <div className="text-sm text-[#555555] mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
