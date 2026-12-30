import { eq } from "drizzle-orm";
import { db } from "@/db";
import { subscription } from "@/db/schema";

export type SubscriptionRow = typeof subscription.$inferSelect;

/** Access is granted only for status === "active" (past_due denies immediately). */
export function hasActiveAccess(sub: SubscriptionRow | null): boolean {
  return sub?.status === "active";
}

export async function getSubscription(
  userId: string,
): Promise<SubscriptionRow | null> {
  const [row] = await db
    .select()
    .from(subscription)
    .where(eq(subscription.userId, userId))
    .limit(1);
  return row ?? null;
}
