// DEC 2 (POLISH, the Pages pop-out move; Nick's yes, Nov 30): the Session is SETTINGS' now, not DOCS' (reorg/panels/SettingsMore.tsx hosts it, after Page defaults); every "DOCS" below reads Settings' pop-out. The edits are parked in place, verbatim.
// THE SESSION, IN DOCS (POLISH; Fable, Nov 20, 12:15 pm: "the session moves into the rail's DOCS menu as its last item, closed by default (goal,
// what it counts, timer, progress)"). Machina only, behind ?reorg=1. The Front menu's foot no longer carries the session (the goal's hairline and
// clock, the Progress switch beside the "...", the Progress block in its menu); the Typewriter's own block stays in the "..." menu. DOCS ends with
// a Session group, closed each time DOCS opens, whose rows follow the stage table (accepted as drawn, Nick's walk Nov 20): SPRINT the goal, what
// it counts, the timer, progress; BUILD the goal, the timer, progress; EDIT progress only. Every row writes today's own saved setting (the goal,
// its unit, the timer, Progress tracking), nothing new.
//
// The fixture (seeded through the app's own seams; WS_PLACE=1 so the account gets its Top Drawer and its app-made set): three pages in Top
// Drawer's set, "Session one" (put in SPRINT), "Session two" (BUILD), "Session three" (EDIT), each by the top rail's own stage tabs.
//
// OFF    S0  switch off in Machina: the Front menu's foot is main's (the goal foot, the Progress switch, the Progress block in the "..." menu)
// FOOT   F1  switch on: the Front menu's foot carries no session (no goal foot, no Progress switch, no Progress block); the "..." menu still holds
//            the Typewriter block
// DOCS   D1  DOCS' last group is the Session, closed when DOCS opens (its head says so, no rows drawn)
// STAGES D2  SPRINT: the goal, what it counts, the timer, progress, in that order
//        D3  BUILD: the goal, the timer, progress
//        D4  EDIT: progress only
// WRITES D5  the goal's number (300, Enter) is the stored goal, its unit kept; nothing else she wrote changes
//        D6  what it counts (Words) is the stored goal's unit
//        D7  the timer On, then Off, is the stored timer setting
//        D8  progress Off, then On, is the stored Progress tracking setting
//        D9  closing DOCS and opening it again: the Session is closed again (nothing kept)
// PAGE   R1  the page's rect is the same with DOCS closed and with the Session open (1366)
// WORDS  W1  every word the Session draws is a lexicon key, and DocsPanel.tsx writes none of them itself
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/reorg-docs-session.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
// the app's switch (Dec 5): pressed with a real pointer, and only if it does not already read as wanted; false when no pointer can reach it
async function appSwitch(app, sel, on) {
  const p = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled || (b.getAttribute('aria-checked') === 'true') === ${on}) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
}

