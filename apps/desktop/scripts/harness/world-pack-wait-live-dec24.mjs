// EXPORT: YOUR WORLD WHILE HER MAP IS STILL BEING DRAWN (Dec 24). The pack draws her Map's picture before it can be shown or written; the drawing can take a while, so:
//   W1  the preview says it is drawing her map (never an empty pane)
//   W2  one press on Export, while it is still drawing, makes the file when the drawing is done, with her map in it
//   W3  once drawn, the preview shows the file's beginning with the picture, and the line is gone
//   W4  a Map Board she never named is described by her World's name (what its strap says), not "Map"
//   W0  every page and control was reached
// The drawing is held back 5 s here (the worker's message waits), so the press always lands while it draws.
// Run: node scripts/harness/world-pack-wait-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const require = createRequire(import.meta.url);
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-24T01:00:00.000Z';
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}

const HELD = land.hold(land.roll('coast', 9));
const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.1, h: 0.05, z: 1, text, ...extra });
const PLACE = { id: 'kind-studio-place', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'studio-place', name: 'Place', fields: [{ id: 'size', name: 'Size', type: 'text' }] } };
const BOXES = [{ id: 'mm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held: HELD, at: AT, look: 'ink' } }, PLACE,
  card('varn', 'Varn', 0.62, 0.36, { cardKind: 'studio-place', fields: { size: 'town' } })];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const preview = () => ev("(() => { const p = document.querySelector('[data-export-window] [data-export-preview]'); return p ? { words: p.textContent.trim(), sheet: !!p.querySelector('[data-export-sheet=\"docx\"]'), pictured: !!p.querySelector('img[src]') } : null; })()");

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await ev('window.__was = 1; null'); await app.reload();
  await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road', 'creative'); const pid = p.id ?? p; W.wrizoSetProjectDrawer(pid, W.wrizoCreateDrawer('Salt Road').id);
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: 'Maren waited for Jory by the hook.', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'map', pageType: 'board', text: 'Map', boxes: ${J(BOXES)} }, 1);
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme?.set('machina'); window.machina2Clock?.('23:00'); window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (...a) { setTimeout(() => post.apply(this, a), 5000); }; null");

  await ev("location.hash = '#/page/ch-1'; null");
  if (!(await until("!!document.querySelector('[contenteditable=\"true\"]') && !document.querySelector('.wz-splash')", 'the chapter', 60000))) unreached.push('chapter');
  await sleep(900);
  await app.keyCombo('e', { shift: true }); await sleep(900);
  if (!(await until("!!document.querySelector('[data-export-window] [data-export-way]')", 'the window'))) unreached.push('window');
  await press('[data-export-window] [data-export-scope-pick="world"]', 400);
  const drawingNow = await preview();
  await frame('world-wait-drawing-machina-2560');
  ok('W1 the preview says it is drawing her map', !!drawingNow && drawingNow.words.includes('Drawing your map') && !drawingNow.sheet, drawingNow);

  await ev('window.__blobs = []; null');
  await press('[data-export-window] [data-export-go]', 100);
  const made = await until("window.__blobs.some((b) => b.size > 1000 && /wordprocessingml/.test(b.type))", 'the Word file', 30000);
  let docx = null;
  if (made) {
    const b64 = await ev("(async () => { const b = window.__blobs.find((x) => x.size > 1000 && /wordprocessingml/.test(x.type)); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); })()");
    docx = unzip(Buffer.from(b64, 'base64'));
  }
  const xml = docx ? String(docx['word/document.xml'] ?? '') : '';
  ok('W2 one press while it draws makes the file, with her map in it', !!docx && Object.keys(docx).some((k) => k.startsWith('word/media/')) && /<pic:pic/.test(xml), { made, parts: docx && Object.keys(docx) });

  await until("!!document.querySelector('[data-export-window] [data-export-preview] img[src]')", 'the sheet with the picture', 30000);
  await sleep(500);
  const after = await preview();
  await frame('world-wait-drawn-machina-2560');
  ok('W3 once drawn, the preview shows the file with the picture, and the line is gone', !!after && after.sheet && after.pictured && !after.words.includes('Drawing your map'), after);

  const descr = [...xml.matchAll(/<wp:docPr [^>]*descr="([^"]*)"/g)].map((m) => m[1]);
  ok("W4 the unnamed Map Board's picture is described by her World's name", descr.includes('Salt Road') && !descr.includes('Map'), { descr });
  ok('W0 every page and control was reached', unreached.length === 0, unreached);
});

const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nWORLD-PACK-WAIT-LIVE VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nWORLD-PACK-WAIT-LIVE VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
