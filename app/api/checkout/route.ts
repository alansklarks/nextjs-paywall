import { redirect } from "next/navigation";
import { getStripe } from "@/lib/stripe";
import { getSessionUser } from "@/lib/access";
import { getSubscription, hasActiveAccess } from "@/lib/subscription";
import { plans } from "@/lib/plans";

/**
 * POST /api/checkout
 * Creates a Stripe Checkout Session for the monthly plan and redirects
 * the browser to Stripe's hosted checkout page.
 */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");

  // Already paying? Don't let them create a second subscription.
  const existing = await getSubscription(user.id);
  if (hasActiveAccess(existing)) redirect("/dashboard");

  const form = await request.formData();
  const planId = String(form.get("plan") ?? "monthly");
  const plan = plans.find((p) => p.id === planId);
  if (!plan?.priceId) {
    return new Response("Unknown plan or STRIPE_PRICE_ID not configured", {
      status: 400,
    });
  }

  const stripe = getStripe();
  const origin = new URL(request.url).origin;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: plan.priceId, quantity: 1 }],
    client_reference_id: user.id,
    customer_email: user.email,
    // Mirror the user id onto the subscription so webhooks can resolve it
    // even if the customer is created directly in the Stripe dashboard.
    subscription_data: { metadata: { userId: user.id } },
    metadata: { userId: user.id },
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout/canceled`,
  });

  if (!session.url) {
    return new Response("Failed to create checkout session", { status: 500 });
  }
  redirect(session.url);
}