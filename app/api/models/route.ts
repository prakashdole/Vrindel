import { catalog, defaultModel, plannedGroups } from '@/lib/models';
import { getSessionUser } from '@/lib/auth';
import { canChat, readEntitlement } from '@/lib/entitlements';

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to view models.' }, { status: 401 });
  const entitlement = readEntitlement(user.id);
  return Response.json({
    models: catalog().map(model => ({ ...model, available: canChat(user.id) })),
    defaultModelId: defaultModel()?.id ?? null,
    plannedGroups,
    paid: canChat(user.id),
    plan: entitlement?.plan ?? null,
  });
}
