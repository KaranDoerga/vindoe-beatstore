import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedBeats } from "@/components/home/FeaturedBeats";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const beats = await prisma.beat.findMany({
    where: { isPublished: true, isFeatured: true },
    include: { licenses: true },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  return (
    <>
      <Header />
      <main className="pt-16">
        <HeroSection />
        <FeaturedBeats beats={beats} />

        {/* Genre strip */}
        <section className="border-t border-[#1a1a1a] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#555555] text-center mb-8">
              Specialties
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { genre: "Dancehall", desc: "Authentic urban riddim" },
                { genre: "Kizomba", desc: "Smooth, romantic, danceable" },
                { genre: "Shatta", desc: "High-energy dance anthem" },
                { genre: "Basshall", desc: "Sub-heavy digital chaos" },
                { genre: "Afro", desc: "Warm, rhythmic, African-inspired" },
              ].map(({ genre, desc }) => (
                <div
                  key={genre}
                  className="bg-[#111111] border border-[#1a1a1a] rounded-lg px-6 py-4 text-center hover:border-[#e63946]/30 transition-colors"
                >
                  <div className="text-base font-bold text-white">{genre}</div>
                  <div className="text-xs text-[#555555] mt-1">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
