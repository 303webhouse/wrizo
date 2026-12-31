// THE TRAYS' SMALL PICTURES TURN WITH THE ROOM (MAPS; Fable, Dec 24, 10:06 pm: "in Nomad by day the tray's five small star charts are white on the sand, while the large one is in dark ink"). The real app, Nomad,
// an empty Map, Randomize Terrain at Star Chart; then the Draw brushes.
//   T1  by day the five small charts are drawn by day; the room turned to night, every one is drawn again, by night
//   T2  turned back to day, every one is drawn by day again
//   T3  the Draw brushes' small pictures are drawn again when the room turns, too
// RED on the tree without the mend. Frames go to $RUNNER_TEMP/suite/map-tray-turns-dec24. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-tray-turns-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-TRAY-TURNS PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-tray-turns-dec24');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
// how light each small picture stands, 0 to 1
const LIGHT = (sel) => `[...document.querySelectorAll(${J(sel)})].map((c) => { if (!c.width) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return Math.round(sum / (d.length / 4) / 2.55) / 100; })`;
const SMALL = '[data-terrain-tray] canvas[data-terrain-small]', BRUSH = 'canvas[data-draw-picture]';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const room = async (to) => { await ev(`document.documentElement.setAttribute('data-room', ${J(to)}); null`); await until(`document.documentElement.getAttribute('data-nomad-room') === ${J(to)}`, `the room ${to}`, 8000); await sleep(3000); };
  await app.emulateDpr(1, 2560, 1250);
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); window.__was = 1; history.replaceState(null, '', '/?reorg=1&nomad=1#/'); null");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); window.__was = 1; history.replaceState(null, '', '/?reorg=1&nomad=1#/'); null");
  await app.reload();
  await until("!window.__was && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document', 45000);
  await ev(`(() => { const p = window.wrizoCreateProject('Salt Road'), at = '2026-04-01T00:00:00.000Z';
    window.wrizoCreateJournalPage({ id: 'tt-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [{ id: 'tt-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at }] });
    window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/tt-b'; null");
  await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board');
  await room('light');
  await ev("document.querySelector('[data-beginning=terrain]')?.click(); null");
  await until("!!document.querySelector('[data-terrain-kind=stars]')", 'the tray');
  await ev("document.querySelector('[data-terrain-kind=stars]').click(); null");
  const drawn = () => until(`document.querySelectorAll(${J(SMALL)}).length === 5 && [...document.querySelectorAll(${J(SMALL)})].every((c) => c.dataset.of === 'sand')`, 'five small charts in the look', 40000);
  await drawn(); await sleep(1500);
  const day = await ev(LIGHT(SMALL));
  await shot('stars-day');
  await room('dark'); await drawn(); await sleep(1500);
  const night = await ev(LIGHT(SMALL));
  await shot('stars-night');
  ok('T1 by day the five small charts are drawn by day; turned to night, every one is drawn again, by night', day.length === 5 && night.length === 5 && day.every((d, i) => d > 0.5 && d - night[i] > 0.25), J({ day, night }));
  await room('light'); await drawn(); await sleep(1500);
  const again = await ev(LIGHT(SMALL));
  ok('T2 turned back to day, every one is drawn by day again', again.length === 5 && again.every((d, i) => Math.abs(d - day[i]) < 0.08), J({ day, again }));

  await ev("document.querySelector('[data-terrain-close]')?.click(); null");
  await sleep(800);
  await ev("document.querySelector('[data-beginning=draw]')?.click(); null");
  const brushes = () => until(`document.querySelectorAll(${J(BRUSH)}).length >= 6`, 'the brushes', 30000);
  await brushes(); await sleep(4000);
  const byDay = await ev(LIGHT(BRUSH));
  await room('dark'); await sleep(2000);
  const byNight = await ev(LIGHT(BRUSH));
  await shot('brushes-night');
  const turned = byDay.filter((d, i) => Math.abs(d - (byNight[i] ?? d)) > 0.2).length;
  ok('T3 the Draw brushes’ small pictures are drawn again when the room turns, too', byDay.length >= 6 && turned >= Math.ceil(byDay.length * 0.7), J({ byDay, byNight, turned }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length, short = checks.length !== 3;
console.log(failed || short ? `MAP-TRAY-TURNS VERIFY: FAIL (${failed} of ${checks.length})` : `MAP-TRAY-TURNS VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || short ? 1 : 0);
