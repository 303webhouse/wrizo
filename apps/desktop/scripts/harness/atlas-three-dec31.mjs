// INK AND WASH, SEA CHART AND HEX IN THE NEW MAP (MAPS; Fable, Dec 31), and their pictures for Fable: one land in all three, at 2048 x 1152, flat, standing and close by.
//   T1 T2 T3  each look stands in the new engine over the same land, flat and standing
//   T4        (parked, Dec 31: they are given to her) with no builder's switch a writer who picked one of them has today's map
//   T4b       a writer who picked one of them has the new map, with no switch; a builder's 0 gives today's
//   T5        Sea Chart's rose stands on open water, never touching a coast or a place
//   T6        in all five themes the map's words are drawn in letters that theme loaded, not in the computer's own
// RED before studio/atlas/papers.ts (T1 to T3). Run (from apps/desktop; dist-web built): WS_WEBGL=1 node scripts/harness/atlas-three-dec31.mjs. Pictures go to the runner's kept folder, else $WS_SHOTS.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_WEBGL: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'shots') : process.env.WS_SHOTS;
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 90000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => { if (OUT) fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); console.log(`picture ${name}`); };
  const go = async (hash) => {
    await q(`window.__was = 1; history.replaceState(null, '', '/?reorg=1${hash}'); null`);
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && !document.querySelector('.wz-splash') && typeof window.wrizoPatchEntry === 'function'", hash, 60000);
  };
  const tap = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); e?.click(); return !!e; })()`);
  const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(900); };
  const drag = async (from, to, steps = 12) => { await app.mouseMove(from.x, from.y); await app.mouseDown(from.x, from.y); for (let i = 1; i <= steps; i += 1) { await app.mouseMove(Math.round(from.x + ((to.x - from.x) * i) / steps), Math.round(from.y + ((to.y - from.y) * i) / steps)); await sleep(40); } await app.mouseUp(to.x, to.y); await sleep(1500); };
  const stands = () => until("!!document.querySelector('[data-atlas][data-stands]')", 'the new map stands');
  const stored = () => q("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'as-map'); return { boxes: e?.boxes || [], strokes: e?.strokes || [] }; })()");

  await app.emulateDpr(1, 2048, 1152);
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  // the map is drawn small here, before the first load (Fable, Jan 1): what is checked is what happens on it, and every opening of a map draws it over
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.5 }' });
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
  await go('#/');
  const meta = { id: 'as-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
  await q(`window.wrizoCreateJournalPage({ id: 'as-map', text: 'The Salt Road', createdAt: ${J(AT)}, pageType: 'board', boxes: ${J([meta])}, source: 'page', origin: 'journal' }); window.wrizoFlushNow(); location.hash = '#/page/as-map'; null`);
  await stands();
  // one land, rolled and worked once in Arbor's look; the three are then only looked at
  await tap('[data-atlas-act=dice]');
  let land = null; for (let i = 0; i < 60 && !land; i += 1) { await sleep(1000); land = (await stored()).boxes.find((b) => b.kind === 'board-meta')?.land ?? null; }
  console.log(`land ${land ? 'kept' : 'not kept'}`);
  await sleep(3000);
  const c = await q("(() => { const r = document.querySelector('[data-atlas] canvas').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; })()");
  const spot = (fx, fy) => ({ x: Math.round(c.l + c.w * fx), y: Math.round(c.t + c.h * fy) });
  await tap('[data-atlas-tool=site]'); await sleep(1200);
  for (const [x, y] of [[0.36, 0.40], [0.56, 0.55], [0.66, 0.34]]) await press(spot(x, y).x, spot(x, y).y);
  await tap('[data-atlas-tool=river]'); await drag(spot(0.47, 0.30), spot(0.52, 0.72));
  await tap('[data-atlas-tool=road]'); await drag(spot(0.36, 0.42), spot(0.66, 0.36));
  await tap('[data-atlas-tool=woods]'); await drag(spot(0.40, 0.56), spot(0.50, 0.50));
  await tap('[data-atlas-tool=words]'); await sleep(1200); await press(spot(0.55, 0.20).x, spot(0.55, 0.20).y);
  if (await until("!!document.querySelector('.wz-atlas-typing')", 'the line to write on', 15000)) { await app.typeKeys('The Grey Water'); await app.key('Enter'); await sleep(2500); }
  await tap('[data-atlas-tool=hand]'); await sleep(3000);
  const made = await stored();

  const see = async (look, view) => {
    await go('#/');
    const boxes = made.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, land: { ...b.land, look, view }, updatedAt: new Date().toISOString() } : b));
    await q(`window.wrizoPatchEntry('as-map', { boxes: ${J(boxes)}, strokes: ${J(made.strokes)} }); window.wrizoFlushNow(); null`);
    await q("location.hash = '#/page/as-map'; null");
    const up = await stands(); await sleep(7000);
    return { up, look: await q("document.querySelector('[data-atlas]')?.dataset.look ?? null") };
  };
  let n = 0, rose = null;
  for (const look of ['ink', 'chart', 'hex']) {
    const got = [];
    const flat = await see(look, undefined); got.push(flat); if (flat.up) await shot(`${look}-2d`);
    const tall = await see(look, '3d'); got.push(tall); if (tall.up) await shot(`${look}-3d`);
    if (look === 'chart') { rose = await q("(() => { const a = window.wrizoAtlas, r = a.stage.view.rose, d = a.land().d; if (!r || !r[2]) return null; let wet = 0, all = 0; for (let k = 0; k <= 1.3; k += 0.1) for (let i = 0; i < 24; i += 1) { const x = r[0] + Math.cos(i / 24 * 6.2832) * r[2] * k, y = r[1] + Math.sin(i / 24 * 6.2832) * r[2] * k; all += 1; if (d[(Math.floor(y * 200) * 320 + Math.floor((x / 1.6) * 320)) * 4] < 0) wet += 1; } const near = a.things().filter((t) => t.is === 'place').map((t) => Math.hypot(t.x - r[0], t.y - r[1])); return { r, wet, all, near }; })()"); }
    if (tall.up) { await q("(() => { const s = window.wrizoAtlas.stage, v = s.view; v.cam.zoom *= 3.2; v.cam.x = 0.72; v.cam.y = 0.5; s.dirty = true; })(); null"); await sleep(9000); await shot(`${look}-close`); }
    n += 1;
    ok(`T${n}: ${look} stands in the new map over the same land, flat and standing`, !!land && got.every((g) => g.up && g.look === look), got);
  }
  // PARKED (Dec 31, Fable: "yes, and the switch comes off"): ok('T4: with no switch a map of one of them is today\'s', await q("!document.querySelector('[data-atlas]') && !!document.querySelector('[data-map-tools]')"));
  const given = await q("!!document.querySelector('[data-atlas][data-look=hex]')");
  await q("localStorage.setItem('wrizo-atlas','0'); null");
  await go('#/'); await q("location.hash = '#/page/as-map'; null"); await sleep(6000);
  ok('T4b: her map of one of them is the new one, and a builder\'s 0 gives today\'s', given && await q("!document.querySelector('[data-atlas]') && !!document.querySelector('[data-map-tools]')"), given);
  ok('T5: the chart\'s rose stands on open water, never touching a coast or a place', !!rose && rose.wet === rose.all && rose.near.every((d) => d > rose.r[2]), rose);
  await q("localStorage.removeItem('wrizo-atlas'); null");

  // which font drew a word, asked of the browser itself
  await app.cdp('DOM.enable'); await app.cdp('CSS.enable');
  const drew = async (sel) => { const { root } = await app.cdp('DOM.getDocument', { depth: -1 }); const { nodeId } = await app.cdp('DOM.querySelector', { nodeId: root.nodeId, selector: sel }); if (!nodeId) return null; const { fonts } = await app.cdp('CSS.getPlatformFontsForNode', { nodeId }); return fonts.map((x) => ({ name: x.familyName, own: x.isCustomFont })); };
  const letters = [];
  for (const theme of ['plateau', 'machina', 'flux', 'nomad', 'volant']) {
    await go('#/');
    await q(`localStorage.setItem('wrizo-theme',${J(theme)}); ['wrizo-nomad','wrizo-fugue','wrizo-fugue-knows'].forEach((k) => localStorage.removeItem(k)); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : theme === 'volant' ? "localStorage.setItem('wrizo-fugue','1'); localStorage.setItem('wrizo-fugue-knows','1');" : ''} null`);
    await go('#/'); await sleep(1500); await q("location.hash = '#/page/as-map'; null");
    const up = await stands(); await sleep(5000);
    letters.push({ theme, is: await q("document.documentElement.getAttribute('data-theme')"), up, tool: up ? await drew('.wz-atlas-dock button') : null, key: up ? await drew('.wz-atlas-row') : null });
    if (up) await shot(`letters-${theme}`);
  }
  console.log(`letters ${J(letters)}`);
  ok('T6: in every theme the map\'s words are in letters that theme loaded', letters.every((l) => l.up && l.is === l.theme && l.tool?.length && l.tool.every((f) => f.own) && (!l.key || l.key.every((f) => f.own))), letters);
});

const bad = checks.filter((p) => !p).length;
console.log(bad || checks.length !== 6 ? `\nATLAS-THREE-DEC31 VERIFY: FAIL - ${bad}/${checks.length} failed` : '\nATLAS-THREE-DEC31 VERIFY: PASS (6 checks)');
if (process.env.HARNESS_PARKED === '1') console.log('\nATLAS-THREE-DEC31 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(bad || checks.length !== 6 ? 1 : 0);
