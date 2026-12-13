'use client';
import './landing.css';
import { useEffect, useRef } from 'react';
import { animateLanding } from './motion';
import { Arrow, Emblem } from './ui';
import { families } from './families';
import { Workspace } from './workspace';
import { Plans } from './plans';
import { Cinema } from './cinema';

const ribbon = [1280, 1920, 3840].map(w => '/motion/ribbons60/reveal-' + w + '/266.webp ' + w + 'w').join(', ');

function Hero() {
  return <section id="intro" className="hero" aria-labelledby="hero-title">
    <div id="home" className="anchor" tabIndex={-1}/>
    <div className="hero-art" aria-hidden="true">
      <img className="hero-still" src="/motion/ribbons60/reveal-1920/266.webp" srcSet={ribbon}
        sizes="(orientation: portrait) 100svh, 100vw" alt="" fetchPriority="high"/>
      <video className="hero-film" muted playsInline preload="none" tabIndex={-1}/>
    </div>
    <div className="hero-copy">
      <h1 id="hero-title">Switch models.<br/>Keep the thread.</h1>
      <p><span>Plan with one model, write with another.</span> <span>Your conversation comes with you.</span></p>
      <div className="hero-actions">
        <a className="button primary" href="/studio">Try the demo</a>
        <a className="link" href="#preview">See it switch <Arrow direction="down"/></a>
      </div>
    </div>
  </section>;
}

function Thread() {
  return <section id="models" className="thread" aria-labelledby="thread-title">
    <div id="overview" className="anchor"/>
    <div className="wrap">
      <header className="section-head">
        <h2 id="thread-title">Every model works on the same thread</h2>
        <p>Switching changes who answers, not what the conversation holds. Each family adds its own work and passes the whole thread on.</p>
      </header>
      <div className="strip" aria-hidden="true">
        <img src="/motion/guides-1280/319.webp" alt="" width="1280" height="304" loading="lazy"/>
        <canvas data-folder="guides-1280" data-frames="319" data-from=".9" data-to=".45" width="1" height="1"/>
      </div>
      <ol className="stages">
        <li><h3>Your conversation</h3><p>Your messages, the plan so far and the facts it depends on.</p></li>
        {families.map((family, index) => <li key={family.name}>
          <h3><Emblem index={index}/>{family.heading}</h3><p>{family.description}</p>
        </li>)}
      </ol>
    </div>
  </section>;
}

function Uncensored() {
  return <section id="modes" className="uncensored" aria-labelledby="modes-title">
    <div className="wrap uncensored-grid">
      <div className="guard" aria-hidden="true">
        <img src="/motion/guard-1280/107.webp" alt="" width="1280" height="732" loading="lazy"/>
        <canvas data-folder="guard-1280" data-frames="107" data-from="1.05" data-to=".55" width="1" height="1"/>
      </div>
      <div className="uncensored-copy">
        <p className="flag">Fewer filters</p>
        <h2 id="modes-title">Uncensored</h2>
        <p>A dedicated model with fewer content filters, included on both plans.</p>
        <p className="notice">Replies may be explicit or inaccurate. You’re responsible for your prompts and how you use the results. <a href="/acceptable-use">Usage rules</a> apply.</p>
      </div>
    </div>
  </section>;
}

export default function Home() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => animateLanding(root.current!), []);
  return <main id="main" ref={root}>
    <Hero/>
    <Workspace/>
    <Thread/>
    <Uncensored/>
    <Plans/>
    <Cinema/>
  </main>;
}
