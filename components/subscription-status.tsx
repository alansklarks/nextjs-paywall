"use client";

import { useQuery } from "@tanstack/react-query";

type StatusResponse = { active: boolean; status: string | null };

async function fetchSubscriptionStatus(): Promise<StatusResponse> {
  const res = await fetch("/api/subscription-status");
  if (!res.ok) throw new Error("Failed to check subscription status");
  return res.json();
}

export function SubscriptionStatus() {
  const { data, isError } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: fetchSubscriptionStatus,
    refetchInterval: (query) => {
      if (query.state.error) return false;
      const status = query.state.data as StatusResponse | undefined;
      return status?.active ? false : 2000;
    },
  });

  if (isError) {
    return (
      <p className="text-sm text-red-600 dark:text-red-400">
        Could not verify your subscription. Try reloading the page.
      </p>
    );
  }

  if (!data) {
    return <p className="text-sm text-zinc-500">Checking subscription status…</p>;
  }

  if (data.active) {
    return (
      <p className="text-sm font-medium text-green-600 dark:text-green-400">
        Subscription active — full access enabled.
      </p>
    );
  }

  return (
    <p className="animate-pulse text-sm text-zinc-500">
      Waiting for Stripe to confirm your subscription…
    </p>
  );
}