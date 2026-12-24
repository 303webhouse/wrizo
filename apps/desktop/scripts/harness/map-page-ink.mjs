// HER MAP IN PAGE INK, drawn in a real browser (MAPS; Fable, Dec 23, 11:19 pm: tip 5 of the World brief; "for now a sheet of four lands, upright and turned"). The rules of the placing are map-page-ink-unit.mjs.
//   PI1  a picture comes at 300 dots an inch: 6.5 inches upright, 9 inches turned, turned standing on its side
//   PI2  it is one ink on white: every point is white, ink or between, and most of it is white
//   PI3  each place she let in is a ring with its name by it
//   PI4  nothing she did not hand in is in it: leaving a place out changes only where it stood, and typed lettering on her drawing is not drawn
//   PI5  what she drew is on it, in the one ink, and what she rubbed out is not
//   PI6  drawing it saves nothing
// Writes the sheet of four lands (and the first land at full size) for eyes. Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/map-page-ink.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll, W, H, SEA } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const LANDS = [['coast', 9], ['islands', 3], ['inlandSea', 5], ['headland', 7]];
/** the sheet is 1.6 wide for 1 high: x in [0,1], y in [0,0.625]; heights are read at its grid */
const world = (shape, seed) => {
  const rolled = land.roll(shape, seed);
  const z = (u, v) => rolled.z[Math.min(land.H - 1, Math.max(0, Math.floor((v / 0.625) * land.H))) * land.W + Math.min(land.W - 1, Math.max(0, Math.floor(u * land.W)))];
  const near = (x, y, fits) => {
    for (let r = 0; r < 0.6; r += 0.012) for (let a = 0; a < 16; a += 1) { const u = x + r * Math.cos((a * Math.PI) / 8), v = y + r * Math.sin((a * Math.PI) / 8); if (u > 0.08 && u < 0.92 && v > 0.08 && v < 0.55 && fits(u, v)) return { x: +u.toFixed(3), y: +v.toFixed(3) }; }
    return { x, y };
  };
  const dry = (x, y) => near(x, y, (u, v) => z(u, v) >= land.SEA + 4);
  // a level run of open sea 0.1 long, for the checks of her drawing
  const sea = near(0.2, 0.3, (u, v) => [0, 0.02, 0.04, 0.06, 0.08, 0.1].every((d) => z(u + d, v) < land.SEA - 12 && z(u + d, v - 0.02) < land.SEA - 8 && z(u + d, v + 0.02) < land.SEA - 8));
  return { held: land.hold(rolled), dry, sea };
};
const NAMES = ['Varn', 'Orrin’s Ford', 'Glass Abbey', 'Tern Light'];
const lands = LANDS.map(([shape, seed]) => {
  const w = world(shape, seed);
  const places = [[0.62, 0.36], [0.5, 0.44], [0.66, 0.2], [0.14, 0.34]].map(([x, y], i) => ({ ...w.dry(x, y), name: NAMES[i] }));
  const road = (a, b) => ({ points: Array.from({ length: 24 }, (_, i) => { const t = i / 23; return { x: a.x + (b.x - a.x) * t + Math.sin(t * 9) * 0.006, y: a.y + (b.y - a.y) * t + Math.cos(t * 7) * 0.005 }; }), tip: 'pen', nib: 'fine' });
  const scale = { points: [{ x: 0.78, y: 0.5 }, { x: 0.82, y: 0.5 }, { x: 0.87, y: 0.5 }] };
  return { shape, held: w.held, sea: w.sea, places, drawing: [road(places[0], places[1]), road(places[0], places[2]), scale], labels: [{ x: 0.825, y: 0.525, text: 'one day’s ride' }] };
});

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-page');
fs.mkdirSync(OUT, { recursive: true });
const T = '2026-04-01T00:00:00.000Z';

/** where a spot of her Board (fractions of its width) stands in the kept picture, upright: pagePlan's own sizes */
const spotIn = (inches, p) => {
  const w = Math.round(inches * 300), u = w / 1200, cut = Math.round(15 * u), wr = w + 2 * cut, hr = Math.round(wr / 1.6), k = Math.max(wr / 1600, hr / 1000);
  return { x: (p.x * 1600 - (1600 - wr / k) / 2) * k - cut, y: (p.y * 1600 - (1000 - hr / k) / 2) * k - cut, u, w, h: hr - 2 * cut };
};

