import Link from "next/link";
import { requireActiveAccess } from "@/lib/access";

// Gated page: reads the session and subscription server-side.
export const instant = false;

export default async function PremiumPage() {
  // Redirects to /sign-in or /pricing when access is missing.
  await requireActiveAccess();

  return (
    <main className="flex flex-1 flex-col items-center gap-6 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Premium content</h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        This is where your paid content lives. Everything below the paywall goes
        here.
      </p>
      <Link href="/dashboard" className="underline">
        Back to dashboard
      </Link>
    </main>
  );
}