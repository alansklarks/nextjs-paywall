export type Plan = {
  id: string;
  name: string;
  description: string;
  /** Display price for the pricing page. Edit to match your Stripe price. */
  displayPrice: string;
  /** Env var holding the Stripe price ID (single source: .env). */
  priceId: string;
  features: string[];
};

export const plans: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    description: "Full access, billed monthly. Cancel anytime.",
    displayPrice: "$9/month", // TODO: adjust to your real price
    priceId: process.env.STRIPE_PRICE_ID ?? "",
    features: [
      "Everything, no limits",
      "Cancel anytime via billing portal",
      "Monthly billing",
    ],
  },
];

export function getPlan(id: string): Plan | undefined {
  return plans.find((p) => p.id === id);
}
