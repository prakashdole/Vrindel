import { getSessionUser } from '@/lib/auth';
import { checkoutAvailable, dodoConfig } from '@/lib/auth-config';
import { readEntitlement } from '@/lib/entitlements';

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ signedIn: false, checkout: checkoutAvailable });
  return Response.json({
    signedIn: true,
    checkout: checkoutAvailable,
    dodo: !!dodoConfig,
    entitlement: readEntitlement(user.id),
  });
}
