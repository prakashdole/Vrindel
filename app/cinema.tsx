'use client';

import { useRef, useState } from 'react';
import { Arrow, Mark } from './ui';

function Scene({ name, alt }: { name: 'interior' | 'exterior', alt: string }) {
  return <img src={'/cinema/' + name + '-1920.webp'} alt={alt} width="1920" height="1080" loading="lazy"
    sizes="(max-width: 700px) 145vw, 100vw"
    srcSet={[1280,1920,3840].map(w => '/cinema/' + name + '-' + w + '.webp ' + w + 'w').join(', ')}/>;
}

export function Ticket({ href = '#cinema', seats = 40 }: { href?: string, seats?: number }) {
  return <a className="ticket" href={href} aria-label="The Rain Room ticket. Visit the cinema">
    <span className="face">
      <span className="ticket-top"><Mark/> Admit one</span>
      <strong>The Rain Room</strong>
      <span>First rainfall &nbsp; / &nbsp; {seats} seats</span>
    </span>
    <span className="stub"><span className="barcode"/>A · 01</span>
    <span className="drops" aria-hidden="true">
      {Array.from({length:37}, (_,i) => <i key={i} style={{
        left: (i*29.1 % 98) + '%', top: ((i*i*7.07+8) % 94) + '%', width: (.4+(i*5%7)*.19) + '%',
      }}/>)}
    </span>
  </a>;
}

export function Cinema() {
  const dialog = useRef<HTMLDialogElement>(null);
  const movie = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'paused'|'playing'|'finished'|'failed'>('paused');

  async function play() {
    const video = movie.current!;
    try {
      if (video.error) video.load();
      await video.play();
    } catch {
      if (dialog.current?.open) setState('failed');
    }
  }

  return <section className="cinema" id="cinema" aria-labelledby="cinema-title">
    <div className="facade">
      <Scene name="exterior" alt="A silver ribbon curls over the doors of The Rain Room in a downpour."/>
      <div className="rain" aria-hidden="true"/>
    </div>
    <div className="wrap">
      <h2 id="cinema-title">You made <br/>it rain.</h2>
      <p>One question, a plan, an invitation.<br/>Welcome to The Rain Room.</p>
      <button className="silver" onClick={() => {
        dialog.current!.showModal();
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) void play();
      }}>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 2 18 10 4 18Z"/></svg>
        Take your seat
      </button>
    </div>
    <dialog className="auditorium" ref={dialog} aria-label="The Rain Room screening" onClose={() => {
      const video = movie.current!;
      video.pause();
      video.currentTime = 0;
      setState('paused');
    }}>
      <div className="theatre">
        <picture>
          <source media="(orientation: portrait)" sizes="100vw"
            srcSet="/cinema/portrait-720.webp 720w, /cinema/portrait-1080.webp 1080w, /cinema/portrait-2160.webp 2160w"/>
          <Scene name="interior" alt="Curved steel walls surround a private cinema screen."/>
        </picture>
        <div className="screen">
          <video ref={movie} src="/cinema/ribbon.mp4" preload="none" playsInline muted
            poster="/motion/ribbons60/assembly-1280/175.webp" aria-label="A strand of steel opens into a twisting ribbon"
            onPlay={() => setState('playing')} onPause={e => setState(e.currentTarget.ended ? 'finished' : 'paused')}
            onEnded={() => setState('finished')} onError={() => setState('failed')}/>
          {state === 'finished' && <div className="credit"><Mark/>VRINDEL</div>}
        </div>
      </div>
      <button className="close glass" aria-label="Leave theatre" onClick={() => dialog.current!.close()}>
        <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg>
      </button>
      <div className="playback glass">
        <span>The Rain Room</span>
        <button onClick={() => state === 'playing' ? movie.current!.pause() : void play()}>
          {state === 'playing' ? 'Pause' : state === 'finished' ? 'Replay' : state === 'failed' ? 'Retry video' : 'Play'}
        </button>
        <a href="/studio">Try demo <Arrow direction="diagonal"/></a>
      </div>
    </dialog>
  </section>;
}
