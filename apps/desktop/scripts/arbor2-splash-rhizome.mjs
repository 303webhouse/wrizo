// THE ARBOR SPLASH'S PICTURES FOR THE RHIZOME (VISUAL-B, Dec 16; Nick approved splash v2.1: the arrows and the thick cross between the I-D-E-A boxes are gone, vines stand where they were).
// Cut from Nick's own pictures as the splash already uses them (public/brand/arbor2/splash-base-r18.png and public/brand/splash-arbor/ideas.png), at their own size: the approved mockup's pictures (each 960 x 768, the
// whole canvas, the Wrizors') say only WHERE his ink stays. A pixel of his is kept byte for byte where the mockup's picture has ink within GROW px of it, and made transparent everywhere else. Nothing is drawn.
// Run: node apps/desktop/scripts/arbor2-splash-rhizome.mjs <the mockup's base picture> <the mockup's IDEAS outline picture>
import fs from 'node:fs';
import { decodePng, encodePng } from './arbor2-png.mjs';

const SEEN = 24, GROW = 7;
const CANVAS = { w: 3374, h: 2699 };
const brand = new URL('../public/brand/', import.meta.url);
function cut(mine, at, where, out) {
  const img = decodePng(fs.readFileSync(new URL(mine, brand)));
  const keep = decodePng(fs.readFileSync(where));
  if (keep.width !== 960 || keep.height !== 768) { console.error(`refused: a mockup picture is 960 x 768, ${where} is ${keep.width} x ${keep.height}`); process.exit(1); }
  const W = img.width, H = img.height;
  let mask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const sy = Math.min(767, Math.floor((at.y + y) * 768 / CANVAS.h));
    for (let x = 0; x < W; x++) if (keep.data[(sy * 960 + Math.min(959, Math.floor((at.x + x) * 960 / CANVAS.w))) * 4 + 3] >= SEEN) mask[y * W + x] = 1;
  }
  // grown by GROW px, across then down
  const run = (src, along, lines, idx) => {
    const grown = new Uint8Array(W * H);
    for (let l = 0; l < lines; l++) {
      let near = -Infinity;
      for (let p = 0; p < along; p++) { if (src[idx(l, p)]) near = p; if (p - near <= GROW) grown[idx(l, p)] = 1; }
      near = Infinity;
      for (let p = along - 1; p >= 0; p--) { if (src[idx(l, p)]) near = p; if (near - p <= GROW) grown[idx(l, p)] = 1; }
    }
    return grown;
  };
  mask = run(run(mask, W, H, (l, p) => l * W + p), H, W, (l, p) => p * W + l);
  const data = Buffer.from(img.data);
  let kept = 0, cleared = 0;
  for (let i = 0; i < W * H; i++) {
    if (!data[i * 4 + 3]) continue;
    if (mask[i]) { kept++; continue; }
    cleared++; data.fill(0, i * 4, i * 4 + 4);
  }
  fs.writeFileSync(new URL(`arbor2/${out}`, brand), encodePng({ width: W, height: H, data }));
  console.log(`${out}: ${W}x${H}, ${kept} ink pixels kept as his, ${cleared} cleared`);
}
cut('arbor2/splash-base-r18.png', { x: 0, y: 0 }, process.argv[2], 'splash-base-rhizome.png');
cut('splash-arbor/ideas.png', { x: 1915, y: 1039 }, process.argv[3], 'splash-ideas-rhizome.png');
