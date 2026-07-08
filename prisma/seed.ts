import { PrismaClient, LicenseType } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const LICENSE_DEFAULTS = [
  {
    type: LicenseType.BASIC,
    name: "Basic",
    price: 2999,
    features: [
      "MP3 + WAV files",
      "Up to 100,000 streams",
      "Non-exclusive rights",
      "Must credit Vindoe",
      "Not for resale",
    ],
  },
  {
    type: LicenseType.PREMIUM,
    name: "Premium",
    price: 5999,
    features: [
      "MP3 + WAV + stems",
      "Up to 500,000 streams",
      "Non-exclusive rights",
      "Must credit Vindoe",
      "Radio & YouTube monetization",
    ],
  },
  {
    type: LicenseType.UNLIMITED,
    name: "Unlimited",
    price: 9999,
    features: [
      "MP3 + WAV + stems",
      "Unlimited streams",
      "Non-exclusive rights",
      "Must credit Vindoe",
      "Radio, TV & sync licensing",
    ],
  },
  {
    type: LicenseType.EXCLUSIVE,
    name: "Exclusive",
    price: 49900,
    features: [
      "MP3 + WAV + stems",
      "Full exclusive rights",
      "Beat removed from store",
      "No credit required",
      "Unlimited commercial use",
    ],
  },
];

const BEATS = [
  {
    title: "Lagos Nights",
    slug: "lagos-nights",
    bpm: 98,
    key: "Am",
    genres: ["Afro"],
    tags: ["afrobeats", "late-night", "vibes", "melodic"],
    description:
      "A smooth Afrobeats instrumental with warm percussion, bright guitars, and hypnotic melodies. Perfect for laid-back anthems.",
    previewUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverImage: "https://placehold.co/600x600/111111/E63946?text=LAGOS+NIGHTS",
    isFeatured: true,
    isPublished: true,
  },
  {
    title: "Shatta Wave",
    slug: "shatta-wave",
    bpm: 115,
    key: "Dm",
    genres: ["Shatta"],
    tags: ["shatta", "dancehall", "energy", "riddim"],
    description:
      "High-energy Shatta riddim with punchy 808s, bright synths, and an infectious groove. Built for the dancefloor.",
    previewUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverImage: "https://placehold.co/600x600/111111/E63946?text=SHATTA+WAVE",
    isFeatured: true,
    isPublished: true,
  },
  {
    title: "Kingston Riddim",
    slug: "kingston-riddim",
    bpm: 88,
    key: "Fm",
    genres: ["Dancehall"],
    tags: ["dancehall", "reggae", "classic", "roots"],
    description:
      "Classic Dancehall vibes with deep bass, choppy guitars, and authentic riddim patterns. Straight from the yard.",
    previewUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverImage:
      "https://placehold.co/600x600/111111/E63946?text=KINGSTON+RIDDIM",
    isFeatured: false,
    isPublished: true,
  },
  {
    title: "Bass Drop",
    slug: "bass-drop",
    bpm: 140,
    key: "Cm",
    genres: ["Basshall"],
    tags: ["basshall", "bass", "dark", "heavy"],
    description:
      "Dark Basshall banger with sub-heavy bass, digital percussion, and menacing synth stabs. Not for the faint-hearted.",
    previewUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverImage: "https://placehold.co/600x600/111111/E63946?text=BASS+DROP",
    isFeatured: true,
    isPublished: true,
  },
  {
    title: "Urban Dreams",
    slug: "urban-dreams",
    bpm: 105,
    key: "Gm",
    genres: ["Trap"],
    tags: ["urban", "trap", "melodic", "emotional"],
    description:
      "Melodic urban trap with lush pads, intricate hi-hat patterns, and deep 808 bass. Cinematic and emotional.",
    previewUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    coverImage: "https://placehold.co/600x600/111111/E63946?text=URBAN+DREAMS",
    isFeatured: false,
    isPublished: true,
  },
];

async function main() {
  console.log("🌱 Seeding Vindoe beat store...");

  await prisma.order.deleteMany();
  await prisma.license.deleteMany();
  await prisma.beat.deleteMany();

  for (const beatData of BEATS) {
    const beat = await prisma.beat.create({
      data: {
        ...beatData,
        licenses: {
          create: LICENSE_DEFAULTS.map((l) => ({ ...l })),
        },
      },
    });
    console.log(`  ✓ Created beat: ${beat.title}`);
  }

  console.log(`\n✅ Seeded ${BEATS.length} beats with 4 licenses each.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
