import { getSessionUser } from "@/lib/access";
import { getSubscription, hasActiveAccess } from "@/lib/subscription";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ active: false, status: null }, { status: 401 });
  }

  const subscription = await getSubscription(user.id);
  return Response.json({
    active: hasActiveAccess(subscription),
    status: subscription?.status ?? null,
  });
}