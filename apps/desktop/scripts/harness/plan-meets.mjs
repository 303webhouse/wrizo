// A PRESET MEETS A PLAN (FIX, Dec 9; step 4 slice S3; Fable, Dec 9, 8:48 pm; brief plans-kinds-build-brief-dec7.md section 4.1-2; mockup B6). Machina only, behind ?plans=1. Red first.
//
// EMPTY E1 an empty Plan: the preset goes straight in, no question
// OFF   O1 switch off: a Plan with rows takes a preset as today, no question
// ASK   Q1 a Plan with rows: one box, with the preset, the Plan's name, both counts, the three choices, Add chosen
//       Q2 nothing is written while it is up; the Page's editor does not move; Cancel, Escape and x write nothing
// ADD   A1 Add to This Plan: her rows stand, the preset's follow; one Undo takes back exactly those
// NEW   N1 New Plan: a second Plan with the preset on it is showing, the first is untouched; one Undo takes it away
//       N2 (Fable, Dec 10) a Card she has sent to the Trash from the new Plan is hers: Undo then sends the Plan to the Trash, never purges it
// REP   R1 Replace: the old rows leave the Plan and nothing is deleted; one Undo puts them back, and a row she had removed before stays removed
// ALL   Z1 every press was a real pointer on a control that is seen and reached
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/plan-meets.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';
import { presser } from './visual-ink/press.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const ENTRIES = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()";
// a Plan Board's own text rows, the Page's hidden list, and every entry's id: what a press may change
const STATE = (page, board) => `(() => { const all = ${ENTRIES}; const b = all.find((e) => e.id === ${J(board)}); const p = all.find((e) => e.id === ${J(page)});
  return { cards: (b?.boxes || []).filter((x) => x.kind === 'text' && !x.deletedAt && !x.purgedAt).map((x) => (x.text || '').split('\\n')[0]), hidden: [...(p?.pageSettings?.hiddenPlanCards || [])].sort(), boards: all.filter((e) => e.pageType === 'board' && !e.deletedAt).map((e) => e.id).sort(), planBoardId: p?.planBoardId ?? null }; })()`;
const SHOWN = `(() => ({ rows: [...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')].map((r) => { const n = r.querySelector('[data-plan-name]'); return (n && 'value' in n ? n.value : n?.textContent || '').trim(); }),
  switcher: (document.querySelector('[data-plan-switcher] [data-plan-switch-name]')?.textContent || '').trim() || null,
  undo: (document.querySelector('[data-back-plan] .wz-graft-undo span')?.textContent || '').trim() || null, box: !!document.querySelector('[data-plan-meets]') }))()`;
const BOX = `(() => { const d = document.querySelector('[data-plan-meets]'); if (!d) return null; const text = (s) => (d.querySelector(s)?.textContent || '').trim();
  return { title: text('.wz-pfs-title'), line: text('[data-meet-line]'), choices: [...d.querySelectorAll('[data-meet]')].map((c) => [c.getAttribute('data-meet'), (c.querySelector('[data-meet-name]')?.textContent || '').trim(), (c.querySelector('[data-meet-says]')?.textContent || '').trim(), c.getAttribute('aria-pressed'), c.querySelectorAll('[data-meet-bar]').length]),
    go: text('[data-meet-go]'), foot: text('.wz-pfs-footnote'), role: d.getAttribute('role'), modal: d.getAttribute('aria-modal') }; })()`;
