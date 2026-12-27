// THE CAST, TOGETHER (INK; Fable, Dec 27, 2:43 am): everybody kept on a Board, in one row, in that cast's look, each with their name under their feet; on paper or on clear ground; a PNG from its Export window.
//   CA1 a Board that keeps Faces and holds no Sheet answers Export with one way, The Cast, Together; it says how many, and how many have no Face and stay out
//   CA2 the preview is the picture: wider than tall, somebody in each sixth of it; the names stand in the Board's order
//   CA3 the press gives a PNG of that picture under the Board's name, its names in the face the app carries (Source Sans 3)
//   CA4 the tick takes the names off (the picture is shorter) and puts them back
//   CA5 on clear ground the corner is clear; on paper it is not
//   CA6 a cast drawn as Linocut is pictured as Linocut where the switch is on (store/facesGate.ts HAND_KEPT); off, as Graphic Novel: its line says which
//   CA7 a Board with no Face and no Sheet answers with no window, as before
//   CA8 the picture has the middle and the right columns, at the top; the choices, the name and the press stand under it (3:13 am)
// Run: node scripts/harness/faces-together-dec27.mjs (from apps/desktop, after the web build). WS_FRAMES=<dir> writes its pictures (the two PNGs among them).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "import './people/cast.js'; export * from './studio/faces/walk'; export { faceValue } from './store/keptPerson';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// the switch of a cast's hand (Fable, Dec 27, 3:45 am: off, everybody is Graphic Novel by design)
const HAND = /export const HAND_KEPT: boolean = true;/.test(fs.readFileSync(path.join(SRC, 'store', 'facesGate.ts'), 'utf8'));
const checks = [], EXPECTED = 8;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const keep = (name, bytes) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };

