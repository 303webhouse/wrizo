// A PLACE ON THE LAND IS A SIGN AND A NAME, on screen (PRESETS-B; terrain-build-brief-dec23.md, part F; the rules are place-signs-unit.mjs). Machina:
//   B1  on a Map Board with a kept land, each Place Card on it is a sign whose middle is the Card's x, y, with its name beside it; a plain Card stays a Card; words 16 px at 2560 and 12 at 1366
//   B2  a drag moves it, and the Card's own x, y are what is saved; nothing else about it changes
//   B3  Tab reaches it, it says its name and its Size, and Enter opens the Card
//   B4  in the World room: one press opens the Card in the Timeline's place; zoomed in, its words keep their size
//   B5  zoomed out (part C): a tower loses its name and is a dot, the town keeps its name, at its own size
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/place-signs.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, W, H, SEA } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const z = new Uint8Array(land.W * land.H);
for (let y = 0; y < land.H; y += 1) for (let x = 0; x < land.W; x += 1) z[y * land.W + x] = x < land.W * 0.7 ? land.SEA + 30 : land.SEA - 30;
const held = land.hold({ shape: 'coast', side: 'east', z });

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;
const WANT = 5;
const T = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
  const drag = async (from, to) => { await app.mouseMove(from.x, from.y); await app.mouseDown(from.x, from.y); await sleep(80); for (let i = 1; i <= 4; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(from.x + (to.x - from.x) * i / 4), y: Math.round(from.y + (to.y - from.y) * i / 4), button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(60); } await app.mouseUp(to.x, to.y); await sleep(900); };
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(900); };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.2, y: 0.2, w: 0.14, h: 0.08, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const boxes = [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held, at: T }, updatedAt: T },
    def('studio-place', 'Place', [{ id: 'size', name: 'Size', type: 'text' }]),
    card('varn', 'Varn\nThe harbour town.', { cardKind: 'studio-place', fields: { size: 'town' }, x: 0.3, y: 0.2 }),
    card('tern', 'Tern Light', { cardKind: 'studio-place', fields: { size: 'tower' }, x: 0.66, y: 0.35 }),
    card('note', 'Ships come at noon.', { x: 0.1, y: 0.45 })];

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
  await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
  await q("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    const page = (e) => window.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' });
    page({ id: 'page-road', text: 'The harbour book.' }); page({ id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J(boxes)} });
    window.wrizoFlushNow(); return null; })()`);
  await sleep(400);
  await q("location.hash = '#/page/board-map'"); await waitSoft("!!document.querySelector('[data-box-id=\"varn\"][data-sign] .wz-place-name')", 'the signs'); await sleep(1200);
  const look = (scope) => q(`(() => { const canvas = document.querySelector(${J(scope)}); const c = canvas.getBoundingClientRect(); const s = c.width / canvas.offsetWidth; return { signs: [...canvas.querySelectorAll('[data-sign]')].map((b) => { const id = b.dataset.boxId ?? b.dataset.splitBox; const r = b.getBoundingClientRect(), n = b.querySelector('.wz-place-name'); const a = window.wrizoStoredBoxes('board-map').find((x) => x.id === id); return { id, kind: b.dataset.sign, off: [Math.round((r.left + r.width / 2 - c.left) / s - a.x * canvas.offsetWidth), Math.round((r.top + r.height / 2 - c.top) / s - a.y * canvas.offsetWidth)], font: n ? Math.round(parseFloat(getComputedStyle(n).fontSize) * s * 10) / 10 : null, name: n?.textContent ?? null, label: b.getAttribute('aria-label') }; }), plain: !!canvas.querySelector('[data-box-id="note"]:not([data-sign]), [data-split-box="note"]:not([data-sign])') }; })()`);
  const big = await look('.board-canvas');
  await shot('signs-board-2560');
  await app.emulateDpr(1, 1366, 768); await sleep(1500);
  const small = await look('.board-canvas');
  await shot('signs-board-1366');
  const fontsOf = (v) => v.signs.map((s) => s.font);
  ok('B1: each Place Card on the land is a sign on its own x, y with its name beside it; a plain Card stays a Card; 16 px at 2560, 12 at 1366', J(big.signs.map((s) => [s.id, s.kind, s.name])) === J([['varn', 'town', 'Varn'], ['tern', 'tower', 'Tern Light']]) && big.signs.every((s) => Math.abs(s.off[0]) <= 2 && Math.abs(s.off[1]) <= 2) && big.plain && fontsOf(big).every((f) => Math.abs(f - 16) < 0.8) && fontsOf(small).every((f) => Math.abs(f - 12) < 0.8), J({ big, small: fontsOf(small) }));
  await app.emulateDpr(1, 2560, 1250); await sleep(1500);

  const was = await q("window.wrizoStoredBoxes('board-map').find((b) => b.id === 'varn')");
  const at = await q("(() => { const r = document.querySelector('[data-box-id=\"varn\"] .wz-place-sign').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  // a Map opens with its pen in her hand (TUTOR-B): Escape puts it away, and the Cards are hers to move again
  const onTop = () => q(`document.elementFromPoint(${at.x}, ${at.y})?.closest('.board-box')?.dataset.boxId ?? document.elementFromPoint(${at.x}, ${at.y})?.className ?? null`);
  for (let i = 0; i < 2 && (await onTop()) !== 'varn'; i += 1) { await app.key('Escape'); await sleep(700); }
  const under = await onTop();
  await drag(at, { x: at.x + 120, y: at.y + 60 });  await sleep(2500);   // the Board saves at her pause
  const now = await q("(window.wrizoFlushNow(), window.wrizoStoredBoxes('board-map').find((b) => b.id === 'varn'))");
  const same = (b) => J({ ...b, x: 0, y: 0, updatedAt: '' });
  ok('B2: a drag moves it, and only its x, y change', under === 'varn' && now.x > was.x && now.y > was.y && same(now) === same(was), J({ under, was: [was.x, was.y], now: [now.x, now.y] }));
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(600);

  await q("document.querySelector('[data-box-id=\"tern\"][data-sign]').focus(); null");
  const focused = await q("({ on: document.activeElement?.dataset.boxId ?? null, says: document.activeElement?.getAttribute('aria-label') ?? null, tab: document.activeElement?.tabIndex })");
  await app.key('Enter'); await sleep(900);
  // SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in its own field). The old line:
  //> const opened = await q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"] .board-popup-editor'); return d ? d.textContent : null; })()");
  const opened = await q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"] .board-popup-editor'); const n = document.querySelector('.board-popup [data-note-name]'); return d ? (n ? n.value : '') + ' ' + d.textContent : null; })()");
  ok('B3: Tab reaches it, it says its name and Size, and Enter opens the Card', focused.on === 'tern' && focused.tab === 0 && focused.says === 'Tern Light, tower' && /Tern Light/.test(opened ?? ''), J({ focused, opened }));
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(900);

  await q("location.hash = '#/page/page-road'"); await waitSoft("!!document.querySelector('[data-world-door]')", 'the door'); await sleep(900);
  const door = await q("(() => { const r = document.querySelector('[data-world-door]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  await press(door);
  await waitSoft("!!document.querySelector('.wz-world [data-sign] .wz-place-name')", 'the room\'s signs'); await sleep(1200);
  await shot('signs-room-2560');
  const room = await look('.wz-world .board-canvas');
  const t = await q("(() => { const r = document.querySelector('.wz-world [data-split-box=\"tern\"] .wz-place-sign').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  await press(t);
  // SUCCESSOR (FIX, Jan 1: L137's World room has one list panel at the Map's right, where a Card opens). The old line:
  //> const roomOpen = await q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"]'); const p = document.querySelector('[data-world-panel=\"timeline\"]'); if (!d || !p) return null; const a = d.getBoundingClientRect(), b = p.getBoundingClientRect(); return { inTimeline: Math.abs(a.left - b.left) <= 2, words: d.querySelector('.board-popup-editor')?.textContent }; })()");
  const roomOpen = await q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"]'); const p = document.querySelector('[data-world-panel]:not([data-world-panel=\"map\"])'); if (!d || !p) return null; const a = d.getBoundingClientRect(), b = p.getBoundingClientRect(); return { inTimeline: Math.abs(a.left - b.left) <= 2, words: d.querySelector('.board-popup-editor')?.textContent }; })()");
  await q("document.querySelector('[data-world-close]')?.click(); null"); await sleep(600);
  await q("document.querySelector('.wz-world [data-split-zoom=\"in\"]').click(); null"); await sleep(900);
  const zoomed = await look('.wz-world .board-canvas');
  await shot('signs-room-zoomed');
  // SUCCESSOR (FIX, Jan 1: the same). The old line:
  //> ok('B4: in the room one press opens the Card in the Timeline\'s place; zoomed in, the words keep their size', room.signs.length === 2 && !!roomOpen && roomOpen.inTimeline && /Tern Light/.test(roomOpen.words ?? '') && zoomed.signs.every((s) => Math.abs(s.font - 16) < 0.8), J({ room: fontsOf(room), roomOpen, zoomed: fontsOf(zoomed) }));
  ok('B4: in the room one press opens the Card in the list\'s place; zoomed in, the words keep their size', room.signs.length === 2 && !!roomOpen && roomOpen.inTimeline && /Tern Light/.test(roomOpen.words ?? '') && zoomed.signs.every((s) => Math.abs(s.font - 16) < 0.8), J({ room: fontsOf(room), roomOpen, zoomed: fontsOf(zoomed) }));
  // zoomed out to the Board's third step and below: MOBILE-B's plan says which names stand and which places are dots
  for (let i = 0; i < 3; i += 1) { await q("document.querySelector('.wz-world [data-split-zoom=\"out\"]').click(); null"); await sleep(500); }
  await sleep(900);
  const scale = await q("Number(document.querySelector('.wz-world [data-split-board]').dataset.scale)");
  const far = await look('.wz-world .board-canvas');
  const marks = await q("Object.fromEntries([...document.querySelectorAll('.wz-world [data-sign]')].map((b) => [b.dataset.splitBox, b.querySelectorAll('.wz-place-sign rect').length]))");
  await shot('signs-room-out');
  const byId = Object.fromEntries(far.signs.map((s) => [s.id, s]));
  // PARKED (Fable, Dec 24, L117: the World's map opens whole, and whole is as far out as it goes: .782 at this size). As it stood:
  //>ok('B5: zoomed out, the tower is a dot with no name and the town keeps its name, at its own size', scale <= 0.64 && byId.tern?.name === null && marks.tern === 1 && byId.varn?.name === 'Varn' && marks.varn === 6 && Math.abs(byId.varn.font - 16) < 0.8, J({ scale, far, marks }));
  ok('B5: zoomed out, the tower is a dot with no name and the town keeps its name, at its own size', scale <= 0.8 && byId.tern?.name === null && marks.tern === 1 && byId.varn?.name === 'Varn' && marks.varn === 6 && Math.abs(byId.varn.font - 16) < 0.8, J({ scale, far, marks }));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nPLACE-SIGNS VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
