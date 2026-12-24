import { getSessionUser } from '@/lib/auth';
import { checkoutAvailable, missingDodoSettings } from '@/lib/auth-config';
import { createCheckout } from '@/lib/dodo';
import { isPlanId } from '@/lib/plans';
import { readEntitlement } from '@/lib/entitlements';

const pending = new Map<string, number>();

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to choose a plan.' }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { plan?: unknown };
  if (body.plan === 'api' || !isPlanId(body.plan)) {
    return Response.json({ message: 'Choose Core or Pro.' }, { status: 400 });
  }
  const current = readEntitlement(user.id);
  // A second checkout would start a second subscription and bill twice.
  if (current && (current.status === 'active' || current.status === 'ending')) {
    return Response.json({ message: current.plan === body.plan ? 'This plan is already active.' : 'Change your current plan from Manage billing.' }, { status: 409 });
  }
  if (!checkoutAvailable) {
    const missing = missingDodoSettings();
    return Response.json({ message: missing.length ? 'Checkout is unavailable until these settings are present: ' + missing.join(', ') + '.' : 'Checkout is unavailable.' }, { status: 503 });
  }
  const stamp = pending.get(user.id) ?? 0;
  if (Date.now() - stamp < 4000) return Response.json({ message: 'Checkout is already starting.' }, { status: 429 });
  pending.set(user.id, Date.now());
  try {
    const origin = process.env.BETTER_AUTH_URL || new URL(request.url).origin;
    const session = await createCheckout({
      userId: user.id, email: user.email, name: user.name || user.email, plan: body.plan, origin,
    });
    return Response.json(session);
  } catch {
    pending.delete(user.id);
    return Response.json({ message: 'Dodo checkout could not start. Try again.' }, { status: 502 });
  }
}
