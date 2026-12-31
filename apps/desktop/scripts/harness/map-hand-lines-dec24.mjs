// HER RIVERS, ROADS AND BORDERS IN INK AND WASH, THE SEA CHART AND HEX, IN THE APP (MAPS; Fable, Dec 24, 2:12 am). A Map with a coast and one line of each kind, her pen's own strokes with their mark:
//   P1  each of the three looks laid on the map draws her three lines in its own colours, at 2560 and 1366, and none of the plain river's blue
//   P2  the look taken off again (follows the theme, Machina): the plain lines
//   P3  nothing is written: the strokes are what they were
//   P4  on the Hex map the river walks the sides while the map lies flat, and keeps her own path while it stands in 3D (its tiles are raised there)
// Frames of each go to $RUNNER_TEMP/suite/map-hand-lines-dec24. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-hand-lines-dec24.mjs
// Verdict: `MAP-HAND-LINES-DEC24 VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-hand-lines-dec24');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const run = (ax, ay, bx, by) => Array.from({ length: 41 }, (_, i) => ({ x: ax + ((bx - ax) * i) / 40, y: ay + ((by - ay) * i) / 40 }));
const LINES = [{ line: 'river', points: run(0.3, 0.19, 0.52, 0.24) }, { line: 'road', points: run(0.3, 0.31, 0.52, 0.28) }, { line: 'border', points: run(0.3, 0.39, 0.52, 0.43) }];
const OWN = { ink: { river: '#B8C9C6', road: '#6B2A1C', border: '#2B2320' }, chart: { river: '#BCDADF', road: '#1F2428', border: '#A23468' }, hex: { river: '#8FBAC3', road: '#8E2F1F', border: '#2C2A24' } };
const BLUE = ['#5C86A4', '#5F8CAE'];
// how much of each line's own colour, and of the plain river's blue, stands in the band the line runs through, on the ink's own canvas
const READ = (want) => `(() => { const c = [...document.querySelectorAll('.board-canvas > .wz-ink-stratum, .board-canvas .ink-committed')].find((e) => e.width > 1 && e.getBoundingClientRect().width > 0); if (!c) return null;
  const W = c.closest('.board-canvas').offsetWidth, k = c.width / c.offsetWidth, x = c.getContext('2d'), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const near = (d, i, h) => { const v = rgb(h); return Math.abs(d[i] - v[0]) + Math.abs(d[i + 1] - v[1]) + Math.abs(d[i + 2] - v[2]) <= 10; };
  const out = {}; for (const [name, ay, by] of [['river', .19, .24], ['road', .31, .28], ['border', .39, .43]]) { const top = Math.round((Math.min(ay, by) * W - 36 * W / 1600) * k), h = Math.round((Math.abs(by - ay) * W + 72 * W / 1600) * k);
    const d = x.getImageData(Math.round(.29 * W * k), top, Math.round(.25 * W * k), h).data; const n = { all: 0, own: 0, blue: 0 };
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 160) continue; n.all += 1; if (${J(want)} && near(d, i, ${J(want)}?.[name] ?? '#000000')) n.own += 1; if (${J(BLUE)}.some((h) => near(d, i, h))) n.blue += 1; }
    out[name] = n; }
  return { look: c.closest('[data-line-look]')?.getAttribute('data-line-look') ?? null, out }; })()`;

