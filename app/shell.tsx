'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Arrow, Mark } from './ui';

function Brand() {
  return <a className="brand" href="/#home" aria-label="VRINDEL home"><Mark/>VRINDEL</a>;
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

const resources = [['/guides','Guides'], ['/about','About'], ['/help','Help center']];
const legal = [['/terms','Terms & conditions'], ['/privacy','Privacy policy'], ['/acceptable-use','Acceptable use'],
  ['/billing','Billing & refunds'], ['/cookies','Cookies & storage']];

export function Navigation() {
  const pathname = usePathname();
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
      {pathname === '/studio'
        ? <a className="silver" href="/#home">Home</a>
        : <a className="silver" href="/studio">Try demo <Arrow direction="diagonal"/></a>}
      <button className="menu" ref={toggle} onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded} aria-controls="resources" aria-label={expanded ? 'Close menu' : 'Open menu'}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d={expanded ? 'M5 5l14 14M5 19 19 5' : 'M2 8h20M2 16h20'}/>
        </svg>
      </button>
    </div>
    <nav id="resources" aria-label="Main">
      {resources.map(([href, title]) => <a href={href} key={href} aria-current={pathname === href ? 'page' : undefined}>{title}</a>)}
    </nav>
  </header>;
}

export function Footer() {
  const home = usePathname() === '/';
  return <footer className="colophon">
    <div className="wrap">
      <div className="signature">
        <Brand/>
        <p>One conversation across AI models.</p>
        <div className="footer-actions">
          <a href="/#intro" className="replay">
            <svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M3 10a9 9 0 1 1 2 8M3 3v7h7"/>
            </svg>Replay intro
          </a>
          <a href={home ? '#home' : '#main'}>Back to top <Arrow direction="up"/></a>
        </div>
      </div>
      <div><h2>Explore</h2><a href="/studio">Interactive demo</a><a href="/#models">Model families</a>
        <a href="/#plans">Plans</a><a href="/#cinema">The Rain Room</a></div>
      <div><h2>Resources</h2>{resources.map(([href, title]) => <a key={href} href={href}>{title}</a>)}
        <a href="/transparency">AI transparency</a></div>
      <div><h2>Policies</h2>{legal.map(([href, title]) => <a key={href} href={href}>{title}</a>)}</div>
      <small>© {new Date().getFullYear()} VRINDEL</small>
    </div>
  </footer>;
}
