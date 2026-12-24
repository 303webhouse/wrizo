// EXPORT: PRINT, beside the PDF's Export (Fable, Dec 24, wave four: "One icon on the PDF way: Print. The same pages as the PDF go to the computer's own print window. Nothing is saved to do it.").
// The computer's print window cannot be driven, so window.print is stood in for: what the page holds at that moment is read, and the browser's own print-to-PDF (the same print rules) is counted.
//   PR1  a prose Page: no printer on Word; on PDF one printer icon, named Print, beside the Export button, which keeps the rest of the row
//   PR2  pressed: the pages the window shows are in a layer only the printer sees, the app is still there on screen
//   PR3  printed, the computer gets exactly that many US Letter pages
//   PR4  on paper: only those pages, black on white in a dark room
//   PR5  her italics print in Courier Prime's own italic, from the PDF's own file
//   PR6  the print window done: the layer and its rules are gone, the window is where it was
//   PR7  nothing was saved or downloaded; pressed again, it prints again
//   PR8  As a Submission: the manuscript's pages print, in Times
//   PR9  a screenplay's PDF has the printer, and prints its sheets
//   PR10 a Board's PDF has it too
//   PR11 at 1366 x 768 the button and the printer both fit
//   PR0  every page opened and every control was reached
// Run: node scripts/harness/export-win-print-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PR1', 'PR2', 'PR3', 'PR4', 'PR5', 'PR6', 'PR7', 'PR8', 'PR9', 'PR10', 'PR11', 'PR0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const STORY = ['The tide had gone out further than anyone on the quay could remember, and it did not come back that morning.', 'Odren stood at the top of the slip with his coat over his arm. He had *meant* to leave at seven.',
  ...Array.from({ length: 40 }, (_, i) => `The ${['bell', 'gull', 'rope', 'lamp', 'keel'][i % 5]} waited through the long grey hour while the harbour master counted the boats and found that one of them was still missing.`)].join('\n\n');
