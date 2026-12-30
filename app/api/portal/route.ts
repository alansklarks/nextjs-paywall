import { redirect } from "next/navigation";
import { getStripe } from "@/lib/stripe";
import { getSessionUser } from "@/lib/access";
import { getSubscription } from "@/lib/subscription";

/**
 * POST /api/portal
 * Opens the Stripe billing portal so the user can manage/cancel their
 * subscription. Requires an existing subscription row.
 */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");

  const sub = await getSubscription(user.id);
  if (!sub?.stripeCustomerId) redirect("/pricing");

  const stripe = getStripe();
  const origin = new URL(request.url).origin;

  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripeCustomerId,
    return_url: `${origin}/dashboard`,
  });

  redirect(session.url);
}