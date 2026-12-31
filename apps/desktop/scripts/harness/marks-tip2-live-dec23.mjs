// MARKS, TIP 2, IN THE REAL APP (INK, Dec 23; Fable's brief 8:53 am, Comments). Companion to marks-tip1-live-dec23.mjs: the same fixture, the same real presses (a real pointer on a button, real key events in the box).
// Machina, Draft, the Back menu's Feedback tab open, at 1366.
//   Q1  the Comment button over selected words makes a Blue mark and opens its box UNDER the words (never over them), her words in it with the caret in the box
//   Q2  her words typed in the box are kept as she types (stored, no Save), the list row says them with the number 1 and the words under it, and a number 1 stands in the margin: past the column, inside the window
//   Q3  THE PAGE STANDS STILL: the editor's rect and every row's first word are the same with no mark, with the Comment (numbers and box open) and with the eye shut
//   Q4  Esc closes the box and her caret is back where it was; Ctrl Z takes the words she put in the box back in ONE step (the mark is a plain highlight again), a second takes the mark
//   Q5  a number in the margin opens its box; the same colour pressed over a Comment's words opens the box and does NOT take the Comment off
//   Q6  her words deleted: a plain highlight goes with them, a Comment STAYS in the list with "Its words are gone." and no number; Ctrl Z brings the words, the highlight and the number back
//   Q7  with the Back menu shut the numbers and the box still work
//   Q8  a line with more Comments than its margin holds shows as many numbers as fit and then "+N"; pressing it lights those rows in the list
//   Q9  nothing leaks into the words: the editor's text is the entry's, byte for byte, with Comments, the box open and the numbers drawn; the numbers and the box are not inside the editor
// Run: harness.yml files=marks-tip2-live-dec23.mjs (Actions or the box).
import { withHarness } from '../runtime-verify.mjs';
import { presser } from './visual-ink/press.mjs';
import { menuAt } from '../menu-at.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const ID = 'mk4-page';
const TEXT = 'The tide had gone out further than anyone could remember.\nHe had meant to be gone by now. The Warden\'s letter was folded in his pocket, soft at the creases from being read.\nBelow him a girl was walking out across the flats with a bucket.\nShe did not look up. Nobody on the quay looked at anybody that morning.\nThe mud took his boots to the ankle.';
const ED = '.forward-only-editor';

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await wait("!!document.querySelector('.wz-arrival')", 15000);
  await wait("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoPatchEntry === 'function'", 15000);
  await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: TEXT, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); true`);

  const stored = (id) => ev(`(() => { try { const r = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return r ? { text: r.text, marks: (r.pageSettings && r.pageSettings.marks) || [] } : null; } catch { return null; } })()`);
  const liveMarks = async (id) => ((await stored(id))?.marks || []).filter((m) => !m.gone);
  const open = async (id) => {
    await ev(`window.wrizoTheme && window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow(); true`);
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0#/page/${id}'); true`);
    await app.reload();
    await wait(`!!document.querySelector('${ED}') && !!document.querySelector('.wz-tutor-grip')`, 25000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await wait('!!window.wrizoThemePrefs', 15000);
    await ev("window.wrizoThemePrefs.set({ page: 'light' }); true");
    await sleep(900);
    // (menus of Dec 25: the lenses, the counts and Analyze stand under Checks at the menu's foot, her Facts and notes under What the AI Keeps; the menu opens at its tab)
    //> if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> if ((await ev("[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => e.id.replace('wz-tutor-tab-', ''))")).includes('tutor')) await press('#wz-tutor-tab-tutor', 400);
    await menuAt(app, 'right', 'tutor'); await sleep(400);
    await sleep(500);
  };
  const select = (a, b) => ev(`(() => { const ed = document.querySelector('${ED}'); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n, pos = 0, sn, so, en, eo; while ((n = w.nextNode())) { const len = n.nodeValue.length; if (sn === undefined && ${a} <= pos + len) { sn = n; so = ${a} - pos; } if (${b} <= pos + len) { en = n; eo = ${b} - pos; break; } pos += len; } ed.focus({ preventScroll: true }); const r = document.createRange(); r.setStart(sn, so); r.setEnd(en, eo); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return String(s); })()`);
  const selectWords = (s) => { const i = TEXT.indexOf(s); return select(i, i + s.length); };
  const spans = () => ev(`[...document.querySelectorAll('${ED} .wz-mk')].map((s) => ({ c: s.className.replace('wz-mk ', ''), id: s.dataset.mk, t: s.textContent }))`);
  const rowsOf = () => ev("[...document.querySelectorAll('[data-mark-row]')].map((r) => ({ id: r.dataset.markRow, c: r.dataset.markColour, t: r.textContent, n: r.querySelector('[data-mark-n]')?.dataset.markN ?? null, gone: r.dataset.gone === 'true', lit: r.dataset.lit === 'true' }))");
  const geometry = () => ev(`(() => { const ed = document.querySelector('${ED}'); const r = ed.getBoundingClientRect(); const rows = [...ed.querySelectorAll('.wz-row')].map((row) => { const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); const n = w.nextNode(); if (!n) return null; const g = document.createRange(); g.setStart(n, 0); g.setEnd(n, Math.min(1, n.nodeValue.length)); const q = g.getBoundingClientRect(); return [Math.round(q.left * 10) / 10, Math.round(q.top * 10) / 10]; }); return { rect: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10), rows }; })()`);
  const edText = () => ev(`document.querySelector('${ED}').textContent.replace(/\\u200b/g, '')`);
  const boxRect = () => ev("(() => { const b = document.querySelector('[data-mark-box]'); if (!b) return null; const r = b.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width }; })()");
  const wordsRect = (s) => ev(`(() => { const ed = document.querySelector('${ED}'); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.nodeValue.indexOf(${J(s)}); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + ${s.length}); const q = g.getBoundingClientRect(); return { top: q.top, bottom: q.bottom, left: q.left, right: q.right }; } } return null; })()`);
  const numbers = () => ev("[...document.querySelectorAll('[data-mark-number]')].map((b) => { const r = b.getBoundingClientRect(); return { id: b.dataset.markNumber, t: b.textContent, left: r.left, top: r.top, right: r.right }; })");
  // chrome dissolves while she writes (in the box too) and wakes on a real move of the mouse (useChromeDissolve: 12 px inside 400 ms); the presser's 1 px approach is not one
  const wake = async () => { for (const [x, y] of [[640, 300], [700, 320], [760, 340], [820, 360]]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons: 0 }); await sleep(40); } await sleep(1000); };
  // her keys on the page (Ctrl Z, Backspace) are "the writer resumed writing" and the Back menu vanishes by its own law (Tutor.tsx): a check that needs the list opens it again, as she would, with the grip
  //> const menu = async () => { if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press('.wz-tutor-grip', 800); await wake(); } };
  const menu = async () => { if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await menuAt(app, 'right', 'tutor'); await wake(); } };
  const typeInBox = async (s) => { await ev("document.querySelector('[data-mark-words]')?.focus(); true"); await app.typeKeys(s); await sleep(500); };

  await open(ID);
  const geo0 = await geometry();
  const panelNow = () => ev("(() => { const p = document.querySelector('.wz-tutor-panel'); const d = document.documentElement; return { open: p && p.getAttribute('data-open'), writing: d.getAttribute('data-writing'), ae: document.activeElement && (document.activeElement.className || document.activeElement.tagName) }; })()");
  const panel0 = await panelNow();
  await wake();   // CONTROL: the same real mouse moves with no mark on the page; the page must be where it is after them whatever the marks do
  const geoCtl = await geometry();
  const panelCtl = await panelNow();
  console.log(`  [Q3] control (no mark), before ${J(geo0.rect)} ${J(panel0)}; after real mouse moves ${J(geoCtl.rect)} ${J(panelCtl)}`);
  const [a1] = [TEXT.indexOf('folded in his pocket')];

  // Q1: the Comment button
  await selectWords('folded in his pocket');
  await sleep(300);
  await press('[data-marks] [data-mark-comment]', 600);
  const wr = await wordsRect('folded in his pocket');
  const br = await boxRect();
  const m1 = await liveMarks(ID);
  const focused = await ev("document.activeElement?.hasAttribute('data-mark-words')");
  ok('Q1 the Comment button over selected words makes a Blue mark and opens its box UNDER the words, never over them, with the caret in the box',
    m1.length === 1 && m1[0].c === 1 && m1[0].q === 'folded in his pocket' && !!br && wr && br.top >= wr.bottom - 1 && br.bottom <= 768 && br.left >= 0 && br.right <= 1366 && focused === true, J({ m1: m1.map((m) => m.q), br, wr, focused }));

  // Q2: her words, kept as she types
  await typeInBox('Keep this, do not explain it.');
  const m2 = await liveMarks(ID);
  const r2 = await rowsOf();
  const nums2 = await numbers();
  const col = await ev(`(() => { const ed = document.querySelector('${ED}'); const rr = ed.getBoundingClientRect(); return { right: rr.right, pr: parseFloat(getComputedStyle(ed).paddingRight) || 0 }; })()`);
  ok('Q2 her words typed in the box are kept as she types (stored with no Save); the list says them with the number 1; a number 1 stands in the margin past the column and inside the window',
    m2.length === 1 && m2[0].note === 'Keep this, do not explain it.' && r2.length === 1 && r2[0].n === '1' && /Keep this, do not explain it\./.test(r2[0].t) && nums2.length === 1 && nums2[0].t === '1' && nums2[0].left >= col.right - col.pr && nums2[0].right <= 1366, J({ note: m2[0]?.note, r2, nums2, col }));

  // Q3: the page stands still
  const geoOn = await geometry();
  const geoDim = await (async () => { await sleep(3500); return geometry(); })();   // the chrome has dissolved by now (written in the box)
  await wake();
  const geoWoke = await geometry();
  await press('[data-marks-eye]', 500);
  const geoShut = await geometry();
  await press('[data-marks-eye]', 500);
  console.log(`  [Q3] editor rect: no mark ${J(geo0.rect)}; Comment, box open ${J(geoOn.rect)}; chrome dissolved ${J(geoDim.rect)}; chrome woken ${J(geoWoke.rect)}; eye shut ${J(geoShut.rect)}`);
  ok('Q3 the page stands still: the editor\'s rect and every row\'s first word are the same with no mark, with the Comment (its number and box open) and with the eye shut', J(geoOn) === J(geoCtl) && J(geoDim) === J(geoCtl) && J(geoWoke) === J(geoCtl) && J(geoShut) === J(geoCtl), J({ a: geo0.rect, ctl: geoCtl.rect, b: geoOn.rect, dim: geoDim.rect, woke: geoWoke.rect, c: geoShut.rect, panelCtl, panelWoke: await panelNow() }));

  // Q4: Esc, caret back, one Undo step for the words
  await ev("document.querySelector('[data-mark-words]')?.focus(); true");
  await app.key('Escape'); await sleep(500);
  const boxGone = (await boxRect()) === null;
  const caretBack = await ev(`(() => { const s = getSelection(); return String(s) === 'folded in his pocket' || (document.activeElement === document.querySelector('${ED}') && s.rangeCount > 0); })()`);
  await ev(`document.querySelector('${ED}').focus({ preventScroll: true }); true`);
  await app.keyCombo('z'); await sleep(500);
  const afterU1 = await liveMarks(ID);
  await app.keyCombo('z'); await sleep(500);
  const afterU2 = await liveMarks(ID);
  ok('Q4 Esc closes the box and her caret is back on the page; Ctrl Z takes her words from the box back in ONE step (the mark is a plain highlight again), a second Ctrl Z takes the mark', boxGone && caretBack && afterU1.length === 1 && !afterU1[0].note && afterU2.length === 0, J({ boxGone, caretBack, u1: afterU1.map((m) => m.note ?? null), u2: afterU2.length }));
  await app.keyCombo('z', { shift: true }); await app.keyCombo('z', { shift: true }); await sleep(600);   // Redo both: the Comment is back

  // Q5: a number opens its box; the same colour on a Comment opens it and does not take it off
  const nBefore = await numbers();
  if (nBefore.length) await press(`[data-mark-number="${nBefore[0].id}"]`, 600);
  const opened = (await boxRect()) !== null;
  await app.key('Escape'); await sleep(400);
  await selectWords('folded in his pocket'); await sleep(300);
  await menu();
  await selectWords('folded in his pocket'); await sleep(300);
  const probe5 = await ev(`(() => { const e = document.querySelector('[data-marks] [data-mark-colour="1"]'); if (!e) return null; const chain = []; for (let n = e; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.opacity !== '1' || cs.visibility !== 'visible') chain.push(String(n.className || n.tagName).slice(0, 40) + ':' + cs.opacity + ':' + cs.visibility); } const p = document.querySelector('.wz-tutor-panel'); return { chain, open: p && p.getAttribute('data-open'), dis: e.disabled, ae: document.activeElement && String(document.activeElement.className || document.activeElement.tagName).slice(0, 40) }; })()`);
  console.log('  [Q5] before the colour press: ' + J(probe5));
  await press('[data-marks] [data-mark-colour="1"]', 600);
  const still = await liveMarks(ID);
  const openedAgain = (await boxRect()) !== null;
  ok('Q5 a number in the margin opens its box; the same colour over a Comment\'s own words opens the box and does NOT take the Comment off', nBefore.length === 1 && opened && openedAgain && still.length === 1 && still[0].note === 'Keep this, do not explain it.', J({ un: unreached.slice(-2), sel: await ev('String(getSelection())'), n: nBefore.length, opened, openedAgain, still: still.map((m) => m.note) }));
  await ev("document.querySelector('[data-mark-box-close]')?.click(); true"); await sleep(400);

  // Q6: words deleted
  await open(ID);
  const plainAt = TEXT.indexOf('Nobody on the quay');
  await select(plainAt, plainAt + 'Nobody on the quay'.length); await sleep(300);
  await press('[data-marks] [data-mark-colour="2"]', 500);       // a plain Rose highlight
  const i6 = TEXT.indexOf('He had meant to be gone by now. The Warden\'s letter was folded in his pocket, soft at the creases from being read.');
  await select(i6, i6 + 'He had meant to be gone by now. The Warden\'s letter was folded in his pocket, soft at the creases from being read.'.length);
  await sleep(200);
  await app.key('Backspace'); await sleep(900);
  const r6 = await rowsOf();
  const comment6 = r6.find((r) => /Keep this/.test(r.t));
  const nums6 = await numbers();
  const spans6 = await spans();
  ok('Q6 her words deleted: a Comment STAYS in the list, saying "Its words are gone.", with no number; the highlight on other words stands',
    !!comment6 && comment6.gone && comment6.n === null && /Its words are gone\./.test(comment6.t) && nums6.length === 0 && spans6.some((s) => /Nobody on the quay/.test(s.t)), J({ r6: r6.map((r) => ({ t: r.t.slice(0, 60), n: r.n, gone: r.gone })), nums6: nums6.length, spans6: spans6.length }));
  await ev(`document.querySelector('${ED}').focus({ preventScroll: true }); true`);
  await app.keyCombo('z'); await sleep(900);
  const r6b = await rowsOf();
  const nums6b = await numbers();
  ok('Q6 Ctrl Z brings the words back, and the Comment has its words and its number again', (await edText()) === TEXT && r6b.some((r) => /Keep this/.test(r.t) && r6b.find((x) => x === r)?.n === '1' && !r.gone) && nums6b.length === 1, J({ same: (await edText()) === TEXT, r6b: r6b.map((r) => ({ n: r.n, gone: r.gone })), nums6b: nums6b.length }));

  // Q9 (first half): nothing leaks
  ok('Q9 nothing leaks into the words: the editor\'s text is the entry\'s text byte for byte, and the numbers and the box are not inside the editor', (await edText()) === TEXT && (await ev(`!document.querySelector('${ED} [data-mark-number], ${ED} [data-mark-box]')`)), J({ same: (await edText()) === TEXT }));

  // Q10: Fable's points of Dec 23, 12:53 pm (L109), read from the real rows
  await menu();
  // SUCCESSOR (FIX; Nick, Dec 30: a Comment's row has Delete Comment in plain sight; a highlight's has its x). Inside the reading below, its line as it was, verbatim:
  //> face: f(cw).fontFamily, qface: f(cq).fontFamily, uiface: f(go).fontFamily, cSize: parseFloat(f(cw).fontSize), qSize: parseFloat(f(cq).fontSize), hSize: parseFloat(f(hw).fontSize), binOpacity: f(c.querySelector('.wz-marks-bin')).opacity, row: { left: r(c).left, top: r(c).top } };
  const q10 = await ev(`(() => {
    const rows = [...document.querySelectorAll('[data-mark-row]')];
    const c = rows.find((r) => r.dataset.comment === 'true'), h = rows.find((r) => r.dataset.comment !== 'true');
    if (!c || !h) return null;
    const cw = c.querySelector('.wz-marks-comment-words'), cq = c.querySelector('.wz-marks-said .wz-marks-words'), hw = h.querySelector('.wz-marks-words'), n = c.querySelector('.wz-marks-num'), sw = h.querySelector('.wz-marks-swatch'), go = c.querySelector('.wz-marks-go');
    const r = (el) => el.getBoundingClientRect(), f = (el) => getComputedStyle(el);
    return { cwLeft: r(cw).left, hwLeft: r(hw).left, numW: r(n).width, swW: r(sw).width, numMid: r(n).top + r(n).height / 2, cwMid: r(cw).top + r(cw).height / 2, cqMid: r(cq).top + r(cq).height / 2,
      face: f(cw).fontFamily, qface: f(cq).fontFamily, uiface: f(go).fontFamily, cSize: parseFloat(f(cw).fontSize), qSize: parseFloat(f(cq).fontSize), hSize: parseFloat(f(hw).fontSize), binOpacity: f(c.querySelector('.wz-marks-uncomment')).opacity, hRow: { left: r(h).left, top: r(h).top }, row: { left: r(c).left, top: r(c).top } };
  })()`);
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 700, y: 650, buttons: 0 }); await sleep(500);
  const canHover = await ev("!matchMedia('(hover:none) and (pointer:coarse)').matches");   // it asked for (hover:hover) until Dec 23, 7:20 pm (one rule everywhere, Fable, Dec 23, 2:28 pm)
  // SUCCESSOR (FIX; Nick, Dec 30: a Comment's row has Delete Comment in plain sight; a highlight's has its x). The old line, verbatim:
  //> const binOff = await ev("getComputedStyle(document.querySelector('[data-mark-row][data-comment=\"true\"] .wz-marks-bin')).opacity");
  const binOff = await ev("getComputedStyle(document.querySelector('[data-mark-row]:not([data-comment]) .wz-marks-bin')).opacity");
  const comOff = await ev("getComputedStyle(document.querySelector('[data-mark-row][data-comment=\"true\"] .wz-marks-uncomment')).opacity");
  // SUCCESSOR (FIX; Nick, Dec 30: a Comment's row has Delete Comment in plain sight; a highlight's has its x). The old line, verbatim:
  //> if (q10) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: q10.row.left + 20, y: q10.row.top + 10, buttons: 0 }); await sleep(120); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: q10.row.left + 40, y: q10.row.top + 12, buttons: 0 }); await sleep(500); }
  if (q10) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: q10.hRow.left + 20, y: q10.hRow.top + 10, buttons: 0 }); await sleep(120); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: q10.hRow.left + 40, y: q10.hRow.top + 12, buttons: 0 }); await sleep(500); }
  // SUCCESSOR (FIX; Nick, Dec 30: a Comment's row has Delete Comment in plain sight; a highlight's has its x). The old line, verbatim:
  //> const binOn = await ev("getComputedStyle(document.querySelector('[data-mark-row][data-comment=\"true\"] .wz-marks-bin')).opacity");
  const binOn = await ev("getComputedStyle(document.querySelector('[data-mark-row]:not([data-comment]) .wz-marks-bin')).opacity");
  const comOn = await ev("getComputedStyle(document.querySelector('[data-mark-row][data-comment=\"true\"] .wz-marks-uncomment')).opacity");
  // PARKED (menus piece D, Fable, Dec 25: in On This Page a row reads the marked words first, then the Comment, in the menu's own face). As it stood:
  //> ok('Q10 (points 1 to 5) one column: a highlight\'s words and a Comment\'s start on one edge, the swatch and the number are one width; the number stands at her first line; her words are in the reading face, the Comment 2 over and the marked words quiet at the row\'s size; the x is off until the pointer is on the row where the machine can hover, and always there where it cannot',
  //> !!q10 && Math.abs(q10.cwLeft - q10.hwLeft) < 0.75 && Math.abs(q10.numW - q10.swW) < 0.5 && Math.abs(q10.numMid - q10.cwMid) < 4 && q10.face === q10.qface && q10.face !== q10.uiface && Math.abs(q10.cSize - q10.qSize - 2) < 0.1 && Math.abs(q10.qSize - q10.hSize) < 0.1 && (canHover ? Number(binOff) === 0 && Number(binOn) === 1 : Number(binOff) === 1 && Number(binOn) === 1), J({ canHover, q10, binOff, binOn }));
  // SUCCESSOR (FIX; Nick, Dec 30: a Comment's row has Delete Comment in plain sight; a highlight's has its x). The old line, verbatim:
  //> ok('Q10 [successor] (points 1 to 5) one column: a highlight\'s words and a Comment\'s start on one edge, the swatch and the number are one width; the number stands at the row\'s first line, the marked words, with the Comment 2 over them under it; the x is off until the pointer is on the row where the machine can hover, and always there where it cannot',
  ok('Q10 [successor] (points 1 to 5) one column: a highlight\'s words and a Comment\'s start on one edge, the swatch and the number are one width; the number stands at the row\'s first line, the marked words, with the Comment 2 over them under it; a highlight\'s x is off until the pointer is on its row where the machine can hover, and always there where it cannot; a Comment\'s Delete is in plain sight',
    // SUCCESSOR (FIX; Nick, Dec 30: a Comment's row has Delete Comment in plain sight; a highlight's has its x). The old line, verbatim:
    //> !!q10 && Math.abs(q10.cwLeft - q10.hwLeft) < 0.75 && Math.abs(q10.numW - q10.swW) < 0.5 && Math.abs(q10.numMid - q10.cqMid) < 6 && q10.cqMid < q10.cwMid && Math.abs(q10.cSize - q10.qSize - 2) < 0.1 && Math.abs(q10.qSize - q10.hSize) < 0.1 && (canHover ? Number(binOff) === 0 && Number(binOn) === 1 : Number(binOff) === 1 && Number(binOn) === 1), J({ canHover, q10, binOff, binOn }));
    !!q10 && Math.abs(q10.cwLeft - q10.hwLeft) < 0.75 && Math.abs(q10.numW - q10.swW) < 0.5 && Math.abs(q10.numMid - q10.cqMid) < 6 && q10.cqMid < q10.cwMid && Math.abs(q10.cSize - q10.qSize - 2) < 0.1 && Math.abs(q10.qSize - q10.hSize) < 0.1 && (canHover ? Number(binOff) === 0 && Number(binOn) === 1 : Number(binOff) === 1 && Number(binOn) === 1) && Number(comOff) === 1 && Number(comOn) === 1, J({ canHover, q10, binOff, binOn, comOff, comOn }));
  await selectWords('folded in his pocket'); await sleep(200);
  const nowNum = await numbers();
  if (nowNum.length) await press(`[data-mark-number="${nowNum[0].id}"]`, 700);
  const lit10 = await ev(`(() => { const li = document.querySelector('[data-mark-row][data-open="true"]'); const b = document.querySelector('[data-mark-box]'); const w = document.querySelector('[data-mark-words]'); if (!li || !b || !w) return null; const g = getComputedStyle(li.querySelector('.wz-marks-go')), bs = getComputedStyle(b), ws = getComputedStyle(w); return { shadow: g.boxShadow, bg: g.backgroundColor, boxBorder: bs.borderTopWidth, boxShadow: bs.boxShadow, wordsBg: ws.backgroundColor, boxBg: bs.backgroundColor, face: ws.fontFamily, page: getComputedStyle(document.querySelector('.forward-only-editor')).fontFamily }; })()`);
  // PARKED (the same: the list's face is the menu's now; the box keeps the Page's reading face). As it stood:
  //> ok('Q10 (points 6 and 7) the open Comment\'s row is lit in the list (a fill and a line at its left); the box has no line of its own, a soft shadow, and her words stand in a field with its own fill, in the reading face', !!lit10 && /inset/.test(lit10.shadow) && !/rgba\(0, 0, 0, 0\)/.test(lit10.bg) && lit10.boxBorder === '0px' && lit10.boxShadow !== 'none' && lit10.wordsBg !== lit10.boxBg && lit10.face === q10?.face, J({ lit10, face: q10?.face }));
  ok('Q10 [successor] (points 6 and 7) the open Comment\'s row is lit in the list (a fill and a line at its left); the box has no line of its own, a soft shadow, and her words stand in a field with its own fill, in the reading face', !!lit10 && /inset/.test(lit10.shadow) && !/rgba\(0, 0, 0, 0\)/.test(lit10.bg) && lit10.boxBorder === '0px' && lit10.boxShadow !== 'none' && lit10.wordsBg !== lit10.boxBg && lit10.face === lit10.page, J({ lit10, face: q10?.face }));
  await ev("document.querySelector('[data-mark-box-close]')?.click(); true"); await sleep(400);

  // Q8: more Comments on a line than the margin holds
  const ID8 = 'mk5-page';
  const LINE = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen.';
  const many = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'].map((q, i) => ({ id: 'q' + i, q, pre: LINE.slice(Math.max(0, LINE.indexOf(q + ' ') - 24), LINE.indexOf(q + ' ')), post: LINE.slice(LINE.indexOf(q + ' ') + q.length, LINE.indexOf(q + ' ') + q.length + 24), c: 1 + (i % 3), note: 'word ' + q, at: `2026-12-23T10:00:${String(10 + i)}.000Z`, h: LINE.indexOf(q + ' ') }));
  await ev(`window.wrizoCreateJournalPage(${J({ id: ID8, text: LINE, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoPatchEntry(${J(ID8)}, { pageSettings: { marks: ${J(many)} } }); window.wrizoFlushNow(); true`);
  await open(ID8);
  await sleep(700);
  const nums8 = await numbers();
  const more = await ev("[...document.querySelectorAll('[data-mark-more]')].map((b) => ({ t: b.textContent, ids: b.dataset.markMore.split(' '), right: b.getBoundingClientRect().right }))");
  await (more.length ? press('[data-mark-more]', 500) : sleep(10));
  const lit = (await rowsOf()).filter((r) => r.lit).map((r) => r.id);
  ok('Q8 a line with more Comments than its margin holds shows as many numbers as fit and then "+N"; the +N lights those rows in the list; none is past the window\'s edge',
    nums8.length >= 1 && more.length === 1 && /^\+\d+$/.test(more[0].t) && nums8.length + more[0].ids.length === 8 && J(lit.sort()) === J(more[0].ids.slice().sort()) && nums8.every((x) => x.right <= 1366) && more[0].right <= 1366, J({ nums8: nums8.length, more, lit }));

  // Q7: the Back menu shut
  await open(ID);
  await press('.wz-tutor-grip', 800);
  const shut = await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'");
  const numsShut = await numbers();
  if (numsShut.length) await press(`[data-mark-number="${numsShut[0].id}"]`, 600);
  const boxShut = (await boxRect()) !== null;
  ok('Q7 with the Back menu shut the numbers still stand and a press on one opens its box', shut && numsShut.length === 1 && boxShut, J({ shut, numsShut: numsShut.length, boxShut }));
  void a1;

  ok('every press was reachable (a real pointer pressed it)', unreached.length === 0, J(unreached));
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMARKS-TIP2-LIVE-DEC23 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMARKS-TIP2-LIVE-DEC23 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