// six of them: one from each of the kit's worlds, one a child
const SIX = [['Ada Vale', 'today', 11, { age: 0.3 }], ['Detective Moss', 'noir', 23, { age: 0.6 }], ['Ren of the Salt Road', 'road', 37, { age: 0.45 }], ['June Harker', 'west', 41, {}], ['Ike', 'space', 53, { age: 0.08 }], ['Haru', 'court', 67, { age: 0.28 }]];
const T = '2026-04-01T00:00:00.000Z';
const card = (id, words, i, extra = {}) => ({ id, kind: 'text', x: 0.02 + (i % 4) * 0.245, y: 0.05 + Math.floor(i / 4) * 0.25, w: 0.22, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
const person = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'portrait', name: 'Portrait', type: 'link' }] } };
const faces = SIX.map(([name, world, seed, held], i) => card(`p${i}`, name, i, { cardKind: 'person', fields: { portrait: F.faceValue(F.someone(seed, held, world)) } }));
const boards = {
  cast: ['People', [person, ...faces, card('p9', 'Nobody Drawn', 6, { cardKind: 'person' })]],
  lino: ['Lino People', [person, { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, castHand: 'lino' }, ...faces.slice(0, 3)]],
  bare: ['Bare', [person, card('q', 'Nobody Drawn', 0, { cardKind: 'person' })]],
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); keep(`faces-together-${n}.png`, Buffer.from(shot.data, 'base64')); };
  const press = async (sel, wait = 700) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
  const toBoard = async (id) => { await app.key('Escape'); await sleep(400); await ev("location.hash = '#/'; null"); await sleep(300); await ev(`location.hash = '#/page/${id}'; null`); await until("!!document.querySelector('[data-box-id]')", 'the Board'); await sleep(1200); };
  const exportUp = async () => { await app.keyCombo('e', { shift: true }); return until("!!document.querySelector('[data-export-window]')", 'the window', 8000); };
  const pictured = () => until("!!document.querySelector('[data-export-cast-picture] canvas')", 'the picture', 30000);
  // the picture as it stands: its size, its corner, and whether something is drawn in each sixth of its upper part
  const read = () => ev("(() => { const c = document.querySelector('[data-export-cast-picture] canvas'); if (!c) return null; const g = c.getContext('2d'), corner = [...g.getImageData(2, 2, 1, 1).data], h = Math.round(c.height * 0.6), sixths = []; for (let i = 0; i < 6; i++) { const w = Math.floor(c.width / 6), d = g.getImageData(i * w, Math.round(c.height * 0.15), w, h).data; let n = 0; for (let p = 0; p < d.length; p += 40) if (Math.abs(d[p] - corner[0]) + Math.abs(d[p + 1] - corner[1]) + Math.abs(d[p + 2] - corner[2]) + Math.abs(d[p + 3] - corner[3]) > 60) n++; sixths.push(n); } return { w: c.width, h: c.height, corner, sixths }; })()");

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await ev(`${Object.entries(boards).map(([id, [name, boxes]]) => `window.wrizoCreateJournalPage(${J({ id, pageType: 'board', text: name, boxes, createdAt: T, origin: 'loose', source: 'page' })});`).join(' ')} window.wrizoFlushNow(); null`);
  await sleep(400);
  // what a press would download is kept to be read
  // (the file, not the first PNG the window makes: a Card's small face on the Board is one too)
  await ev("window.__files = []; const byUrl = new Map(), made = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = made(b); byUrl.set(u, b); return u; }; const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__files.push({ name: this.download, blob: byUrl.get(this.href) }); return click.call(this); }; null");

  await toBoard('cast');
  await exportUp(); await pictured(); await sleep(900);
  const head = await ev("({ ways: [...document.querySelectorAll('[data-export-window] [data-export-way]')].map((x) => x.getAttribute('data-export-way')), words: document.querySelector('[data-export-window]')?.textContent ?? '', left: document.querySelector('[data-export-window] [data-export-left]')?.textContent ?? null, rows: [...document.querySelectorAll('[data-export-cast-row] span')].map((x) => x.textContent) })");
  ok('CA1: a Board that keeps Faces and holds no Sheet answers with one way, The Cast, Together, says how many, and how many stay out', J(head.ways) === J(['cast']) && head.words.includes('The Cast, Together') && head.words.includes('6 People') && head.left === '1 person has no Face and stays out.', { ways: head.ways, left: head.left });
  const paper = await read();
  await frame('window-machina-1366');
  const laid = await ev("(() => { const box = (s) => { const e = document.querySelector('[data-export-window] ' + s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width }; }; return { pic: box('[data-export-cast-picture] canvas'), pane: box('[data-export-preview]'), how: box('.wz-export-how'), go: box('[data-export-go]'), name: box('[data-export-name]') }; })()");
  ok('CA8: the picture has the middle and the right columns, at the top, with the choices, the name and the press under it', !!laid.pane && laid.pane.w >= 700 && laid.pic.w >= 640 && laid.pic.b <= laid.go.t + 1 && laid.how.t >= laid.pane.b - 1 && laid.name.t >= laid.pane.b - 1 && laid.go.b <= 768 && laid.go.l > laid.how.r - 1, laid);
  ok('CA2: the preview is the picture, wider than tall with somebody in each sixth of it; the names stand in the Board\'s order', !!paper && paper.w > paper.h * 1.6 && paper.sixths.every((n) => n > 40) && J(head.rows) === J(SIX.map((s) => s[0])), { paper, rows: head.rows });
  await ev("window.__written = []; const write = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (words, ...at) { window.__written.push([words, this.font]); return write.call(this, words, ...at); }; null");
  await press('[data-export-window] [data-export-go]', 2500);
  const file = await ev("(async () => { const f = window.__files.find((x) => x.name.endsWith('.png') && x.blob); if (!f) return null; const b = f.blob; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return { b64: btoa(s), name: f.name, said: document.querySelector('[data-export-said]')?.textContent ?? '' }; })()");
  const png = file ? Buffer.from(file.b64, 'base64') : null;
  if (png) keep('cast-together-graphic-novel.png', png);
  const written = await ev("({ fonts: window.__written.map(([, f]) => f), words: window.__written.map(([w]) => w).join(' '), had: document.fonts.check('600 34px \"Source Sans 3 Variable\"') })");
  ok('CA3: the press gives a PNG of that picture, under the Board\'s name', !!png && png.subarray(1, 4).toString() === 'PNG' && png.readUInt32BE(16) === paper.w && png.readUInt32BE(20) === paper.h && file.name === 'People.png'
    && written.had && written.fonts.length >= 6 && written.fonts.every((f) => f.includes('Source Sans 3')) && ['Ada', 'Moss', 'Haru'].every((n) => written.words.includes(n)), { name: file?.name, said: file?.said, size: png ? [png.readUInt32BE(16), png.readUInt32BE(20)] : null, written: written && { had: written.had, font: written.fonts[0], n: written.fonts.length } });

  await press('[data-export-window] [data-export-cast] [role="switch"]', 1500); await pictured();
  const bare = await read();
  await press('[data-export-window] [data-export-cast] [role="switch"]', 1500); await pictured();
  const back = await read();
  ok('CA4: the tick takes the names off, and the picture is shorter; and puts them back', !!bare && bare.h < paper.h && bare.w === paper.w && back.h === paper.h, { named: paper.h, bare: bare?.h, back: back?.h });
  await press('[data-export-window] [data-cast-ground="clear"]', 1500); await pictured();
  const clear = await read();
  await frame('window-clear-machina-1366');
  ok('CA5: on clear ground the corner is clear; on paper it is not', !!clear && clear.corner[3] === 0 && paper.corner[3] === 255, { clear: clear?.corner, paper: paper.corner });

  await toBoard('lino');
  await exportUp(); await pictured(); await sleep(900);
  const lino = await read();
  const linoFile = await ev("(() => { const c = document.querySelector('[data-export-cast-picture] canvas'); return c ? c.toDataURL('image/png').split(',')[1] : null; })()");
  if (linoFile && HAND) keep('cast-together-linocut.png', Buffer.from(linoFile, 'base64'));
  ok(HAND ? 'CA6: a cast drawn as Linocut is pictured as Linocut, on its own paper (HAND_KEPT on)' : 'CA6: with HAND_KEPT off, a cast kept as Linocut is pictured as Graphic Novel, by design', !!lino && lino.corner[3] === 255 && (J(lino.corner) !== J(paper.corner)) === HAND, { lino: lino?.corner, novel: paper.corner, HAND });

  await toBoard('bare');
  const up = await exportUp();
  ok('CA7: a Board with no Face and no Sheet answers with no window', !up, { up });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-TOGETHER VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-TOGETHER VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
