'use client';

import { useState } from 'react';
import { CheckIcon, FileTextIcon, RotateCwIcon, SquareIcon, XIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Answer, CopyAction, Working } from './transcript';
import { estimate, type Share } from '@/lib/share';
import { contextUse, sharedFiles, sharedMessages, shortCount, type Chat } from './use-chat';

const modes: [Share, string, string][] = [
  ['full', 'Whole conversation', 'Every message on this branch.'],
  ['selected', 'Selected turns', 'Only the messages you tick.'],
  ['summary', 'Reviewed summary', 'Text you write or edit, instead of the messages.'],
  ['latest', 'Only the new question', 'The next model won’t see earlier messages.'],
];

export function ReviewPane({ chat, onClose }: { chat: Chat; onClose: () => void }) {
  const use = contextUse(chat);
  const target = chat.mention ?? chat.model;
  const earlier = sharedFiles(chat);
  const parts = [['Conversation', use.history], ['Files', use.files], ['New question', use.question]] as const;
  const toggle = (id: string) => chat.setSelected(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
  return <>
    <header className="pane-head"><h2>What’s shared</h2>
      <button type="button" className="icon-button" aria-label="Close" onClick={onClose}><XIcon aria-hidden/></button></header>
    <div className="pane-body">
      <p className="pane-lead">{target ? `${target.name} from ${target.provider} answers next.` : 'Choose a model to see what it would receive.'} Nothing is sent until you press Send.</p>
      {!!use.limit && <div className="budget">
        <p><b>~{shortCount(use.total)}</b> of {shortCount(use.limit)} tokens</p>
        <div className="budget-bar" aria-hidden="true">{parts.map(([name, value]) =>
          <motion.i key={name} initial={false} animate={{ width: Math.min(100, value / use.limit * 100) + '%' }} transition={{ type: 'spring', stiffness: 260, damping: 32 }}/>)}</div>
        <dl>{parts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{shortCount(value)}</dd></div>)}</dl>
      </div>}
      <fieldset className="share-modes"><legend>Conversation</legend>
        {modes.map(([mode, title, detail]) => <label key={mode} data-on={chat.share === mode ? '' : undefined}>
          <input type="radio" name="share" checked={chat.share === mode} onChange={() => chat.chooseShare(mode)}/>
          <span><b>{title}</b><small>{detail}</small></span>
        </label>)}
      </fieldset>
      {chat.share === 'selected' && <fieldset className="share-turns"><legend>{sharedMessages(chat).length} of {chat.messages.length} messages</legend>
        {chat.messages.map(item => <label key={item.id}>
          <input type="checkbox" checked={chat.selected.includes(item.id)} onChange={() => toggle(item.id)}/>
          <span><small>{item.role === 'user' ? 'You' : item.model_name}</small>{item.content.slice(0, 120)}</span>
        </label>)}
      </fieldset>}
      {chat.share === 'summary' && <label className="pane-field">Summary for the next model
        <textarea value={chat.summary} onChange={event => chat.setSummary(event.target.value)} rows={5} placeholder="What does the next model need to know?"/></label>}
      {!!earlier.length && <fieldset className="share-turns"><legend>Files from earlier messages</legend>
        {earlier.map(file => <label key={file.key}>
          <input type="checkbox" checked={file.included} onChange={() => chat.setExcluded(list => file.included ? [...list, file.key] : list.filter(key => key !== file.key))}/>
          <span>{file.name}<small>~{shortCount(estimate(file.text))} tokens</small></span>
        </label>)}
        {earlier.some(file => !file.included) && <p className="pane-lead">The next model won’t get that file. Earlier replies may still quote it. Untick those messages too if they should stay private.</p>}
      </fieldset>}
      {!!chat.files.length && <div className="pane-files"><h3>Attached now</h3><ul>{chat.files.map(file => <li key={file.id}>
        <FileTextIcon aria-hidden/><span>{file.name}</span><small>{file.state === 'ready' ? '~' + shortCount(estimate(file.text)) : file.state === 'failed' ? 'Can’t read' : 'Preparing'}</small>
        <button type="button" className="icon-button" aria-label={'Exclude ' + file.name} onClick={() => chat.setFiles(list => list.filter(item => item.id !== file.id))}><XIcon aria-hidden/></button>
      </li>)}</ul></div>}
      {chat.share !== 'full' && !!chat.files.length && <p className="pane-lead">Attached files still go with the next message unless you remove them.</p>}
    </div>
  </>;
}

