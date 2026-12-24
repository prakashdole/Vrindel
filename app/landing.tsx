'use client';

import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll } from 'motion/react';
import { ArrowUpIcon, MessageSquareIcon, RotateCcwIcon } from 'lucide-react';
import DecryptedText from '@/components/DecryptedText';
import { SearchableFaqAccordion } from '@/components/cilo/b-accordion-13';
import { CopyButton } from '@/components/examples/c-button-42';
import { MenuButton } from '@/components/examples/c-button-43';
import { SlidingLink } from '@/components/examples/c-button-53';
import { Badge } from '@/components/reui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BorderBeam } from '@/components/ui/border-beam';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { RollText } from '@/components/vrindel/roll-text';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Dots } from '@/components/vrindel/dots';
import { Headline, HeroTitle, Rise, Words } from '@/components/vrindel/headline';
import { cutHeroFrame } from '@/components/vrindel/hero-cut';
import { Starfield } from '@/components/vrindel/starfield';
import { AccountButtons } from './accounts';
import { Capabilities } from './capabilities';
import { InfoLink } from './info';
import { Plans } from './plans';
import { PromptBuilder } from './prompts';
import { animateLanding } from './motion';
import {
  branches, comparisonAnswers, comparisonQuestion, darkerAsk, darkerLines, defaultBranch,
  families, firstPrompt, firstReply, followUp, transcript, type Branch,
} from '@/lib/story';

function Brand() {
  return <a className="brand" href="#home" aria-label="VRINDEL home">
    <svg viewBox="0 0 44 34" aria-hidden="true">
      <path transform="translate(0 34) scale(1 -1)" fill="currentColor"
        d="M0 33 18 1h7L7 33zm11 0L27 5l16 28h-8l-8-14-8 14zm12 0 4-7 4 7z"/>
    </svg>
    VRINDEL
  </a>;
}

const sections = [
  ['#preview', 'Chat preview'], ['#models', 'Models'], ['#modes', 'Uncensored'],
  ['#prompts', 'Examples'], ['#plans', 'Pricing'], ['#faq', 'FAQ'],
];

function Navigation() {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState<string>();
  const { scrollYProgress } = useScroll();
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
  return <header className="nav" ref={header} onClick={event => {
    if ((event.target as Element).closest('a')) setExpanded(false);
  }}>
    <Brand/>
    <div className="tools">
      <AccountButtons/>
      <div className="menu">
        <MenuButton ref={toggle} open={expanded} onToggle={() => setExpanded(!expanded)}/>
      </div>
    </div>
    <nav id="sections" aria-label="Main" onPointerLeave={() => setHovered(undefined)}>
      {sections.map(([href, title]) => <a className="transition-colors" href={href} key={href} onPointerEnter={() => setHovered(href)}>
        {hovered === href && <motion.i className="nav-pill" layoutId="nav-pill" aria-hidden="true"
          transition={{ type: 'spring', stiffness: 480, damping: 38 }}/>}
        <span>{title}</span>
      </a>)}
    </nav>
    <motion.i className="nav-progress" aria-hidden="true" style={{ scaleX: scrollYProgress }}/>
  </header>;
}

function HeroStars() {
  const [active, setActive] = useState(false);
  const [cutReady, setCutReady] = useState(false);
  useEffect(() => {
    const intro = document.querySelector('.intro');
    if (!intro) return;
    const sync = () => setActive(intro.hasAttribute('data-hero-stars'));
    sync();
    const watch = new MutationObserver(sync);
    watch.observe(intro, { attributes: true, attributeFilter: ['data-hero-stars'] });
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const intro = document.querySelector('.intro');
    const artwork = document.querySelector('.artwork');
    const frame = document.querySelector<HTMLImageElement>('.artwork .end-frame');
    if (!intro || !artwork || !frame) return;
    let canvas: HTMLCanvasElement | null = null;
    let source = '';
    let cancelled = false;
    setCutReady(false);
    const paint = () => {
      const next = frame.currentSrc || frame.src;
      if (!next) return;
      if (next === source && canvas) {
        intro.toggleAttribute('data-hero-cut', active);
        setCutReady(active);
        return;
      }
      cutHeroFrame(next).then(cut => {
        if (cancelled) {
          cut.remove();
          return;
        }
        canvas?.remove();
        canvas = cut;
        artwork.appendChild(canvas);
        source = next;
        intro.toggleAttribute('data-hero-cut', active);
        setCutReady(active);
      }).catch(() => { /* Keep the flat frame if the cut cannot decode. */ });
    };
    const onLoad = () => paint();
    frame.addEventListener('load', onLoad);
    if (frame.complete) paint();
    if (!active) intro.removeAttribute('data-hero-cut');
    return () => {
      cancelled = true;
      frame.removeEventListener('load', onLoad);
      canvas?.remove();
      intro.removeAttribute('data-hero-cut');
    };
  }, [active]);
  return active && cutReady ? <Starfield className="hero-stars" background="transparent"/> : null;
}

