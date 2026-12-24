'use client';

import { useEffect, useRef } from 'react';

// Classic field from the supplied settings. Canvas keeps the motion
// frame-rate independent and the twinkle phase unique to each dot.
const FIELD = {
  background: '#0A0A0A',
  small: '#A9A9A9',
  large: '#C4C4C4',
  density: 16,
  coverage: 0.8,
  jitter: 0.52,
  dotSize: 0.68,
  sizeVariation: 0.94,
  falloff: 1,
  layers: 2,
  layerScale: 1.9,
  layerFade: 0.58,
  twinkle: 0.48,
  twinkleSpeed: 1.02,
  driftSpeed: 0.014,
  driftAngle: 90,
  vignette: 0.27,
  brightness: 1.12,
  seed: 0,
  dpr: 2,
  targetFps: 67,
  opacity: 1,
} as const;

type Dot = {
  x: number;
  y: number;
  radius: number;
  color: [number, number, number];
  phase: number;
  rate: number;
  fade: number;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function hex(color: string): [number, number, number] {
  const value = color.replace('#', '');
  return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
}

function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function buildLayer(width: number, height: number, layer: number): Dot[] {
  const random = mulberry32(FIELD.seed + layer * 9973);
  const short = Math.min(width, height);
  const cell = short / (FIELD.density * FIELD.layerScale ** layer);
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;
  const fade = layer === 0 ? 1 : FIELD.layerFade ** layer;
  const small = hex(FIELD.small);
  const large = hex(FIELD.large);
  const dots: Dot[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (random() > FIELD.coverage) continue;
      const sizeT = random();
      const spread = FIELD.sizeVariation;
      const radius = Math.max(0.5, cell * 0.064 * FIELD.dotSize * (1 - spread * 0.5 + sizeT * spread) * (sizeT > 0.62 ? 0.9 : 1));
      dots.push({
        x: (col + 0.5 + (random() - 0.5) * FIELD.jitter) * cell,
        y: (row + 0.5 + (random() - 0.5) * FIELD.jitter) * cell,
        radius,
        color: mix(small, large, sizeT),
        phase: random() * Math.PI * 2,
        rate: 0.55 + random() * 0.9,
        fade,
      });
    }
  }
  return dots;
}

function wrap(value: number, span: number) {
  return ((value % span) + span) % span;
}

export function Starfield({ className, background = FIELD.background }: { className?: string; background?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    host.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let layers: Dot[][] = [];
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;
    let slow = 0;
    let quality = 1;

    function resize() {
      const box = host!.getBoundingClientRect();
      width = Math.max(1, box.width);
      height = Math.max(1, box.height);
      dpr = Math.min(FIELD.dpr, window.devicePixelRatio || 1) * quality;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      layers = Array.from({ length: FIELD.layers }, (_, layer) => buildLayer(width, height, layer));
    }

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      if (!reduced.matches) elapsed += delta;
      if (delta > 1 / FIELD.targetFps + 0.004) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow > 45 && quality > 0.6) {
        quality = 0.6;
        slow = 0;
        resize();
      }

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.globalAlpha = FIELD.opacity;
      if (background === 'transparent') ctx!.clearRect(0, 0, width, height);
      else {
        ctx!.fillStyle = background;
        ctx!.fillRect(0, 0, width, height);
      }

      const short = Math.min(width, height);
      const angle = FIELD.driftAngle * Math.PI / 180;
      const driftX = Math.cos(angle);
      const driftY = -Math.sin(angle);
      const core = Math.min(0.72, 0.42 + 0.18 * FIELD.falloff);

      for (let layer = FIELD.layers - 1; layer >= 0; layer--) {
        const speed = FIELD.driftSpeed * short / FIELD.layerScale ** layer;
        for (const dot of layers[layer]) {
          const x = wrap(dot.x + driftX * speed * elapsed, width);
          const y = wrap(dot.y + driftY * speed * elapsed, height);
          const wave = 0.5 + 0.5 * Math.sin(elapsed * FIELD.twinkleSpeed * dot.rate * Math.PI * 2 + dot.phase);
          const twinkle = 1 - FIELD.twinkle + FIELD.twinkle * wave;
          const alpha = Math.min(1, twinkle * dot.fade * FIELD.brightness);
          const radius = dot.radius * (layer === 0 ? 1 : 0.82);
          const glow = ctx!.createRadialGradient(x, y, 0, x, y, radius);
          const [r, g, b] = dot.color;
          glow.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
          glow.addColorStop(core, `rgba(${r},${g},${b},${alpha * 0.72})`);
          glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx!.fillStyle = glow;
          ctx!.beginPath();
          ctx!.arc(x, y, radius, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      if (FIELD.vignette > 0) {
        const shade = ctx!.createRadialGradient(
          width / 2, height / 2, short * 0.28,
          width / 2, height / 2, Math.hypot(width, height) * 0.62,
        );
        shade.addColorStop(0, 'rgba(0,0,0,0)');
        shade.addColorStop(1, `rgba(0,0,0,${FIELD.vignette})`);
        ctx!.fillStyle = shade;
        ctx!.fillRect(0, 0, width, height);
      }
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.remove();
    };
  }, [background]);

  return <div ref={root} className={className} aria-hidden="true"
    style={{ position: 'absolute', inset: 0, overflow: 'hidden', background, pointerEvents: 'none' }}/>;
}
