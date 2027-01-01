// THE "?" AT A PRESET COMES WHEN IT IS WANTED, LIVE (PRESETS-B; Fable, Dec 27, 1:53 am, the sheet of taste 5B: "with the keys and the pointer as you say; where there is no pointer (a tablet) the '?' stays ... the same rule
// in all four looks"; agreed with NOMAD, who asks that its place be held so no name moves). Machina 1366 x 768, Nomad by night and by day, then a tablet.
//   Q1  at rest no row of New's lists shows its "?"; the row she points at does, and only that one; no name moves
//   Q2  the row she reaches with the keys shows it too
//   Q3  pressed, its words open and it stands while they are open
//   Q4  Every Preset's rows the same
//   Q5  on a tablet, where nothing hovers, every "?" stands
// Run:  node apps/desktop/scripts/harness/preset-mark-dec27.mjs   (on the runner; a box turn on this machine)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const ROOMS = [['machina', null], ['nomad', 'dark'], ['nomad', 'light']];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout }); return true; } catch { return false; } };
    const centre = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, wait = 800) => {
      const at = await centre(sel);
      if (!at) { console.log(`  no press on ${sel}`); return false; }
      await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
      return true;
    };
    const away = async () => { await app.mouseMove(4, 760); await sleep(350); };
    const boot = async (theme, room) => {
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      const prefs = room ? `localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: '${room}', fade: 'on' })); localStorage.setItem('wrizo-nomad','1');` : '';
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${prefs} null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev("window.wrizoCreateJournalPage({ id: 'pm-a', text: 'Her own words.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
      await ev("history.replaceState(null, '', '/?reorg=1&nomad=1#/page/pm-a'); null");
      await app.reload();
      await soft("!!document.querySelector('[data-reorg-rail]')", 20000);
      await soft("!document.querySelector('.wz-splash')", 15000);
      if (room) { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); }
      await sleep(900);
    };
    const openNew = async () => {
      if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
      await press('[data-onelist] [data-new="window"]', 900);
    };
    // for each row of a list: the "?" as the eye has it, and where the name's button stands
    const rows = (scope) => ev(`[...document.querySelectorAll(${J(scope)} + ' li')].filter((li) => li.querySelector(':scope > .reorg-preset-note')).slice(0, 5).map((li) => { const n = li.querySelector(':scope > .reorg-preset-note'), b = li.querySelector(':scope > button').getBoundingClientRect(); return { o: getComputedStyle(n).opacity, at: [Math.round(b.left), Math.round(b.top), Math.round(b.width)].join() }; })`);
    // not every row has a "?": those that do are numbered, so a row is named by its number among them
    const tagRows = (scope) => ev(`[...document.querySelectorAll(${J(scope)} + ' li')].filter((li) => li.querySelector(':scope > .reorg-preset-note')).forEach((li, i) => li.setAttribute('data-pm', String(i))); null`);
    const nth = (scope, i, rest) => `${scope} li[data-pm="${i}"] > ${rest}`;

    for (const [theme, room] of ROOMS) {
      const tag = room ? `[${theme} ${room === 'dark' ? 'night' : 'day'}]` : `[${theme}]`;
      await boot(theme, room);
      await openNew();
      await press('[data-new-more="work"]', 700);
      await away();
      await tagRows('[data-new-list="work"]');
      const rest = await rows('[data-new-list="work"]');
      const first = await centre(nth('[data-new-list="work"]', 0, 'button'));
      if (first) await app.mouseMove(first.x, first.y);
      await sleep(400);
      const over = await rows('[data-new-list="work"]');
      ok(`${tag} Q1 at rest no row shows its "?"; the pointed row does, and only that one; no name moves`,
        rest.length >= 3 && rest.every((r) => r.o === '0') && over[0]?.o === '1' && over.slice(1).every((r) => r.o === '0') && J(rest.map((r) => r.at)) === J(over.map((r) => r.at)), { rest, over });
      await away();
      await ev(`document.querySelector(${J(nth('[data-new-list="work"]', 1, 'button'))})?.focus(); null`);
      await sleep(400);
      const keys = await rows('[data-new-list="work"]');
      ok(`${tag} Q2 the row she reaches with the keys shows it`, keys[1]?.o === '1' && keys[2]?.o === '0', { keys });
      await ev('document.activeElement?.blur(); null');
      const row2 = await centre(nth('[data-new-list="work"]', 2, 'button'));
      if (row2) await app.mouseMove(row2.x, row2.y);
      await sleep(300);
      await press(nth('[data-new-list="work"]', 2, '.reorg-preset-note button'), 600);
      await away();   // her pointer goes elsewhere: the words are still open, so the "?" still stands
      const pop = await ev("({ open: !!document.querySelector('.wz-new .wz-drawer-note-pop'), said: document.querySelectorAll('[data-new-list=\"work\"] [aria-expanded=\"true\"]').length })");
      const open = await rows('[data-new-list="work"]');
      ok(`${tag} Q3 pressed, its words open and it stands while they are open`, pop.open === true && pop.said === 1 && open[2]?.o === '1', { pop, open });
      await ev('document.activeElement?.blur(); null');
      await app.key('Escape'); await sleep(300);
      if (!(await ev("!!document.querySelector('[data-new-window]')"))) await openNew();
      await press('[data-new-every]', 900);
      await away();
      await ev('document.activeElement?.blur(); null'); await sleep(300);
      // SUCCESSOR (FIX, Jan 1: L137's Every Preset is tiles by what she needs; a tile carries no "?" of its own (a preset's note stands by Start)). The old line:
      //> await tagRows('[data-new-window] .wz-new-found');
            const every = await ev("({ tiles: document.querySelectorAll('[data-new-window] [data-new-found] .wz-pg-tile').length, marks: document.querySelectorAll('[data-new-window] [data-new-found] .reorg-preset-note').length })");
      //> const every = await rows('[data-new-window] .wz-new-found');
      
      //> const e0 = await centre(nth('[data-new-window] .wz-new-found', 0, 'button'));
      
      //> if (e0) await app.mouseMove(e0.x, e0.y);
      
      await sleep(400);
      // SUCCESSOR (FIX, Jan 1: L137's Every Preset is tiles by what she needs; a tile carries no "?" of its own (a preset's note stands by Start)). The old line:
      //> const everyOver = await rows('[data-new-window] .wz-new-found');
      
      //> ok(`${tag} Q4 Every Preset's rows the same`, every.length >= 3 && every.every((r) => r.o === '0') && everyOver[0]?.o === '1' && everyOver.slice(1).every((r) => r.o === '0'), { every, everyOver });
            ok(`${tag} Q4 Every Preset's tiles draw no "?" of their own`, every.tiles >= 3 && every.marks === 0, every);
    }

    // a tablet: nothing hovers
    await boot('machina', null);
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.reload();
    await soft("!!document.querySelector('[data-reorg-rail]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    const hovers = await ev("matchMedia('(hover: hover)').matches");
    await openNew();
    await press('[data-new-more="work"]', 700);
    const tablet = await rows('[data-new-list="work"]');
    ok('Q5 on a tablet, where nothing hovers, every "?" stands', hovers === false && tablet.length >= 3 && tablet.every((r) => r.o === '1'), { hovers, tablet });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`PRESET-MARK-DEC27 VERIFY: ${fails || count !== 13 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, 13 expected`);
process.exitCode = fails || count !== 13 ? 1 : 0;
