'use client';

import { useRef, useState } from 'react';
import { Arrow, Mark } from './ui';

function Scene({ name, alt, className }: { name: 'interior' | 'exterior', alt: string, className?: string }) {
  return <img className={className} src={'/cinema/' + name + '-1920.webp'} alt={alt} width="1920" height="1080" loading="lazy"
    sizes="(max-width: 680px) 180vw, 100vw"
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
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<'paused'|'playing'|'finished'|'failed'>('paused');
  const [sound, setSound] = useState(false);

  async function play() {
    const video = movie.current!;
    try {
      if (video.error) video.load();
      await video.play();
    } catch {
      if (dialog.current?.open) setState('failed');
    }
  }

  async function toggleSound() {
    const track = audio.current!;
    if (!track.paused) return track.pause();
    track.volume = .32;
    try { await track.play(); } catch { setSound(false); }
  }

  return <section className="finale" id="cinema" aria-labelledby="cinema-title" data-settles="">
    <div className="finale-art" aria-hidden="true">
      <canvas data-folder="pullback-1280" data-frames="208" data-from="1.5" data-to=".6" width="1" height="1"/>
      <Scene name="exterior" alt="" className="finale-still"/>
    </div>
    <div className="wrap finale-copy">
      <h2 id="cinema-title">You made it rain.</h2>
      <p>One question became a plan, an invitation and a booking rule, across three models in one thread.</p>
      <div className="finale-actions">
        <a className="button primary" href="/studio">Try the demo</a>
        <button className="button secondary" onClick={() => {
          dialog.current!.showModal();
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) void play();
        }}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 3 17 10 5 17Z"/></svg>
          Take your seat
        </button>
      </div>
    </div>
    <dialog className="auditorium" ref={dialog} aria-label="The Rain Room screening" onClose={() => {
      const video = movie.current!;
      video.pause();
      video.currentTime = 0;
      audio.current!.pause();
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
      <button className="close" aria-label="Leave the theatre" onClick={() => dialog.current!.close()}>
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg>
      </button>
      <div className="playback">
        <span>The Rain Room</span>
        <button onClick={() => state === 'playing' ? movie.current!.pause() : void play()}>
          {state === 'playing' ? 'Pause' : state === 'finished' ? 'Replay' : state === 'failed' ? 'Retry video' : 'Play'}
        </button>
        <button aria-pressed={sound} onClick={toggleSound}>{sound ? 'Sound on' : 'Sound off'}</button>
        <a href="/studio">Try the demo <Arrow direction="diagonal"/></a>
      </div>
      <audio ref={audio} src="/motion/ambient.m4a" preload="none" loop
        onPlay={() => setSound(true)} onPause={() => setSound(false)}/>
    </dialog>
  </section>;
}
