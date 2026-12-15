'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpIcon, MessageSquareIcon, RotateCcwIcon } from 'lucide-react';
import { SearchableFaqAccordion } from '@/components/cilo/b-accordion-13';
import { CopyButton } from '@/components/examples/c-button-42';
import { MenuButton } from '@/components/examples/c-button-43';
import { SlidingLink } from '@/components/examples/c-button-53';
import { Badge } from '@/components/reui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { VoiceWords } from '@/components/ui/cilo/voice-words/voice-words';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AccountButtons } from './accounts';
import { InfoLink } from './info';
import { PromptBuilder } from './prompts';
import { animateLanding } from './motion';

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
  ['#prompts', 'Prompts'], ['#plans', 'Pricing'], ['#faq', 'FAQ'],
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
    <nav id="sections" aria-label="Main">
      {sections.map(([href, title]) => <a className="transition-colors" href={href} key={href}>{title}</a>)}
    </nav>
  </header>;
}

function Entrance() {
  return <section id="intro" className="intro" aria-label="Introduction">
    <div id="home" tabIndex={-1}/>
    <Navigation/>
    <div className="stage">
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
      <div className="welcome motion-safe:animate-in motion-safe:fade-in duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
        <h1>Switch models.<br/>Keep the thread.</h1>
        <p>Plan, write, and code with five AI models in the same chat.</p>
        <div className="switch-action">
          <Threads/>
          <SlidingLink href="#preview" label="Try the demo"/>
          <Button nativeButton={false} render={<a href="#plans"/>} variant="outline" size="lg">Compare plans</Button>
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
    approach: 'Lead with “You’re first in line.” Give the opening time and one link to claim a spot.',
    prompt: 'Turn that into a subject line.',
    reply: 'You’re on the list. Get one of 50 beta spots this Friday.',
    example: 'Rewrite our invitation as a personal note from the founder. Keep it under 60 words.',
    symbol: <path d="M5 26V6l11 5 11-5v20l-11-5-11 5ZM16 11v10M5 12l11 5 11-5"/>,
  },
  {
    name: 'Argan', task: 'Analysis',
    approach: 'If one in five people signs up, invite 250. Track claims by hour before sending a reminder.',
    prompt: 'What if 20% of the waitlist signs up?',
    reply: 'You’d need 250 people on the waitlist to fill all 50 spots at that rate.',
    example: 'Group the beta feedback by theme and rank the most frequent requests.',
    symbol: <><circle cx="11" cy="18" r="8"/><circle cx="21" cy="18" r="8"/><circle cx="16" cy="10" r="8"/></>,
  },
  {
    name: 'GPT Soul 6.1', task: 'Coding',
    approach: 'Link to a signup form that counts confirmed places. Switch it to a waitlist after the 50th signup.',
    prompt: 'Write a JS helper to count the spots left.',
    reply: 'const spotsLeft = signups => Math.max(0, 50 - signups);',
    example: 'Write a test for two people trying to claim the last beta spot at the same time.',
    symbol: <path d="m10 8-8 8 8 8m12-16 8 8-8 8M19 4l-6 24"/>,
  },
  {
    name: 'Opus', task: 'Review',
    approach: 'Check the time zone, eligibility and what happens when spots run out. Include all three in the invitation.',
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

function Exchange({ model, latest = false }: { model: typeof astra; latest?: boolean }) {
  return <div className="exchange">
    <p className="message">{model.prompt}</p>
    <div className="answer">
      <ModelIcon model={model}/>
      <div className="flex items-center justify-between gap-2">
        <strong>{model.name}</strong>
        {latest && <CopyButton label="Copy latest reply" value={model.reply}/>}
      </div>
      <p>{model.task === 'Coding' ? <code>{model.reply}</code> : model.reply}</p>
    </div>
  </div>;
}

function Preview() {
  const [choice, setChoice] = useState(continuations[0]);
  const transcript = [astra, choice].map(m => `You: ${m.prompt}\n${m.name}: ${m.reply}`).join('\n\n');
  return <section id="preview" className="chapter preview" aria-labelledby="preview-title">
    <h2 id="preview-title">One chat. Five models.</h2>
    <div className="example">
      <div className="beam" aria-hidden="true"><Threads/></div>
      <Card className="conversation">
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquareIcon aria-hidden className="size-4"/>
            <h3 className="font-semibold">Friday launch</h3>
            <Badge variant="outline">Example chat</Badge>
            <div className="ml-auto"><CopyButton key={choice.name} label="Copy chat" value={transcript}/></div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Exchange model={astra}/>
          <FieldSet>
            <FieldLegend id="continuation-label" variant="label">Continue with</FieldLegend>
            <RadioGroup className="choices" aria-labelledby="continuation-label"
              value={choice.name} onValueChange={name => {
                const model = continuations.find(m => m.name === name);
                if (model) setChoice(model);
              }}>
              {continuations.map(model =>
                <FieldLabel key={model.name}>
                  <Field orientation="horizontal">
                    <RadioGroupItem value={model.name}/>
                    {model.name}
                  </Field>
                </FieldLabel>)}
            </RadioGroup>
          </FieldSet>
          <div className="follow-up" aria-live="polite" aria-atomic="true">
            <div key={choice.name} className="motion-safe:animate-in motion-safe:fade-in duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
              <Exchange model={choice} latest/>
            </div>
          </div>
        </CardContent>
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
        <DialogTitle>One question, five approaches</DialogTitle>
        <DialogDescription>These sample answers are prewritten.</DialogDescription>
      </DialogHeader>
      <p className="font-semibold">{astra.prompt}</p>
      <dl className="flex flex-col gap-4">
        {[{ ...astra, approach: astra.reply }, ...continuations].map(model => <div key={model.name}>
          <dt className="flex items-center gap-2 font-semibold">
            <ModelIcon model={model}/>{model.name}
            <Badge variant="outline">{model.task}</Badge>
          </dt>
          <dd className="mt-1 text-muted-foreground">{model.approach}</dd>
        </div>)}
      </dl>
    </DialogContent>
  </Dialog>;
}

function Catalog() {
  return <section id="models">
    <div className="chapter model-panel">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <h2>Pick a model.</h2>
        <CompareModels/>
      </div>
      <Accordion className="catalog" aria-label="Model examples">
        {[astra, ...continuations].map(model =>
          <AccordionItem value={model.name} key={model.name}>
            <AccordionTrigger>
              <span className="model-title">
                <ModelIcon model={model}/>{model.name}<small>{model.task}</small>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex items-start gap-3">
                <p className="grow text-muted-foreground">“{model.example}”</p>
                <CopyButton label={`Copy ${model.name} prompt`} value={model.example}/>
              </div>
            </AccordionContent>
          </AccordionItem>)}
      </Accordion>
    </div>
  </section>;
}

function Story({ words }: { words: number }) {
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
          <h2>
            <VoiceWords className="block" text="Plan with Astra." said={words}/>{' '}
            <VoiceWords className="block" text="Write with Fable." said={words - 3}/>
          </h2>
        </div>
      </section>
      <Preview/>
      <Catalog/>
      <section className="chapter" id="modes">
        <h2>Uncensored chat.</h2>
        <p>A dedicated AI model with fewer content filters. Available on both Core and Pro.</p>
        <p className="notice">Responses may be explicit or inaccurate. You’re responsible for your prompts and how you use the answers.</p>
        <div className="mt-8"><SlidingLink href="#plans" label="Compare plans"/></div>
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
  return <section id="plans" aria-labelledby="plans-title">
    <h2 id="plans-title">Compare plans</h2>
    <p>Monthly billing in USD. No free trial.</p>
    <div className="tiers">
      {tiers.map((tier, index) =>
        <article key={tier.name}>
          <Card>
            <CardHeader><TierHeading tier={tier}/></CardHeader>
            <CardContent><dl>
              {features.map(row => <div key={row[0]}><dt>{row[0]}</dt><dd>{row[index+1]}</dd></div>)}
            </dl></CardContent>
          </Card>
        </article>
      )}
    </div>
    {/* The phone comparison uses row and column headers so screen readers can associate each allowance with its plan. */}
    <table className="comparison" aria-labelledby="plans-title">
      <thead><tr>
        <th scope="col">Access</th>
        {tiers.map(tier => <th key={tier.name} scope="col"><TierHeading tier={tier}/></th>)}
      </tr></thead>
      <tbody>{features.map(([name, core, pro]) => <tr key={name}>
        <th scope="row">{name}</th><td>{core}</td><td>{pro}</td>
      </tr>)}</tbody>
    </table>
    <p className="limits">Both plans have request, concurrency and token speed limits. Astra and Fable may respond more slowly.</p>
  </section>;
}

// Links to /guides, /transparency and the policy pages match the redesign; this folder has no such pages yet.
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
        <h3>Explore</h3>
        <a href="#preview">Interactive demo</a>
        <a href="#overview">How it works</a>
        <a href="#models">Model families</a>
        <a href="#plans">Pricing</a>
        <a href="/#cinema">The Rain Room</a>
      </div>
      <div className="links">
        <h3>Resources</h3>
        <a href="/guides">Guides</a>
        <InfoLink topic="About ABCDE">About</InfoLink>
        <a href="#faq">Help center</a>
        <a href="/transparency">AI transparency</a>
      </div>
      <div className="links">
        <h3>Policies</h3>
        <InfoLink topic="Terms of use">Terms &amp; conditions</InfoLink>
        <InfoLink topic="Privacy & data">Privacy policy</InfoLink>
        <a href="/acceptable-use">Acceptable use</a>
        <a href="/billing">Billing &amp; refunds</a>
        <a href="/cookies">Cookies &amp; storage</a>
      </div>
      <small>© {new Date().getFullYear()} VRINDEL</small>
    </div>
  </footer>;
}

export default function Landing() {
  const root = useRef<HTMLElement>(null);
  const [words, setWords] = useState(6);
  useEffect(() => animateLanding(root.current!, setWords), []);
  return <main className="motion" data-cilo-look="home" ref={root}>
    <Entrance/>
    <Story words={words}/>
    <div className="lower">
      <PromptBuilder/>
      <Plans/>
      <section id="faq" className="split" aria-labelledby="faq-title">
        <h2 id="faq-title">Frequently asked questions</h2>
        <SearchableFaqAccordion/>
      </section>
    </div>
    <Footer/>
  </main>;
}