const stroke = (points) => ({ points: points.map(([x, y], i) => ({ x, y, p: 0.5, t: i * 8 })), color: '#2b2a27', width: 2.4 });
const SHEET = (i, x, y) => ({ id: `s${i}`, kind: 'ink', sheet: 'frame', x, y, w: 0.3, h: 0.169, z: i, groupId: `g${i}`, seq: i, strokes: [stroke([[0.1, 0.2], [0.5, 0.2], [0.9, 0.2]])] });
const NOTE = (i, x, y, text) => ({ id: `n${i}`, kind: 'text', x, y, w: 0.3, h: 0.08, z: 20 + i, groupId: `g${i}`, text });
const BOARD = ['The boat at the quay', 'Varn comes down the steps', 'The tide turns', 'Close on the rope', 'The lantern goes out', 'Wide: the harbor', 'Her hand on the tiller'].flatMap((w, k) => {
  const i = k + 1, x = 0.05 + (k % 2) * 0.35, y = 0.05 + Math.floor(k / 2) * 0.22;
  return [SHEET(i, x, y), NOTE(i, x, y + 0.175, w)];
});

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const key = async (name, code, vk) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk }); await sleep(600); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  // the computer's print window stood in for: it notes what the page holds, and says nothing more until the check says it is done
  const spy = () => ev(`(() => { window.__prints = []; window.__dl = []; window.__blobs = [];
    if (window.__spied) return null; window.__spied = 1;   // once a page: a screen changed is the same page
    window.print = () => { window.__prints.push({ printing: document.body.classList.contains('wz-printing'), sheets: document.querySelectorAll('body > .wz-print-pages > svg').length, paper: [...document.head.querySelectorAll('style')].some((s) => s.textContent.includes('size:letter')) }); };
    HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
  const done = () => ev("window.dispatchEvent(new Event('afterprint')); null").then(() => sleep(400));
  const printNow = async (label) => {
    const n = await ev('window.__prints.length');
    if (!(await press('[data-export-window] [data-export-print]', 300))) return null;
    if (!(await until(`window.__prints.length > ${n}`, `${label} printed`, 40000))) { unreached.push(`${label} print`); return null; }
    return ev('window.__prints[window.__prints.length - 1]');
  };
  /** What the computer would get: the browser's own print-to-PDF of the page as it stands, under the print rules. */
  const onPaper = async () => {
    const r = await app.cdp('Page.printToPDF', { preferCSSPageSize: true, printBackground: false });
    const s = Buffer.from(r.data ?? r.result?.data ?? '', 'base64').toString('latin1');
    const boxes = [...s.matchAll(/\/MediaBox\s*\[([^\]]*)\]/g)].map((m) => m[1].trim().split(/\s+/).map((n) => Math.round(+n)).join(' '));
    return { pages: (s.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length, letter: boxes.length > 0 && boxes.every((b) => b === '0 0 612 792'), boxes: boxes.slice(0, 2), size: s.length };
  };
  const stored = () => ev("JSON.stringify(Object.fromEntries(Object.entries(localStorage).sort()))");
  const see = () => ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const go = w.querySelector('[data-export-go]'), p = w.querySelector('[data-export-print]');
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; };
    const pager = w.querySelector('[data-export-pager] span')?.textContent ?? '';
    return { way: w.getAttribute('data-way'), prints: w.querySelectorAll('[data-export-print]').length, label: p?.getAttribute('aria-label') ?? null, title: p?.getAttribute('title') ?? null, icon: !!p?.querySelector('svg'),
      go: box(go), print: box(p), win: box(w), col: box(w.querySelector('.wz-export-see')), pager, of: +(/of (\\d+)/.exec(pager)?.[1] ?? 0), sheets: w.querySelectorAll('[data-export-sheet="pdf"]').length }; })()`);
  const preview = (label) => until("document.querySelectorAll('[data-export-window] [data-export-preview] [data-export-sheet=\"pdf\"] text').length > 0", label, 30000);
  const choose = (w, wait = 700) => press(`[data-export-way="${w}"] .wz-export-pick`, wait);
  const openWindow = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); if (!(await until("!!document.querySelector('[data-export-window]')", 'the window', 10000))) shut.push('window'); };
  const goto = async (id, ready) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J(id)}) && !!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, `the page ${id}`, 60000))) shut.push(id);
    await sleep(1200);
  };
  const close = async () => { await key('Escape', 'Escape', 27); await until("!document.querySelector('[data-export-window]')", 'closed', 5000); };

  const tag = Date.now().toString(36);
  const lone = `pr-${tag}-a`, script = `pr-${tag}-s`, board = `pr-${tag}-b`;
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: ${J(lone)}, text: ${J(STORY)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' });
    const els = [{ id: 'h1', t: 'scene', text: 'ext. corrow quay - dawn' }, ...Array.from({ length: 40 }, (_, i) => ({ id: 'a' + i, t: 'action', text: 'Filler line ' + i + ' holds the first act open on the quay.' }))];
    W.wrizoCreateJournalPage({ id: ${J(script)}, text: els.map((e) => e.text).join('\\n\\n'), source: 'page', origin: 'loose', pageType: 'script', createdAt: '2026-04-01T00:00:01.000Z' });
    W.wrizoPatchEntry(${J(script)}, { script: { v: 1, scenes: [{ id: 'h1', heading: els[0], body: els.slice(1) }] } });
    const d = W.wrizoCreateDrawer('The Ninth Boat'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d); const pid = p.id ?? p;
    W.wrizoCreateJournalPage({ id: ${J(board)}, pageType: 'board', text: 'Storyboard', boxes: ${J(BOARD)}, source: 'page', origin: 'project', projectId: pid, createdAt: '2026-04-01T00:00:02.000Z' });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");   // a dark room: paper must still be white
  await fresh();

  // PR1 - a prose Page
  await goto(lone, '.forward-only-editor');
  await spy();
  await openWindow();
  await choose('docx');
  const word = await see();
  await choose('pdf');
  await preview('the PDF pages');
  const pdf = await see();
  ok('PR1', word?.prints === 0 && pdf?.prints === 1 && pdf.label === 'Print' && pdf.title === 'Print' && pdf.icon && pdf.print.x >= pdf.go.r && Math.abs(pdf.print.y - pdf.go.y) <= 1 && Math.abs(pdf.print.h - pdf.go.h) <= 1
    && Math.abs((pdf.print.r - pdf.go.x) - word.go.w) <= 2 && word.go.w > word.col.w * 0.9, { word: { prints: word?.prints, go: word?.go, col: word?.col }, pdf });
  await frame('print-2560-page');

  // PR2, PR3 - pressed
  const before = await stored();
  const first = await printNow('the Page');
  const screen = await ev(`(() => { const l = document.querySelector('body > .wz-print-pages'); return { layer: !!l, seen: l ? getComputedStyle(l).visibility : null, window: !!document.querySelector('[data-export-window]'), app: !!document.querySelector('.forward-only-editor') }; })()`);
  ok('PR2', pdf?.of > 1 && first?.printing && first.sheets === pdf.of && first.paper && screen.layer && screen.seen === 'hidden' && screen.window && screen.app, { pages: pdf?.of, first, screen });
  const paper = await onPaper();
  ok('PR3', paper.pages === pdf?.of && paper.letter, { paper, want: pdf?.of });

  // PR4, PR5 - under the print rules
  await app.cdp('Emulation.setEmulatedMedia', { media: 'print' });
  await sleep(500);
  const printed = await ev(`(() => { const l = document.querySelector('body > .wz-print-pages'), sheet = l?.querySelector('svg'), rect = sheet?.querySelector('rect'), line = sheet?.querySelector('text');
    const italic = [...(l?.querySelectorAll('text') ?? [])].find((t) => t.textContent.includes('meant'));
    return { others: [...document.body.children].filter((e) => e !== l && getComputedStyle(e).display !== 'none').map((e) => e.className || e.tagName), layer: l ? getComputedStyle(l).visibility : null,
      paper: rect ? getComputedStyle(rect).fill : null, ink: line ? getComputedStyle(line).fill : null, face: line ? getComputedStyle(line).fontFamily : null,
      italic: italic ? getComputedStyle(italic).fontStyle : null, loaded: [...document.fonts].filter((f) => f.family.replace(/"/g, '') === 'wz-print-courier' && f.style === 'italic' && f.status === 'loaded').length }; })()`);
  await frame('print-media-page1');
  await app.cdp('Emulation.setEmulatedMedia', { media: '' });
  ok('PR4', printed.others.length === 0 && printed.layer === 'visible' && printed.paper === 'rgb(255, 255, 255)' && printed.ink === 'rgb(0, 0, 0)', printed);
  ok('PR5', printed.italic === 'italic' && /wz-print-courier/.test(printed.face) && printed.loaded > 0, printed);

  // PR6 - done
  await done();
  const after = await ev(`(() => ({ layer: !!document.querySelector('.wz-print-pages'), printing: document.body.classList.contains('wz-printing'), rules: [...document.head.querySelectorAll('style')].some((s) => s.textContent.includes('size:letter')), way: document.querySelector('[data-export-window]')?.getAttribute('data-way') }))()`);
  ok('PR6', !after.layer && !after.printing && !after.rules && after.way === 'pdf', after);

  // PR7 - nothing saved, and a second print
  const kept = await stored();
  const saved = await ev("({ downloads: window.__dl.length, files: window.__blobs.filter((b) => b.type === 'application/pdf').length })");
  const second = await printNow('the Page again');
  await done();
  const changed = Object.keys({ ...JSON.parse(before), ...JSON.parse(kept) }).filter((k) => JSON.parse(before)[k] !== JSON.parse(kept)[k]);
  ok('PR7', saved.downloads === 0 && saved.files === 0 && changed.length === 0 && second?.sheets === pdf?.of, { saved, changed, second });

  // PR8 - As a Submission, in Times
  await press('[data-switch="exportSubmission"]', 500);
  await until("!!document.querySelector('[data-export-window] [data-export-preview][data-submission] [data-export-sheet=\"pdf\"] text')", 'the manuscript', 30000);
  await sleep(600);
  const man = await see();
  const subbed = await printNow('the manuscript');
  const times = await ev(`(() => { const t = [...document.querySelectorAll('body > .wz-print-pages text')]; return { families: [...new Set(t.map((x) => x.style.fontFamily || 'courier'))], end: t.some((x) => x.textContent === 'END') }; })()`);
  const manPaper = await onPaper();
  await frame('print-2560-submission');
  await done();
  await press('[data-switch="exportSubmission"]', 500);
  ok('PR8', man?.of > 1 && subbed?.sheets === man.of && manPaper.pages === man.of && times.families.length === 1 && /Tinos/.test(times.families[0]) && times.end, { man: man?.of, subbed, times, manPaper });
  await close();

  // PR9 - a screenplay
  await goto(script, '.script-sequence');
  await spy();
  await openWindow();
  await choose('pdf-page');
  await preview('the script pages');
  const sc = await see();
  const scripted = await printNow('the script');
  const scPaper = await onPaper();
  await frame('print-2560-script');
  await done();
  ok('PR9', sc?.prints === 1 && sc.of > 1 && scripted?.sheets === sc.of && scPaper.pages === sc.of && scPaper.letter, { sc, scripted, scPaper });
  await close();

  // PR10 - a Board
  await goto(board, '.board-sheet-canvas');
  await spy();
  await openWindow();
  const boardWord = await see();
  await choose('pdf');
  await preview('the Board pages');
  const bd = await see();
  const boarded = await printNow('the Board');
  const bdPaper = await onPaper();
  await frame('print-2560-board');
  await done();
  const bdPages = bd?.of || bd?.sheets || 0;
  ok('PR10', bd?.prints === 1 && bdPages >= 1 && boarded?.sheets === bdPages && bdPaper.pages === bdPages, { word: boardWord?.prints, bd, boarded, bdPaper });
  await close();

  // PR11 - a smaller screen
  await app.emulateDpr(1, 1366, 768);
  await goto(lone, '.forward-only-editor');
  await openWindow();
  await choose('pdf');
  await preview('the PDF pages at 1366');
  const small = await see();
  await frame('print-1366-page');
  ok('PR11', small?.prints === 1 && small.go.h >= 36 && small.print.h >= 36 && small.print.r <= small.win.r && small.print.b <= small.win.b && small.print.x >= small.go.r, small);
  await close();

  ok('PR0', unreached.length === 0 && shut.length === 0, { unreached, shut });
});

for (const name of NAMES) {
  const c = checks.find((x) => x.name === name) ?? { name, pass: false, detail: 'never reached' };
  console.log(`${c.pass ? 'PASS ' : 'FAIL '} ${c.name}${c.pass ? '' : `  ${c.detail}`}`);
}
const failed = NAMES.filter((n) => !checks.find((c) => c.name === n)?.pass);
console.log(`\nEXPORT-WIN-PRINT-LIVE-DEC24 VERIFY: ${failed.length ? `FAIL (${failed.join(', ')})` : `PASS (${NAMES.length} checks)`}`);
process.exitCode = failed.length ? 1 : 0;