export function ComparePane({ chat, compact, onClose }: { chat: Chat; compact: boolean; onClose: () => void }) {
  const [prompt, setPrompt] = useState(chat.comparePrompt && chat.compareResults.length ? chat.comparePrompt : chat.draftRef.current);
  const [ids, setIds] = useState(() => chat.models.slice(0, 2).map(item => item.id));
  const [tab, setTab] = useState('');
  const results = chat.compareResults;
  const current = results.find(item => item.id === tab) ?? results[0];
  return <>
    <header className="pane-head"><h2>Compare answers</h2>
      <button type="button" className="icon-button" aria-label="Close" onClick={onClose}><XIcon aria-hidden/></button></header>
    <div className="pane-body">
      <label className="pane-field">Question for every model
        <textarea value={prompt} rows={3} onChange={event => setPrompt(event.target.value)} aria-label="Comparison question"/></label>
      <div className="compare-models" role="group" aria-label="Models to compare">
        {chat.models.map(item => {
          const on = ids.includes(item.id);
          return <button key={item.id} type="button" aria-pressed={on} disabled={!on && ids.length >= 4} aria-label={'Include ' + item.name}
            onClick={() => setIds(list => on ? list.filter(id => id !== item.id) : [...list, item.id])}>{on && <CheckIcon aria-hidden/>}{item.name}</button>;
        })}
      </div>
      <Button type="button" className="compare-start" disabled={chat.busy || ids.length < 2 || !prompt.trim()} onClick={() => void chat.runCompare(prompt, ids)}>Start compare</Button>
      <p className="pane-lead">Each model gets the same question and shared context, without seeing the others. {chat.model?.name ?? 'Your chat model'} stays selected until you use an answer.</p>
      {compact && results.length > 1 && <div className="filter" role="group" aria-label="Compared models">
        {results.map(item => <button key={item.id} type="button" aria-pressed={current?.id === item.id} onClick={() => setTab(item.id)}>
          {current?.id === item.id && <motion.i layoutId="compare-tab"/>}<span>{item.name}</span></button>)}
      </div>}
      <div className="compare-grid">
        {(compact ? results.filter(item => item === current) : results).map(item => <article key={item.id}>
          <p className="author"><span>{item.name}</span>{item.status !== 'complete' && item.status !== 'streaming' && <small>{item.status === 'stopped' ? 'Stopped' : 'Couldn’t finish'}</small>}</p>
          {item.content ? <Answer text={item.content}/> : item.status === 'streaming' && <Working/>}
          <div className="turn-actions">
            {item.status === 'streaming' ? <button type="button" className="text-button" disabled={!item.generationId} onClick={() => void chat.stop(item.generationId)}><SquareIcon aria-hidden/>Stop {item.name}</button> : <>
              {!!item.content && <CopyAction text={item.content} onFail={() => chat.setStatus('Couldn’t copy. Select the text and copy it instead.')}/>}
              {item.status !== 'complete' && <button type="button" className="text-button" disabled={chat.busy} onClick={() => void chat.runCompare(chat.comparePrompt, [item.id], true)}><RotateCwIcon aria-hidden/>Retry</button>}
              <Button type="button" variant="outline" size="sm" disabled={chat.busy || item.status !== 'complete' || !item.content.trim()}
                onClick={() => void chat.acceptCompared(item).then(used => { if (used) onClose(); })}>Use this answer</Button>
            </>}
          </div>
        </article>)}
      </div>
    </div>
  </>;
}
