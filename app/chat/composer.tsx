'use client';

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Popover } from '@base-ui/react/popover';
import { motion } from 'motion/react';
import {
  ArrowUpIcon, AtSignIcon, CheckIcon, ChevronDownIcon, FileTextIcon, LinkIcon, MicIcon, PaperclipIcon, PlusIcon, RotateCwIcon,
  SquareIcon, StarIcon, XIcon,
} from 'lucide-react';
import { estimate } from '@/lib/share';
import { Spinner } from '@/components/ui/spinner';
import { contextUse, sharedFiles, sharedMessages, shortCount, type Chat, type Model } from './use-chat';

export type Picker = { intent: 'select' | 'mention' | 'regenerate'; anchor?: Element; messageId?: string } | null;
const families = ['All', 'Frontier', 'Open models', 'Uncensored'] as const;

// Every model appears once: favorites first, then recent choices, then the rest.
function useModelList(chat: Chat, query: string, family: (typeof families)[number]) {
  return useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = chat.models.filter(item => (family === 'All' || item.family === family)
      && `${item.name} ${item.provider} ${item.family}`.toLowerCase().includes(needle));
    const favorite = matches.filter(item => chat.favorites.includes(item.id));
    const recent = chat.recent.flatMap(id => matches.filter(item => item.id === id && !favorite.includes(item)));
    const rest = matches.filter(item => !favorite.includes(item) && !recent.includes(item));
    const groups = [['Favorites', favorite], ['Recent', recent], ['Models', rest]] as const;
    return { groups: groups.filter(([, list]) => list.length), flat: [...favorite, ...recent, ...rest] };
  }, [chat.models, chat.favorites, chat.recent, query, family]);
}

