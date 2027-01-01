// 2D, 3D AND LOOK ▾, AND THE STRIP (MAPS; Fable, Dec 23, 7:47 pm; map-looks-dec23.md). The real app, by real presses and a real pointer.
//   S1  a Board that keeps a land has 2D, 3D and Look by its zoom; a Board with none has not
//   S2  3D and 2D are kept with the map, and nothing else is changed; the Card stays as it was
//   S3  Look opens the strip over the top of the map: Follows the Theme first and chosen, then Ink and Wash, then the other themes' own - never the theme she is in - each with her land drawn small
//   S4  pointing at one tries it on and saves nothing; moving off puts hers back
//   S5  a press keeps it: the strip shuts, the look is on the map's record and stands after the app is opened again
//   S6  the strip shuts on Esc and on a press outside, and both leave the map as it was
//   S7  Follows the Theme takes the pick away
//   S8  in the World room the three stand in the Map's head, after its name, and the strip hangs over the map there
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/map-strip. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-looks-strip.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-strip');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const SRC = new URL('../../src/studio/', import.meta.url);
const js = (name) => ts.transpileModule(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const here = (() => { const m = { exports: {} }; new Function('require', 'module', 'exports', js('land/land'))(() => { throw new Error('no imports'); }, m, m.exports); return m.exports; })();
const LAND = here.hold(here.roll('coast', 9));
const has = (file) => fs.existsSync(new URL(`map/looks/${file}.ts`, SRC));
// what the strip should offer on this tree, in order, for each theme: her own theme's look is never offered again
const offered = (theme) => ['theme', 'ink', ...(has('chart') ? ['chart'] : []), ...(has('hex') ? ['hex'] : []), ...(theme !== 'plateau' && has('arbor') ? ['arbor'] : []), ...(theme !== 'flux' && has('flux') ? ['flux'] : []), ...(theme !== 'machina' ? ['machina'] : []), ...(theme !== 'nomad' && has('sand') ? ['sand'] : [])];

await withHarness(async (app) => {
  const q = (s) => app.evalJs(s);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const at = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(350); return true; };
  const point = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(200); return true; };
  const away = async () => { await app.mouseMove(8, 700); await sleep(500); };
  const stored = (id) => q(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); if (!e) return null; const m = e.boxes.find((b) => b.kind === 'board-meta'); const { at, ...land } = m.land || {}; return { land, rest: JSON.stringify(e.boxes.filter((b) => b !== m)), title: e.text }; })()`);
  // a choice reaches storage by the Board's own save, a moment after the press
  const soon = async (id, is) => { let v = null; for (let i = 0; i < 30; i += 1) { v = await stored(id); if (v && is(v)) return v; await sleep(200); } return v; };
  const picture = (look, view = '2d') => until(`!!document.querySelector('canvas[data-map-look="${look}"][data-view="${view}"][data-shown="true"]:not([data-plain])') && document.querySelectorAll('canvas[data-map-look]').length === 1`, `the ${look} picture`, 30000);
  const lines = () => until("document.querySelectorAll('canvas[data-map-look]').length === 0 && Number(getComputedStyle(document.querySelector('[data-map-land]')).opacity) === 1", 'the lines', 8000);
  const strip = () => q(`(() => { const s = document.querySelector('[data-map-strip]'); if (!s) return null; const R = (e) => e.getBoundingClientRect(); const map = s.parentElement, items = [...s.querySelectorAll('[data-map-pick]')];
    return { keys: items.map((b) => b.dataset.mapPick), checked: items.filter((b) => b.getAttribute('aria-checked') === 'true').map((b) => b.dataset.mapPick), names: items.map((b) => b.textContent.trim()),
      drawn: items.map((b) => { const c = b.querySelector('canvas'); if (!c.dataset.drawn) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const seen = new Set(); for (let k = 0; k < d.length; k += 4 * 13) seen.add((d[k] >> 4) * 256 + (d[k + 1] >> 4) * 16 + (d[k + 2] >> 4)); return seen.size; }),
      small: Math.round(R(items[0].querySelector('canvas')).width), top: Math.round(R(s).top - R(map).top), height: Math.round(R(s).height), wide: Math.round(R(map).width - R(s).width),
      left: Math.round(R(s).left - R(map).left), right: Math.round(R(map).right - R(s).right), menu: (() => { const parts = [...document.querySelectorAll('.wz-sliver[data-open="true"] :is(.wz-sliver-panel, .wz-sliver-grip)')]; return parts.length ? Math.max(0, Math.round(Math.max(...parts.map((e) => R(e).right)) - R(map).left)) : 0; })() }; })()`);   // the open menu with the tab that shuts it
  const drawn = () => until("[...document.querySelectorAll('[data-map-strip] canvas')].length > 1 && [...document.querySelectorAll('[data-map-strip] canvas')].every((c) => c.dataset.drawn)", 'the small pictures', 30000);

  const T = '2026-04-01T00:00:00.000Z';
  const LANDBOX = { held: LAND, at: T };
  const fresh = async (theme, { width = 1366, height = 768 } = {}) => {
    await app.emulateDpr(1, width, height);
    await app.goto('/');
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one's picture, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await q('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && !!window.wrizoCreateProject && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 'a new document', 45000);
    await q(`window.wrizoTheme.set('${theme}'); null`);
    await sleep(400);
    const drawer = await q(`(() => { const W = window, at = '${T}'; const d = W.wrizoCreateDrawer('The Salt Road'); const set = W.wrizoCreateProject('Salt Road', 'creative'); W.wrizoSetProjectDrawer(set.id, d.id);
      const page = (e) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: at, origin: 'project', source: 'page' });
      const meta = (land) => ({ id: 'ms-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at, ...(land ? { land } : {}) });
      page({ id: 'ms-page', text: 'The tide was early.' });
      page({ id: 'ms-board', pageType: 'board', text: 'Map', boxes: [meta(${J(LANDBOX)}), { id: 'ms-card', kind: 'text', text: 'Varn', x: 0.42, y: 0.36, w: 0.14, h: 0.06, z: 1 }] });
      const other = W.wrizoCreateProject('Other', 'creative');   // a map that keeps no land, outside the room
      W.wrizoCreateJournalPage({ id: 'ms-bare', pageType: 'board', text: 'Bare', boxes: [meta(null)], projectId: other.id, createdAt: at, origin: 'project', source: 'page' });
      W.wrizoFlushNow(); return d.id; })()`);
    await sleep(300);
    return drawer;
  };
  const open = async (id) => { await q("location.hash = '#/'; null"); await sleep(300); await q(`location.hash = '#/page/${id}'; null`); await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board'); await sleep(900); };

  // ---- the Board's own screen, in Machina ----
  await app.cdp('Runtime.enable');
  await q('window.__errors = []; null');
  await fresh('machina');
  await open('ms-bare');
  const bare = await q("!!document.querySelector('[data-map-looks]')");
  await open('ms-board');
  await q("window.__errors = []; window.addEventListener('error', (e) => window.__errors.push(String(e.message))); window.addEventListener('unhandledrejection', (e) => window.__errors.push(String(e.reason))); null");
  const has3 = await until("!!document.querySelector('[data-map-looks] [data-map-view=\"2d\"]') && !!document.querySelector('[data-map-looks] [data-map-view=\"3d\"]') && !!document.querySelector('[data-map-look-door]')", 'the three', 8000);
  const where = await q(`(() => { const R = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; };
    return { looks: R('[data-map-looks]'), zoom: R('.board-zoom'), ruler: R('[data-board-ruler]'), view: document.querySelector('[data-map-view="2d"]')?.getAttribute('aria-pressed') }; })()`);
  // PARKED (MAPS, Dec 25: on a Map the Ruler stands in the strip and the foot's is unseen, so the three stand where it was), verbatim:
  //>ok('S1: a Board with a land has 2D, 3D and Look by its zoom and ruler, clear of them; a Board with none has not', has3 && !bare && where.view === 'true' && !!where.looks && (!where.ruler || where.looks.l >= where.ruler.r), { has3, bare, where });
  const rulerSeen = await q("(() => { const e = document.querySelector('[data-board-ruler]'); return !!e && getComputedStyle(e).visibility !== 'hidden'; })()");
  ok('S1b: a Board with a land has 2D, 3D and Look by its zoom, clear of it and of the foot\'s Ruler where that is seen; a Board with none has not', has3 && !bare && where.view === 'true' && !!where.looks && !!where.zoom && where.looks.l >= where.zoom.r && (!rulerSeen || !where.ruler || where.looks.l >= where.ruler.r), { has3, bare, where, rulerSeen });

  const was = await stored('ms-board');
  await press('[data-map-view="3d"]');
  await until("document.querySelector('[data-map-view=\"3d\"]').getAttribute('aria-pressed') === 'true'", '3D chosen', 5000);
  const three = await soon('ms-board', (v) => v.land.view === '3d');
  await press('[data-map-view="2d"]');
  const two = await soon('ms-board', (v) => !('view' in v.land));
  ok('S2: 3D and 2D are kept with the map, and nothing else changes', three.land.view === '3d' && three.land.held === was.land.held && three.rest === was.rest && !('view' in two.land) && two.land.held === was.land.held && two.rest === was.rest && two.title === was.title, { was: was.land.view, three: three.land.view, two: Object.keys(two.land) });

  // under 1600 a Map that holds a land opens with its menu shut (Fable, Dec 24, 8:09 am): opened here, for S3 reads the strip beside the open menu
  // PARKED (MAPS, Dec 25, the menus joined: a Board in Machina has no handle and its row of looks stops before the two right squares; Fable, 9:22 am), verbatim:
  //>if (!(await q("!!document.querySelector('.wz-sliver[data-open=\"true\"]')"))) { await press('.wz-sliver-grip'); await sleep(700); }
  // one menu opened as she would: the Bring In square on the right
  await press('[data-board-edge="bring"]'); await sleep(700);
  await press('[data-map-look-door]');
  const opened = await drawn();
  const s = await strip();
  await shot('machina-strip-1366');
  // PARKED - SUPERSEDED (Fable, Dec 24, 12:40 am: the strip gives way to an open menu, so with the Map's own menu open it no longer spans the whole map). The original, verbatim, no longer runs; its successor follows:
  //   ok('S3: the strip over the top of the map - Follows the Theme first and chosen, then Ink and Wash, then the other themes\', never her own - each her land drawn small',
  //     opened && !!s && J(s.keys) === J(offered('machina')) && J(s.checked) === J(['theme']) && s.names[0] === 'Follows the Theme' && s.names[1] === 'Ink and Wash' && s.drawn.every((n) => n > 3) && s.small === 100 && Math.abs(s.top) <= 1 && s.wide >= 0 && s.wide <= 4 && s.height >= 100 && s.height <= 140, s);
  // PARKED (MAPS, Dec 25, the same), verbatim:
  //>ok('S3 [successor]: the strip over the top of the map, beside the open menu to the map\'s far edge - Follows the Theme first and chosen, then Ink and Wash, then the other themes\', never her own - each her land drawn small',
  //>opened && !!s && J(s.keys) === J(offered('machina')) && J(s.checked) === J(['theme']) && s.names[0] === 'Follows the Theme' && s.names[1] === 'Ink and Wash' && s.drawn.every((n) => n > 3) && s.small === 100 && Math.abs(s.top) <= 1 && s.right >= 0 && s.right <= 4 && s.left >= s.menu && s.left <= s.menu + 10 && s.height >= 100 && s.height <= 140, s);
  const room3b = await q(`(() => { const s = document.querySelector('[data-map-strip]'); if (!s) return null; const m = s.parentElement.getBoundingClientRect(), t = s.getBoundingClientRect();
    const lefts = [...document.querySelectorAll('.wz-edge-right, .wz-tutor-zone:has(> .wz-tutor-panel[data-open="true"]) > :is(.wz-tutor-panel, .wz-tutor-grip)')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.top < t.bottom && r.bottom > t.top && r.left < m.right).map((r) => r.left);
    return { panel: !!document.querySelector('.wz-tutor-panel[data-open="true"]'), gap: Math.round(Math.min(m.right, ...lefts) - t.right), inner: s.clientWidth, full: s.scrollWidth }; })()`);
  // PARKED (MAPS, Dec 25: beside a right menu at 1366 the row takes a second line, so that nothing has to be scrolled; Fable's strip-wraps), verbatim:
  //>ok('S3b: the strip over the top of the map, beside the open menu and before the Board\'s two squares - Follows the Theme first and chosen, then Ink and Wash, then the other themes\', never her own - each her land drawn small',
  //>opened && !!s && J(s.keys) === J(offered('machina')) && J(s.checked) === J(['theme']) && s.names[0] === 'Follows the Theme' && s.names[1] === 'Ink and Wash' && s.drawn.every((n) => n > 3) && s.small === 100 && Math.abs(s.top) <= 1 && !!room3b && room3b.panel && room3b.gap >= 0 && room3b.gap <= 8 && s.left >= s.menu && s.left <= s.menu + 10 && s.height >= 100 && s.height <= 140, { ...s, room: room3b });
  ok('S3c: the strip over the top of the map, beside the open menu and before the Board\'s two squares, on a second line where it must, with nothing to scroll - Follows the Theme first and chosen, then Ink and Wash, then the other themes\', never her own - each her land drawn small',
    opened && !!s && J(s.keys) === J(offered('machina')) && J(s.checked) === J(['theme']) && s.names[0] === 'Follows the Theme' && s.names[1] === 'Ink and Wash' && s.drawn.every((n) => n > 3) && s.small === 100 && Math.abs(s.top) <= 1 && !!room3b && room3b.panel && room3b.gap >= 0 && room3b.gap <= 8 && room3b.full <= room3b.inner + 1 && s.left >= s.menu && s.left <= s.menu + 10 && s.height >= 100 && s.height <= 320, { ...s, room: room3b });
  // the menu shut again by its lit square, and the strip as it was for what follows
  await app.key('Escape'); await sleep(400);
  if (await q("!!document.querySelector('.wz-tutor-panel[data-open=\"true\"]')")) { await press('[data-board-edge="bring"]'); await sleep(600); }
  await press('[data-map-look-door]');
  await drawn();

  const before = await stored('ms-board');
  await point('[data-map-pick="ink"]');
  const tried = await picture('ink');
  const during = await stored('ms-board');
  await shot('machina-strip-trying-ink-1366');
  await away();
  const back = await lines();
  ok('S4: pointing at one tries it on and saves nothing; moving off puts hers back', tried && back && J(during.land) === J(before.land) && during.rest === before.rest && !!(await strip()), { tried, back, during: during.land });

  await press('[data-map-pick="ink"]');
  const kept = await picture('ink');
  const picked = await soon('ms-board', (v) => v.land.look === 'ink');
  const shut = !(await strip());
  await app.reload();
  await until("document.readyState === 'complete' && !document.querySelector('.wz-splash') && !!document.querySelector('.board-canvas')", 'opened again', 45000);
  const again = await picture('ink');
  ok('S5: a press keeps it - the strip shuts, the look is on the map and stands after the app is opened again', kept && shut && picked.land.look === 'ink' && picked.land.held === before.land.held && picked.rest === before.rest && again, { picked: picked.land.look, shut, again });

  await press('[data-map-look-door]');
  await drawn();
  const chosen = (await strip())?.checked;
  await point('[data-map-pick="theme"]');
  await lines();
  await app.key('Escape'); await sleep(500);
  const esc = { gone: !(await strip()), ink: await picture('ink') };
  await press('[data-map-look-door]');
  await drawn();
  await app.mouseMove(900, 620); await app.mouseDown(900, 620); await sleep(40); await app.mouseUp(900, 620); await sleep(500);
  const outside = { gone: !(await strip()), ink: await picture('ink'), card: await q("!!document.querySelector('.board-popup')"), same: (await stored('ms-board')).rest === before.rest };   // and the press that shut it made no Card on her map (L119)
  ok('S6: Esc and a press outside shut the strip and leave the map as it was', J(chosen) === J(['ink']) && esc.gone && esc.ink && outside.gone && outside.ink && !outside.card && outside.same && (await stored('ms-board')).land.look === 'ink', { chosen, esc, outside });

  await press('[data-map-look-door]');
  await drawn();
  await press('[data-map-pick="theme"]');
  const bareAgain = await lines();
  const follows = await soon('ms-board', (v) => !('look' in v.land));
  ok('S7: Follows the Theme takes the pick away', bareAgain && !('look' in follows.land) && follows.land.held === before.land.held, { bareAgain, keys: Object.keys(follows.land), look: follows.land.look, same: follows.land.held === before.land.held, now: await q("({ n: document.querySelectorAll('canvas[data-map-look]').length, looks: [...document.querySelectorAll('canvas[data-map-look]')].map((c) => c.dataset.mapLook), op: getComputedStyle(document.querySelector('[data-map-land]')).opacity })") });
  const errors = await q('window.__errors || []');

  // ---- the World room, at 2560 ----
  await fresh('machina', { width: 2560, height: 1250 });
  await open('ms-page');
  await until("!!document.querySelector('[data-world-door]')", 'the door', 10000);
  await press('[data-world-door]');
  const room = await until("!!document.querySelector('[data-world][data-tier]') && !!document.querySelector('.wz-world-map [data-map-land]')", 'the room with its map', 20000);
  await until("!!document.querySelector('.wz-world-map > .wz-world-head > [data-map-looks]')", 'the three in the head', 8000);
  await sleep(600);
  const head = await q(`(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; };
    const h = document.querySelector('.wz-world-map > .wz-world-head'), looks = h?.querySelector('[data-map-looks]'), name = h?.querySelector('h2'), split = h?.querySelector('[data-world-split]'), zoom = document.querySelector('.wz-world-map .wz-split-board-zoom');
    return { head: h && R(h), looks: looks && R(looks), name: name && R(name), split: split && R(split), zoom: zoom && R(zoom), shown: zoom ? zoom.querySelectorAll('button').length : 0 }; })()`);
  await shot('machina-room-2560');
  await press('[data-map-look-door]');
  await drawn();
  const big = await strip();
  const bigFits = await q("(() => { const s = document.querySelector('[data-map-strip]'); return !!s && s.scrollWidth <= s.clientWidth + 1; })()");
  await shot('machina-room-strip-2560');
  await point('[data-map-pick="ink"]');
  const roomTried = await picture('ink');
  await shot('machina-room-trying-ink-2560');
  await press('[data-map-pick="ink"]');
  const roomKept = await soon('ms-board', (v) => v.land.look === 'ink');
  await press('[data-map-view="3d"]');
  const roomThree = await picture('ink', '3d');
  const roomView = await soon('ms-board', (v) => v.land.view === '3d');
  await shot('machina-room-ink-3d-2560');
  // SUCCESSOR (FIX, Jan 1: L137's room hides the Map's name; the looks and the split stand together in the head at the map's corner). Where the zoom stands is world-room E3's to hold. The old line:
  //> const h = head, ord = !!h.looks && !!h.name && h.looks.l > h.name.r && h.looks.l - h.name.r < 160 && (!h.zoom || h.looks.r < h.zoom.l) && (!h.split || h.looks.r < h.split.l) && h.looks.t >= h.head.t - 2 && h.looks.b <= h.head.b + 2;
  // SUCCESSOR (FIX, Jan 1: the zoom stands in the corner below the Map, not in its head (L137; Fable, Jan 1, 11:39)). The old line:
  //> const h = head, ord = !!h.looks && h.looks.l >= h.head.l - 2 && h.looks.r <= h.head.r + 2 && (!h.zoom || h.looks.r < h.zoom.l || h.zoom.b <= h.looks.t) && (!h.split || h.looks.r < h.split.l) && h.looks.t >= h.head.t - 2 && h.looks.b <= h.head.b + 2;
  const h = head, ord = !!h.looks && h.looks.l >= h.head.l - 2 && h.looks.r <= h.head.r + 2 && (!h.zoom || h.zoom.t >= h.head.b) && (!h.split || h.looks.r < h.split.l) && h.looks.t >= h.head.t - 2 && h.looks.b <= h.head.b + 2;
  // PARKED (MAPS, Dec 25: the room's map is narrower than the row, which takes a second line now so that nothing is past its end; Fable's strip-wraps), verbatim:
  //>ok('S8: in the World room they stand in the Map\'s head, after its name; the strip hangs over the map; a pick and 3D are kept',
  //>room && ord && !!big && J(big.keys) === J(offered('machina')) && big.small === 137 && Math.abs(big.top) <= 1 && big.height >= 140 && big.height <= 185 && roomTried && roomKept.land.look === 'ink' && roomThree && roomView.land.view === '3d', { head, big, roomKept: roomKept.land, roomThree, roomView: roomView.land });
  ok('S8b: in the World room they stand in the Map\'s head, after its name; the strip hangs over the map, on a second line where it must, with nothing to scroll; a pick and 3D are kept',
    room && ord && !!big && J(big.keys) === J(offered('machina')) && big.small === 137 && Math.abs(big.top) <= 1 && big.height >= 140 && big.height <= 330 && bigFits && roomTried && roomKept.land.look === 'ink' && roomThree && roomView.land.view === '3d', { head, big, bigFits, roomKept: roomKept.land, roomThree, roomView: roomView.land });

  // ---- another theme: her own theme's look is Follows, Machina's is offered ----
  await fresh('plateau');
  await open('ms-board');
  await press('[data-map-look-door]');
  await drawn();
  const arbor = await strip();
  await shot('arbor-strip-1366');
  await point('[data-map-pick="ink"]');
  await picture('ink');
  await shot('arbor-strip-trying-ink-1366');
  const all = errors.concat(await q('window.__errors || []'));
  ok('S9: in Arbor the strip offers Machina\'s and not Arbor\'s again; nothing was thrown', !!arbor && J(arbor.keys) === J(offered('plateau')) && J(arbor.checked) === J(['theme']) && all.length === 0, { arbor, errors: all });
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
// PARKED - SUPERSEDED (S3 above is parked now). The original, verbatim: if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-LOOKS-STRIP PARKED: PASS (0 records) - a new file; it parks nothing of its own');
// PARKED (MAPS, Dec 25, S3 [successor] parked above), verbatim: if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-LOOKS-STRIP PARKED: PASS (1 record) - S3 as first written, kept above its successor; it no longer runs');
// PARKED (MAPS, Dec 25, S1 and S3b parked above), verbatim: if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-LOOKS-STRIP PARKED: PASS (2 records) - S3 as first written and its first successor, kept above S3b; they no longer run');
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-LOOKS-STRIP PARKED: PASS (5 records) - S1, S3, S3 [successor], S3b and S8 as written, each kept above its successor; they no longer run');
console.log(fails === 0 ? `\nMAP-LOOKS-STRIP VERIFY: PASS (${checks.length} checks)` : `\nMAP-LOOKS-STRIP VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 && checks.length === 9 ? 0 : 1);
