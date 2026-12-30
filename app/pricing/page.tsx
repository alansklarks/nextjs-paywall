import { plans } from "@/lib/plans";
import { getSessionUser } from "@/lib/access";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// This page reads the session cookie to decide what to render, so it is
// request-dynamic. Opt out of instant-navigation validation (Cache Components).
export const instant = false;

export default async function PricingPage() {
  const user = await getSessionUser();

  return (
    <main className="flex flex-1 flex-col items-center gap-10 px-6 py-24">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Pricing</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {user
            ? "Subscribe to unlock full access."
            : "Create an account to subscribe."}
        </p>
      </div>

      <div className="grid w-full max-w-4xl gap-6 sm:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{plan.displayPrice}</div>
              <ul className="mt-4 flex flex-col gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                {plan.features.map((feature) => (
                  <li key={feature}>• {feature}</li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {user ? (
                <form action="/api/checkout" method="post">
                  <input type="hidden" name="plan" value={plan.id} />
                  <Button type="submit" disabled={!plan.priceId} className="w-full">
                    {plan.priceId ? "Subscribe" : "Billing not configured"}
                  </Button>
                </form>
              ) : (
                <a href="/sign-up" className="w-full">
                  <Button className="w-full">Sign up to subscribe</Button>
                </a>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  );
}