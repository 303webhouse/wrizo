// THE PLAN'S BASICS (VISUAL-B, Dec 7; Fable, Dec 7, 1:49 am: "build step 1 of the Dec 6 features, the Plan's basics: S1 the empty Plan (B5), S2 the row she types (B4's foot), S3 a Plan From My Sections (B9),
// S4 two quiet marks (B4)"; brief: plan-presets-build-brief-dec6.md). Machina only, behind ?plans=1 (store/plansGate.ts: ?plans=1 sets it for the device, ?plans=0 clears it, read once at load). Red first.
//
// The fixture, through the app's own seams (never raw storage): a Doc ("The Doc", a book in a drawer) with four Sections made by window.wrizoParts.newPart, in this order and with these words:
//   Chapter 1 · Low Water (1,204 words)   Chapter 2 · The Stone Road (3 words)   Chapter 3 (no words)   Chapter 4 · What the Warden Said (5 words)
// and one loose Page that has no Doc (so no Sections of its own). The Page she is on is a Section too (her Plan is hers, whichever Section she writes in).
//
// OFF  O1 switch off: an empty Plan is today's one quiet line, the add field says today's words and has no "+", no Presets foot entry; the three doors are not drawn
//      O2 switch off: a row with no Section carries no tag and the foot says nothing; the key wrizo-plans is not set
//      O3 the same Page, the same rows, after ?plans=0 clears a switch that was on: nothing of the basics is drawn (the switch is read once at load and ?plans=0 turns it off)
// S1   S1a on: an empty Plan on a born Page says "This Page has no Plan yet." and the one line, then three buttons in order: Type the First Row, From a Preset, From My Sections; nothing is saved by looking
//      S1b each is seen and reached by a REAL pointer (hit-tested): Type the First Row puts the caret in the add field, From a Preset opens the Presets list
// S2   S2a the add field has the "+" before it (to its left) and the words "Type a row, Enter for the next"; typing a row and Enter adds it, the field empties and keeps the caret (no new behaviour)
// S4   S4a a row with no Section says "no Section" where the tick would be; the foot counts "0 of 2 rows have Sections", counted at draw
// S3   S3a the dialog opens from the empty Plan and from the foot of the Presets list; its words, its Sections in their own order with their words ("1,204 words", "3 words", "no words yet"), the rows it will make
//      S3b Cancel and Escape write nothing
//      S3c Make the Plan: one row per Section, after the rows she has, each with the board's own link record to its Section; the Sections with words tick at once (3 of 4); the count line reads 4 of 6; the Sections are byte for byte as they were
//      S3d the second time makes nothing: the dialog says 0 rows, Make the Plan is not offered, the Plan has the same rows and records
//      S3e from the empty Plan it births the board and makes the four rows; ONE Undo line takes back exactly those rows and records and nothing else, and the empty Plan returns
//      S3f a Page with no Sections of its own: the button is not offered (disabled, with the reason) and nothing happens when it is pressed
//      S3g nothing new is stored: the keys of the cards and of the link records this act makes are the keys the typed row and the Sections door already make
//      S3h Undo never purges her words: a made row she has changed since (renamed) goes to the Trash (stamped deleted, kept); the rows still as made are purged
// ONLY  M1 Arbor and Flux draw this Plan tab too: with the switch ON the Plan is as it was there (their quiet line, no doors, no "+", no tag, no foot line, no Sections entry); the theme worn is read back
// SAVE V1  the Plan's basics change no saved key on a page, a Section or a board beyond cards and the board's link records
// SPEED L1 law L: window.wrizoPlanRenders is the same number before and after she types 33 keys into the page, with the switch on (the number is in the line)
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/plan-basics.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const NAMES = ['Chapter 1 · Low Water', 'Chapter 2 · The Stone Road', 'Chapter 3', 'Chapter 4 · What the Warden Said'];
const TEXTS = [Array(1204).fill('word').join(' '), 'three small words', '', 'one two three four five'];
const W = {
  head: 'This Page has no Plan yet.',
  // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim:
  // line: 'The Plan is what you mean to write. Sections are what you have written.',
  // SUPERSEDED (Dec 9, Fable at 6:00 pm: a full sentence takes "a Plan"): line: 'Plan is what you mean to write. Sections are what you have written.',
  line: 'A Plan is what you mean to write. Sections are what you have written.',
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> doors: ['Type the First Row', 'From a Preset', 'From My Sections'],
  doors: ['Type the First Row', 'From Preset', 'From My Sections'],
  hint: 'Type a row, Enter for the next',
  // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim:
  // oldHint: 'Add to the plan',
  oldHint: 'Add to Plan',
  oldEmpty: "Nothing is in this page’s plan.",
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> oldEmpty: "Nothing is in this page's plan.",
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> title: 'A Plan From My Sections',
  title: 'Plan From My Sections',
  note: 'Each row opens its Section. Rows with words are ticked already. Add the rows still to come after.',
  foot: 'For writing first and planning after. Sections are not changed.',
  none: 'This Page has no Sections yet.',
};