function Entrance() {
  return <section id="intro" className="intro" aria-label="Introduction">
    <div id="home" tabIndex={-1}/>
    <Navigation/>
    <div className="stage">
      <HeroStars/>
      <a className="cue transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] inert:opacity-0" href="#home">
        <span>Scroll to begin</span><span>Swipe up</span>
        <svg width="24" height="16" viewBox="0 0 24 16" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="m4 4 8 7 8-7"/>
        </svg>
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
        <HeroTitle lines={['Why settle', 'for one AI?']}/>
        <p><Words text="From frontier to Uncensored, all in one chat." delay={0.65} stagger={0.045}/></p>
        <Rise className="switch-action" delay={1}>
          <SlidingLink href="#preview" label="See how it works"/>
          <Button nativeButton={false} render={<a href="#models"/>} variant="outline" size="lg">Explore models</Button>
        </Rise>
      </div>
    </div>
  </section>;
}

function Exchange({ prompt, speaker, reply, latest = false }: {
  prompt: string; speaker: string; reply: string; latest?: boolean;
}) {
  return <div className="exchange">
    <p className="message"><span className="sr-only">You: </span>{prompt}</p>
    <div className="answer">
      <div className="flex items-center justify-between gap-2">
        <strong>{speaker}</strong>
        {latest && <CopyButton label="Copy latest reply" value={reply}/>}
      </div>
      <p>{latest ? <Words text={reply} stagger={0.028}/> : reply}</p>
    </div>
  </div>;
}

function Preview({ branch, onBranch }: { branch: Branch; onBranch: (branch: Branch) => void }) {
  return <section id="preview" className="chapter preview" aria-labelledby="preview-title">
    <Headline id="preview-title" lines={['One conversation.', 'Different minds.']}/>
    <p className="preview-support">Start with one model. Pick up with another.</p>
    <div className="example">
      <Card className="conversation">
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquareIcon aria-hidden className="size-4"/>
            <h3 className="font-semibold">Shooting stars</h3>
            <Badge variant="outline">Scripted example</Badge>
            <div className="ml-auto"><CopyButton key={branch.id} label="Copy chat" value={transcript(branch)}/></div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-xs text-muted-foreground">These replies are illustrative and prewritten. They are not a live model run.</p>
          <Exchange prompt={firstPrompt} speaker="GPT" reply={firstReply}/>
          <FieldSet>
            <FieldLegend id="continuation-label" variant="label">Continue with</FieldLegend>
            <RadioGroup className="choices" aria-labelledby="continuation-label"
              value={branch.id} onValueChange={id => {
                const next = branches.find(item => item.id === id);
                if (next) onBranch(next);
              }}>
              {branches.map(item =>
                <FieldLabel key={item.id}>
                  <Field orientation="horizontal">
                    <RadioGroupItem value={item.id}/>
                    {item.label}
                  </Field>
                </FieldLabel>)}
            </RadioGroup>
          </FieldSet>
          <div className="follow-up" aria-live="polite" aria-atomic="true">
            <div key={branch.id}>
              <Exchange prompt={followUp} speaker={branch.label} reply={branch.reply} latest/>
            </div>
          </div>
        </CardContent>
        <BorderBeam size={140} duration={9} colorFrom="#6fa8ff" colorTo="transparent"/>
      </Card>
    </div>
  </section>;
}

