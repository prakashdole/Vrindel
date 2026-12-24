import 'server-only';
import { findModel } from './models';

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

function fixtureReply(modelId: string, turns: ChatTurn[]) {
  const last = turns.at(-1)?.content ?? '';
  const history = turns.map(turn => turn.content).join('\n');
  if (/six people|24 guests|cancel/i.test(last) && /18,000|18000/.test(history)) {
    return 'With 24 guests the café costs ₹16,000, so it now saves ₹2,000 against the terrace. The two options cost the same at 28 guests.';
  }
  if (/terrace/i.test(last) && /30/.test(last)) {
    return 'For 30 guests the café costs ₹19,000. The terrace is ₹18,000, so the terrace saves ₹1,000.';
  }
  const files = [...history.matchAll(/\n\n\[([^\]\n]+)\]\n/g)].map(match => match[1]);
  return `${modelId === 'fixture-b' ? 'Fixture B' : 'Fixture A'} received ${turns.length} permitted turn${turns.length === 1 ? '' : 's'}.${files.length ? ' Files: ' + files.join(', ') + '.' : ''} ${last.split('\n\n[')[0].slice(0, 240)}`;
}

async function* geminiStream(modelId: string, turns: ChatTurn[], signal: AbortSignal) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('This model is unavailable.');
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:streamGenerateContent?alt=sse`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal,
      body: JSON.stringify({
        contents: turns.map(turn => ({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: turn.content }],
        })),
      }),
    },
  );
  if (!response.ok || !response.body) throw new Error('The provider could not start a reply.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split('\n');
    buffer = chunks.pop() ?? '';
    for (const line of chunks) {
      const payload = line.startsWith('data: ') ? line.slice(6) : '';
      if (!payload || payload === '[DONE]') continue;
      try {
        const json = JSON.parse(payload) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
        const text = json.candidates?.[0]?.content?.parts?.map(part => part.text ?? '').join('') ?? '';
        if (text) yield text;
      } catch { /* Ignore a partial SSE fragment; the next chunk completes it. */ }
    }
  }
}

export async function* streamReply(modelId: string, turns: ChatTurn[], signal: AbortSignal) {
  const model = findModel(modelId);
  if (!model) throw new Error('That model is not available.');
  if (model.host === 'Local test') {
    // Test replies arrive in pieces so streaming, Stop and attribution can be checked.
    for (const piece of fixtureReply(modelId, turns).split(/(?<=\s)/)) {
      await new Promise(resolve => setTimeout(resolve, 30));
      signal.throwIfAborted();
      yield piece;
    }
    return;
  }
  if (model.host === 'Google') {
    yield* geminiStream(modelId, turns, signal);
    return;
  }
  throw new Error('This model is unavailable.');
}
