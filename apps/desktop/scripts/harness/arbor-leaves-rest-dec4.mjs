// ARBOR'S LEAVES REST BETWEEN GUSTS (Fable, Dec 4, 2:11 pm: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between (not merely holding the same frame while
// still counted as running). She must see no difference"). Arbor's day room, chosen and read back, a page open. The live leaves are the room's shade and the page's copy (115 clusters each).
//   R1  watched for 18 s, every 200 ms: between gusts NO leaf has an animation at all (before the mend all 230 ran all the time: the red)
//   R2  the gust still comes: one shiver in the watch, all 230 turned together, over about 1.4 s; the next one 16 s after it
//   R3  the shiver is the same drawing: the angle at 0, 250, 550, 850, 1150 and 1400 ms of a gust is 0, +8, -6, +3.5, -1.5, 0 degrees
//   K   her first key in the middle of a gust still cuts to the still picture and pauses the leaves; when the room returns the gust finishes and they rest
//   O   "Leaves" off (Customize Arbor), Leaf flutter off, and reduced motion: no animation even when a gust is due
//   N   the night room: no leaf animation
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/arbor-leaves-rest-dec4.mjs
process.env.WS_ARBOR2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
// every live leaf, read in one go: animations (any), running ones, and how far it is turned
const READ = `(() => { const leaves = [...document.querySelectorAll('.arbor2-pergola .arbor2-live .wz-leaf, .arbor2-pagesh:not([data-bitmap]) .arbor2-live .wz-leaf')];
  let anims = 0, running = 0, paused = 0, turned = 0, max = 0;
  for (const g of leaves) { const a = g.getAnimations(); anims += a.length; for (const x of a) { if (x.playState === 'running') running += 1; if (x.playState === 'paused') paused += 1; }
    const m = getComputedStyle(g).transform; let deg = 0; if (m && m !== 'none') { const v = m.match(/-?[\\d.]+(e-?\\d+)?/g).map(Number); deg = Math.atan2(v[1], v[0]) * 180 / Math.PI; }
    if (Math.abs(deg) > 0.2) turned += 1; if (Math.abs(deg) > Math.abs(max)) max = deg; }
  return { t: Math.round(performance.now()), n: leaves.length, anims, running, paused, turned, max: Math.round(max * 100) / 100, off: !!document.querySelector('.arbor2-pergola[data-live-off="true"]') }; })()`;
