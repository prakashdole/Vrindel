'use client';

import { useEffect, useRef, useState } from 'react';
import { animateLanding } from './motion';

function Brand() {
  return <a className="brand" href="#home" aria-label="ABCDE home">
    <svg viewBox="0 0 44 34" aria-hidden="true">
      <path fill="currentColor" d="M0 33 18 1h7L7 33zm11 0L27 5l16 28h-8l-8-14-8 14z"/>
      <path fill="currentColor" d="m23 33 4-7 4 7z"/>
    </svg>
    ABCDE
  </a>;
}

function Arrow({ direction = 'right' }: { direction?: 'up' | 'down' | 'right' }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={direction}>
    <path d="M4 12h16m-7-7 7 7-7 7"/>
  </svg>;
}

function Sound() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  return <button className="sound" aria-pressed={playing} aria-label="Sound"
    title={failed ? 'Retry sound' : playing ? 'Mute sound' : 'Play sound'} onClick={async () => {
      const track = audio.current!;
      if (track.paused) {
        track.volume = .32;
        try { await track.play(); }
        catch { setFailed(true); }
      } else track.pause();
    }}>
    <svg width="23" height="22" viewBox="0 0 23 22" aria-hidden="true">
      {[6,12,20,10,16,6].map((h,i) => <path key={i} stroke="currentColor" strokeWidth="1.6"
        d={'M' + (1 + 4*i) + ' ' + (11 - h/2) + 'v' + h} style={{animationDelay: -i*.37 + 's'}}/>)}
    </svg>
    <span>{playing ? 'Sound on' : 'Sound off'}</span>
    {failed && <small role="status">Audio unavailable. Tap to retry.</small>}
    <audio ref={audio} src="/motion/ambient.m4a" preload="none" loop
      onPlay={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)}/>
  </button>;
}

const links = [
  ['#preview', 'Chat preview'], ['#models', 'Models'], ['#modes', 'Uncensored'], ['#plans', 'Pricing'],
];

function Navigation() {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!expanded) return;
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setExpanded(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setExpanded(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [expanded]);
  return <header className="nav glass" ref={header} onClick={event => {
    if ((event.target as Element).closest('a')) setExpanded(false);
  }}>
    <Brand/>
    <div className="tools">
      <Sound/>
      <button className="menu" ref={toggle} onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded} aria-controls="sections" aria-label={expanded ? 'Close menu' : 'Open menu'}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d={expanded ? 'M5 5l14 14M5 19 19 5' : 'M2 8h20M2 16h20'}/>
        </svg>
      </button>
    </div>
    <nav id="sections" aria-label="Main">
      {links.map(([href, title]) => <a href={href} key={href}>{title}</a>)}
    </nav>
  </header>;
}

function Entrance() {
  return <section id="intro" className="intro" aria-label="Introduction">
    <div id="home" tabIndex={-1}/>
    <Navigation/>
    <div className="stage">
      <a className="cue" href="#home">
        <span>Scroll to begin</span><span>Swipe up</span>
        <svg width="24" height="16" viewBox="0 0 24 16" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="m4 4 8 7 8-7"/>
        </svg>
      </a>
      <a className="skip glass" href="#home">Skip intro
        <svg width="17" height="16" aria-hidden="true" viewBox="0 0 18 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="m3 3 5 5-5 5m6-10 5 5-5 5"/></svg>
      </a>
      <span className="filament" aria-hidden="true"/>
      <div className="artwork" aria-hidden="true">
        <img className="poster" alt="" src="/motion/ribbons60/assembly-1920/1.webp" fetchPriority="high"
          srcSet="/motion/ribbons60/assembly-1280/1.webp 1280w, /motion/ribbons60/assembly-1920/1.webp 1920w, /motion/ribbons60/assembly-3840/1.webp 3840w"
          sizes="(orientation: portrait) 100svh, 100vw"/>
        <canvas id="ribbon" width="1" height="1" aria-hidden="true"/>
        <img className="end-frame" src="/motion/ribbons60/reveal-1920/266.webp" alt="" decoding="async"
          srcSet="/motion/ribbons60/reveal-1280/266.webp 1280w, /motion/ribbons60/reveal-1920/266.webp 1920w, /motion/ribbons60/reveal-3840/266.webp 3840w"
          sizes="(orientation: portrait) 100svh, 100vw"/>
      </div>
      <div className="welcome">
        <h1>Switch models.<br/>Keep the thread.</h1>
        <p>Move between AI models in one chat without repeating yourself.</p>
        <div className="switch-action">
          <Threads/>
          <a className="action glass" href="#preview">Preview a chat <Arrow direction="down"/></a>
        </div>
      </div>
    </div>
  </section>;
}

