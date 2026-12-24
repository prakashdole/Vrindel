'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeftIcon, ChevronRightIcon, FileTextIcon, MessageSquareIcon, MicIcon, PencilIcon, SquareIcon, TableIcon } from 'lucide-react';
import Counter from '@/components/Counter';
import { GlowingEffect } from '@/components/ui/glowing-effect';
import { VoiceWords } from '@/components/ui/cilo/voice-words/voice-words';
import { Headline, Rise } from '@/components/vrindel/headline';

const rupees = (value: number) => '₹' + value.toLocaleString('en-IN');

// Each cell is a small working model of something the signed-in chat does. Nothing here is sent anywhere.
function Cell({ title, body, className, children }: { title: string; body: string; className: string; children: React.ReactNode }) {
  return <article className={'cell ' + className}>
    <GlowingEffect disabled={false} variant="white" spread={36} proximity={80} inactiveZone={0.1} borderWidth={1} movementDuration={1.1} className="cell-glow"/>
    <div className="cell-stage">{children}</div>
    <h3>{title}</h3>
    <p>{body}</p>
  </article>;
}

const sources = [
  { id: 'chat', label: 'Earlier messages', detail: '4 turns', weight: 22, icon: MessageSquareIcon },
  { id: 'quotes', label: 'venue-quotes.csv', detail: 'Table', weight: 46, icon: TableIcon },
  { id: 'notes', label: 'guest-notes.md', detail: 'Notes', weight: 20, icon: FileTextIcon },
] as const;

function Sharing() {
  const [shared, setShared] = useState<string[]>(sources.map(source => source.id));
  return <div className="share">
    <div className="share-head">
      <span>Next model receives</span>
      <span aria-live="polite">{shared.length} of {sources.length} sources</span>
    </div>
    <div className="share-meter" aria-hidden="true">
      {sources.map(source => <motion.i key={source.id} initial={false}
        animate={{ flexGrow: shared.includes(source.id) ? source.weight : 0, opacity: shared.includes(source.id) ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}/>)}
      <motion.i className="share-free" initial={false} animate={{
        flexGrow: 100 - sources.filter(source => shared.includes(source.id)).reduce((sum, source) => sum + source.weight, 0),
      }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}/>
    </div>
    <ul>
      {sources.map(({ id, label, detail, icon: Icon }) => {
        const on = shared.includes(id);
        return <li key={id}>
          <button type="button" role="switch" aria-checked={on} onClick={() =>
            setShared(list => on ? list.filter(item => item !== id) : [...list, id])}>
            <Icon aria-hidden/><span>{label}</span><small>{detail}</small><b aria-hidden="true"/>
          </button>
        </li>;
      })}
    </ul>
  </div>;
}

function Quotes() {
  const [guests, setGuests] = useState(30);
  const terrace = 18000;
  const cafe = 4000 + guests * 500;
  const gap = Math.abs(terrace - cafe);
  const scale = 4000 + 50 * 500;
  return <div className="quotes">
    {[['Terrace', terrace], ['Café', cafe]].map(([name, cost]) => {
      const best = gap > 0 && cost === Math.min(terrace, cafe);
      return <div key={name} className="quote" data-best={best ? '' : undefined}>
        <span>{name}</span>
        <Counter value={Number(cost)} prefix="₹" locale="en-IN" fontSize="inherit" intro={false} duration={0.5}/>
        <div className="quote-bar"><motion.i initial={false} animate={{ scaleX: Number(cost) / scale }}
          transition={{ type: 'spring', stiffness: 220, damping: 28 }}/></div>
      </div>;
    })}
    <label className="guests">
      <span>Guests <b>{guests}</b></span>
      <input type="range" min={10} max={50} value={guests} aria-label="Guests" style={{ '--at': (guests - 10) / 40 } as React.CSSProperties}
        onChange={event => setGuests(Number(event.target.value))}/>
    </label>
    <p aria-live="polite">{gap ? `The ${cafe < terrace ? 'café' : 'terrace'} saves ${rupees(gap)}.` : 'Both cost the same at 28 guests.'}</p>
  </div>;
}

const versions = [
  { ask: 'Write a thank-you note to my landlord.', reply: 'Thank you for sorting out the heating so quickly. It made a cold week much easier.' },
  { ask: 'Write a thank-you note to my landlord. Keep it funny.', reply: 'Thank you for fixing the heating. The cat has moved off the kettle.' },
];

function Versions() {
  const [index, setIndex] = useState(1);
  const version = versions[index];
  return <div className="versions">
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div key={index} initial={{ opacity: 0, x: index ? 24 : -24, filter: 'blur(4px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(4px)' }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
        <p className="message">{version.ask}</p>
        <p className="versions-reply">{version.reply}</p>
      </motion.div>
    </AnimatePresence>
    <div className="versions-nav">
      <PencilIcon aria-hidden/>
      <button type="button" aria-label="Previous version" disabled={index === 0} onClick={() => setIndex(0)}><ChevronLeftIcon aria-hidden/></button>
      <span aria-live="polite">{index + 1} / 2</span>
      <button type="button" aria-label="Next version" disabled={index === 1} onClick={() => setIndex(1)}><ChevronRightIcon aria-hidden/></button>
    </div>
  </div>;
}

const spoken = 'Ask the café if they can hold the date until Friday';
const spokenWords = spoken.split(' ').length;

function Dictation() {
  const [said, setSaid] = useState(spokenWords);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearInterval(timer.current), []);
  function toggle() {
    window.clearInterval(timer.current);
    if (playing) return setPlaying(false);
    setPlaying(true);
    setSaid(0);
    let count = 0;
    timer.current = window.setInterval(() => {
      count += 1;
      setSaid(count);
      if (count >= spokenWords) {
        window.clearInterval(timer.current);
        setPlaying(false);
      }
    }, 260);
  }
  return <div className="dictation" data-playing={playing ? '' : undefined}>
    <p><VoiceWords text={spoken} said={said} wordMs={220}/></p>
    <div className="wave" aria-hidden="true">
      {Array.from({ length: 44 }, (_, i) => <i key={i} style={{ '--i': i, '--h': (0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))).toFixed(2) } as React.CSSProperties}/>)}
    </div>
    <div className="dictation-bar">
      <button type="button" onClick={toggle} aria-label={playing ? 'Stop the example' : 'Play the example'}>
        {playing ? <SquareIcon aria-hidden/> : <MicIcon aria-hidden/>}
      </button>
      <span>{playing ? 'Listening' : said < spokenWords ? 'Stopped' : 'Transcript ready'}</span>
    </div>
  </div>;
}

export function Capabilities() {
  return <section id="capabilities" aria-labelledby="capabilities-title">
    <Headline id="capabilities-title" lines={['Switch models', 'without starting over.']}/>
    <Rise className="cells" delay={0.1}>
      <Cell className="cell-wide" title="What you share is up to you."
        body="Before you send, choose which messages and files the next model receives."><Sharing/></Cell>
      <Cell className="cell-slim" title="Bring your files into the conversation."
        body="Compare quotes and ask about the details that change the total."><Quotes/></Cell>
      <Cell className="cell-slim" title="Change your mind. Keep both."
        body="Edit a message and the original stays one click away."><Versions/></Cell>
      <Cell className="cell-wide" title="Say it, then fix it."
        body="Dictate a message, read it back and edit before it goes anywhere."><Dictation/></Cell>
    </Rise>
    <p className="cells-note">Interactive examples with sample data.</p>
  </section>;
}
