// THE PAGES POP-OUT MOVE (POLISH; Nick, Nov 30, yes: "+ New Board" goes to Boards; Page defaults and Session go to Settings; Fable's Dec 2 12:56 pm entry;
// claude/nov30-review-plan.md section 4, the Wrizors' frames "Rail - Pages / Boards / Settings"). Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768.
//
//   V1  the Pages pop-out no longer carries "+ New Board", Page defaults or the Session; it still carries the door cards and Recent
//   V2  the Boards pop-out has its own new-board door, and pressing it opens a new Board (an unborn board address)
//   V3  Settings carries Page defaults and the Session, both closed when it opens; the Progress bars row and the Session rows are drawn once each is opened
//   V4  the Progress bars row writes today's saved setting, both ways
//   V5  on a Board, Settings carries Page defaults but no Session (a Board has no session)
//   V7  the line that tells her where to turn Machina's Run back on names Settings, where the Session is now
//   V6  the three pop-outs leave the page in the same place, yielding from the rail's side alone (PAGE IS PRIMARY, with its rail-side exception)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/menus-move-dec2.mjs
import fs from 'node:fs';
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): Pages and Boards open the one list (no door cards, no Recent; this Project's Pages stand first); a New Board is made through + New; the list
// is wider than the other pop-outs, so Settings leaves the page its own way. Each old line is kept verbatim (//>) with its successor.
// the app's switch (Dec 5): pressed with a real pointer, and only if it does not already read as wanted; false when no pointer can reach it
async function appSwitch(app, sel, on) {
  const p = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled || (b.getAttribute('aria-checked') === 'true') === ${on}) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
}

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const PAGE = "(() => { const e = document.querySelector('.mode-page'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const SETTING = "(() => { try { return JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}').instrumentsOn ?? null; } catch { return 'unreadable'; } })()";

async function open(app, theme, route, door) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/${route}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  if (door) { await click(app, `[data-reorg-rail] [data-category="${door}"]`); await sleep(900); }
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'mv-a', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'mv-board', text: 'A board', pageType: 'board', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1, boxes: [{ id: 'mv-c', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.14, z: 1, text: 'Card' }] });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    // V6 starts from the page with every pop-out shut
    await open(app, theme, 'mv-a', null);
    const page0 = await app.evalJs(PAGE);

    // V1: the Pages pop-out
    await click(app, '[data-reorg-rail] [data-category="reorg-docs"]'); await sleep(900);
    const pages = await app.evalJs(`({ board: !!document.querySelector('[data-new-kind="board"]'), defaults: !!document.querySelector('[data-reorg-group="defaults"]'), session: !!document.querySelector('[data-reorg-group="session"]'),
      doors: !!document.querySelector('[data-new-doors] [data-door]'), recent: !!document.querySelector('[data-reorg-group="recent"]'), page: ${PAGE} })`);
    //> ok(`V1 [${name}]: the Pages pop-out holds no New Board, Page defaults or Session, and still holds the doors and Recent`,
    //> !pages.board && !pages.defaults && !pages.session && pages.doors && pages.recent, pages);
    const list = await app.evalJs("({ list: !!document.querySelector('[data-onelist]'), rows: document.querySelectorAll('[data-onelist] [data-this-project] > li, [data-onelist] [data-fold]').length })");
    ok(`V1 [successor] [${name}]: the Pages list holds no New Board, Page defaults, Session or door card, and holds her Pages`, !pages.board && !pages.defaults && !pages.session && !pages.doors && list.list && list.rows > 0, { pages, list });
    const pagePages = pages.page;

    // V2: the Boards pop-out's own door
    await click(app, '[data-reorg-rail] [data-category="plan"]'); await sleep(900);
    const door = await app.evalJs("(() => { const b = document.querySelector('.wz-cascade-panel .wz-cascade-action-door'); return b ? (b.textContent || '').trim() : null; })()");
    const pageBoards = await app.evalJs(PAGE);
    // PARKED (PRESETS-B, Dec 17: Plans is on in Machina for everyone, so in Machina a New Board door asks its name and kind first and the Board is born at "Make Board"). The former lines, verbatim:
    //>await click(app, '.wz-cascade-panel .wz-cascade-action-door'); await sleep(900);
    //>const hash = await app.evalJs('location.hash');
    //>ok(`V2 [${name}]: the Boards pop-out has its own new-board door, and it opens a new Board`, !!door && /page\/new\?.*kind=board/.test(hash), { door, hash });
    await click(app, '.wz-cascade-panel .wz-cascade-action-door'); await sleep(900);
    const asked = await app.evalJs("!!document.querySelector('[data-new-board]')");
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>if (theme === 'machina' || theme === 'plateau') { await click(app, '[data-new-board-make]'); await sleep(1500); }
    if (theme === 'machina' || theme === 'plateau' || theme === 'flux') { await click(app, '[data-new-board-make]'); await sleep(1500); }
    const hash = await app.evalJs('location.hash');
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>const made = theme === 'machina' || theme === 'plateau' ? await app.evalJs(`(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const m = /^#\\/page\\/([^/?#]+)$/.exec(location.hash); const e = m && JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === m[1]); return e ? (e.pageType ?? null) : null; })()`) : null;
    const made = theme === 'machina' || theme === 'plateau' || theme === 'flux' ? await app.evalJs(`(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const m = /^#\\/page\\/([^/?#]+)$/.exec(location.hash); const e = m && JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === m[1]); return e ? (e.pageType ?? null) : null; })()`) : null;
    // PARKED (PRESETS-B, Dec 17, Arbor's dress: in Arbor too the New Board door asks first and "Make Board" makes the Board). The former line, verbatim:
    //>ok(`V2 [${name}] [successor]: the Boards pop-out has its own new-board door, and it opens a new Board (in Machina: it asks first, and "Make Board" opens it)`, !!door && (theme === 'machina' ? asked && made === 'board' : !asked && /page\/new\?.*kind=board/.test(hash)), { door, hash, asked, made });
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>ok(`V2 [${name}] [successor]: the Boards pop-out has its own new-board door, and it opens a new Board (in Machina: it asks first, and "Make Board" opens it)`, !!door && (theme === 'machina' || theme === 'plateau' ? asked && made === 'board' : !asked && /page\/new\?.*kind=board/.test(hash)), { door, hash, asked, made });
    //> ok(`V2 [${name}] [flux successor]: the Boards pop-out has its own new-board door, and it opens a new Board (in Machina: it asks first, and "Make Board" opens it)`, !!door && (theme === 'machina' || theme === 'plateau' || theme === 'flux' ? asked && made === 'board' : !asked && /page\/new\?.*kind=board/.test(hash)), { door, hash, asked, made });
    await open(app, theme, 'mv-a', null); await click(app, '[data-reorg-rail] [data-category="plan"]'); await sleep(900);
    await click(app, '[data-onelist] [data-new="window"]'); await sleep(700); await click(app, '[data-new-window] [data-new-tile="board"]'); await sleep(1500);
    const born = await app.evalJs(`(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const m = /^#\\/page\\/([^/?#]+)/.exec(location.hash); const e = m && JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === m[1]); return { hash: location.hash, type: e ? (e.pageType ?? null) : null, asked: !!document.querySelector('[data-new-board]') }; })()`);
    ok(`V2 [successor] [${name}]: from the Boards list + New makes a Board (the window's Board tile)`, born.type === 'board' || /kind=board/.test(born.hash) || born.asked, born);

    // V3 and V4: Settings
    await open(app, theme, 'mv-a', 'settings');
    const pageSettings = await app.evalJs(PAGE);
    const closed = await app.evalJs(`({ d: document.querySelector('[data-defaults-fold]')?.getAttribute('aria-expanded'), s: document.querySelector('[data-session-fold]')?.getAttribute('aria-expanded'),
      progress: !!document.querySelector('[data-reorg-default="progress"]'), rows: document.querySelectorAll('[data-session-row]').length })`);
    await click(app, '[data-defaults-fold]'); await sleep(300);
    await click(app, '[data-session-fold]'); await sleep(300);
    const opened = await app.evalJs(`({ progress: !!document.querySelector('[data-reorg-default="progress"]'), rows: [...document.querySelectorAll('[data-session-row]')].map((r) => r.getAttribute('data-session-row')) })`);
    ok(`V3 [${name}]: Settings carries Page defaults and the Session, both closed at first, their rows drawn once opened`,
      closed.d === 'false' && closed.s === 'false' && !closed.progress && closed.rows === 0 && opened.progress && opened.rows.length >= 1, { closed, opened });

    const s0 = await app.evalJs(SETTING);
    const want = s0 === false ? 'on' : 'off';
    // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//    await click(app, `[data-reorg-default="progress"] [data-toggle="${want}"]`); await sleep(500);
    await appSwitch(app, '[data-reorg-default="progress"] [role="switch"]', want === 'on'); await sleep(500);
    const s1 = await app.evalJs(SETTING);
    // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//    await click(app, `[data-reorg-default="progress"] [data-toggle="${want === 'on' ? 'off' : 'on'}"]`); await sleep(500);
    await appSwitch(app, '[data-reorg-default="progress"] [role="switch"]', want !== 'on'); await sleep(500);
    const s2 = await app.evalJs(SETTING);
    ok(`V4 [${name}]: the Progress bars row writes today's saved setting, both ways`, s1 === (want === 'on') && s2 === !(want === 'on'), { s0, s1, s2 });

    // with a pop-out open the page yields from the rail's side alone (the ruled exception: no pop-out covers it): the same top, the same right edge, and the same place for all three pop-outs
    const yields = (r) => !!r && !!page0 && r[1] === page0[1] && Math.abs(r[0] + r[2] - (page0[0] + page0[2])) <= 2 && r[2] <= page0[2];
    //> ok(`V6 [${name}]: Pages, Boards and Settings leave the page in the same place, yielding from the rail's side alone`, yields(pagePages) && yields(pageBoards) && yields(pageSettings)
    //> && JSON.stringify(pagePages) === JSON.stringify(pageBoards) && JSON.stringify(pageBoards) === JSON.stringify(pageSettings), { page0, pagePages, pageBoards, pageSettings });
    ok(`V6 [successor] [${name}]: Pages and Boards (the one list) leave the page in the same place, and Settings yields from the rail's side alone too`, yields(pagePages) && yields(pageBoards) && yields(pageSettings)
      && JSON.stringify(pagePages) === JSON.stringify(pageBoards), { page0, pagePages, pageBoards, pageSettings });

    // V5: on a Board
    await open(app, theme, 'mv-board', 'settings');
    const board = await app.evalJs(`({ defaults: !!document.querySelector('[data-defaults-fold]'), session: !!document.querySelector('[data-session-fold]') })`);
    ok(`V5 [${name}]: on a Board, Settings carries Page defaults but no Session`, board.defaults && !board.session, board);
  }
});

// V7: the words that point her to the Session
const words = fs.readFileSync(new URL('../../src/store/lexicon/overrides/oneWords.ts', import.meta.url), 'utf8');
const where = /modeNoticeWhere: \{[^}]*\bm: '([^']*)'/.exec(words)?.[1] ?? null;
ok("V7: the line that says where to turn Machina's Run back on names Settings, then Session", !!where && where.startsWith('Settings › Session › '), { where });

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMENUS-MOVE-DEC2 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMENUS-MOVE-DEC2 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
