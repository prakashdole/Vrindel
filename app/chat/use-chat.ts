'use client';

import { useEffect, useRef, useState } from 'react';
import { estimate, fileKey, maxFiles, messageFiles, type Share } from '@/lib/share';

export type Model = {
  id: string; name: string; provider: string; host: string; summary: string; family: string; files: boolean; contextTokens: number;
};
export type Thread = { id: string; title: string; model_id: string; pinned: number; draft: string; branch: string; preview?: string | null };
type Versions = { index: number; total: number; branches: string[] } | null;
export type Message = {
  id: string; role: 'user' | 'assistant'; content: string; model_name: string | null; status: string; version: number;
  versions: Versions; attachments?: string;
};
export type Attachment = { id: string; name: string; text: string; state: 'preparing' | 'ready' | 'failed'; file?: File };
export type CompareResult = { id: string; name: string; content: string; status: string; generationId?: string };
type StreamEvent = {
  type: string; generationId?: string; text?: string; message?: string; model?: string; modelId?: string;
  userMessageId?: string; assistantId?: string;
};
type SpeechSession = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null; onerror: ((event: { error: string }) => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};

const draftKey = 'vrindel:chat-draft';
const threadUrl = (id: string) => '/api/chat/threads/' + id;

function send(path: string, method: string, body: unknown) {
  return fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

const failure = (response: Response, fallback: string) =>
  response.json().then((data: { message?: string }) => data.message || fallback, () => fallback);

// Server-sent events arrive split across chunks. Only complete ones are handled.
async function readEvents(body: ReadableStream<Uint8Array>, handle: (event: StreamEvent) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';
    for (const part of parts) {
      const line = part.replace(/^data: /, '');
      if (line) handle(JSON.parse(line) as StreamEvent);
    }
  }
}

function readList(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
  } catch { return []; }
}

function writeList(key: string, value: string[]) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* The list still works for this visit. */ }
}

