'use client';

import { useEffect, useRef, useState } from 'react';
import { Dialog as Drawer } from '@base-ui/react/dialog';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowDownIcon, ColumnsIcon, FileTextIcon, PanelLeftIcon, PenLineIcon, XIcon } from 'lucide-react';
import { Dots } from '@/components/vrindel/dots';
import { Words } from '@/components/vrindel/headline';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAccount } from '../accounts';
import { Composer, type Picker } from './composer';
import { ComparePane, ReviewPane } from './panes';
import { Search } from './search';
import { Mark, Sidebar } from './sidebar';
import { useChatTheme } from './theme';
import { Transcript } from './transcript';
import { useChat, type Thread } from './use-chat';

const ease = [0.22, 1, 0.36, 1] as const;

export function ChatApp() {
  const { userId, pending, open } = useAccount();
  const { theme } = useChatTheme();
  if (pending || !userId) return <main className="chat-gate" data-cilo-look="chat">
    <div className="gate-dots" aria-hidden="true"><Dots scene="mark" color={theme === 'light' ? '#1a1915' : '#edebe4'}/></div>
    <div className="gate-copy">
      {pending ? <p role="status">Checking your account…</p> : <>
        <h1>Sign in to chat</h1>
        <p>Your draft stays here while you sign in.</p>
        <div><Button type="button" size="lg" onClick={() => open('login')}>Sign in</Button>
          <Button type="button" size="lg" variant="outline" onClick={() => open('signup')}>Create account</Button></div>
        <a href="/">Back to the homepage</a>
      </>}
    </div>
  </main>;
  return <MotionConfig reducedMotion="user"><Workspace userId={userId} light={theme === 'light'}/></MotionConfig>;
}

