import { getSessionUser } from '@/lib/auth';
import { canUseModel } from '@/lib/entitlements';
import { eventStream, generate, threadBusy } from '@/lib/generate';
import { findModel } from '@/lib/models';
import { permittedTurns, safeAttachments, tooLong, type Scope } from '@/lib/share';
import { getThread, listMessages } from '@/lib/threads';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ message: 'Sign in to open chat.' }, { status: 401 });
  const { id } = await context.params;
  const thread = getThread(user.id, id);
  if (!thread) return Response.json({ message: 'Conversation not found.' }, { status: 404 });
  if (threadBusy(id)) return Response.json({ message: 'A reply is already running in this conversation.' }, { status: 409 });
  const body = await request.json().catch(() => ({})) as Scope & {
    prompt?: string; modelIds?: string[]; attachments?: { name: string; text: string }[];
  };
  const prompt = body.prompt?.trim() ?? '';
  if (!prompt) return Response.json({ message: 'Write a message first.' }, { status: 400 });
  const ids = [...new Set((body.modelIds ?? []).filter(item => typeof item === 'string'))].slice(0, 4);
  if (!ids.length) return Response.json({ message: 'Choose at least two models to compare.' }, { status: 400 });
  if (ids.length < 2 && body.modelIds?.length !== 1) return Response.json({ message: 'Choose at least two models to compare.' }, { status: 400 });
  const models = ids.map(modelId => findModel(modelId));
  if (models.some(model => !model)) return Response.json({ message: 'That model is unavailable.' }, { status: 503 });
  for (const model of models) {
    const access = canUseModel(user.id, model!);
    if (!access.ok) return Response.json({ message: access.message }, { status: 402 });
  }
  const turns = permittedTurns(listMessages(user.id, id, thread.branch), body, prompt, safeAttachments(body.attachments));
  const short = models.find(model => tooLong(turns, model!.contextTokens));
  if (short) return Response.json({ message: `This is too long for ${short.name}. Remove a file or share less.` }, { status: 413 });
  return eventStream(async send => {
    await Promise.all(models.map(model => generate({ userId: user.id, threadId: id, model: model!, turns, send })));
  });
}