export function Composer({ chat, picker, setPicker, field, onReview }: {
  chat: Chat; picker: Picker; setPicker: (picker: Picker) => void; field: RefObject<HTMLTextAreaElement | null>; onReview: () => void;
}) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<(typeof families)[number]>('All');
  const [active, setActive] = useState(0);
  const [plus, setPlus] = useState(false);
  const [link, setLink] = useState('');
  const [linking, setLinking] = useState(false);
  const [dropping, setDropping] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const modelButton = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const list = useModelList(chat, query, family);
  const intent = picker?.intent;
  const { model, mention, draft, files, busy } = chat;
  const use = contextUse(chat);
  const over = !!use.limit && use.total > use.limit;
  const preparing = files.some(file => file.state === 'preparing');
  const canSend = !!draft.trim() && !preparing && !over;
  const count = (value: number, word: string) => `${value} ${word}${value === 1 ? '' : 's'}`;
  const shared = chat.share === 'summary' ? 'a summary' : count(sharedMessages(chat).length, 'message');
  const travelling = files.filter(file => file.state === 'ready').length + sharedFiles(chat).filter(file => file.included).length;
  const handoff = model && chat.messages.length > 0 ? `Continuing with ${mention?.name || model.name} · ${shared} · ${count(travelling, 'file')}` : '';

  useEffect(() => setActive(0), [query, family, intent]);

  function close() {
    setPicker(null);
    setQuery('');
    setFamily('All');
  }

  function choose(item: Model) {
    if (intent === 'mention') {
      chat.setMention(item);
      chat.editDraft(chat.draftRef.current.replace(/(^|\s)@([^\s]*)$/, '$1'));
      field.current?.focus();
    } else if (intent === 'regenerate') {
      const index = chat.messages.findIndex(message => message.id === picker?.messageId);
      const question = chat.messages.slice(0, index).reverse().find(message => message.role === 'user');
      if (question) void chat.submit({ text: question.content, regenerateId: picker?.messageId, modelOverride: item.id });
    } else chat.chooseModel(item);
    close();
  }

  function steer(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing) return false;
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (step && list.flat.length) setActive(index => (index + step + list.flat.length) % list.flat.length);
    else if (event.key === 'Enter' && list.flat[active]) choose(list.flat[active]);
    else return false;
    event.preventDefault();
    return true;
  }

  function mentionFromPlus() {
    setPlus(false);
    const value = chat.draftRef.current;
    if (!/(^|\s)@[^\s]*$/.test(value)) chat.editDraft(value + (value && !/\s$/.test(value) ? ' @' : '@'));
    field.current?.focus();
    setPicker({ intent: 'mention', anchor: box.current ?? undefined });
  }

  return <form ref={box} className="composer" data-drop={dropping ? '' : undefined}
    onSubmit={event => { event.preventDefault(); if (canSend) void chat.submit(); }}
    onDragOver={event => { event.preventDefault(); setDropping(true); }}
    onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropping(false); }}
    onDrop={event => { event.preventDefault(); setDropping(false); void chat.attach(event.dataTransfer.files); }}>

    {(handoff || chat.status || over) && <div className="notice">
      <p role="status">{chat.status || (over ? 'This is too long for the selected model. Remove a file or share less.' : handoff)}</p>
      {(chat.messages.length > 0 || files.length > 0) && <button type="button" className="text-button" onClick={onReview}>
        {!!use.limit && <svg className="context-ring" viewBox="0 0 16 16" aria-hidden="true" data-over={over ? '' : undefined}>
          <circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="6" pathLength="1" strokeDasharray={`${Math.min(1, Math.max(.02, use.total / use.limit))} 1`}/>
        </svg>}
        Review what’s shared
      </button>}
    </div>}

    <div className="composer-box">
      {(!!files.length || mention) && <ul className="chips">
        {mention && <li className="chip chip-model"><AtSignIcon aria-hidden/><span>{mention.name}</span><small>this turn</small>
          <button type="button" aria-label={'Remove ' + mention.name} onClick={() => chat.setMention(null)}><XIcon aria-hidden/></button></li>}
        {files.map(file => <li key={file.id} className="chip" data-state={file.state}>
          {file.state === 'preparing' ? <Spinner/> : file.text.startsWith('Link: ') ? <LinkIcon aria-hidden/> : <FileTextIcon aria-hidden/>}
          <span>{file.name}</span>
          <small>{file.state === 'ready' ? '~' + shortCount(estimate(file.text)) : file.state === 'failed' ? 'Can’t read' : 'Preparing'}</small>
          {file.state === 'failed' && file.file && <button type="button" aria-label={'Retry ' + file.name} onClick={() => void chat.attach(null, file)}><RotateCwIcon aria-hidden/></button>}
          <button type="button" aria-label={'Remove ' + file.name} onClick={() => chat.setFiles(items => items.filter(item => item.id !== file.id))}><XIcon aria-hidden/></button>
        </li>)}
      </ul>}

      <textarea ref={field} value={draft} aria-label="Message" rows={1} readOnly={chat.listening}
        placeholder={chat.messages.length ? 'Ask a follow-up' : 'Ask anything, add a file, or @mention a model'}
        onChange={event => {
          const value = event.target.value;
          chat.editDraft(value);
          if (chat.voiceReady && !value) chat.setVoiceReady(false);
          // Only an @ at the start of a word opens the list, so email addresses are left alone.
          const at = value.slice(0, event.target.selectionStart).match(/(^|\s)@([^\s]*)$/);
          if (at && chat.models.length) {
            setQuery(at[2]);
            setPicker({ intent: 'mention', anchor: box.current ?? undefined });
          } else if (intent === 'mention') close();
        }}
        onPaste={event => {
          if (event.clipboardData.files.length) {
            event.preventDefault();
            void chat.attach(event.clipboardData.files);
          }
        }}
        onKeyDown={event => {
          if (intent === 'mention' && steer(event)) return;
          if (event.key === 'Backspace' && !draft && mention) chat.setMention(null);
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            if (canSend) void chat.submit();
          }
        }}/>

      <div className="toolbar">
        <input ref={fileInput} type="file" multiple hidden aria-label="Files" accept=".txt,.md,.csv,.json,text/*,application/json"
          onChange={event => { void chat.attach(event.target.files); event.target.value = ''; }}/>
        <Popover.Root open={plus} onOpenChange={open => { setPlus(open); if (!open) setLinking(false); }}>
          <Popover.Trigger className="icon-button tool" aria-label="Add context"><PlusIcon aria-hidden/></Popover.Trigger>
          <Popover.Portal><Popover.Positioner className="layer" side="top" align="start" sideOffset={10}><Popover.Popup className="menu menu-wide">
            {linking ? <div className="link-form">
              <label htmlFor="chat-link">Link to add</label>
              <input id="chat-link" autoFocus value={link} placeholder="https://" onChange={event => setLink(event.target.value)}
                onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); if (chat.addLink(link)) { setLink(''); setPlus(false); setLinking(false); } } }}/>
              <button type="button" className="solid-button" onClick={() => { if (chat.addLink(link)) { setLink(''); setPlus(false); setLinking(false); } }}>Attach link</button>
            </div> : <>
              <button type="button" className="menu-item" onClick={() => { setPlus(false); fileInput.current?.click(); }}><PaperclipIcon aria-hidden/>Upload file</button>
              <button type="button" className="menu-item" onClick={() => setLinking(true)}><LinkIcon aria-hidden/>Add link</button>
              {chat.models.length > 0 && <button type="button" className="menu-item" onClick={mentionFromPlus}><AtSignIcon aria-hidden/>Mention a model</button>}
              <p className="menu-note">Reads text, Markdown, CSV and JSON. Links are added as text.</p>
            </>}
          </Popover.Popup></Popover.Positioner></Popover.Portal>
        </Popover.Root>

        <button ref={modelButton} type="button" className="chat-model-button" aria-haspopup="dialog" aria-expanded={intent === 'select'}
          onClick={() => intent === 'select' ? close() : setPicker({ intent: 'select' })}>
          <motion.span key={model?.id ?? 'none'} initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: .22 }}>
            {model?.name || (chat.ready && !chat.models.length ? 'No models available' : 'Choose a model')}
          </motion.span>
          <ChevronDownIcon aria-hidden/>
        </button>

        <Popover.Root open={!!picker} onOpenChange={(open, details) => {
          // The model button toggles itself. Without this check one press would close and reopen the list.
          if (!open && !(details.event.target instanceof Node && modelButton.current?.contains(details.event.target) && details.reason === 'outside-press')) close();
        }}>
          <Popover.Portal><Popover.Positioner className="layer picker-layer" side="top" align="start" sideOffset={10}
            anchor={picker?.anchor ?? modelButton}>
            <Popover.Popup className="menu picker" initialFocus={intent !== 'mention'} finalFocus={intent === 'select' ? modelButton : field} aria-label="Choose a model">
              <span className="sheet-grip" aria-hidden="true"/>
              {intent === 'regenerate' && <p className="picker-title">Answer again with</p>}
              {intent === 'mention' ? <p className="picker-title">Answer this turn with</p>
                : <input className="picker-search" value={query} placeholder="Search models" aria-label="Search models" role="combobox" aria-expanded="true"
                  aria-controls="model-list" aria-activedescendant={list.flat[active] ? 'model-' + list.flat[active].id : undefined}
                  onChange={event => setQuery(event.target.value)} onKeyDown={steer}/>}
              {intent !== 'mention' && <div className="filter" role="group" aria-label="Filter models">
                {families.map(item => <button key={item} type="button" aria-pressed={family === item} onClick={() => setFamily(item)}>
                  {family === item && <motion.i layoutId="family-filter" transition={{ type: 'spring', stiffness: 480, damping: 40 }}/>}<span>{item}</span>
                </button>)}
              </div>}
              <div className="picker-list" role="listbox" id="model-list" aria-label="Models">
                {list.groups.map(([name, items]) => <div key={name} role="group" aria-label={name}>
                  {(list.groups.length > 1 || name !== 'Models') && <p className="picker-group">{name}</p>}
                  {items.map(item => {
                    const index = list.flat.indexOf(item);
                    const favorite = chat.favorites.includes(item.id);
                    return <div key={item.id} className="picker-row" data-active={index === active ? '' : undefined} onPointerMove={() => setActive(index)}>
                      <button type="button" role="option" id={'model-' + item.id} tabIndex={-1} aria-selected={item.id === chat.modelId} onClick={() => choose(item)}>
                        <span><b>{item.name}</b><small>{item.provider}{item.host !== item.provider && ' · hosted by ' + item.host}</small></span>
                        <span>{item.summary} {files.length > 0 && !item.files && 'Can’t read files.'}</span>
                        {item.id === chat.modelId && <CheckIcon aria-hidden/>}
                      </button>
                      <button type="button" className="icon-button" aria-pressed={favorite} aria-label={(favorite ? 'Remove ' : 'Add ') + item.name + (favorite ? ' from favorites' : ' to favorites')}
                        onClick={() => chat.toggleFavorite(item.id)}><StarIcon aria-hidden/></button>
                    </div>;
                  })}
                </div>)}
                {!list.flat.length && <p className="menu-note">{!chat.models.length ? 'No models are connected yet.' : family === 'All' ? 'No matching models.' : `No ${family === 'Open models' ? 'open' : family.toLowerCase()} models are connected yet.`}</p>}
              </div>
            </Popover.Popup>
          </Popover.Positioner></Popover.Portal>
        </Popover.Root>

        <span className="toolbar-gap"/>
        {(chat.listening || chat.voiceReady) && <Dictating chat={chat}/>}
        <button type="button" className="icon-button tool" data-on={chat.listening ? '' : undefined}
          aria-label={chat.listening ? 'Stop dictation' : chat.voiceReady ? 'Record again' : 'Dictate'}
          title={chat.listening ? 'Stop dictation' : chat.voiceReady ? 'Record again' : 'Dictate'} onClick={chat.dictate}>
          {chat.listening ? <SquareIcon aria-hidden/> : chat.voiceReady ? <RotateCwIcon aria-hidden/> : <MicIcon aria-hidden/>}
        </button>
        {busy ? <button type="button" className="send" aria-label="Stop" title="Stop" onClick={() => void chat.stop()}><SquareIcon aria-hidden fill="currentColor"/></button>
          : <button type="submit" className="send" aria-label="Send" title="Send" disabled={!canSend}><ArrowUpIcon aria-hidden/></button>}
      </div>
    </div>
    {chat.parkedDraft && <p className="parked">Your last draft is saved.
      <button type="button" className="text-button" onClick={() => { chat.editDraft(chat.parkedDraft); chat.setParkedDraft(''); }}>Restore previous draft</button></p>}
  </form>;
}

function Dictating({ chat }: { chat: Chat }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!chat.listening) return;
    setSeconds(0);
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [chat.listening]);
  return <span className="dictating" data-live={chat.listening ? '' : undefined}>
    <span role="timer">{chat.listening ? 'Listening' : 'Transcript ready'} {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
    <button type="button" className="icon-button" aria-label="Cancel dictation" title="Cancel dictation" onClick={chat.cancelDictation}><XIcon aria-hidden/></button>
  </span>;
}