// hold every running leaf at one moment of its gust and read the angle
const AT = (ms) => `(() => { const g = [...document.querySelectorAll('.arbor2-pergola .arbor2-live .wz-leaf, .arbor2-pagesh:not([data-bitmap]) .arbor2-live .wz-leaf')];
  const out = new Set(); for (const e of g) { const a = e.getAnimations()[0]; if (!a) return null; a.pause(); a.currentTime = ${ms}; }
  for (const e of g) { const m = getComputedStyle(e).transform; let deg = 0; if (m && m !== 'none') { const v = m.match(/-?[\\d.]+(e-?\\d+)?/g).map(Number); deg = Math.atan2(v[1], v[0]) * 180 / Math.PI; } out.add(Math.round(deg * 10) / 10); }
  return [...out]; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const stand = async (room) => {
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });
    await ev(`document.documentElement.setAttribute('data-room', '${room === 'day' ? 'light' : 'dark'}'); null`);
    await app.waitFor("document.querySelectorAll('.arbor2-pagesh:not([data-bitmap]) .wz-leaf').length === 115", { label: 'the page copy', timeout: 15000 }).catch(() => {});
    await sleep(2500);
    return ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room') })");
  };
  // wait until a gust is running (at most one cycle and a little)
  const gust = async () => { for (let i = 0; i < 360; i += 1) { const s = await ev(READ); if (s.running > 0 && s.turned > 0) return s; await sleep(50); } return null; };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev("(() => { window.wrizoCreateJournalPage({ id: 'lr-1', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()");
  await ev("history.replaceState(null, '', '/#/page/lr-1'); localStorage.setItem('wrizo-mode-page-lr-1', 'drafting'); true");
  const day = await stand('day');
  ok('P0 (premise): Arbor, the day room, the page open', day.theme === 'plateau' && day.room === 'day', J(day));

  const seen = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 19000) { seen.push(await ev(READ)); await sleep(200); }
  const busy = seen.filter((s) => s.anims > 0);
  const still = seen.filter((s) => s.anims === 0);
  ok(`R1 between gusts no leaf has any animation (${still.length} of ${seen.length} looks found none; a gust is under a tenth of the watch)`, seen.length > 40 && seen.every((s) => s.n === 230) && still.length >= seen.length * 0.8, J({ looks: seen.length, still: still.length, first: seen[0] }));
  const shiver = seen.filter((s) => s.turned > 0);
  const span = shiver.length ? shiver[shiver.length - 1].t - shiver[0].t : 0;
  ok(`R2 the gust comes: all 230 leaves turned together, over about 1.4 s (seen from ${span} ms of looks)`, shiver.length >= 3 && shiver.some((s) => s.turned === 230) && span >= 600 && span <= 1600, J({ shiver: shiver.map((s) => [s.t, s.turned, s.max]) }));
  const first = await gust(); const second = first ? (await sleep(3000), await gust()) : null;
  const apart = first && second ? second.t - first.t : 0;
  ok(`R2b the next gust is 16 s after (${apart} ms between two gusts)`, apart > 15200 && apart < 16800, J({ first, second }));

  await sleep(3000);
  await gust();
  const want = [[0, 0], [249.6, 8], [550.4, -6], [849.6, 3.5], [1150.4, -1.5], [1399.9, 0]];
  const got = [];
  for (const [ms] of want) got.push(await ev(AT(ms)));
  ok('R3 the shiver is the same drawing: 0, +8, -6, +3.5, -1.5, 0 degrees at its steps, every leaf alike', got.every((g, i) => !!g && g.length === 1 && Math.abs(g[0] - want[i][1]) <= 0.15), J(got));

  // K: a key in the middle of a gust
  await stand('day');
  await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); return true; })()");
  const mid = await gust();
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', text: 'a', unmodifiedText: 'a', code: 'KeyA', windowsVirtualKeyCode: 65 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65 });
  await sleep(600);
  const cut = await ev(READ);
  ok('K1 her key cuts the shade to its still picture and no leaf runs', !!mid && cut.off && cut.running === 0, J({ mid, cut }));
  await sleep(1500); await app.key('Escape');   // her way back (by itself the room waits three minutes)
  await app.waitFor("document.documentElement.getAttribute('data-wz-writing') !== 'true'", { label: 'the room returns', timeout: 15000 }).catch(() => {});
  await sleep(4000);
  const after = await ev(READ);
  const worn = await ev("document.documentElement.getAttribute('data-wz-writing')");
  ok('K2 when the room returns the leaves are back, and at rest with no animation once the gust has finished', worn !== 'true' && !after.off && (after.anims === 0 || after.running > 0) && after.paused === 0, J({ worn, after }));
  const again = await gust();
  ok('K3 and the next gust comes', !!again && again.turned === 230, J(again));

  // O: the switches
  const quiet = async (label, on, off) => {
    await stand('day');
    await ev(on); await app.waitFor('true').catch(() => {});
    const looks = [];
    const s0 = Date.now();
    while (Date.now() - s0 < 17500) { looks.push(await ev(READ)); await sleep(250); }
    ok(`${label}: no leaf animates, though a gust fell due`, looks.every((s) => s.anims === 0 && s.turned === 0), J(looks.find((s) => s.anims > 0 || s.turned > 0)));
    if (off) await ev(off);
  };
  await quiet('O1 "Leaves" off in Customize Arbor', "document.documentElement.setAttribute('data-tc-no-leaves', ''); null", "document.documentElement.removeAttribute('data-tc-no-leaves'); null");
  await quiet('O2 Leaf flutter off', "document.documentElement.setAttribute('data-arbor2-off', 'flutter'); null", "document.documentElement.removeAttribute('data-arbor2-off'); null");
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await quiet('O3 reduced motion', 'null');
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  await quiet('O4 Minimal (the shade is not drawn at all)', "document.documentElement.setAttribute('data-distraction-free', ''); null", "document.documentElement.removeAttribute('data-distraction-free'); null");

  const night = await stand('night');
  const n = await ev("(() => ({ anims: document.getAnimations().filter((a) => a.animationName === 'arbor2-breeze').length }))()");
  ok('N the night room: no leaf animation', night.room === 'night' && n.anims === 0, J({ night, n }));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(bad || !checks.length ? `\nARBOR-LEAVES-REST-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nARBOR-LEAVES-REST-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
