// A GENRE SET'S TAG ON THE PLAN TAB (VISUAL-B, Dec 9; step 4 slice S4; mockup presets-dec9-B7-genre-tag-per-plan.png). Machina only, behind ?plans=1. Red first.
//
// OFF     switch off: the Presets list has no genre set, and a Plan that holds one draws no tag; Arbor with the switch on: the same
// LIST    switch on: under the structures a head "Genre Sets" and "Mystery"
// LOAD    "Mystery" on a Plan with two rows of her own asks first (S3's box); "Add to This Plan": hers stay first and unchanged, four rows follow with their grey questions; the Plan Board's settings hold the set and those four rows; one tag "Mystery"; no row carries a mark
// NAMES   the tag's two pictures name themselves: under the pointer, on keyboard focus and to a screen reader
// EYE     "Hide Set" takes the set's rows off the screen and "Show Set" brings them back; nothing is saved either way and the count at the foot does not change
// HOLD    a load of the page keeps the tag
// REMOVE  "Remove Set": the set's rows leave as "Remove from Plan" does (every Card is still on the Plan Board), the tag goes, her rows stay, "Mystery removed."; one Undo puts rows and tag back
// EMPTY   on an empty Plan, from "From a Preset": the four rows and the tag; removing them leaves the empty Plan with its Undo, and Undo brings them back
// UNDONE  the box's own Undo takes back the four rows and the tag with them
// ALL     every press was a real pointer on a control that is seen and reached
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/genre-set-live.mjs
import { withHarness } from '../runtime-verify.mjs';
const { menuAt } = await import('../menu-at.mjs');
import { presser } from './visual-ink/press.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const ENTRIES = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()";
const ENTRY = (id) => `(${ENTRIES}).find((x) => x.id === ${J(id)}) || null`;
const SAVED = (boardId, pageId) => `(() => { const b = ${ENTRY(boardId)}; const p = ${ENTRY(pageId)}; return { rows: (b?.boxes || []).filter((x) => x.kind === 'text' && !x.deletedAt && !x.purgedAt).map((x) => ({ id: x.id, t: (x.text || '').split('\\n')[0] })),
  set: (b?.boxes || []).find((x) => x.kind === 'board-meta')?.planSet ?? null, hidden: p?.pageSettings?.hiddenPlanCards ?? [], boxes: JSON.stringify(b?.boxes ?? null), planBoardId: p?.planBoardId ?? null }; })()`;
const SHOWN = `(() => { const tag = document.querySelector('[data-plan-set]'); return {
  rows: [...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')].map((r) => { const n = r.querySelector('[data-plan-name]'); return (n && 'value' in n ? n.value : n?.textContent || '').trim(); }),
  hints: [...document.querySelectorAll('[data-back-plan] [data-plan-hint]')].map((h) => h.textContent.trim()),
  rowText: [...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')].map((r) => r.innerText).join(' | '),
  tag: tag ? (tag.querySelector('[data-plan-set-name]')?.textContent || '').trim() : null,
  eye: tag?.querySelector('[data-plan-set-eye]')?.getAttribute('aria-label') ?? null, x: tag?.querySelector('[data-plan-set-x]')?.getAttribute('aria-label') ?? null,
  count: (document.querySelector('[data-plan-count]')?.textContent || '').trim(), undo: (document.querySelector('[data-back-plan] [data-graft-undo] span')?.textContent || '').trim(),
  empty: !!document.querySelector('[data-back-plan-empty]') }; })()`;
