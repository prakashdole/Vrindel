'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Arrow, Emblem, Mark } from '../ui';
import { bots, chats as samples, families, groups, type Bot, type Chat, type Family, type Part, type Reply, type Turn } from './data';

const emblems: Record<Family, number> = { frontier: 0, open: 2, uncensored: 3 };
const familyOf = (model = '') => families.find(f => f.models.includes(model))?.id ?? 'frontier';
const familyName = (id: Family) => families.find(f => f.id === id)!.name;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The model that answers next: the last one that replied, was switched to or was asked.
function lastModel(chat: Chat) {
  for (const turn of [...chat.turns].reverse()) {
    if ('model' in turn) return turn.model;
    if ('switched' in turn) return turn.switched;
    if ('unsent' in turn) return turn.unsent;
  }
}

function preview(chat: Chat) {
  const reply = chat.turns.findLast((turn): turn is Reply => 'model' in turn);
  const text = reply?.parts.find(part => typeof part === 'string');
  return typeof text === 'string' ? text.replaceAll('`', '') : '';
}

const inline = (text: string) => text.split('`').map((piece, i) => i % 2 ? <code key={i}>{piece}</code> : piece);

const icons = {
  compose: 'M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4-4',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.5v.5M12 17h.01',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M6 18 18 6',
  chevron: 'm9 6 6 6-6 6',
};

function Icon({ d }: { d: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
}

// Three robot heads, one per bot.
const faces = {
  blue: <>
    <rect x="2" y="13" width="5" height="8" rx="2.5" fill="#1a56b8"/>
    <rect x="25" y="13" width="5" height="8" rx="2.5" fill="#1a56b8"/>
    <rect x="4.5" y="5" width="23" height="22" rx="10" fill="#287bff"/>
    <ellipse cx="16" cy="8.4" rx="7" ry="1.8" fill="#fff" opacity=".28"/>
    <rect x="8.5" y="11.5" width="15" height="11" rx="5.5" fill="#f4f4f5"/>
    <rect x="12" y="14.5" width="2.6" height="5" rx="1.3" fill="#111214"/>
    <rect x="17.4" y="14.5" width="2.6" height="5" rx="1.3" fill="#111214"/>
  </>,
  red: <>
    <path d="M16 6V3" stroke="#c94a42" strokeWidth="1.6" strokeLinecap="round"/>
    <circle cx="16" cy="2.6" r="1.7" fill="#ff7268"/>
    <rect x="2.5" y="13" width="4" height="8" rx="2" fill="#c94a42"/>
    <rect x="25.5" y="13" width="4" height="8" rx="2" fill="#c94a42"/>
    <rect x="5" y="6" width="22" height="21" rx="5.5" fill="#ff7268"/>
    <ellipse cx="16" cy="9" rx="7" ry="1.8" fill="#fff" opacity=".3"/>
    <rect x="7.5" y="12.5" width="17" height="8" rx="4" fill="#111214"/>
    <circle cx="13" cy="16.5" r="1.6" fill="#f4f4f5"/>
    <circle cx="19" cy="16.5" r="1.6" fill="#f4f4f5"/>
    <rect x="12" y="23" width="8" height="1.6" rx=".8" fill="#c94a42"/>
  </>,
  silver: <>
    <rect x="2.5" y="12" width="4" height="9" rx="2" fill="#8e9099"/>
    <rect x="25.5" y="12" width="4" height="9" rx="2" fill="#8e9099"/>
    <rect x="5" y="5.5" width="22" height="21.5" rx="6.5" fill="#c9cbd1"/>
    <ellipse cx="16" cy="8.6" rx="7" ry="1.8" fill="#fff" opacity=".45"/>
    <rect x="8.5" y="11" width="15" height="11" rx="3.5" fill="#16171a"/>
    <circle cx="16" cy="16.5" r="3.4" fill="#287bff"/>
    <circle cx="16" cy="16.5" r="1.4" fill="#cfe0ff"/>
    <rect x="12.5" y="23.6" width="7" height="1.4" rx=".7" fill="#8e9099"/>
  </>,
};

export function BotIcon({ look }: { look: Bot['look'] }) {
  return <svg className="bot" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">{faces[look]}</svg>;
}

function Block({ text, lang }: { text: string, lang?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* Clipboard blocked: the text can still be selected. */ }
  }
  return <div className="block">
    <div className="block-head"><span>{lang ?? 'Draft'}</span>
      <button onClick={copy} aria-label={copied ? 'Copied' : 'Copy ' + (lang ? 'code' : 'draft')}>{copied ? 'Copied' : 'Copy'}</button>
    </div>
    {lang ? <pre tabIndex={0}><code>{text}</code></pre>
      : <div className="draft">{text.split('\n\n').map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>}
  </div>;
}

function PartView({ part }: { part: Part }) {
  if (typeof part === 'string') return <p>{inline(part)}</p>;
  if ('list' in part) return <ul>{part.list.map(item => <li key={item}>{inline(item)}</li>)}</ul>;
  if ('code' in part) return <Block text={part.code} lang={part.lang}/>;
  return <Block text={part.draft}/>;
}

function TurnView({ turn, bot }: { turn: Turn, bot?: Bot }) {
  if ('you' in turn) return <p className="you"><span className="visually-hidden">You: </span>{turn.you}</p>;
  if ('switched' in turn) return <p className="switch"><span>Switched to {turn.switched}</span><span>Carried: {turn.carried}</span></p>;
  if ('unsent' in turn) return <p className="unsent">Not sent to {turn.unsent}. Models aren’t connected in this preview yet.</p>;
  const family = familyOf(turn.model);
  return <article className="reply">
    <header>
      {bot ? <BotIcon look={bot.look}/> : <span className="avatar"><Emblem index={emblems[family]}/></span>}
      <strong>{bot ? bot.name : turn.model}</strong>
      <span>{bot ? turn.model : familyName(family)} · {turn.time}</span>
    </header>
    {turn.parts.map((part, i) => <PartView key={i} part={part}/>)}
  </article>;
}

function Log({ chat, bot }: { chat: Chat, bot?: Bot }) {
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = log.current!;
    box.scrollTop = box.scrollHeight;
  }, [chat.turns.length]);
  return <div className="log" ref={log} role="log" aria-label="Conversation" tabIndex={0}>
    <div className="thread">{chat.turns.map((turn, i) => <TurnView key={i} turn={turn} bot={bot}/>)}</div>
  </div>;
}