// the Hex river's water, near her own line (within 8 map units) and away from it (past 12)
const OFF = `(() => { const c = [...document.querySelectorAll('.board-canvas > .wz-ink-stratum, .board-canvas .ink-committed')].find((e) => e.width > 1 && e.getBoundingClientRect().width > 0); if (!c) return null;
  const W = c.closest('.board-canvas').offsetWidth, k = c.width / c.offsetWidth, left = Math.round(.27 * W * k), top = Math.round((.19 * W - 40 * W / 1600) * k), w = Math.round(.28 * W * k), h = Math.round((.05 * W + 80 * W / 1600) * k);
  const d = c.getContext('2d').getImageData(left, top, w, h).data, n = { near: 0, far: 0 };
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 160 || Math.abs(d[i] - 143) + Math.abs(d[i + 1] - 186) + Math.abs(d[i + 2] - 195) > 10) continue;
    const j = i / 4, mx = ((left + (j % w) + .5) / k) * 1600 / W, my = ((top + Math.floor(j / w) + .5) / k) * 1600 / W, t = Math.max(0, Math.min(1, ((mx - 480) * 352 + (my - 304) * 80) / (352 * 352 + 80 * 80)));
    const off = Math.hypot(mx - 480 - t * 352, my - 304 - t * 80); if (off <= 8) n.near += 1; else if (off > 12) n.far += 1; }
  return n; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const go = async () => { await ev("history.replaceState(null, '', '/?reorg=1#/page/hl-map'); null"); await app.reload(); await up(); await soft("!!document.querySelector('.board-canvas')"); await sleep(900); };
  const pictured = (look) => soft(`document.querySelector('.board-canvas')?.getAttribute('data-line-look') === '${look}' && !!document.querySelector("canvas[data-map-look='${look}']")`, 40000).then(() => sleep(1200));
  const pick = async (look) => { await ev("document.querySelector('[data-map-look-door]')?.click(); null"); await soft(`!!document.querySelector('[data-map-pick="${look}"]')`, 15000); await ev(`document.querySelector('[data-map-pick="${look}"]')?.click(); null`); await ev("document.querySelector('[data-map-look-door][aria-expanded=\"true\"]')?.click(); null"); };
  const stored = () => ev("window.wrizoFlushNow(); JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'hl-map')?.strokes ?? []).map((s) => [s.line, s.points.length]))");
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  // SUCCESSOR (FIX, Dec 31, L135: Ink and Wash, Sea Chart and Hex stand on the new map now; this check reads the old drawing, which a machine with no WebGL 2 still draws, so it asks for that one). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); null");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); null");
  await app.reload(); await up();
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'hl-map', pageType: 'board', text: 'Map', boxes: ${J([META])}, projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' }); window.wrizoPatchEntry('hl-map', { strokes: ${J(LINES)} }); window.wrizoFlushNow(); return true; })()`);
  await sleep(400); await go();
  await soft("typeof window.wrizoKeepLand === 'function'"); await ev("window.wrizoKeepLand('coast', 5)"); await sleep(1500); await ev('window.wrizoFlushNow(); null');
  const before = await stored();
  const S = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, w, h); await go();
    for (const look of ['ink', 'chart', 'hex']) {
      await pick(look); await pictured(look);
      const r = await ev(READ(OWN[look])); await shot(`${look}-${w}`);
      S.push({ tag: `${look}-${w}`, look, r });
    }
    await pick('theme'); await pictured('machina');
    S.push({ tag: `theme-${w}`, look: 'machina', r: await ev(READ(null)) });
  }
  await app.emulateDpr(1, 2560, 1250); await go();
  await pick('hex'); await pictured('hex');
  const view = async (to) => { await ev(`document.querySelector('[data-map-view="${to}"]')?.click(); null`); await soft(`(() => { const c = [...document.querySelectorAll("canvas[data-map-look='hex']")].pop(); return c?.dataset.view === '${to}' && c.dataset.shown === 'true'; })()`, 40000); await sleep(1200); return ev(OFF); };
  const flat = await ev(OFF), stood = await view('3d');
  await shot('hex-3d-2560');
  const again = await view('2d');
  const own = S.filter((s) => s.look !== 'machina'), theirs = S.filter((s) => s.look === 'machina');
  const say = (s) => [s.tag, s.r?.look, s.r && Object.values(s.r.out).map((n) => [n.all, n.own, n.blue])];
  ok('P1 each look draws her river, road and border in its own colours, at both sizes', own.length === 6 && own.every((s) => s.r?.look === s.look && Object.values(s.r.out).every((n) => n.own > 6 && n.blue === 0)), J(own.map(say)));
  ok('P2 following the theme again, the plain lines', theirs.length === 2 && theirs.every((s) => s.r?.look === 'machina' && s.r.out.river.blue > 40), J(theirs.map(say)));
  ok('P4 the Hex river walks the sides lying flat and keeps her own path standing in 3D', flat?.far > 20 && stood?.far === 0 && stood?.near > 30 && again?.far > 20, J([flat, stood, again]));
  ok('P3 nothing of hers is changed', (await stored()) === before && before === J(LINES.map((l) => [l.line, 41])), J([before]));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 1200)}]`}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 4 ? 0 : 1);
console.log(failed ? `\nMAP-HAND-LINES-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `\nMAP-HAND-LINES-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
