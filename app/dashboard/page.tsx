import Link from "next/link";
import { requireActiveAccess } from "@/lib/access";
import { SignOutButton } from "@/components/sign-out-button";
import { Button } from "@/components/ui/button";

// Gated page: reads the session and subscription server-side.
export const instant = false;

export default async function DashboardPage() {
  // Redirects to /sign-in or /pricing when access is missing.
  const { user, subscription } = await requireActiveAccess();

  const periodEnd = subscription.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
    : "unknown";

  return (
    <main className="flex flex-1 flex-col items-center gap-8 px-6 py-24">
      <div className="w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          You have active access. Your current period ends on{" "}
          <strong>{periodEnd}</strong>.
        </p>

        {subscription.cancelAtPeriodEnd && (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            Your subscription is set to cancel at the end of the current period.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {/* Premium content would live here. */}
          <Link href="/dashboard/premium" className="w-full sm:w-auto">
            <Button className="w-full">Go to premium content</Button>
          </Link>
          <form action="/api/portal" method="post" className="w-full sm:w-auto">
            <Button type="submit" variant="outline" className="w-full">
              Manage subscription
            </Button>
          </form>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}