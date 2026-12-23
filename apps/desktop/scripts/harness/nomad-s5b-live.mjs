// nomad-s5b-live.mjs - NOMAD S5b ON THE SCREEN (the browserless half is nomad-s5b.mjs): the splash "Braid" on a gated device wearing Nomad (v3 until Dec 5; v4 since: four stages and a 4.1 s run, the old lines parked beside their successors).
// Since Dec 16 the splash is plan 2d: five stages (his final path glyphs) and the path lit from 1.0 to 4.9 s; V1, V2 and V4 as written for four are parked beside their successors.
//   V1  it is Nomad's picture, inside the splash's box, on a veil of Nomad's own night ground (not Arbor's sketch)
//   V2  the route runs: early on the end is not yet lit; at the close every stage and the whole route are
//   V3  it leaves by itself, and not before the run is over
//   V4  reduced motion shows the finished frame at once
//   V5  by day it stands on the day ground
//   V6  a device that never asked for Nomad does not fetch the drawing
// Run: node scripts/harness/nomad-s5b-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

process.env.WS_FLOURISH = '1';   // the moving splash is a flourish; the driver pins flourishes off unless a file asks
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const READ = `(() => {
  const s = document.querySelector('.wz-splash'); if (!s) return null;
  const art = s.querySelector('.wz-nomad-splash'); const veil = s.querySelector('.wz-splash-veil'); const mark = s.querySelector('.wz-splash-mark');
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const orange = 'rgb(255, 152, 0)';
  const stages = art ? [...art.querySelectorAll('.stage')] : [], lit = art ? [...art.querySelectorAll('.lit')] : [];
  return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), splashTheme: s.getAttribute('data-splash-theme'), art: box(art), mark: box(mark),
    veil: veil ? getComputedStyle(veil).backgroundColor : '', arbor: !!s.querySelector('.wz-splash-arbor'), still: !!art && art.classList.contains('still'),
    stages: stages.length, on: stages.filter((g) => getComputedStyle(g).stroke === orange).length, last: stages.length ? getComputedStyle(stages[stages.length - 1]).stroke : '',
    route: lit.length, shown: lit.filter((p) => Number(getComputedStyle(p).opacity) > 0.9).length };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const part = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: threw`, false, String((e && e.message) || e).slice(0, 220)); } };
  const motion = (reduced) => app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });

  // the page in the tab has finished loading (no answer from between two documents counts)
  const loaded = async (also = 'true') => { for (let i = 0; i < 200; i += 1) { try { if (await ev(`document.readyState === 'complete' && (${also})`)) return; } catch { /* between documents */ } await sleep(100); } throw new Error('the page never finished loading'); };
  // a reload that has really happened: reload() alone can answer on the left page's own late load event (the harness hands a file its first page before that page has loaded)
  const fresh = async () => { await ev('window.__wzLeft = true'); await app.reload(); await loaded('!window.__wzLeft'); };

  // a fresh device with Nomad worn and its room chosen, then a load whose splash is watched (`hold` keeps it up to the ceiling)
  const load = async ({ room = 'dark', hold = true, gate = true, reduced = false } = {}) => {
    await app.emulateDpr(1, 1366, 768);
    await motion(reduced);
    await app.goto('/');
    await loaded();
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null,'','/?nomad=${gate ? 1 : 0}#/')`);
    // PARKED (Dec 10: in L69's pair V1 read the day ground where this had set night), verbatim:
    //   await app.reload();
    //   await soft("!document.querySelector('.wz-splash')", 20000);
    //   await ev(`document.documentElement.setAttribute('data-room','${room}')`);   // her Room pick: saved, and applied before the next load's splash
    //   await sleep(1800);
    //   if (hold) await ev("localStorage.setItem('wrizo-splash-force-not-ready','1')");
    //   await app.reload();
    await fresh();
    await soft("!document.querySelector('.wz-splash')", 20000);
    // her Room pick: set until the app has SAVED it (its own record on the device), since the next load reads the saved one
    await app.waitFor(`(document.documentElement.setAttribute('data-room','${room}'), (JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').room || {}).value === '${room}')`, { timeout: 20000, label: 'her room pick, saved' });
    await sleep(1800);
    if (hold) await ev("localStorage.setItem('wrizo-splash-force-not-ready','1')");
    await fresh();
    // the ground that follows must be HER PICK's, not the hour's: Nomad's clock is the machine's own (the harness pins only Arbor's and Machina's), so a lost pick shows only by day, or only by night
    const worn = await ev("document.documentElement.getAttribute('data-room')");
    if (worn !== room) throw new Error(`this load does not wear her room pick: asked ${room}, data-room is ${worn}`);
  };
  const drawn = () => soft("!!document.querySelector('.wz-splash .wz-nomad-splash')", 8000);

  await part('V1-V2', async () => {
    await load({});
    if (!(await drawn())) throw new Error('no Nomad splash appeared');
    const early = await ev(READ);
    ok('V1 Nomad\'s own picture, inside the splash\'s box, on a veil of the night ground',
      early.theme === 'nomad' && early.splashTheme === 'nomad' && !early.arbor && !!early.art && early.art.w > 300 && Math.abs(early.art.w - early.mark.w) <= 1 && early.art.w < 1366 && early.art.h < 768
        // PARKED (Dec 5, Braid v4: Ideas is no stage), verbatim:
        //   && early.veil === 'rgb(20, 7, 8)' && early.stages === 5, JSON.stringify(early));
        // PARKED (Dec 16, plan 2d: his five path glyphs, and the path runs to 4.9 s), verbatim:
        //   && early.veil === 'rgb(20, 7, 8)' && early.stages === 4, JSON.stringify(early));
        && early.veil === 'rgb(20, 7, 8)' && early.stages === 5, JSON.stringify(early));
    // PARKED (Dec 5, Braid v4: the run is longer), verbatim:
    //   await sleep(3600);
    // PARKED (Dec 16, plan 2d: his five path glyphs, and the path runs to 4.9 s), verbatim:
    //   await sleep(4400);
    await sleep(5600);
    const late = await ev(READ);
    ok('V2 the route runs: not lit to its end at first, wholly lit at the close',
      // PARKED (Dec 5, Braid v4), verbatim:
      //   early.last !== 'rgb(255, 152, 0)' && early.shown < early.route && late.on === 5 && late.route > 30 && late.shown === late.route, JSON.stringify({ early: [early.on, early.shown], late: [late.on, late.shown, late.route] }));
      // PARKED (Dec 16, plan 2d: his five path glyphs, and the path runs to 4.9 s), verbatim:
      //   early.last !== 'rgb(255, 152, 0)' && early.shown < early.route && late.on === 4 && late.route > 30 && late.shown === late.route, JSON.stringify({ early: [early.on, early.shown], late: [late.on, late.shown, late.route] }));
      early.last !== 'rgb(255, 152, 0)' && early.shown < early.route && late.on === 5 && late.route > 150 && late.shown === late.route, JSON.stringify({ early: [early.on, early.shown], late: [late.on, late.shown, late.route] }));
  });

  await part('V3', async () => {
    await load({ hold: false });
    if (!(await drawn())) throw new Error('no Nomad splash appeared');
    const from = Date.now();
    const gone = await soft("!document.querySelector('.wz-splash')", 9000);
    const took = Date.now() - from;
    // PARKED (Dec 5, Braid v4: the run is 4.1 s), verbatim:
    //   ok('V3 it leaves by itself, and not before the run is over', gone && took >= 2800 && took <= 8000, JSON.stringify({ gone, took }));
    ok('V3 it leaves by itself, and not before the run is over', gone && took >= 3500 && took <= 9000, JSON.stringify({ gone, took }));
  });

  await part('V4', async () => {
    await load({ reduced: true });
    const seen = await drawn();
    const r = seen ? await ev(READ) : null;
    // with reduced motion the splash may already be leaving: what it showed was the finished frame
    // PARKED (Dec 5, Braid v4), verbatim:
    //   ok('V4 reduced motion shows the finished frame at once', !!r && r.still && r.on === 5 && r.shown === r.route, JSON.stringify(r));
    // PARKED (Dec 16, plan 2d: his five path glyphs, and the path runs to 4.9 s), verbatim:
    //   ok('V4 reduced motion shows the finished frame at once', !!r && r.still && r.on === 4 && r.shown === r.route, JSON.stringify(r));
    ok('V4 reduced motion shows the finished frame at once', !!r && r.still && r.on === 5 && r.shown === r.route, JSON.stringify(r));
  });

  await part('V5', async () => {
    await load({ room: 'light' });
    if (!(await drawn())) throw new Error('no Nomad splash appeared');
    await sleep(900);
    const d = await ev(READ);
    ok('V5 by day it stands on the day ground', d.room === 'light' && d.veil === 'rgb(245, 244, 230)', JSON.stringify({ room: d.room, veil: d.veil }));
  });

  await part('V6', async () => {
    const fetched = () => ev("performance.getEntriesByType('resource').map((e) => e.name.split('/').pop()).filter((n) => /^SplashBraid-/.test(n))");
    await load({ hold: false });
    await drawn(); await sleep(300);
    const with_ = await fetched();
    await load({ hold: false, gate: false });
    await sleep(1500);
    const without = await fetched();
    const art = await ev("document.querySelectorAll('.wz-nomad-splash').length");
    ok('V6 a device that never asked does not fetch the drawing (a device that asked does)', with_.length > 0 && without.length === 0 && art === 0, JSON.stringify({ with_, without, art }));
  });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 6 ? 'NOMAD-S5B-LIVE VERIFY: PASS (6 checks)' : `NOMAD-S5B-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 6 ? 0 : 1);
