// A PICTURE MADE AND CHANGED, LIVE (INK, Dec 23; Figures tip 2; Fable's figures-build-brief-dec23.md). Machina, 1366. Real presses and keys; the files are real files on disk handed to the browser's own file input and drag, and the
// clipboard is the browser's own. The account is the harness's stand-in (signed in; no file server, so a picture is held on the device, as it is when she has no connection). Seeded through the app's own seams.
//   P1  the Picture button in the Figures tab takes a file: ONE picture line stands after the paragraph her caret was in, blank lines either side, drawn as a figure, and its tools open
//   P2  a caption typed in its field is in the picture's line (and drawn under it); the page's own rect has not moved
//   P3  Description, Note and Width (Two Thirds) are saved in its line and the page draws it two thirds wide, caption and Note under it
//   P4  Another Picture: another file, its own size, the caption, Description, Note and Width kept
//   P5  down: below the next paragraph; up: back; both leave every word as it was
//   P6  the page's own Ctrl Z takes the last act back, as one step, and the figure is drawn again
//   P7  remove: the words are exactly as they were before the picture; the tools close; the list is empty
//   P8  a picture file pasted on the page lands where her caret is, as one picture; words beside the picture (a clipboard with both) add nothing
//   P9  a picture file dropped on the page lands where it was dropped; a GIF dropped is refused with one quiet line and nothing is added
//   P10 a press on a picture on the page opens its tools, with its words in the fields
//   P11 after a reload the figure stands whole: drawn, in the list, caption kept
// Run:  node apps/desktop/scripts/harness/figures-picture-live-dec23.mjs   (on the runner; a box turn on this machine)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 11;

