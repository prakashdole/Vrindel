// The hero frames are flattened on black. Clear only the large open
// regions so the starfield shows behind the metal, including the gaps,
// while small black pits in the machinery stay covered.
export async function cutHeroFrame(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.className = 'hero-cut';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !width || !height) return canvas;
  ctx.drawImage(image, 0, 0);
  const frame = ctx.getImageData(0, 0, width, height);
  const data = frame.data;
  const count = width * height;
  const seen = new Uint8Array(count);
  const stack = new Int32Array(count);
  const open = new Uint8Array(count);
  const minOpen = Math.max(80, Math.round(count / 12000));

  const dark = (index: number) => {
    const i = index * 4;
    return data[i] <= 1 && data[i + 1] <= 1 && data[i + 2] <= 1;
  };

  for (let start = 0; start < count; start++) {
    if (seen[start] || !dark(start)) continue;
    let top = 0;
    stack[top++] = start;
    seen[start] = 1;
    const members: number[] = [];
    while (top) {
      const index = stack[--top];
      members.push(index);
      const x = index % width;
      const y = (index - x) / width;
      const next = [x > 0 ? index - 1 : -1, x + 1 < width ? index + 1 : -1, y > 0 ? index - width : -1, y + 1 < height ? index + width : -1];
      for (const neighbor of next) {
        if (neighbor < 0 || seen[neighbor] || !dark(neighbor)) continue;
        seen[neighbor] = 1;
        stack[top++] = neighbor;
      }
    }
    if (members.length >= minOpen) {
      for (const index of members) open[index] = 1;
    }
  }

  for (let index = 0; index < count; index++) {
    const i = index * 4;
    if (open[index]) {
      data[i + 3] = 0;
      continue;
    }
    const x = index % width;
    const y = (index - x) / width;
    const edge = (x > 0 && open[index - 1]) || (x + 1 < width && open[index + 1])
      || (y > 0 && open[index - width]) || (y + 1 < height && open[index + width]);
    if (!edge) continue;
    const peak = Math.max(data[i], data[i + 1], data[i + 2]);
    if (peak < 28) data[i + 3] = Math.round(255 * peak / 28);
  }

  ctx.putImageData(frame, 0, 0);
  return canvas;
}
