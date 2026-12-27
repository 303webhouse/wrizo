// A BOARD'S FRONT MENU CARRIES NO PROGRESS TRACKING (Fable, Dec 4, 7:42 pm; Nick, on a Board in Machina). No Unit, Goal, Progress, Timer or "Use Theme Progress Tracker", no switch for it and no
// door to it, in any theme, on either tab. A Page keeps it. Nothing saved changes. Read with a real pointer.
//   N   every theme at 1366 and 2560, each tab of the Board's Front menu: the menu is open with its tools, and holds no progress foot, switch, menu or word
//   K   a Page keeps it: SETTINGS' Session shows the theme tracker, the goal, what it counts, the timer and progress; its Front menu draws no "..." where it would open nothing (Dec 13; it kept them before)
//   W   nothing saved changed: the writing settings and the Board's record are what they were
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/board-front-no-progress-dec4.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '\n     ' + JSON.stringify(detail).slice(0, 900)}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CENTRE = (sel) => `(() => { const el = document.querySelector('${sel}'); if (!el) return null; el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const at = document.elementFromPoint(x, y); return { x, y, hit: r.width > 0 && !!at && (at === el || el.contains(at)) }; })()`;
// the open Front menu: its tabs, how many tools are shown, and anything of Progress Tracking
const FRONT = `(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p) return null;
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const tabs = [...p.querySelectorAll('[role="tab"]')].filter(shown);
  return { open: p.getAttribute('data-open') === 'true', tabs: tabs.map((t) => t.id), on: tabs.filter((t) => t.getAttribute('aria-selected') === 'true').map((t) => t.id),
    tools: [...p.querySelectorAll('button:not([role="tab"])')].filter(shown).length,
    progress: [...p.querySelectorAll('.wz-sliver-goal, .wz-sliver-instruments, [data-mode-toggle], .wz-sliver-instruments-btn, [data-session-row]')].map((e) => e.className || e.getAttribute('data-session-row')),
    words: (p.innerText.match(/progress tracking|use theme progress|\\bgoal\\b|\\btimer\\b|\\bunit\\b/gi) || []) }; })()`;