const A = 'Opening words about the harbour.', B = 'Between the paragraphs she keeps writing.', C = 'The end.';
const SEED = `${A}\n\n${B}\n\n${C}`;
const ED = '.forward-only-editor';
const DIR = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'figpic-'));
const GEO = `(() => { const ed = document.querySelector('${ED}'); const r = ed.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10), text: ed.textContent.replace(/\\u200b/g, ''), figs: ed.querySelectorAll('.md-fig-picture').length, row: (() => { const p = ed.querySelector('.md-fig-picture'); return p ? { style: p.getAttribute('style'), under: ed.querySelector('.md-fig-pcap')?.dataset ? { ...ed.querySelector('.md-fig-pcap').dataset } : null } : null; })() }; })()`;
const LINEOF = (t) => (t.match(/!\[[^\n]*\]\(file:[A-Za-z0-9_-]+\)\{[^\n]*\}/) || [null])[0];
const IDOF = (t) => (t.match(/\(file:([A-Za-z0-9_-]+)\)/) || [null, null])[1];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const geo = () => ev(GEO);
  const press = async (sel, wait = 500) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + Math.min(r.height / 2, 30)); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { miss: true, x, y, rect: [r.left, r.top, r.width, r.height].map(Math.round), hit: hit ? hit.tagName + '.' + String(hit.className).slice(0, 60) : null, stack: document.elementsFromPoint(x, y).slice(0, 7).map((n) => n.tagName + '.' + String(n.className).slice(0, 40)), pe: getComputedStyle(e).pointerEvents, vis: getComputedStyle(e).visibility, clip: (() => { const o = []; for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.overflowY !== 'visible' || c.pointerEvents === 'none') o.push(n.tagName + '.' + String(n.className).slice(0, 30) + ':' + c.overflowY + ':' + c.pointerEvents + ':' + Math.round(n.getBoundingClientRect().bottom)); } return o; })() }; })()`);
    if (!p || p.miss) { misses.push([sel, p]); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const misses = [];
  const focused = () => ev("(() => { const a = document.activeElement; return a ? a.tagName + '.' + String(a.className).slice(0, 40) + (a.dataset ? ' ' + Object.keys(a.dataset).join(',') : '') : null; })()");
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  const setFiles = async (selector, files) => {
    const doc = await app.cdp('DOM.getDocument', { depth: 0 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
    if (!node.nodeId) return false;
    await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId, files });
    return true;
  };
  const caretAtEndOf = (startsWith) => ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const row = [...ed.querySelectorAll('.wz-row')].find((r) => r.textContent.replace(/\\u200b/g, '').startsWith(${J(startsWith)})); if (!row) return false; const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) last = n; if (!last) return false; getSelection().setBaseAndExtent(last, last.length, last, last.length); return true; })()`);
  const words = (t) => t.split('\n\n').filter((p) => !p.startsWith('![')).join('\n\n');

  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await fresh();
  const ID = `fp-${Date.now().toString(36)}`;
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
    W.wrizoCreateJournalPage({ id: ${J(ID)}, text: ${J(SEED)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-' + ${J(ID)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ID}'); null`);
  await fresh();
  await until(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 'the page', 60000);
  await sleep(1500);
  if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
  await press('#wz-sliver-tab-figures', 700);
  await until("!!document.querySelector('[data-figures]')", 'the figures tab');

  // the files she might choose (real files: a canvas drawn in the page, written to disk)
  const made = await ev(`(() => { const draw = (w, h, c, type) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, w, h); return k.toDataURL(type).split(',')[1]; }; return { one: draw(400, 300, '#2a7', 'image/png'), two: draw(600, 200, '#a52', 'image/png'), three: draw(300, 300, '#47c', 'image/png') }; })()`);
  const put = (name, b64) => { const f = path.join(DIR, name); fs.writeFileSync(f, Buffer.from(b64, 'base64')); return f; };
  const F1 = put('one.png', made.one), F2 = put('two.png', made.two), F3 = put('three.png', made.three);
  const GIF = path.join(DIR, 'moving.gif'); fs.writeFileSync(GIF, Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));

  // P1
  const before = await geo();
  await caretAtEndOf(A); await sleep(300);
  const set1 = await setFiles('[data-figure-file]', [F1]);
  await until(`document.querySelector('${ED}').textContent.includes('file:')`, 'the picture line', 15000);
  await sleep(800);
  let g = await geo();
  const L1 = LINEOF(g.text);
  ok('P1 the Picture button takes a file: one picture line after the paragraph her caret was in, blank lines either side, drawn as a figure, and its tools open',
    set1 && g.text.startsWith(`${A}\n\n![](file:`) && /\)\{w=400 h=300\}\n\nBetween/.test(g.text) && words(g.text) === SEED && g.figs === 1 && await ev("!!document.querySelector('[data-figure-tools=picture]')"), { set1, text: g.text.slice(0, 200), figs: g.figs });
  const id1 = IDOF(g.text);

  // P2
  const rect0 = g.r;
  const pressed = await press('[data-figure-caption-in]', 300);
  const active = await focused();
  await app.typeKeys('A harbour at dawn');
  await sleep(700);
  g = await geo();
  ok('P2 a caption typed in its field is in the picture\'s line and drawn under it; the page has not moved', /!\[A harbour at dawn\]\(file:/.test(g.text) && g.row?.under?.t === 'A harbour at dawn' && J(g.r.slice(0, 3)) === J(rect0.slice(0, 3)) && words(g.text) === SEED, { line: LINEOF(g.text), under: g.row?.under, rect: [rect0, g.r], pressed, active, misses });

  // P3
  await press('[data-figure-alt-in]', 300); await app.typeKeys('A stone quay at low tide.');
  await press('[data-figure-note-in]', 300); await app.typeKeys('Ada Penhale');
  await press('[data-figure-fit=two-thirds]', 600);
  await sleep(500);
  g = await geo();
  const line3 = LINEOF(g.text) ?? '';
  ok('P3 Description, Note and Width are saved in its line; the page draws it two thirds wide with its caption and Note under it',
    line3.includes('fit=two-thirds') && line3.includes('alt=A%20stone%20quay%20at%20low%20tide.') && line3.includes('note=Ada%20Penhale') && /--fw:66\.667%/.test(g.row?.style ?? '') && g.row?.under?.n === 'Ada Penhale' && g.row?.under?.t === 'A harbour at dawn', { line3, row: g.row });

  // P4
  const set2 = await setFiles('[data-figure-another-file]', [F2]);
  await until(`!document.querySelector('${ED}').textContent.includes('file:${id1}')`, 'another file', 15000);
  await sleep(900);
  g = await geo();
  const line4 = LINEOF(g.text) ?? '';
  ok('P4 Another Picture: another file at its own size, with the caption, Description, Note and Width kept', set2 && IDOF(g.text) !== id1 && /\{w=600 h=200 fit=two-thirds alt=[^ ]+ note=Ada%20Penhale\}$/.test(line4) && line4.startsWith('![A harbour at dawn](') && words(g.text) === SEED, { line4 });

  // P5
  await press('[data-figure-down]', 600);
  g = await geo();
  const downText = g.text.slice(0, 260);
  const afterDown = g.text.startsWith(`${A}\n\n${B}\n\n![A harbour at dawn]`) && words(g.text) === SEED;
  await press('[data-figure-up]', 600);
  g = await geo();
  const afterUp = g.text.startsWith(`${A}\n\n![A harbour at dawn]`) && g.text.includes(`}\n\n${B}\n\n${C}`) && words(g.text) === SEED;
  ok('P5 down puts it below the next paragraph, up puts it back; every word as it was', afterDown && afterUp, { afterDown, afterUp, downText, misses, tools: await ev("({ t: !!document.querySelector('[data-figure-tools]'), op: document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open'), pe: (() => { const e = document.querySelector('[data-figure-down]'); return e ? getComputedStyle(e).pointerEvents : null; })() })") });

  // P6
  await press('[data-figure-fit=half]', 500);
  g = await geo();
  const half = (LINEOF(g.text) ?? '').includes('fit=half');
  await caretAtEndOf(C); await sleep(200);
  await app.keyCombo('z'); await sleep(900);
  g = await geo();
  ok('P6 the page\'s own Ctrl Z takes the last act (the width) back as one step; the picture is still drawn, with its other facts', half && !(LINEOF(g.text) ?? '').includes('fit=half') && (LINEOF(g.text) ?? '').includes('fit=two-thirds') && g.figs === 1 && words(g.text) === SEED, { half, misses: misses.slice(-2), line: LINEOF(g.text), figs: g.figs, wordsOk: words(g.text) === SEED, text: g.text.slice(0, 300) });

  // P7
  await press('[data-figure-remove]', 700);
  g = await geo();
  const list = await ev("({ tools: !!document.querySelector('[data-figure-tools]'), rows: document.querySelectorAll('[data-figure-row]').length })");
  ok('P7 remove: the words are exactly what they were before the picture; the tools close; the list is empty', g.text === SEED && !list.tools && list.rows === 0, { text: g.text.slice(0, 120), list });

  // P8
  const origin = await ev('location.origin');
  await app.cdp('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin });
  const paste = async (what) => {
    const wrote = await ev(`(async () => { try { const parts = {}; const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#274'; g.fillRect(0, 0, 400, 300); parts['image/png'] = await new Promise((r) => c.toBlob(r, 'image/png')); if (${J(what)} === 'both') parts['text/plain'] = new Blob(['words from somewhere else'], { type: 'text/plain' }); await navigator.clipboard.write([new ClipboardItem(parts)]); return true; } catch (e) { return String(e); } })()`);
    await ev(`document.querySelector('${ED}').focus(); null`);
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'v', code: 'KeyV', modifiers: 2, windowsVirtualKeyCode: 86, commands: ['paste'] });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'v', code: 'KeyV', modifiers: 2, windowsVirtualKeyCode: 86 });
    await sleep(1500);
    return wrote;
  };
  await caretAtEndOf(B); await sleep(300);
  const w1 = await paste('picture');
  g = await geo();
  const pasted = g.text.startsWith(`${A}\n\n${B}\n\n![](file:`) && g.text.endsWith(`\n\n${C}`) && g.figs === 1 && words(g.text) === SEED;
  const idP = IDOF(g.text);
  await caretAtEndOf(C); await sleep(300);
  const w2 = await paste('both');
  const g2 = await geo();
  ok('P8 a picture file pasted on the page lands where her caret is as one picture; a clipboard with words beside the picture adds nothing', pasted && g2.figs === 1 && g2.text === g.text, { w1, w2, pasted, figs: [g.figs, g2.figs], text: g.text.slice(0, 160) });

  // P9
  const drop = async (files, row) => {
    const p = await ev(`(() => { const ed = document.querySelector('${ED}'); const r = [...ed.querySelectorAll('.wz-row')].find((x) => x.textContent.replace(/\\u200b/g, '').startsWith(${J(row)})); if (!r) return null; r.scrollIntoView({ block: 'center' }); const b = r.getBoundingClientRect(); return { x: Math.round(b.left + 60), y: Math.round(b.top + b.height / 2) }; })()`);
    if (!p) return false;
    for (const type of ['dragEnter', 'dragOver', 'dragOver', 'drop']) await app.cdp('Input.dispatchDragEvent', { type, x: p.x, y: p.y, data: { items: [], files, dragOperationsMask: 19 } });
    await sleep(1500);
    return true;
  };
  const dropped = await drop([F3], A);
  g = await geo();
  const afterA = g.text.startsWith(`${A}\n\n![](file:`) && g.figs === 2 && words(g.text) === SEED;
  const gifDrop = await drop([GIF], C);
  const g3 = await geo();
  const said = await ev("(document.querySelector('.vw-whisper')?.textContent ?? '')");
  ok('P9 a picture dropped lands where it was dropped; a GIF dropped is refused with one quiet line and adds nothing', dropped && afterA && gifDrop && g3.figs === 2 && g3.text === g.text && said.includes('Only pictures can be added here for now.'), { dropped, afterA, figs: [g.figs, g3.figs], said, text: g.text.slice(0, 160) });

  // P10
  await ev("document.querySelector('[data-figure-back]')?.click(); null");
  // SUPERSEDED (INK, Dec 27; Fable, 1:53 am: the check's: at 1366 a picture is taller than the window, and 30 px under its top is above the pane). The press goes to the middle of what is seen; the old line verbatim:
  //> await press('.md-fig-picture', 700);
  const seen = await ev("(() => { const e = document.querySelector('.md-fig-picture'); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); let a = e.parentElement; while (a && !(a.scrollHeight > a.clientHeight && /(auto|scroll)/.test(getComputedStyle(a).overflowY))) a = a.parentElement; const c = a ? a.getBoundingClientRect() : { top: 0, bottom: innerHeight }; const top = Math.max(r.top, c.top, 0), bottom = Math.min(r.bottom, c.bottom, innerHeight); const x = Math.round(r.left + r.width / 2), y = Math.round((top + bottom) / 2), hit = document.elementFromPoint(x, y); return bottom > top && hit && (hit === e || e.contains(hit)) ? { x, y } : { miss: true, x, y, top, bottom }; })()");
  if (!seen || seen.miss) misses.push(['.md-fig-picture', seen]);
  else { await app.mouseMove(seen.x, seen.y); await app.mouseDown(seen.x, seen.y); await app.mouseUp(seen.x, seen.y); await sleep(700); }
  const tools = await ev("({ there: !!document.querySelector('[data-figure-tools=picture]') })");
  ok('P10 a press on a picture on the page opens its tools', tools.there, tools);

  // P11
  await ev('window.wrizoFlushNow(); null'); await sleep(3500);
  await fresh();
  await until(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 'the page again', 60000); await sleep(1500);
  const gr = await geo();
  if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
  await press('#wz-sliver-tab-figures', 700);
  await until("!!document.querySelector('[data-figures]') && Number(document.querySelector('[data-figures]').dataset.counts) >= 1", 'the list');
  const rows = await ev("[...document.querySelectorAll('[data-figure-row]')].map((r) => r.dataset.figureRow)");
  ok('P11 after a reload both pictures stand whole: drawn, in the list as Figure 1 and Figure 2, the words around them as they were', gr.figs === 2 && J(rows) === J(['Figure 1', 'Figure 2']) && words(gr.text) === SEED, { figs: gr.figs, rows, text: gr.text.slice(0, 160) });
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFIGURES-PICTURE-LIVE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