function CompareModels() {
  return <Dialog>
    <DialogTrigger render={<Button type="button" variant="outline" size="sm"/>}>
      Compare models
    </DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>One question. Five approaches.</DialogTitle>
        <DialogDescription>These answers are scripted examples.</DialogDescription>
      </DialogHeader>
      <p className="text-sm text-muted-foreground">Switch to continue a chat. Compare to see different answers to the same question.</p>
      <p className="font-semibold">{comparisonQuestion}</p>
      <dl className="flex flex-col gap-4">
        {comparisonAnswers.map(item => <div key={item.label}>
          <dt className="font-semibold">{item.label}</dt>
          <dd className="mt-1 text-muted-foreground">{item.reply}</dd>
        </div>)}
      </dl>
    </DialogContent>
  </Dialog>;
}

function Catalog() {
  return <section id="models">
    <div className="chapter model-panel">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <Headline lines={['Who answers next?']}/>
        <CompareModels/>
      </div>
      <p className="catalog-note">Model families · Preview. These examples illustrate the intended experience. They do not provide live access.</p>
      <Accordion className="catalog" aria-label="Model examples">
        {families.map(family =>
          <AccordionItem value={family.name} key={family.name}>
            <AccordionTrigger>
              <span className="model-title">
                {family.name}<small>{family.maker}</small>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex items-start gap-3">
                <p className="grow text-muted-foreground">{family.prompt}</p>
                <CopyButton label={`Copy ${family.name} prompt`} value={family.prompt}/>
              </div>
              {family.name === 'Open models' && <p className="mt-3 text-sm text-muted-foreground">
                Example families include Qwen, DeepSeek, Llama and Mistral. A family name does not establish access, support, privacy or content policy.
              </p>}
            </AccordionContent>
          </AccordionItem>)}
      </Accordion>
    </div>
  </section>;
}

function Demo({ branch }: { branch: Branch }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const openIfLinked = () => { if (location.hash === '#demo') setOpen(true); };
    openIfLinked();
    window.addEventListener('hashchange', openIfLinked);
    return () => window.removeEventListener('hashchange', openIfLinked);
  }, []);
  const turns = [
    { name: 'GPT', ask: firstPrompt, reply: [firstReply] },
    { name: branch.label, ask: followUp, reply: [branch.reply] },
    { name: 'Less-filtered model', ask: darkerAsk, reply: darkerLines },
  ];
  return <section id="demo" className="band" aria-labelledby="demo-title">
    <div className="band-head">
      <div>
        <Headline id="demo-title" lines={['See where a conversation can go.']}/>
        <p>One story. Three models. A different ending.</p>
      </div>
      <div className="band-actions">
        <Badge variant="outline">Scripted example</Badge>
        {open ? <CopyButton label="Copy conversation" value={transcript(branch, true)}/> :
          <Button type="button" size="lg" onClick={() => setOpen(true)}>Read the full conversation</Button>}
      </div>
    </div>
    <article className={open ? 'relay demo-transcript' : 'relay'} aria-label={open ? 'Full scripted conversation' : 'Conversation outline'}>
      {turns.map((turn, i) => <section className="relay-turn" key={i} data-last={i === 2 ? '' : undefined}>
        <h3>{turn.name}</h3>
        <p className="message"><span className="sr-only">You: </span>{turn.ask}</p>
        {open && <div className="relay-reply">
          {turn.reply.map((line, n) => <p key={line}><Words text={line} delay={i * 0.45 + n * 0.3} stagger={0.03}/></p>)}
        </div>}
      </section>)}
    </article>
  </section>;
}