const SAVED = `JSON.stringify([localStorage.getItem('wrizo-writing-settings'), (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((e) => e.id === 'np-b')])`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */ const c = await ev(CENTRE(sel)); if (!c || !c.hit) return false; await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); await app.mouseUp(c.x, c.y); await sleep(500); return true; };
  const openAt = async (theme, id, ready) => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1')" : "localStorage.removeItem('wrizo-nomad')"}; history.replaceState(null, '', '/#/page/${id}'); null`);
    await app.reload();
    const there = await soft(`!document.querySelector('.wz-splash') && !!document.querySelector('${ready}')`);
    await sleep(1200);
    return there && (await ev('document.documentElement.getAttribute("data-theme")')) === theme;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-mode-page-np-p','drafting'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'np-p', text: 'A page of words', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'np-b', text: 'Chapters', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }] });
    W.wrizoFlushNow(); })(); null`);

  // what opens the Front menu here: the handle where one is drawn, else Nomad's point of light (its points look again within two seconds)
  const opener = async () => { for (let i = 0; i < 24; i += 1) { const s = await ev("[...document.querySelectorAll('.wz-sliver-grip')].some((e) => e.getBoundingClientRect().width > 0) ? '.wz-sliver-grip' : document.querySelector('.nomad-door[data-side=left]') ? '.nomad-door[data-side=left]' : ''"); if (s) return s; await new Promise((r) => setTimeout(r, 250)); } return '.wz-sliver-grip'; };
  for (const [theme, name] of [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux'], ['nomad', 'Nomad']]) {
    for (const [w, h] of [[1366, 768], [2560, 1440]]) {
      const at = `[${name} ${w}]`;
      await app.emulateDpr(1, w, h);
      if (!(await openAt(theme, 'np-b', '.board-canvas'))) { ok(`N ${at}: the Board opens wearing its theme`, false); continue; }
      const before = await ev(SAVED);
      // PARKED, NOT DELETED (NOMAD, Dec 23: in Nomad a Board is the window and its menus open from a point of light; a side with no clear place keeps its handle). The former, verbatim:
      //>if (!(await ev("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
      // PARKED, NOT DELETED (NOMAD, Dec 25: the way into a side menu is the Edge now; a press on the open menu's own icon shuts it). It stood as
      //> if (!(await ev("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'"))) await press(await opener());
      //> await sleep(600);
      //> const first = await ev(FRONT);
      //> const seen = [];
      //> // Arbor's Board has no tab row: its open menu is then its one face; Machina's and Flux's have two
      //> if (first && !first.tabs.length) seen.push({ id: null, hit: true, ...first });
      //> for (const id of first?.tabs ?? []) {
      //> const hit = await press(`#${id}`);
      //> await sleep(300);
      //> seen.push({ id, hit, ...(await ev(FRONT)) });
      //> }
      //> const good = (s) => s.hit && s.open && (s.id === null || s.on.includes(s.id)) && s.tools > 0 && s.progress.length === 0 && s.words.length === 0;
      //> ok(`N ${at}: the Board's Front menu holds no Progress Tracking, on each of its tabs`, seen.length >= (theme === 'plateau' ? 1 : 2) && seen.every(good), { first, seen: seen.filter((s) => !good(s)) });
      // a Board's ways in are its squares: Draw at the left, Bring In and Feedback at the right (Nomad's old look keeps its own)
      const seen = [], squares = await ev("[...document.querySelectorAll('[data-board-edge]')].map((e) => e.getAttribute('data-board-edge'))");
      for (const q of ['draw', 'bring', 'feedback'].filter((x) => squares.includes(x))) { const hit = await press(`[data-board-edge="${q}"]`); await sleep(900); seen.push({ id: q, hit, ...(await ev(q === 'draw' ? FRONT : FRONT.replace('.wz-sliver-panel', '.wz-tutor-panel'))) }); await press(`[data-board-edge="${q}"]`); await sleep(500); }
      if (!squares.length) { await press(await opener()); await sleep(600); const first = await ev(FRONT); if (first && !first.tabs.length) seen.push({ id: null, hit: true, ...first }); for (const id of first?.tabs ?? []) { const hit = await press(`#${id}`); await sleep(300); seen.push({ id, hit, ...(await ev(FRONT)) }); } }
      const good = (s) => s.hit && s.open && s.tools > 0 && s.progress.length === 0 && s.words.length === 0;
      ok(`N [successor] ${at}: none of a Board's menus holds Progress Tracking`, seen.length >= (squares.length ? 3 : 1) && seen.every(good), { squares, seen: seen.filter((s) => !good(s)) });
      // back to the first tab, so the next theme finds the menu as a Board gives it
      //> if (seen[0]?.id) await press(`#${seen[0].id}`);
      ok(`W ${at}: nothing saved changed`, (await ev(SAVED)) === before);
    }
    await app.emulateDpr(1, 1366, 768);
    if (!(await openAt(theme, 'np-p', '.forward-only-editor, .sprint-nav'))) { ok(`K [${name}]: the Page opens wearing its theme`, false); continue; }
    // PARKED, NOT DELETED (NOMAD, Dec 23: in Nomad a Board is the window and its menus open from a point of light; a side with no clear place keeps its handle). The former, verbatim:
    //>if (!(await ev("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
    if (!(await ev("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'"))) await press(await opener());
    await sleep(600);
    const dots = await ev("!!document.querySelector('.wz-sliver-panel .wz-sliver-instruments-btn')");
    // Nomad folds its rail away on a Page: a press on the cairn opens it
    if (theme === 'nomad') await press('.nomad-here');
    // on a laptop the open menu lies over the rail (Nick, Nov 25): it is shut before the rail is pressed
    if (await ev("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'")) { await press('.wz-sliver-grip'); await sleep(600); }
    const door = await press('[data-reorg-rail] [data-category="settings"]');
    await sleep(600);
    if (await ev("document.querySelector('[data-reorg-group=\"session\"] [data-session-fold]')?.getAttribute('aria-expanded') === 'false'")) await press('[data-reorg-group="session"] [data-session-fold]');
    await sleep(400);
    const rows = await ev("[...document.querySelectorAll('[data-reorg-group=\"session\"] [data-session-row]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.getAttribute('data-session-row'))");
    // SUPERSEDED (POLISH, Dec 13: the foot's three dots are drawn only where they open something; on a Draft Page in the reorg the Session is in SETTINGS, so they opened an empty box; front-foot-dots-dec13.mjs). As it stood, verbatim:
    //  ok(`K [${name}]: a Page keeps it: its Front menu keeps its "...", and SETTINGS' Session shows the tracker, goal, counts, timer and progress`, dots && door && ['tracker', 'goal', 'counts', 'timer', 'progress'].every((r) => rows.includes(r)), { dots, door, rows });
    ok(`K [successor] [${name}]: a Page keeps it: SETTINGS' Session shows the tracker, goal, counts, timer and progress, and its Front menu draws no dots that would open nothing`, !dots && door && ['tracker', 'goal', 'counts', 'timer', 'progress'].every((r) => rows.includes(r)), { dots, door, rows });
  }
});

const EXPECTED = 20;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nBOARD-FRONT-NO-PROGRESS-DEC4 VERIFY: PASS (${checks.length} checks)` : `\nBOARD-FRONT-NO-PROGRESS-DEC4 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
