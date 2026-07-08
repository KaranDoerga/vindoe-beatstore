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
      </main>
      <Footer />
    </>
  );
}