export function useChat(userId?: string) {
  const [ready, setReady] = useState(false);
  const [paid, setPaid] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);
  const [models, setModels] = useState<Model[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [archived, setArchived] = useState<Thread[]>([]);
  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [parkedDraft, setParkedDraft] = useState('');
  const [modelId, setModelId] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [mention, setMention] = useState<Model | null>(null);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [share, setShare] = useState<Share>('full');
  const [selected, setSelected] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const [excluded, setExcluded] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [generationId, setGenerationId] = useState('');
  const [status, setStatus] = useState('');
  const [undo, setUndo] = useState<Thread | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const [preVoice, setPreVoice] = useState('');
  const [comparePrompt, setComparePrompt] = useState('');
  const [compareResults, setCompareResults] = useState<CompareResult[]>([]);
  const recognition = useRef<SpeechSession | null>(null);
  const draftRef = useRef('');
  const threadRef = useRef<Thread | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const saving = useRef(0);
  const sending = useRef(false);

  const model = models.find(item => item.id === modelId);
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  function rememberDraft(value: string) {
    draftRef.current = value;
    setDraft(value);
    try { sessionStorage.setItem(draftKey, value); } catch { /* Keep the in-memory draft if storage is blocked. */ }
  }

  function flushDraft() {
    window.clearTimeout(saving.current);
    const current = threadRef.current;
    return current ? send(threadUrl(current.id), 'PATCH', { draft: draftRef.current }).catch(() => undefined) : Promise.resolve(undefined);
  }

  function editDraft(value: string) {
    rememberDraft(value);
    window.clearTimeout(saving.current);
    saving.current = window.setTimeout(() => void flushDraft(), 500);
  }

  async function loadThreads() {
    const response = await fetch('/api/chat/threads');
    if (!response.ok) return;
    const data = await response.json();
    setThreads(data.threads ?? []);
    setArchived(data.archived ?? []);
    setPaid(!!data.paid);
  }

  async function openThread(id: string, keepDraft = false, known = models) {
    await flushDraft();
    const response = await fetch(threadUrl(id));
    if (!response.ok) return setStatus('That conversation could not be opened.');
    const data = await response.json();
    threadRef.current = data.thread;
    setThread(data.thread);
    if (keepDraft) {
      // A new version copies the earlier messages under new ids. Choices about what to share move with them,
      // so a file someone excluded never comes back on its own.
      const next = data.messages as Message[];
      const moved = new Map(messagesRef.current.flatMap((item, index) => next[index]?.content === item.content ? [[item.id, next[index].id] as const] : []));
      setSelected(list => list.map(id => moved.get(id) ?? id));
      setExcluded(list => list.map(key => {
        const id = key.slice(0, key.indexOf(':'));
        return (moved.get(id) ?? id) + key.slice(id.length);
      }));
    }
    setMessages(data.messages);
    if (!keepDraft) {
      rememberDraft(data.thread.draft || '');
      setFiles([]);
      setMention(null);
      setShare('full');
      setSelected([]);
      setSummary('');
      setExcluded([]);
      setStatus('');
    }
    setModelId(data.thread.model_id);
    if (data.thread.model_id && known.length && !known.some(item => item.id === data.thread.model_id)) {
      setStatus('That model is unavailable. Choose another model before sending. Earlier replies keep their original labels.');
    }
    try { sessionStorage.setItem('vrindel:last-chat', '/chat/' + id); } catch { /* Settings can still return to /chat. */ }
    history.replaceState(null, '', '/chat/' + id);
  }

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(draftKey);
      if (stored) rememberDraft(stored);
    } catch { /* Start with an empty draft if storage is blocked. */ }
    setRecent(readList('vrindel:recent-models').slice(0, 5));
    setFavorites(readList('vrindel:favorite-models'));
    return () => {
      window.clearTimeout(saving.current);
      recognition.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    void (async () => {
      try {
        const [modelRes, billingRes] = await Promise.all([fetch('/api/models'), fetch('/api/billing/status'), loadThreads()]);
        let known: Model[] = [];
        if (modelRes.ok) {
          const data = await modelRes.json();
          known = data.models ?? [];
          setModels(known);
          setPaid(!!data.paid);
          setModelId(current => current || data.defaultModelId || '');
        }
        if (billingRes.ok) setPlan((await billingRes.json()).entitlement?.plan ?? null);
        const match = location.pathname.match(/^\/chat\/([^/]+)/);
        if (match && match[1] !== 'settings') await openThread(match[1], false, known);
      } catch {
        setStatus('Couldn’t reach Vrindel. Check your connection and reload.');
      } finally {
        setReady(true);
      }
    })();
  }, [userId]);

  async function newChat(nextDraft = '') {
    await flushDraft();
    if (draftRef.current.trim()) setParkedDraft(draftRef.current);
    threadRef.current = null;
    rememberDraft(nextDraft);
    setThread(null);
    setMessages([]);
    setFiles([]);
    setMention(null);
    setShare('full');
    setSelected([]);
    setSummary('');
    setExcluded([]);
    setStatus('');
    setCompareResults([]);
    history.replaceState(null, '', '/chat');
  }

  async function ensureThread() {
    if (threadRef.current) return threadRef.current;
    const response = await send('/api/chat/threads', 'POST', { modelId });
    if (!response.ok) throw new Error(await failure(response, 'Could not start a conversation.'));
    const created = (await response.json()).thread as Thread;
    threadRef.current = created;
    setThread(created);
    return created;
  }

  const readyFiles = () => files.filter(file => file.state === 'ready').map(file => ({ name: file.name, text: file.text }));

  async function submit({ text = draftRef.current, editId, retryId, regenerateId, modelOverride }: {
    text?: string; editId?: string; retryId?: string; regenerateId?: string; modelOverride?: string;
  } = {}) {
    // The ref closes the gap before React re-renders, so a double Enter cannot send twice.
    if (!text.trim() || busy || sending.current) return;
    if (!paid) {
      rememberDraft(text);
      return setStatus('Choose a plan before sending a message. Your draft is kept.');
    }
    const fromComposer = !editId && !retryId && !regenerateId;
    sending.current = true;
    setBusy(true);
    setStatus('');
    let started = false;
    try {
      const current = await ensureThread();
      const response = await send(threadUrl(current.id) + '/messages', 'POST', {
        prompt: text, modelId: modelOverride || modelId, mentionId: fromComposer ? mention?.id : undefined,
        share, selected, summary, excluded, editId, retryId, regenerateId, attachments: fromComposer ? readyFiles() : [],
      });
      if (!response.ok || !response.body) throw new Error(await failure(response, 'Could not send.'));
      started = true;
      if (fromComposer) {
        window.clearTimeout(saving.current);
        if (draftRef.current === text) rememberDraft('');
        setMention(null);
        setFiles([]);
      }
      const answer = (event: StreamEvent): Message => ({
        id: event.assistantId!, role: 'assistant', content: '', model_name: event.model || model?.name || '', status: 'streaming', version: 1, versions: null,
      });
      const question = (event: StreamEvent): Message => ({
        id: event.userMessageId!, role: 'user', content: text, model_name: null, status: 'complete', version: 1, versions: null,
        attachments: fromComposer ? JSON.stringify(readyFiles()) : messagesRef.current.find(item => item.id === editId)?.attachments,
      });
      await readEvents(response.body, event => {
        if (event.type === 'start') {
          setGenerationId(event.generationId || '');
          setMessages(list => {
            if (retryId) return list.map(item => item.id === retryId ? { ...item, content: '', status: 'streaming' } : item);
            const from = regenerateId || editId;
            const index = from ? list.findIndex(item => item.id === from) : -1;
            const kept = index >= 0 ? list.slice(0, index) : list;
            return regenerateId ? [...kept, answer(event)] : [...kept, question(event), answer(event)];
          });
        }
        if (event.type === 'delta') setMessages(list => list.map(item =>
          item.status === 'streaming' ? { ...item, content: item.content + (event.text || '') } : item));
        if (event.type === 'done' || event.type === 'stopped' || event.type === 'error') {
          setMessages(list => list.map(item => item.status === 'streaming'
            ? { ...item, content: event.text || item.content, status: event.type === 'done' ? 'complete' : event.type } : item));
          if (event.message) setStatus(event.message);
        }
      });
    } catch (error) {
      if (started) {
        setMessages(list => list.map(item => item.status === 'streaming' ? { ...item, status: 'failed' } : item));
        setStatus('The reply was interrupted. Retry when you are ready.');
      } else {
        if (fromComposer && !draftRef.current) rememberDraft(text);
        setStatus(error instanceof TypeError ? 'Could not send. Your draft is kept.' : (error as Error).message);
      }
    } finally {
      sending.current = false;
      setBusy(false);
      setGenerationId('');
    }
    if (started && threadRef.current) {
      await loadThreads().catch(() => undefined);
      await openThread(threadRef.current.id, true).catch(() => undefined);
    }
  }

  async function stop(id = generationId) {
    const current = threadRef.current;
    if (!id && !current) return;
    await send('/api/chat/stop', 'POST', id ? { generationId: id } : { threadId: current!.id })
      .catch(() => setStatus('Couldn’t stop the reply. Check your connection.'));
  }

  async function runCompare(prompt: string, ids: string[], retrying = false) {
    if (!prompt.trim() || (ids.length < 2 && !retrying) || busy || sending.current) return;
    if (!paid) return setStatus('Choose a plan before sending a message. Your draft is kept.');
    sending.current = true;
    setBusy(true);
    setStatus('');
    setComparePrompt(prompt);
    const update = (id: string | undefined, change: (item: CompareResult) => Partial<CompareResult>) =>
      setCompareResults(list => list.map(item => item.id === id ? { ...item, ...change(item) } : item));
    if (retrying) update(ids[0], () => ({ content: '', status: 'streaming' }));
    else setCompareResults(ids.map(id => ({ id, name: models.find(item => item.id === id)?.name || id, content: '', status: 'streaming' })));
    try {
      const current = await ensureThread();
      const response = await send(threadUrl(current.id) + '/compare', 'POST', { prompt, modelIds: ids, share, selected, summary, excluded, attachments: readyFiles() });
      if (!response.ok || !response.body) throw new Error(await failure(response, 'Could not compare.'));
      await readEvents(response.body, event => {
        if (event.type === 'start') update(event.modelId, () => ({ generationId: event.generationId }));
        if (event.type === 'delta') update(event.modelId, item => ({ content: item.content + (event.text || '') }));
        if (event.type === 'done' || event.type === 'stopped' || event.type === 'error') {
          update(event.modelId, item => ({ content: event.text || item.content, status: event.type === 'done' ? 'complete' : event.type }));
          if (event.message) setStatus(event.message);
        }
      });
    } catch (error) {
      setCompareResults(list => list.map(item => item.status === 'streaming' ? { ...item, status: 'failed' } : item));
      setStatus(error instanceof TypeError ? 'The comparison was interrupted. Retry a result when you are ready.' : (error as Error).message);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  async function acceptCompared(result: CompareResult) {
    const current = threadRef.current;
    if (!current || !result.content.trim() || busy) return false;
    const response = await send(threadUrl(current.id) + '/messages', 'POST', { prompt: comparePrompt, accepted: { content: result.content, modelId: result.id }, attachments: readyFiles() });
    if (!response.ok) {
      setStatus(await failure(response, 'Could not use that answer.'));
      return false;
    }
    if (draftRef.current.trim() === comparePrompt.trim()) rememberDraft('');
    setFiles([]);
    setCompareResults([]);
    await loadThreads();
    await openThread(current.id, true);
    return true;
  }

  async function attach(list: FileList | null, retry?: Attachment) {
    const picked = retry?.file ? [retry.file] : Array.from(list ?? []);
    const room = retry ? 1 : Math.max(0, maxFiles - files.length);
    const incoming = picked.slice(0, room);
    if (picked.length > room) setStatus(`A message can carry ${maxFiles} files. ${picked.length - room} ${picked.length - room === 1 ? 'was' : 'were'} not added.`);
    for (const file of incoming) {
      const id = retry?.id ?? crypto.randomUUID();
      const update = (change: Partial<Attachment>) => setFiles(current => current.map(item => item.id === id ? { ...item, ...change } : item));
      if (retry) update({ state: 'preparing' });
      else setFiles(current => [...current, { id, name: file.name, text: '', state: 'preparing', file }]);
      const readable = /^text\/|json|csv|markdown/.test(file.type) || /\.(txt|md|csv|json)$/i.test(file.name);
      // The server refuses anything above 200,000 characters, so say so here instead of dropping it silently.
      if (!readable || file.size > 1_000_000) {
        update({ state: 'failed' });
        setStatus(readable ? file.name + ' is too large to read. The limit is 200,000 characters.' : file.name + ' can’t be read. Use a text, Markdown, CSV or JSON file.');
        continue;
      }
      try {
        const text = await file.text();
        if (text.length > 200_000) {
          update({ state: 'failed' });
          setStatus(file.name + ' is too large to read. The limit is 200,000 characters.');
        } else update({ text, state: 'ready' });
      } catch {
        update({ state: 'failed' });
        setStatus(file.name + ' could not be read. Retry or remove it.');
      }
    }
  }

  function addLink(value: string) {
    let url: URL;
    try { url = new URL(value.trim()); } catch { setStatus('Enter a full link, including https://.'); return false; }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') { setStatus('Only http and https links can be added.'); return false; }
    if (files.length >= maxFiles) { setStatus(`A message can carry ${maxFiles} files. Remove one first.`); return false; }
    setFiles(list => [...list, { id: crypto.randomUUID(), name: url.href.slice(0, 80), text: 'Link: ' + url.href, state: 'ready' }]);
    setStatus('Link added as text. The page itself is not fetched.');
    return true;
  }

  function dictate() {
    if (listening) return recognition.current?.stop();
    const host = window as Window & { SpeechRecognition?: new () => SpeechSession; webkitSpeechRecognition?: new () => SpeechSession };
    const Speech = host.SpeechRecognition || host.webkitSpeechRecognition;
    if (!Speech) return setStatus('Dictation is unavailable in this browser. Type instead.');
    // Recording again replaces only the spoken part. Typed text stays.
    const prior = voiceReady ? preVoice : draftRef.current;
    setPreVoice(prior);
    let heard = false;
    const session = new Speech();
    session.lang = navigator.language;
    session.interimResults = true;
    session.continuous = true;
    session.onresult = event => {
      heard = true;
      const words = Array.from(event.results).map(result => result[0]?.transcript ?? '').join('');
      editDraft((prior ? prior + ' ' : '') + words.trim());
    };
    session.onerror = event => setStatus(event.error === 'not-allowed'
      ? 'Microphone access is blocked. Allow it in your browser, or type instead.' : 'Dictation stopped. Try again, or type instead.');
    session.onend = () => { setListening(false); setVoiceReady(heard); };
    recognition.current = session;
    setStatus('');
    setListening(true);
    setVoiceReady(false);
    session.start();
  }

  function cancelDictation() {
    if (recognition.current) {
      recognition.current.onresult = null;
      recognition.current.onend = null;
      recognition.current.abort();
    }
    editDraft(preVoice);
    setListening(false);
    setVoiceReady(false);
  }

  function chooseModel(item: Model) {
    setModelId(item.id);
    setRecent(list => {
      const next = [item.id, ...list.filter(id => id !== item.id)].slice(0, 5);
      writeList('vrindel:recent-models', next);
      return next;
    });
    setStatus('');
    if (threadRef.current) void send(threadUrl(threadRef.current.id), 'PATCH', { modelId: item.id }).catch(() => undefined);
  }

  function chooseShare(next: Share) {
    // Start from everything, so choosing turns means unticking what should stay behind.
    if (next === 'selected' && !selected.length) setSelected(messages.map(item => item.id));
    setShare(next);
  }

  function toggleFavorite(id: string) {
    setFavorites(list => {
      const next = list.includes(id) ? list.filter(item => item !== id) : [...list, id];
      writeList('vrindel:favorite-models', next);
      return next;
    });
  }

  async function patchThread(id: string, change: { title?: string; pinned?: boolean; archived?: boolean; branch?: string }) {
    const response = await send(threadUrl(id), 'PATCH', change).catch(() => null);
    if (!response?.ok) return setStatus('That change wasn’t saved. Try again.');
    if (change.title !== undefined && threadRef.current?.id === id) {
      threadRef.current = { ...threadRef.current, title: change.title };
      setThread(threadRef.current);
    }
    if (change.branch) await openThread(id, true);
    await loadThreads();
  }

  async function archive(item: Thread) {
    await patchThread(item.id, { archived: true });
    setUndo(item);
  }

  async function remove(item: Thread) {
    const response = await fetch(threadUrl(item.id), { method: 'DELETE' }).catch(() => null);
    if (!response?.ok) return setStatus('That conversation wasn’t deleted. Try again.');
    if (threadRef.current?.id === item.id) {
      threadRef.current = null;
      await newChat();
    }
    await loadThreads();
  }

  return {
    ready, paid, plan, models, model, modelId, recent, favorites, toggleFavorite, chooseModel,
    threads, archived, thread, openThread, newChat, patchThread, archive, remove, undo, setUndo,
    messages, busy, submit, stop, status, setStatus,
    draft, draftRef, editDraft, parkedDraft, setParkedDraft, mention, setMention,
    files, setFiles, attach, addLink, share, chooseShare, selected, setSelected, summary, setSummary, excluded, setExcluded,
    listening, voiceReady, setVoiceReady, dictate, cancelDictation,
    comparePrompt, compareResults, runCompare, acceptCompared,
  };
}

export type Chat = ReturnType<typeof useChat>;

export function sharedMessages(chat: Pick<Chat, 'messages' | 'share' | 'selected'>) {
  if (chat.share === 'full') return chat.messages;
  return chat.share === 'selected' ? chat.messages.filter(item => chat.selected.includes(item.id)) : [];
}

/** Files from earlier messages that would travel with the next question. */
export function sharedFiles(chat: Pick<Chat, 'messages' | 'share' | 'selected' | 'excluded'>) {
  return sharedMessages(chat).flatMap(item => messageFiles(item).map(file => {
    const key = fileKey(item.id, file.name);
    return { ...file, key, included: !chat.excluded.includes(key) };
  }));
}

export function contextUse(chat: Chat) {
  const history = sharedMessages(chat).reduce((sum, item) => sum + estimate(item.content), 0)
    + (chat.share === 'summary' ? estimate(chat.summary) : 0);
  const files = [...chat.files, ...sharedFiles(chat).filter(file => file.included)].reduce((sum, item) => sum + estimate(item.text), 0);
  const question = estimate(chat.draft);
  const limit = (chat.mention ?? chat.model)?.contextTokens ?? 0;
  return { history, files, question, total: history + files + question, limit };
}

export const shortCount = (value: number) =>
  value >= 1_000_000 ? value / 1_000_000 + 'M' : value >= 1000 ? (value / 1000).toFixed(value >= 10_000 ? 0 : 1) + 'k' : String(value);
