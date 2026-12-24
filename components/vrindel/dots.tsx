'use client';

import { Dither } from '@/components/ui/dither';

// The Vrindel mark is the remaining dot field. The installed Dither renderer
// handles off-screen pausing, reduced motion and the static fallback.

// Closing and empty chat: the Vrindel mark gathers out of the noise. Same coordinates as the logo path.
const mark = `
bool inside(vec2 p, vec2 a[6], int n) {
  bool hit = false;
  for (int i = 0, j = n - 1; i < n; j = i++) {
    if ((a[i].y > p.y) != (a[j].y > p.y) &&
        p.x < (a[j].x - a[i].x) * (p.y - a[i].y) / (a[j].y - a[i].y) + a[i].x) hit = !hit;
  }
  return hit;
}
float field(vec2 uv, float t) {
  float unit = min(uSize.x / 60.0, uSize.y / 46.0);
  vec2 q = (uv - 0.5) * uSize / unit;
  float n = fbm(q * 0.075 + vec2(t * 0.07, -t * 0.05));
  vec2 p = q + vec2(21.5, 17.0) + (n - 0.5) * 1.6;
  vec2 arm[6] = vec2[6](vec2(0.0, 33.0), vec2(18.0, 1.0), vec2(25.0, 1.0), vec2(7.0, 33.0), vec2(0.0), vec2(0.0));
  vec2 fold[6] = vec2[6](vec2(11.0, 33.0), vec2(27.0, 5.0), vec2(43.0, 33.0), vec2(35.0, 33.0), vec2(27.0, 19.0), vec2(19.0, 33.0));
  vec2 chip[6] = vec2[6](vec2(23.0, 33.0), vec2(27.0, 26.0), vec2(31.0, 33.0), vec2(0.0), vec2(0.0), vec2(0.0));
  bool on = inside(p, arm, 4) || inside(p, fold, 6) || inside(p, chip, 3);
  float sweep = 0.5 + 0.5 * sin(q.x * 0.11 + q.y * 0.07 - t * 0.7 + n * 3.0);
  return on ? 0.2 + 0.55 * sweep * n * 1.5 : 0.0;
}`;

const scenes = { mark };

export function Dots({ scene, color = '#ededeb', className, intensity = 0.8 }: {
  scene: keyof typeof scenes; color?: string; className?: string; intensity?: number;
}) {
  return <Dither shader={scenes[scene]} colors={color} dotSize={2} matrix={8}
    intensity={intensity} className={className}/>;
}
