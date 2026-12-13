'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Arrow, Mark } from './ui';
import './chrome.css';

function Brand() {
  return <a className="brand" href="/#home" aria-label="VRINDEL home"><Mark/>VRINDEL</a>;
}

const links = [['/#preview','Product'], ['/#models','Models'], ['/#plans','Pricing'], ['/guides','Guides']];
const more = [['/about','About'], ['/help','Help center']];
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

  const current = (href: string) => pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined;
  const link = ([href, title]: string[]) => <a href={href} key={href} aria-current={href[0] === '/' && href[1] !== '#' ? current(href) : undefined}>{title}</a>;
  // The chat app has its own navigation.
  if (pathname.startsWith('/chat')) return null;
  return <header className="bar" ref={header} onClick={event => {
    if ((event.target as Element).closest('a')) setExpanded(false);
  }}>
    <div className="wrap bar-inner">
      <Brand/>
      <nav className="bar-links" aria-label="Main">{links.map(link)}</nav>
      <div className="bar-actions">
        <a className="button primary" href="/chat">Try the demo</a>
        <button className="menu" ref={toggle} onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded} aria-controls="resources" aria-label={expanded ? 'Close menu' : 'Open menu'}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d={expanded ? 'M5 5l14 14M5 19 19 5' : 'M2 8h20M2 16h20'}/>
          </svg>
        </button>
      </div>
    </div>
    <nav id="resources" className="bar-panel" aria-label="Menu" data-open={expanded}>
      <div className="wrap">{[...links, ...more].map(link)}</div>
    </nav>
  </header>;
}

export function Footer() {
  const pathname = usePathname();
  const home = pathname === '/';
  if (pathname.startsWith('/chat')) return null;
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
      <div className="col"><h2>Explore</h2><a href="/chat">Interactive demo</a><a href="/#preview">How it works</a>
        <a href="/#models">Model families</a><a href="/#plans">Pricing</a><a href="/#cinema">The Rain Room</a></div>
      <div className="col"><h2>Resources</h2><a href="/guides">Guides</a><a href="/about">About</a>
        <a href="/help">Help center</a><a href="/transparency">AI transparency</a></div>
      <div className="col policies"><h2>Policies</h2>{legal.map(([href, title]) => <a key={href} href={href}>{title}</a>)}</div>
      <small>© {new Date().getFullYear()} VRINDEL</small>
    </div>
  </footer>;
}
