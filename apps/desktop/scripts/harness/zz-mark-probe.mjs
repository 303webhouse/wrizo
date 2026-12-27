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
    const nth = (scope, i, rest) => `${scope} li:has(> .reorg-preset-note):nth-of-type(${i + 1}) > ${rest}`;

    await boot('machina', null);
    await openNew();
    await press('[data-new-more="work"]', 700);
    await away();
    const sel = nth('[data-new-list="work"]', 0, 'button');
    console.log('PROBE sel', sel);
    console.log('PROBE match', await ev(`!!document.querySelector(${J(sel)})`), await ev(`document.querySelectorAll('[data-new-list="work"] li').length`), await ev(`document.querySelectorAll('[data-new-list="work"] li:has(> .reorg-preset-note)').length`));
    const c = await centre(sel);
    console.log('PROBE centre', J(c));
    const li = await ev(`(() => { const b = document.querySelector('[data-new-list="work"] li > button'); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    await app.mouseMove(li.x, li.y);
    await sleep(500);
    console.log('PROBE over', J(await ev(`(() => { const hit = document.elementFromPoint(${li.x}, ${li.y}); const li0 = document.querySelector('[data-new-list="work"] li'); return { hit: hit && (hit.tagName + '.' + hit.className), hover: li0.matches(':hover'), o: getComputedStyle(li0.querySelector(':scope > .reorg-preset-note')).opacity, fw: li0.matches(':focus-within'), html: li0.innerHTML.slice(0, 260), media: [matchMedia('(hover: hover)').matches, matchMedia('(hover: none)').matches, matchMedia('(pointer: coarse)').matches] }; })()`)));
  });
} catch (e) { console.log('PROBE err', String(e).slice(0, 300)); }
console.log('PROBE-ZZ VERIFY: FAIL (probe, on purpose so its lines are kept)'); process.exitCode = 1;
