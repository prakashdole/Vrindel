import { randomUUID } from 'node:crypto';
import { getSessionUser } from '@/lib/auth';
import { canUseModel } from '@/lib/entitlements';
import { eventStream, generate, threadBusy } from '@/lib/generate';
import { findModel } from '@/lib/models';
import { messageFiles, permittedTurns, safeAttachments, tooLong, type Scope } from '@/lib/share';
import { addMessage, copyMessagesBefore, getMessage, getThread, listMessages, titleFrom, updateMessage, updateThread, versionsFor, type Message } from '@/lib/threads';

type Body = Scope & {
  prompt?: string; modelId?: string; mentionId?: string; attachments?: unknown;
  editId?: string; retryId?: string; regenerateId?: string;
  accepted?: { content?: string; modelId?: string };
};

const refuse = (message: string, status: number) => Response.json({ message }, { status });

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user) return refuse('Sign in to open chat.', 401);
  const { id } = await context.params;
  const thread = getThread(user.id, id);
  if (!thread) return refuse('Conversation not found.', 404);
  if (threadBusy(id)) return refuse('A reply is already running in this conversation.', 409);
  const body = await request.json().catch(() => ({})) as Body;
  const prompt = body.prompt?.trim() ?? '';
  if (!prompt) return refuse('Write a message first.', 400);

  const add = (message: Pick<Message, 'id' | 'role' | 'content' | 'parent_id' | 'branch'> & Partial<Message>) => addMessage({
    thread_id: id, user_id: user.id, model_id: null, model_name: null, status: 'complete', version: 1, attachments: '[]', sources: '[]', ...message,
  });
  const title = thread.title === 'New chat' ? titleFrom(prompt) : undefined;

  if (body.accepted) {
    const chosen = findModel(body.accepted.modelId || '');
    const content = body.accepted.content?.trim() ?? '';
    if (!chosen || !content) return refuse('Choose a compared answer first.', 400);
    const access = canUseModel(user.id, chosen);
    if (!access.ok) return refuse(access.message, 402);
    const userMessageId = randomUUID();
    const assistantId = randomUUID();
    add({ id: userMessageId, parent_id: null, role: 'user', content: prompt, branch: thread.branch, attachments: JSON.stringify(safeAttachments(body.attachments)) });
    add({ id: assistantId, parent_id: userMessageId, role: 'assistant', content, model_id: chosen.id, model_name: chosen.name, branch: thread.branch });
    updateThread(user.id, id, { model_id: chosen.id, draft: '', title });
    return Response.json({ ok: true, userMessageId, assistantId });
  }

  // Edit, retry and "try another model" all start again from an earlier question.
  const targetId = body.retryId || body.regenerateId || body.editId;
  const target = targetId ? getMessage(user.id, targetId) : undefined;
  const role = body.editId && !body.retryId && !body.regenerateId ? 'user' : 'assistant';
  if (targetId && (!target || target.thread_id !== id || target.role !== role)) return refuse('That message is no longer available.', 400);
  const all = listMessages(user.id, id, target?.branch ?? thread.branch);
  const position = target ? all.findIndex(message => message.id === target.id) : all.length;
  const question = target && all.slice(0, position + 1).findLast(message => message.role === 'user');
  if (target && !question) return refuse('That message is no longer available.', 400);

  // A retry keeps its original author. It never moves to another provider on its own.
  const model = findModel((body.retryId && target?.model_id) || body.mentionId || body.modelId || thread.model_id);
  if (!model) return refuse('That model is unavailable.', 503);
  const access = canUseModel(user.id, model);
  if (!access.ok) return refuse(access.message, 402);

  const text = question && !body.editId ? question.content : prompt;
  const files = question ? messageFiles(question) : safeAttachments(body.attachments);
  const history = question ? all.slice(0, all.indexOf(question)) : all;
  const turns = permittedTurns(history, body, text, files);
  if (tooLong(turns, model.contextTokens)) return refuse(`This is too long for ${model.name}. Remove a file or share less.`, 413);

  let userMessageId = question?.id ?? '';
  let assistantId = target?.id ?? '';
  if (body.retryId) updateMessage(user.id, assistantId, { content: '', status: 'streaming' });
  else {
    let branch = thread.branch;
    userMessageId = randomUUID();
    assistantId = randomUUID();
    if (question) {
      // The original stays readable. The new version gets its own branch with everything before it.
      branch = randomUUID();
      const version = Math.max(question.version, ...versionsFor(user.id, id, question).map(item => item.version)) + 1;
      copyMessagesBefore(user.id, id, question.branch, question.created_at, branch);
      add({ id: userMessageId, parent_id: question.parent_id, role: 'user', content: text, version, version_of: question.version_of || question.id, branch, attachments: question.attachments });
      updateThread(user.id, id, { branch });
    } else {
      add({ id: userMessageId, parent_id: null, role: 'user', content: text, branch, attachments: JSON.stringify(files) });
      updateThread(user.id, id, { title, draft: '', model_id: body.mentionId ? undefined : model.id });
    }
    add({ id: assistantId, parent_id: userMessageId, role: 'assistant', content: '', model_id: model.id, model_name: model.name, status: 'streaming', branch });
  }

  return eventStream(send => generate({ userId: user.id, threadId: id, model, turns, send, messageId: assistantId, detail: { userMessageId, assistantId } }));
}
