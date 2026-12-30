import Stripe from "stripe";

let client: Stripe | null = null;

/**
 * Lazy Stripe client. Throws a clear error on first use if the key is
 * missing, so the rest of the app (auth, pages) still works without it.
 */
export function getStripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    client = new Stripe(key);
  }
  return client;
}
