import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import {
  syncSubscriptionFromStripe,
  syncFromInvoice,
  markSubscriptionCanceled,
} from "@/lib/stripe-sync";

/**
 * POST /api/webhooks/stripe
 * Verifies the Stripe signature and keeps the local subscription table
 * in sync. This is the single source of truth for paywall access.
 *
 * Note: reading the request body makes this route dynamic automatically.
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return new Response("Webhook not configured", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "invalid signature";
    console.error("Stripe webhook signature verification failed:", message);
    return new Response(`Webhook Error: ${message}`, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === "subscription" && session.subscription) {
          const subId =
            typeof session.subscription === "string"
              ? session.subscription
              : session.subscription.id;
          const stripe = getStripe();
          const sub = await stripe.subscriptions.retrieve(subId, {
            expand: ["customer"],
          });
          await syncSubscriptionFromStripe(sub);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        await syncSubscriptionFromStripe(
          event.data.object as Stripe.Subscription,
        );
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await markSubscriptionCanceled(sub.id);
        break;
      }

      case "invoice.paid":
      case "invoice.payment_succeeded": {
        await syncFromInvoice(event.data.object as Stripe.Invoice);
        break;
      }

      case "invoice.payment_failed": {
        await syncFromInvoice(event.data.object as Stripe.Invoice);
        break;
      }

      default:
        // Ignore other event types.
        break;
    }
  } catch (err) {
    console.error(`Stripe webhook ${event.type} handling failed:`, err);
    // Return 500 so Stripe retries with backoff.
    return new Response("Webhook handling failed", { status: 500 });
  }

  return new Response("received", { status: 200 });
}