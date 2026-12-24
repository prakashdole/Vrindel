import 'server-only';
import { randomUUID } from 'node:crypto';
import type { CatalogModel } from './models';
import { streamReply, type ChatTurn } from './providers';
import { updateMessage } from './threads';

const active = new Map<string, { controller: AbortController; userId: string; threadId: string }>();

export function startGeneration(id: string, userId: string, threadId: string) {
  const controller = new AbortController();
  active.set(id, { controller, userId, threadId });
  return controller;
}

export function stopGeneration(id: string, userId: string) {
  const current = active.get(id);
  if (!current || current.userId !== userId) return false;
  current.controller.abort();
  active.delete(id);
  return true;
}

export function stopThread(threadId: string, userId: string) {
  let stopped = false;
  for (const [id, item] of active) {
    if (item.threadId === threadId && item.userId === userId) {
      item.controller.abort();
      active.delete(id);
      stopped = true;
    }
  }
  return stopped;
}

export function threadBusy(threadId: string) {
  return [...active.values()].some(item => item.threadId === threadId);
}

export function finishGeneration(id: string) {
  active.delete(id);
}

export function eventStream(run: (send: (event: unknown) => void) => Promise<void>) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      await run(event => {
        // The reader may have closed the page. The reply is still saved, so a failed write is not an error.
        try { controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`)); } catch { /* No one is listening. */ }
      });
      try { controller.close(); } catch { /* Already closed by the reader. */ }
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' } });
}

/** Streams one reply. Partial text is kept whether it finishes, stops or fails. */
export async function generate({ userId, threadId, model, turns, send, messageId, detail }: {
  userId: string; threadId: string; model: CatalogModel; turns: ChatTurn[]; send: (event: unknown) => void;
  messageId?: string; detail?: Record<string, unknown>;
}) {
  const generationId = randomUUID();
  const controller = startGeneration(generationId, userId, threadId);
  const event = (type: string, more: Record<string, unknown> = {}) => send({ type, modelId: model.id, ...more });
  const save = (status: string) => { if (messageId) updateMessage(userId, messageId, { content: output, status }); };
  let output = '';
  event('start', { generationId, model: model.name, ...detail });
  try {
    for await (const chunk of streamReply(model.id, turns, controller.signal)) {
      output += chunk;
      save('streaming');
      event('delta', { text: chunk });
    }
    save(controller.signal.aborted ? 'stopped' : 'complete');
    event(controller.signal.aborted ? 'stopped' : 'done', { text: output });
  } catch {
    const stopped = controller.signal.aborted;
    save(stopped ? 'stopped' : 'failed');
    event(stopped ? 'stopped' : 'error', { message: stopped ? 'Response stopped' : 'The model could not finish this reply.', text: output });
  } finally {
    finishGeneration(generationId);
  }
}
