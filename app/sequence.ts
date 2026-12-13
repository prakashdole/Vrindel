const assemblyFrames = 266;
// The two shots meet in the same pose with a slight shift in lighting.
const dissolve = 14;
export const ribbonFrames = assemblyFrames + dissolve + assemblyFrames;

export function sequence(canvas: HTMLCanvasElement, name: 'ribbon' | 'robot') {
  const context = canvas.getContext('2d', { alpha: false });
  const ribbon = name === 'ribbon';
  const low = 1;
  const high = ribbon ? ribbonFrames : 124;
  const cache = new Map<number, HTMLImageElement>();
  const loading = new Set<string>();
  const failed = new Set<number>();
  let width = 0;
  let fullWidth = 0;
  let settle = 0;

  let limit = 0;
  let target = ribbon ? low : high;
  let direction = ribbon ? 1 : -1;
  let shown = -1;
  let dirty = 0;
  let active = false;
  let queue: number[] = [];

  // Extra scroll positions between the clips reuse their two endpoints.
  const isBridge = (n: number) => ribbon && n > assemblyFrames && n <= assemblyFrames + dissolve;

  function paint() {
    dirty = 0;
    if (!active || !context) return;
    let nearest = shown;
    let distance = shown < 0 ? Infinity : Math.abs(shown - target);
    for (const frame of cache.keys()) {
      if (Math.abs(frame - target) < distance) {
        nearest = frame;
        distance = Math.abs(frame - target);
      }
    }
    const blendFrom = cache.get(assemblyFrames);
    const blendTo = cache.get(assemblyFrames + dissolve + 1);
    if (isBridge(target) && blendFrom && blendTo) nearest = target;
    const image = isBridge(nearest) ? blendFrom : cache.get(nearest);
    if (nearest === shown || !image) return;
    if (canvas.width !== image.naturalWidth) {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
    }
    context.drawImage(image, 0, 0);
    if (isBridge(nearest) && blendTo) {
      context.globalAlpha = (nearest - assemblyFrames) / (dissolve + 1);
      context.drawImage(blendTo, 0, 0);
      context.globalAlpha = 1;
    }
    canvas.dataset.frame = String(nearest);
    shown = nearest;
  }

  function frameURL(n: number, size: number) {
    const assembly = ribbon && n <= assemblyFrames;
    const folder = ribbon ? (assembly ? 'ribbons60/assembly' : 'ribbons60/reveal') : name;
    const index = ribbon && !assembly ? n - assemblyFrames - dissolve : n;
    return '/motion/' + folder + '-' + size + '/' + index + '.webp';
  }

  // Keep the moving canvas light. Decode UHD only for the frame we rest on.
  async function refine(frame: number) {
    const image = new Image();
    image.src = frameURL(frame, fullWidth);
    try {
      await image.decode();
    } catch {
      return; // Keep the moving-resolution image if the larger file fails.
    }
    if (!context || !active || target !== frame || fullWidth !== image.naturalWidth) return;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    context.drawImage(image, 0, 0);
    canvas.dataset.frame = String(frame);
    shown = frame;
  }

  function load() {
    while (active && loading.size < 4 && queue.length) {
      const n = queue.shift()!;
      const source = frameURL(n, width);
      if (cache.has(n) || loading.has(source) || failed.has(n)) continue;
      const image = new Image();
      image.decoding = 'async';
      image.src = source;
      loading.add(source);
      image.decode().then(() => {
        if (!active || image.naturalWidth !== width) return;
        cache.set(n, image);
        if (cache.size > limit + (isBridge(target) ? 2 : 0)) {
          let farthest = target;
          for (const index of cache.keys()) {
            if (Math.abs(index - target) > Math.abs(farthest - target)) farthest = index;
          }
          cache.delete(farthest);
        }
        if (!dirty) dirty = requestAnimationFrame(paint);
      }).catch(() => failed.add(n)).finally(() => {
        loading.delete(source);
        load();
      });
    }
  }

  function release() {
    clearTimeout(settle);
    active = false;
    queue = [];
    cache.clear();
    failed.clear();
    cancelAnimationFrame(dirty);
    dirty = 0;
    shown = -1;
    canvas.width = 1;
    canvas.height = 1;
    delete canvas.dataset.frame;
  }

  return {
    resize(pixels: number) {
      const size = ribbon
        ? (pixels > 3100 ? 3840 : pixels > 1280 ? 1920 : 1280)
        : (pixels > 1200 ? 2194 : pixels > 720 ? 1120 : 680);
      if (fullWidth === size) return;
      release();
      fullWidth = size;
      width = ribbon ? Math.min(1920, size) : size;
      // Bound decoded RGBA memory even on 4K displays.
      limit = width >= 2100 ? 6 : width >= 1120 ? 13 : 20;
    },
    seek(frame: number) {
      if (frame === target && active) return;
      clearTimeout(settle);
      if (fullWidth > width && !isBridge(frame)) {
        settle = window.setTimeout(() => refine(frame), 140);
      }
      active = true;
      direction = Math.sign(frame - target) || direction;
      const stride = Math.min(12, Math.max(1, Math.abs(frame - target)));
      target = frame;
      queue = isBridge(frame) ? [assemblyFrames, assemblyFrames + dissolve + 1] : [frame];
      // Prioritize the predicted next position during a fast wheel gesture.
      for (let i = 1; i <= 3; i++) queue.push(frame + direction * i * stride);
      for (let i = 1; i < limit - 1; i++) queue.push(frame + direction * i);
      queue.push(frame - direction);
      if (ribbon && Math.abs(frame - assemblyFrames) <= dissolve + 3) {
        queue.push(assemblyFrames, assemblyFrames + dissolve + 1);
      }
      queue = queue.filter(n => n >= low && n <= high && !isBridge(n));
      if (cache.has(target) || isBridge(target)) {
        cancelAnimationFrame(dirty);
        paint();
      }
      load();
    },
    release() { if (active) release(); },
  };
}