const astra = {
  name: 'Astra 6', task: 'Planning',
  prompt: 'We’re opening 50 beta spots on Friday. How should we announce it?',
  reply: 'Email the waitlist on Thursday. Open all 50 spots on Friday morning.',
  example: 'Map out the first week of the beta, from invitations to our first feedback call.',
  symbol: <path d="m16 2 3.4 10.6L30 16l-10.6 3.4L16 30l-3.4-10.6L2 16l10.6-3.4Z M16 9v14M9 16h14"/>,
};

const continuations = [
  {
    name: 'Fable 5.1', task: 'Writing',
    prompt: 'Turn that into a subject line.',
    reply: 'You’re on the list. Get one of 50 beta spots this Friday.',
    example: 'Rewrite our invitation as a personal note from the founder. Keep it under 60 words.',
    symbol: <path d="M5 26V6l11 5 11-5v20l-11-5-11 5ZM16 11v10M5 12l11 5 11-5"/>,
  },
  {
    name: 'Argan', task: 'Analysis',
    prompt: 'What if 20% of the waitlist signs up?',
    reply: 'You’d need 250 people on the waitlist to fill all 50 spots at that rate.',
    example: 'Group the beta feedback by theme and rank the most frequent requests.',
    symbol: <><circle cx="11" cy="18" r="8"/><circle cx="21" cy="18" r="8"/><circle cx="16" cy="10" r="8"/></>,
  },
  {
    name: 'GPT Soul 6.1', task: 'Coding',
    prompt: 'Write a JS helper to count the spots left.',
    reply: 'const spotsLeft = signups => Math.max(0, 50 - signups);',
    example: 'Write a test for two people trying to claim the last beta spot at the same time.',
    symbol: <path d="m10 8-8 8 8 8m12-16 8 8-8 8M19 4l-6 24"/>,
  },
  {
    name: 'Opus', task: 'Review',
    prompt: 'What’s missing from that plan?',
    reply: 'Give Friday’s opening time and time zone. Tell people what happens once all 50 spots are taken.',
    example: 'Review the launch checklist for risks. What could stop a tester from signing in?',
    symbol: <>{[0,60,120].map(angle => <ellipse key={angle} cx="16" cy="16" rx="6.4" ry="14" transform={'rotate('+angle+' 16 16)'}/>)}</>,
  },
];

function ModelIcon({ model }: { model: typeof astra }) {
  return <svg className="symbol" width="28" height="28" viewBox="0 0 32 32" stroke="currentColor"
    fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{model.symbol}</svg>;
}

function Threads() {
  return <svg className="strands" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({length: 15}, (_, i) =>
      <path key={i} d={`M0 100 C180 100 270 ${22*i-54} 500 100 S820 100 1000 100`}/>)}
  </svg>;
}

function Exchange({ model }: { model: typeof astra }) {
  return <div className="exchange">
    <p className="message">{model.prompt}</p>
    <div className="answer">
      <ModelIcon model={model}/>
      <strong>{model.name}</strong>
      <p>{model.task === 'Coding' ? <code>{model.reply}</code> : model.reply}</p>
    </div>
  </div>;
}

function Preview() {
  const [choice, setChoice] = useState(continuations[0]);
  return <section id="preview" className="chapter preview" aria-labelledby="preview-title">
    <h2 id="preview-title">One chat. Five models.</h2>
    <div className="example">
      <div className="beam" aria-hidden="true"><Threads/></div>
      <div className="conversation glass">
        <h3>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8l-6 3v-4a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3Z"/>
          </svg>
          Example chat
        </h3>
        <Exchange model={astra}/>
        <fieldset>
          <legend>Continue with</legend>
          <div className="choices">
            {continuations.map(model =>
              <label key={model.name}>
                <input type="radio" name="continuation" value={model.name}
                  checked={model === choice} onChange={() => setChoice(model)}/>
                {model.name}
              </label>)}
          </div>
        </fieldset>
        <div className="follow-up" aria-live="polite" aria-atomic="true">
          <Exchange key={choice.name} model={choice}/>
        </div>
      </div>
    </div>
  </section>;
}

