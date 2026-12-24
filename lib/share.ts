import type { ChatTurn } from './providers';
import type { Message } from './threads';

export type Share = 'full' | 'selected' | 'summary' | 'latest';
export type Scope = { share?: Share; selected?: string[]; summary?: string; excluded?: string[] };
export type SharedFile = { name: string; text: string };

export const maxFiles = 8;

/** Names one file inside one message, so it can be left out without touching the message. */
export const fileKey = (messageId: string, name: string) => messageId + ':' + name;

export function safeAttachments(input: unknown): SharedFile[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, maxFiles).flatMap(item => {
    if (!item || typeof item !== 'object') return [];
    const file = item as { name?: unknown; text?: unknown };
    if (typeof file.name !== 'string' || typeof file.text !== 'string') return [];
    // Any language is fine in a name. Control characters and brackets would break the label sent with the text.
    const name = file.name.replace(/[\p{Cc}[\]]/gu, '').trim().slice(0, 80);
    if (!name || file.text.length > 200_000) return [];
    return [{ name, text: file.text }];
  });
}

export function messageFiles(message: { attachments?: string }): SharedFile[] {
  try { return safeAttachments(JSON.parse(message.attachments || '[]')); } catch { return []; }
}

const withFiles = (content: string, files: SharedFile[]) => content + files.map(file => `\n\n[${file.name}]\n${file.text}`).join('');

/** The only place that decides what a provider receives. */
export function permittedTurns(messages: Message[], scope: Scope, prompt: string, files: SharedFile[]): ChatTurn[] {
  const { share = 'full' } = scope;
  const selected = Array.isArray(scope.selected) ? scope.selected : [];
  const excluded = Array.isArray(scope.excluded) ? scope.excluded : [];
  const summary = typeof scope.summary === 'string' ? scope.summary : '';
  const question: ChatTurn = { role: 'user', content: withFiles(prompt, files) };
  if (share === 'latest') return [question];
  if (share === 'summary') return summary.trim() ? [{ role: 'user', content: summary.trim() }, question] : [question];
  const chosen = share === 'selected' ? messages.filter(message => selected.includes(message.id)) : messages;
  return [...chosen.filter(message => message.content.trim()).map(message => ({
    role: message.role,
    content: withFiles(message.content, messageFiles(message).filter(file => !excluded.includes(fileKey(message.id, file.name)))),
  })), question];
}

// About four characters per token. Good enough to refuse early. The provider does the exact count.
export const estimate = (text: string) => Math.ceil(text.length / 4);

export const tooLong = (turns: ChatTurn[], limit: number) => turns.reduce((sum, turn) => sum + estimate(turn.content), 0) > limit;
