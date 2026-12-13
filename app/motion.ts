import { sequence, ribbonFrames } from './sequence';

function fraction(value: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (value - start) / (end - start)));
}

function smooth(value: number, start: number, end: number) {
  const t = fraction(value, start, end);
  return t * t * (3 - 2 * t);
}

export function animateLanding(root: HTMLElement, selectFamily: (index: number) => void) {
  const element = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const ribbon = sequence(root.querySelector<HTMLCanvasElement>('#ribbon')!, 'ribbon');
  const robot = sequence(root.querySelector<HTMLCanvasElement>('#robot')!, 'robot');
  const intro = element('.intro');
  const stage = element('.stage');
  const story = element('.story');
  const figure = element('.figure');
  const artwork = element('.artwork');
  const opening = element('.opening');
  const cue = element('.cue');
  const skip = element('.skip');
  const home = element('#home');
  const composer = element('.composer');
  const wire = root.querySelector<SVGSVGElement>('.wire')!;
  const line = wire.querySelector('path')!;
  const spark = wire.querySelector('circle')!;
  const sketch = element('.sketch');
  const panel = element('.model-panel');
  const preview = element('#preview');
  const models = element('#models');
  const modes = element('#modes');
  const portrait = matchMedia('(orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let tick = 0;
  let heroDistance = 0;
  let storyTop = 0;
  let previewTop = 0;
  let modeTop = 0;
  let rotationStart = 0;
  let rotationLength = 0;
  let scrollChoice = -1;
  let height = 0;
  let initialScale = 1;
  let aspectCorrection = 1;
  let displayed = 0;
  let previousTime = 0;
  let seen = false;
  const seenKey = 'vrindel:unfolded';
  try { seen = sessionStorage.getItem(seenKey) === '1'; }
  catch { /* Visiting with storage disabled still plays the intro. */ }

  function showHome(open: boolean) {
    intro.classList.toggle('open', open);
    if (open && !seen) {
      seen = true;
      try { sessionStorage.setItem(seenKey, '1'); }
      catch { /* The optional preference lasts for this page only. */ }
    }
  }

  function drawEntrance(distance: number) {
    const formation = smooth(distance, 0, height * .52);
    opening.style.opacity = String(1 - smooth(formation, .04, .7));
    opening.inert = formation > .7;
    const exit = (distance - storyTop) / height;
    artwork.style.opacity = String((.58 + .42 * formation) * (1 - smooth(exit,-1,-.47)));
    intro.style.setProperty('--depart', String(1 - smooth(exit,-1,-.64)));
    const playback = fraction(distance, height * .52, heroDistance);
    const rotation = portrait.matches ? smooth(playback, .045, .35) : 0;
    const scale = initialScale + (1.02 - initialScale) * smooth(playback, .08, .7);
    const correct = (aspectCorrection - 1) * (1 - smooth(playback, .08, .63));
    artwork.style.transform = 'rotate(' + 90 * rotation + 'deg) scale(' +
      scale + ',' + scale * (1 + correct) + ')';
    intro.style.setProperty('--arrive', String(smooth(playback, .83, 1)));
    showHome(playback > .86);
    ribbon.seek(1 + Math.round((ribbonFrames - 1) * playback));
  }

  function drawWire(y: number) {
    const t = (y - storyTop) / height;
    if (t <= -1 || t >= .33) {
      wire.style.opacity = '0';
      return;
    }
    // Use the rendered anchors so the strand lands on the optic on both axes,
    // even after a portrait rotation or a text reflow.
    const bar = composer.getBoundingClientRect();
    const portraitBox = figure.getBoundingClientRect();
    const x = bar.left + bar.width / 2;
    const endX = portraitBox.left + portraitBox.width * .5;
    const endY = portraitBox.top + portraitBox.height * .26;
    const distance = endY - bar.bottom;
    const curl = Math.min(window.innerWidth * .31, height * .37);
    const progress = smooth(t, -1, .08);
    line.setAttribute('d', `M${x} ${bar.bottom} C${x} ${bar.bottom + distance*.45} ${endX + curl} ${endY - distance*.54} ${endX} ${endY}`);
    const at = line.getPointAtLength(line.getTotalLength() * progress);
    spark.setAttribute('cx', String(at.x));
    spark.setAttribute('cy', String(at.y));
    line.style.strokeDashoffset = String(1 - progress);
    wire.style.opacity = String(smooth(t,-1,-.86) * (1 - smooth(t,.08,.33)));
  }

  function draw(time: number) {
    tick = 0;
    if (reduced.matches) {
      const mode = modes.getBoundingClientRect();
      root.classList.toggle('scarlet', mode.top <= height * .4 && mode.bottom > height * .4);
      return;
    }
    const y = Math.max(0, window.scrollY);
    if (y <= heroDistance + height * 1.68) {
      // Let the wheel advance natively, easing only the frame displayed on canvas.
      const elapsed = Math.max(0, Math.min(34, time - previousTime));
      const difference = y - displayed;
      if (Math.abs(difference) < .6 || y >= heroDistance + height * .18 || y === 0) {
        displayed = y;
      } else {
        const step = difference * (1 - Math.exp(-elapsed / 62));
        displayed += Math.min(step, height * elapsed / 310);
        schedule();
      }
      drawEntrance(displayed);
    } else {
      displayed = y;
      showHome(true);
      ribbon.release();
    }
    previousTime = time;
    drawWire(y);
    if (y >= storyTop - height && y < modeTop + modes.offsetHeight + height) {
      const reveal = smooth(y, storyTop + .08 * height, storyTop + .83 * height);
      const turn = fraction(y, rotationStart, rotationStart + rotationLength);
      const red = smooth(y, modeTop - .51 * height, modeTop - .05 * height);
      const phase = Math.min(2, Math.floor(turn * 3));
      // A manual choice lasts until the visitor crosses the next family boundary.
      if (phase !== scrollChoice) {
        selectFamily(phase);
        scrollChoice = phase;
      }
      const project = smooth(y, previewTop - .72*height, previewTop - .06*height);
      story.style.setProperty('--fill', String(reveal));
      story.style.setProperty('--rise', (1 - smooth(reveal, .18, .96)) * 110 + '%');
      story.style.setProperty('--project', String(project));
      story.style.setProperty('--ticket', String(smooth(y, previewTop - .4*height, previewTop)));
      story.style.setProperty('--red', String(red));
      story.style.setProperty('--zoom', String(1 + .21 * red));
      story.style.setProperty('--flash', String(4 * reveal * (1 - reveal)));
      story.style.setProperty('--dim', String(1 - 2.4 * red * (1-red)));
      root.classList.toggle('scarlet', red > .45 && y < modeTop + .8 * height);
      robot.seek(124 - Math.round(22 * project + 101 * turn));
      const radius = 106 * reveal;
      sketch.style.maskImage = 'radial-gradient(circle at 50% 28.8%, transparent ' +
        (radius - 6) + '%, black ' + radius + '%)';
      sketch.style.opacity = String(1 - fraction(reveal, .78, 1));
      figure.style.opacity = String(fraction(y, storyTop - .88 * height, storyTop - .2 * height));
    } else {
      root.classList.remove('scarlet');
      robot.release();
    }
  }

  function measure() {
    cancelAnimationFrame(tick);
    tick = 0;
    root.classList.toggle('motion', !reduced.matches);
    height = stage.offsetHeight;
    if (reduced.matches) {
      ribbon.release();
      robot.release();
      artwork.removeAttribute('style');
      intro.classList.remove('open');
      root.classList.remove('scarlet');
      intro.removeAttribute('style');
      story.removeAttribute('style');
      sketch.removeAttribute('style');
      figure.removeAttribute('style');
      draw(performance.now());
      return;
    }
    heroDistance = home.offsetTop - height * .26;
    const top = (node: HTMLElement) => node.getBoundingClientRect().top + window.scrollY;
    storyTop = top(story);
    modeTop = top(modes);
    previewTop = top(preview);
    panel.style.setProperty('--panel-offset', Math.min(0, height - panel.offsetHeight) + 'px');
    rotationStart = top(models) + height * .05;
    rotationLength = Math.max(.5 * height, modeTop - rotationStart - Math.max(height, panel.offsetHeight));
    initialScale = portrait.matches ? window.innerWidth / height : 1;
    aspectCorrection = (9 / 16) * Math.max(window.innerWidth, height) / Math.min(window.innerWidth, height);
    const pixels = window.devicePixelRatio;
    ribbon.resize(Math.max(window.innerWidth, height) * Math.min(pixels, portrait.matches ? 1.7 : 2));
    robot.resize(figure.offsetWidth * pixels);
    displayed = window.scrollY;
    draw(performance.now());
  }

  function schedule() {
    if (!tick) tick = requestAnimationFrame(draw);
  }
  let playback = 0;
  function stopPlayback() {
    cancelAnimationFrame(playback);
    playback = 0;
  }
  function playIntro(event: Event) {
    event.preventDefault();
    if (reduced.matches || playback) return;
    const from = window.scrollY;
    const start = performance.now();
    function advance(time: number) {
      const t = fraction(time - start, 0, 6800);
      window.scrollTo({ top: from + t * (home.offsetTop - from), behavior: 'instant' });
      if (t < 1) playback = requestAnimationFrame(advance);
      else {
        stopPlayback();
        home.focus({preventScroll:true});
      }
    }
    playback = requestAnimationFrame(advance);
  }
  function skipIntro(event: Event) {
    event.preventDefault();
    stopPlayback();
    cancelAnimationFrame(tick);
    displayed = home.offsetTop;
    home.scrollIntoView({behavior:'instant'});
    home.focus({preventScroll:true});
    draw(performance.now());
  }
  function reflect(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    const glass = (event.target as Element).closest<HTMLElement>('.glass, .ticket, .stage');
    if (!glass) return;
    const box = glass.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    glass.style.setProperty('--light-x', x * 100 + '%');
    glass.style.setProperty('--light-y', y * 100 + '%');
    glass.style.setProperty('--tilt-x', (x - .5) * 7 + 'deg');
    glass.style.setProperty('--tilt-y', (.5 - y) * 7 + 'deg');
  }

  // WebKit may restore scrollY=0 after reloading a section link.
  function alignSection() {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
    displayed = window.scrollY;
    schedule();
  }
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type !== 'back_forward') {
    if (location.hash) {
      if (document.readyState === 'complete') alignSection();
      else window.addEventListener('pageshow', alignSection, {once:true});
    } else if (!reduced.matches) {
      window.scrollTo({top: seen ? home.offsetTop : 0, behavior: 'instant'});
    }
  }
  measure();
  const layout = new ResizeObserver(measure);
  [panel, models, element('.process'), preview, modes].forEach(node => layout.observe(node));
  const interrupts = ['wheel','touchstart','pointerdown','keydown','hashchange','resize'];
  interrupts.forEach(type => window.addEventListener(type, stopPlayback, {passive:true}));
  reduced.addEventListener('change', stopPlayback);
  cue.addEventListener('click', playIntro);
  skip.addEventListener('click', skipIntro);
  document.addEventListener('pointermove', reflect);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', measure);
  reduced.addEventListener('change', measure);
  return () => {
    cancelAnimationFrame(tick);
    stopPlayback();
    interrupts.forEach(type => window.removeEventListener(type, stopPlayback));
    reduced.removeEventListener('change', stopPlayback);
    layout.disconnect();
    window.removeEventListener('pageshow', alignSection);
    cue.removeEventListener('click', playIntro);
    skip.removeEventListener('click', skipIntro);
    document.removeEventListener('pointermove', reflect);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', measure);
    reduced.removeEventListener('change', measure);
    ribbon.release();
    robot.release();
  };
}
