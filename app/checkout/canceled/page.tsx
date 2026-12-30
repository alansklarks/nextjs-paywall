import Link from "next/link";

export default function CheckoutCanceledPage() {
  return (
    <main className="flex flex-1 flex-col items-center gap-6 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Checkout canceled</h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        No charge was made. You can subscribe whenever you&apos;re ready.
      </p>
      <Link
        href="/pricing"
        className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-colors hover:bg-zinc-800 dark:hover:bg-zinc-200"
      >
        Back to pricing
      </Link>
    </main>
  );
}