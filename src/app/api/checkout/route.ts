import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

const schema = z.object({
  beatId: z.string().min(1),
  licenseId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { beatId, licenseId } = schema.parse(body);

    const beat = await prisma.beat.findUnique({
      where: { id: beatId, isPublished: true },
    });

    if (!beat) {
      return NextResponse.json({ error: "Beat not found" }, { status: 404 });
    }

    const license = await prisma.license.findUnique({
      where: { id: licenseId, beatId },
    });

    if (!license) {
      return NextResponse.json({ error: "License not found" }, { status: 404 });
    }

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ??
      req.nextUrl.origin;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: license.price,
            product_data: {
              name: `${beat.title} — ${license.name} License`,
              description: `${beat.genres.join(", ")} · ${beat.bpm} BPM · Key of ${beat.key}`,
              images: beat.coverImage.startsWith("http")
                ? [beat.coverImage]
                : [],
            },
          },
        },
      ],
      success_url: `${origin}/beats/${beat.slug}?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/beats/${beat.slug}`,
      metadata: {
        beatId: beat.id,
        licenseId: license.id,
        beatSlug: beat.slug,
        licenseType: license.type,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    console.error("[checkout]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
