// A PLAN IS THE PAGE'S, NOT A SECTION'S (FIX; Fable, Dec 25, 12:28 am, from the menu review): a row added on Section 1 was nowhere on Section 2 ("This Page has no Plan yet"). Nick, Nov 10: every Page comes with an
// attached Plan. Machina, on the built app; the fixture through the app's own seams.
//   P1  a row typed on Section 1; she moves to Section 2: the Plan tab is still open and shows it
//   P2  a row typed there goes on the SAME Plan: no second Plan is born on Section 2
//   P3  back on Section 1, both rows
//   P4  where two Sections each had a Plan, neither is lost: the first Section's shows everywhere, the other is in the switcher under its Section's name, and choosing it holds from Section to Section
// Run (from apps/desktop): node scripts/harness/fix-plan-page-dec25.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); };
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
    W.wrizoCreateJournalPage({ id: 'pb-loose', text: 'A loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return { doc, parts };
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
  // SUPERSEDED (FIX, Dec 25; the Edge: the right side starts on Plan, so a press on the Plan tab of the menu just opened shut it again): the menu is opened at its tab by the helper every check uses now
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

const go = async (app, id) => {
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow(); location.hash = '#/page/${id}'; null`);
  await app.waitFor(`!!document.querySelector('.forward-only-editor') && location.hash === '#/page/${id}'`, { label: 'the Section', timeout: 15000 }).catch(() => {});
  await sleep(900);
};
const planNow = (app) => app.evalJs(`(() => ({ open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true', tab: !!document.querySelector('[data-back-plan]'), rows: [...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row] [data-plan-name]')].map((n) => ('value' in n && n.tagName === 'INPUT') ? n.value : n.textContent) }))()`);

try {
  await withHarness(async (app) => {
    const { parts } = await seed(app);
    const [s1, s2, s3] = parts;
    await openPlan(app, s1, { plans: '1' });
    await typeRow(app, 'Alpha');
    await go(app, s2);
    const on2 = await planNow(app);
    ok('P1 a row typed on Section 1 is there on Section 2, and the Plan tab stayed open', on2.open && on2.tab && on2.rows.join() === 'Alpha', J(on2));
    await typeRow(app, 'Beta');
    const b1 = await planOf(app, s1), e2 = await app.evalJs(ENTRY(s2));
    ok('P2 a row typed on Section 2 goes on the same Plan; Section 2 gets none of its own', liveCards(b1).map((c) => c.text).join() === 'Alpha,Beta' && !(e2 && e2.planBoardId), J([liveCards(b1).map((c) => c.text), e2 && e2.planBoardId]));
    await go(app, s1);
    const back = await planNow(app);
    ok('P3 back on Section 1: both rows', back.rows.join() === 'Alpha,Beta', J(back));
    // two Plans from before: Section 3 keeps the one it had
    await app.evalJs(`(() => { window.wrizoCreateJournalPage({ id: 'pb-old', pageType: 'board', text: 'An older plan', origin: 'loose', source: 'page', boxes: [{ id: 'g1', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text: 'Gamma' }] }); window.wrizoPatchEntry(${J(s3)}, { planBoardId: 'pb-old' }); window.wrizoFlushNow(); return null; })()`);
    await go(app, s2); await go(app, s1);
    const two = await planNow(app);
    const menu = await app.evalJs(`(() => (document.querySelector('[data-plan-switcher]')?.textContent || '').trim())()`);
    await app.evalJs(`(() => { document.querySelector('[data-plan-switcher]')?.click(); return null; })()`);
    await sleep(500);
    const items = await app.evalJs(`[...document.querySelectorAll('[data-plan-choice]')].map((e) => (e.textContent || '').trim())`);
    await app.evalJs(`(() => { [...document.querySelectorAll('[data-plan-choice]')].find((e) => (e.textContent || '').includes(${J(NAMES[2])}))?.click(); return null; })()`);
    await sleep(600);
    const picked = await planNow(app);
    await go(app, s2);
    const held = await planNow(app);
    ok('P4 two Plans from before: the first Section\u2019s shows, the other is in the switcher under its Section\u2019s name, and choosing it holds on the next Section', two.rows.join() === 'Alpha,Beta' && J(items).includes(NAMES[2]) && picked.rows.join() === 'Gamma' && held.rows.join() === 'Gamma', J({ two: two.rows, menu, items, picked: picked.rows, held: held.rows }));
  });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); checks.push({ name: 'the walk finished', pass: false }); }
const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nFIX-PLAN-PAGE PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed; nothing parked');   // new: it falsifies no prior assertion
console.log(!bad && checks.length === 4 ? `\nFIX-PLAN-PAGE VERIFY: PASS (${checks.length} checks)` : `\nFIX-PLAN-PAGE VERIFY: FAIL - ${bad}/${checks.length} failed (of 4)`);
process.exit(!bad && checks.length === 4 ? 0 : 1);
