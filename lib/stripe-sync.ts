import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { subscription, user } from "@/db/schema";

function customerIdOf(customer: Stripe.Subscription["customer"]): string {
  return typeof customer === "string" ? customer : customer.id;
}

function customerEmailOf(customer: Stripe.Subscription["customer"]): string | null {
  if (typeof customer === "string") return null;
  const email = (customer as Stripe.Customer).email;
  return email ?? null;
}

/** Seconds (Stripe) -> Date (Drizzle timestamp_ms mode). */
function toMs(seconds: number | null | undefined): Date | null {
  return seconds ? new Date(seconds * 1000) : null;
}

/**
 * Resolve the app user id for a Stripe subscription.
 * Priority: subscription metadata.userId, then an existing DB row for the
 * customer, then a user lookup by customer email.
 */
async function resolveUserId(
  stripeSub: Stripe.Subscription,
): Promise<string | null> {
  const metadataUserId = stripeSub.metadata?.userId;
  if (metadataUserId) return metadataUserId;

  const customerId = customerIdOf(stripeSub.customer);
  const [existing] = await db
    .select({ userId: subscription.userId })
    .from(subscription)
    .where(eq(subscription.stripeCustomerId, customerId))
    .limit(1);
  if (existing) return existing.userId;

  const email = customerEmailOf(stripeSub.customer);
  if (email) {
    const [byEmail] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email))
      .limit(1);
    if (byEmail) return byEmail.id;
  }

  return null;
}

/**
 * Insert or update the local subscription row from a Stripe subscription
 * object. This is the single source of truth for access control.
 */
export async function syncSubscriptionFromStripe(
  stripeSub: Stripe.Subscription,
): Promise<void> {
  const userId = await resolveUserId(stripeSub);
  if (!userId) {
    console.warn(
      `Stripe subscription ${stripeSub.id}: could not resolve a user; skipping sync`,
    );
    return;
  }

  // Stripe SDK v23: current period lives on the subscription items.
  const currentPeriodEnd = stripeSub.items?.data?.[0]?.current_period_end ?? null;

  const values = {
    userId,
    stripeCustomerId: customerIdOf(stripeSub.customer),
    stripeSubscriptionId: stripeSub.id,
    status: stripeSub.status,
    currentPeriodEnd: toMs(currentPeriodEnd),
    cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
  };

  // Conflict on user_id (the schema's unique constraint): resubscribing after
  // a cancellation repoints the existing row at the new Stripe subscription
  // instead of failing the insert and wedge-ing the webhook in a retry loop.
  await db
    .insert(subscription)
    .values(values)
    .onConflictDoUpdate({
      target: subscription.userId,
      set: {
        userId: values.userId,
        stripeCustomerId: values.stripeCustomerId,
        status: values.status,
        currentPeriodEnd: values.currentPeriodEnd,
        cancelAtPeriodEnd: values.cancelAtPeriodEnd,
        updatedAt: new Date(),
      },
    });
}

/** Mark a subscription as canceled (Stripe deleted the subscription). */
export async function markSubscriptionCanceled(
  stripeSubscriptionId: string,
): Promise<void> {
  await db
    .update(subscription)
    .set({ status: "canceled", cancelAtPeriodEnd: false, updatedAt: new Date() })
    .where(eq(subscription.stripeSubscriptionId, stripeSubscriptionId));
}

/** Update status/period from an invoice event (payment succeeded/failed). */
export async function syncFromInvoice(invoice: Stripe.Invoice): Promise<void> {
  // Stripe SDK v23: the subscription link lives on parent.subscription_details.
  const subRef = invoice.parent?.subscription_details?.subscription;
  const subId = typeof subRef === "string" ? subRef : (subRef?.id ?? null);
  if (!subId) return;

  const periodEnd = invoice.lines?.data?.[0]?.period?.end ?? null;

  await db
    .update(subscription)
    .set({
      status: invoice.status === "paid" ? "active" : "past_due",
      currentPeriodEnd: toMs(periodEnd),
      updatedAt: new Date(),
    })
    .where(eq(subscription.stripeSubscriptionId, subId));
}