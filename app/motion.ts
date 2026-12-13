import { sequence } from './sequence';

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const seenKey = 'vrindel:unfolded';

// Plays the ribbon film once over the hero. html[data-intro] is set before first paint by
// the script in layout.tsx: "1" waiting, "film" playing, "text" headline shown. Any input skips it.
function heroFilm(film: HTMLVideoElement | null) {
  const html = document.documentElement;
  if (!film) return () => {};
  let started = false;
  let textTimer = 0;
  let abortTimer = 0;

  function finish() {
    clearTimeout(textTimer);
    clearTimeout(abortTimer);
    if (!film!.paused) film!.pause();
    delete html.dataset.intro;
  }
  function play() {
    started = false;
    html.dataset.intro = '1';
    if (!film!.getAttribute('src')) film!.src = '/motion/reveal-1920.mp4';
    film!.currentTime = 0;
    // A slow connection or blocked autoplay shows the finished hero instead of waiting.
    abortTimer = window.setTimeout(finish, 1600);
    film!.play().catch(finish);
  }
  function playing() {
    if (started || !html.dataset.intro) return;
    started = true;
    clearTimeout(abortTimer);
    html.dataset.intro = 'film';
    try { sessionStorage.setItem(seenKey, '1'); } catch { /* storage off: the film may play again */ }
    // The ribbon clears the middle of the frame about 2.3 s in.
    textTimer = window.setTimeout(() => { if (html.dataset.intro) html.dataset.intro = 'text'; }, 2300);
  }
  function skip() { if (html.dataset.intro) finish(); }
  function replay() { if (location.hash === '#intro' && !matchMedia('(prefers-reduced-motion: reduce)').matches) play(); }

  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  film.addEventListener('playing', playing);
  film.addEventListener('ended', finish);
  film.addEventListener('error', finish);
  inputs.forEach(type => window.addEventListener(type, skip, { passive: true }));
  window.addEventListener('hashchange', replay);
  if (html.dataset.intro) {
    // If the page took too long to start, the CSS fallback has already shown the hero.
    if (performance.now() > 4000) finish();
    else play();
  }
  return () => {
    finish();
    film.removeEventListener('playing', playing);
    film.removeEventListener('ended', finish);
    film.removeEventListener('error', finish);
    inputs.forEach(type => window.removeEventListener(type, skip));
    window.removeEventListener('hashchange', replay);
  };
}

// Scrubs each canvas[data-folder] by where its box sits in the viewport. Nothing is pinned:
// progress runs from 0 when the box's centre is at data-from (× viewport height) to 1 at data-to.
export function animateLanding(root: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const shots = [...root.querySelectorAll<HTMLCanvasElement>('canvas[data-folder]')].map(canvas => {
    const frames = Number(canvas.dataset.frames);
    return {
      canvas, frames,
      from: Number(canvas.dataset.from),
      to: Number(canvas.dataset.to),
      settles: canvas.closest<HTMLElement>('[data-settles]'),
      player: sequence(canvas, canvas.dataset.folder!, frames),
    };
  });
  let tick = 0;

  function draw() {
    tick = 0;
    const height = window.innerHeight;
    for (const shot of shots) {
      const box = shot.canvas.getBoundingClientRect();
      if (reduced.matches || box.bottom < -height || box.top > 2 * height) {
        shot.player.release();
        continue;
      }
      const centre = (box.top + box.bottom) / 2 / height;
      const t = clamp((shot.from - centre) / (shot.from - shot.to));
      shot.player.seek(1 + Math.round(t * (shot.frames - 1)));
      if (shot.settles) {
        if (t >= .9) shot.settles.dataset.settled = '';
        else if (t < .85) delete shot.settles.dataset.settled;
      }
    }
  }
  function schedule() { if (!tick) tick = requestAnimationFrame(draw); }
  function mode() {
    root.classList.toggle('motion', !reduced.matches);
    schedule();
  }

  mode();
  const stopFilm = heroFilm(root.querySelector<HTMLVideoElement>('.hero-film'));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', mode);
  return () => {
    cancelAnimationFrame(tick);
    stopFilm();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    reduced.removeEventListener('change', mode);
    shots.forEach(shot => shot.player.release());
  };
}
