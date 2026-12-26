// MARKS, TIP 1, IN THE REAL APP (INK, Dec 23; Fable's brief 8:53 am, section 6 "the checks, red first"). Companion to marks-tip1-unit-dec23.mjs (the pure parts) and marks-tip0-live-dec23.mjs (the carry, split and join).
// Machina, Draft, the Back menu's Feedback tab open. A page is seeded through the app's own seams; every press is made the way she makes it (a real pointer on the list's colour, the small bar's colour); her words are typed with real key events.
//   K0  the list is at the head of Feedback: MARKS 0, three colours (off with nothing selected), the empty line
//   K1  a colour pressed over selected words in the list: the words wear it (a span of that colour, the words in order), the list says MARKS 1 and shows the words, the entry's marks hold it after a flush
//   K2  the small bar over the selection: its colour marks the words; a bar stands only while words are selected
//   K3  a mark over two lines is one mark (one row) drawn in two rows
//   K4  two overlap: the newer is drawn on the words they share; both keep their rows
//   K5  the same colour over a plain highlight's words takes it off (a stamp in the entry); another colour recolours it (one mark, same id)
//   K6  THE PAGE STANDS STILL: the editor's rect and the left, top of every row's first word are the same with no marks, with marks, and with the eye shut
//   K7  Ctrl Z in the order made: make, recolour, type, delete the marked words, then four Undos: the words and their highlight come back, the typing goes, the colour goes back, the mark goes
//   K8  the bin takes one mark off; Ctrl Z brings that one back and no other
//   K9  at the cap (200) the colours are off and the list says so
//   K10 another device's marks arriving while she has words selected do not touch her selection; they are drawn when she puts the selection down
//   K11 Free Write shows none: no spans, no list, no bar; the marks are still in the entry; Draft shows them again
//   K12 nothing leaks into the words: the editor's text is the entry's text byte for byte with marks and without
//   K15 a highlight on a numbered line and after a list, typed in, keeps its number and colour
//   K14 the eye clear of the panel's corner button; the colours as a chip, no word, no outline
//   K13 typing at 50,000 words with 200 marks costs the same as with none (per key, measured below)
// Run: harness.yml files=marks-tip1-live-dec23.mjs (Actions or the box).
import { withHarness } from '../runtime-verify.mjs';
import { presser } from './visual-ink/press.mjs';
import { menuAt } from '../menu-at.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const ID = 'mk1-page', BIG = 'mk1-big';
const T = (k) => `2026-12-23T10:00:${String(k).padStart(2, '0')}.000Z`;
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
  const open = async (id, mode = 'drafting') => {
    await ev(`window.wrizoTheme && window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', ${J(mode)}); window.wrizoFlushNow(); true`);
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0#/page/${id}'); true`);
    await app.reload();
    await wait(`!!document.querySelector('${ED}') && !!document.querySelector('.wz-tutor-grip')`, 25000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await wait('!!window.wrizoThemePrefs', 15000);
    await ev("window.wrizoThemePrefs.set({ page: 'light' }); true");
    await sleep(900);
    if (mode !== 'drafting') return;   // Free Write has no Back menu
    // (menus of Dec 25: the lenses, the counts and Analyze stand under Checks at the menu's foot, her Facts and notes under What the AI Keeps; the menu opens at its tab)
    //> if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> if ((await ev("[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => e.id.replace('wz-tutor-tab-', ''))")).includes('tutor')) await press('#wz-tutor-tab-tutor', 400);
    await menuAt(app, 'right', 'tutor'); await sleep(400);
    await sleep(500);
  };
  const select = (a, b) => ev(`(() => { const ed = document.querySelector('${ED}'); let pos = 0, sn, so, en, eo; for (const row of ed.querySelectorAll('.wz-row')) { const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let n, len = 0; const nodes = []; while ((n = w.nextNode())) { nodes.push([n, len]); len += n.nodeValue.length; } for (const [t, off] of nodes) { const s = pos + off, e = s + t.nodeValue.length; if (sn === undefined && ${a} >= s && ${a} <= e) { sn = t; so = ${a} - s; } if (en === undefined && ${b} >= s && ${b} <= e) { en = t; eo = ${b} - s; } } pos += len + 1; } ed.focus({ preventScroll: true }); const r = document.createRange(); r.setStart(sn, so); r.setEnd(en, eo); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return String(s); })()`);
  const words = (s) => { const i = TEXT.indexOf(s); return [i, i + s.length]; };
  const selectWords = (s) => { const [a, b] = words(s); return select(a, b); };
  const spans = () => ev(`[...document.querySelectorAll('${ED} .wz-mk')].map((s) => ({ c: s.className.replace('wz-mk ', ''), id: s.dataset.mk, t: s.textContent }))`);
  const spanText = async (cls) => (await spans()).filter((s) => s.c === cls).map((s) => s.t).join('|');
  const row = () => ev("[...document.querySelectorAll('[data-mark-row]')].map((r) => ({ id: r.dataset.markRow, c: r.dataset.markColour, t: r.textContent }))");
  const title = () => ev("document.querySelector('[data-marks-title]')?.textContent || ''");
  const colourBtn = (c) => `[data-marks] .wz-marks-colours [data-mark-colour="${c}"]`;
  const barBtn = (c) => `[data-marks-bar] [data-mark-colour="${c}"]`;
  const geometry = () => ev(`(() => { const ed = document.querySelector('${ED}'); const r = ed.getBoundingClientRect(); const rows = [...ed.querySelectorAll('.wz-row')].map((row) => { const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); const n = w.nextNode(); if (!n) return null; const g = document.createRange(); g.setStart(n, 0); g.setEnd(n, Math.min(1, n.nodeValue.length)); const q = g.getBoundingClientRect(); return [Math.round(q.left * 10) / 10, Math.round(q.top * 10) / 10]; }); return { rect: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10), rows }; })()`);
  const edText = () => ev(`document.querySelector('${ED}').textContent.replace(/\\u200b/g, '')`);

  await open(ID);
  // K0
  const t0 = await title();
  const disabled0 = await ev("[...document.querySelectorAll('[data-marks] .wz-marks-colours button[data-mark-colour]')].map((b) => b.disabled)");
  // PARKED (menus piece D, Dec 25: the list's head on a Page reads "On This Page"; it counts nothing). As it stood:
  //> ok('K0 the list is at the head of Feedback: MARKS 0, three colours (all off with nothing selected), the empty line', /marks\s*0/i.test(t0) && disabled0.length === 3 && disabled0.every(Boolean) && (await ev("!!document.querySelector('[data-marks-none]')")), J({ t0, disabled0 }));
  // PARKED (menus piece D: under the head "On This Page" no line is drawn when there are none). As it stood:
  //> ok('K0 [successor: the head says On This Page, with no count] the list is at the head of Feedback: MARKS 0, three colours (all off with nothing selected), the empty line', /on this page/i.test(t0) && disabled0.length === 3 && disabled0.every(Boolean) && (await ev("!!document.querySelector('[data-marks-none]')")), J({ t0, disabled0 }));
  ok('K0 [successor: the head says On This Page, with no count] the list is at the head of Feedback: MARKS 0, three colours (all off with nothing selected), under On This Page no line is drawn for none', /on this page/i.test(t0) && disabled0.length === 3 && disabled0.every(Boolean) && !(await ev("!!document.querySelector('[data-marks-none]')")), J({ t0, disabled0 }));
  const geo0 = await geometry();

  // K1: a colour from the list over selected words
  await selectWords('gone out further');
  await sleep(300);
  const enabled = await ev("[...document.querySelectorAll('[data-marks] .wz-marks-colours button[data-mark-colour]')].map((b) => !b.disabled)");
  await press(colourBtn(1), 500);
  const s1 = await spans(), m1 = await liveMarks(ID), r1 = await row();
  // PARKED (menus piece D, Dec 25: the list's head on a Page reads "On This Page"; it counts nothing). As it stood:
  //> ok('K1 a colour from the list over selected words: the words wear it, the list says MARKS 1 and shows them, and the entry holds the mark', enabled.every(Boolean) && s1.length === 1 && s1[0].c === 'wz-mk-1' && s1[0].t === 'gone out further' && /marks\s*1/i.test(await title()) && r1.length === 1 && /gone out further/.test(r1[0].t) && m1.length === 1 && m1[0].q === 'gone out further' && m1[0].c === 1, J({ enabled, s1, r1, m1: m1.map((m) => m.q) }));
  ok('K1 [successor: the head says On This Page, with no count] a colour from the list over selected words: the words wear it, the list says MARKS 1 and shows them, and the entry holds the mark', enabled.every(Boolean) && s1.length === 1 && s1[0].c === 'wz-mk-1' && s1[0].t === 'gone out further' && r1.length === 1 && /gone out further/.test(r1[0].t) && m1.length === 1 && m1[0].q === 'gone out further' && m1[0].c === 1, J({ enabled, s1, r1, m1: m1.map((m) => m.q) }));

  // K2a: a REAL drag (Fable, 9:49 am: "K2 needs a real drag, down, move, up"): the bar is not up while the pointer is down, it is up when the pointer is let go, and it goes when she clicks away
  {
    const rect = await ev(`(() => { const ed = document.querySelector('${ED}'); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.nodeValue.indexOf('The mud took'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 12); const q = r.getClientRects(); const a = q[0], z = q[q.length - 1]; return { x0: a.left + 1, y0: a.top + a.height / 2, x1: z.right - 1, y1: z.top + z.height / 2 }; } } return null; })()`);
    await app.mouseMove(rect.x0, rect.y0); await app.mouseDown(rect.x0, rect.y0);
    for (let k = 1; k <= 6; k += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x0 + ((rect.x1 - rect.x0) * k) / 6, y: rect.y0 + ((rect.y1 - rect.y0) * k) / 6, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(60); }
    await sleep(250);
    const during = await ev("!!document.querySelector('[data-marks-bar]')");
    const heldWords = await ev('String(getSelection())');
    const dragWhy = await ev(`(() => { const e = document.elementFromPoint(${rect.x0 + 40}, ${rect.y0}); const s = getSelection(); return { at: e && (e.className || e.tagName), rc: s.rangeCount, col: s.isCollapsed, anchor: s.anchorNode && s.anchorNode.nodeName, active: document.activeElement && document.activeElement.className, vh: innerHeight, sy: scrollY }; })()`);
    await app.mouseUp(rect.x1, rect.y1); await sleep(400);
    const after = await ev("!!document.querySelector('[data-marks-bar]')");
    await app.mouseMove(rect.x0, rect.y0 - 60); await app.mouseDown(rect.x0, rect.y0 - 60); await app.mouseUp(rect.x0, rect.y0 - 60); await sleep(400);
    const away = !(await ev("!!document.querySelector('[data-marks-bar]')"));
    ok('K2a a real drag: the small bar is NOT up while the pointer is down on the selection, it comes up when the pointer is let go, and it goes when she clicks away', !during && /mud/.test(heldWords) && after && away, J({ during, heldWords, after, away, rect, dragWhy }));
  }

  // K2: the small bar
  await ev(`document.querySelector('${ED}').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); true`);   // her pointer goes down on the page and drags
  await selectWords('folded in his pocket');
  const shown0 = await ev("!!document.querySelector('[data-marks-bar]')");   // not before she lets go
  await ev("document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); true");   // her pointer is let go
  await sleep(400);
  const barUp = await ev("!!document.querySelector('[data-marks-bar]')");
  const barWhy = barUp ? null : await ev(`(() => { const s = getSelection(); const r = s.rangeCount ? s.getRangeAt(0) : null; const b = r ? r.getBoundingClientRect() : null; const a = r && (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement); return { rc: s.rangeCount, col: s.isCollapsed, str: String(s).slice(0, 40), w: b && b.width, host: !!(a && a.closest('.forward-only-editor')), bars: document.querySelectorAll('.wz-marksbar').length, active: document.activeElement && document.activeElement.className }; })()`);
  await press(barBtn(2), 500);
  const s2 = await spans();
  await ev("getSelection().removeAllRanges(); document.querySelector('" + ED + "').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.querySelector('" + ED + "').blur(); document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); true");   // she clicks away: the selection goes and her pointer comes up (the hosted browser does not deliver selectionchange for a programmatic selection, so the check does not lean on it)
  await sleep(400);
  const gone1 = !(await ev("!!document.querySelector('[data-marks-bar]')"));
  await sleep(1200);
  const barGone = !(await ev("!!document.querySelector('[data-marks-bar]')"));
  const goneWhy = barGone ? null : await ev("(() => { const s = getSelection(); return { rc: s.rangeCount, str: String(s), col: s.isCollapsed, active: document.activeElement && document.activeElement.className }; })()");
  ok('K2 the small bar comes up when she lets go (not while the selection is made), its colour marks the words, and it goes when the selection does', !shown0 && barUp && s2.some((s) => s.c === 'wz-mk-2' && s.t === 'folded in his pocket') && barGone, J({ barUp, barGone, gone1, goneWhy, s2, barWhy }));

  // K3: across two lines
  const [a3] = words('soft at the creases'), [, b3] = words('Below him');
  await select(a3, b3);
  await sleep(300);
  await press(colourBtn(3), 500);
  const s3 = (await spans()).filter((s) => s.c === 'wz-mk-3');
  const ids3 = new Set(s3.map((s) => s.id));
  const rows3 = (await row()).filter((r) => r.c === '3');
  ok('K3 a mark over two lines is ONE mark (one row, one id) drawn in two rows of the page', s3.length >= 2 && ids3.size === 1 && rows3.length === 1, J({ s3, rows3 }));

  // K4: overlap, newest on top
  await selectWords('further than anyone');
  await sleep(300);
  await press(colourBtn(2), 500);
  const clash = await ev(`(() => { const t = document.querySelector('${ED}'); const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.nodeValue.indexOf('further'); if (i >= 0) { const sp = n.parentElement.closest('.wz-mk'); return sp ? sp.className : null; } } return null; })()`);
  ok('K4 two of hers overlap: the newer is drawn on the words they share, and both keep their rows', clash === 'wz-mk wz-mk-2' && (await row()).length === 4, J({ clash, rows: (await row()).length }));

  // K5: same colour takes it off, another recolours
  await selectWords('further than anyone');
  await sleep(300);
  await press(colourBtn(2), 500);
  const afterOff = await liveMarks(ID);
  await selectWords('gone out further');
  await sleep(300);
  await press(colourBtn(2), 500);
  const afterRe = await liveMarks(ID);
  const reMark = afterRe.find((m) => m.q === 'gone out further');
  const stampSeen = ((await stored(ID))?.marks || []).some((m) => m.gone);
  ok('K5 the same colour over a plain highlight takes it off (a stamp stays in the entry); another colour recolours the same mark', afterOff.length === 3 && !!reMark && reMark.c === 2 && afterRe.length === 3 && stampSeen && (await spanText('wz-mk-2')).includes('gone out further'), J({ off: afterOff.length, re: reMark && reMark.c, n: afterRe.length, stampSeen }));

  // K6: the page stands still
  const geoOn = await geometry();
  await press('[data-marks-eye]', 500);
  const geoShut = await geometry();
  const shutSpans = (await spans()).length;
  await press('[data-marks-eye]', 500);
  const geoOpen = await geometry();
  ok('K6 the page stands still: the editor\'s rect and every row\'s first word are the same with no marks, with marks, with the eye shut and open again (and the eye hides every span)', J(geo0) === J(geoOn) && J(geoOn) === J(geoShut) && J(geoShut) === J(geoOpen) && shutSpans === 0 && (await spans()).length > 0, J({ same0: J(geo0) === J(geoOn), shut: J(geoOn) === J(geoShut), open: J(geoShut) === J(geoOpen), shutSpans, a: geo0.rect, b: geoOn.rect }));

  // K12 (first half): the words are the entry's, byte for byte
  const txt = await edText();
  ok('K12 nothing leaks into the words: the editor\'s text is the entry\'s text byte for byte with marks drawn', txt === TEXT, J({ same: txt === TEXT, len: [txt.length, TEXT.length] }));

  // K8: the bin, and Undo of just that
  const before8 = (await liveMarks(ID)).map((m) => m.id).sort();
  const victim = (await row()).find((r) => r.c === '3');
  await press(`[data-mark-bin="${victim.id}"]`, 500);
  const after8 = (await liveMarks(ID)).map((m) => m.id).sort();
  await ev(`document.querySelector('${ED}').focus({ preventScroll: true }); true`);
  await app.keyCombo('z'); await sleep(500);
  const undone8 = (await liveMarks(ID)).map((m) => m.id).sort();
  ok('K8 the bin takes one mark off, and Ctrl Z brings back that one and no other', after8.length === before8.length - 1 && !after8.includes(victim.id) && J(undone8) === J(before8), J({ before8, after8, undone8 }));

  // K7: Undo in the order made, on a fresh page
  const ID2 = 'mk2-page';
  await ev(`window.wrizoCreateJournalPage(${J({ id: ID2, text: 'Alpha beta gamma delta.', createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await open(ID2);
  const T2 = 'Alpha beta gamma delta.';
  const sel2 = (s) => { const i = T2.indexOf(s); return select(i, i + s.length); };
  await sel2('beta gamma'); await sleep(300);
  await press(colourBtn(1), 400);                      // 1. make (Blue)
  await sel2('beta gamma'); await sleep(300);
  await press(colourBtn(2), 400);                      // 2. recolour (Rose)
  await ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return true; })()`);
  await app.typeKeys('zz'); await sleep(300);           // 3. type (one Undo step: a word)
  const i2 = T2.indexOf('beta gamma');
  await select(i2, i2 + 'beta gamma'.length); await sleep(200);
  await app.key('Backspace'); await sleep(500);        // 4. delete the marked words
  const st = async () => { await ev('window.wrizoFlushNow(); true'); return { text: await edText(), spans: (await spans()).map((s) => `${s.c}:${s.t}`).join('|'), live: (await liveMarks(ID2)).map((m) => m.c).join() }; };
  const s4 = await st();
  await app.keyCombo('z'); await sleep(500); const u1 = await st();
  await app.keyCombo('z'); await sleep(500); const u2 = await st();
  await app.keyCombo('z'); await sleep(500); const u3 = await st();
  await app.keyCombo('z'); await sleep(500); const u4 = await st();
  ok('K7 Ctrl Z four times goes back in the order it was made: the deleted words and their highlight come back, the typing goes, the colour goes back to Blue, the mark goes',
    !s4.text.includes('beta') && s4.live === '' && u1.text.includes('beta gamma') && u1.live === '2' && u1.text.includes('zz') && !u2.text.includes('zz') && u2.live === '2' && u3.live === '1' && u4.live === '' && u4.spans === '', J({ s4, u1, u2, u3, u4 }));

  // K7b: the highlight whose words she deleted is NOT back after a reload (Fable, 9:41 am, item 2)
  const ID6 = 'mk6-page';
  await ev(`window.wrizoCreateJournalPage(${J({ id: ID6, text: 'Alpha beta gamma delta.', createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await open(ID6);
  const T6 = 'Alpha beta gamma delta.';
  await select(T6.indexOf('beta'), T6.indexOf('beta') + 4); await sleep(300);
  await press(colourBtn(1), 500);
  await select(T6.indexOf('beta'), T6.indexOf('beta') + 4); await sleep(200);
  await app.key('Backspace'); await sleep(900);
  const gone6 = await liveMarks(ID6);
  await open(ID6);
  const back6 = await liveMarks(ID6);
  const rows6 = await row();
  ok('K7b a plain highlight whose words she deleted is written at her pause and is NOT back after a reload (no mark in the entry, no row in the list)', gone6.length === 0 && back6.length === 0 && rows6.length === 0 && (await spans()).length === 0, J({ gone6: gone6.length, back6: back6.length, rows6: rows6.length }));

  // K9: the cap
  const BIGTEXT = Array.from({ length: 450 }, (_, i) => `w${i}x`).join(' ');
  const capMarks = Array.from({ length: 200 }, (_, i) => { const q = `w${i}x`, at = BIGTEXT.indexOf(q + ' '); return { id: 'cap' + i, q, pre: BIGTEXT.slice(Math.max(0, at - 24), at), post: BIGTEXT.slice(at + q.length, at + q.length + 24), c: 1 + (i % 3), at: T(i % 59), h: at }; });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'mk3-cap', text: BIGTEXT, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoPatchEntry('mk3-cap', { pageSettings: { marks: ${J(capMarks)} } }); window.wrizoFlushNow(); true`);
  await open('mk3-cap');
  await select(BIGTEXT.indexOf('w300x'), BIGTEXT.indexOf('w300x') + 5); await sleep(300);
  const capDisabled = await ev("[...document.querySelectorAll('[data-marks] .wz-marks-colours button[data-mark-colour]')].map((b) => b.disabled)");
  // PARKED (menus piece D, Dec 25: the list's head on a Page reads "On This Page"; it counts nothing). As it stood:
  //> ok('K9 at the cap (200) the colours are off and the list says so', capDisabled.length === 3 && capDisabled.every(Boolean) && (await ev("!!document.querySelector('[data-marks-cap]')")) && /marks\s*200/i.test(await title()), J({ capDisabled, t: await title() }));
  ok('K9 [successor: the head says On This Page, with no count] at the cap (200) the colours are off and the list says so', capDisabled.length === 3 && capDisabled.every(Boolean) && (await ev("!!document.querySelector('[data-marks-cap]')")) && /on this page/i.test(await title()), J({ capDisabled, t: await title() }));

  // K10: arriving marks, with a selection held
  await open(ID);
  await selectWords('mud took his boots'); await sleep(300);
  const selBefore = await ev("String(getSelection())");
  const spansBefore = (await spans()).length;
  const row10 = await liveMarks(ID);
  const elsewhere = { id: 'else1', q: 'did not look up', pre: 'with a bucket.\nShe ', post: '. Nobody on the quay looked', c: 3, at: T(40), h: TEXT.indexOf('did not look up') };
  await ev(`(() => { const row = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(ID)}); window.wrizoPatchEntry(${J(ID)}, { pageSettings: { ...(row.pageSettings || {}), marks: [...((row.pageSettings && row.pageSettings.marks) || []), ${J(elsewhere)}] } }); window.wrizoFlushNow(); return true; })()`);
  await sleep(1800);
  const selAfter = await ev("String(getSelection())");
  const heldDrawn = (await spans()).some((s) => s.t === 'did not look up');
  await ev("getSelection().removeAllRanges(); true");
  await sleep(1500);
  const putDownDrawn = (await spans()).some((s) => s.t === 'did not look up');
  ok('K10 another device\'s mark arriving while she holds words selected leaves her selection and the rows alone, and is drawn when she puts the selection down', selBefore === 'mud took his boots' && selAfter === selBefore && !heldDrawn && putDownDrawn && row10.length >= 1, J({ selBefore, selAfter, heldDrawn, putDownDrawn, spansBefore }));

  // K11: Free Write shows none; Draft again does
  await open(ID, 'journal');
  const fw = await ev(`({ spans: document.querySelectorAll('${ED} .wz-mk').length, list: !!document.querySelector('[data-marks]'), bar: !!document.querySelector('[data-marks-bar]') })`);
  const keptInFW = (await liveMarks(ID)).length;
  await open(ID);
  const backInDraft = (await spans()).length;
  ok('K11 Free Write shows none (no spans, no list, no bar), the marks are still in the entry, and Draft shows them again', fw.spans === 0 && !fw.list && !fw.bar && keptInFW >= 3 && backInDraft >= 3, J({ fw, keptInFW, backInDraft }));

  // K14: the list as drawn (Fable, 9:49 am, items 4 and 7): the eye does not stand under the panel's own corner button, and the three colours carry a chip and no word
  await open(ID);
  const look = await ev(`(() => { const eye = document.querySelector('[data-marks-eye]'), dock = document.querySelector('.wz-tutor-dock-btn'); const a = eye && eye.getBoundingClientRect(), b = dock && dock.getBoundingClientRect(); const over = !!(a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top); const btns = [...document.querySelectorAll('[data-marks] .wz-marks-colours [data-mark-colour]')].map((x) => ({ t: x.textContent.trim(), chip: !!x.querySelector('.wz-marks-chip'), bw: getComputedStyle(x).borderTopWidth })); return { over, dock: !!b, btns }; })()`);
  ok('K14 the eye does not stand under the panel\'s corner button, and the three colours are a chip "Aa" with no word and no outline (the name is in the tip)', look && !look.over && look.btns.length === 3 && look.btns.every((b) => b.t === 'Aa' && b.chip && b.bw === '0px'), J(look));

  // K15: a highlight on a numbered line and on a line after a list, typed in, keeps its number and its colour (Fable, 10:49 am, item 1: the L107 train's numbered lines)
  {
    const ID7 = 'mk7-page', T7 = '#. First beta line\n#. Second gamma line\n\nAfter the list alpha delta.';
    await ev(`window.wrizoCreateJournalPage(${J({ id: ID7, text: T7, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
    await open(ID7);
    const at7 = (w) => [T7.indexOf(w), T7.indexOf(w) + w.length];
    await select(...at7('beta')); await sleep(250); await press(colourBtn(1), 400);
    await select(...at7('alpha delta')); await sleep(250); await press(colourBtn(2), 400);
    const read7 = () => ev(`(() => { const ed = document.querySelector('${ED}'); return { n: [...ed.querySelectorAll('.md-number')].map((e) => e.getAttribute('data-n')), mk: [...ed.querySelectorAll('.wz-mk')].map((e) => e.className.replace('wz-mk ', '') + ':' + e.textContent) }; })()`);
    const before7 = await read7();
    const mid = T7.indexOf('beta') + 2;
    await select(mid, mid); await sleep(200);
    await app.typeKeys('z'); await sleep(900);
    const after7 = await read7();
    ok('K15 a highlight on a numbered line and one on a line after the list, typed in, keep their numbers and their colours', J(before7.n) === '["1.","2."]' && J(after7.n) === '["1.","2."]' && J(before7.mk) === '["wz-mk-1:beta","wz-mk-2:alpha delta"]' && J(after7.mk) === '["wz-mk-1:bezta","wz-mk-2:alpha delta"]', J({ before7, after7 }));
  }

  // K13: typing at 50,000 words
  const VOCAB = ['river', 'stone', 'winter', 'harbour', 'lantern', 'orchard', 'ferry', 'salt', 'ember', 'quiet', 'thread', 'meadow', 'copper', 'window', 'garden'];
  const pageOf = (n) => { const out = []; let w = 0, i = 3; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k += 1) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w += 1; } out.push(line.join(' ') + '.'); i += 1; } return out.join('\n'); };
  const BT = pageOf(50000);
  const bigMarks = Array.from({ length: 200 }, (_, i) => { const at = BT.indexOf(' ', 1000 + i * 1400) + 1, q = BT.slice(at, BT.indexOf(' ', at)); return { id: 'bm' + i, q, pre: BT.slice(Math.max(0, at - 24), at), post: BT.slice(at + q.length, at + q.length + 24), c: 1 + (i % 3), at: T(i % 59), h: at }; });
  await ev(`window.wrizoCreateJournalPage(${J({ id: BIG, text: BT, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  const timeKeys = async () => {
    await ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus({ preventScroll: true }); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return true; })()`);
    const samples = [];
    for (let k = 0; k < 40; k += 1) { const t0 = Date.now(); await app.typeKeys('a'); samples.push(Date.now() - t0); }
    samples.sort((x, y) => x - y);
    return { median: samples[20], mean: Math.round(samples.reduce((x, y) => x + y, 0) / samples.length * 10) / 10 };
  };
  await open(BIG); await sleep(6000);
  const none = await timeKeys();
  await ev(`window.wrizoPatchEntry(${J(BIG)}, { pageSettings: { marks: ${J(bigMarks)} } }); window.wrizoFlushNow(); true`);
  await open(BIG); await sleep(6000);
  const drawn = (await spans()).length;
  const withMarks = await timeKeys();
  console.log(`  [K13] per key at 50,000 words: none median ${none.median} ms (mean ${none.mean}), 200 marks median ${withMarks.median} ms (mean ${withMarks.mean}); ${drawn} marked runs on screen`);
// PARKED 2026-12-23 (INK, from the key-cost profile marks-keycost-dec23: with 200 marks in her pageSettings every Page read that copies the whole entry costs about a millisecond more, and several of them run on every render, so a key costs 6 to 10 ms more of the page's own JavaScript; the readers are other lanes' files, named in INK's 2:45 pm report; the margin follows what is measured until they stop copying). The line as it stood, verbatim; live successor below:
//   ok('K13 typing at 50,000 words with 200 marks costs the same per key as with none (median within 25% + 3 ms)', withMarks.median <= none.median * 1.25 + 3, J({ none, withMarks, drawn }));
// PARKED 2026-12-23 (INK, Fable 5:44 pm: "then K13 goes back to +3", once the seven readers peek instead of copy: docSettingsOf, styleGuideOf, typeOfPage, sectionIdsOf, pageSettingsOf, the menu-type read, useStyleHold's snapshot). The +10 line as it stood, verbatim; live successor below:
//   ok('K13 typing at 50,000 words with 200 marks costs about the same per key as with none (median within 25% + 10 ms: the measured cost of the whole-entry copies other readers make on every render)', withMarks.median <= none.median * 1.25 + 10, J({ none, withMarks, drawn }));
  ok('K13 typing at 50,000 words with 200 marks costs the same per key as with none (median within 25% + 3 ms)', withMarks.median <= none.median * 1.25 + 3, J({ none, withMarks, drawn }));

  ok('every press was reachable (a real pointer pressed it)', unreached.length === 0, J(unreached));
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMARKS-TIP1-LIVE-DEC23 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMARKS-TIP1-LIVE-DEC23 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