const POP = "(document.querySelector('[data-ink-pop]')?.textContent || '').trim()";
const LIST = "(() => ({ ids: [...document.querySelectorAll('[data-plan-preset-list] [data-plan-preset]')].map((b) => b.getAttribute('data-plan-preset')), head: (document.querySelector('[data-plan-preset-list] [data-plan-set-head]')?.textContent || '').trim(), mys: (document.querySelector('[data-plan-preset=mystery]')?.textContent || '').trim() }))()";
const THEIRS = ['A Crime Breaks the Ordinary', 'The Detective’s Flaw Shown', 'Every Clue in Plain Sight', 'The False Solution'];
const HERS = ['The Ordinary Tide', 'The Stone Road'];

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPairing && !!window.wrizoTheme && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }

  await app.evalJs(`(() => {
    const W = window, at = (n) => '2026-04-0' + n + 'T00:00:00.000Z';
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    const board = (id, name, n, boxes) => W.wrizoCreateJournalPage({ id, text: name, createdAt: at(n), source: 'page', origin: 'loose', pageType: 'board', boxes });
    W.wrizoCreateJournalPage({ id: 'gs-page', text: 'The tide went out.', createdAt: at(1), source: 'page', origin: 'loose' });
    board('gs-plan', 'Tidebreak', 1, [row('h1', ${J(HERS[0])}, 0), row('h2', ${J(HERS[1])}, 1)]);
    W.wrizoPairing.pair('gs-plan', 'gs-page');
    // a Plan that already holds a set, for the switch-off and Arbor readings
    W.wrizoCreateJournalPage({ id: 'gs-had', text: 'Another page.', createdAt: at(2), source: 'page', origin: 'loose' });
    board('gs-had-plan', 'Had', 2, [{ id: 'gm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, planSet: { id: 'mystery', rows: ['g1'] } }, row('g1', 'A Crime Breaks the Ordinary', 0)]);
    W.wrizoPairing.pair('gs-had-plan', 'gs-had');
    W.wrizoCreateJournalPage({ id: 'gs-bare', text: 'A third page.', createdAt: at(3), source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'gs-undo', text: 'A fourth page.', createdAt: at(4), source: 'page', origin: 'loose' });
    board('gs-undo-plan', 'Undone', 4, [row('u1', 'Hers alone', 0)]);
    W.wrizoPairing.pair('gs-undo-plan', 'gs-undo');
    W.wrizoCreateJournalPage({ id: 'gs-six', text: 'A fifth page.', createdAt: at(5), source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return true;
  })()`);

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const open = async (id, { plans = '1', theme = 'machina' } = {}) => {
    await app.evalJs(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}&flux3=0&plans=${plans}#/page/${id}')`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> await press('#wz-tutor-tab-plan', 400);
    await menuAt(app, 'right', 'plan'); await sleep(400);
    await wait("!!document.querySelector('[data-back-plan]')");
    await sleep(500);
  };
  const shown = () => app.evalJs(SHOWN);
  // SUPERSEDED (PRESETS-B, Dec 25: the Plan's small tools stand in the menu's head beside the × (Fable, Dec 25, 4:19 am)). As it stood:
  //> const listOpen = async () => { await press('[data-back-plan] [data-plan-presets]', 600); return app.evalJs(LIST); };
  const listOpen = async () => { await press('.wz-tutor-panel [data-plan-presets]', 600); return app.evalJs(LIST); };

  // ---------------------------------------------------------------- OFF
  await open('gs-had', { plans: '0' });
  const offTag = await shown();
  const offList = await listOpen();
  await open('gs-had', { theme: 'plateau' });
  const arbor = { theme: await app.evalJs("document.documentElement.getAttribute('data-theme')"), view: await shown(), list: await listOpen() };
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor has the genre sets now). The former lines, verbatim:
  //>ok('OFF switch off, and Arbor with the switch on: the Plan reads its row, with no tag and no genre set in the Presets',
  //>offTag.tag === null && J(offTag.rows) === J(['A Crime Breaks the Ordinary']) && !offList.ids.includes('mystery') && offList.ids.length > 5 && arbor.theme === 'plateau' && arbor.view.tag === null && arbor.view.rows.length === 1 && !arbor.list.ids.includes('mystery') && arbor.list.ids.length > 5,
  //>J({ offTag: offTag.tag, off: offList.ids.length, arbor: [arbor.theme, arbor.view.tag, arbor.list.ids.length] }));
  ok('OFF [successor] switch off: the Plan reads its row, with no tag and no genre set in the Presets; and Arbor with the switch on has the genre set (Dec 17)',
    offTag.tag === null && J(offTag.rows) === J(['A Crime Breaks the Ordinary']) && !offList.ids.includes('mystery') && offList.ids.length > 5 && arbor.theme === 'plateau' && arbor.list.ids.includes('mystery') && arbor.list.ids.length > offList.ids.length,
    J({ offTag: offTag.tag, off: offList.ids.length, arbor: [arbor.theme, arbor.view.tag, arbor.list.ids.length] }));

  // ---------------------------------------------------------------- LIST, LOAD
  await open('gs-page');
  const list = await listOpen();
  // PARKED (PRESETS-B, Dec 24: six more genre sets beside Mystery; Fable, 1:31 pm). The former lines, verbatim:
  //>ok('LIST under the structures: "Genre Sets", then "Mystery"', list.head === 'Genre Sets' && list.mys === 'Mystery' && list.ids.indexOf('mystery') === list.ids.length - 1 && list.ids.length > 5, J(list));
  ok('LIST [six sets successor] under the structures: "Genre Sets", then "Mystery" and the six', list.head === 'Genre Sets' && list.mys === 'Mystery' && J(list.ids.slice(-7)) === J(['mystery', 'romance', 'fantasy', 'scifi', 'thriller', 'horror', 'historical']) && list.ids.length > 12, J(list));
  await press('[data-plan-preset="mystery"]', 900);
  const asked = await app.evalJs("!!document.querySelector('[data-meet-go]')");
  await press('[data-meet-go]', 900);
  const v1 = await shown(), s1 = await app.evalJs(SAVED('gs-plan', 'gs-page'));
  const newIds = s1.rows.filter((r) => r.id !== 'h1' && r.id !== 'h2').map((r) => r.id);
  ok('LOAD the box asks, and "Add to This Plan" keeps her two rows first; four follow with their questions; the Plan holds the set and those four rows; one tag "Mystery"; no row carries a mark',
    asked === true && J(v1.rows) === J([...HERS, ...THEIRS]) && v1.hints.length === 3 && v1.tag === 'Mystery' && s1.set?.id === 'mystery' && J(s1.set.rows) === J(newIds) && newIds.length === 4 && !v1.rowText.includes('Mystery') && s1.rows[0].t === HERS[0],
    J({ asked, v1: { ...v1, rowText: undefined }, set: s1.set }));

  // ---------------------------------------------------------------- NAMES, EYE
  const at = await app.evalJs("(() => { const r = document.querySelector('[data-plan-set-eye]')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()");
  if (at) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y }); await sleep(400); }
  const hoverName = await app.evalJs(POP);
  const countBefore = v1.count;
  await press('[data-plan-set-eye]', 600);
  const v2 = await shown(), s2 = await app.evalJs(SAVED('gs-plan', 'gs-page'));
  // the keyboard: Tab moves from the eye to the remove, whose name stands
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await sleep(400);
  const focusName = await app.evalJs(`({ on: document.activeElement?.hasAttribute('data-plan-set-x'), pop: ${POP} })`);
  ok('NAMES the eye names itself under the pointer, the remove on keyboard focus; both carry their names for a screen reader',
    hoverName === 'Hide Set' && v1.eye === 'Hide Set' && v1.x === 'Remove Set' && focusName.on === true && focusName.pop === 'Remove Set', J({ hoverName, eye: v1.eye, x: v1.x, focusName }));
  await press('[data-plan-set-eye]', 600);
  const v3 = await shown(), s3 = await app.evalJs(SAVED('gs-plan', 'gs-page'));
  ok('EYE "Hide Set" leaves only her rows on screen, "Show Set" brings the four back; nothing is saved and the foot\'s count does not change',
    J(v2.rows) === J(HERS) && v2.tag === 'Mystery' && v2.eye === 'Show Set' && J(v3.rows) === J([...HERS, ...THEIRS]) && v3.eye === 'Hide Set'
    // SUPERSEDED (PRESETS-B, Dec 25: no zeros (the menu review, rule 3): the Plan's foot counts from the first row that has its Section, so it says nothing here). As it stood:
    //> && s2.boxes === s1.boxes && s3.boxes === s1.boxes && s2.hidden.length === 0 && s3.hidden.length === 0 && countBefore !== '' && v2.count === countBefore && v3.count === countBefore,
    && s2.boxes === s1.boxes && s3.boxes === s1.boxes && s2.hidden.length === 0 && s3.hidden.length === 0 && v2.count === countBefore && v3.count === countBefore,
    J({ v2: v2.rows, eye: v2.eye, counts: [countBefore, v2.count, v3.count], same: [s2.boxes === s1.boxes, s3.boxes === s1.boxes] }));

  // ---------------------------------------------------------------- HOLD, REMOVE
  await open('gs-page');
  const held = await shown();
  ok('HOLD a load of the page keeps the tag and the six rows', held.tag === 'Mystery' && J(held.rows) === J([...HERS, ...THEIRS]), J({ tag: held.tag, rows: held.rows }));
  await press('[data-plan-set-x]', 900);
  const v4 = await shown(), s4 = await app.evalJs(SAVED('gs-plan', 'gs-page'));
  await press('[data-back-plan] [data-graft-undo] button', 900);
  const v5 = await shown(), s5 = await app.evalJs(SAVED('gs-plan', 'gs-page'));
  ok('REMOVE the set\'s rows leave the Plan, every Card still on its Board; the tag goes, her rows stay, "Mystery removed."; one Undo puts rows and tag back',
    J(v4.rows) === J(HERS) && v4.tag === null && v4.undo === 'Mystery removed.' && s4.rows.length === 6 && J([...s4.hidden].sort()) === J([...newIds].sort())
    && J(v5.rows) === J([...HERS, ...THEIRS]) && v5.tag === 'Mystery' && s5.hidden.length === 0 && s5.rows.length === 6,
    J({ v4: [v4.rows, v4.tag, v4.undo], hidden: s4.hidden.length, cards: s4.rows.length, v5: [v5.rows.length, v5.tag] }));

  // ---------------------------------------------------------------- EMPTY
  await open('gs-bare');
  await press('[data-plan-empty-preset]', 600);
  await press('[data-plan-preset="mystery"]', 900);
  const e1 = await shown();
  await press('[data-plan-set-x]', 900);
  const e2 = await shown();
  await press('[data-back-plan] [data-graft-undo] button', 900);
  const e3 = await shown();
  ok('EMPTY from "From a Preset": four rows and the tag; removing them leaves the empty Plan with its Undo, which brings them back',
    J(e1.rows) === J(THEIRS) && e1.tag === 'Mystery' && e2.rows.length === 0 && e2.empty && e2.tag === null && e2.undo === 'Mystery removed.' && J(e3.rows) === J(THEIRS) && e3.tag === 'Mystery',
    J({ e1: [e1.rows.length, e1.tag], e2: [e2.rows.length, e2.empty, e2.undo], e3: [e3.rows.length, e3.tag] }));

  // ---------------------------------------------------------------- UNDONE
  await open('gs-undo');
  await listOpen();
  await press('[data-plan-preset="mystery"]', 900);
  await press('[data-meet-go]', 900);
  const u1 = await shown();
  await press('[data-back-plan] [data-graft-undo] button', 900);
  const u2 = await shown(), su = await app.evalJs(SAVED('gs-undo-plan', 'gs-undo'));
  ok('UNDONE the box\'s Undo takes back the four rows, and the tag goes with them',
    u1.tag === 'Mystery' && u1.rows.length === 5 && u2.tag === null && J(u2.rows) === J(['Hers alone']) && su.rows.length === 1 && su.hidden.length === 0, J({ u1: [u1.rows.length, u1.tag], u2: [u2.rows, u2.tag], cards: su.rows.length }));

  // ---------------------------------------------------------------- SIX (Fable, Dec 24)
  await open('gs-six');
  await press('[data-plan-empty-preset]', 600);
  await press('[data-plan-preset="romance"]', 900);
  const r1 = await shown();
  ok('SIX Romance from "From a Preset": eight rows, each with its gray question, and its tag', r1.rows.length === 8 && r1.rows[0] === 'Who They Are Apart' && r1.rows[7] === 'The Choosing' && r1.hints.length === 8 && r1.tag === 'Romance', J({ rows: r1.rows, hints: r1.hints.length, tag: r1.tag }));

  ok('ALL every press was a real pointer on a control that is seen and reached', unreached.length === 0, J(unreached));
}, process.env.WR_DIST ? { dist: (await import('node:path')).resolve(process.env.WR_DIST) } : undefined);   // WR_DIST: another built app, for seeing a new check red on the one before

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nGENRE-SET-LIVE VERIFY: PASS (${checks.length} checks)` : `\nGENRE-SET-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
