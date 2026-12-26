// EXPORT, THE EXPORT WINDOW'S TIP 1, Machina (Fable, Dec 23, start-builders §4; the Wrizors' export-01 to 05 and 07 to 10). A Doc of three Sections: one with a
// Plan, one with settings of its own, one with no words; and a Source to attach.
//   TP1  each card shows its file's picture; its arrow is named "Export … Now"; the two Copies stand in the sixth place; at 2560 a card is 268 × 196, its picture 92
//   TP2  an arrow exports its own way at once
//   TP3  Copy Text and Copy Formatted put the words on the clipboard, say so, and the window's keys still work
//   TP4  resting on a way not chosen says what it makes, beside the cards; on the chosen one nothing; leaving takes it away
//   TP5  each way shows its own settings: Page Settings for Word and PDF only; a line for PDF, Web Page, Markdown and Plain Text
//   TP6  the PDF says its font in a row (its "?" and its card are gone, Dec 25); Escape closes a Section's settings and the window stays
//   TP7  a fold shuts and opens; the count of Sections stands beside its name
//   TP8  a Section moves by its grip (the arrows, and a drag), and it is the Doc's own order that moves
//   TP9  a Section with settings of its own says so; its Section Settings writes that Section alone
//   TP10 Before You Export says what to know, in order, and each line goes to its thing
//   TP11 nothing ticked: the preview is empty, the box says why, the one button is the fix, an arrow exports nothing
//   TP12 a typed name offers "Rename the Page to This", and only that renames
//   TP13 Ctrl + Shift + E opens the window from the middle of a sentence; Escape gives back the same page, mode and caret
//   TP14 Export on This Page in the Pages menu opens it, between Copy and Trash
//   TP15 Publish's button has the arrow and names its keys
//   TP16 at 1366 × 768 everything stands in the window, three columns that never meet or scroll sideways
//   TP0  every page opened and every control was reached
// Run: node scripts/harness/export-win-tip1-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { pageAct, pageActs } from './one-list/doors.mjs';

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['TP1', 'TP2', 'TP3', 'TP4', 'TP5', 'TP6', 'TP7', 'TP8', 'TP9', 'TP10', 'TP11', 'TP12', 'TP13', 'TP14', 'TP15', 'TP16', 'TP17', 'TP0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const WORDS = (k) => Array.from({ length: 24 }, (_, i) => `Line ${i + 1} of chapter ${k}: the tide had gone out further than anyone on the quay could remember.`).join('\n\n');
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  // every ticked box is pressed, and no other (a Section with nothing in it opens unticked)
  const untickAll = async (ids) => { for (const id of ids) if (await ev(`!!document.querySelector('[data-export-part="${id}"] input:checked')`)) await press(`[data-export-part="${id}"] input`, 400); };
  const hover = async (sel, wait = 800) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk, text) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk, ...(t === 'keyDown' && text ? { text } : {}) }); await sleep(500); };
  const escape = () => stroke('Escape', 'Escape', 27);
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const isOpen = () => ev("!!document.querySelector('[data-export-window]')");
  const wake = async (sel) => { const p = await at(sel); if (!p) return; for (const [dx, dy] of [[300, 200], [60, 20], [8, 4], [0, 0]]) { await app.mouseMove(p.x + dx, p.y + dy); await sleep(120); } await until("!document.querySelector('[data-chrome-receded=\"true\"]')", 'the frame back', 4000); await sleep(300); };
  const wayNow = () => ev("document.querySelector('[data-export-window]')?.getAttribute('data-way') ?? null");
  const textOf = (sel) => ev(`document.querySelector(${J(sel)})?.textContent.replace(/\\s+/g, ' ').trim() ?? null`);
  const saved = () => ev('window.__dl ? window.__dl.splice(0) : []');
  const spy = () => ev('window.__dl = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); }; null');
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  // a Doc of three Sections: the first with a Plan of two rows (one attached), the second with wide margins of its own, the third with no words; and a loose Page as the Doc's Source
  const open = async ({ width = 2560, height = 1250 } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); null`);
    await fresh();
    const ids = [1, 2, 3].map((k) => `tp-${tag}-${k}`);
    const board = `tp-${tag}-plan`, note = `tp-${tag}-note`;
    const card = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.2, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Tidebreak');
      W.wrizoCreateJournalPage({ id: ${J(board)}, text: 'Plan board', pageType: 'board', origin: 'loose', source: 'page', boxes: ${J([card('c1', 'Alpha', 0), card('c2', 'Beta', 1)])}, createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(note)}, text: 'Field notes\\nThe rain came late.', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:01.000Z' });
      ${ids.map((id, k) => `W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(k === 2 ? '' : WORDS(k + 1))}, projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k + 2}.000Z' });`).join('\n')}
      ${['Harbour', 'Crossing', 'Landfall'].map((name, k) => `W.wrizoPatchEntry(${J(ids[k])}, { pageSettings: ${J({ ...(k === 1 ? { ...PS, margins: 'wide' } : PS), name, level: 0 })}${k === 0 ? `, planBoardId: ${J(board)}` : ''} });`).join('\n')}
      W.wrizoPatchEntry(${J(board)}, { pageLinks: ${J([{ id: 'l1', aEntryId: board, aBoxId: 'c1', bEntryId: ids[0], createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z' }])} });
      W.wrizoDocSettings?.addAsset(${J(ids[0])}, { entryId: ${J(note)} });
      W.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[0]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000))) shut.push(`${width}`);
    await ev("window.machina2Clock?.('23:00'); null");
    await sleep(1200);
    await spy();
    return ids;
  };
  const openSheet = async () => { if (!(await ev("!!document.querySelector('[data-reorg-pub]')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]'); return until("!!document.querySelector('[data-reorg-pub] [data-pub-window]')", 'the Publish sheet', 10000); };
  const openWindow = async () => { await openSheet(); await press('[data-pub-window]', 900); };
  const chord = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); };
  const choose = (w, wait = 600) => press(`[data-export-way="${w}"] .wz-export-pick`, wait);
  const rows = (ids) => ev(`(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return ${J(ids)}.map((id) => all.find((x) => x.id === id)?.pageSettings?.margins ?? null); })()`);
  const order = () => ev("[...document.querySelectorAll('[data-export-row]')].map((l) => l.getAttribute('data-export-row'))");
  const docOrder = (id) => ev(`window.wrizoPublish?.read(${J(id)})?.parts.map((p) => p.id) ?? null`);

  // ================= 2560 =================
  let ids = await open();
  await openWindow();

  // ---- TP1, the cards ----
  const cards = await ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null;
    return { ways: [...w.querySelectorAll('[data-export-way]')].map((c) => ({ k: c.getAttribute('data-export-way'), art: c.querySelector('[data-export-art]')?.getAttribute('data-export-art') ?? null, arrow: c.querySelector('[data-export-quick]')?.getAttribute('title') ?? null })),
      copies: [...w.querySelectorAll('.wz-export-cards [data-export-copy]')].map((b) => b.textContent.trim()),
      size: (() => { const c = w.querySelector('.wz-export-card'); const a = w.querySelector('.wz-export-pick [data-export-art]'); if (!c || !a) return null; const r = c.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(a.getBoundingClientRect().height)]; })() }; })()`);
  await frame('export-rest-machina-2560');
  // SUPERSEDED (Dec 24, EXPORT: the E-Book is the sixth way out, between Web Page and Markdown, and the two Copies stand in a row under the cards), the old line verbatim:
  // ok('TP1 five cards with their pictures and named arrows, the two Copies in the sixth place, 268 × 196 with a 92 picture',
  //   !!cards && J(cards.ways.map((c) => [c.k, c.art, c.arrow])) === J([['docx', 'docx', 'Export Word Now'], ['pdf', 'pdf', 'Export PDF Now'], ['html', 'html', 'Export Web Page Now'], ['md', 'md', 'Export Markdown Now'], ['txt', 'txt', 'Export Plain Text Now']])
  //   && J(cards.copies) === J(['Copy Text', 'Copy Formatted']) && !!cards.size && Math.abs(cards.size[0] - 268) <= 1 && Math.abs(cards.size[1] - 196) <= 1 && Math.abs(cards.size[2] - 92) <= 1, cards);
  ok('TP1 six cards with their pictures and named arrows, the two Copies under them, 268 × 196 with a 92 picture',
    !!cards && J(cards.ways.map((c) => [c.k, c.art, c.arrow])) === J([['docx', 'docx', 'Export Word Now'], ['pdf', 'pdf', 'Export PDF Now'], ['html', 'html', 'Export Web Page Now'], ['epub', 'epub', 'Export E-Book Now'], ['md', 'md', 'Export Markdown Now'], ['txt', 'txt', 'Export Plain Text Now']])
    && J(cards.copies) === J(['Copy Text', 'Copy Formatted']) && !!cards.size && Math.abs(cards.size[0] - 268) <= 1 && Math.abs(cards.size[1] - 196) <= 1 && Math.abs(cards.size[2] - 92) <= 1, cards);

  // ---- TP2, an arrow exports at once ----
  await press('[data-export-quick="md"]', 900);
  const dl2 = await saved();
  const w2 = await wayNow();
  ok('TP2 the arrow on Markdown exports the Markdown file at once and chooses it', J(dl2) === J(['Tidebreak.md']) && w2 === 'md', { dl2, w2 });

  // ---- TP3, the two Copies ----
  await press('[data-export-copy="text"]', 500);
  const c3 = await ev("({ got: window.__wzLastCopy || '', said: document.querySelector('[data-export-said]')?.textContent || '', label: document.querySelector('[data-export-copy=\"text\"]')?.textContent.trim(), inside: !!document.activeElement?.closest('[data-export-window]') })");
  await sleep(1600);
  const back3 = await textOf('[data-export-copy="text"]');
  await press('[data-export-copy="formatted"]', 500);
  const h3 = await ev("({ html: window.__wzLastCopyHtml || '', said: document.querySelector('[data-export-said]')?.textContent || '' })");
  await stroke('2', 'Digit2', 50, '2');
  const keys3 = await wayNow();
  ok('TP3 the words go to the clipboard, the button says Copied and comes back, and the focus stays in the window',
    !!c3 && c3.got.includes('Line 1 of chapter 1') && c3.got.includes('Line 1 of chapter 2') && c3.got.includes('Crossing') && c3.said === 'Copied' && c3.label === 'Copied' && c3.inside && keys3 === 'pdf' && back3 === 'Copy Text'
    && !!h3 && /<h[1-6]/.test(h3.html) && h3.html.includes('Crossing') && h3.said === 'Copied', { said: c3?.said, label: c3?.label, inside: c3?.inside, keys3, back3, got: c3?.got.slice(0, 120), html: h3?.html.slice(0, 200) });

  // ---- TP4, It Makes ----
  await choose('docx');
  await hover('[data-export-way="pdf"] .wz-export-pick');
  const m4 = await ev(`(() => { const p = document.querySelector('[data-export-makes]'); if (!p) return null; const r = p.getBoundingClientRect(), g = document.querySelector('.wz-export-cards').getBoundingClientRect(), w = document.querySelector('[data-export-window]').getBoundingClientRect();
    return { kind: p.getAttribute('data-export-makes'), text: p.textContent, clear: r.left >= g.right, inside: r.left >= w.left && r.right <= w.right && r.top >= w.top && r.bottom <= w.bottom }; })()`);
  await frame('export-makes-machina-2560');
  await hover('.wz-export-title', 400);
  const gone4 = await ev("!document.querySelector('[data-export-makes]')");
  await hover('[data-export-way="docx"] .wz-export-pick');
  const own4 = await ev("!document.querySelector('[data-export-makes]')");
  ok('TP4 resting on PDF says what it makes, clear of the cards and inside the window; leaving takes it away; the chosen card says nothing',
    !!m4 && m4.kind === 'pdf' && ['It Makes', 'Carries', 'Leaves Out', 'Looks Like'].every((s) => m4.text.includes(s)) && m4.clear && m4.inside && gone4 && own4, { m4: m4 && { ...m4, text: m4.text.slice(0, 160) }, gone4, own4 });

  // ---- TP5, each way's own settings ----
  const per = {};
  for (const w of ['pdf', 'html', 'md', 'txt', 'docx']) {
    await choose(w, w === 'pdf' ? 2500 : 700);
    per[w] = await ev("({ folds: [...document.querySelectorAll('[data-export-fold]')].map((f) => f.getAttribute('data-export-fold')), setup: !!document.querySelector('[data-export-setup]'), note: document.querySelector('[data-export-note]')?.textContent.trim() ?? null, sheet: document.querySelector('[data-export-sheet]')?.getAttribute('data-export-sheet') ?? null })");
    if (w !== 'docx') await frame(`export-${w}-machina-2560`);
  }
//>   const want = { docx: [['out', 'page'], true, null], pdf: [['out', 'page', 'way'], true, /^Set in One Manuscript Face/], html: [['out', 'way'], false, /^No Page Settings\. A Web Page/], md: [['out', 'way'], false, /^No Page Settings\. Markdown/], txt: [['out', 'way'], false, /^No Page Settings\. Plain Text/] };
  // SUPERSEDED (Fable, Dec 25; Nick, 10:12 pm: the whole document formatted in the Export window): Word, the PDF and the Web Page (and the E-Book) have a fold more, "Whole Document", and the PDF's own line and its card are gone, for a PDF carries her font now
  // SUPERSEDED (Fable, Dec 26, 4:03 am: a sentence reads as a sentence), the old line verbatim:
  //   const want = { docx: [['out', 'whole', 'page'], true, null], pdf: [['out', 'whole', 'page'], true, null], html: [['out', 'whole', 'way'], false, /^No Page Settings\. A Web Page/], md: [['out', 'way'], false, /^No Page Settings\. Markdown/], txt: [['out', 'way'], false, /^No Page Settings\. Plain Text/] };
  const want = { docx: [['out', 'whole', 'page'], true, null], pdf: [['out', 'whole', 'page'], true, null], html: [['out', 'whole', 'way'], false, /^No page settings\. A web page/], md: [['out', 'way'], false, /^No page settings\. Markdown/], txt: [['out', 'way'], false, /^No page settings\. Plain text/] };
  ok('TP5 Page Settings for Word and PDF only; a line for PDF, Web Page, Markdown and Plain Text; each previews its own file',
    Object.entries(want).every(([w, [folds, setup, note]]) => !!per[w] && J(per[w].folds) === J(folds) && per[w].setup === setup && per[w].sheet === w && (note ? note.test(per[w].note || '') : per[w].note === null)), per);

  // ---- TP6 ----
  // SUPERSEDED (Fable, Dec 25): the PDF is set in her own font, or the one she picks, so its "?" and its card are gone; the font stands in a row, and her own is what it says
//>   // ---- TP6, the "?" card ----
//>   await choose('pdf', 2000);
//>   await press('[data-export-ask]', 500);
//>   const a6 = await ev("(() => { const a = document.querySelector('[data-export-about]'); return a ? { ps: a.querySelectorAll('p').length, text: a.textContent } : null; })()");
//>   await frame('export-about-pdf-machina-2560');
//>   await press('[data-export-panel-back]', 500);
//>   const b6 = await ev("!document.querySelector('[data-export-about]') && !!document.querySelector('[data-export-setup]')");
//>   await press('[data-export-ask]', 500);
//>   await escape();
//>   const e6 = { card: await ev("!!document.querySelector('[data-export-about]')"), window: await isOpen() };
//>   ok('TP6 "?" opens the PDF\'s card in the settings\' place; Back returns; Escape closes the card and not the window',
//>     !!a6 && a6.ps === 3 && a6.text.includes('Courier Prime') && b6 && !e6.card && e6.window, { ps: a6?.ps, b6, e6 });
  await choose('pdf', 2000);
  const a6 = await ev("(() => { const f = document.querySelector('[data-format-face] span'); return { font: f?.textContent ?? null, ask: !!document.querySelector('[data-export-ask]'), card: !!document.querySelector('[data-export-about]') }; })()");
  await press('[data-export-ownline] [data-export-section]', 500);
  const b6 = await ev("!!document.querySelector('[data-export-section-panel]')");
  await escape();
  const e6 = { card: await ev("!!document.querySelector('[data-export-section-panel]')"), window: await isOpen() };
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"):
  //> ok('TP6 the PDF says its font in a row, with no "?"; Escape closes a Section\'s settings and not the window', a6.font === 'Courier Prime' && !a6.ask && !a6.card && b6 && !e6.card && e6.window, { a6, b6, e6 });
  ok('TP6 the PDF says its font in a row, with no "?"; Escape closes a Section\'s settings and not the window', a6.font === 'Times New Roman' && !a6.ask && !a6.card && b6 && !e6.card && e6.window, { a6, b6, e6 });

  // ---- TP7, a fold ----
  await choose('docx');
  const fold = () => ev("({ open: document.querySelector('[data-export-fold=\"out\"]')?.getAttribute('aria-expanded'), rows: document.querySelectorAll('[data-export-row]').length, count: document.querySelector('[data-export-count]')?.textContent.trim() ?? null })");
  const f0 = await fold();
  await press('[data-export-fold="out"]', 400);
  const f1 = await fold();
  await press('[data-export-fold="out"]', 400);
  const f2 = await fold();
  // SUPERSEDED (Fable, Dec 26, 10:28: a Section with nothing in it stays home until she ticks it; the third here has no words), the old line verbatim:
  //> ok('TP7 the fold shuts and opens, and says how many Sections go out', !!f0 && f0.count === '3 of 3 Sections' && f1.open === 'false' && f1.rows === 0 && f2.open === 'true' && f2.rows === 3, { f0, f1, f2 });
  ok('TP7 the fold shuts and opens, and says how many Sections go out', !!f0 && f0.count === '2 of 3 Sections' && f1.open === 'false' && f1.rows === 0 && f2.open === 'true' && f2.rows === 3, { f0, f1, f2 });

  // ---- TP8, moving a Section ----
  const [s1, s2, s3] = ids;
  await ev(`document.querySelector('[data-export-grip="${s3}"]')?.focus(); null`);
  await app.key('ArrowUp'); await sleep(700);
  const up = { list: await order(), doc: await docOrder(s1), grip: await ev("document.activeElement?.getAttribute('data-export-grip') ?? null") };
  await app.key('ArrowDown'); await sleep(700);
  const down = await order();
  await ev(`(() => { const dt = new DataTransfer(); const g = document.querySelector('[data-export-grip="${s1}"]'), row = document.querySelector('[data-export-row="${s3}"]'); if (!g || !row) return false; const y = row.getBoundingClientRect().bottom - 2;
    g.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
    row.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, clientY: y }));
    row.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientY: y }));
    g.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt })); return true; })()`);
  await sleep(700);
  const dropped = { list: await order(), doc: await docOrder(s1) };
  await ev(`document.querySelector('[data-export-grip="${s1}"]')?.focus(); null`);
  await app.key('ArrowUp'); await sleep(700);
  await ev(`document.querySelector('[data-export-grip="${s1}"]')?.focus(); null`);
  await app.key('ArrowUp'); await sleep(700);
  const home = await order();
  ok('TP8 the arrows and a drag move a Section, in the list and in the Doc; the grip keeps the focus',
    J(up.list) === J([s1, s3, s2]) && J(up.doc) === J([s1, s3, s2]) && up.grip === s3 && J(down) === J([s1, s2, s3]) && J(dropped.list) === J([s2, s3, s1]) && J(dropped.doc) === J([s2, s3, s1]) && J(home) === J([s1, s2, s3]), { up, down, dropped, home });

  // ---- TP9, a Section's own settings ----
  const own9 = await ev("({ pills: [...document.querySelectorAll('[data-export-own]')].map((p) => p.getAttribute('data-export-own')), line: document.querySelector('[data-export-ownline] span')?.textContent.trim() ?? null })");
  await press(`[data-export-section="${s2}"]`, 600);
  const name9 = await textOf('.wz-export-section-name');
  await ev("(() => { const b = [...document.querySelectorAll('[data-export-section-panel] button')].find((x) => x.textContent.trim() === 'Narrow'); b?.setAttribute('data-test-narrow', ''); return !!b; })()");
  await frame('export-section-settings-machina-2560');
  await press('[data-test-narrow]', 1500);
  await ev('window.wrizoFlushNow(); null');
  const m9 = await rows(ids);
  await press('[data-export-panel-back]', 500);
  const back9 = await ev("!!document.querySelector('[data-export-ownline]') && !document.querySelector('[data-export-section-panel]')");
  ok('TP9 the Section with margins of its own says so, and its Section Settings writes it alone',
    !!own9 && J(own9.pills) === J([s2]) && own9.line === 'Crossing Keeps Its Own Settings' && name9 === 'Crossing' && J(m9) === J(['normal', 'narrow', 'normal']) && back9, { own9, name9, m9, back9 });

  // ---- TP10, Before You Export ----
  await press('[data-export-choose]', 500);
  await press('[data-export-window] [data-attach] input', 700);
  const lines = () => ev("[...document.querySelectorAll('[data-bx-line]')].map((l) => [l.getAttribute('data-bx-line'), l.querySelector('b')?.textContent.trim(), l.querySelector('span')?.textContent.trim()])");
  const l10 = await lines();
  const head10 = await textOf('.wz-export-bx-head');
  await frame('export-before-machina-2560');
  await press('[data-bx-line="emptyParts"]', 600);
  const to3 = await ev("document.activeElement?.closest('[data-export-part]')?.getAttribute('data-export-part') ?? null");
  await press('[data-export-choose]', 400);
  await press('[data-bx-line="sources"]', 600);
  const toSrc = await ev("!!document.activeElement?.closest('[data-export-window] [data-attach]')");
  await press('[data-bx-line="planRows"]', 1500);
  const plan10 = await ev("({ window: !!document.querySelector('[data-export-window]'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') ?? null, tab: document.getElementById('wz-tutor-tab-plan')?.getAttribute('aria-selected') ?? null })");
  ok('TP10 Plan rows, then the empty Section, then the Source going out, under "Nothing Stops It"; each line goes to its thing',
    J(l10) === J([['planRows', '1', 'Plan Row With No Section'], ['emptyParts', '1', 'Section With No Words'], ['sources', '1', 'Source Going Out']]) && /Before You Export.*Nothing Stops It/.test(head10 || '') && to3 === s3 && toSrc && !!plan10 && !plan10.window && plan10.open === 'true' && plan10.tab === 'true', { l10, head10, to3, toSrc, plan10 });

  // ---- TP11, stopped ----
  ids = await open();
  await openWindow();
  // SUPERSEDED (the same order: the empty Section opens unticked, so pressing every box would tick it), the old line verbatim:
  //> for (const id of ids) await press(`[data-export-part="${id}"] input`, 400);
  await untickAll(ids);
  const st = () => ev("({ empty: document.querySelector('[data-export-sheet]')?.getAttribute('data-export-sheet') ?? null, words: document.querySelector('[data-export-sheet=\"none\"]')?.textContent.trim() ?? null, box: document.querySelector('[data-export-before].is-stopped')?.textContent.trim() ?? null, name: !!document.querySelector('[data-export-name]'), go: !!document.querySelector('[data-export-go]'), fix: document.querySelector('[data-export-tickall]')?.textContent.trim() ?? null, pager: !!document.querySelector('[data-export-pager]') })");
  await frame('export-stopped-machina-2560');
  const s11 = await st();
  await choose('pdf', 1500);
  const p11 = await st();
  await saved();
  await press('[data-export-quick="docx"]', 700);
  const q11 = { dl: await saved(), focus: await ev("!!document.activeElement?.hasAttribute('data-export-tickall')") };
  await press('[data-export-tickall]', 900);
  const after = await ev("({ go: !!document.querySelector('[data-export-go]'), name: !!document.querySelector('[data-export-name]'), ticks: [...document.querySelectorAll('[data-export-part] input')].map((c) => c.checked) })");
  ok('TP11 nothing ticked: an empty sheet and why, the fix where Export stood, no file from an arrow; Tick Every Section brings it back',
    !!s11 && s11.empty === 'none' && s11.words === 'Nothing Ticked, Nothing To Show' && /No Section Is Ticked To Go Out/.test(s11.box || '') && !s11.name && !s11.go && s11.fix === 'Tick Every Section' && !p11.pager && J(q11.dl) === J([]) && q11.focus && after.go && after.name && J(after.ticks) === J([true, true, true]), { s11, p11: p11.pager, q11, after });

  // ---- TP12, the name and the rename ----
  await choose('docx');
  await press('[data-export-name]', 300);
  await app.cdp('Input.insertText', { text: 'Low Water Draft' });
  await sleep(500);
  const offer = await textOf('[data-export-rename]');
  const before12 = await ev("JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').map((p) => p.title)");
  await press('[data-export-rename]', 900);
  const r12 = await ev("({ titles: JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').map((p) => p.title), head: document.querySelector('[data-export-doc]')?.textContent.trim(), value: document.querySelector('[data-export-name]')?.value, ph: document.querySelector('[data-export-name]')?.getAttribute('placeholder'), offer: !!document.querySelector('[data-export-rename]'), kept: JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').map((p) => p.docSettings?.export?.name ?? null) })");
  await saved();
  await press('[data-export-go]', 900);
  const dl12 = await saved();
  ok('TP12 a typed name is offered as the Page\'s; only the press renames; the file takes the new name',
    offer === 'Rename the Page to This' && before12?.includes('Tidebreak') && !!r12 && r12.titles.includes('Low Water Draft') && r12.head === 'Low Water Draft' && r12.value === '' && r12.ph === 'Low Water Draft' && !r12.offer && r12.kept.every((k) => k === null) && J(dl12) === J(['Low Water Draft.docx']), { offer, before12, r12, dl12 });

  // ---- TP13, Ctrl + Shift + E ----
  ids = await open();
  const rect = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; if (!e.__mark) e.__mark = Math.random(); const r = e.getBoundingClientRect(); return [e.__mark, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })()");
  const caretAt = () => ev("(() => { const e = document.querySelector('.forward-only-editor'), s = getSelection(); if (!e || !s.rangeCount || !e.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; })()");
  const mode = () => ev("document.querySelector('.reorg-top .desk-mode-strip [aria-selected=\"true\"]')?.getAttribute('data-mode-key') ?? null");
  await ev("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return false; e.focus(); const n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(); if (!n) return false; const r = document.createRange(); r.setStart(n, Math.min(10, n.length)); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  await sleep(300);
  const c0 = await caretAt(), r0 = await rect(), m0 = await mode();
  await app.keyCombo('e'); await sleep(600);
  const plain = await isOpen();
  await chord();
  const opened = await isOpen();
  await frame('export-from-keys-machina-2560');
  await escape();
  const c1 = await caretAt(), r1 = await rect(), m1 = await mode();
  await app.cdp('Input.insertText', { text: 'Q' });
  await sleep(500);
  const typed = await ev("document.querySelector('.forward-only-editor')?.textContent.slice(9, 12) ?? null");
  ok('TP13 Ctrl + Shift + E opens it (Ctrl + E does not); Escape gives back the same editor, rect, mode and caret, and her next key lands there',
    c0 === 10 && !plain && opened && c1 === 10 && J(r1) === J(r0) && !!m0 && m1 === m0 && typeof typed === 'string' && typed[1] === 'Q', { c0, c1, plain, opened, r0, r1, m0, m1, typed });

  // ---- TP14, the Pages menu ----
  await wake('[data-reorg-rail] [data-category="reorg-docs"]');
  await press('[data-reorg-rail] [data-category="reorg-docs"]', 800);
  //> await until("!!document.querySelector('[data-page-acts]')", 'the Pages pop-out', 8000);
  await until("!!document.querySelector('[data-onelist], [data-page-acts]')", 'the Pages pop-out', 8000);
  //> const acts = await ev("[...document.querySelectorAll('[data-page-acts] [data-page-act]')].map((b) => [b.getAttribute('data-page-act'), b.getAttribute('title')])");
  const acts = (await pageActs(app)).map((a) => [a, a === 'export' ? 'Export' : null]);
  await frame('export-pages-menu-machina-2560');
  const r2 = await rect();
  //> await press('[data-page-act="export"]', 900);
  await pageAct(app, 'export'); await sleep(900);
  const from14 = await isOpen();
  await escape();
  const r3 = await rect();
  ok('TP14 This Page\'s acts offer Export between Copy To and Trash; it opens the window over the same page',
    J((acts || []).map((a) => a[0])) === J(['move', 'copy', 'export', 'trash']) && (acts || [])[2]?.[1] === 'Export' && from14 && J(r3) === J(r2), { acts, from14, r2, r3 });

  // ---- TP15, Publish's button ----
  await openSheet();
  const pub = await ev("(() => { const b = document.querySelector('[data-pub-window]'); return b ? { text: b.textContent.trim(), title: b.getAttribute('title'), arrow: !!b.querySelector('svg') } : null; })()");
  await frame('export-publish-foot-machina-2560');
  ok('TP15 Publish\'s Export has the arrow and names its keys', !!pub && pub.text === 'Export' && pub.arrow && pub.title === 'Opens the Export Window · Ctrl + Shift + E', pub);

  // ================= 1366 =================
  ids = await open({ width: 1366, height: 768 });
  await openWindow();
  const fit = () => ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const wr = w.getBoundingClientRect();
    const inside = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= wr.left - 0.5 && r.right <= wr.right + 0.5 && r.top >= wr.top - 0.5 && r.bottom <= wr.bottom + 0.5; };
    const miss = ['[data-export-back]', '[data-export-close]', '.wz-export-keys', '[data-export-quick="docx"]', '[data-export-quick="txt"]', '[data-export-copy="text"]', '[data-export-copy="formatted"]', '[data-export-preview]', '[data-export-before]', '[data-export-name]', '[data-export-go]'].filter((s) => !inside(s));
    const cols = [...w.querySelectorAll('.wz-export-cols > section')].map((c) => { const r = c.getBoundingClientRect(); return { l: r.left, r: r.right, side: c.scrollWidth - c.clientWidth }; });
    const wide = [...w.querySelectorAll('.wz-export-how .wz-page-setup-row')].filter((e) => e.scrollWidth > e.clientWidth + 1).length;
    return { miss, cols, wide, window: [Math.round(wr.width), Math.round(wr.height)] }; })()`);
  const g0 = await fit();
  await frame('export-rest-machina-1366');
  await press('[data-export-choose]', 400);
  await press('[data-attach] input', 700);
  await press('[data-export-choose]', 400);
  const g1 = await fit();
  await frame('export-before-machina-1366');
  await choose('md');
  await frame('export-md-machina-1366');
  const apart = (g) => !!g && g.cols.length === 3 && g.cols[0].r <= g.cols[1].l + 0.5 && g.cols[1].r <= g.cols[2].l + 0.5 && g.cols.every((c) => c.side <= 1);
  ok('TP16 at 1366 × 768 the window is 1290 × 700 and holds it all, with the three lines too; three columns apart, none scrolling sideways',
    !!g0 && !!g1 && J(g0.window) === J([1290, 700]) && g0.miss.length === 0 && g1.miss.length === 0 && g0.wide === 0 && apart(g0) && apart(g1), { g0, g1 });
  // the second section head of the middle column (here Markdown's) stands clear of the row above it; a row's two cards name their ways on one line; a card under the pointer fills
  await hover('[data-export-way="docx"] .wz-export-pick', 500);
  const g17 = await ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null;
    const folds = [...w.querySelectorAll('.wz-export-how > .wz-export-fold')], head = folds[1], above = head?.previousElementSibling;
    const tops = [...w.querySelectorAll('.wz-export-card')].map((c) => Math.round(c.querySelector('.wz-export-name').getBoundingClientRect().top));
    const fillOf = (k) => getComputedStyle(w.querySelector('[data-export-way="' + k + '"]')).backgroundColor;
    return { gap: head && above ? Math.round(head.getBoundingClientRect().top - above.getBoundingClientRect().bottom) : null, tops, hovered: fillOf('docx'), rest: fillOf('pdf') }; })()`);
  // SUPERSEDED (Dec 24, EXPORT: six cards, three rows of two), the old line verbatim:
  // ok('TP17 at 1366 a section head stands clear of the row above, a row\'s two card names stand on one line, and a card under the pointer fills',
  //   !!g17 && g17.gap >= 8 && g17.tops.length === 5 && Math.abs(g17.tops[0] - g17.tops[1]) <= 1 && Math.abs(g17.tops[2] - g17.tops[3]) <= 1 && g17.hovered !== g17.rest, g17);
  ok('TP17 at 1366 a section head stands clear of the row above, a row\'s two card names stand on one line, and a card under the pointer fills',
    !!g17 && g17.gap >= 8 && g17.tops.length === 6 && Math.abs(g17.tops[0] - g17.tops[1]) <= 1 && Math.abs(g17.tops[2] - g17.tops[3]) <= 1 && Math.abs(g17.tops[4] - g17.tops[5]) <= 1 && g17.hovered !== g17.rest, g17);
  await untickAll(ids);
  await frame('export-stopped-machina-1366');

  ok('TP0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 10), shut });
}, { label: 'export-win-tip1' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1600)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nEXPORT-WIN-TIP1 VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-TIP1 VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
