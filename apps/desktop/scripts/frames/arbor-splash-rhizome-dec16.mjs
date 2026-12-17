// THE ARBOR SPLASH v2.1, as frames to look at (VISUAL-B, Dec 16; Fable, 4:19 am: "frames of the rest state and three moments in it, night and day, 1366 and his window"). Signed out, production's flags.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/arbor-splash-rhizome-dec16.mjs -f screens=<names below>
// Each screen sets its own window (1366 x 768, or Nick's 2044 x 998) and holds the splash's clock at its moment: 1.5 s growing, 2.9 s nearly grown, 4.3 s the flash, 6.8 s at rest.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (ms, room, [w, h]) => async (app) => {
  process.env.WS_ANON = '1';
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-theme', 'plateau'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-first-run-complete', '1'); sessionStorage.clear(); history.replaceState(null, '', '/#/'); null");
  await app.emulateDpr(1, w, h);
  await app.reload();
  try { await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.arbor2-front')", { label: 'the front door', timeout: 40000 }); } catch { /* the frame shows what is there */ }
  try {
    await app.waitFor("typeof window.arbor2Clock === 'function'", { label: 'the room clock', timeout: 10000 });
    await app.evalJs(`window.arbor2Clock('${room === 'day' ? '12:00' : '23:00'}'); null`);
  } catch { /* the frame shows what is there */ }
  await app.mouseMove(5, h - 8);
  await sleep(2500);
  await app.evalJs(`window.wrizoArborFrontClock && window.wrizoArborFrontClock(${ms}); null`);
  await sleep(900);
};
const out = {};
const SIZES = { 1366: [1366, 768], nick: [2044, 998] };
for (const [size, wh] of Object.entries(SIZES)) for (const room of ['night', 'day']) for (const [name, ms] of [['growing', 1500], ['nearly', 2900], ['coming-in', 3600], ['flash', 4400], ['rest', 6800]]) out[`${name}-${room}-${size}`] = shot(ms, room, wh);
export default out;
