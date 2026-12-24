import { getSessionUser } from '@/lib/auth';
import { dodoConfig } from '@/lib/auth-config';
import { createPortal } from '@/lib/dodo';

// Dodo's own portal handles plan changes, cancellation, cards and invoices. It shows the exact amount before any charge.
export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to manage your plan.' }, { status: 401 });
  if (!dodoConfig) return Response.json({ message: 'Billing isn’t open yet.' }, { status: 503 });
  try {
    const url = await createPortal(user.id, process.env.BETTER_AUTH_URL || new URL(request.url).origin);
    if (!url) return Response.json({ message: 'There is no subscription to manage on this account.' }, { status: 404 });
    return Response.json({ url });
  } catch {
    return Response.json({ message: 'Billing could not open. Try again.' }, { status: 502 });
  }
}
