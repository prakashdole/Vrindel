// Paints a numbered WebP sequence (1.webp … N.webp) to a canvas and follows a target frame.
// It decodes only the frames around the target and paints the closest one that is ready.
// ponytail: one folder per shot (1280 wide). When 1920/3840 upscales land, pick the folder from the canvas size.
export function sequence(canvas: HTMLCanvasElement, folder: string, frames: number, limit = 24) {
  const context = canvas.getContext('2d', { alpha: false });
  const cache = new Map<number, HTMLImageElement>();
  const failed = new Set<number>();
  let queue: number[] = [];
  let loading = 0;
  let target = 1;
  let direction = 1;
  let shown = 0;
  let active = false;
  let raf = 0;

  function paint() {
    raf = 0;
    if (!active || !context) return;
    let best = 0;
    for (const n of cache.keys()) if (!best || Math.abs(n - target) < Math.abs(best - target)) best = n;
    if (!best || best === shown) return;
    const image = cache.get(best)!;
    if (canvas.width !== image.naturalWidth) {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
    }
    context.drawImage(image, 0, 0);
    canvas.dataset.frame = String(best);
    shown = best;
  }

  function load() {
    while (active && loading < 4 && queue.length) {
      const n = queue.shift()!;
      if (cache.has(n) || failed.has(n)) continue;
      const image = new Image();
      image.decoding = 'async';
      image.src = '/motion/' + folder + '/' + n + '.webp';
      loading++;
      image.decode().then(() => {
        if (!active) return;
        cache.set(n, image);
        if (cache.size > limit) {
          let farthest = n;
          for (const k of cache.keys()) if (Math.abs(k - target) > Math.abs(farthest - target)) farthest = k;
          cache.delete(farthest);
        }
        if (!raf) raf = requestAnimationFrame(paint);
      }).catch(() => failed.add(n)).finally(() => {
        loading--;
        load();
      });
    }
  }

  return {
    seek(frame: number) {
      frame = Math.max(1, Math.min(frames, frame));
      if (active && frame === target) return;
      direction = Math.sign(frame - target) || direction;
      target = frame;
      active = true;
      // The target first, then the frames the scroll is heading towards.
      queue = [frame];
      for (let i = 1; i < limit - 2; i++) queue.push(frame + direction * i);
      queue.push(frame - direction, frame - 2 * direction);
      queue = queue.filter(n => n >= 1 && n <= frames);
      if (cache.size) paint();
      load();
    },
    release() {
      if (!active) return;
      active = false;
      queue = [];
      cache.clear();
      cancelAnimationFrame(raf);
      raf = 0;
      shown = 0;
      canvas.width = 1;
      canvas.height = 1;
      delete canvas.dataset.frame;
    },
  };
}
