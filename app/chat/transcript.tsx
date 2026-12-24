'use client';

import { memo, useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CopyIcon, FileTextIcon, PencilIcon, RotateCwIcon, ShuffleIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { messageFiles } from '@/lib/share';
import type { Chat } from './use-chat';

const plugins = [remarkGfm];

// Model output is untrusted. react-markdown drops raw HTML and unsafe links by default.
// Images stay as links so a reply cannot load a remote file on its own.
export const Answer = memo(function Answer({ text }: { text: string }) {
  return <div className="prose"><Markdown remarkPlugins={plugins} components={{
    a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
    img: ({ alt, src }) => <a href={typeof src === 'string' ? src : undefined} target="_blank" rel="noopener noreferrer">{alt || 'Image'}</a>,
    table: ({ children }) => <div className="prose-table"><table>{children}</table></div>,
  }}>{text}</Markdown></div>;
});

export function CopyAction({ text, onFail }: { text: string; onFail: () => void }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);
  return <button type="button" className="icon-button" aria-label={copied ? 'Copied' : 'Copy'} title={copied ? 'Copied' : 'Copy'}
    onClick={() => navigator.clipboard ? void navigator.clipboard.writeText(text).then(() => setCopied(true), onFail) : onFail()}>
    {copied ? <CheckIcon aria-hidden/> : <CopyIcon aria-hidden/>}
  </button>;
}

export function Working() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <p className="working"><span>Working</span>{seconds > 0 && <small>{seconds}s</small>}</p>;
}

const notes: Record<string, string> = { stopped: 'Stopped', failed: 'Interrupted', error: 'Couldn’t finish' };

export function Transcript({ chat, onAnotherModel }: { chat: Chat; onAnotherModel: (messageId: string, anchor: Element) => void }) {
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const { messages, thread, models, busy } = chat;
  let author: string | null = null;

  return <ol className="transcript">
    {messages.map((message, index) => {
      const mine = message.role === 'user';
      const handoff = !mine && !!author && author !== message.model_name;
      if (!mine) author = message.model_name;
      const versions = message.versions;
      const show = (step: number) => thread && versions && void chat.patchThread(thread.id, { branch: versions.branches[versions.index - 1 + step] });
      const question = mine ? undefined : messages.slice(0, index).reverse().find(item => item.role === 'user');

      if (editing?.id === message.id) return <li key={message.id} className="turn turn-edit">
        <textarea autoFocus aria-label="Edit message" value={editing.text} onChange={event => setEditing({ ...editing, text: event.target.value })}
          onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); setEditing(null); } }}/>
        <div>
          <span>The original stays available as another version.</span>
          <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          <Button type="button" disabled={busy || !editing.text.trim()} onClick={() => {
            setEditing(null);
            void chat.submit({ text: editing.text, editId: message.id });
          }}>Save & resend</Button>
        </div>
      </li>;

      return <li key={message.id} className={'turn ' + (mine ? 'turn-user' : 'turn-model')} data-live={message.status === 'streaming' ? '' : undefined}>
        {handoff && <p className="handoff"><span>{message.model_name} picks up from here</span></p>}
        {!mine && <p className="author"><span className="chat-model">{message.model_name}</span>
          {notes[message.status] && <small>{notes[message.status]}</small>}</p>}
        {mine ? <div className="bubble">
          {messageFiles(message).map(({ name }) => <span className="bubble-file" key={name}><FileTextIcon aria-hidden/>{name}</span>)}
          <p>{message.content}</p>
        </div> : message.content ? <Answer text={message.content}/> : message.status === 'streaming' && <Working/>}
        {message.status !== 'streaming' && <div className="turn-actions">
          {versions && versions.total > 1 && <span className="versions">
            <button type="button" className="icon-button" aria-label="Previous version" disabled={busy || versions.index <= 1} onClick={() => show(-1)}><ChevronLeftIcon aria-hidden/></button>
            <span aria-label={`Version ${versions.index} of ${versions.total}`}>{versions.index} / {versions.total}</span>
            <button type="button" className="icon-button" aria-label="Next version" disabled={busy || versions.index >= versions.total} onClick={() => show(1)}><ChevronRightIcon aria-hidden/></button>
          </span>}
          {!!message.content && <CopyAction text={message.content} onFail={() => chat.setStatus('Couldn’t copy. Select the text and copy it instead.')}/>}
          {mine && <button type="button" className="icon-button" aria-label="Edit" title="Edit" disabled={busy} onClick={() => setEditing({ id: message.id, text: message.content })}><PencilIcon aria-hidden/></button>}
          {!mine && models.length > 1 && <button type="button" className="icon-button" aria-label="Try another model" title="Try another model" disabled={busy}
            onClick={event => onAnotherModel(message.id, event.currentTarget)}><ShuffleIcon aria-hidden/></button>}
          {!mine && notes[message.status] && question && <button type="button" className="text-button" disabled={busy}
            onClick={() => void chat.submit({ text: question.content, retryId: message.id })}><RotateCwIcon aria-hidden/>Retry</button>}
        </div>}
      </li>;
    })}
  </ol>;
}
