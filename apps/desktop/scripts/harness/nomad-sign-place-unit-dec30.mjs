// THE SIGN STAYS PUT: THE GEOMETRY ALONE (NOMAD, Dec 30; Nick, 6:49 am; Fable, 6:52 am, a to d; src/nomad/signPlace.ts). No browser.
//   G1  the sizes: 40 and 34 where there is a mouse (on his own window, 2048 wide at 1.25, they read 50 and 42), 48 and 44 by touch alone
//   G2  the ring is the same for the same signs, wherever the sign stands: the Front menu's on the left, the Back menu's on the right, first one highest; no circle touches another or the sign, and no name, however long, a circle
//   G3  the box stands against the ring, never on it, whole in the window for every place of the sign where a side has the room, and never less than another side would show
//   G4  a tie goes to the side away from her Page
//   G5  it keeps the side it has when it is asked to, and thinks again when it is not
//   G7  beside the ring and up to 12 px short of room it leans on the window's edge, never onto the ring;  G8  from where it starts it stands over the ring with its top under the top row (62), at every size from 1366 x 768 up
//   G6  the sign itself stays whole in the window, and nothing else moves it
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(require.resolve('vite'))('esbuild');
const out = await build({ entryPoints: [path.join(DESKTOP, 'src/nomad/signPlace.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const { sizesFor, ringFor, boxAt, boxHigh, inside, startAt, UNDER_TOP } = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
let n = 0, bad = 0; const EXPECTED = 11, ok = (name, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 700)}`}`); };
const some = (l, r) => [...Array.from({ length: l }, (_, i) => ({ id: `l${i}`, side: 'left' })), ...Array.from({ length: r }, (_, i) => ({ id: `r${i}`, side: 'right' }))];
const WINS = [[2560, 1250, [724, 90, 1836]], [2048, 1152, [512, 70, 1536]], [1366, 768, [232, 90, 1134]], [1280, 590, [190, 90, 1090]]], ROWS = [[3, 3], [4, 3], [5, 3], [6, 2], [0, 2]];
ok('G1 the sizes with a mouse, and by touch alone', JSON.stringify([false, true].map((t) => Object.values(sizesFor(t)))) === '[[40,34],[48,44]]');
const clash = []; let sides = true;
for (const [w] of WINS) for (const [l, r] of ROWS) {
  const { sign, tab } = sizesFor(false), g = ringFor(some(l, r), sign, tab), again = ringFor(some(l, r), sign, tab); if (JSON.stringify(g) !== JSON.stringify(again)) clash.push(['not the same twice', w, l, r]);
  for (const side of ['left', 'right']) { const mine = g.signs.filter((p) => p.side === side); if (mine.some((p) => (side === 'left' ? p.x >= 0 : p.x <= 0)) || mine.some((p, i) => i && p.y <= mine[i - 1].y)) sides = false; }
  g.signs.forEach((p, i) => { if (Math.hypot(p.x, p.y) < (sign + tab) / 2 + 5.9) clash.push(['on the sign', w, l, r, p.id]); g.signs.forEach((q, j) => { if (i === j) return; if (Math.hypot(p.x - q.x, p.y - q.y) < tab + 5.9) clash.push(['two circles', w, l, r, p.id, q.id]);
    // a name 400 long beside p, 22 high, against q's circle
    const a = p.side === 'left' ? [p.x - tab / 2 - 408, p.x - tab / 2 - 8] : [p.x + tab / 2 + 8, p.x + tab / 2 + 408]; if (p.side === q.side && a[0] < q.x + tab / 2 && a[1] > q.x - tab / 2 && Math.abs(p.y - q.y) < tab / 2 + 11) clash.push(['a name on a circle', w, l, r, p.id, q.id]); }); });
}
ok('G2 the ring: left and right, first one highest', sides); ok('G2 no circle touches another, and no name a circle', clash.length === 0, clash);
const worst = []; let count = 0, onRing = 0;
for (const [w, h, [pl, pt, pr]] of WINS) for (const named of [0, 80]) {
  const { sign, tab } = sizesFor(false), g = ringFor(some(3, 3), sign, tab), reach = { x: g.radius + tab / 2, y: Math.max(...g.signs.map((p) => Math.abs(p.y))) + tab / 2, name: { left: named, right: named } }, size = { w: w >= 1600 ? 371 : 320, h: h >= 1000 ? 620 : 560 }, page = { left: pl, top: pt, right: pr, bottom: h };
  for (let x = 30; x < w; x += 90) for (let y = 30; y < h; y += 70) {
    const at = inside({ x, y }, w, h, sign / 2), b = boxAt(at, reach, size, { w, h }, page), top = b.top ?? h - b.bottom - Math.min(size.h, b.max), bottom = b.top === null ? h - b.bottom : b.top + Math.min(size.h, b.max); count += 1;
    const beside = b.side === 'left' || b.side === 'right';
    if (beside ? (b.side === 'left' ? b.left + size.w > at.x - reach.x - named : b.left < at.x + reach.x + named) : (b.side === 'above' ? bottom > at.y - reach.y : top < at.y + reach.y)) onRing += 1;
    const share = (s) => { const c = boxAt(at, reach, size, { w, h }, page, s); return s === 'left' || s === 'right' ? Math.max(0, Math.min(c.left + size.w, w) - Math.max(c.left, 0)) / size.w : Math.min(1, (c.max <= 160 ? 0 : c.max) / Math.min(size.h, h - 24)); };
    const shares = ['left', 'right', 'above', 'below'].map(share), mine = share(b.side); if (mine < Math.max(...shares) - 0.03) worst.push([w, h, x, y, b.side, mine, shares]);
    if (Math.max(...shares) >= 1 && (top < 0 || bottom > h + 1 || b.left < -1 || b.left + size.w > w + 1)) worst.push(['not whole', w, h, x, y, b]);
  }
}
ok(`G3 the box is never on the ring (${count} places)`, onRing === 0, onRing); ok('G3 it stands where most of it shows, and whole where that can be', worst.length === 0, worst.slice(0, 4));
const reach = { x: 87, y: 68, name: { left: 0, right: 0 } }, size = { w: 371, h: 620 }, win = { w: 2560, h: 1250 }, side = (x, y) => boxAt({ x, y }, reach, size, win, { left: 724, top: 90, right: 1836, bottom: 1250 }).side;
ok('G4 a tie goes away from her Page: right of it to the right, left of it to the left', side(2060, 625) === 'right' && side(500, 625) === 'left', [side(2060, 625), side(500, 625)]);
const kept = boxAt({ x: 2060, y: 625 }, reach, size, win, null, 'above').side, free = boxAt({ x: 2060, y: 625 }, reach, size, win, { left: 724, top: 90, right: 1836, bottom: 1250 }).side; ok('G5 it keeps its side when asked, and thinks again when not', kept === 'above' && free === 'right', [kept, free]);
const e = [inside({ x: -50, y: 5000 }, 1366, 768, 22), inside({ x: 400, y: 300 }, 1366, 768, 22), startAt(1366, 768, { left: 232, top: 90, right: 1134, bottom: 768 }, 22)]; ok('G6 whole in the window, and otherwise where she put it', e[0].x === 26 && e[0].y === 742 && e[1].x === 400 && e[1].y === 300 && e[2].x > 1134 && e[2].y < 742, e);
const starts = [[2560, 1250, 1836], [2048, 1152, 1536], [1366, 768, 1134], [1280, 590, 1090], [1024, 768, 960], [820, 1180, 800]].filter(([w, h, r]) => { const { sign, tab } = sizesFor(false), g = ringFor(some(3, 3), sign, tab), at = startAt(w, h, { left: w - r, top: 70, right: r, bottom: h }, sign / 2); return g.signs.some((p) => at.x + p.x + tab / 2 > w || at.y + p.y + tab / 2 > h); }); ok('G6 from where it starts every sign can be pressed, on every window', starts.length === 0, starts);
// where it is a few px short of room beside the ring it leans on the window's edge, and never onto the ring; from where it starts it stays under the top row (Fable, Dec 30, 8:49 am)
{ const { sign, tab } = sizesFor(false), g = ringFor(some(3, 3), sign, tab), reach = { x: g.radius + tab / 2, y: Math.max(...g.signs.map((p) => Math.abs(p.y))) + tab / 2, name: { left: 0, right: 0 } }, off = [];
  for (let short = 0; short <= 12; short += 1) for (const side of ['left', 'right']) { const x = side === 'right' ? 2560 - 371 - 12 - reach.x + short : 371 + 12 + reach.x - short, b = boxAt({ x, y: 625 }, reach, { w: 371, h: 620 }, { w: 2560, h: 1250 }, null, side); if (b.left < 0 || b.left + 371 > 2560 || (side === 'right' ? b.left < x + reach.x : b.left + 371 > x - reach.x)) off.push([side, short, b.left]); }
  ok('G7 up to 12 px short it leans on the window, off the ring', off.length === 0, off);
  const high = [[2560, 1250, 724, 1836, 440], [2048, 1152, 512, 1536, 374], [1920, 1080, 440, 1480, 360], [1536, 864, 260, 1270, 320], [1366, 768, 232, 1134, 320]].map(([w, h, l, r, wide]) => { const page = { left: l, top: 70, right: r, bottom: h }, at = startAt(w, h, page, sign / 2), most = h >= 1000 ? 620 : 560, tall = boxHigh(most, at, reach.y), b = boxAt(at, reach, { w: wide, h: tall }, { w, h }, page, null, 84, UNDER_TOP); return [w, b.side, b.top ?? h - b.bottom - Math.min(tall, b.max), tall]; });
  ok('G8 from where it starts it stands over the ring, its top under the top row', high.every(([, side, top, tall]) => side === 'above' && top >= UNDER_TOP - 1 && tall >= 420), high); }
console.log(`NOMAD-SIGN-PLACE-UNIT-DEC30 VERIFY: ${bad || n !== EXPECTED ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, ${EXPECTED} expected`); process.exitCode = bad || n !== EXPECTED ? 1 : 0;
