// MACHINA'S MAP STANDS UP (MAPS; Fable, Dec 24, 6:14 am: on the live app 3D lit up and the land stayed flat). Her own contour lines become sheets of card, stacked and lit from the upper left, in the worker.
//   M1  Machina, a Map in the theme's own look: 3D lays a picture over the lines, and 2D takes it away again
//   M2  the picture stands: inside the sheet's edge it is not the flat lines (the sea steps down, the sheets throw their shade)
//   M3  what is printed stays: the margin in the paper's colour with its letters, over the model
//   M4  on a dark page the model is Machina's night
//   M5  the small picture of Machina in the Look strip stands too
//   M6  Save as Picture in 3D saves the model; in 2D, her lines
//   M7  a land she drew herself stands too, and one of islands
// The pictures go to $RUNNER_TEMP/suite/map-machina-3d. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-machina-3d-dec24.mjs
// Verdict: `MAP-MACHINA-3D-DEC24 VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-machina-3d');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const SRC = new URL('../../src/studio/', import.meta.url);
const module_ = (name) => { const out = ts.transpileModule(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function('require', 'module', 'exports', out)(() => { throw new Error(`${name} imports`); }, m, m.exports); return m.exports; };
const L = module_('land/land');
// three lands: a coast, islands, and one of her own drawing (raised from open sea, with a lake flooded into it)
const drawnLand = () => {
  let land = { shape: 'drawn', side: 'west', z: new Uint8Array(L.W * L.H).fill(L.SEA - 30) };
  for (const [x, y, r] of [[0.3, 0.45, 0.17], [0.42, 0.55, 0.15], [0.55, 0.42, 0.13], [0.33, 0.38, 0.09], [0.31, 0.4, 0.06], [0.68, 0.66, 0.07], [0.31, 0.42, 0.05], [0.33, 0.44, 0.04]]) land = L.raise(land, x, y, r);
  for (let i = 0; i < 3; i += 1) land = L.raise(L.raise(land, 0.31, 0.4, 0.07), 0.36, 0.45, 0.05);
  return L.flood(L.flood(land, 0.52, 0.5, 0.045), 0.52, 0.5, 0.03);
};
const LANDS = { coast: L.hold(L.roll('coast', 9)), isles: L.hold(L.roll('islands', 4)), own: L.hold(drawnLand()) };
const card = (id, text, x, y, size) => ({ id, kind: 'text', text, x, y, w: 0.12, h: 0.05, z: 2, updatedAt: AT, cardKind: 'studio-place', fields: { size } });
const PLACES = [card('town', 'Saltmarsh Quay', 0.4, 0.2, 'town'), card('village', 'Hollin', 0.62, 0.42, 'village')];

// the file as the browser would have saved it: kept here instead of downloaded
const HOOK = `(() => { if (window.__pics) return true; window.__pics = []; const blobs = new Map(), make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { const u = make(o); blobs.set(u, o); return u; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download && /\\.png$/.test(this.download)) { window.__pics.push({ name: this.download, blob: blobs.get(this.href) }); return; } return click.call(this); }; return true; })()`;
// the dots of a canvas (or of a saved file), on a grid inside the sheet's edge, as luminances
const GRID = `const grid = (data, w, h) => { const out = []; for (let j = 0; j < 40; j += 1) for (let i = 0; i < 64; i += 1) { const x = Math.floor(w * (0.05 + 0.9 * (i + 0.5) / 64)), y = Math.floor(h * (0.06 + 0.88 * (j + 0.5) / 40)), k = (y * w + x) * 4; out.push(0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2]); } return out; };`;
const OF = (sel) => `(() => { ${GRID} const c = document.querySelector(${J(sel)}); if (!c) return null; return grid(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height); })()`;
const MARGIN = `(() => { const c = document.querySelector('canvas[data-map-look="machina"]'); if (!c) return null; const x = c.getContext('2d'), s = c.width / c.getBoundingClientRect().width;
  const paper = Array.from(x.getImageData(Math.round(8 * s), Math.round(c.height / 2 + 20 * s), 1, 1).data.slice(0, 3));
  const row = x.getImageData(0, 0, c.width, Math.round(20 * s)).data; let ink = 0; for (let k = 0; k < row.length; k += 4) if (0.2126 * row[k] + 0.7152 * row[k + 1] + 0.0722 * row[k + 2] < 160) ink += 1;
  return { paper, ink }; })()`;
const SAVED = (i) => `(async () => { ${GRID} const p = window.__pics[${i}]; if (!p) return null; const b = await createImageBitmap(p.blob), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d'); x.drawImage(b, 0, 0); return grid(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); })()`;
const apart = (a, b, by = 10) => (a && b && a.length === b.length ? a.filter((v, i) => Math.abs(v - b[i]) > by).length / a.length : -1);
const mean = (a) => (a ? a.reduce((s, v) => s + v, 0) / a.length : -1);

await withHarness(async (app) => {
  const q = (s) => app.evalJs(s);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const press = async (sel) => { const p = await q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(300); return true; };
  const clock = async (at) => { await q(`window.machina2Clock && window.machina2Clock('${at}'); null`); await sleep(900); };
  const standing = () => until('!!document.querySelector(\'canvas[data-map-look="machina"][data-view="3d"][data-shown="true"]\')', 'the standing picture', 40000);
  const lines = () => q("(() => { const c = document.querySelector('.board-canvas [data-map-land]'); return c ? { opacity: getComputedStyle(c).opacity, pictures: document.querySelectorAll('canvas[data-map-look]').length } : null; })()");

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one's picture, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await q('window.__was = 1; null');
  await app.reload();
  await until("!window.__was && document.readyState === 'complete' && !!window.wrizoCreateProject && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 'a new document', 45000);
  await q("window.wrizoTheme.set('machina'); null");
  await sleep(400);
  await q(`(() => { const W = window, at = '${AT}', set = W.wrizoCreateProject('Salt Road', 'creative');
    const meta = (land) => ({ id: 'mm-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at, land });
    for (const [id, held] of ${J(Object.entries(LANDS))}) W.wrizoCreateJournalPage({ id: 'mm-' + id, pageType: 'board', text: id, boxes: [meta({ held, at }), ...${J(PLACES)}], projectId: set.id, createdAt: at, origin: 'project', source: 'page' });
    W.wrizoFlushNow(); return set.id; })()`);
  await sleep(300);
  const open = async (id) => { await q("location.hash = '#/'; null"); await sleep(300); await q(`location.hash = '#/page/mm-${id}'; null`); await until("!!document.querySelector('.board-canvas [data-map-land]') && !document.querySelector('.wz-splash')", 'the Board'); await sleep(700); await q(HOOK); };
  await clock('12:00');
  await open('coast');
  await q(HOOK);
  const flat = await q(OF('.board-canvas [data-map-land]'));
  await shot('coast-2d-day');
  // ---- M1, M2, M3
  await press('[data-map-view="3d"]');
  const up = await standing();
  await sleep(500);
  const covered = await lines(), model = up ? await q(OF('canvas[data-map-look="machina"]')) : null;
  await shot('coast-3d-day');
  const moved = apart(flat, model), shades = model ? new Set(model.map((v) => Math.round(v / 3))).size : 0;
  ok('M2: the picture stands (not the flat lines)', moved > 0.25 && shades > 20, { moved, shades });
  const margin = up ? await q(MARGIN) : null;
  ok('M3: the margin keeps the paper and its letters over the model', !!margin && margin.paper.every((v) => v > 240) && margin.ink > 40, margin);
  // ---- M5: the strip's small picture
  await press('[data-map-look-door]');
  const small = await until('!!document.querySelector(\'[data-map-pick="theme"] canvas[data-drawn="machina 3d"]\')', 'the small model', 40000);
  const three = small ? await q(OF('[data-map-pick="theme"] canvas')) : null;
  await shot('coast-strip-3d');
  // ---- M6: saved standing
  const before = await q('window.__pics.length');
  await press('[data-map-save]');
  const got = await until(`window.__pics.length > ${before}`, 'the saved model', 60000);
  const savedUp = got ? await q(SAVED(before)) : null;
  if (got) fs.writeFileSync(path.join(OUT, 'saved-3d.png'), Buffer.from(await q(`(async () => new Promise((done) => { const f = new FileReader(); f.onload = () => done(String(f.result).split(',')[1]); f.readAsDataURL(window.__pics[${before}].blob); }))()`), 'base64'));
  await app.key('Escape'); await sleep(300);
  // ---- M1's other half: 2D takes it away
  await press('[data-map-view="2d"]');
  await sleep(900);
  const down = await lines();
  ok('M1: 3D lays a picture over the lines, and 2D takes it away', up && covered?.opacity === '0' && down?.opacity === '1' && down?.pictures === 0, { up, covered, down });
  await press('[data-map-look-door]');
  await until('!!document.querySelector(\'[data-map-pick="theme"] canvas[data-drawn="machina 2d"]\')', 'the small lines', 40000);
  const two = await q(OF('[data-map-pick="theme"] canvas'));
  ok('M5: Machina\'s small picture in the strip stands too', small && apart(two, three) > 0.2, { small, differs: apart(two, three) });
  const again = await q('window.__pics.length');
  await press('[data-map-save]');
  const gotFlat = await until(`window.__pics.length > ${again}`, 'the saved lines', 60000);
  const savedFlat = gotFlat ? await q(SAVED(again)) : null;
  await app.key('Escape'); await sleep(300);
  ok('M6: Save as Picture saves the model in 3D, and her lines in 2D', !!savedUp && apart(savedUp, savedFlat) > 0.25 && apart(savedUp, model, 24) < 0.2 && apart(savedFlat, flat, 24) < 0.2, { got, gotFlat, standing: apart(savedUp, savedFlat), likeModel: apart(savedUp, model, 24), likeLines: apart(savedFlat, flat, 24) });
  // ---- M4: a dark page
  // PARKED - SUPERSEDED (MAPS, Dec 24: the room's clock lights Machina's room, not the Map's sheet; her dark page is the page's tone). The originals, verbatim; their successors follow:
  // await press('[data-map-view="3d"]');
  // await standing();
  // await clock('23:00');
  // await sleep(2500);
  const tone = async (page) => { await q(`localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ page: '${page}' })); window.__was = 1; null`); await app.reload(); await until("!window.__was && document.readyState === 'complete' && !!window.wrizoTheme && !document.querySelector('.wz-splash')", `the page turned ${page}`, 45000); };
  await tone('dark');
  await open('coast');
  await press('[data-map-view="3d"]');
  await standing();
  await sleep(800);
  const night = await q(OF('canvas[data-map-look="machina"]'));
  await shot('coast-3d-night');
  ok('M4: on a dark page the model is Machina\'s night', !!night && mean(night) < 90 && mean(model) > 180, { night: mean(night), day: mean(model) });
  await tone('light');
  await open('coast');
  // ---- M7: islands, and a land she drew
  const others = {};
  for (const id of ['isles', 'own']) {
    await open(id);
    const was = await q(OF('.board-canvas [data-map-land]'));
    await press('[data-map-view="3d"]');
    const stood = await standing();
    await sleep(600);
    const now = stood ? await q(OF('canvas[data-map-look="machina"]')) : null;
    others[id] = { stood, moved: apart(was, now) };
    await shot(`${id}-3d-day`);
  }
  ok('M7: islands stand, and a land she drew herself', Object.values(others).every((o) => o.stood && o.moved > 0.1), others);
  // ---- at 1366 too, for the eye
  await app.emulateDpr(1, 1366, 768);
  await open('coast');
  await standing();
  await sleep(800);
  await shot('coast-3d-1366');
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 600)}]`}`); }
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-MACHINA-3D-DEC24 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(fails === 0 ? `\nMAP-MACHINA-3D-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nMAP-MACHINA-3D-DEC24 VERIFY: FAIL - ${fails}/${checks.length} failed`);
console.log(`pictures in ${OUT}`);
process.exit(fails === 0 && checks.length === 7 ? 0 : 1);