function Sidebar({ chats, openId, onOpen, query, onQuery, search }: {
  chats: Chat[], openId: string | null, onOpen: (id: string) => void,
  query: string, onQuery: (query: string) => void, search?: RefObject<HTMLInputElement | null>,
}) {
  const words = query.trim().toLowerCase();
  const match = (text: string) => text.toLowerCase().includes(words);
  const botChats = bots.map(bot => ({ bot, chat: chats.find(c => c.bot === bot.id)! }))
    .filter(({ bot, chat }) => match(bot.name) || match(chat.title));
  const grouped = groups.map(name => ({ name, list: chats.filter(c => c.group === name && match(c.title)) }))
    .filter(group => group.list.length);
  const current = (id: string) => id === openId ? 'true' : undefined;
  return <>
    <div className="find">
      <Icon d={icons.search}/>
      <input ref={search} type="search" placeholder="Search chats" aria-label="Search chats" value={query}
        onChange={event => onQuery(event.target.value)}/>
    </div>
    <nav aria-label="Chats">
      {botChats.length > 0 && <section>
        <h2>Bots</h2>
        <ul>{botChats.map(({ bot, chat }) => <li key={bot.id}>
          <button className="bot-row" aria-current={current(chat.id)} onClick={() => onOpen(chat.id)}>
            <BotIcon look={bot.look}/>
            <span><strong>{bot.name}</strong><span>{preview(chat)}</span></span>
          </button>
        </li>)}</ul>
      </section>}
      {grouped.map(({ name, list }) => <section key={name}>
        <h2>{name} <span>{list.length}</span></h2>
        <ul>{list.map(chat => <li key={chat.id}>
          <button aria-current={current(chat.id)} onClick={() => onOpen(chat.id)}>
            <Emblem index={emblems[familyOf(lastModel(chat))]}/><span>{chat.title}</span>
          </button>
        </li>)}</ul>
      </section>)}
      {!botChats.length && !grouped.length && <p className="none">No chats match “{query.trim()}”.</p>}
    </nav>
  </>;
}

