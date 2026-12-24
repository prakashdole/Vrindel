import { sequence, ribbonFrames } from './sequence';

function fraction(value: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (value - start) / (end - start)));
}

function smooth(value: number, start: number, end: number) {
  const t = fraction(value, start, end);
  return t * t * (3 - 2 * t);
}

export function animateLanding(root: HTMLElement, showWords: (count: number) => void) {
  const element = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const ribbon = sequence(root.querySelector<HTMLCanvasElement>('#ribbon')!, 'ribbon');
  const robot = sequence(root.querySelector<HTMLCanvasElement>('#robot')!, 'robot');
  const intro = element('.intro');
  const stage = element('.stage');
  const story = element('.story');
  const figure = element('.figure');
  const artwork = element('.artwork');
  const cue = element('.cue');
  const home = element('#home');
  const navLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Main"] a[href^="#"]'));
  let sectionTops: number[] = [];
  let currentSection = -1;
  const filament = element('.filament');
  const sketch = element('.sketch');
  const copy = element('.process-copy');
  const portrait = matchMedia('(orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let tick = 0;
  let heroDistance = 0;
  let captionWords = 6;
  const rows = Array.from(story.querySelectorAll('.catalog [data-slot="accordion-item"]'));
  const panel = element('.model-panel');
  let storyTop = 0;
  let modeTop = 0;
  let rotationStart = 0;
  let rotationLength = 0;
  let panelTop = 0;
  let overflow = 0;
  let height = 0;
  let initialScale = 1;
  let aspectCorrection = 1;
  let displayed = 0;
  let previousTime = 0;
  const seenKey = 'abcde:ribbon-seen';
  let seen = false;
  try { seen = localStorage.getItem(seenKey) === '1'; }
  catch { /* Storage is optional in private browsing. */ }

  function showHome(open: boolean) {
    intro.classList.toggle('open', open);
    intro.toggleAttribute('data-hero-stars', open);
    if (open && !seen) {
      seen = true;
      try { localStorage.setItem(seenKey, '1'); }
      catch { /* The intro still works without remembering the visit. */ }
    }
  }

  function drawEntrance(distance: number) {
    // Form the first ribbon before scrubbing the two shots.
    const formation = fraction(distance, 0, heroDistance * .125);
    const spread = smooth(formation, .16, .86);
    const fade = smooth(formation, .27, .63);
    cue.inert = formation > .12;
    filament.style.opacity = String(smooth(formation, .12, .31) * (1 - smooth(formation, .42, .86)));
    filament.style.transform = 'scaleX(' + (.1 + spread * .9) + ')';
    artwork.style.opacity = String(fade);
    const edge = 6 + 47 * spread;
    artwork.style.maskImage = formation >= .86 ? 'none' :
      'linear-gradient(to right, transparent ' + (50 - edge) + '%, black ' +
      (56 - edge) + '%, black ' + (44 + edge) + '%, transparent ' + (50 + edge) + '%)';

    const playback = fraction(distance, heroDistance * .15, heroDistance);
    const frame = 1 + Math.round((ribbonFrames - 1) * playback);
    const rotation = portrait.matches ? smooth(playback, .045, .35) : 0;
    const scale = initialScale + (1.02 - initialScale) * smooth(playback, .08, .7);
    // Keep the bearings circular in the horizontal shot, then let the open
    // ribbon follow the screen edges as the homepage comes into view.
    const correct = (aspectCorrection - 1) * (1 - smooth(playback, .08, .63));
    artwork.style.transform = 'rotate(' + 90 * rotation + 'deg) scale(' +
      scale + ',' + scale * (1 + correct) + ')';
    showHome(playback === 1);
    ribbon.seek(frame);
  }

  function draw(time: number) {
    tick = 0;
    const y = Math.max(0, window.scrollY);
    const section = sectionTops.filter(top => y + height * .4 >= top).length - 1;
    if (section !== currentSection) {
      navLinks[currentSection]?.removeAttribute('aria-current');
      navLinks[section]?.setAttribute('aria-current', 'location');
      currentSection = section;
    }
    if (reduced.matches) return;
    if (y <= heroDistance + height * 1.7) {
      // Dampen coarse mouse-wheel steps without intercepting native scroll.
      const elapsed = Math.max(0, Math.min(34, time - previousTime));
      const difference = y - displayed;
      if (Math.abs(difference) < .6 || y > heroDistance + height * .65) {
        displayed = y;
      } else {
        // Keep a trackpad fling from skipping the initial transformation.
        const step = difference * (1 - Math.exp(-elapsed / 62));
        const cap = heroDistance * elapsed / (displayed < heroDistance * .15 ? 1200 : 430);
        displayed += Math.min(step, cap);
        schedule();
      }
      drawEntrance(displayed);
    } else {
      displayed = y;
      showHome(true);
      ribbon.release();
    }
    previousTime = time;
    if (y >= storyTop - height && y < modeTop + height * 2) {
      const reveal = smooth(y, storyTop + .06 * height, storyTop + .84 * height);
      const turn = fraction(y, rotationStart, rotationStart + rotationLength);
      const red = smooth(y, modeTop - .54 * height, modeTop - .08 * height);
      // Give an expanded example room without pushing the title behind the fixed portrait.
      const lift = Math.min(overflow, Math.max(0, y - panelTop), Math.max(0, modeTop - y));
      story.style.setProperty('--lift', lift + 'px');
      const words = Math.round(reveal * 6);
      if (words !== captionWords) {
        captionWords = words;
        showWords(words);
      }
      copy.style.setProperty('--roll', String(reveal));
      story.style.setProperty('--red', String(red));
      story.style.setProperty('--zoom', String(1 + .14 * red));
      rows.forEach((row, i) => row.classList.toggle('active',
        i === Math.min(rows.length - 1, Math.floor(turn * rows.length))));

      robot.seek(124 - Math.round(turn * 123));
      const radius = 106 * reveal;
      sketch.style.maskImage = 'radial-gradient(circle at 50% 28.8%, transparent ' +
        (radius - 6) + '%, black ' + radius + '%)';
      sketch.style.opacity = String(1 - fraction(reveal, .78, 1));
      figure.style.opacity = String(fraction(y, storyTop - .85 * height, storyTop - .18 * height));
    } else {
      robot.release();
    }
  }

  function measure() {
    cancelAnimationFrame(tick);
    tick = 0;
    root.classList.toggle('motion', !reduced.matches);
    height = stage.offsetHeight;
    sectionTops = navLinks.map(link => element(link.hash).getBoundingClientRect().top + window.scrollY);
    if (reduced.matches) {
      ribbon.release();
      robot.release();
      cue.inert = false;
      captionWords = 6;
      showWords(6);
      artwork.removeAttribute('style');
      intro.classList.remove('open');
      intro.setAttribute('data-hero-stars', '');
      story.removeAttribute('style');
      copy.style.setProperty('--roll', '0');
      sketch.removeAttribute('style');
      figure.removeAttribute('style');
      panel.removeAttribute('style');
      rows.forEach(row => row.classList.remove('active'));
      draw(performance.now());
      return;
    }
    heroDistance = home.offsetTop * .8;
    storyTop = story.getBoundingClientRect().top + window.scrollY;
    modeTop = element('#modes').getBoundingClientRect().top + window.scrollY;
    // Keep the portrait still until the model heading is pinned. Stop before it unpins.
    overflow = getComputedStyle(panel).position === 'sticky' ? Math.max(0, panel.offsetHeight - height) : 0;
    panel.style.setProperty('--panel-offset', -overflow + 'px');
    panelTop = element('#models').getBoundingClientRect().top + window.scrollY;
    rotationStart = panelTop + height * .08;
    rotationLength = Math.max(.5 * height, modeTop - rotationStart - height * 1.08);
    initialScale = portrait.matches ? window.innerWidth / height : 1;
    aspectCorrection = (9 / 16) * Math.max(window.innerWidth, height) / Math.min(window.innerWidth, height);
    const pixels = window.devicePixelRatio;
    const longest = Math.max(window.innerWidth, height);
    ribbon.resize(longest * Math.min(pixels, portrait.matches ? 1.7 : 2));
    robot.resize(figure.offsetWidth * pixels);
    displayed = window.scrollY;
    draw(performance.now());
  }
  function schedule() {
    if (!tick) tick = requestAnimationFrame(draw);
  }
  // WebKit can restore scrollY=0 after reloading a section link. Position the
  // document after the initial layout, leaving Back and Forward to the browser.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  function alignSection() {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'});
    displayed = window.scrollY;
    schedule();
  }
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
  layout.observe(panel);
  layout.observe(element('#models'));
  layout.observe(element('.process'));
  layout.observe(element('#preview'));
  layout.observe(element('#modes'));
  layout.observe(element('.lower'));
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', measure);
  reduced.addEventListener('change', measure);
  return () => {
    cancelAnimationFrame(tick);
    layout.disconnect();
    window.removeEventListener('pageshow', alignSection);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', measure);
    reduced.removeEventListener('change', measure);
    ribbon.release();
    robot.release();
  };
}
