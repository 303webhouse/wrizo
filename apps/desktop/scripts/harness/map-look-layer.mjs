// HER MAP'S LOOK ON THE BOARD (MAPS; Fable, Dec 23, 7:47 pm: one worker for every look; "While it works the Board shows Machina's lines in the theme's colours, then the picture fades in over a third of a second; with
// reduced motion it changes at once"; 7:41 pm: "say what reliefOf costs on a runner slowed four times"). The real app, a real Board, a real worker.
//   P1  Machina's own look is its lines: no picture is made
//   P2  a look on her map: the lines stand first, the picture fades in over them in a third of a second, and the lines go from sight
//   P3  the picture is the look's: its own paper, laid over the whole land, under her Card, taking no press
//   P4  2D to 3D: the new picture takes the old one's place, and the lines do not come back between
//   P5  another land: its lines at once, never the old land's picture over it, then its own picture
//   P6  with reduced motion the picture comes at once, with no fade
//   P7  where the worker cannot start the lines stay, and nothing breaks
//   T   what it costs: the worker's time, and reliefOf on this machine slowed four times
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/map-look. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-look-layer.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-look');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

// the lands, rolled here, and the ground's arithmetic as a script the page can run (for the slowed measure)
const SRC = new URL('../../src/studio/', import.meta.url);
const js = (name) => ts.transpileModule(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const here = (() => { const m = { exports: {} }; new Function('require', 'module', 'exports', js('land/land'))(() => { throw new Error('no imports'); }, m, m.exports); return m.exports; })();
const LAND = here.hold(here.roll('coast', 9)), OTHER = here.hold(here.roll('islands', 4));
const GROUND = ['land/land', 'land/lines', 'map/field', 'map/ground'].filter((n) => fs.existsSync(new URL(`${n}.ts`, SRC)));
const groundScript = `(() => { const src = {${GROUND.map((n) => `${J(n)}: function (require, module, exports) {${js(n)}\n}`).join(',')}}; const seen = {};
  const load = (n) => { if (seen[n]) return seen[n].exports; const m = (seen[n] = { exports: {} }); const at = n.split('/').slice(0, -1);
    src[n]((p) => { const q = [...at]; for (const s of p.split('/')) { if (s === '..') q.pop(); else if (s !== '.') q.push(s); } return load(q.join('/')); }, m, m.exports); return m.exports; };
  window.__ground = { land: load('land/land'), ground: load('map/ground') }; return true; })()`;

await withHarness(async (app) => {
  const ev = (js_) => app.evalJs(js_);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const flush = () => ev('window.wrizoFlushNow?.(); null');

  const board = async ({ width, height, look, view }) => {
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(300);
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one's picture, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    const land = { held: LAND, at: '2026-04-01T00:00:00.000Z', ...(look ? { look } : {}), ...(view ? { view } : {}) };
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'ml-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [
        { id: 'ml-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at, land: ${J(land)} },
        { id: 'ml-card', kind: 'text', text: 'Varn', x: 0.42, y: 0.18, w: 0.16, h: 0.06, z: 1 },
      ] });
      W.wrizoFlushNow(); return null; })()`);
  };
  // the picture's coming, noted as it happens: what fades, over what
  const watch = () => ev(`(() => { window.__seen = []; window.__errors = window.__errors || []; if (window.__watch) window.__watch.disconnect();
    const note = () => { for (const c of document.querySelectorAll('canvas[data-map-look]')) { if (c.__noted) continue; c.__noted = 1; const a = c.getAnimations()[0], lines = document.querySelector('[data-map-land]');
      window.__seen.push({ look: c.dataset.mapLook, view: c.dataset.view, fade: a ? a.effect.getTiming().duration : 0, lines: lines ? Number(getComputedStyle(lines).opacity) : null }); } };
    window.__watch = new MutationObserver(note); window.__watch.observe(document.body, { childList: true, subtree: true }); note(); return null; })()`);
  const open = async () => { await ev("location.hash = '#/page/ml-b'; null"); await until("!!document.querySelector('.board-box[data-box-id=\"ml-card\"]') && !document.querySelector('.wz-splash') && Number(document.querySelector('[data-map-land]')?.dataset.painted || 0) > 0", 'the Board and its lines'); };
  // a field given as null is taken off the record, as a turn back to 2D takes off '3d'
  const patch = (change) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'ml-b'); window.__at = (window.__at || Date.parse('2030-01-01')) + 1000; const at = new Date(window.__at).toISOString();
    window.wrizoPatchEntry('ml-b', { boxes: e.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, updatedAt: at, land: Object.fromEntries(Object.entries({ ...b.land, ...${J(change)}, at }).filter(([, v]) => v !== null)) } : b)) }); window.wrizoFlushNow(); return null; })()`);
  const shown = (view) => until(`!!document.querySelector('canvas[data-map-look][data-shown="true"][data-view="${view}"]') && document.querySelectorAll('canvas[data-map-look]').length === 1`, `the ${view} picture`, 30000);
  const state = () => ev(`(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    const sheet = document.querySelector('.board-canvas'), lines = document.querySelector('[data-map-land]'), pics = [...document.querySelectorAll('canvas[data-map-look]')], p = pics[pics.length - 1], card = document.querySelector('.board-box[data-box-id="ml-card"]');
    let paper = null, colours = 0, under = null;
    if (p && p.width) { const d = p.getContext('2d').getImageData(0, 0, p.width, p.height).data; const i = 4 * (6 * p.width + Math.round(p.width / 2)); paper = [d[i], d[i + 1], d[i + 2], d[i + 3]]; const seen = new Set(); for (let k = 0; k < d.length; k += 4 * 97) seen.add((d[k] >> 4) * 256 + (d[k + 1] >> 4) * 16 + (d[k + 2] >> 4)); colours = seen.size; under = !!card && Number(getComputedStyle(card).zIndex) > Number(getComputedStyle(p).zIndex) && !!(p.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING); }
    return { sheet: sheet && R(sheet), lines: lines && { ...R(lines), opacity: Number(getComputedStyle(lines).opacity) }, pics: pics.length, pic: p && { ...R(p), look: p.dataset.mapLook, view: p.dataset.view, ms: Number(p.dataset.ms), px: p.width, py: p.height, press: getComputedStyle(p).pointerEvents, hidden: p.getAttribute('aria-hidden') }, paper, colours, under, seen: window.__seen }; })()`);

  await app.cdp('Runtime.enable');
  await board({ width: 1366, height: 768 });
  await watch(); await open(); await sleep(2500);
  const bare = await state();
  await shot('machina-lines-1366');
  ok('P1 Machina\'s own look is its lines: no picture is made', !!bare.lines && bare.lines.opacity === 1 && bare.pics === 0, bare);

  await board({ width: 1366, height: 768, look: 'ink' });
  await watch(); await open();
  const came = await shown('2d');
  await sleep(200);
  const ink = await state();
  await shot('machina-ink-2d-1366');
  ok('P2 the lines stand first, the picture fades in over a third of a second, and the lines go from sight', came && ink.seen.length === 1 && ink.seen[0].lines === 1 && ink.seen[0].fade === 330 && ink.lines.opacity === 0, { seen: ink.seen, lines: ink.lines });
  ok('P3 the picture is the look\'s: its own paper, over the whole land, under her Card, taking no press',
    !!ink.pic && ink.pic.look === 'ink' && !!ink.paper && ink.paper[0] > 225 && ink.paper[1] > 218 && ink.paper[2] > 200 && ink.paper[3] === 255 && ink.colours > 12 && ink.under === true && ink.pic.press === 'none' && ink.pic.hidden === 'true'
    && Math.abs(ink.pic.w - ink.lines.w) <= 1 && Math.abs(ink.pic.h - ink.lines.h) <= 1 && Math.abs(ink.pic.l - ink.sheet.l) <= 1 && ink.pic.px >= ink.pic.w, ink);

  await watch();
  await patch({ view: '3d' });
  const up = await shown('3d');
  await sleep(200);
  const three = await state();
  await shot('machina-ink-3d-1366');
  ok('P4 to 3D the new picture takes the old one\'s place, and the lines do not come back between', up && three.pic.view === '3d' && three.seen.some((s) => s.view === '3d' && s.lines === 0) && three.lines.opacity === 0 && three.pics === 1, { seen: three.seen, pics: three.pics, lines: three.lines });

  await watch();
  await patch({ held: OTHER });
  const lines = await until("Number(getComputedStyle(document.querySelector('[data-map-land]')).opacity) === 1", 'the new land\'s lines', 5000);
  const between = await state();
  const after = await shown('3d');
  await sleep(200);
  const next = await state();
  await shot('machina-ink-3d-other-1366');
  ok('P5 another land: its lines at once, never the old land\'s picture over it, then its own', lines && between.pics === 0 && after && next.lines.opacity === 0 && next.pics === 1, { between: { pics: between.pics, opacity: between.lines.opacity }, next: next.pic });

  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await watch();
  await patch({ view: null });
  const flat = await shown('2d');
  const calm = await state();
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  ok('P6 with reduced motion the picture comes at once, with no fade', flat && calm.seen.some((s) => s.view === '2d' && s.fade === 0), calm.seen);

  await board({ width: 1366, height: 768, look: 'ink' });
  await ev("window.__errors = []; window.addEventListener('error', (e) => window.__errors.push(String(e.message))); window.addEventListener('unhandledrejection', (e) => window.__errors.push(String(e.reason))); window.Worker = class { constructor() { throw new Error('no workers here'); } }; null");
  await open(); await sleep(3000);
  const none = await state(), errors = await ev('window.__errors');
  ok('P7 where the worker cannot start the lines stay, and nothing breaks', none.pics === 0 && none.lines.opacity === 1 && errors.length === 0, { pics: none.pics, opacity: none.lines.opacity, errors });

  // what it costs: the worker's own time at both sizes, and reliefOf on the page slowed four times
  await board({ width: 2560, height: 1250, look: 'ink', view: '3d' });
  await watch(); await open();
  const big = await shown('3d');
  await sleep(300);
  const wide = await state();
  await shot('machina-ink-3d-2560');
  ok('T the picture at 2560 × 1250 comes', big && !!wide.pic, wide.pic);
  console.log(`MAP-LAYER-MS worker: ink 2d ${ink.pic?.ms} ms at ${ink.pic?.px}×${ink.pic?.py} (1366), 3d ${three.pic?.ms} ms with the ground kept, 3d another land ${next.pic?.ms} ms; 3d ${wide.pic?.ms} ms at ${wide.pic?.px}×${wide.pic?.py} (2560, first picture)`);
  await ev(groundScript);
  await app.cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
  const slow = await ev(`(() => { const { land, ground } = window.__ground, ms = []; for (const held of [${J(LAND)}, ${J(OTHER)}, ${J(LAND)}]) { const l = land.read(held), t = performance.now(); ground.reliefOf(l); ms.push(Math.round(performance.now() - t)); } return ms; })()`);
  await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  const fast = await ev(`(() => { const { land, ground } = window.__ground, ms = []; for (const held of [${J(LAND)}, ${J(OTHER)}, ${J(LAND)}]) { const l = land.read(held), t = performance.now(); ground.reliefOf(l); ms.push(Math.round(performance.now() - t)); } return ms; })()`);
  console.log(`MAP-LAYER-MS reliefOf: ${slow.join(', ')} ms slowed four times; ${fast.join(', ')} ms not slowed (on the page's thread; the worker does it off it)`);
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-LOOK-LAYER PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(fails === 0 ? `\nMAP-LOOK-LAYER VERIFY: PASS (${checks.length} checks)` : `\nMAP-LOOK-LAYER VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
