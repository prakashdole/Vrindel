import { getSessionUser } from '@/lib/auth';
import { canChat } from '@/lib/entitlements';
import { stopGeneration, stopThread } from '@/lib/generate';

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to open chat.' }, { status: 401 });
  if (!canChat(user.id)) return Response.json({ message: 'Choose a plan before sending a message.' }, { status: 402 });
  const body = await request.json().catch(() => ({})) as { generationId?: string; threadId?: string };
  if (body.threadId) {
    if (!stopThread(body.threadId, user.id)) return Response.json({ message: 'That reply is no longer running.' }, { status: 404 });
    return Response.json({ ok: true });
  }
  if (!body.generationId) return Response.json({ message: 'Missing generation.' }, { status: 400 });
  if (!stopGeneration(body.generationId, user.id)) return Response.json({ message: 'That reply is no longer running.' }, { status: 404 });
  return Response.json({ ok: true });
}
