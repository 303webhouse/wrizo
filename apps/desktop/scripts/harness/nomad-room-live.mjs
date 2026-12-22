// nomad-room-live.mjs - IS NOMAD'S ROOM ACTUALLY PAINTED? (Dec 3: it was not. The app's .desk-frame-host painted an opaque panel colour over #nomad-room and #nomad-sky, so the horizon and the ember of S1
// and the sky of S3b were in the page and never seen; the warm glow in the frames was the app's own goal glow. Every source-reading check passed.) This reads the screen's own stack, on a real Page:
//   R1  nothing between her page and the room paints an opaque background: at four places beside and under her words, every element above <body> there is see-through;
//   R2  the room and the sky are there, with the horizon, the ember, and the calm behind her words;
//   R3  the app's orange goal glow is not drawn in Nomad;
//   R4, R5  in the day room the crystals have no animation while she writes, or under reduced motion.
//   R6-R8  (Dec 9) the land's depth: dune lines on the day's sand, the galaxy across the night sky; still, and taking no press.
// Run: node scripts/harness/nomad-room-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
process.env.WS_FLOURISH = '1';   // the sky is Nomad's flourish; the driver pins flourishes off unless a file asks

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nomad-room', text: 'the orchard held its light and the old trees stood '.repeat(12), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs("localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-nomad-room','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/nomad-room')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
// PARKED, NOT DELETED (NOMAD, Dec 18; Fable, Dec 17, 10:32 pm, item 3g: the page is a sheet, #1E0B0D by night and #FDFCF5 by day, and the calm patch is not mounted). The old lines, verbatim, then the successor.
//>    await app.waitFor("!!document.querySelector('#nomad-room') && !!document.querySelector('.nomad-calm')", { label: 'the room', timeout: 12000 }).catch(() => {});
  await app.waitFor("!!document.querySelector('#nomad-room') && !!document.querySelector('#nomad-sky svg.nomad-sky')", { label: 'the room', timeout: 12000 }).catch(() => {});
  await sleep(2600);
  const seen = await app.evalJs(`(() => {
    const clear = (c) => c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
    const stack = (x, y) => { const out = []; for (let el = document.elementFromPoint(x, y); el && el !== document.body && el !== document.documentElement; el = el.parentElement) { const s = getComputedStyle(el); if (!clear(s.backgroundColor)) out.push(String(el.className || el.tagName).slice(0, 60) + ' ' + s.backgroundColor); } return out; };
    const ed = document.querySelector('.forward-only-editor').getBoundingClientRect();
    const at = [[Math.round(ed.left - 150), 420], [Math.round(ed.right + 150), 420], [Math.round(ed.left - 150), 600], [Math.round(ed.left + ed.width / 2), 640]];
    const glow = document.querySelector('.wz-goal-glow');
    return { covered: at.map(([x, y]) => [x, y, stack(x, y)]).filter((r) => r[2].length), room: !!document.querySelector('#nomad-room .nomad-horizon') && !!document.querySelector('#nomad-room .nomad-ember'), sky: !!document.querySelector('#nomad-sky svg.nomad-sky'), calm: !!document.querySelector('#nomad-sky .nomad-calm'),
      glow: !!glow && getComputedStyle(glow).display !== 'none' };
  })()`);