const EDITOR = "(() => { const r = document.querySelector('.forward-only-editor')?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map(Math.round) : null; })()";

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-seen','1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }

  // one Page and Plan for each walk; each Plan has three rows of her own, save the empty one
  const names = ['empty', 'off', 'ask', 'add', 'new', 'rep', 'new2'];
  await app.evalJs(`(() => { const W = window; const at = (n) => '2026-04-0' + n + 'T00:00:00.000Z';
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    ${J(names)}.forEach((k, i) => {
      W.wrizoCreateJournalPage({ id: 'pm-' + k, text: 'A page for ' + k, createdAt: at(i + 1), source: 'page', origin: 'loose' });
      if (k === 'empty') return;
      const boxes = [row(k + '-1', 'The Ordinary Tide', 0), row(k + '-2', 'The Stone Road', 1), row(k + '-3', 'The Warden', 2), ...(k === 'rep' ? [row('rep-0', 'Taken out before', 3)] : [])];
      W.wrizoCreateJournalPage({ id: 'pm-' + k + '-plan', text: 'Tidebreak', createdAt: at(i + 1), source: 'page', origin: 'loose', pageType: 'board', boxes });
      W.wrizoPairing.pair('pm-' + k + '-plan', 'pm-' + k);
    });
    W.wrizoPatchEntry('pm-rep', { pageSettings: { hiddenPlanCards: ['rep-0'] } });
    W.wrizoFlushNow(); })()`);

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const open = async (id, plans = '1') => {
    await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}#/page/${id}')`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> await press('#wz-tutor-tab-plan', 400);
    await menuAt(app, 'right', 'plan');
    await wait("!!document.querySelector('[data-back-plan]')");
    await sleep(400);
  };
  const preset = async () => {
    await press('[data-plan-presets]', 400);
    const name = await app.evalJs("(document.querySelector('[data-plan-preset=\"three\"]')?.textContent || '').trim()");
    await press('[data-plan-preset="three"]', 700);
    return name;
  };
  const undo = async () => { await press('[data-back-plan] .wz-graft-undo button', 900); };
  const mine = ['The Ordinary Tide', 'The Stone Road', 'The Warden'];

  // ---------------------------------------------------------------- EMPTY
  await open('pm-empty');
  const name = await preset();
  const e1 = await app.evalJs(SHOWN);
  const added = e1.rows;   // the preset's own rows as the Plan shows them (a folded Act hides its steps): what every walk below should gain
  ok('E1: an empty Plan takes the preset with no question', !e1.box && added.length > 0 && !!name, J({ name, e1 }));

  // ---------------------------------------------------------------- OFF
  await open('pm-off', '0');
  await preset();
  const o1 = await app.evalJs(SHOWN);
  ok('O1: switch OFF - a Plan with rows takes the preset below them, as today', !o1.box && J(o1.rows) === J([...mine, ...added]) && !o1.undo, J(o1));

  // ---------------------------------------------------------------- ASK
  await open('pm-ask');
  const before = await app.evalJs(STATE('pm-ask', 'pm-ask-plan'));
  const rect0 = await app.evalJs(EDITOR);
  await preset();
  const box = await app.evalJs(BOX);
  const total = box ? Number((box.line.match(/the (\d+) new rows/) || [])[1]) : 0;
  ok('Q1: a Plan with rows asks once - the preset, the Plan\'s name and both counts, three choices with their pictures, Add chosen',
    !!box && box.role === 'dialog' && box.modal === 'true' && box.title === `${name} meets a Plan` && box.line === `“Tidebreak” already has 3 rows. How should the ${total} new rows go in?` && total >= added.length
    && J(box.choices.map((c) => c.slice(0, 4))) === J([['add', 'Add to This Plan', 'Laid in after your rows. Your rows do not move.', 'true'], ['new', 'New Plan', 'A second Plan beside this one. Switch between them at the top of the tab.', 'false'], ['replace', 'Replace', 'Your 3 rows leave the Plan. Nothing is deleted, and Undo puts them back.', 'false']])
    && box.choices.every((c) => c[4] >= 3) && box.go === 'Add to This Plan' && box.foot === 'Nothing in your Page or its Sections changes, whichever you pick.', J(box));
  const rect1 = await app.evalJs(EDITOR);
  const during = await app.evalJs(STATE('pm-ask', 'pm-ask-plan'));
  const closed = [];
  const shut = async (act) => { await act(); await sleep(500); const s = await app.evalJs(SHOWN); closed.push([s.box, J(await app.evalJs(STATE('pm-ask', 'pm-ask-plan'))) === J(before), J(s.rows) === J(mine)]); };
  await shut(() => press('[data-meet-cancel]', 200));
  await preset();
  await shut(async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); });
  await preset();
  await shut(() => press('[data-meet-close]', 200));
  ok('Q2: nothing is written while it is up, the editor does not move, and Cancel, Escape and the x each write nothing',
    J(during) === J(before) && !!rect0 && J(rect0) === J(rect1) && J(closed) === J([[false, true, true], [false, true, true], [false, true, true]]), J({ rect0, rect1, closed }));

  // ---------------------------------------------------------------- ADD
  await open('pm-add');
  const a0 = await app.evalJs(STATE('pm-add', 'pm-add-plan'));
  await preset();
  await press('[data-meet-go]', 900);
  const a1 = await app.evalJs(SHOWN);
  const s1 = await app.evalJs(STATE('pm-add', 'pm-add-plan'));
  await undo();
  const a2 = await app.evalJs(SHOWN);
  const s2 = await app.evalJs(STATE('pm-add', 'pm-add-plan'));
  ok('A1: Add to This Plan - her rows stand and the preset\'s follow; one Undo takes back exactly those',
    !a1.box && J(a1.rows) === J([...mine, ...added]) && !!a1.undo && s1.cards.length === 3 + total && J(s1.boards) === J(a0.boards) && J(a2.rows) === J(mine) && J(s2) === J(a0) && !a2.undo, J({ a1, a2, s1: s1.cards.length, s2 }));

  // ---------------------------------------------------------------- NEW
  await open('pm-new');
  const n0 = await app.evalJs(STATE('pm-new', 'pm-new-plan'));
  await preset();
  await press('[data-meet="new"]', 200);
  const goNew = (await app.evalJs(BOX))?.go;
  await press('[data-meet-go]', 1100);
  const n1 = await app.evalJs(SHOWN);
  const t1 = await app.evalJs(STATE('pm-new', 'pm-new-plan'));
  await undo();
  const n2 = await app.evalJs(SHOWN);
  const t2 = await app.evalJs(STATE('pm-new', 'pm-new-plan'));
  ok('N1: New Plan - a second Plan with the preset on it is showing and the first is untouched; one Undo takes it away',
    goNew === 'New Plan' && !n1.box && J(n1.rows) === J(added) && n1.switcher === 'Plan 2' && J(t1.cards) === J(mine) && t1.boards.length === n0.boards.length + 1 && t1.planBoardId === 'pm-new-plan' && !!n1.undo
    && J(n2.rows) === J(mine) && !n2.switcher && J(t2) === J(n0), J({ goNew, n1, n2, boards: [n0.boards.length, t1.boards.length, t2.boards.length] }));

  // N2 (Fable, Dec 10, 12:57 am): what she has sent to the Trash from the new Plan is hers, so that Plan is NOT purged by Undo
  await open('pm-new2');
  const m0 = await app.evalJs(STATE('pm-new2', 'pm-new2-plan'));
  await preset();
  await press('[data-meet="new"]', 200);
  await press('[data-meet-go]', 1100);
  const nb = (await app.evalJs(STATE('pm-new2', 'pm-new2-plan'))).boards.find((id) => !m0.boards.includes(id)) ?? null;
  if (nb) await app.evalJs(`(() => { const b = ${ENTRIES}.find((e) => e.id === ${J(nb)}); const now = new Date().toISOString();
    window.wrizoPatchEntry(${J(nb)}, { boxes: [...(b.boxes || []), { id: 'pm-binned', kind: 'text', x: 0.5, y: 0.5, w: 0.3, h: 0.1, z: 99, text: 'Mine, sent to the Trash', seq: 99, updatedAt: now, deletedAt: now }] }); window.wrizoFlushNow(); })()`);
  await sleep(500);
  await undo();
  const m2 = await app.evalJs(SHOWN);
  const kept = await app.evalJs(`(() => { const all = ${ENTRIES}; const b = all.find((e) => e.id === ${J(nb)}); const p = all.find((e) => e.id === 'pm-new2');
    return { there: !!b, inTrash: !!b?.deletedAt, card: (b?.boxes || []).find((x) => x.id === 'pm-binned')?.text ?? null, joined: (p?.pageLinks || []).some((l) => !l.deletedAt && l.bEntryId === ${J(nb)}) }; })()`);
  ok('N2: a Card she has sent to the Trash from the new Plan counts as hers - Undo sends that Plan to the Trash, still joined, with her Card in it; it is not purged',
    !!nb && J(m2.rows) === J(mine) && !m2.switcher && kept.there && kept.inTrash && kept.card === 'Mine, sent to the Trash' && kept.joined, J({ nb, kept, m2 }));

  // ---------------------------------------------------------------- REPLACE
  await open('pm-rep');
  const r0 = await app.evalJs(STATE('pm-rep', 'pm-rep-plan'));
  const shown0 = (await app.evalJs(SHOWN)).rows;
  await preset();
  await press('[data-meet="replace"]', 200);
  const goRep = (await app.evalJs(BOX))?.go;
  await press('[data-meet-go]', 1100);
  const p1 = await app.evalJs(SHOWN);
  const u1 = await app.evalJs(STATE('pm-rep', 'pm-rep-plan'));
  await undo();
  const p2 = await app.evalJs(SHOWN);
  const u2 = await app.evalJs(STATE('pm-rep', 'pm-rep-plan'));
  ok('R1: Replace - the old rows leave the Plan and nothing is deleted; one Undo puts them back; a row she had removed before stays removed',
    J(shown0) === J(mine) && goRep === 'Replace' && !p1.box && J(p1.rows) === J(added) && !!p1.undo && J(u1.cards.slice(0, 4)) === J([...mine, 'Taken out before']) && J(u1.hidden) === J(['rep-0', 'rep-1', 'rep-2', 'rep-3'])
    && J(p2.rows) === J(mine) && J(u2) === J(r0) && J(r0.hidden) === J(['rep-0']), J({ p1, p2, u1: u1.hidden, u2 }));

  ok('Z1: every press was a real pointer on a control that is seen and reached', unreached.length === 0, J(unreached));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(bad ? `\nPLAN-MEETS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nPLAN-MEETS VERIFY: PASS (${checks.length}/${checks.length})`);
process.exit(bad || !checks.length ? 1 : 0);