function Workspace({ userId, light }: { userId: string; light: boolean }) {
  const chat = useChat(userId);
  const [sidebar, setSidebar] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [compact, setCompact] = useState(false);
  const [search, setSearch] = useState(false);
  const [pane, setPane] = useState<'review' | 'compare' | null>(null);
  const [picker, setPicker] = useState<Picker>(null);
  const [renaming, setRenaming] = useState<Thread | null>(null);
  const [deleting, setDeleting] = useState<Thread | null>(null);
  const [title, setTitle] = useState('');
  const [away, setAway] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const invoker = useRef<Element | null>(null);
  const picking = useRef<HTMLInputElement>(null);
  const empty = !chat.messages.length;
  const { thread } = chat;

  useEffect(() => {
    const media = window.matchMedia('(max-width: 860px)');
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => setTitle(thread?.title ?? ''), [thread?.id, thread?.title]);

  // Follow new text only while the reader is already at the bottom.
  useEffect(() => {
    if (!away) scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [chat.messages, away]);
  useEffect(() => setAway(false), [thread?.id]);
  // Opening a pane or resizing rewraps the text. Someone at the bottom stays at the bottom.
  useEffect(() => {
    const node = scroller.current;
    if (!node || away) return;
    const watch = new ResizeObserver(() => node.scrollTo({ top: node.scrollHeight }));
    watch.observe(node);
    return () => watch.disconnect();
  }, [away, empty]);

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPicker(null);
        setSearch(true);
      } else if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('.layer, [data-slot="dialog-content"], .drawer')) closePane();
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  function openPane(next: 'review' | 'compare') {
    invoker.current = document.activeElement;
    setPane(pane === next ? null : next);
  }
  function closePane() {
    if (!pane) return;
    setPane(null);
    if (invoker.current instanceof HTMLElement && invoker.current.isConnected) invoker.current.focus();
    else field.current?.focus();
  }
  const saveTitle = () => {
    const next = title.trim();
    if (thread && next && next !== thread.title) void chat.patchThread(thread.id, { title: next });
    else setTitle(thread?.title ?? '');
  };

  const side = (rail: boolean) => <Sidebar chat={chat} rail={rail} onNavigate={() => setDrawer(false)} onRename={setRenaming} onDelete={setDeleting}
    onSearch={() => { setDrawer(false); setSearch(true); }}/>;

  return <div className="chat" data-cilo-look="chat" data-rail={sidebar ? undefined : ''} data-pane={pane ?? undefined}>
    <aside className="side" aria-label="Conversations">
      <div className="side-top">{sidebar && <a href="/" aria-label="Vrindel home"><Mark/></a>}
        <button type="button" className="icon-button" aria-label={sidebar ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={sidebar} onClick={() => setSidebar(!sidebar)}><PanelLeftIcon aria-hidden/></button></div>
      {side(!sidebar)}
    </aside>
    <Drawer.Root open={drawer} onOpenChange={setDrawer}><Drawer.Portal>
      <Drawer.Backdrop className="drawer-shade"/>
      <Drawer.Popup className="drawer side" data-cilo-look="chat">
        <div className="side-top"><Drawer.Title className="sr-only">Conversations</Drawer.Title><a href="/" aria-label="Vrindel home"><Mark/></a>
          <Drawer.Close className="icon-button" aria-label="Close history"><XIcon aria-hidden/></Drawer.Close></div>
        {side(false)}
      </Drawer.Popup>
    </Drawer.Portal></Drawer.Root>

    <main className="main" data-empty={empty ? '' : undefined}>
      <header className="top">
        <button type="button" className="icon-button top-history" aria-label="Show history" onClick={() => setDrawer(true)}><PanelLeftIcon aria-hidden/></button>
        {thread ? <input className="top-title" value={title} aria-label="Conversation title" maxLength={120} onChange={event => setTitle(event.target.value)} onBlur={saveTitle}
          onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}/> : <span className="top-title">New chat</span>}
        {chat.models.length > 1 && <button type="button" className="top-button" aria-label="Compare" aria-pressed={pane === 'compare'} onClick={() => openPane('compare')}>
          <ColumnsIcon aria-hidden/><span>Compare</span></button>}
      </header>
      {chat.ready && !chat.paid && <p className="banner">Vrindel is paid only. <a href="/#plans">Choose a plan</a> to send your first message. Your draft is kept.</p>}

      {empty ? <div className="empty">
        <div className="empty-dots" aria-hidden="true"><Dots scene="mark" color={light ? '#1a1915' : '#edebe4'} intensity={light ? 0.5 : 0.7}/></div>
        <h1 aria-label="What are we figuring out today?"><Words text="What are we figuring out today?" stagger={0.05}/></h1>
      </div> : <div className="scroll" ref={scroller} tabIndex={-1} onScroll={event => {
        const node = event.currentTarget;
        setAway(node.scrollHeight - node.scrollTop - node.clientHeight > 80);
      }}>
        <Transcript chat={chat} onAnotherModel={(messageId, anchor) => setPicker({ intent: 'regenerate', messageId, anchor })}/>
      </div>}

      <motion.div className="dock" layout="position" transition={{ duration: 0.45, ease }}>
        <AnimatePresence>{away && !empty && <motion.button type="button" className="jump" aria-label="Jump to latest" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.16 }} onClick={() => setAway(false)}><ArrowDownIcon aria-hidden/></motion.button>}</AnimatePresence>
        <Composer chat={chat} picker={picker} setPicker={setPicker} field={field} onReview={() => openPane('review')}/>
      </motion.div>
      {empty && <div className="starters">
        <input ref={picking} type="file" multiple hidden aria-label="File to review" onChange={event => { void chat.attach(event.target.files); event.target.value = ''; field.current?.focus(); }}/>
        <button type="button" onClick={() => { chat.editDraft('Help me write a short note to '); field.current?.focus(); }}><PenLineIcon aria-hidden/>Help me write</button>
        <button type="button" onClick={() => picking.current?.click()}><FileTextIcon aria-hidden/>Review a file</button>
        {chat.models.length > 1 && <button type="button" onClick={() => openPane('compare')}><ColumnsIcon aria-hidden/>Compare answers</button>}
      </div>}
    </main>

    <AnimatePresence initial={false}>{pane && <motion.aside key={pane} className="pane" aria-label={pane === 'compare' ? 'Compare answers' : 'What’s shared'}
      initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22, ease }}>
      {pane === 'review' ? <ReviewPane chat={chat} onClose={closePane}/> : <ComparePane chat={chat} compact={compact} onClose={closePane}/>}
    </motion.aside>}</AnimatePresence>

    <Search chat={chat} open={search} onOpenChange={setSearch} onNavigate={() => setDrawer(false)}/>
    <Dialog open={!!renaming} onOpenChange={value => { if (!value) setRenaming(null); }}><DialogContent>
      <DialogHeader><DialogTitle>Rename conversation</DialogTitle></DialogHeader>
      <form className="flex gap-2" onSubmit={event => {
        event.preventDefault();
        if (renaming?.title.trim()) void chat.patchThread(renaming.id, { title: renaming.title.trim() });
        setRenaming(null);
      }}>
        <Input value={renaming?.title ?? ''} maxLength={120} aria-label="Conversation name" onChange={event => setRenaming(current => current && { ...current, title: event.target.value })}/>
        <Button type="submit">Save</Button>
      </form>
    </DialogContent></Dialog>
    <Dialog open={!!deleting} onOpenChange={value => { if (!value) setDeleting(null); }}><DialogContent>
      <DialogHeader><DialogTitle>Delete this conversation?</DialogTitle>
        <DialogDescription>“{deleting?.title}” and its messages will be removed. This can’t be undone.</DialogDescription></DialogHeader>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
        <Button type="button" variant="destructive" onClick={() => { if (deleting) void chat.remove(deleting); setDeleting(null); }}>Delete</Button>
      </div>
    </DialogContent></Dialog>
  </div>;
}