// PARKED, NOT DELETED (NOMAD, Dec 18; Fable, Dec 17, 10:32 pm, item 3g: the page is a sheet, #1E0B0D by night and #FDFCF5 by day, and the calm patch is not mounted). The old lines, verbatim, then the successor.
//>    ok('R1 nothing between her page and the room paints an opaque background', seen.covered.length === 0, JSON.stringify(seen.covered));
//>    ok('R2 the room (horizon, ember), the sky and the calm are all there', seen.room && seen.sky && seen.calm, JSON.stringify({ room: seen.room, sky: seen.sky, calm: seen.calm }));
  // the successors read the sheet's own box: outside it, 60 px off its left and right edges, nothing paints over the room; under her words the sheet is the one opaque thing
  const sheetSeen = await app.evalJs(`(() => {
    const clear = (c) => c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
    const stack = (x, y) => { const out = []; for (let el = document.elementFromPoint(x, y); el && el !== document.body && el !== document.documentElement; el = el.parentElement) { const s = getComputedStyle(el); if (!clear(s.backgroundColor)) out.push(String(el.className || el.tagName).slice(0, 60) + ' ' + s.backgroundColor); } return out; };
    const p = document.querySelector('.mode-page').getBoundingClientRect(), ed = document.querySelector('.forward-only-editor').getBoundingClientRect();
    const out = [[Math.round(p.left - 60), 420], [Math.round(p.right + 60), 420], [Math.round(p.left - 60), 600]].filter(([x]) => x > 0 && x < innerWidth);
    return { outside: out.map(([x, y]) => [x, y, stack(x, y)]), under: stack(Math.round(ed.left + ed.width / 2), Math.round(Math.min(ed.bottom - 4, 640))), calm: document.querySelectorAll('.nomad-calm').length };
  })()`);
  ok('R1b outside the sheet nothing paints over the room, and under her words the sheet is the one opaque thing [item 3g successor]', sheetSeen.outside.length >= 2 && sheetSeen.outside.every((r) => r[2].length === 0) && sheetSeen.under.length === 1 && /mode-page/.test(sheetSeen.under[0]), JSON.stringify(sheetSeen));
  ok('R2b the room (horizon, ember) and the sky are there, and the calm patch is not [item 3g successor]', seen.room && seen.sky && sheetSeen.calm === 0, JSON.stringify({ room: seen.room, sky: seen.sky, calm: sheetSeen.calm }));
  ok('R3 the app\'s orange goal glow is not drawn in Nomad', !seen.glow, JSON.stringify({ glow: seen.glow }));
  // R4, R5: the day room's crystals. The sheet said they sleep while she writes, and a later rule of the same weight gave them their glint back (Dec 3); only the computed style shows which rule wins.
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await app.waitFor("document.documentElement.getAttribute('data-nomad-room') === 'light' && !!document.querySelector('.nomad-door')", { label: 'the day room', timeout: 8000 }).catch(() => {});
  const glints = () => app.evalJs("[...document.querySelectorAll('.nomad-door')].map((d) => getComputedStyle(d, '::before').animationName)");
  await app.evalJs("document.documentElement.removeAttribute('data-wz-writing')");
  const rest = await glints();
  await app.evalJs("document.documentElement.setAttribute('data-wz-writing', 'true')");
  const writing = await glints();
  ok('R4 day room: the crystals glint at rest, and have no animation at all while she writes', rest.length > 0 && rest.some((n) => n === 'nomad-glint') && writing.length > 0 && writing.every((n) => n === 'none'), JSON.stringify({ doors: rest.length, rest: [...new Set(rest)], writing: [...new Set(writing)] }));
  await app.evalJs("document.documentElement.removeAttribute('data-wz-writing')");
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const still = await glints();
  await app.emulateMedia([]);
  ok('R5 day room: reduced motion stops the glint', still.length > 0 && still.every((n) => n === 'none'), JSON.stringify({ still: [...new Set(still)] }));
  // R6-R8 (Dec 9): the land's depth, read off the screen
  const land = () => app.evalJs(`(() => {
    const read = (sel) => { const e = document.querySelector('#nomad-room ' + sel); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
    const all = [...document.querySelectorAll('#nomad-room svg.nomad-land, #nomad-room svg.nomad-land *')];
    const top = document.elementFromPoint(innerWidth - 40, Math.round(innerHeight * 0.8));
    return { room: document.documentElement.getAttribute('data-nomad-room'), w: innerWidth, h: innerHeight, dunes: read('.nomad-dunes'), galaxy: read('.nomad-galaxy'), still: all.length > 0 && all.every((e) => getComputedStyle(e).animationName === 'none'), pressed: !!top && !!top.closest('#nomad-room') };
  })()`);
  const day = await land();
  // PARKED, NOT DELETED (round 2, N1a: the day horizon stands 14% down, not 62% up; the dune lines are the bands' crests under it):
//>  ok('R6 day room: the dune lines lie across the sand, under the high horizon, and no galaxy is drawn', day.room === 'light' && !!day.dunes && day.dunes[0] <= 20 && day.dunes[2] >= day.w - 20 && day.dunes[1] >= day.h * 0.38 - 4 && day.galaxy === null, JSON.stringify(day));
  ok('R6b day room: the crests lie across the sand, under round 2\'s high horizon (14% down), and no galaxy is drawn [N1a successor]', day.room === 'light' && !!day.dunes && day.dunes[0] <= 20 && day.dunes[2] >= day.w - 20 && day.dunes[1] >= day.h * 0.14 - 4 && day.galaxy === null, JSON.stringify(day));
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark')");
  await app.waitFor("document.documentElement.getAttribute('data-nomad-room') === 'dark'", { label: 'the night room', timeout: 8000 }).catch(() => {});
  const night = await land();
  ok('R7 night room: the galaxy crosses the sky from side to side, and no dune is drawn', night.room === 'dark' && !!night.galaxy && night.galaxy[0] <= 20 && night.galaxy[2] >= night.w - 20 && night.dunes === null, JSON.stringify(night));
  await app.evalJs("document.documentElement.setAttribute('data-distraction-free', 'true')");
  const quiet = await land();
  await app.evalJs("document.documentElement.removeAttribute('data-distraction-free')");
  ok('R8 the land is still and takes no press; Distraction Free keeps it, as it keeps the horizon', night.still && !night.pressed && !day.pressed && !!quiet.galaxy && quiet.still, JSON.stringify({ still: night.still, pressed: [day.pressed, night.pressed], quiet: quiet.galaxy }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
// PARKED (Dec 9, R6-R8 join), verbatim: console.log(passed === checks.length && checks.length === 5 ? 'NOMAD-ROOM-LIVE VERIFY: PASS (5 checks)' : `NOMAD-ROOM-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
console.log(passed === checks.length && checks.length === 8 ? 'NOMAD-ROOM-LIVE VERIFY: PASS (8 checks)' : `NOMAD-ROOM-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 8 ? 0 : 1);