function Catalog() {
  return <section id="models">
    <div className="chapter model-panel">
      <h2>Pick a model.</h2>
      <div className="catalog">
        {[astra, ...continuations].map(model => <details key={model.name} name="catalog">
          <summary><ModelIcon model={model}/><span>{model.name}</span><small>{model.task}</small><Arrow/></summary>
          <p>“{model.example}”</p>
        </details>)}
      </div>
    </div>
  </section>;
}

function Story() {
  return <section className="story" id="overview">
    <div className="mount" aria-hidden="true"><div className="figure">
      <img className="still" src="/motion/robot-1120/124.webp" alt="" loading="lazy" width="1120" height="1644"/>
      <canvas width="1" height="1" id="robot" aria-hidden="true"/>
      <img className="optic" src="/motion/robot-1120/1.webp" alt="" loading="lazy"/>
      <img className="sketch" src="/motion/sketch.webp" alt="" width="1058" height="1486" fetchPriority="low"/>
    </div></div>
    <div className="chapters">
      <section className="chapter process">
        <div className="process-copy">
          <h2><span className="draft">Plan with Astra.</span>{' '}
            <span className="baseline"><span>Write with Fable.</span></span>
          </h2>
        </div>
      </section>
      <Preview/>
      <Catalog/>
      <section className="chapter" id="modes">
        <h2>Uncensored chat.</h2>
        <p>A dedicated AI model with fewer content filters. Available on both Core and Pro.</p>
        <p className="notice">Responses may be explicit or inaccurate. You’re responsible for your prompts and how you use the answers.</p>
        <a className="action" href="#plans">Compare plans <Arrow direction="down"/></a>
      </section>
    </div>
  </section>;
}

const tiers = [
  { name: 'Core', price: 10, frame: 85 },
  { name: 'Pro', price: 30, frame: 162 },
];
const features = [
  ['Astra, Fable, Argan', 'Set allowance', 'Unlimited'],
  ['GPT Soul, Opus', 'Unlimited', 'Unlimited'],
  ['Uncensored chat', 'Set allowance', 'Unlimited'],
  ['API access', 'Not included', 'Included'],
];

function TierHeading({ tier }: { tier: typeof tiers[number] }) {
  return <div className="tier-head">
    <img loading="lazy" src={`/motion/ribbons60/assembly-1280/${tier.frame}.webp`} alt=""/>
    <h3>{tier.name}</h3>
    <strong>${tier.price}</strong>
  </div>;
}

function Plans() {
  return <div className="lower">
    <section id="plans" aria-labelledby="plans-title">
      <h2 id="plans-title">Compare plans</h2>
      <p>Two paid plans. No free trial.</p>
      <div className="tiers">
        {tiers.map((tier, index) =>
          <article key={tier.name} className="glass">
            <TierHeading tier={tier}/>
            <dl>
              {features.map(row => <div key={row[0]}><dt>{row[0]}</dt><dd>{row[index+1]}</dd></div>)}
            </dl>
          </article>
        )}
      </div>
      <table className="comparison glass" aria-labelledby="plans-title">
        <thead><tr>
          <th scope="col">Access</th>
          {tiers.map(tier => <th key={tier.name} scope="col"><TierHeading tier={tier}/></th>)}
        </tr></thead>
        <tbody>{features.map(([name, core, pro]) => <tr key={name}>
          <th scope="row">{name}</th><td>{core}</td><td>{pro}</td>
        </tr>)}</tbody>
      </table>
      <p className="limits">Both plans have request, concurrency and token speed limits. Astra and Fable may respond more slowly.</p>
    </section>
    <footer>
      <div className="links">
        {links.map(([href, title]) => <a href={href} key={href}>{title}</a>)}
        <a className="replay" href="#intro">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M3 10a9 9 0 1 1 2 8M3 3v7h7"/>
          </svg>Replay intro
        </a>
        <a href="#home">Back to top <Arrow direction="up"/></a>
      </div>
      <svg className="wordmark" viewBox="0 0 1000 172" aria-hidden="true">
        <defs><linearGradient id="silver" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#f7faff"/><stop offset=".55" stopColor="#b6bfce"/><stop offset="1" stopColor="#535b68"/>
        </linearGradient></defs>
        <text x="0" y="158" textLength="1000" lengthAdjust="spacingAndGlyphs">ABCDE</text>
      </svg>
      <Threads/>
      <small>© {new Date().getFullYear()} ABCDE</small>
    </footer>
  </div>;
}

export default function Home() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => animateLanding(root.current!), []);
  return <main className="motion" ref={root}><Entrance/><Story/><Plans/></main>;
}