function Composer({ family, model, onFamily, onModel, onSend, textarea }: {
  family: Family, model: string, onFamily: (family: Family) => void, onModel: (model: string) => void,
  onSend: (text: string) => void, textarea: RefObject<HTMLTextAreaElement | null>,
}) {
  const [draft, setDraft] = useState('');
  const id = useId();
  const index = families.findIndex(f => f.id === family);
  function send() {
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft('');
  }
  return <div className="composer-box" data-family={family}>
    <form className="composer" onSubmit={event => { event.preventDefault(); send(); }}>
      <textarea ref={textarea} aria-label="Message" rows={2} value={draft} placeholder={'Ask ' + model}
        onChange={event => setDraft(event.target.value)}
        onKeyDown={event => {
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}/>
      <div className="composer-row">
        <fieldset className="family" style={{ '--i': index } as CSSProperties}>
          <legend className="visually-hidden">Model family</legend>
          {families.map(f => <label key={f.id}>
            <input type="radio" name={id + 'family'} checked={f.id === family} onChange={() => onFamily(f.id)}/>
            {f.name}
          </label>)}
          <span className="thumb" aria-hidden="true"/>
        </fieldset>
        <select className="model" aria-label="Model" value={model} onChange={event => onModel(event.target.value)}>
          {families[index].models.map(name => <option key={name}>{name}</option>)}
        </select>
        <button className="send" type="submit" aria-label={'Send to ' + model} disabled={!draft.trim()}><Arrow direction="up"/></button>
      </div>
    </form>
    {family === 'uncensored' && <p className="caution">
      Uncensored has fewer content filters. Replies may be explicit or inaccurate. <a href="/acceptable-use">Usage rules</a> apply.
    </p>}
  </div>;
}

export function ChatApp() {
  const [chats, setChats] = useState(samples);
  const [openId, setOpenId] = useState<string | null>(null);
  const [family, setFamily] = useState<Family>('frontier');
  const [picked, setPicked] = useState(() => Object.fromEntries(families.map(f => [f.id, f.models[0]])) as Record<Family, string>);
  const [query, setQuery] = useState('');
  const drawer = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const chat = chats.find(c => c.id === openId);
  const bot = bots.find(b => b.id === chat?.bot);
  const model = picked[family];

  function choose(next: string) {
    const nextFamily = familyOf(next);
    setFamily(nextFamily);
    setPicked(all => ({ ...all, [nextFamily]: next }));
  }

  // Moving between a new chat and a thread slides the composer between the middle and the bottom.
  function transition(update: () => void) {
    const swap = () => flushSync(update);
    if (!document.startViewTransition || reduced()) {
      swap();
      return Promise.resolve();
    }
    return document.startViewTransition(swap).updateCallbackDone;
  }

  function open(id: string | null) {
    drawer.current?.close();
    const target = chats.find(c => c.id === id);
    const next = target && lastModel(target);
    const update = () => {
      setOpenId(target?.id ?? null);
      if (next) choose(next);
    };
    const done = !target === !chat ? (update(), Promise.resolve()) : transition(update);
    history.replaceState(null, '', target ? '#' + target.id : location.pathname);
    if (!target) void done.then(() => textarea.current?.focus());
  }

  function send(text: string) {
    const turns: Turn[] = [];
    if (chat && lastModel(chat) !== model) turns.push({ switched: model, carried: 'the whole thread' });
    turns.push({ you: text }, { unsent: model });
    if (chat) {
      setChats(all => all.map(c => c.id === chat.id ? { ...c, turns: [...c.turns, ...turns] } : c));
      return;
    }
    const created: Chat = { id: 'chat-' + Date.now().toString(36), title: text, group: 'Today', turns };
    void transition(() => {
      setChats(all => [created, ...all]);
      setOpenId(created.id);
    });
  }

  // A link such as /chat#rain-room opens that thread, on load or later.
  useEffect(() => {
    function follow() {
      const target = samples.find(c => c.id === decodeURIComponent(location.hash.slice(1)));
      if (!target) return;
      setOpenId(target.id);
      choose(lastModel(target)!);
    }
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  const sidebar = (input?: RefObject<HTMLInputElement | null>) =>
    <Sidebar chats={chats} openId={openId} onOpen={open} query={query} onQuery={setQuery} search={input}/>;

  return <div className="app">
    <nav className="rail" aria-label="App">
      <a className="home" href="/" aria-label="VRINDEL home"><Mark/></a>
      <button title="New chat" aria-label="New chat" onClick={() => open(null)}><Icon d={icons.compose}/></button>
      <button title="Search chats" aria-label="Search chats" onClick={() => search.current?.focus()}><Icon d={icons.search}/></button>
      <a className="end" href="/help" title="Help center" aria-label="Help center"><Icon d={icons.help}/></a>
    </nav>
    <aside className="side">{sidebar(search)}</aside>
    <main id="main" className="pane" data-empty={chat ? undefined : ''}>
      <header className="pane-bar">
        <button className="only-small" aria-label="Open chats" onClick={() => drawer.current?.showModal()}><Icon d={icons.menu}/></button>
        <h1 className="crumbs">{chat ? <>
          {bot ? <><BotIcon look={bot.look}/>{bot.name}</> : chat.group}
          <Icon d={icons.chevron}/><span className="visually-hidden">: </span>
          <b>{chat.title}</b>
        </> : 'New chat'}</h1>
        <button className="only-small" aria-label="New chat" onClick={() => open(null)}><Icon d={icons.compose}/></button>
      </header>
      {chat ? <Log key={chat.id} chat={chat} bot={bot}/> : <div className="welcome"><h2>What are we working on?</h2></div>}
      <Composer family={family} model={model} onFamily={setFamily} onModel={choose} onSend={send} textarea={textarea}/>
    </main>
    <dialog className="drawer" ref={drawer} aria-label="Chats"
      onClick={event => { if (event.target === event.currentTarget) drawer.current!.close(); }}>
      <div className="drawer-head">
        <a className="home" href="/" aria-label="VRINDEL home"><Mark/></a>
        <button aria-label="Close chats" onClick={() => drawer.current!.close()}><Icon d={icons.close}/></button>
      </div>
      <div className="side">{sidebar()}</div>
    </dialog>
  </div>;
}
