import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-24 text-center">
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Everything, unlocked.
      </h1>
      <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
        One simple monthly plan. Full access, cancel anytime through the billing
        portal.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/pricing"
          className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-colors hover:bg-zinc-800 dark:hover:bg-zinc-200"
        >
          View pricing
        </Link>
        <Link
          href="/sign-in"
          className="rounded-full border border-zinc-300 px-6 py-3 font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Sign in
        </Link>
      </div>
    </main>
  );
}