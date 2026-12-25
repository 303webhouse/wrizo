// CTRL + P ON A PAGE (EXPORT; Fable, Dec 24, 5:32 pm: "Ctrl+P on the app itself prints the screen. Have it print her Page the way your Export window's printer does (the same frame)").
// The frame's print window is stood in for, as export-win-print-live-dec24.mjs does: what the frame holds when it prints is what the computer would get. No window of ours is opened by the chord.
// A prose Page, the words she typed a moment before, the open window, a screenplay, and a Board (which keeps the computer's own print).
//   node scripts/harness/export-win-ctrl-p-live-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['CP1', 'CP2', 'CP3', 'CP4', 'CP5', 'CP6', 'CP0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const STORY = ['The tide had gone out further than anyone on the quay could remember, and it did not come back that morning.', 'Odren stood at the top of the slip with his coat over his arm.',
  ...Array.from({ length: 40 }, (_, i) => `The ${['bell', 'gull', 'rope', 'lamp', 'keel'][i % 5]} waited through the long grey hour while the harbour master counted the boats and found that one of them was still missing.`)].join('\n\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  // the frame's print window stood in for; the chord's own fate (whether the app took it from the computer) read after it has run
  const spy = () => ev(`(() => { window.__prints = []; window.__dl = []; window.__appPrinted = 0; window.__taken = null;
    if (window.__spied) return null; window.__spied = 1;
    window.print = () => { window.__appPrinted += 1; };
    window.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && (e.key || '').toLowerCase() === 'p') setTimeout(() => { window.__taken = e.defaultPrevented; }, 0); }, true);
    new MutationObserver((list) => { for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeName !== 'IFRAME' || !n.hasAttribute('data-print-frame')) continue;
      n.contentWindow.print = () => { const d = n.contentDocument;
        window.__prints.push({ sheets: d.querySelectorAll('svg[data-print-sheet]').length, paper: [...d.querySelectorAll('style')].some((s) => s.textContent.includes('size:letter')),
          words: [...d.querySelectorAll('svg[data-print-sheet] text')].map((t) => t.textContent).join(' ').replace(/\\s+/g, ' ') }); };
    } }).observe(document.body, { childList: true });
    HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); }; return null; })()`);
  const done = () => ev("document.querySelector('iframe[data-print-frame]')?.contentWindow.dispatchEvent(new Event('afterprint')); null").then(() => sleep(400));
  const count = () => ev('window.__prints.length');
  const last = () => ev('window.__prints[window.__prints.length - 1] ?? null');
  /** Ctrl + P; true once a frame has printed. */
  const chord = async (label, wait = 30000) => {
    const n = await count();
    await ev('window.__taken = null; null');
    await app.keyCombo('p');
    const got = await until(`window.__prints.length > ${n}`, `${label} printed`, wait);
    await sleep(200);
    return got;
  };
  const windowOpen = () => ev("!!document.querySelector('[data-export-window]')");
  const openWindow = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); if (!(await until("!!document.querySelector('[data-export-window]')", 'the window', 10000))) unreached.push('window'); };
  const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until("!document.querySelector('[data-export-window]')", 'closed', 5000); await sleep(300); };
  const goto = async (id, ready) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J(id)}) && !!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, `the page ${id}`, 60000))) unreached.push(id);
    await sleep(1200);
  };

  const tag = Date.now().toString(36);
  const lone = `cp-${tag}-a`, script = `cp-${tag}-s`, board = `cp-${tag}-b`;
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: ${J(lone)}, text: ${J(STORY)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' });
    const els = [{ id: 'h1', t: 'scene', text: 'ext. corrow quay - dawn' }, ...Array.from({ length: 40 }, (_, i) => ({ id: 'a' + i, t: 'action', text: 'Filler line ' + i + ' holds the first act open on the quay.' }))];
    W.wrizoCreateJournalPage({ id: ${J(script)}, text: els.map((e) => e.text).join('\\n\\n'), source: 'page', origin: 'loose', pageType: 'script', createdAt: '2026-04-01T00:00:01.000Z' });
    W.wrizoPatchEntry(${J(script)}, { script: { v: 1, scenes: [{ id: 'h1', heading: els[0], body: els.slice(1) }] } });
    W.wrizoCreateJournalPage({ id: ${J(board)}, pageType: 'board', text: 'Storyboard', boxes: [{ id: 'n1', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.08, z: 1, text: 'The boat at the quay' }], source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:02.000Z' });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await fresh();

  // CP1 - a prose Page, no window open
  await goto(lone, '.forward-only-editor');
  await spy();
  await ev("window.__ed = document.querySelector('.forward-only-editor'); null");
  const got1 = await chord('the prose page');
  const one = await last();
  await frame('ctrl-p-page-machina-2560');
  ok('CP1 on a Page, Ctrl + P prints her Page in a frame of its own: letter paper, her words, the app not laid out for paper, no window opened, nothing downloaded, the editor left in place', got1 && one.sheets >= 1 && one.paper
    && one.words.includes('The tide had gone out') && (await ev('window.__taken')) === true && !(await windowOpen()) && (await ev('window.__appPrinted === 0 && window.__dl.length === 0 && window.__ed.isConnected')), { got1, one: one && { ...one, words: one.words.slice(0, 80) }, taken: await ev('window.__taken') });
  await done();

  // CP2 - the sheets are the ones the window's printer sends
  await openWindow();
  await press('[data-export-way="pdf"] .wz-export-pick', 700);
  await until("document.querySelectorAll('[data-export-window] [data-export-preview] [data-export-sheet=\"pdf\"] text').length > 0", 'the PDF pages', 30000);
  const n2 = await count();
  await press('[data-export-window] [data-export-print]', 300);
  await until(`window.__prints.length > ${n2}`, 'the window printed', 40000);
  const two = await last();
  ok('CP2 they are the pages the Export window prints: the same number, the same words', !!two && !!one && two.sheets === one.sheets && two.words === one.words, { a: one?.sheets, b: two?.sheets, same: one?.words === two?.words });
  await done();

  // CP4 - over the open window: on a PDF way the chord is the printer; on Word way her Page still prints and the window stays as it was
  const onPdf = await chord('over the window, PDF');
  const four = await last();
  await done();
  await press('[data-export-way="docx"] .wz-export-pick', 700);
  const onWord = await chord('over the window, Word');
  const word = await last();
  ok('CP4 over the open window it prints too, and the window stays as it was', onPdf && four.sheets === one.sheets && onWord && word.words === one.words && (await ev("document.querySelector('[data-export-window]')?.getAttribute('data-way')")) === 'docx', { onPdf, onWord, way: await ev("document.querySelector('[data-export-window]')?.getAttribute('data-way')") });
  await done();
  await close();

  // CP3 - what she typed a moment before is on the paper, and she types on where she was (a click at the middle of a long editor lands off the screen: the editor is focused, then Ctrl + End)
  await ev("document.querySelector('.forward-only-editor').focus(); null");
  for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
  await app.typeKeys(' zebrafish');
  const got3 = await chord('the typed words');
  const three = await last();
  await done();
  await app.typeKeys(' walrus');
  await sleep(300);
  const after = await ev("document.querySelector('.forward-only-editor')?.textContent.slice(-60)");
  ok('CP3 what she typed a moment before is on the paper, and she types on where she was', got3 && three.words.includes('zebrafish') && /zebrafish walrus\s*$/.test(after ?? ''), { got3, tail: three?.words.slice(-160), after });

  // CP5 - a screenplay Page
  await goto(script, '.script-sequence');
  const got5 = await chord('the screenplay');
  const five = await last();
  ok('CP5 a screenplay prints as its own PDF does', got5 && five.sheets >= 1 && five.words.includes('EXT. CORROW QUAY - DAWN') && !(await windowOpen()), { got5, five: five && { sheets: five.sheets, words: five.words.slice(0, 90) } });
  await done();

  // CP6 - a Board keeps the computer's own print
  await goto(board, '.board-canvas');
  const n6 = await count();
  await ev('window.__taken = null; null');
  await app.keyCombo('p');
  await sleep(2500);
  ok('CP6 a Board is left to the computer: the app takes nothing and prints no frame', (await count()) === n6 && (await ev('window.__taken')) === false && !(await windowOpen()), { taken: await ev('window.__taken'), prints: (await count()) - n6 });
  ok('CP0 every page and control was reached', unreached.length === 0, unreached);
  report();

  function report() {
    for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 1400)}`);
    const green = checks.every((c) => c.pass) && checks.length === NAMES.length;
    console.log(`EXPORT-WIN-CTRL-P VERIFY: ${green ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
    process.exitCode = green ? 0 : 1;
  }
});
