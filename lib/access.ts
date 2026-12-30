import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getSubscription, hasActiveAccess } from "@/lib/subscription";
import type { SubscriptionRow } from "@/lib/subscription";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
};

/**
 * Read the current better-auth session server-side.
 * Returns null when no valid session cookie is present.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) return null;
  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
  };
}

/** Redirect to /sign-in when there is no valid session. */
export async function requireSession(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");
  return user;
}

/** Redirect to /sign-in, then to /pricing unless the user has active access. */
export async function requireActiveAccess(): Promise<{
  user: SessionUser;
  subscription: SubscriptionRow;
}> {
  const user = await requireSession();
  const subscription = await getSubscription(user.id);
  if (!hasActiveAccess(subscription)) redirect("/pricing");
  return { user, subscription: subscription! };
}