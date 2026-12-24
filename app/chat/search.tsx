'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { FileTextIcon, MessageSquareIcon, SearchIcon, SparklesIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { Chat } from './use-chat';

const filters = ['All', 'Chats', 'Files', 'Models'] as const;
const icons = { Chats: MessageSquareIcon, Files: FileTextIcon, Models: SparklesIcon };
type Hit = { id: string; kind: keyof typeof icons; title: string; preview: string };

function Marked({ text, needle }: { text: string; needle: string }) {
  const at = needle ? text.toLowerCase().indexOf(needle) : -1;
  return at < 0 ? text : <>{text.slice(0, at)}<mark>{text.slice(at, at + needle.length)}</mark>{text.slice(at + needle.length)}</>;
}

export function Search({ chat, open, onOpenChange, onNavigate }: {
  chat: Chat; open: boolean; onOpenChange: (open: boolean) => void; onNavigate: () => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [active, setActive] = useState(0);
  const needle = query.trim().toLowerCase();
  const hits = useMemo(() => {
    const all: Hit[] = [
      ...chat.threads.map(item => ({ id: item.id, kind: 'Chats' as const, title: item.title, preview: item.preview || 'No messages yet.' })),
      ...chat.files.map(item => ({ id: item.id, kind: 'Files' as const, title: item.name, preview: item.text.slice(0, 400) || 'This file could not be read.' })),
      ...chat.models.map(item => ({ id: item.id, kind: 'Models' as const, title: item.name, preview: `${item.provider}. ${item.summary}` })),
    ];
    return all.filter(item => (filter === 'All' || item.kind === filter) && (item.title + ' ' + item.preview).toLowerCase().includes(needle));
  }, [chat.threads, chat.files, chat.models, needle, filter]);
  const current = hits[Math.min(active, hits.length - 1)];

  function pick(hit: Hit) {
    onOpenChange(false);
    onNavigate();
    if (hit.kind === 'Chats') void chat.openThread(hit.id);
    if (hit.kind === 'Models') {
      const model = chat.models.find(item => item.id === hit.id);
      if (model) chat.chooseModel(model);
    }
    if (hit.kind === 'Files') chat.setStatus(hit.title + ' is attached to this draft.');
  }

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="command" showCloseButton={false}>
      <DialogTitle className="sr-only">Search conversations</DialogTitle>
      <DialogDescription className="sr-only">Results stay on this account. Searching does not send a question to a model.</DialogDescription>
      <div className="command-field"><SearchIcon aria-hidden/>
        <input value={query} placeholder="Search chats" aria-label="Search chats, files and models" autoFocus role="combobox" aria-expanded="true" aria-controls="search-results"
          aria-activedescendant={current ? 'hit-' + current.id : undefined}
          onChange={event => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={event => {
            const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
            if (step && hits.length) { event.preventDefault(); setActive(index => (index + step + hits.length) % hits.length); }
            if (event.key === 'Enter' && current && !event.nativeEvent.isComposing) { event.preventDefault(); pick(current); }
          }}/>
        <kbd>esc</kbd></div>
      <div className="filter" role="group" aria-label="Filter results">
        {filters.map(item => <button key={item} type="button" aria-pressed={filter === item} onClick={() => { setFilter(item); setActive(0); }}>
          {filter === item && <motion.i layoutId="search-filter" transition={{ type: 'spring', stiffness: 480, damping: 40 }}/>}<span>{item}</span></button>)}
      </div>
      {hits.length ? <div className="command-body">
        <div role="listbox" id="search-results" aria-label="Results">
          {hits.map((hit, index) => {
            const Icon = icons[hit.kind];
            return <button key={hit.kind + hit.id} id={'hit-' + hit.id} type="button" role="option" tabIndex={-1} aria-selected={hit === current}
              onPointerMove={() => setActive(index)} onClick={() => pick(hit)}><Icon aria-hidden/><span><Marked text={hit.title} needle={needle}/></span></button>;
          })}
        </div>
        {current && <aside aria-live="polite"><b>{current.title}</b><p><Marked text={current.preview} needle={needle}/></p></aside>}
      </div> : <div className="command-none">
        <p>{filter === 'All' || filter === 'Chats' ? 'No matching chats' : 'No matching ' + filter.toLowerCase()}</p>
        {needle && <Button type="button" onClick={() => {
          onOpenChange(false);
          onNavigate();
          void chat.newChat(query);
        }}>Use this as a new question</Button>}
      </div>}
      <footer className="command-foot"><span><kbd>↑</kbd><kbd>↓</kbd> Preview</span><span><kbd>↵</kbd> Open</span><span>{hits.length} results</span></footer>
    </DialogContent>
  </Dialog>;
}
