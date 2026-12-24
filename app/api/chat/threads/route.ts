import { getSessionUser } from '@/lib/auth';
import { canChat } from '@/lib/entitlements';
import { defaultModel, findModel } from '@/lib/models';
import { createThread, listThreads } from '@/lib/threads';
import { canUseModel } from '@/lib/entitlements';

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to open chat.' }, { status: 401 });
  return Response.json({ threads: listThreads(user.id), archived: listThreads(user.id, true), paid: canChat(user.id) });
}

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to open chat.' }, { status: 401 });
  if (!canChat(user.id)) return Response.json({ message: 'Choose a plan before starting a chat.' }, { status: 402 });
  const body = await request.json().catch(() => ({})) as { modelId?: string };
  const model = (body.modelId && findModel(body.modelId)) || defaultModel();
  if (!model) return Response.json({ message: 'No model is configured yet.' }, { status: 503 });
  const access = canUseModel(user.id, model);
  if (!access.ok) return Response.json({ message: access.message }, { status: 402 });
  return Response.json({ thread: createThread(user.id, model.id) });
}