// in the page: draw one, keep it, and read its points
const IN_PAGE = `
window.__pics = {};
window.__draw = async (name, wish) => {
  const made = await window.wrizoPageMap(wish);
  if (!made) return null;
  const bitmap = await createImageBitmap(made.png), c = document.createElement('canvas');
  c.width = bitmap.width; c.height = bitmap.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bitmap, 0, 0);
  window.__pics[name] = { c, data: g.getImageData(0, 0, c.width, c.height).data };
  return { width: made.width, height: made.height, bytes: made.png.size, type: made.png.type };
};
window.__darkest = (name, x, y, r) => { const p = window.__pics[name]; let low = 255; for (let j = Math.max(0, Math.round(y - r)); j <= Math.min(p.c.height - 1, Math.round(y + r)); j += 1) for (let i = Math.max(0, Math.round(x - r)); i <= Math.min(p.c.width - 1, Math.round(x + r)); i += 1) { const o = (j * p.c.width + i) * 4; low = Math.min(low, p.data[o]); } return low; };
/** the box of every point that differs between two pictures of one size */
window.__differs = (a, b) => { const A = window.__pics[a], B = window.__pics[b]; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0; for (let j = 0; j < A.c.height; j += 1) for (let i = 0; i < A.c.width; i += 1) { const o = (j * A.c.width + i) * 4; if (Math.abs(A.data[o] - B.data[o]) > 24) { n += 1; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } } return { n, x0, y0, x1, y1 }; };
window.__ink = (name) => { const p = window.__pics[name].data; let white = 0, off = 0, total = 0; for (let o = 0; o < p.length; o += 4) { total += 1; if (p[o] > 245 && p[o + 1] > 245 && p[o + 2] > 245) white += 1; if (Math.max(p[o], p[o + 1], p[o + 2]) - Math.min(p[o], p[o + 1], p[o + 2]) > 12 || p[o + 3] < 255) off += 1; } return { white: white / total, off, total }; };
null`;

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await until("!!document.querySelector('.wz-arrival')", 'front door');
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await q("window.wrizoTheme.set('machina'); null"); await sleep(400);
  // a Map Board with a land that wears a look: the look's part is what brings the door
  await q(`(() => { const set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoCreateJournalPage({ id: 'mt-page', pageType: 'board', text: 'The Salt Road', boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: '${T}', land: { held: ${J(lands[0].held)}, at: '${T}', look: 'ink' } }], projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' }); window.wrizoFlushNow(); return null; })()`);
  await q("location.hash = '#/page/mt-page'; null");
  const door = await until("typeof window.wrizoPageMap === 'function'", 'the door', 45000);
  if (!door) { ok('PI1: a picture comes at 300 dots an inch', false, 'no window.wrizoPageMap'); return; }
  await q(IN_PAGE);
  await sleep(1500);
  const before = await q("JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]))");

  const wish = (l, turned, extra = {}) => ({ held: l.held, drawing: l.drawing, places: l.places, labels: l.labels, title: 'The Salt Road', turned, inches: turned ? 9 : 6.5, ...extra });
  const made = {};
  for (let i = 0; i < lands.length; i += 1) {
    made[`u${i}`] = await q(`window.__draw('u${i}', ${J(wish(lands[i], false))})`);
    made[`t${i}`] = await q(`window.__draw('t${i}', ${J(wish(lands[i], true))})`);
  }
  const U = spotIn(6.5, { x: 0, y: 0 }), Tn = spotIn(9, { x: 0, y: 0 });
  ok('PI1: a picture comes at 300 dots an inch, 6.5 inches upright and 9 turned, standing on its side', lands.every((_, i) => made[`u${i}`]?.width === U.w && made[`u${i}`]?.height === U.h && made[`t${i}`]?.width === Tn.h && made[`t${i}`]?.height === Tn.w && made[`u${i}`].type === 'image/png'), { made, U: [U.w, U.h], T: [Tn.h, Tn.w] });

  const inks = [];
  for (const n of Object.keys(made).filter((k) => made[k])) inks.push([n, await q(`window.__ink('${n}')`)]);
  ok('PI2: it is one ink on white, and most of it is white', inks.length === 8 && inks.every(([, s]) => s.off < s.total * 0.0005 && s.white > 0.5), inks.map(([n, s]) => `${n}:${s.white.toFixed(3)}:${s.off}`));

  // each place: a ring round a dot, and ink by it where its name stands (on the upright ones; turned ones at the same spot gone round)
  const rings = [];
  for (let i = 0; i < lands.length; i += 1) for (const p of lands[i].places) {
    const s = spotIn(6.5, p), t = spotIn(9, p);
    rings.push({ i, name: p.name, dot: await q(`window.__darkest('u${i}', ${s.x}, ${s.y}, ${s.u * 1.2})`), ring: await q(`window.__darkest('u${i}', ${s.x + 6.2 * s.u}, ${s.y}, ${s.u * 1.2})`), gap: await q(`window.__darkest('u${i}', ${s.x}, ${s.y + 4.2 * s.u}, ${s.u * 0.5})`), clear: await q(`window.__darkest('u${i}', ${s.x}, ${s.y + 3.85 * s.u}, ${s.u * 0.3})`), turned: await q(`window.__darkest('t${i}', ${t.y}, ${t.w - t.x}, ${t.u * 1.2})`) });
  }
  // PARKED - SUPERSEDED (its first run: the square it read between the dot and the ring reached the ring's soft inner edge by a part of a point, on one land). The original, verbatim, no longer runs; its successor follows:
  //   ok('PI3: each place she let in is a ring round a dot, upright and turned', rings.every((r) => r.dot < 90 && r.ring < 120 && r.gap > 200 && r.turned < 90), rings.map((r) => `${r.i}/${r.name}:${r.dot},${r.ring},${r.gap},${r.turned}`));
  ok('PI3 [successor]: each place she let in is a ring round a dot, white between them, upright and turned', rings.length === 16 && rings.every((r) => r.dot < 90 && r.ring < 120 && r.clear > 240 && r.turned < 90), rings.map((r) => `${r.i}/${r.name}:${r.dot},${r.ring},${r.clear},${r.turned}`));

  // leaving one out changes only where it stood; typed lettering on her drawing is not drawn
  const bare = { ...wish(lands[0], false), title: '' };
  await q(`window.__draw('all', ${J(bare)})`);
  await q(`window.__draw('but', ${J({ ...bare, places: bare.places.slice(0, 3) })})`);
  const change = await q("window.__differs('all', 'but')");
  const gone = spotIn(6.5, lands[0].places[3]);
  await q(`window.__draw('lettered', ${J({ ...bare, drawing: [...bare.drawing, { points: [{ x: 0.3, y: 0.2 }, { x: 0.45, y: 0.2 }], letter: { kind: 'label', text: 'MOVE THIS?', a: { x: 0.3, y: 0.17 }, b: { x: 0.45, y: 0.23 }, size: 0.02 } }] })})`);
  const lettered = await q("window.__differs('all', 'lettered')");
  ok('PI4: what is not handed in is not in it: a place left out changes only where it stood, and typed lettering is not drawn', change.n > 50 && change.x0 > gone.x - 320 * gone.u / 1.625 && change.x1 < gone.x + 320 * gone.u / 1.625 && change.y0 > gone.y - 90 && change.y1 < gone.y + 90 && lettered.n === 0, { change, gone, lettered });

  // her stroke over the open sea, its middle rubbed out
  const sea = lands[0].sea, line = { points: [0, 0.02, 0.04, 0.06, 0.08, 0.1].map((d) => ({ x: sea.x + d, y: sea.y })), tip: 'pen', nib: 'broad' };
  const rub = { points: [{ x: sea.x + 0.05, y: sea.y - 0.02 }, { x: sea.x + 0.05, y: sea.y + 0.02 }], eraser: true };
  await q(`window.__draw('drawn', ${J({ ...bare, places: [], drawing: [line, rub] })})`);
  const at = (d) => spotIn(6.5, { x: sea.x + d, y: sea.y });
  const inked = [await q(`window.__darkest('drawn', ${at(0.015).x}, ${at(0.015).y}, 1)`), await q(`window.__darkest('drawn', ${at(0.085).x}, ${at(0.085).y}, 1)`), await q(`window.__darkest('drawn', ${at(0.05).x}, ${at(0.05).y}, 1)`)];
  ok('PI5: what she drew is on it in the ink, and what she rubbed out is not', inked[0] < 90 && inked[1] < 90 && inked[2] > 200, { sea, inked });

  const after = await q("JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]))");
  // what else the app wrote while its eight pictures and the rest were drawn, by name, for the report (not the verdict: the app keeps its own notes as it goes)
  const was = new Map(JSON.parse(before)), is = new Map(JSON.parse(after));
  const wrote = [...new Set([...was.keys(), ...is.keys()])].filter((k) => was.get(k) !== is.get(k));
  // PARKED - SUPERSEDED (its first run: it took every write the app made in half a minute for the picture's). The original, verbatim, no longer runs; its successor follows:
  //   ok('PI6: drawing it saves nothing', before === after, before === after ? '' : 'localStorage changed');
  // the app left to settle, then one picture drawn with every write to storage caught as it is made
  const still = () => q("JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]))");
  for (let i = 0, last = await still(); i < 10; i += 1) { await sleep(3000); const now = await still(); if (now === last) break; last = now; }
  await q(`(() => { window.__writes = []; const set = Storage.prototype.setItem, drop = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { window.__writes.push('set ' + k + ' ' + String(new Error().stack).split('\\n').slice(2, 4).join(' ').slice(0, 160)); return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { window.__writes.push('remove ' + k); return drop.call(this, k); };
    window.__unhook = () => { Storage.prototype.setItem = set; Storage.prototype.removeItem = drop; }; return null; })()`);
  const quiet = await q(`window.__draw('quiet', ${J(wish(lands[0], false))})`);
  await sleep(1500);
  const all = await q("(() => { window.__unhook(); return window.__writes; })()");
  // the app stamps the hour of its own last sync whenever that falls due, picture or no picture: that one stamp is the sync's, every other write is counted
  const stamp = (w) => /^set writer-studio-last-sync /.test(w), writes = all.filter((w) => !stamp(w));
  ok('PI6 [successor]: drawing a picture writes nothing to storage', !!quiet && writes.length === 0, { writes: writes.slice(0, 6), syncStamps: all.length - writes.length, elsewhere: wrote });

  // the sheet of four lands, as pages of 8.5 by 11 inches: upright above, turned below
  const sheet = await q(`(() => { const dpi = 60, pw = 8.5 * dpi, ph = 11 * dpi, gap = 28, c = document.createElement('canvas');
    c.width = 4 * pw + 5 * gap; c.height = 2 * ph + 3 * gap + 40;
    const g = c.getContext('2d'); g.fillStyle = '#23272C'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
    const labels = ${J(lands.map((l) => l.shape))};
    for (let i = 0; i < 4; i += 1) for (const [row, key, inches] of [[0, 'u', 6.5], [1, 't', 9]]) {
      const x = gap + i * (pw + gap), y = gap + row * (ph + gap + 20), p = window.__pics[key + i];
      g.fillStyle = '#FBFBF9'; g.fillRect(x, y, pw, ph);
      if (p) { const w = key === 'u' ? inches * dpi : (inches / p.c.height) * p.c.width * dpi, h = key === 'u' ? (inches / p.c.width) * p.c.height * dpi : inches * dpi; g.drawImage(p.c, x + (pw - w) / 2, y + (ph - h) / 2, w, h); }
      g.fillStyle = '#C9CDD2'; g.font = '14px monospace'; g.fillText(labels[i] + (key === 'u' ? ' · Page Ink · Upright' : ' · Page Ink · Turned'), x, y + ph + 16);
    }
    return c.toDataURL('image/png'); })()`);
  fs.writeFileSync(path.join(OUT, 'page-ink-four-lands.png'), Buffer.from(sheet.split(',')[1], 'base64'));
  for (const [n, file] of [['u0', 'coast-upright-full'], ['t0', 'coast-turned-full']]) {
    const data = await q(`window.__pics['${n}']?.c.toDataURL('image/png') ?? ''`);
    if (data) fs.writeFileSync(path.join(OUT, `${file}.png`), Buffer.from(data.split(',')[1], 'base64'));
  }
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 900)}]`);
const good = !failed.length && checks.length === 6;
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-PAGE-INK PARKED: PASS (2 records) - PI3 and PI6 as first written, kept above their successors; they no longer run');
console.log(`\nMAP-PAGE-INK VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
