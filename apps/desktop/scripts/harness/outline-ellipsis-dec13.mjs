// THE BACK MENU'S OUTLINE: A LONG STEP ENDS IN AN ELLIPSIS (POLISH, Dec 13; Fable's ruling of 10:32 am: "give it the ellipsis"). Measured on the frames job: a plan step longer than the panel was cut at the edge in the middle of a letter, with no ellipsis.
//
//   E1  a step typed into the Plan, longer than the row, is in the row's text field with its words whole in the field (the full text is kept)
//   E2  the field is clipped (its text is wider than its box) and says so with an ellipsis (text-overflow: ellipsis)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/outline-ellipsis-dec13.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LONG = 'She finds the ledger that should not exist in the locked room above the press, and she reads it twice before she says a word to anyone';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  // the set-up is the frames' own (scripts/frames/type-audit-dec13.mjs boot): the same four pages in a Drawer's Project, the Draft stage set on a page that is already up, the room dark
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: 'light', fade: 'on' })); localStorage.setItem('wrizo-theme', 'plateau'); null");
  await app.reload();   // the theme is worn from the first load, as the frames job does (ci-frames.mjs)
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window;
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    W.wrizoCreateJournalPage({ id: 'ta-1', text: 'Chapter One\\nThe morning light came in low across the table, and she began to write.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'ta-2', text: 'Chapter Two\\nThe rain had not stopped for three days.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 1 });
    W.wrizoCreateJournalPage({ id: 'ta-l', text: 'A loose page on the shelf.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(500);
  await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ta-1'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 }).catch(() => {});
  await sleep(1400);
  await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
  await sleep(1800);   // the Plan tab is on the page as the frames open it (no stage set)
  // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
  //> await ev("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(1100);
  //> await ev("document.querySelector('#wz-tutor-tab-plan')?.click(); null"); await sleep(900);
  await menuAt(app, 'right', 'plan');
  await ev("document.querySelector('[data-plan-add]')?.focus(); null");
  await app.type(LONG); await app.key('Enter'); await sleep(900);
  const r = await ev(`(() => { const i = document.querySelector('input[data-plan-name]'); if (!i) { const a = document.querySelector('[data-plan-add]'); const pnl = document.querySelector('.wz-tutor-panel'); return { found: false, add: a ? { disabled: a.disabled, value: a.value } : null, names: [...document.querySelectorAll('[data-plan-name]')].map((e) => e.tagName), panel: pnl ? (pnl.textContent || '').slice(0, 160) : null, hash: location.hash, active: (document.querySelector('.desk-mode-tab.active') || {}).textContent || null, modeKeys: Object.keys(localStorage).filter((k) => k.indexOf('mode') >= 0), room: document.documentElement.getAttribute('data-room'), theme: document.documentElement.getAttribute('data-theme'), tabs: [...document.querySelectorAll('[id^=wz-tutor-tab-]')].map((e) => e.id) }; } const c = getComputedStyle(i); return { found: true, value: i.value, sw: i.scrollWidth, cw: i.clientWidth, to: c.textOverflow, ov: c.overflow }; })()`);
  ok('E1 a long step is kept whole in its row\'s field', r.found && r.value === LONG, r);
  ok('E2 the field is clipped and ends in an ellipsis', r.found && r.sw > r.cw && r.to === 'ellipsis', r);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nOUTLINE-ELLIPSIS-DEC13 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nOUTLINE-ELLIPSIS-DEC13 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
