import Link from "next/link";
import { SubscriptionStatus } from "@/components/subscription-status";

export default function CheckoutSuccessPage() {
  return (
    <main className="flex flex-1 flex-col items-center gap-6 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">
        You&apos;re in! 🎉
      </h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        Thanks for subscribing. Access activates as soon as the webhook lands —
        give it a few seconds, then head to your dashboard.
      </p>
      <SubscriptionStatus />
      <Link
        href="/dashboard"
        className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-colors hover:bg-zinc-800 dark:hover:bg-zinc-200"
      >
        Go to dashboard
      </Link>
    </main>
  );
}