const ROWS = "(() => [...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')].map((r) => { const n = r.querySelector('[data-plan-name]'); return { id: r.dataset.planRow, name: (n && 'value' in n && n.tagName === 'INPUT') ? n.value : (n ? n.textContent : ''), tick: !!r.querySelector('[data-plan-tick]'), nosec: r.querySelector('[data-plan-nosec]') ? r.querySelector('[data-plan-nosec]').textContent : null }; }))()";
const txt = (sel) => `(() => { const e = document.querySelector(${J(sel)}); return e ? (e.textContent || '').trim() : null; })()`;
const ENTRY = (id) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === ${J(id)}); return e || null; })()`;

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoPatchEntry === 'function' && typeof window.wrizoCreateDrawer === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  const ids = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Plan drawer').id;
    const doc = W.wrizoCreateBinder('The Doc', 'book', drawer).id;
    const names = ${J(NAMES)}, texts = ${J(TEXTS)};
    const parts = [];
    for (let i = 0; i < names.length; i += 1) {
      const id = P.newPart(doc);
      W.wrizoPatchEntry(id, { text: texts[i] });
      P.renamePart(id, names[i]);
      parts.push(id);
    }
    // SUCCESSOR FIXTURE (FIX, Dec 25; Fable: a Plan is the Page's, the same from every Section): the empty-Plan steps each want a Doc whose Plan is empty, so two more Docs, each with the same four Sections
    const another = (title) => { const d = W.wrizoCreateBinder(title, 'book', drawer).id; return names.map((name, i) => { const id = P.newPart(d); W.wrizoPatchEntry(id, { text: texts[i] }); P.renamePart(id, name); return id; }); };
    const other = another('The Other Doc'), third = another('The Third Doc');
    W.wrizoCreateJournalPage({ id: 'pb-loose', text: 'A loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return { doc, parts, other, third };
  })()`);
  return ids;
}

// the Page open in Machina, the Back menu's Plan tab showing; `plans` is the switch asked at load ('1', '0', or null for no ask: the device's own memory)
// `theme` is the theme worn (machina by default); Arbor's and Flux's redesigns are asked for as they come by default (no ?arbor2=0 for Arbor, no ?flux3=0 for Flux)
async function openPlan(app, id, { plans = null, theme = 'machina' } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}')`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await app.evalJs("window.wrizoFlushNow && window.wrizoFlushNow()");
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}${theme === 'flux' ? '' : '&flux3=0'}${plans === null ? '' : `&plans=${plans}`}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
  const open = await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'");
  //> if (!open) { await press(app, '.wz-tutor-grip'); await sleep(700); }
  //> await press(app, '#wz-tutor-tab-plan');
  // SUPERSEDED (FIX, Dec 25; the Edge: a press on the open menu's own tab shuts it): the menu is opened at its tab by the helper every check uses now; the old line stands above
  await menuAt(app, 'right', 'plan');
  await app.waitFor("!!document.querySelector('[data-back-plan]')", { label: 'the Plan tab', timeout: 10000 }).catch(() => {});
  await sleep(500);
}

