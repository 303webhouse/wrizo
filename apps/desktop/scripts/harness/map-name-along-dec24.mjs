// A NAME ALONG A LINE ON A MAP BOARD (MAPS; Nick's yes of Dec 24; Fable, 1:59 pm: "a name along a line (Lettering ...): one saved word on the stroke, along: 'look' or 'typed'; nothing else new"). The real app,
// a real pointer and real keys.
//   N1  the Map Board's Lettering row holds "Name Along a Line", named to a screen reader; a plain Board's does not
//   N2  with it in hand, a bent line drawn across the sheet asks for her words; typed, the name is kept as her line with her words, along: 'look'
//   N3  it is painted along her line: every mark of the drawing lies within a letter's height of it, from one end to the other
//   N4  Capitals, let go, keeps along: 'typed'; pressed again, 'look'
//   N5  Done, and after a reload it is there, the same, painted along its line
//   N6  a tap with it in hand names nothing
// RED on the tree without the build (there is no such chip). Frames go to $RUNNER_TEMP/suite/map-name-along. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-name-along-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-name-along');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const SHEET = '.wz-board-ink-sheet';
const BOX = '.wz-letter-box';
const CHIP = '.wz-sliver-panel [data-ink-row-body="lettering"] [data-letter="along"]';
// her line: a bow across the sheet, u and v both in the sheet's widths, right of the panel and under the empty map's row of doors
const BOW = Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [0.36 + 0.5 * t, 0.42 - 0.05 * Math.sin(Math.PI * t)]; });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const { press, unreached } = presser(app, sleep);
  const exists = (sel) => ev(`!!document.querySelector(${J(sel)})`);
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; })()`);
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (uvs) => {
    const d = await rect(SHEET);
    const at = uvs.map(([u, v]) => [d.x + u * d.w, d.y + v * d.w]);
    await mouse('mousePressed', ...at[0]);
    for (const p of at.slice(1)) await mouse('mouseMoved', ...p);
    await mouse('mouseReleased', ...at.at(-1));
    await sleep(900);
  };
  const board = async (kind) => {
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(300);
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','9999'); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','9999'); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'na-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, strokes: [], boxes: [{ id: 'na-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: ${J(kind)}, updatedAt: at }] });
      W.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/na-b'; null");
    await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board');
    await sleep(1500);
  };
  const lettering = async () => {
    // PARKED (MAPS, Dec 25, the menus joined: a Map's left menu is opened by its Pen, a Board's by Draw; there is no handle), verbatim:
    //>if (await ev("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false'")) await press('.wz-sliver-grip', 700);
    if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press((await exists('[data-map-tool="pen"]')) ? '[data-map-tool="pen"]' : '[data-board-edge="draw"]', 900);
    if (!(await exists('.wz-sliver-panel .wz-ink-face'))) await press('#wz-sliver-tab-ink', 1200);
    if (await ev("document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'")) await press('.wz-sliver-panel .wz-ink-studio', 600);
    const open = await ev("document.querySelector('.wz-sliver-panel [data-ink-row][aria-expanded=\"true\"]')?.getAttribute('data-ink-row') ?? null");
    if (open !== 'lettering') await press('.wz-sliver-panel [data-ink-row="lettering"]', 600);
  };
  const strokes = async () => ev(`(async () => { await new Promise((r) => setTimeout(r, 2400)); window.wrizoFlushNow?.(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'na-b')?.strokes) ?? []; })()`);
  // every mark on the drawing's kept canvas, measured against the line she drew, in the sheet's own widths from its corner
  const marks = (line) => ev(`(() => { const c = document.querySelector(${J(`${SHEET} canvas.ink-committed`)}); if (!c || !c.width) return null; const g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, W = c.width;
    const L = ${J(line)}; let n = 0, far = 0, lo = 9, hi = -9;
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < W; x += 2) { if (g[(y * W + x) * 4 + 3] < 60) continue; n += 1; const u = x / W, v = y / W; lo = Math.min(lo, u); hi = Math.max(hi, u);
      let best = 9; for (let i = 1; i < L.length; i += 1) { const a = L[i - 1], b = L[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((u - a.x) * dx + (v - a.y) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(u - a.x - t * dx, v - a.y - t * dy)); }
      far = Math.max(far, best); }
    return { n, far: far * W, lo, hi }; })()`);

  await board('blank');
  await lettering();
  const plain = await exists(CHIP);
  await board('map');
  await lettering();
  const chip = await ev(`(() => { const b = document.querySelector(${J(CHIP)}); return b ? { label: b.getAttribute('aria-label'), tip: b.getAttribute('data-tip') } : null; })()`);
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('N1 the Map Board\'s Lettering row holds Name Along a Line, named to a screen reader; a plain Board\'s does not', !plain && chip?.label === 'Name Along a Line' && !!chip.tip, { plain, chip });
  ok('N1 the Map Board\'s Lettering row holds Name Along a Line, named to a screen reader; a plain Board\'s does not', !plain && chip?.label === 'Name Along Line' && !!chip.tip, { plain, chip });

  const chipPressed = await press(CHIP, 500);
  // her press must meet the drawing, or the line is never drawn
  const under = await (async () => { const d = await rect(SHEET); return ev(`(() => { const e = document.elementFromPoint(${d.x + BOW[0][0] * d.w}, ${d.y + BOW[0][1] * d.w}); return e?.closest(${J(SHEET)}) ? null : e ? e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '') : 'nothing'; })()`); })();
  await drag(BOW);
  const asked = await until(`!!document.querySelector('${BOX} .board-popup-editor')`, 'the words', 6000);
  if (asked) await app.type('the salt sea');
  await sleep(900); await shot('words-1366');
  await sleep(900);
  const made = await strokes();
  const s = made[0];
  ok('N2 a bent line asks for her words; the name is kept as her line with her words, along: look', asked && made.length === 1 && s?.along === 'look' && s?.letter?.text === 'the salt sea' && s.points.length > 10, { under, chipPressed, unreached, asked, n: made.length, along: s?.along, text: s?.letter?.text, points: s?.points?.length });

  await press(`${BOX} .wz-letter-done`, 900);
  const painted = await marks(BOW.map(([x, y]) => ({ x, y })));
  const sheet = await rect(SHEET);
  await shot('named-1366');
  ok('N3 it is painted along her line, within a letter\'s height of it, from one end to the other', !!painted && painted.n > 200 && painted.far <= (s?.letter?.size ?? 0) * (sheet?.w ?? 0) && painted.lo < 0.4 && painted.hi > 0.82, painted);

  // open its words again by a double tap on the line, then Capitals off and on
  await lettering();
  if (await ev(`document.querySelector(${J(CHIP)})?.getAttribute('aria-pressed') !== 'true'`)) await press(CHIP, 400);
  const mid = BOW[12];
  const d = await rect(SHEET);
  for (const n of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: d.x + mid[0] * d.w, y: d.y + mid[1] * d.w, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: n, pointerType: 'mouse' });
  await sleep(900);
  const opened = await exists('[data-letter-caps]');
  const caps = () => ev("document.querySelector('[data-letter-caps]')?.getAttribute('aria-pressed') ?? null");
  const was = await caps();
  await press('[data-letter-caps]', 600);
  const off = [await caps(), (await strokes())[0]?.along];
  await shot('typed-1366');
  await press('[data-letter-caps]', 600);
  const on = [await caps(), (await strokes())[0]?.along];
  ok('N4 Capitals, let go, keeps along: typed; pressed again, look', opened && was === 'true' && off[0] === 'false' && off[1] === 'typed' && on[0] === 'true' && on[1] === 'look', { opened, was, off, on });

  await press(`${BOX} .wz-letter-done`, 900);
  const before = await strokes();
  await app.reload();
  await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board again', 45000);
  await sleep(2500);
  const after = await strokes();
  const again = await marks(BOW.map(([x, y]) => ({ x, y })));
  ok('N5 after a reload it is there, the same, painted along its line', J(before) === J(after) && after.length === 1 && !!again && again.n > 200 && again.far <= (after[0]?.letter?.size ?? 0) * (sheet?.w ?? 0), { same: J(before) === J(after), again });

  await lettering();
  if (await ev(`document.querySelector(${J(CHIP)})?.getAttribute('aria-pressed') !== 'true'`)) await press(CHIP, 400);
  await drag([[0.5, 0.45], [0.501, 0.45]]);
  const tap = { box: await exists(BOX), n: (await strokes()).length };
  ok('N6 a tap with it in hand names nothing', !tap.box && tap.n === 1, tap);
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`); if (!c.pass) fails += 1; }
console.log(fails === 0 && checks.length === 6 ? `\nMAP-NAME-ALONG VERIFY: PASS (${checks.length} checks)` : `\nMAP-NAME-ALONG VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exitCode = fails === 0 && checks.length === 6 ? 0 : 1;
