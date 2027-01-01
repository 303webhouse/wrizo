// ARBOR'S RHIZOME, AS THE SPLASH DRAWS IT (Nick, Dec 31: "a lovely fluid animation to it instead of the herky-jerky sort of mechanical-looking rhizome that I'm still seeing. Also, when a rhizome hits its goal, all but a small part of it should disappear, and the new
// rhizome begins growing out from that small piece that's been left behind and should grow, on average, toward the opposite side of the screen. The current rhizome also glitches out when switching to Free Write from Draft").
//   U1  (no browser) the same seed draws the same rhizome; each lap after the first begins with the piece the one before left, standing near one side
//   U2  what is new ends, on average, well over on the other side from that piece, for forty seeds and three laps each
//   U3  no stem has a corner in it: no turn of more than 12 degrees between one short step and the next; every stem ends thinner than it began
//   U4  what shows only ever grows as her words do, every stem together, and is whole at the goal
//   L1  her words make it grow over many frames, a little at a time, never in one jump at the key; the canvas is not drawn again from nothing
//   L2  from Draft to Free Write the rhizome is where it was: every stem's two ends, to the pixel, and a hole stands where her words are now
//   L3  at the goal the whole of it rises in brass; then only the piece left behind stands, and the next words grow from it
//   L4  a frame of growth asks the page to lay itself out not once, and costs under 3 ms (median)
//   L5  with less motion asked for it is drawn at once, with no glide
// Run: node apps/desktop/scripts/harness/arbor-rhizome-dec31.mjs   (after build:web; on a runner, or a box turn on this machine)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { hand, sleep } from '../nomad-hand.mjs';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(require.resolve('vite'))('esbuild');
const made = await build({ entryPoints: [path.join(DESKTOP, 'src/arbor2/fluid.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const F = await import(`data:text/javascript;base64,${Buffer.from(made.outputFiles[0].text).toString('base64')}`);
const WORDS = 'the ferry came in late and nobody on the quay said so because saying so was how you got the men talking about the last time and Mara had no wish to hear it again not with the harbor ledger still open on the sill'.split(' ');
await hand('ARBOR-RHIZOME', 9, async (k) => {
  const same = (a, b) => JSON.stringify(a.stems.map((s) => [s.pts[0], s.total])) === JSON.stringify(b.stems.map((s) => [s.pts[0], s.total]));
  const seeds = Array.from({ length: 40 }, (_, i) => `seed-${i}`), W = F.ROOM.w;
  const again = F.growLap('seed-3', 1, 4); for (let i = 0; i < 30; i += 1) F.growLap(`other-${i}`, 0, 4);
  const pieces = seeds.map((s) => [0, 1, 2].map((v) => ({ was: F.growLap(s, v, 4), next: F.growLap(s, v + 1, 4) }))).flat();
  k.ok('U1 the same seed draws the same rhizome; a lap begins with the piece the one before left, near one side', same(again, F.growLap('seed-3', 1, 4)) && pieces.every(({ was, next }) => { const first = next.stems.filter((s) => s.to <= 0); const x = first[0].pts[first[0].pts.length - 1].x; return first.length === was.stub.stems.length && first[0].total < 260 && (was.stub.side < 0 ? x < W * 0.14 : x > W * 0.86); }), pieces.filter(({ next }) => next.stems.filter((s) => s.to <= 0)[0].total >= 260).length);
  const across = pieces.map(({ was, next }) => { const ends = next.stems.filter((s) => s.level === 0 && s.to > 0).map((s) => s.pts[s.pts.length - 1].x), mean = ends.reduce((a, b) => a + b, 0) / ends.length; return was.stub.side < 0 ? mean / W : 1 - mean / W; });
  k.ok('U2 what is new ends, on average, on the other side of the screen', across.every((x) => x > 0.58) && across.reduce((a, b) => a + b, 0) / across.length > 0.66, [Math.min(...across).toFixed(2), (across.reduce((a, b) => a + b, 0) / across.length).toFixed(2)]);
  let worst = 0, fat = 0;
  for (const { next } of pieces) for (const s of next.stems) { for (let i = 2; i < s.pts.length; i += 1) { const a = s.pts[i - 2], b = s.pts[i - 1], c = s.pts[i]; if (Math.hypot(b.x - a.x, b.y - a.y) < 0.5 || Math.hypot(c.x - b.x, c.y - b.y) < 0.5) continue; let d = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; worst = Math.max(worst, Math.abs(d) * 180 / Math.PI); } if (F.widthAt(s, s.total) > F.widthAt(s, 0)) fat += 1; }
  k.ok('U3 no corner in any stem, and each ends thinner than it began', worst < 12 && fat === 0, { worst: worst.toFixed(1), fat });
  const lap = F.growLap('seed-5', 1, 4); let grew = true, last = null; for (let p = 0; p <= 1.0001; p += 0.02) { const r = F.reaches(lap, Math.min(1, p)); if (last && r.some((x, i) => x < last[i] - 1e-9)) grew = false; last = r; }
  const half = F.reaches(lap, 0.5).filter((x, i) => lap.stems[i].level === 0 && lap.stems[i].to > 0);
  k.ok('U4 it only ever grows, its long stems together, and is whole at the goal', grew && last.every((x) => x === 1) && half.every((x) => x > 0.2), { grew, whole: last.every((x) => x === 1), half: half.map((x) => x.toFixed(2)) });

  const say = () => k.ev('window.wrizoRhizome?.() ?? null');
  // at rest: what shows has come all the way to what her words have earned (its last part of a percent takes seconds)
  const still = async () => { let r = await say(); for (let i = 0; i < 60 && r && r.shown !== r.target; i += 1) { await sleep(150); r = await say(); } return r; };
  const type = async (from, to, gap = 12) => { for (const w of WORDS.slice(from, to)) { await k.app.typeKeys(`${w} `); await sleep(gap); } };
  await k.window(1536, 864, 1); await k.fresh();
  await k.ev("window.wrizoTheme.set('plateau'); localStorage.setItem('wrizo-writing-settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'), progress: 'words', progressStyle: 'rhizome' })); window.wrizoSetWritingGoal({ n: 24, unit: 'words' }); null"); await sleep(400);
  const id = await k.ev("window.wrizoCreateJournalPage({ text: 'The harbor at night' }).id");
  await k.go(id, { theme: 'plateau' });
  await k.ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()");
  await type(0, 1); await sleep(1200);
  // L1: what shows, frame by frame, as three words come
  await k.ev("window.__seen = []; (() => { const t0 = performance.now(); const on = () => { const r = window.wrizoRhizome?.(); if (r) window.__seen.push([Math.round(performance.now() - t0), r.shown, r.whole]); if (performance.now() - t0 < 2600) requestAnimationFrame(on); }; on(); })(); null");
  const w0 = (await say())?.whole; await type(1, 4); await sleep(2700);
  const seen = await k.ev('window.__seen'), steps = seen.slice(1).map((x, i) => x[1] - seen[i][1]), moving = steps.filter((d) => d > 1e-5), end = await say();
  k.ok('L1 three words grow it over many frames, no step more than a third of the way, nothing drawn again', moving.length >= 12 && Math.max(...steps) < (end.shown - seen[0][1]) * 0.34 && end.whole === w0 && Math.abs(end.shown - end.target) < 0.01, { frames: moving.length, most: Math.max(...steps).toFixed(4), from: seen[0][1], to: end.shown, whole: [w0, end.whole] });
  // L2: Draft to Free Write
  await type(4, 12); await sleep(2600);
  const before = await still();
  await k.ev("[...document.querySelectorAll('.desk-mode-tab')].find((b) => /free write/i.test(b.textContent)).click(); null"); await sleep(1600);
  const after = await still(), moved = after ? Math.max(...after.stems.map((s, i) => Math.max(Math.abs(s.x0 - before.stems[i].x0), Math.abs(s.y0 - before.stems[i].y0), Math.abs(s.x1 - before.stems[i].x1), Math.abs(s.y1 - before.stems[i].y1)))) : null;
  const hole = await k.ev("(() => { const e = document.querySelector('.arbor2-fluid'); return e ? { waits: e.hasAttribute('data-waits'), mask: getComputedStyle(e).maskImage.slice(0, 9), at: Number(getComputedStyle(e.firstChild).opacity) } : null; })()");
  k.ok('L2 from Draft to Free Write every stem is where it was, and a hole stands for her words', after && after.stems.length === before.stems.length && moved < 0.5 && hole && !hole.waits && hole.mask === 'url("blob' && hole.at > 0.3, { moved, hole });
  await k.shot('free-write');
  // L3: the goal
  await k.ev("document.querySelector('.forward-only-editor')?.focus(); null"); await type(12, 22, 20);
  let brass = null; for (let i = 0; i < 40 && !brass; i += 1) { brass = await k.ev("(() => { const f = document.querySelector('.arbor2-fluid-flash'); return f ? { state: f.dataset.flash } : null; })()"); await sleep(60); }
  await sleep(1500); const going = await say(); await k.shot('the-brass-goes');
  await sleep(2600); const left = await say();
  await type(22, 30); await sleep(2200); const next = await say(); await k.shot('the-next');
  k.ok('L3 the whole rises in brass; then only the piece left behind stands, and her next words grow from it', brass && left && left.visit === 1 && left.stub >= 1 && left.stems.filter((s) => s.reach > 0.35).length <= left.stub + 2 && next.visit === 1 && next.shown > left.shown + 0.1, { brass, going: going && [going.visit, going.shown], left: left && [left.visit, left.shown, left.stub, left.stems.filter((s) => s.reach > 0.35).length], next: next && [next.visit, next.shown] });
  // L4: what a frame costs
  const cost = await k.ev("new Promise((done) => { const ms = []; let n = 0, was = -1; const on = () => { const r = window.wrizoRhizome?.(); if (r && r.frames !== was) { was = r.frames; ms.push(r.ms); } n += 1; if (n < 120) requestAnimationFrame(on); else { ms.sort((a, b) => a - b); done({ n: ms.length, mid: ms[Math.floor(ms.length / 2)] ?? 0 }); } }; document.querySelector('.forward-only-editor')?.focus(); document.execCommand('insertText', false, 'and the lamp was low '); on(); })");
  k.ok('L4 a frame of growth costs under 3 ms', cost.n > 4 && cost.mid < 3, cost);
  await k.app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const f0 = (await say()).frames; await type(30, 32); await sleep(500); const calmly = await say();
  await k.app.cdp('Emulation.setEmulatedMedia', { features: [] });
  k.ok('L5 with less motion asked for it is drawn at once', calmly.shown === calmly.target && calmly.frames - f0 <= 8, { frames: calmly.frames - f0, shown: calmly.shown, target: calmly.target });
});
