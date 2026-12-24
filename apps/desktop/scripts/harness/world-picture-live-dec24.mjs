// EXPORT: SAVE AS PICTURE IN THE EXPORT WINDOW (MAPS asked it, Dec 24: "one row in Export's window calling the same function"). The function and what it draws are MAPS' and theirs to check
// (map-save-picture-dec24.mjs); this checks the row.
//   P1  Your World lists a row under the Boards for her Map that keeps a land: "Save as Picture" with the file's name; a Map with no land has none
//   P2  a press says "Saving…", then writes a PNG 3000 x 1875 named for the Map and the day
//   P3  nothing of hers is written
//   P4  Escape closes to the same Page, its words and its caret
//   P0  every page and control was reached
// Run: node scripts/harness/world-picture-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const require = createRequire(import.meta.url);
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll, W, H, SEA } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['P1', 'P2', 'P3', 'P4', 'P0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-24T01:00:00.000Z';

const HELD = land.hold(land.roll('coast', 9));
const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.1, h: 0.05, z: 1, text, ...extra });
const PLACE = { id: 'kind-studio-place', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'studio-place', name: 'Place', fields: [{ id: 'size', name: 'Size', type: 'text' }] } };
const mapBoxes = (held) => [{ id: 'mm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, ...(held ? { land: { held, at: AT, look: 'ink' } } : {}) }, PLACE,
  card('varn', 'Varn', 0.62, 0.36, { cardKind: 'studio-place', fields: { size: 'town' } }), card('cold', 'THE COLD SEA #scale', 0.08, 0.55)];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const openWindow = async () => { if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); } return until("!!document.querySelector('[data-export-window] [data-export-way]')", 'the window'); };
  const toWorld = async () => { if (!(await openWindow())) unreached.push('window'); await press('[data-export-scope-pick="world"]', 900); return until("!!document.querySelector('[data-export-window] [data-export-board]')", 'her world'); };
  const stored = () => ev("(window.wrizoFlushNow(), JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => [e.id, e.updatedAt, JSON.stringify(e.boxes ?? null).length, (e.strokes ?? []).length]).sort()))");

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await ev('window.__was = 1; null'); await app.reload();
  await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road', 'creative'); const pid = p.id ?? p; W.wrizoSetProjectDrawer(pid, W.wrizoCreateDrawer('Salt Road').id);
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: 'Maren waited for Jory by the hook.', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'map', pageType: 'board', text: 'The Salt Road', boxes: ${J(mapBoxes(HELD))} }, 1);
    mk({ id: 'bare', pageType: 'board', text: 'An Empty Map', boxes: ${J(mapBoxes(''))} }, 2);
    W.wrizoPatchEntry('map', { strokes: [{ points: Array.from({ length: 16 }, (_, i) => ({ x: 0.3 + 0.02 * i, y: 0.3 + 0.002 * i })), tip: 'pen', nib: 'fine' }] });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme?.set('machina'); window.machina2Clock?.('23:00'); window.__byUrl = new Map(); window.__downs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); window.__byUrl.set(u, b); return u; }; HTMLAnchorElement.prototype.click = function () { window.__downs.push({ name: this.download, blob: window.__byUrl.get(this.href) }); }; null");

  await ev("location.hash = '#/page/ch-1'; null");
  if (!(await until("!!document.querySelector('[contenteditable=\"true\"]') && !document.querySelector('.wz-splash')", 'the chapter', 60000))) unreached.push('chapter');
  await sleep(900);
  await ev("(() => { const e = document.querySelector('[contenteditable=\"true\"]'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()");
  const before = await ev("({ hash: location.hash, words: document.querySelector('[contenteditable=\"true\"]').textContent })");
  const had = await stored();
  await toWorld();

  const rows = await ev("[...document.querySelectorAll('[data-export-window] [data-export-picture]')].map((b) => [b.dataset.exportPicture, b.textContent.trim(), b.parentElement.textContent.includes('The Salt Road · .png')])");
  await frame('world-picture-row-machina-2560');
  ok('P1 a row under the Boards for her Map that keeps a land, and only for it', J(rows) === J([['map', 'Save as Picture', true]]), rows);

  await press('[data-export-window] [data-export-picture="map"]', 60);
  const saying = await ev("document.querySelector('[data-export-window] [data-export-picture=\"map\"]')?.textContent.trim()");
  const done = await until('window.__downs.length > 0', 'the picture', 90000);
  const png = done ? await ev("(async () => { const d = window.__downs.pop(); if (!d?.blob) return null; const h = new DataView(await d.blob.slice(0, 24).arrayBuffer()); return { name: d.name, type: d.blob.type, sig: h.getUint32(0) === 0x89504e47, w: h.getUint32(16), h: h.getUint32(20) }; })()") : null;
  const day = await ev("(() => { const d = new Date(), two = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; })()");
  await sleep(600);
  const after = await ev("document.querySelector('[data-export-window] [data-export-picture=\"map\"]')?.textContent.trim()");
  ok('P2 it says "Saving…", then writes a PNG 3000 x 1875 named for the Map and the day', saying === 'Saving…' && !!png && png.sig && png.type === 'image/png' && png.w === 3000 && png.h === 1875 && png.name === `The Salt Road ${day}.png` && after === 'Save as Picture', { saying, png, after });
  ok('P3 nothing of hers is written', (await stored()) === had);

  await app.emulateDpr(1, 1366, 768); await sleep(500);
  await frame('world-picture-row-machina-1366');
  // (the harness's keyCombo makes a letter chord of it: Escape is pressed as it is)
  for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  await sleep(700);
  const back = await ev("({ open: !!document.querySelector('[data-export-window]'), hash: location.hash, words: document.querySelector('[contenteditable=\"true\"]')?.textContent, caret: !!getSelection().anchorNode && !!document.querySelector('[contenteditable=\"true\"]')?.contains(getSelection().anchorNode) })");
  ok('P4 Escape closes to the same Page, its words and its caret', !back.open && back.hash === before.hash && back.words === before.words && back.caret, { before, back });
  ok('P0 every page and control was reached', unreached.length === 0, unreached);
});

const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nWORLD-PICTURE-LIVE VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nWORLD-PICTURE-LIVE VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
