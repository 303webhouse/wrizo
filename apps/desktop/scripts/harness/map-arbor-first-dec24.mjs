// ARBOR'S FIRST LINES (MAPS; Fable, Dec 24, 7:22 am: "in Arbor a land being tried stands in white ink on dark for over a second before Arbor paints it: let those first lines stand in Arbor's own brown on its
// parchment"). The first lines are the Board's line drawing, painted for the kept land and for a tried one by the same code (map/MapLand.tsx). The worker that draws Arbor's picture is held back here, so that
// they stay to be read.
//   F1  in Arbor, by night and by day, the first lines are on parchment and drawn in brown: no dark ground, nothing white on dark
//   F2  her ring stands at least 3 : 1 on them, by night too
//   F3  Machina's night lines are as they were: on dark ground
// Frames go to $RUNNER_TEMP/suite/map-arbor-first. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-arbor-first-dec24.mjs
// Verdict: `MAP-ARBOR-FIRST-DEC24 VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-arbor-first');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const ring = Array.from({ length: 73 }, (_, i) => ({ x: 0.84 + 0.04 * Math.cos((i / 72) * 2 * Math.PI), y: 0.3 + 0.04 * Math.sin((i / 72) * 2 * Math.PI) }));
const STROKES = [{ tip: 'pen', nib: 'broad', ink: 'walnut', points: ring }];
const AT_RING = [0.8, 0.3];   // the ring's left-most point, both fractions of the sheet's width

// a worker that takes its job and never answers: the picture never comes, and the first lines stay
const HELD = "window.Worker = class { constructor() { this.onmessage = null; this.onerror = null; } postMessage() {} terminate() {} addEventListener() {} removeEventListener() {} }; null";
const LUM = `const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }, over = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);`;
// the first lines, sampled: the share that is light, the share that is warm (parchment is, a white sheet is not), and the colour of the darkest dots that are not clear
const LINES = `(() => { ${LUM}
  const c = document.querySelector('.board-canvas > canvas[data-map-land]'); if (!c || !c.width) return { lines: false };
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let light = 0, warm = 0, all = 0; const dark = [];
  for (let y = 4; y < c.height; y += 7) for (let x = 4; x < c.width; x += 7) { const i = (y * c.width + x) * 4; if (d[i + 3] < 200) continue; all += 1; const l = lum(d[i], d[i + 1], d[i + 2]); if (l > 0.45) light += 1; if (d[i] - d[i + 2] > 20) warm += 1; }
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250 && lum(d[i], d[i + 1], d[i + 2]) < 0.12) { dark.push([d[i], d[i + 1], d[i + 2]]); if (dark.length >= 4000) break; }
  const brown = dark.filter((q) => q[0] > q[1] && q[1] > q[2]).length;
  return { lines: true, light: +(light / all).toFixed(2), warm: +(warm / all).toFixed(2), darkDots: dark.length, brown: dark.length ? +(brown / dark.length).toFixed(2) : 0, shown: getComputedStyle(c).opacity, picture: !!document.querySelector(".board-canvas > canvas[data-map-look]") }; })()`;
// the most solid dot of her ink about the ring's point, against the first lines just outside the ring there
const SEEN = `(() => { ${LUM}
  const ink = document.querySelector('.wz-board-ink-sheet canvas.ink-committed'), under = document.querySelector('.board-canvas > canvas[data-map-land]');
  if (!ink || !under) return { ink: !!ink, under: !!under };
  const I = ink.getContext('2d'), r = ink.getBoundingClientRect(), s = under.getBoundingClientRect();
  const sheet = document.querySelector('.board-canvas').getBoundingClientRect(), x = sheet.left + ${AT_RING[0]} * sheet.width, y = sheet.top + ${AT_RING[1]} * sheet.width;
  const kx = ink.width / r.width, ky = ink.height / r.height, d = I.getImageData(Math.round((x - r.left - 8) * kx), Math.round((y - r.top - 8) * ky), Math.round(16 * kx), Math.round(16 * ky)).data;
  let best = -1; for (let i = 0; i < d.length; i += 4) if (best < 0 || d[i + 3] > d[best + 3]) best = i;
  if (best < 0 || d[best + 3] < 128) return { ink: 'none drawn here' };
  const u = under.getContext('2d').getImageData(Math.round((x - 14 - s.left) * (under.width / s.width)), Math.round((y - s.top) * (under.height / s.height)), 1, 1).data;
  return { ratio: +over(lum(d[best], d[best + 1], d[best + 2]), lum(u[0], u[1], u[2])).toFixed(2), ink: [d[best], d[best + 1], d[best + 2]], under: [u[0], u[1], u[2]] }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await app.reload(); await up();
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'af-map', pageType: 'board', text: 'Harbour Road', boxes: ${J([META])}, projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' }); window.wrizoPatchEntry('af-map', { strokes: ${J(STROKES)} }); return true; })()`);
  await ev("history.replaceState(null, '', '/?reorg=1#/page/af-map'); null"); await app.reload(); await up(); await soft("typeof window.wrizoKeepLand === 'function'");
  await ev("window.wrizoKeepLand('coast', 5)");
  await soft("(() => { window.wrizoFlushNow(); return !!JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'af-map').boxes.find((b) => b.kind === 'board-meta')?.land; })()", 12000);

  // the Board opened in a room, with the worker held back from before it mounts
  const enter = async ({ theme, page, room }) => {
    await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ page: '${page}' })); null`);
    await ev("history.replaceState(null, '', '/?reorg=1#/'); null"); await app.reload(); await up();
    await ev(HELD);
    await ev("window.location.hash = '#/page/af-map'; null"); await soft("!!document.querySelector('.board-canvas > canvas[data-map-land]')");
    await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(1500);
  };
  const seen = {};
  for (const room of [{ tag: 'arbor-night', theme: 'plateau', page: 'dark', room: 'dark' }, { tag: 'arbor-day', theme: 'plateau', page: 'light', room: 'light' }, { tag: 'machina-night', theme: 'machina', page: 'dark', room: 'dark' }]) {
    await enter(room);
    // Machina's map opens flat; Arbor's stands up where her Cards say so: the lines are read either way, before a picture
    seen[room.tag] = { lines: await ev(LINES), ring: await ev(SEEN) };
    fs.writeFileSync(path.join(OUT, `${room.tag}.png`), Buffer.from(await app.screenshot(), 'base64'));
  }

  const night = seen['arbor-night'], day = seen['arbor-day'];
  const parchment = (s) => s.lines?.lines && !s.lines.picture && s.lines.shown === '1' && s.lines.light >= 0.8 && s.lines.warm >= 0.8 && s.lines.darkDots > 200 && s.lines.brown >= 0.9;
  ok('F1 in Arbor, by night and by day, the first lines are on parchment and drawn in brown', parchment(night) && parchment(day), J([night.lines, day.lines]));
  ok('F2 her ring stands at least 3 : 1 on them', night.ring?.ratio >= 3 && day.ring?.ratio >= 3, J([night.ring, day.ring]));
  const m = seen['machina-night'].lines;
  ok("F3 Machina's night lines are as they were, on dark ground", m?.lines && m.light < 0.05, J(m));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 1400)}]`}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 3 ? 0 : 1);
console.log(failed ? `\nMAP-ARBOR-FIRST-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `\nMAP-ARBOR-FIRST-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
