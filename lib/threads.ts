import 'server-only';
import { randomUUID } from 'node:crypto';
import { store } from './store';

export type Thread = {
  id: string; user_id: string; title: string; model_id: string;
  pinned: number; archived: number; draft: string; branch: string;
  created_at: string; updated_at: string;
};

export type Message = {
  id: string; thread_id: string; user_id: string; parent_id: string | null;
  role: 'user' | 'assistant'; content: string; model_id: string | null; model_name: string | null;
  status: string; version: number; version_of: string | null; branch: string; attachments: string; sources: string; created_at: string;
};

export function listThreads(userId: string, archived = false) {
  return store().prepare(`
    SELECT threads.*, (
      SELECT content FROM messages
      WHERE messages.thread_id = threads.id AND messages.user_id = threads.user_id AND messages.branch = threads.branch
      ORDER BY created_at DESC, rowid DESC LIMIT 1
    ) AS preview
    FROM threads WHERE user_id = ? AND archived = ?
    ORDER BY pinned DESC, updated_at DESC
  `).all(userId, archived ? 1 : 0) as (Thread & { preview: string | null })[];
}

export function getThread(userId: string, id: string) {
  return store().prepare('SELECT * FROM threads WHERE id = ? AND user_id = ?').get(id, userId) as Thread | undefined;
}

export function createThread(userId: string, modelId: string, title = 'New chat') {
  const now = new Date().toISOString();
  const id = randomUUID();
  store().prepare('INSERT INTO threads (id, user_id, title, model_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id, userId, title, modelId, now, now);
  return getThread(userId, id)!;
}

/** A short name from the first message, cut between words. */
export function titleFrom(prompt: string) {
  const text = prompt.replace(/\s+/g, ' ').trim();
  return text.length <= 60 ? text : text.slice(0, 60).replace(/\s+\S*$/, '') + '…';
}

export function updateThread(userId: string, id: string, patch: Partial<Pick<Thread, 'title' | 'model_id' | 'pinned' | 'archived' | 'draft' | 'branch'>>) {
  const current = getThread(userId, id);
  if (!current) return;
  store().prepare(`UPDATE threads SET title = ?, model_id = ?, pinned = ?, archived = ?, draft = ?, branch = ?, updated_at = ? WHERE id = ? AND user_id = ?`)
    .run(patch.title ?? current.title, patch.model_id ?? current.model_id, patch.pinned ?? current.pinned,
      patch.archived ?? current.archived, patch.draft ?? current.draft, patch.branch ?? current.branch,
      new Date().toISOString(), id, userId);
  return getThread(userId, id);
}

export function deleteThread(userId: string, id: string) {
  store().prepare('DELETE FROM messages WHERE thread_id = ? AND user_id = ?').run(id, userId);
  store().prepare('DELETE FROM threads WHERE id = ? AND user_id = ?').run(id, userId);
}

export function listMessages(userId: string, threadId: string, branch?: string) {
  const rows = store().prepare('SELECT * FROM messages WHERE thread_id = ? AND user_id = ? ORDER BY created_at ASC, rowid ASC').all(threadId, userId) as Message[];
  return branch ? rows.filter(row => row.branch === branch) : rows;
}

export function getMessage(userId: string, id: string) {
  return store().prepare('SELECT * FROM messages WHERE id = ? AND user_id = ?').get(id, userId) as Message | undefined;
}

export function versionsFor(userId: string, threadId: string, message: Message) {
  const group = message.version_of || message.id;
  return listMessages(userId, threadId).filter(row => row.role === 'user' && (row.id === group || row.version_of === group));
}

export function copyMessagesBefore(userId: string, threadId: string, branch: string, before: string, nextBranch: string) {
  for (const message of listMessages(userId, threadId, branch)) {
    if (message.created_at >= before) break;
    addMessage({ ...message, id: randomUUID(), branch: nextBranch, version: 1, version_of: null });
  }
}

export function addMessage(input: Omit<Message, 'created_at' | 'version_of'> & { created_at?: string; version_of?: string | null }) {
  const created = input.created_at ?? new Date().toISOString();
  store().prepare(`INSERT INTO messages (id, thread_id, user_id, parent_id, role, content, model_id, model_name, status, version, version_of, branch, attachments, sources, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(input.id, input.thread_id, input.user_id, input.parent_id, input.role, input.content, input.model_id,
      input.model_name, input.status, input.version, input.version_of ?? null, input.branch, input.attachments, input.sources, created);
  store().prepare('UPDATE threads SET updated_at = ? WHERE id = ?').run(created, input.thread_id);
}

export function updateMessage(userId: string, id: string, patch: Partial<Pick<Message, 'content' | 'status'>>) {
  const current = store().prepare('SELECT * FROM messages WHERE id = ? AND user_id = ?').get(id, userId) as Message | undefined;
  if (!current) return;
  store().prepare('UPDATE messages SET content = ?, status = ? WHERE id = ? AND user_id = ?')
    .run(patch.content ?? current.content, patch.status ?? current.status, id, userId);
}
