'use client';
import './landing.css';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { animateLanding } from './motion';
import { Arrow, Emblem, Strands } from './ui';
import { families, question, Selector } from './families';
import { Cinema, Ticket } from './cinema';

function Entrance({ start, choose }: { start: number, choose: (n: number) => void }) {
  return <section id="intro" className="intro" aria-label="Introduction">
    <div id="home" tabIndex={-1}/>
    <div className="stage">
      <div className="artwork" aria-hidden="true">
        <img className="poster" alt="" src="/motion/ribbons60/assembly-1920/1.webp" fetchPriority="high"
          srcSet="/motion/ribbons60/assembly-1280/1.webp 1280w, /motion/ribbons60/assembly-1920/1.webp 1920w, /motion/ribbons60/assembly-3840/1.webp 3840w"
          sizes="(orientation: portrait) 100svh, 100vw"/>
        <canvas id="ribbon" width="1" height="1"/>
        <img className="end-frame" src="/motion/ribbons60/reveal-1920/266.webp" alt="" decoding="async"
          srcSet="/motion/ribbons60/reveal-1280/266.webp 1280w, /motion/ribbons60/reveal-1920/266.webp 1920w, /motion/ribbons60/reveal-3840/266.webp 3840w"
          sizes="(orientation: portrait) 100svh, 100vw"/>
      </div>
      <div className="opening">
        <span>Every idea starts somewhere.</span>
        <div className="filament" aria-hidden="true"/>
        <a className="cue" href="#home" title="Play intro">
          <span>Scroll or click to unfold</span><span>Swipe up or tap to unfold</span><Arrow direction="down"/>
        </a>
      </div>
      <a className="skip" href="#home">Skip intro <Arrow/></a>
      <div className="welcome">
        <h1>Switch models.<br/>Keep the thread.</h1>
        <p>Bring the world’s leading AI models into one conversation.</p>
        <div className="composer glass">
          <Strands/>
          <div className="prompt">{question}</div>
          <div className="composer-row">
            <Selector name="begin" value={start} label="Start the example with" onChange={choose}/>
            <a className="send" href="#preview" aria-label="Run example conversation"><span>Run example</span><Arrow direction="up"/></a>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function Preview({ start }: { start: number }) {
  return <section id="preview" className="chapter preview" aria-labelledby="preview-title">
    <Conversation key={start} start={start}/>
    <div className="admission"><Ticket/></div>
  </section>;
}

function Conversation({ start }: { start: number }) {
  const [writer, setWriter] = useState((start + 1) % families.length);
  return <div className="conversation glass">
    <div className="chat-head"><h2 id="preview-title">The cinema idea</h2><span>Scripted demo</span></div>
    <p className="message">{question}</p>
    <div className="reply">
      <strong><Emblem index={start}/>{families[start].name}</strong>
      <p>{families[start].plan}</p>
    </div>
    <p className="message">Give it a name and write the invitation.</p>
    <div className="continue">
      <span>Continue with</span>
      <Selector name="continue" label="Write the invitation with" value={writer} onChange={setWriter}/>
    </div>
    <div className="invitation" aria-live="polite" aria-atomic="true">
      <div key={writer}>
        <strong>The Rain Room</strong>
        <p>{families[writer].invitation}</p>
      </div>
    </div>
  </div>;
}

function Catalog({ index, change }: { index: number, change: (n: number) => void }) {
  const family = families[index];
  return <section id="models" aria-label="Explore AI model families">
    <div className="chapter model-panel">
      <div className="family" aria-live="polite" aria-atomic="true">
        <div key={index}>
          <Emblem index={index}/>
          <h2>{family.heading}</h2>
          <p>{family.description}</p>
          <div className="sample">
            <span>{family.task}</span>
            {index === 2 ? <code>{family.example}</code> : <q>{family.example}</q>}
          </div>
        </div>
      </div>
      <Selector name="explore" label="Explore a model family" value={index} onChange={change}/>
    </div>
  </section>;
}

function Story({ start, family, change }: { start: number, family: number, change: (n: number) => void }) {
  return <section className="story" id="overview" data-family={family} aria-label="One conversation">
    <div className="mount" aria-hidden="true">
      <div className="figure">
        <img className="still" src="/motion/robot-1120/124.webp" alt="" loading="lazy" width="1120" height="1644"/>
        <canvas width="1" height="1" id="robot"/>
        <img className="optic" src="/motion/robot-1120/1.webp" alt="" loading="lazy"/>
        <img className="sketch" src="/motion/sketch.webp" alt="" width="1058" height="1486" fetchPriority="low"/>
        <span className="pulse"/>
      </div>
    </div>
    <div className="chapters">
      <section className="chapter process">
        <div className="process-copy">
          <h2><span className="draft">One idea.</span><span className="baseline"><span>Many minds.</span></span></h2>
          <p>{question}</p>
        </div>
      </section>
      <Preview start={start}/>
      <Catalog index={family} change={change}/>
      <section className="chapter" id="modes">
        <div className="smoke glass">
          <h2>Uncensored.</h2>
          <p>A dedicated model with fewer content filters, on both plans.</p>
          <p className="notice">Replies may be explicit or inaccurate. You’re responsible for your prompts and how you use the results. <a href="/acceptable-use">Usage rules</a> apply.</p>
          <a className="text-link" href="#plans">See plans <Arrow direction="down"/></a>
        </div>
      </section>
    </div>
  </section>;
}

const tiers = [
  { name: 'Core', price: 10, frame: 89 },
  { name: 'Pro', price: 30, frame: 175 },
];
const features = [
  ['Frontier', 'Set allowance', 'Unlimited'],
  ['Fast', 'Unlimited', 'Unlimited'],
  ['Open weights', 'Included', 'Included'],
  ['Uncensored', 'Set allowance', 'Unlimited'],
  ['API access', 'Not included', 'Included'],
];

function Plans() {
  return <section id="plans" className="wrap" aria-labelledby="plans-title">
    <h2 id="plans-title">Choose your plan.</h2>
    <div className="tiers">
      <Strands/>
      {tiers.map((tier, index) =>
        <article key={tier.name} className="glass">
          <div className="sculpture" style={{'--art': "url(/motion/ribbons60/assembly-1280/" + tier.frame + ".webp)"} as CSSProperties} aria-hidden="true"/>
          <div className="tier-head"><h3>{tier.name}</h3><strong>${tier.price}</strong></div>
          <dl>
            {features.map(row => <div key={row[0]}><dt>{row[0]}</dt><dd>{row[index+1]}</dd></div>)}
          </dl>
        </article>
      )}
    </div>
    <p className="limits">Proposed pricing. Usage is subject to request, concurrency and speed limits.<br/>Billing periods and allowances are pending. <a href="/billing">Billing details</a></p>
  </section>;
}

export default function Home() {
  const root = useRef<HTMLElement>(null);
  const [start, setStart] = useState(0);
  const [family, setFamily] = useState(0);
  useEffect(() => animateLanding(root.current!, setFamily), []);
  return <main className="motion" id="main" ref={root}>
    <Entrance start={start} choose={setStart}/>
    <svg className="wire" aria-hidden="true">
      <path pathLength="1"/>
      <circle r="3"/>
    </svg>
    <Story start={start} family={family} change={setFamily}/>
    <Plans/>
    <Cinema/>
  </main>;
}
