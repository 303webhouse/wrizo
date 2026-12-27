// THREE SMALL THINGS FOR L121 (PRESETS-B; Fable, Dec 25, 11:09 am): the one picker leads with the Page's kind; "Guide" is "Not Sure?" at the head of its own window and in My Presets' column (one name for
// one thing); the Notes panel says nothing when it is empty. Machina, 1366.
//   P1  a story Page: My Presets' Structures stand in the Plan list's own order, the story ones first
//   P2  New's "Not Sure?" opens a window headed "Not Sure?"
//   P3  My Presets' column, opened from New, reads "Not Sure?" where it read "Guide"
//   P4  the Notes panel with no note says nothing; a search that finds nothing still says so
//   C0  every page and control was reached
// Run: node apps/desktop/scripts/harness/presets-l121-dec25.mjs (a box turn, or Actions)
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('PRESETS-L121 PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['P1', 'P2', 'P3', 'P4', 'C0'];
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 9000) => { try { await app.waitFor(e, { label: label ?? e.slice(0, 60), timeout }); return true; } catch { unreached.push(label ?? e.slice(0, 80)); return false; } };
  const press = async (sel, wait = 700) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
    if (!p) { unreached.push(sel); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true;
  };
  const esc = async () => { await app.key('Escape'); await sleep(450); };
  // the list is left standing where it already stands: its rail door would shut it
  const openNew = async () => { if (!(await ev("!!document.querySelector('[data-onelist] [data-new=window]')?.getClientRects().length"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900); await press('[data-onelist] [data-new="window"]', 800); };

  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1&plans=1'); null");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
  await ev(`window.wrizoCreateJournalPage({ id: 'l1-page', text: 'A page with words of her own.', source: 'page', origin: 'loose', createdAt: ${J(AT)} }); localStorage.setItem('wrizo-mode-page-l1-page', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/l1-page'; null`);
  await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 30000);
  await sleep(900);

  // P1: the Plan's own list, then My Presets' Structures
  await menuAt(app, 'right', 'plan');
  await press('[data-plan-presets]');
  const GENRE = ['mystery', 'romance', 'fantasy', 'scifi', 'thriller', 'horror', 'historical'];
  const listed = await ev(`[...document.querySelectorAll('[data-plan-preset-list] [data-plan-preset]')].filter((b) => !${J(GENRE)}.includes(b.getAttribute('data-plan-preset'))).map((b) => b.textContent.trim())`);
  await press('[data-plan-my-presets]', 900);
  await press('[data-mine-door="structures"]');
  const cards = await ev("[...document.querySelectorAll('[data-my-presets] .wz-mine-card .wz-mine-name')].map((e) => e.textContent.trim())");
  ok('P1 a story Page: My Presets’ Structures stand in the Plan list’s own order, the story ones first', listed.length > 10 && listed[0] === 'The Hero’s Journey' && J(cards) === J(listed), { listed: listed.slice(0, 4), cards: cards.slice(0, 4) });
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('P1 a story Page: My Presets’ Structures stand in the Plan list’s own order, the story ones first', listed.length > 10 && listed[0] === 'The Hero’s Journey'.replace('’', "'") && J(cards) === J(listed), { listed: listed.slice(0, 4), cards: cards.slice(0, 4) });
  await esc(); await esc();

  await openNew();
  await press('[data-new-window] [data-new-tile="unsure"]', 900);
  const head = await ev("(document.querySelector('.guide-top-name')?.textContent || '').trim()");
  ok('P2 New’s "Not Sure?" opens a window headed "Not Sure?"', head === 'Not Sure?', head);
  await esc();
  if (await ev("!!document.querySelector('[data-new-window]')")) await esc();

  await openNew();
  await press('[data-new-window] [data-new-every]', 700);
  await press('[data-new-window] [data-new-mine]', 900);
  const door = await ev("(document.querySelector('[data-mine-door=\"guide\"]')?.textContent || '').trim()");
  ok('P3 My Presets’ column, opened from New, reads "Not Sure?"', door === 'Not Sure?', door);
  await esc(); await esc(); await esc();

  await press('[data-reorg-rail] [data-category="journal"]', 900);
  await soft("!!document.querySelector('.wz-cascade-panel[data-category=\"journal\"]')", 'the Notes panel');
  const quiet = await ev("[...document.querySelectorAll('.wz-cascade-panel[data-category=\"journal\"] .wz-cascade-empty')].map((e) => e.textContent.trim())");
  // SUCCESSOR (TRUST, Dec 26: with no note yet the Notes pop-out is New Note alone, no search box and no Open Notes (Fable, Dec 26); the search is asked once she has one)
  const boxed = await ev("!!document.querySelector('.wz-cascade-panel[data-category=\"journal\"] input')");
  await ev("window.wrizoNotes.add('Salt on his coat.'); null"); await sleep(500);
  const typed = await ev("(() => { const i = document.querySelector('.wz-cascade-panel[data-category=\"journal\"] input[type=search], .wz-cascade-panel[data-category=\"journal\"] input'); if (!i) return false; i.focus(); return true; })()");
  if (typed) { await app.cdp('Input.insertText', { text: 'zzz' }); await sleep(700); }
  const none = await ev("[...document.querySelectorAll('.wz-cascade-panel[data-category=\"journal\"] .wz-cascade-empty')].map((e) => e.textContent.trim())");
  // SUCCESSOR (TRUST, Dec 26: with no note yet the Notes pop-out is New Note alone, no search box and no Open Notes (Fable, Dec 26)). As it stood, verbatim:
  //> ok('P4 the Notes panel with no note says nothing; a search that finds nothing still says so', quiet.length === 0 && typed && none.length === 1 && !/yet/i.test(none[0]), { quiet, typed, none });
  ok('P4 the Notes panel with no note says nothing; a search that finds nothing still says so', quiet.length === 0 && !boxed && typed && none.length === 1 && !/yet/i.test(none[0]), { quiet, typed, none });

  ok('C0 every page and control was reached', unreached.length === 0, unreached.slice(0, 8));
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

for (const name of NAMES) if (!checks.some((c) => c.name.startsWith(`${name} `))) ok(`${name} (the run stopped before it)`, false, 'not run');
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 500)}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`PRESETS-L121 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length}/${checks.length})`}`);
process.exit(failed ? 1 : 0);
