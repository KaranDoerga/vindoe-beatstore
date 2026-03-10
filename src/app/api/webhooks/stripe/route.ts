import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { v4 as uuidv4 } from "uuid";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("[webhook] signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const { beatId, licenseId } = session.metadata ?? {};

      if (!beatId || !licenseId) break;

      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;

      await prisma.order.upsert({
        where: { stripeSessionId: session.id },
        create: {
          stripeSessionId: session.id,
          stripePaymentId: paymentIntentId,
          customerEmail: session.customer_details?.email ?? "",
          customerName: session.customer_details?.name ?? null,
          beatId,
          licenseId,
          amount: session.amount_total ?? 0,
          status: "COMPLETED",
          downloadToken: uuidv4(),
          downloadExpiry: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48h
        },
        update: {
          stripePaymentId: paymentIntentId,
          status: "COMPLETED",
        },
      });

      console.log(`[webhook] Order completed for beat ${beatId}`);
      break;
    }

    case "payment_intent.payment_failed": {
      const intent = event.data.object as Stripe.PaymentIntent;
      await prisma.order.updateMany({
        where: { stripePaymentId: intent.id },
        data: { status: "FAILED" },
      });
      break;
    }
  }

  return NextResponse.json({ received: true });
}
