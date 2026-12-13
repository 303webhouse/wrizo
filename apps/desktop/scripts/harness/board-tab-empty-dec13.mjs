// THE BACK MENU'S BOARD TAB IS NOT AN EMPTY BOX (POLISH, Dec 13; Fable's order of 3:01 am, step 2 and her ruling of 6:55 am, item 3). Measured on the frames job: in Arbor, on a Board with no board joined to
// it, the BOARD tab of the Back menu opened a whole panel (460 x 541) with nothing in it. PROPOSED words (they go on Nick's list of new words): the line the Boards pop-out already says,
// "No boards here yet." (sectionsEmptyBoards), and the "+ Source..." picker beside it as the one next step.
//
//   B1  Arbor, Journal board, Back menu, BOARD tab: the panel says a line (the proposed one)
//   B2  and the "+ Source..." picker stands beside it
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/board-tab-empty-dec13.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = async (app, sel) => {
  const p = await app.evalJs(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.getClientRects().length); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'bt-1', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'bt-c', text: 'A raw capture, kept for later.', createdAt: '2026-04-04T00:00:00.000Z', source: null, origin: null });
    W.wrizoFlushNow(); return true; })()`);
  await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
  await ev("window.wrizoTheme.set('plateau'); history.replaceState(null, '', '/?plans=1&notes=1#/journal'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-tutor-grip')", { label: 'the Back menu', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await click(app, '.wz-tutor-grip'); await sleep(1000);
  const pressed = await ev("(() => { const b = document.querySelector('#wz-tutor-tab-board'); if (!b) return false; b.click(); return true; })()"); await sleep(900);   // the tab is pressed the way the frames press it (el.click()); a pointer press at the tab's centre lands on the rotated tab strip's other tab
  const read = await ev(`(() => { const p = document.querySelector('.wz-tutor-panel'); if (!p) return { panel: false }; const r = p.getBoundingClientRect();
    return { panel: true, w: Math.round(r.width), h: Math.round(r.height), text: (p.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 120), add: !!p.querySelector('[data-graft-add]'), none: !!p.querySelector('[data-graft-none]') }; })()`);
  ok('B0 Arbor, Journal board: the Back menu opens and the BOARD tab is pressed', pressed && read.panel, { pressed, read });
  ok('B1 the BOARD tab says a line, the Boards pop-out words of this state (Arbor: "No canvases here yet.", the one-words and Machina: "No boards here yet.")', /No (canvases|boards) here yet\./.test(read.text || ''), read);
  ok('B2 the "+ Source..." picker stands beside it', read.add === true, read);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nBOARD-TAB-EMPTY-DEC13 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBOARD-TAB-EMPTY-DEC13 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