function Story({ words, branch, onBranch }: { words: number; branch: Branch; onBranch: (branch: Branch) => void }) {
  return <section className="story" id="overview">
    <div className="mount" aria-hidden="true"><div className="figure">
      <img className="still" src="/motion/robot-1120/124.webp" alt="" loading="lazy" width="1120" height="1644"/>
      <canvas width="1" height="1" id="robot" aria-hidden="true"/>
      <img className="optic" src="/motion/robot-1120/1.webp" alt="" loading="lazy"/>
      <img className="sketch" src="/motion/sketch.webp" alt="" width="1058" height="1486" fetchPriority="low"/>
    </div></div>
    <div className="chapters">
      <section className="chapter process">
        <div className="process-copy" data-revealed={words >= 6 ? '' : undefined}>
          <h2>
            <span className="sr-only">From planning to perfection.</span>
            <RollText from="From planning" to="to perfection."/>
          </h2>
          <p className="process-tagline">Perfect it with another.</p>
        </div>
      </section>
      <Preview branch={branch} onBranch={onBranch}/>
      <Catalog/>
      <section className="chapter" id="modes">
        <p className="mode-status"><DecryptedText text="Continuing with a less-filtered model" animateOn="view" sequential speed={22}/></p>
        <Headline lines={['Fewer filters.', 'Your choice.']}/>
        <p className="text-sm text-muted-foreground">Shooting stars · Scripted example</p>
        <div className="exchange mt-6">
          <p className="message">{darkerAsk}</p>
          <div className="answer">
            <strong>Less-filtered model</strong>
            {darkerLines.map(line => <p key={line}>{line}</p>)}
          </div>
        </div>
        <p>Choose a model with fewer built-in content restrictions.</p>
        <p className="notice">Responses may be explicit, offensive or inaccurate. Vrindel’s usage rules still apply.</p>
        <div className="mt-8"><SlidingLink href="#demo" label="Read the full conversation"/></div>
      </section>
    </div>
  </section>;
}

function Footer() {
  return <footer>
    <div className="footer-grid">
      <div>
        <Brand/>
        <p>One conversation across AI models.</p>
        <div className="links">
          <a className="replay" href="#intro"><RotateCcwIcon aria-hidden className="size-4"/>Replay intro</a>
          <a href="#home">Back to top <ArrowUpIcon aria-hidden className="size-4"/></a>
        </div>
      </div>
      <div className="links">
        <h3>Product</h3>
        <a href="#preview">Chat preview</a>
        <a href="#models">Models</a>
        <a href="#modes">Uncensored</a>
        <a href="#plans">Pricing</a>
      </div>
      <div className="links">
        <h3>Explore</h3>
        <a href="#overview">How it works</a>
        <a href="#demo">Full conversation</a>
        <a href="#prompts">Examples</a>
        <a href="#faq">FAQ</a>
      </div>
      <div className="links">
        <h3>Information</h3>
        <InfoLink topic="About Vrindel">About Vrindel</InfoLink>
        <InfoLink topic="Privacy & data">Privacy &amp; data</InfoLink>
        <InfoLink topic="Terms of use">Terms of use</InfoLink>
        <InfoLink topic="Accessibility">Accessibility</InfoLink>
      </div>
      <small>© {new Date().getFullYear()} Vrindel</small>
    </div>
  </footer>;
}

function Closing() {
  const [draft, setDraft] = useState('');
  return <section className="closing" aria-labelledby="closing-title">
    <div className="closing-mark" aria-hidden="true"><Dots scene="mark"/></div>
    <Headline id="closing-title" lines={['So, what would you like to ask?']}/>
    <p>One question is all it takes.</p>
    <Rise delay={0.2}>
      <form className="ask" onSubmit={event => {
        event.preventDefault();
        // The draft waits in this tab for review. Nothing is sent from here.
        try { if (draft.trim()) sessionStorage.setItem('vrindel:chat-draft', draft.trim()); } catch { /* Storage can be blocked. */ }
        location.assign('/chat');
      }}>
        <input value={draft} maxLength={1000} onChange={event => setDraft(event.target.value)} aria-label="Your question" placeholder="What’s on your mind?"/>
        <Button type="submit" size="lg">Start chatting</Button>
      </form>
    </Rise>
  </section>;
}

export default function Landing() {
  const root = useRef<HTMLElement>(null);
  const [words, setWords] = useState(6);
  const [branch, setBranch] = useState<Branch>(defaultBranch);
  useEffect(() => animateLanding(root.current!, setWords), []);
  return <MotionConfig reducedMotion="user"><main className="motion" data-cilo-look="home" ref={root}>
    <Entrance/>
    <Story words={words} branch={branch} onBranch={setBranch}/>
    <div className="lower">
      <Demo branch={branch}/>
      <PromptBuilder/>
      <Capabilities/>
      <Plans/>
      <section id="faq" className="split" aria-labelledby="faq-title">
        <Headline id="faq-title" lines={['A few things you might be wondering.']}/>
        <SearchableFaqAccordion/>
      </section>
      <Closing/>
    </div>
    <Footer/>
  </main></MotionConfig>;
}