process.env.WS_PLACE = '1';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const PAGES = [['ss-1', 'Session one opens here'], ['ss-2', 'Session two opens here'], ['ss-3', 'Session three opens here']];
// PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
// const DOCS_OPEN = "(() => { const p = document.querySelector('.desk-frame-cascade-anchor .wz-reorg-docs'); const c = p && p.closest('.wz-cascade-panel'); return !!p && (!c || c.getAttribute('data-visible') !== 'false'); })()";
const DOCS_OPEN = "(() => { const p = document.querySelector('.desk-frame-cascade-anchor [data-settings-more]'); const c = p && p.closest('.wz-cascade-panel'); return !!p && (!c || c.getAttribute('data-visible') !== 'false'); })()";   // the name stays: it now reads SETTINGS' pop-out, where the Session lives
const SESSION = `(() => {
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // const p = document.querySelector('.desk-frame-cascade-anchor .wz-reorg-docs');
  // SUPERSEDED (Fable, Dec 31, sitting down as a new writer: the fold is called Goal and Timer, is the first row of Settings, holds the same rows in every mode, the goal first). As it stood, verbatim:
  //> const p = document.querySelector('.desk-frame-cascade-anchor [data-settings-more]');
  const p = document.querySelector('.desk-frame-cascade-anchor [data-settings-more]')?.closest('.wz-set');
  if (!p) return null;
  // SUPERSEDED (Fable, Dec 31, sitting down as a new writer: the fold is called Goal and Timer, is the first row of Settings, holds the same rows in every mode, the goal first). As it stood, verbatim:
  //> const groups = [...p.querySelectorAll(':scope > [data-reorg-group]')].map((g) => g.getAttribute('data-reorg-group'));
  const groups = [...p.querySelectorAll('[data-reorg-group]')].map((g) => g.getAttribute('data-reorg-group'));
  const s = p.querySelector('[data-reorg-group="session"]');
  const fold = s ? s.querySelector('[data-session-fold]') : null;
  return { groups, fold: fold ? { expanded: fold.getAttribute('aria-expanded'), word: (fold.textContent || '').trim() } : null,
    rows: s ? [...s.querySelectorAll('[data-session-row]')].map((r) => r.getAttribute('data-session-row')) : [] };
})()`;
const FOOT = `(() => {
  const s = document.querySelector('.wz-sliver');
  if (!s) return null;
  const menu = s.querySelector('.wz-sliver-instruments-panel');
  return { goal: !!s.querySelector('.wz-sliver-goal'), progressSwitch: !!s.querySelector('[data-mode-toggle="progress"]'), more: !!s.querySelector('.wz-sliver-instruments-btn'),
    blocks: menu ? [...menu.querySelectorAll('.wz-foot-settings-block > h4')].map((h) => (h.textContent || '').trim()) : null };
})()`;
const GOAL = "(() => { try { return JSON.parse(localStorage.getItem('wrizo-writing-goal-lines') || 'null'); } catch { return 'unreadable'; } })()";
const SETTINGS = "(() => { try { const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); return { timer: s.timer ?? null, instrumentsOn: s.instrumentsOn ?? null }; } catch { return null; } })()";
const WRITING = "JSON.stringify(['writer-studio-journal-entries', 'writer-studio-projects', 'writer-studio-drawers'].map((k) => localStorage.getItem(k)))";
const PAGE = "(() => { const els = ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => document.querySelector(s)); if (!els[1] && !els[0]) return null; return els.map((p) => { if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10).join(','); }).join(' | '); })()";
const click = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  const topSet = await app.evalJs("(() => { const d = JSON.parse(localStorage.getItem('writer-studio-drawers')).find((x) => /^top-drawer-/.test(x.id)); const p = JSON.parse(localStorage.getItem('writer-studio-projects')).find((x) => x.drawerId === d.id); return p && p.id; })()");
  await app.evalJs(`(() => {
    ${q(PAGES)}.forEach(([id, text], i) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + i + '.000Z', source: 'page', origin: 'project', projectId: ${q(topSet)}, orderIndex: i }));
    window.wrizoFlushNow();
    return null;
  })()`);
}
async function open(app, id, reorg = true) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("window.wrizoTheme.set('machina'); null");
  await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0' : '/?arbor2=0'}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.forward-only-editor')", { label: `the page ${id}`, timeout: 15000 }).catch(() => {});
  await sleep(900);
}
async function stage(app, key) {
  await app.evalJs(`document.querySelector('.reorg-top .desk-mode-tab[data-mode-key="${key}"]')?.click(); null`);
  await app.waitFor(`document.querySelector('.reorg-top [data-mode-key="${key}"]')?.getAttribute('aria-selected') === 'true' && !!document.querySelector('.forward-only-editor')`, { timeout: 6000, label: key }).catch(() => {});
  await sleep(900);
}
async function docs(app) {
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // if (!(await app.evalJs(DOCS_OPEN))) await app.evalJs(click('[data-reorg-rail] [data-category="reorg-docs"]'));
  if (!(await app.evalJs(DOCS_OPEN))) await app.evalJs(click('[data-reorg-rail] [data-category="settings"]'));
  await app.waitFor(DOCS_OPEN, { label: 'DOCS open', timeout: 4000 }).catch(() => {});
  await sleep(600);
  return app.evalJs(SESSION);
}
async function session(app) {
  const s = await docs(app);
  if (s && s.fold && s.fold.expanded !== 'true') { await app.evalJs(click('[data-reorg-group="session"] [data-session-fold]')); await sleep(400); }
  return app.evalJs(SESSION);
}
async function footMenu(app) {
  const already = await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'");
  if (!already) await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null");
  await sleep(600);
  await app.evalJs(click('.wz-sliver .wz-sliver-instruments-btn'));
  await sleep(400);
  return app.evalJs(FOOT);
}
const press = async (app, sel) => { const r = await app.evalJs(click(sel)); await sleep(400); return r; };

