import { getSessionUser } from '@/lib/auth';
import { threadBusy } from '@/lib/generate';
import { findModel } from '@/lib/models';
import { deleteThread, getThread, listMessages, updateThread, versionsFor } from '@/lib/threads';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to open chat.' }, { status: 401 });
  const { id } = await context.params;
  const thread = getThread(user.id, id);
  if (!thread) return Response.json({ message: 'Conversation not found.' }, { status: 404 });
  const busy = threadBusy(id);
  const messages = listMessages(user.id, id, thread.branch).map(row => {
    // A reply still marked as streaming with nothing running was cut off, for example by a restart.
    const message = row.status === 'streaming' && !busy ? { ...row, status: 'failed' } : row;
    if (message.role !== 'user') return { ...message, versions: null };
    const versions = versionsFor(user.id, id, message);
    const index = Math.max(0, versions.findIndex(item => item.id === message.id));
    return { ...message, versions: versions.length > 1 ? { index: index + 1, total: versions.length, branches: versions.map(item => item.branch) } : null };
  });
  return Response.json({ thread, messages });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to open chat.' }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const thread = updateThread(user.id, id, {
    title: typeof body.title === 'string' ? body.title.slice(0, 80) : undefined,
    model_id: typeof body.modelId === 'string' && findModel(body.modelId) ? body.modelId : undefined,
    pinned: typeof body.pinned === 'boolean' ? (body.pinned ? 1 : 0) : undefined,
    archived: typeof body.archived === 'boolean' ? (body.archived ? 1 : 0) : undefined,
    draft: typeof body.draft === 'string' ? body.draft.slice(0, 8000) : undefined,
    branch: typeof body.branch === 'string' && listMessages(user.id, id).some(message => message.branch === body.branch) ? body.branch : undefined,
  });
  if (!thread) return Response.json({ message: 'Conversation not found.' }, { status: 404 });
  return Response.json({ thread });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to open chat.' }, { status: 401 });
  const { id } = await context.params;
  if (!getThread(user.id, id)) return Response.json({ message: 'Conversation not found.' }, { status: 404 });
  deleteThread(user.id, id);
  return Response.json({ ok: true });
}