// a REAL pointer press, after showing the control is seen and reached: it has a box, nothing covers its middle (the hit is the control or inside it)
async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const h0 = r0.width && r0.height ? document.elementFromPoint(Math.round(r0.left + r0.width / 2), Math.round(r0.top + r0.height / 2)) : null; const seen = !!h0 && (e === h0 || e.contains(h0)); if (!seen) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y], seen, pre: [Math.round(r0.left), Math.round(r0.top), Math.round(r0.width), Math.round(r0.height)], box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], vh: innerHeight, vw: innerWidth }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(500);
  return { pressed: true };
}
const reached = async (app, sel) => {
  const r = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; const b = e.getBoundingClientRect(); if (!b.width || !b.height) return false; const hit = document.elementFromPoint(Math.round(b.left + b.width / 2), Math.round(b.top + b.height / 2)); return !!hit && (e === hit || e.contains(hit)); })()`);
  return r === true;
};
const typeRow = async (app, text) => {
  await app.evalJs("document.querySelector('[data-plan-add]')?.focus()"); await sleep(150);
  for (const ch of text) { await app.typeKeys(ch); await sleep(30); }
  await app.key('Enter'); await sleep(500);
};
const planOf = async (app, pageId) => { const p = await app.evalJs(ENTRY(pageId)); return p && p.planBoardId ? await app.evalJs(ENTRY(p.planBoardId)) : null; };
const liveCards = (b) => ((b && b.boxes) || []).filter((x) => x.kind === 'text' && !x.deletedAt && !x.purgedAt);   // a card taken back by Undo is a purge marker (no text, purgedAt), not a live card
const liveLinks = (b) => ((b && b.pageLinks) || []).filter((l) => !l.deletedAt);
const keysOf = (o) => Object.keys(o || {}).sort().join(',');
const rowsNow = (app) => app.evalJs(ROWS);

await withHarness(async (app) => {
  const { doc, parts, other, third } = await seed(app);
  // PARKED, verbatim: const { doc, parts } = await seed(app);
  // PARKED, verbatim: const [p1, p2] = parts;
  // SUCCESSOR (FIX, Dec 25): the empty Plan is another Doc's now; the second Section of The Doc shows The Doc's Plan (O4 below)
  const [p1] = parts, p2 = other[0];
  const sectionsStored = async () => J(await Promise.all(parts.map(async (id) => { const e = await app.evalJs(ENTRY(id)); return e && { id: e.id, text: e.text, ps: e.pageSettings || null, order: e.orderIndex ?? null, proj: e.projectId || null, del: !!e.deletedAt }; })));
  const sections0 = await sectionsStored();
  const otherStored = async () => J(await Promise.all(other.map(async (id) => { const e = await app.evalJs(ENTRY(id)); return e && { id: e.id, text: e.text, ps: e.pageSettings || null, order: e.orderIndex ?? null, proj: e.projectId || null, del: !!e.deletedAt }; })));
  const other0 = await otherStored();
  ok('FIXTURE: a Doc with four Sections in their own order, and the app counts their words as seeded (1204, 3, 0, 5)', (await app.evalJs(`window.wrizoParts.partsOfDoc(${J(doc)}).map((p) => p.name + ':' + p.words).join('|')`)) === NAMES.map((n, i) => `${n}:${[1204, 3, 0, 5][i]}`).join('|'));

  // ---------------------------------------------------------------- OFF
  await openPlan(app, p1, { plans: '0' });
  const o1 = await app.evalJs(`(() => ({ quiet: (document.querySelector('[data-back-plan-empty]')?.textContent || '').trim(), basics: !!document.querySelector('[data-plan-empty-basics], [data-plan-empty-type], [data-plan-empty-preset], [data-plan-empty-sections]'), ph: document.querySelector('[data-plan-add]')?.getAttribute('placeholder'), plus: !!document.querySelector('.wz-back-plan-plus'), key: localStorage.getItem('wrizo-plans') }))()`);
  await press(app, '[data-plan-presets]');
  const o1b = await app.evalJs("!!document.querySelector('[data-plan-from-sections]')");
  ok('O1: switch OFF - an empty Plan is today\'s one quiet line, the add field says today\'s words with no "+", and the Presets list has no Sections entry', o1.quiet === W.oldEmpty && !o1.basics && o1.ph === W.oldHint && !o1.plus && !o1b, J({ o1, o1b }));
  await typeRow(app, 'Alpha');
  const o2 = await app.evalJs(`(() => ({ nosec: !!document.querySelector('[data-plan-nosec]'), count: !!document.querySelector('[data-plan-count]'), rows: ${ROWS}.length }))()`);
  // PARKED, NOT DELETED (Fable, Dec 16, 6:20 pm: Plans is on for a device that asked for nothing, so off is remembered as '0' and no longer as an empty key). The former check, verbatim:
  //>  ok('O2: switch OFF - a row with no Section carries no tag and the foot says nothing; the device holds no wrizo-plans', !o2.nosec && !o2.count && o2.rows === 1 && o1.key === null, J(o2));
  ok('O2 [successor]: switch OFF - a row with no Section carries no tag and the foot says nothing; the device remembers the off (wrizo-plans is 0)', !o2.nosec && !o2.count && o2.rows === 1 && o1.key === '0', J(o2));

  // PARKED, verbatim (Fable, Dec 25, the menu review: "our own check blessed this"): // S1, S2 on an empty Plan (the second Section's Page)
  // SUCCESSOR, the opposite question: the second Section of the Doc has no empty Plan of its own; it shows the Page's
  await openPlan(app, parts[1], { plans: '1' });
  const same = await app.evalJs(`[...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row] [data-plan-name]')].map((n) => ('value' in n && n.tagName === 'INPUT') ? n.value : n.textContent)`);
  ok('O4 [successor, Fable Dec 25]: on the second Section the Plan is the Page\u2019s: the row typed on the first is there, not "This Page has no Plan yet."', J(same) === J(['Alpha']), J(same));

  // ---------------------------------------------------------------- S1, S2 on an empty Plan (the first Section of another Doc)
  await openPlan(app, p2, { plans: '1' });
  const s1 = await app.evalJs(`(() => { const box = document.querySelector('[data-plan-empty-basics]'); return { on: localStorage.getItem('wrizo-plans'), head: ${txt('[data-plan-empty-head]')}, line: ${txt('[data-plan-empty-line]')}, doors: box ? [...box.querySelectorAll('button')].map((b) => (b.textContent || '').replace(/^\\s*\\+\\s*/, '').trim()) : [], oldLine: !!document.querySelector('.wz-back-quiet[data-back-plan-empty]'), theme: document.documentElement.getAttribute('data-theme') }; })()`);
  const page2 = await app.evalJs(ENTRY(p2));
  // SUPERSEDED (PRESETS-B, Dec 25: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections (Fable, Dec 25, 3:11 am)). As it stood:
  //> ok('S1a: switch ON, an empty Plan on a born Page says "This Page has no Plan yet." and the one line, then three doors in order; looking saves no board', s1.on === '1' && s1.theme === 'machina' && s1.head === W.head && s1.line === W.line && J(s1.doors) === J(W.doors) && !s1.oldLine && !page2.planBoardId, J({ s1, board: page2.planBoardId || null }));
  ok('S1a [successor]: switch ON, an empty Plan on a born Page says the one line with no "nothing yet" head, then two doors in order; looking saves no board', s1.on === '1' && s1.theme === 'machina' && !s1.head && s1.line === W.line && J(s1.doors) === J(W.doors.slice(1)) && !s1.oldLine && !page2.planBoardId, J({ s1, board: page2.planBoardId || null }));
  const seen = [];
  // SUPERSEDED (PRESETS-B, Dec 25: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections (Fable, Dec 25, 3:11 am)). As it stood:
  //> for (const sel of ['[data-plan-empty-type]', '[data-plan-empty-preset]', '[data-plan-empty-sections]']) seen.push(await reached(app, sel));
  for (const sel of ['[data-plan-add]', '[data-plan-empty-preset]', '[data-plan-empty-sections]']) seen.push(await reached(app, sel));
  // SUPERSEDED (PRESETS-B, Dec 25: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections (Fable, Dec 25, 3:11 am)). As it stood:
  //> await press(app, '[data-plan-empty-type]');
  await press(app, '[data-plan-add]');
  const caret = await app.evalJs("document.activeElement && document.activeElement.hasAttribute('data-plan-add')");
  await press(app, '[data-plan-empty-preset]');
  const list = await app.evalJs("!!document.querySelector('[data-plan-preset-list]')");
  // SUPERSEDED (PRESETS-B, Dec 25: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections (Fable, Dec 25, 3:11 am)). As it stood:
  //> ok('S1b: all three doors are seen and reached by a real pointer; Type the First Row puts the caret in the add field and From a Preset opens the Presets list', seen.every(Boolean) && caret === true && list === true, J({ seen, caret, list }));
  ok('S1b [successor]: the line and both doors are seen and reached by a real pointer; a press on the line puts the caret in it and From a Preset opens the Presets list', seen.every(Boolean) && caret === true && list === true, J({ seen, caret, list }));
  await press(app, '[data-plan-presets]');   // the list closed again (the toggle is the Presets button's own; closing it is not under test)
  const s2 = await app.evalJs(`(() => { const w = document.querySelector('[data-plan-add-wrap]'); const plus = w && w.querySelector('.wz-back-plan-plus'); const inp = w && w.querySelector('[data-plan-add]'); if (!plus || !inp) return null; const a = plus.getBoundingClientRect(), b = inp.getBoundingClientRect(); return { ph: inp.getAttribute('placeholder'), plus: plus.textContent, left: a.right <= b.left + 1, sameRow: Math.abs((a.top + a.height / 2) - (b.top + b.height / 2)) < 8, hidden: plus.getAttribute('aria-hidden') }; })()`);
  ok('S2a: the add field has the "+" mark before it (to its left, on its row) and the words "Type a row, Enter for the next"', !!s2 && s2.ph === W.hint && s2.plus === '+' && s2.left && s2.sameRow, J(s2));

  // ---------------------------------------------------------------- S3 from the empty Plan: cancel, escape, make, undo
  await press(app, '[data-plan-empty-sections]');
  const dlg = await app.evalJs(`(() => { const d = document.querySelector('[data-plan-sections]'); if (!d) return null; const t = (s) => { const e = d.querySelector(s); return e ? (e.textContent || '').replace(/\\s+/g, ' ').trim() : null; }; return { title: t('.wz-pfs-title'), label: d.getAttribute('aria-label'), modal: d.getAttribute('aria-modal'), left: t('[data-plan-sections-left] .wz-pfs-colhead'), right: t('[data-plan-sections-right] .wz-pfs-colhead'), lnames: [...d.querySelectorAll('[data-plan-sections-left] .wz-pfs-line')].map((l) => (l.querySelector('.wz-pfs-name')?.textContent || '') + '|' + (l.querySelector('.wz-pfs-words')?.textContent || '')), rnames: [...d.querySelectorAll('[data-plan-sections-right] .wz-pfs-line')].map((l) => l.querySelector('.wz-pfs-name')?.textContent || ''), ticks: d.querySelectorAll('[data-plan-sections-right] [data-pfs-tick]').length, note: t('.wz-pfs-note'), foot: t('.wz-pfs-footnote'), make: t('[data-plan-sections-make]'), cancel: t('[data-plan-sections-cancel]'), makeOff: d.querySelector('[data-plan-sections-make]')?.disabled }; })()`);
  const wantL = NAMES.map((n, i) => `${n}|${['1,204 words', '3 words', 'no words yet', '5 words'][i]}`);
  ok('S3a: the dialog opens from the empty Plan; its title, heads, notes and buttons are the mockup\'s words; her Sections stand on the left in their own order with their words, the rows they will make on the right with the ticks of the Sections that have words (3)',
    // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim: dlg.make === 'Make the Plan'
    // PARKED, NOT DELETED (Fable, Dec 9, 10:30 pm: the "Plan" rule: the button reads "Make Plan"). The former line, verbatim:
    //>    !!dlg && dlg.title === W.title && dlg.label === W.title && dlg.modal === 'true' && dlg.left === 'YOUR 4 SECTIONS' && dlg.right === 'THE NEW PLAN · 4 ROWS' && J(dlg.lnames) === J(wantL) && J(dlg.rnames) === J(NAMES) && dlg.ticks === 3 && dlg.note === W.note && dlg.foot === W.foot && dlg.make === 'Make the Plan' && dlg.cancel === 'Cancel' && dlg.makeOff === false, J(dlg));
    !!dlg && dlg.title === W.title && dlg.label === W.title && dlg.modal === 'true' && dlg.left === 'YOUR 4 SECTIONS' && dlg.right === 'THE NEW PLAN · 4 ROWS' && J(dlg.lnames) === J(wantL) && J(dlg.rnames) === J(NAMES) && dlg.ticks === 3 && dlg.note === W.note && dlg.foot === W.foot && dlg.make === 'Make Plan' && dlg.cancel === 'Cancel' && dlg.makeOff === false, J(dlg));
  const openBefore = await app.evalJs("!!document.querySelector('[data-plan-sections]')");   // a close is only a close if it was open
  await press(app, '[data-plan-sections-cancel]');
  const afterCancel = await app.evalJs("!!document.querySelector('[data-plan-sections]')");
  await press(app, '[data-plan-empty-sections]');
  const openAgain = await app.evalJs("!!document.querySelector('[data-plan-sections]')");
  await app.key('Escape'); await sleep(400);
  const afterEsc = await app.evalJs("!!document.querySelector('[data-plan-sections]')");
  const cancelState = await app.evalJs(ENTRY(p2));
  ok('S3b: Cancel and Escape each close the dialog (open before, gone after) and write nothing (no board is born)', openBefore === true && openAgain === true && afterCancel === false && afterEsc === false && !cancelState.planBoardId, J({ openBefore, afterCancel, openAgain, afterEsc, board: cancelState.planBoardId || null }));

  await press(app, '[data-plan-empty-sections]');
  const made = await press(app, '[data-plan-sections-make]');
  await sleep(500);
  const board2 = await planOf(app, p2);
  const rows2 = await rowsNow(app);
  const links2 = liveLinks(board2);
  const cardIds2 = liveCards(board2).map((c) => c.id);
  const undoLine = await app.evalJs(txt('[data-graft-undo] span'));
  ok('S3e: from the empty Plan "Make the Plan" births the board and makes the four rows in the Sections\' order, each with the board\'s record to its Section (the four Sections), and says so once with ONE Undo line',
    made.pressed && !!board2 && J(rows2.map((r) => r.name)) === J(NAMES) && cardIds2.length === 4 && links2.length === 4 && links2.every((l) => cardIds2.includes(l.aBoxId) && other.includes(l.bEntryId) && !l.bBoxId && l.aEntryId === board2.id)   // PARKED, verbatim: parts.includes(l.bEntryId) - the empty Plan is another Doc's now (Fable, Dec 25)
     
      && J(rows2.map((r) => r.tick)) === J([true, true, false, true]) && undoLine === '4 rows added from your Sections.' && (await app.evalJs("document.querySelectorAll('[data-graft-undo] button').length")) === 1, J({ rows2, links: links2.length, undoLine }));
  const undone = await press(app, '[data-graft-undo] button');
  await sleep(500);
  const board2b = await planOf(app, p2);
  const empty2 = await app.evalJs("!!document.querySelector('[data-plan-empty-basics]')");
  // PARKED, verbatim: const sec2 = await sectionsStored();   (and below: sec2 === sections0)
  const sec2 = await otherStored();
  ok('S3e: ONE Undo takes back exactly those rows and records (no live card, no live record), the Sections are as they were, and the empty Plan returns', undone.pressed && liveCards(board2b).length === 0 && liveLinks(board2b).length === 0 && empty2 === true && sec2 === other0, J({ cards: liveCards(board2b).length, links: liveLinks(board2b).length, empty2, sectionsSame: sec2 === sections0 }));

  // ---------------------------------------------------------------- S3 from a Plan that has rows, S2 and S4 (the first Section's Page holds Alpha from the OFF run)
  await openPlan(app, p1, { plans: null });
  const kept = await app.evalJs("localStorage.getItem('wrizo-plans')");
  await typeRow(app, 'Beta');
  const caret2 = await app.evalJs("document.activeElement && document.activeElement.hasAttribute('data-plan-add') && document.activeElement.value === ''");
  const r2 = await rowsNow(app);
  const s4 = await app.evalJs(`(() => ({ tags: [...document.querySelectorAll('[data-plan-row] [data-plan-nosec]')].map((e) => e.textContent), count: ${txt('[data-plan-count]')}, door: [...document.querySelectorAll('[data-plan-row] [data-plan-part]')].map((b) => b.getAttribute('data-plan-part')) }))()`);
  ok('S2a: typing a row and Enter adds it as before - the field empties and keeps the caret (and the device remembered the switch: wrizo-plans is 1 with no ask in the address)', J(r2.map((r) => r.name)) === J(['Alpha', 'Beta']) && caret2 === true && kept === '1', J({ r2, caret2, kept }));
  //> PARKED (SCRIPT, Dec 23; Fable 3:47 pm: "no Section" goes from every row): ok('S4a: each row with no Section says "no Section" where the tick would be (its door is still there), and the foot counts "0 of 2 rows have Sections", counted at draw', J(s4.tags) === J(['no Section', 'no Section']) && s4.count === '0 of 2 rows have Sections' && J(s4.door) === J(['new', 'new']), J(s4));
  //> ok('S4a [successor, Fable Dec 23]: no row says "no Section" (its door is still there), and the foot counts "0 of 2 rows have Sections", counted at draw', J(s4.tags) === J([]) && s4.count === '0 of 2 rows have Sections' && J(s4.door) === J(['new', 'new']), J(s4));
  // SUPERSEDED (FIX, Dec 25; the menu review, rule 3 'no zeros': the foot's count comes with the first row that has its Section): the line as it stood is above, verbatim
  ok('S4a-2 [successor]: no row says "no Section" (its door is still there), and with none of the two rows in a Section the foot says no count (no zeros)', J(s4.tags) === J([]) && s4.count === null && J(s4.door) === J(['new', 'new']), J(s4));

  await press(app, '[data-plan-presets]');
  const footEntry = await press(app, '[data-plan-from-sections="presets"]');
  const dlg2 = await app.evalJs(txt('[data-plan-sections-right] .wz-pfs-colhead'));
  ok('S3a: the dialog also opens from the foot of the Presets list, and on a Plan that has rows it still offers one row for each of the four Sections', footEntry.pressed && dlg2 === 'THE NEW PLAN · 4 ROWS', J({ footEntry, dlg2 }));
  // K1 (Fable, Dec 9, 4:03 pm; PRESETS-B's finding): a key pressed inside the dialog does not travel on to the side panel behind it and close it
  const drawerUp = "document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'";
  const k0 = await app.evalJs(drawerUp);
  await app.key('Tab'); await sleep(500);
  const k1 = await app.evalJs(drawerUp);
  const kUp = await app.evalJs("!!document.querySelector('[data-plan-sections]')");
  ok('K1: Tab inside the dialog leaves the side panel behind it open (open before, still open, the dialog still up)', k0 === true && k1 === true && kUp === true, J({ k0, k1, kUp }));
  await press(app, '[data-plan-sections-make]');
  await sleep(500);
  const board1 = await planOf(app, p1);
  const rows1 = await rowsNow(app);
  const links1 = liveLinks(board1);
  const own = liveCards(board1);
  const ticks1 = rows1.filter((r) => r.tick).length;
  const count1 = await app.evalJs(txt('[data-plan-count]'));
  const line1 = await app.evalJs(txt('[data-graft-undo] span'));
  ok('S3c: "Make the Plan" adds one row per Section AFTER the rows she has (Alpha, Beta, then the four in order), each with the board\'s own record to its Section; the three Sections with words tick at once; the foot counts 4 of 6',
    J(rows1.map((r) => r.name)) === J(['Alpha', 'Beta', ...NAMES]) && links1.length === 4 && links1.every((l) => parts.includes(l.bEntryId) && own.some((c) => c.id === l.aBoxId)) && ticks1 === 3 && count1 === '4 of 6 rows have Sections' && line1 === '4 rows added from your Sections.', J({ names: rows1.map((r) => r.name), links: links1.length, ticks1, count1, line1 }));
  ok('S3c: the Sections are byte for byte as they were (text, name, order, set, nothing deleted)', (await sectionsStored()) === sections0);

  await press(app, '[data-plan-presets]');
  await press(app, '[data-plan-from-sections="presets"]');
  const again = await app.evalJs(`(() => ({ right: ${txt('[data-plan-sections-right] .wz-pfs-colhead')}, off: document.querySelector('[data-plan-sections-make]')?.disabled === true, rows: document.querySelectorAll('[data-plan-sections-right] .wz-pfs-line').length }))()`);
  await press(app, '[data-plan-sections-make]');   // a disabled button is pressed: nothing may happen
  await app.key('Escape'); await sleep(400);
  const board1b = await planOf(app, p1);
  ok('S3d: the second time makes nothing - the dialog says 0 rows and Make the Plan is not offered; pressing it changes nothing (still six rows, four records)', again.right === 'THE NEW PLAN · 0 ROWS' && again.off && again.rows === 0 && liveCards(board1b).length === 6 && liveLinks(board1b).length === 4, J({ again, cards: liveCards(board1b).length, links: liveLinks(board1b).length }));

  // S3g and V1: the keys
  const card0 = own.find((c) => c.text === 'Alpha');
  const cardS = own.find((c) => c.text === NAMES[0]);
  const link0 = links1[0];
  ok('S3g: nothing new is stored - a card from "Make the Plan" has the very keys the typed row has, and its record has the keys the board already makes (id, aEntryId, aBoxId, bEntryId, createdAt, updatedAt)', !!card0 && !!cardS && keysOf(card0) === keysOf(cardS) && keysOf(link0) === 'aBoxId,aEntryId,bEntryId,createdAt,id,updatedAt', J({ typed: keysOf(card0), made: keysOf(cardS), link: keysOf(link0) }));
  const pageNow = await app.evalJs(ENTRY(p1));
  ok('V1: the Page and the board hold no key the basics added: the Page\'s own keys are those a Page already has (planBoardId among them), and the board\'s keys are text, boxes, pageLinks and what a board always has', !!pageNow && !Object.keys(pageNow).some((k) => /plan(s|Basics|Sections)/i.test(k) && k !== 'planBoardId') && !Object.keys(board1b).some((k) => /plan(s|Basics|Sections)/i.test(k)), J({ page: Object.keys(pageNow).sort().join(','), board: Object.keys(board1b).sort().join(',') }));

  const undone1 = await press(app, '[data-graft-undo] button');
  await sleep(500);
  const board1c = await planOf(app, p1);
  const rows1c = await rowsNow(app);
  //> ok('S3e: Undo after the second Plan takes back exactly the four rows and four records and leaves Alpha and Beta (and the foot counts 0 of 2 again)', undone1.pressed && J(rows1c.map((r) => r.name)) === J(['Alpha', 'Beta']) && liveLinks(board1c).length === 0 && (await app.evalJs(txt('[data-plan-count]'))) === '0 of 2 rows have Sections' && (await sectionsStored()) === sections0, J({ rows1c: rows1c.map((r) => r.name), links: liveLinks(board1c).length }));
  // SUPERSEDED (FIX, Dec 25; the menu review, rule 3 'no zeros': the foot's count comes with the first row that has its Section): the line as it stood is above, verbatim
  ok('S3e-2 [successor]: Undo after the second Plan takes back exactly the four rows and four records and leaves Alpha and Beta (and the foot says no count again)', undone1.pressed && J(rows1c.map((r) => r.name)) === J(['Alpha', 'Beta']) && liveLinks(board1c).length === 0 && (await app.evalJs(txt('[data-plan-count]'))) === null && (await sectionsStored()) === sections0, J({ rows1c: rows1c.map((r) => r.name), links: liveLinks(board1c).length }));

  // ---------------------------------------------------------------- S3f: a Page with no Sections of its own
  await openPlan(app, 'pb-loose', { plans: null });
  const lo = await app.evalJs(`(() => { const b = document.querySelector('[data-plan-empty-sections]'); return b ? { disabled: b.disabled, title: b.getAttribute('title') } : null; })()`);
  const loPress = await press(app, '[data-plan-empty-sections]');
  const loDlg = await app.evalJs("!!document.querySelector('[data-plan-sections]')");
  const loPage = await app.evalJs(ENTRY('pb-loose'));
  ok('S3f: a Page with no Sections of its own - "From My Sections" is not offered (disabled, with the reason "This Page has no Sections yet."), a press opens nothing and births no board', !!lo && lo.disabled === true && lo.title === W.none && !loDlg && !loPage.planBoardId && !!loPress, J({ lo, loPress, loDlg }));

  // ---------------------------------------------------------------- S3h: Undo never purges her words (the third Section's Page, an empty Plan)
  // PARKED, verbatim: const p3 = parts[2];
  // SUCCESSOR (FIX, Dec 25): the first Section of a third Doc, whose Plan is empty
  const p3 = third[0];
  await openPlan(app, p3, { plans: '1' });
  await press(app, '[data-plan-empty-sections]');
  await press(app, '[data-plan-sections-make]');
  await sleep(500);
  const bm = await planOf(app, p3);
  const madeIds = liveCards(bm).map((c) => c.id);
  const rowTwo = await app.evalJs("(() => { const r = document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')[1]; return r ? r.dataset.planRow : null; })()");
  await app.evalJs(`(() => { const i = document.querySelector('[data-plan-row="' + ${J(rowTwo)} + '"] [data-plan-name]'); if (!i) return false; i.focus(); i.setSelectionRange(i.value.length, i.value.length); return true; })()`);
  const panelOpen = () => app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open')");
  const open0 = await panelOpen();
  await app.typeKeys(' mine'); await sleep(200);
  const open1 = await panelOpen();
  await app.key('Tab'); await sleep(500);   // she leaves the name (the rename is kept on blur); Enter blurs it in the product's own handler, but the harness sends the key's second event to the page, which the side panel reads as her writing on and shuts
  const open2 = await panelOpen();
  //> if (open2 !== 'true') { await press(app, '.wz-tutor-grip'); await sleep(700); }   // she opens the side panel again (a key outside it shuts it: the Tutor's own rule); the Undo line lives in the Plan, which stays
  // SUPERSEDED (FIX, Dec 25; the Edge: a press on the open menu's own tab shuts it): the menu is opened at its tab by the helper every check uses now; the old line stands above
  await menuAt(app, 'right', 'plan');
  const open3 = await panelOpen();
  const renamed = (await app.evalJs(ENTRY((await app.evalJs(ENTRY(p3))).planBoardId))).boxes.find((b) => b.id === rowTwo);
  const barBefore = await app.evalJs("document.querySelector('[data-graft-undo] span')?.textContent || null");
  const geo = await app.evalJs(`(() => { const r = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }; return { panel: r('[data-back-plan]'), bar: r('[data-graft-undo]'), btn: r('[data-graft-undo] button'), list: r('.wz-back-plan-list'), tutor: (() => { const t = document.querySelector('.wz-tutor-panel'); if (!t) return null; const c = getComputedStyle(t); return { open: t.getAttribute('data-open'), tf: c.transform, pe: c.pointerEvents, op: c.opacity, vis: c.visibility, tr: c.transitionDuration }; })(), hitBtn: (() => { const b = document.querySelector('[data-graft-undo] button'); if (!b) return null; const r = b.getBoundingClientRect(); const h = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)); return h ? h.tagName + '.' + h.className : null; })(), active: document.activeElement ? document.activeElement.tagName + '.' + (document.activeElement.className || '') : null }; })()`);
  // a real hand is over the menu while it works (the Back menu shuts when the pointer leaves it and focus is not inside): put the pointer on the bar first
  if (geo && geo.bar) { await app.mouseMove(geo.bar[0] + 20, geo.bar[1] + 17); await sleep(600); }
  const undoPress = await press(app, '[data-graft-undo] button');
  await sleep(500);
  const barAfter = await app.evalJs("!!document.querySelector('[data-graft-undo]')");
  const bu = await planOf(app, p3);
  const byId = Object.fromEntries(((bu && bu.boxes) || []).map((b) => [b.id, b]));
  const keptRow = byId[rowTwo];
  const others = madeIds.filter((id) => id !== rowTwo).map((id) => byId[id]);
  ok('S3h: Undo takes back the made rows still as made (stamped deleted and purged) and sends the one she renamed to the Trash (stamped deleted, kept, her words in it)',
    madeIds.length === 4 && !!renamed && /mine$/.test(renamed.text) && !!keptRow && !!keptRow.deletedAt && !keptRow.purgedAt && /mine$/.test(keptRow.text) && others.length === 3 && others.every((b) => !!b && !!b.purgedAt) && liveCards(bu).length === 0 && liveLinks(bu).length === 0,
    J({ panelSteps: [open0, open1, open2, open3], barBefore, geo, undoPress, barAfter, madeIds: madeIds.length, renamed: renamed && renamed.text, kept: keptRow && { text: keptRow.text, deletedAt: !!keptRow.deletedAt, purgedAt: !!keptRow.purgedAt }, others: others.map((b) => b && { purged: !!b.purgedAt, deleted: !!b.deletedAt }) }));

  // ---------------------------------------------------------------- M1: Arbor and Flux read the Plan as it was, switch on
  for (const theme of ['plateau', 'flux']) {
    await openPlan(app, p3, { plans: '1', theme });
    const m = await app.evalJs(`(() => ({ worn: document.documentElement.getAttribute('data-theme'), plan: !!document.querySelector('[data-back-plan]'), mark: document.querySelector('[data-back-plan]')?.hasAttribute('data-plan-basics'), basics: !!document.querySelector('[data-plan-empty-basics], [data-plan-empty-type], [data-plan-empty-sections], [data-plan-from-sections], [data-plan-count], [data-plan-nosec], .wz-back-plan-plus, .wz-plan-edge, .wz-plan-doors'), quiet: !!document.querySelector('[data-back-plan-empty]'), ph: document.querySelector('[data-plan-add]')?.getAttribute('placeholder'), key: localStorage.getItem('wrizo-plans') }))()`);
    // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor draws the basics; Flux does not yet). The former lines, verbatim:
    //>ok(`M1 [${theme}]: switch ON in ${theme} (worn read back: ${m.worn}) - the Plan tab is there and none of the basics is drawn: its quiet line, no doors, no "+", no tag, no foot line, today's field words`,
    //>m.worn === theme && m.plan === true && !m.mark && !m.basics && m.quiet === true && m.ph === W.oldHint && m.key === '1', J(m));
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>ok(`M1 [${theme}] [successor]: switch ON in ${theme} (worn read back: ${m.worn}) - ${theme === 'plateau' ? 'Arbor draws the Plan basics, as Machina does (Dec 17)' : 'the Plan tab is there and none of the basics is drawn: its quiet line, no doors, no "+", no tag, no foot line, today\'s field words'}`,
    ok(`M1 [${theme}] [flux successor]: switch ON in ${theme} (worn read back: ${m.worn}) - ${theme === 'plateau' || theme === 'flux' ? 'the Plan basics are drawn, as in Machina (Arbor, Dec 17; Flux, Dec 22)' : 'the Plan tab is there and none of the basics is drawn: its quiet line, no doors, no "+", no tag, no foot line, today\'s field words'}`,
      // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
      //>theme === 'plateau' ? m.worn === theme && m.plan === true && m.mark === true && m.basics === true && m.key === '1' : m.worn === theme && m.plan === true && !m.mark && !m.basics && m.quiet === true && m.ph === W.oldHint && m.key === '1', J(m));
      theme === 'plateau' || theme === 'flux' ? m.worn === theme && m.plan === true && m.mark === true && m.basics === true && m.key === '1' : m.worn === theme && m.plan === true && !m.mark && !m.basics && m.quiet === true && m.ph === W.oldHint && m.key === '1', J(m));
  }

  // ---------------------------------------------------------------- law L, switch on
  await openPlan(app, p1, { plans: null });
  await app.evalJs("document.querySelector('.forward-only-editor')?.focus()"); await sleep(300);
  const r0 = await app.evalJs('window.wrizoPlanRenders ? window.wrizoPlanRenders() : null');
  for (const ch of 'the ledgers were kept at the gate') { await app.typeKeys(ch); await sleep(60); }
  await sleep(500);
  const r1 = await app.evalJs('window.wrizoPlanRenders ? window.wrizoPlanRenders() : null');
  ok(`L1 (law L): with the switch ON the Plan rendered ZERO times while she typed 33 keys into the page (wrizoPlanRenders ${r0} before, ${r1} after)`, r0 !== null && r1 !== null && r1 === r0, J({ r0, r1 }));

  // ---------------------------------------------------------------- the switch off again
  await openPlan(app, p1, { plans: '0' });
  const o3 = await app.evalJs(`(() => ({ key: localStorage.getItem('wrizo-plans'), nosec: !!document.querySelector('[data-plan-nosec]'), count: !!document.querySelector('[data-plan-count]'), plus: !!document.querySelector('.wz-back-plan-plus'), ph: document.querySelector('[data-plan-add]')?.getAttribute('placeholder'), rows: ${ROWS}.map((r) => r.name) }))()`);
  // PARKED, NOT DELETED (Fable, Dec 16, 6:20 pm: Plans is on for a device that asked for nothing, so ?plans=0 writes '0' where it used to remove the key). The former check, verbatim:
  //>  ok('O3: ?plans=0 turns a switch that was on OFF and clears it from the device - the same Page shows its two rows with no tag, no "+", no foot line and today\'s field words', o3.key === null && !o3.nosec && !o3.count && !o3.plus && o3.ph === W.oldHint && J(o3.rows) === J(['Alpha', 'Beta']), J(o3));
  ok('O3 [successor]: ?plans=0 turns a switch that was on OFF and the device remembers it - the same Page shows its two rows with no tag, no "+", no foot line and today\'s field words', o3.key === '0' && !o3.nosec && !o3.count && !o3.plus && o3.ph === W.oldHint && J(o3.rows) === J(['Alpha', 'Beta']), J(o3));
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nPLAN-BASICS VERIFY: PASS (${checks.length} checks)` : `\nPLAN-BASICS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
