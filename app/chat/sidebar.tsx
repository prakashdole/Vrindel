'use client';

import { useState } from 'react';
import { Menu } from '@base-ui/react/menu';
import { motion } from 'motion/react';
import {
  ArchiveIcon, ArchiveRestoreIcon, ChevronsUpDownIcon, LogOutIcon, MoreHorizontalIcon, PencilIcon, PinIcon, PinOffIcon,
  PlusIcon, SearchIcon, SettingsIcon, Trash2Icon,
} from 'lucide-react';
import { auth } from '../accounts';
import type { Chat, Thread } from './use-chat';

export function Mark() {
  return <svg className="mark" viewBox="0 0 44 34" aria-hidden="true">
    <path transform="translate(0 34) scale(1 -1)" fill="currentColor" d="M0 33 18 1h7L7 33zm11 0L27 5l16 28h-8l-8-14-8 14zm12 0 4-7 4 7z"/>
  </svg>;
}

export const planName = (plan: string | null) => plan === 'pro' ? 'Pro' : plan === 'core' ? 'Core' : 'No active plan';

export function Sidebar({ chat, rail = false, onSearch, onRename, onDelete, onNavigate }: {
  chat: Chat; rail?: boolean; onSearch: () => void; onRename: (thread: Thread) => void; onDelete: (thread: Thread) => void; onNavigate: () => void;
}) {
  const [view, setView] = useState<'recent' | 'archived'>('recent');
  const pinned = chat.threads.filter(item => item.pinned);
  const recent = chat.threads.filter(item => !item.pinned);
  const session = auth.useSession();

  const row = (item: Thread) => <li key={item.id} className="thread" data-active={chat.thread?.id === item.id ? '' : undefined}>
    <button type="button" className="thread-open" aria-current={chat.thread?.id === item.id || undefined}
      onClick={() => { onNavigate(); void chat.openThread(item.id); }}>{item.title}</button>
    <Menu.Root>
      <Menu.Trigger className="icon-button thread-more" aria-label={'More for ' + item.title}><MoreHorizontalIcon aria-hidden/></Menu.Trigger>
      <Menu.Portal><Menu.Positioner className="layer" side="bottom" align="start" sideOffset={4}><Menu.Popup className="menu">
        <Menu.Item className="menu-item" onClick={() => onRename(item)}><PencilIcon aria-hidden/>Rename</Menu.Item>
        <Menu.Item className="menu-item" onClick={() => void chat.patchThread(item.id, { pinned: !item.pinned })}>
          {item.pinned ? <PinOffIcon aria-hidden/> : <PinIcon aria-hidden/>}{item.pinned ? 'Unpin' : 'Pin'}
        </Menu.Item>
        <Menu.Item className="menu-item" onClick={() => void chat.archive(item)}><ArchiveIcon aria-hidden/>Archive</Menu.Item>
        <Menu.Separator className="menu-line"/>
        <Menu.Item className="menu-item menu-danger" onClick={() => onDelete(item)}><Trash2Icon aria-hidden/>Delete</Menu.Item>
      </Menu.Popup></Menu.Positioner></Menu.Portal>
    </Menu.Root>
  </li>;

  return <>
    <div className="side-actions">
      <button type="button" className="side-button" aria-label="New chat" title={rail ? 'New chat' : undefined} onClick={() => { onNavigate(); void chat.newChat(); }}>
        <PlusIcon aria-hidden/>{!rail && <span>New chat</span>}
      </button>
      <button type="button" className="side-button" aria-label="Search" title={rail ? 'Search' : undefined} onClick={onSearch}>
        <SearchIcon aria-hidden/>{!rail && <><span>Search</span><kbd>⌘K</kbd></>}
      </button>
    </div>
    {!rail && <div className="side-list">
      {!!chat.archived.length && <div className="filter" role="group" aria-label="Show conversations">
        {(['recent', 'archived'] as const).map(item => <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>
          {view === item && <motion.i layoutId="thread-filter" transition={{ type: 'spring', stiffness: 480, damping: 40 }}/>}
          <span>{item === 'recent' ? 'All' : 'Archived'}</span>
        </button>)}
      </div>}
      {view === 'archived' && chat.archived.length ? <ul>{chat.archived.map(item => <li key={item.id} className="thread">
        <span className="thread-open">{item.title}</span>
        <button type="button" className="icon-button" aria-label={'Restore ' + item.title} title="Restore"
          onClick={() => void chat.patchThread(item.id, { archived: false })}><ArchiveRestoreIcon aria-hidden/></button>
      </li>)}</ul> : <>
        {!!pinned.length && <><h2>Pinned</h2><ul>{pinned.map(row)}</ul></>}
        {!!recent.length && <><h2>Recent</h2><ul>{recent.map(row)}</ul></>}
        {chat.ready && !chat.threads.length && <p className="side-empty">Conversations you start will appear here.</p>}
      </>}
    </div>}
    {!rail && chat.undo && <p className="side-undo" role="status">
      <span>Archived {chat.undo.title}</span>
      <button type="button" onClick={() => { void chat.patchThread(chat.undo!.id, { archived: false }); chat.setUndo(null); }}>Undo</button>
    </p>}
    <Menu.Root>
      <Menu.Trigger className="side-account" aria-label="Account menu">
        <span className="avatar" aria-hidden="true">{(session.data?.user.email ?? 'V').slice(0, 1).toUpperCase()}</span>
        {!rail && <><span className="side-who"><b>{session.data?.user.email}</b><small>{planName(chat.plan)}</small></span><ChevronsUpDownIcon aria-hidden/></>}
      </Menu.Trigger>
      <Menu.Portal><Menu.Positioner className="layer" side="top" align="start" sideOffset={6}><Menu.Popup className="menu menu-wide">
        <div className="menu-plan">
          <b>{planName(chat.plan)}</b>
          <span>{chat.plan === 'pro' ? 'Unlimited access to every model.' : chat.plan === 'core' ? 'Every model. Selected models are unlimited.' : 'Pick Core or Pro to start chatting.'}</span>
        </div>
        <Menu.Item className="menu-item" render={<a href="/chat/settings"/>}><SettingsIcon aria-hidden/>Settings and billing</Menu.Item>
        <Menu.Separator className="menu-line"/>
        <Menu.Item className="menu-item" onClick={() => void auth.signOut().then(() => location.assign('/'))}><LogOutIcon aria-hidden/>Sign out</Menu.Item>
      </Menu.Popup></Menu.Positioner></Menu.Portal>
    </Menu.Root>
  </>;
}