await withHarness(async (app) => {
  await seed(app);

  // OFF: main's foot
  await open(app, 'ss-1', false);
  const s0 = await footMenu(app);
  ok('S0: switch off in Machina - the Front menu\'s foot is main\'s (the goal foot, the Progress switch, the Progress block in the "..." menu)',
    !!s0 && s0.goal && s0.progressSwitch && s0.more && Array.isArray(s0.blocks) && s0.blocks.includes('Progress Tracking'), s0);

  // the three stages, each set by the top rail's own tabs (stored per page by the app)
  await open(app, 'ss-1'); await stage(app, 'freewrite');
  await open(app, 'ss-2'); await stage(app, 'draft');
  await open(app, 'ss-3'); await stage(app, 'revise');

  await open(app, 'ss-1');
  const f1 = await footMenu(app);
  // SUPERSEDED (main, merged Nov 22: SPRINT has no menus (sprint-no-menus, train E: with the switch on in Machina, Free Write draws no Front menu, so the foot
  // read here is null) and Free Write = Typewriter (the "..." menu and its Typewriter block mount only on Free Write); Actions 45004440285). The original, verbatim:
  // ok('F1: switch on - the Front menu\'s foot carries no session (no goal foot, no Progress switch, no Progress block); the "..." menu still holds the Typewriter block',
  //   !!f1 && !f1.goal && !f1.progressSwitch && f1.more && Array.isArray(f1.blocks) && !f1.blocks.includes('Progress Tracking') && f1.blocks.includes('Typewriter Mode'), f1);
  // [successor] the session is in DOCS, not the foot: in BUILD (ss-2) the Front menu is drawn and its foot carries no goal foot, no Progress switch and no Progress
  // block; in SPRINT (ss-1, read above) there is no Front menu at all
  await app.key('Escape'); await sleep(300);
  await open(app, 'ss-2');
  const f1b = await footMenu(app);
  ok('F1 [successor]: switch on - the session is not in the Front menu: in BUILD its foot carries no goal foot, no Progress switch and no Progress block; in SPRINT there is no Front menu',
    f1 === null && !!f1b && !f1b.goal && !f1b.progressSwitch && !(Array.isArray(f1b.blocks) && f1b.blocks.includes('Progress Tracking')), { sprint: f1, build: f1b });
  await app.key('Escape'); await sleep(300);

  await open(app, 'ss-1');
  const pageShut = await app.evalJs(PAGE);
  const d1 = await docs(app);
  // SUPERSEDED (Fable, Dec 31, sitting down as a new writer: the fold is called Goal and Timer, is the first row of Settings, holds the same rows in every mode, the goal first). As it stood, verbatim:
  //> ok('D1: DOCS\' last group is the Session, closed when DOCS opens (its head says so, no rows drawn)',
  //> !!d1 && d1.groups[d1.groups.length - 1] === 'session' && !!d1.fold && d1.fold.expanded === 'false' && d1.fold.word === 'Session' && d1.rows.length === 0, d1);
  ok('D1 [successor]: Settings\' first group is Goal and Timer, closed when Settings opens (its head says so, no rows drawn)',
    !!d1 && d1.groups[0] === 'session' && !!d1.fold && d1.fold.expanded === 'false' && d1.fold.word === 'Goal and Timer' && d1.rows.length === 0, d1);
  const d2 = await session(app);
  const pageOpen = await app.evalJs(PAGE);
  // SUPERSEDED (the plain Progress Tracker's switch (Nick, Nov 20, 3:57 pm; Fable 5:25 pm) is the session's last row wherever it shows progress). The original, verbatim:
  // ok('D2: SPRINT - the goal, what it counts, the timer, progress, in that order', !!d2 && q(d2.rows) === q(['goal', 'counts', 'timer', 'progress']), d2);
  // SUPERSEDED (the Arbor spec section 7, shared across themes; Fable, Nov 22, 1:40 am: "Use theme progress tracker · the goal · the timer · progress"): the
  // tracker switch comes FIRST. The plain-tracker successor, verbatim:
  // ok('D2 [successor]: SPRINT - the goal, what it counts, the timer, progress, the tracker switch, in that order', !!d2 && q(d2.rows) === q(['goal', 'counts', 'timer', 'progress', 'tracker']), d2);
  // SUPERSEDED (#149, FIX, Nov 28: SPRINT draws no menus, and the Escape after F1 leaves SPRINT, so ss-1 is read in BUILD; 'what it counts' moved into BUILD's rows). The originals, verbatim:
  //  ok('D2 [successor 2]: SPRINT - the tracker switch, the goal, what it counts, the timer, progress, in that order', !!d2 && q(d2.rows) === q(['tracker', 'goal', 'counts', 'timer', 'progress']), d2);
  //  ok('R1: the page\'s rect is the same with DOCS closed and with the Session open (1366)', !!pageShut && pageShut === pageOpen, { pageShut, pageOpen });
  // SUPERSEDED (Fable, Dec 31, sitting down as a new writer: the fold is called Goal and Timer, is the first row of Settings, holds the same rows in every mode, the goal first). As it stood, verbatim:
  //> ok('D2 [successor 3]: BUILD (SPRINT has no menus) - the tracker switch, the goal, what it counts, the timer, progress, in that order', !!d2 && q(d2.rows) === q(['tracker', 'goal', 'counts', 'timer', 'progress']), d2);
  ok('D2 [successor 4]: BUILD (SPRINT has no menus) - the goal, what it counts, the timer, the tracker switch, progress, in that order', !!d2 && q(d2.rows) === q(['goal', 'counts', 'timer', 'tracker', 'progress']), d2);
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as they stood, verbatim; live successor below:
  // await app.evalJs(click('[data-reorg-rail] [data-category="reorg-docs"]'));
  // await sleep(900);
  await app.evalJs(click('[data-reorg-rail] [data-category="settings"]'));
  await sleep(900);
  const pageAfter = await app.evalJs(PAGE);
  ok('R1 [successor]: closing DOCS puts the page back where it was (in BUILD an open menu may narrow the page from its side)', !!pageShut && pageShut === pageAfter, { pageShut, pageOpen, pageAfter });
  await session(app);

  // WRITES, on ss-1 (every row there)
  const writing0 = await app.evalJs(WRITING);
  const goal0 = await app.evalJs(GOAL);
  await app.evalJs(`(() => { const i = document.querySelector('[data-session-row="goal"] input'); if (!i) return false; i.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '300'); i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return true; })()`);
  await sleep(500);
  const goal1 = await app.evalJs(GOAL);
  ok('D5: the goal\'s number (300, Enter) is the stored goal, its unit kept; nothing else she wrote changes',
    !!goal1 && goal1.n === 300 && goal1.unit === ((goal0 && goal0.unit) || 'lines') && (await app.evalJs(WRITING)) === writing0, { goal0, goal1 });
  await press(app, '[data-session-row="counts"] [data-pick="words"]');
  const goal2 = await app.evalJs(GOAL);
  ok('D6: what it counts (Words) is the stored goal\'s unit', !!goal2 && goal2.unit === 'words' && goal2.n === 300, goal2);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  await press(app, '[data-session-row="timer"] [data-toggle="on"]');
  await appSwitch(app, '[data-session-row="timer"] [role="switch"]', true); await sleep(400);
  const t1 = await app.evalJs(SETTINGS);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  await press(app, '[data-session-row="timer"] [data-toggle="off"]');
  await appSwitch(app, '[data-session-row="timer"] [role="switch"]', false); await sleep(400);
  const t2 = await app.evalJs(SETTINGS);
  ok('D7: the timer On, then Off, is the stored timer setting', !!t1 && t1.timer === true && !!t2 && t2.timer === false, { t1, t2 });
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  await press(app, '[data-session-row="progress"] [data-toggle="off"]');
  await appSwitch(app, '[data-session-row="progress"] [role="switch"]', false); await sleep(400);
  const p1 = await app.evalJs(SETTINGS);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  await press(app, '[data-session-row="progress"] [data-toggle="on"]');
  await appSwitch(app, '[data-session-row="progress"] [role="switch"]', true); await sleep(400);
  const p2 = await app.evalJs(SETTINGS);
  ok('D8: progress Off, then On, is the stored Progress tracking setting', !!p1 && p1.instrumentsOn === false && !!p2 && p2.instrumentsOn === true && (await app.evalJs(WRITING)) === writing0, { p1, p2 });

  // closing and opening DOCS again
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as they stood, verbatim; live successor below:
  // await app.evalJs(click('[data-reorg-rail] [data-category="reorg-docs"]'));
  // await sleep(700);
  await app.evalJs(click('[data-reorg-rail] [data-category="settings"]'));
  await sleep(700);
  const closed = !(await app.evalJs(DOCS_OPEN));
  const d9 = await docs(app);
  ok('D9: closing DOCS and opening it again - the Session is closed again (nothing kept)', closed && !!d9 && !!d9.fold && d9.fold.expanded === 'false' && d9.rows.length === 0, { closed, d9 });

  await open(app, 'ss-2');
  const d3 = await session(app);
  // SUPERSEDED (the plain Progress Tracker's switch (Nick, Nov 20, 3:57 pm; Fable 5:25 pm) is the session's last row wherever it shows progress). The original, verbatim:
  // ok('D3: BUILD - the goal, the timer, progress', !!d3 && q(d3.rows) === q(['goal', 'timer', 'progress']), d3);
  // SUPERSEDED (the Arbor spec section 7, shared across themes; Fable, Nov 22, 1:40 am: "Use theme progress tracker · the goal · the timer · progress"): the
  // tracker switch comes FIRST. The plain-tracker successor, verbatim:
  // ok('D3 [successor]: BUILD - the goal, the timer, progress, the tracker switch', !!d3 && q(d3.rows) === q(['goal', 'timer', 'progress', 'tracker']), d3);
  // SUPERSEDED (#149: BUILD gains 'what it counts', which stood only in SPRINT). The original, verbatim:
  //  ok('D3 [successor 2]: BUILD - the tracker switch, the goal, the timer, progress', !!d3 && q(d3.rows) === q(['tracker', 'goal', 'timer', 'progress']), d3);
  // SUPERSEDED (Fable, Dec 31, sitting down as a new writer: the fold is called Goal and Timer, is the first row of Settings, holds the same rows in every mode, the goal first). As it stood, verbatim:
  //> ok('D3 [successor 3]: BUILD - the tracker switch, the goal, what it counts, the timer, progress', !!d3 && q(d3.rows) === q(['tracker', 'goal', 'counts', 'timer', 'progress']), d3);
  ok('D3 [successor 4]: BUILD - the goal, what it counts, the timer, the tracker switch, progress', !!d3 && q(d3.rows) === q(['goal', 'counts', 'timer', 'tracker', 'progress']), d3);
  await open(app, 'ss-3');
  const d4 = await session(app);
  // SUPERSEDED (the plain Progress Tracker's switch (Nick, Nov 20, 3:57 pm; Fable 5:25 pm) is the session's last row wherever it shows progress). The original, verbatim:
  // ok('D4: EDIT - progress only', !!d4 && q(d4.rows) === q(['progress']), d4);
  // SUPERSEDED (the Arbor spec section 7, shared across themes; Fable, Nov 22, 1:40 am: "Use theme progress tracker · the goal · the timer · progress"): the
  // tracker switch comes FIRST. The plain-tracker successor, verbatim:
  // ok('D4 [successor]: EDIT - progress and the tracker switch', !!d4 && q(d4.rows) === q(['progress', 'tracker']), d4);
  // SUPERSEDED (Fable, Dec 31, sitting down as a new writer: the fold is called Goal and Timer, is the first row of Settings, holds the same rows in every mode, the goal first). As it stood, verbatim:
  //> ok('D4 [successor 2]: EDIT - the tracker switch, progress', !!d4 && q(d4.rows) === q(['tracker', 'progress']), d4);
  ok('D4 [successor 3]: EDIT - the same rows: a goal is for the next sitting, not for this mode', !!d4 && q(d4.rows) === q(['goal', 'counts', 'timer', 'tracker', 'progress']), d4);

  const chrome = fs.readFileSync(path.join(SRC, 'store', 'lexicon', 'canonical', 'chrome.ts'), 'utf8');
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // const panel = fs.readFileSync(path.join(SRC, 'reorg', 'panels', 'DocsPanel.tsx'), 'utf8');
  const panel = fs.readFileSync(path.join(SRC, 'reorg', 'panels', 'DocsPanel.tsx'), 'utf8');
  const settingsMore = fs.readFileSync(path.join(SRC, 'reorg', 'panels', 'SettingsMore.tsx'), 'utf8');   // the Session's host since the move (Dec 2)
  // SUPERSEDED (Fable, Dec 31, sitting down as a new writer: the fold is called Goal and Timer, is the first row of Settings, holds the same rows in every mode, the goal first). As it stood, verbatim:
  //> const keys = [['reorgSession', 'Session'], ['reorgSessionGoal', 'Goal'], ['reorgSessionCounts', 'Counts'], ['reorgSessionTimer', 'Timer'], ['reorgSessionProgress', 'Progress'],
  const keys = [['reorgSession', 'Goal and Timer'], ['reorgSessionGoal', 'Goal'], ['reorgSessionCounts', 'Counts'], ['reorgSessionTimer', 'Timer'], ['reorgSessionProgress', 'Progress'],
    ['reorgSessionLines', 'Lines'], ['reorgSessionWords', 'Words']];
  const declared = keys.map(([k, v]) => [k, new RegExp(`\\b${k}: '([^']*)'`).exec(chrome)?.[1] ?? null, v]);
  const used = keys.map(([k]) => panel.includes(`'${k}'`));
  const literal = /['">](Session|Goal|Counts|Timer|Progress|Lines)['"<]/.test(panel);
  // SUPERSEDED (the Arbor spec section 7: the Session is shared across themes, so it moves out of Machina's DocsPanel into reorg/session/SessionGroup.tsx). The original, verbatim:
  // ok('W1: every word the Session draws is a lexicon key, and DocsPanel.tsx writes none of them itself',
  //   declared.every(([, got, want]) => got === want) && used.every(Boolean) && !literal, { declared, used, literal });
  // [successor] the same words, used in the shared module; neither the module nor DocsPanel writes one itself
  const groupSrc = fs.existsSync(path.join(SRC, 'reorg', 'session', 'SessionGroup.tsx')) ? fs.readFileSync(path.join(SRC, 'reorg', 'session', 'SessionGroup.tsx'), 'utf8') : '';
  const usedG = keys.map(([k]) => groupSrc.includes(`'${k}'`));
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // const literalG = /['">](Session|Goal|Counts|Timer|Progress|Lines)['"<]/.test(groupSrc + panel);
  const literalG = /['">](Session|Goal|Counts|Timer|Progress|Lines)['"<]/.test(groupSrc + panel + settingsMore);   // the host's own source is read as well
  ok('W1 [successor]: every word the Session draws is a lexicon key used in reorg/session/SessionGroup.tsx; neither it nor DocsPanel.tsx writes one itself',
    !!groupSrc && declared.every(([, got, want]) => got === want) && usedG.every(Boolean) && !literalG, { declared, usedG, literalG, found: !!groupSrc });
  // X1 the Session is ONE shared module (Arbor's PAGES mounts the same one; ARBOR dresses it): DocsPanel renders it and keeps no session of its own
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as they stood, verbatim; live successor below:
  // ok('X1: the Session is the shared reorg/session/SessionGroup.tsx (it exports SessionGroup and the stage table); DocsPanel renders it and has no Session of its own',
  // /export function SessionGroup\(/.test(groupSrc) && /export const SESSION_ROWS/.test(groupSrc) && /import \{[^}]*\bSessionGroup\b[^}]*\} from '\.\.\/session\/SessionGroup';/.test(panel)
  // && /<SessionGroup /.test(panel) && !/function Session\(/.test(panel) && !/const SESSION_ROWS/.test(panel), { found: !!groupSrc });
  ok('X1 [successor]: the Session is the shared reorg/session/SessionGroup.tsx (it exports SessionGroup and the stage table); SETTINGS renders it (SettingsMore.tsx) and DocsPanel has none',
    /export function SessionGroup\(/.test(groupSrc) && /export const SESSION_ROWS/.test(groupSrc) && /import \{[^}]*\bSessionGroup\b[^}]*\} from '\.\.\/session\/SessionGroup';/.test(settingsMore)
      && /<SessionGroup /.test(settingsMore) && !/<SessionGroup /.test(panel) && !/function Session\(/.test(panel) && !/const SESSION_ROWS/.test(panel), { found: !!groupSrc });
  // X2 it writes only her existing settings: the goal (setWritingGoal) and the writing settings (setWritingSettings); no storage of its own, no new key
  ok('X2: the shared Session writes only her existing settings (setWritingGoal, setWritingSettings) and touches no storage of its own',
    !!groupSrc && /setWritingGoal\(/.test(groupSrc) && /setWritingSettings\(/.test(groupSrc) && !/localStorage|sessionStorage|indexedDB|setPref\(|saveProject\(/.test(groupSrc), {});
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 15;   // 13 + X1, X2 (the shared Session, Nov 22)
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nREORG-DOCS-SESSION VERIFY: PASS (${checks.length} checks)` : `\nREORG-DOCS-SESSION VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
