// MACHINA'S MID-INTAKE SPLASH, frames for Fable's read (FIX, build A; Fable, Dec 6, 8:37 pm: "the run's first, middle and finished frames and the box over it, at 1366 x 768, Machina by night and by day, one screen per file"). Not in the suite:
//   gh workflow run frames.yml -R 303webhouse/wrizo --ref ci/actions-harness -f ref=<branch> -f themes=machina -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/intake-machina-splash.mjs -f screens=night,day  (the run's three pictures land beside the job's own box frame as night-1-first.png ... day-3-finished.png)
// The real road (Start Writing, a hundred words, "Pick Your Theme ›", Machina's tile pressed by a real pointer); the room is the writer's own pick (data-room) read back before the press. first = 0.4 s into the run, middle = 2.0 s, finished = the moment the run reaches its floor, box = the account box standing.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ANON: '1' });
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const HUNDRED = `${Array.from({ length: 99 }, (_, i) => WORDS[i % 10]).join(' ')} river.`;
const ED = '.wz-intake .forward-only-editor';

const press = async (app, sel) => {
  const p = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!p) throw new Error('nothing to press: ' + sel);
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
};
const toTiles = async (app, room) => {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1#/intake'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-intake .forward-only-editor')", { label: 'the intake', timeout: 30000 });
  await sleep(1500);
  await app.evalJs(`document.querySelector(${J(ED)})?.focus(); null`);
  await app.typeKeys(HUNDRED);
  await app.waitFor("!!document.querySelector('.wz-intake-pick')", { label: 'the notice', timeout: 20000 });
  await sleep(2500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
  await press(app, '.wz-intake-pick');
  await app.waitFor("document.querySelectorAll('.wz-tile').length === 5", { label: 'the five tiles', timeout: 15000 });
  await sleep(1500);
};
const pickMachina = async (app, room) => {
  await toTiles(app, room);
  await press(app, '.wz-tile[data-tile="machina"]');
  const t0 = Date.now();
  return { t0, wait: async (ms) => { const d = ms - (Date.now() - t0); if (d > 0) await sleep(d); } };
};
// the frames job refuses any frame taken while a .wz-splash is up ("the opening splash is still on screen"), so the run's three pictures are taken here, inside the screen, and written beside the job's own frame
// (OUT, as ci-frames.mjs reads it); the screen then waits for the box, and the job's own frame is the box over the finished picture.
const OUT = path.resolve((() => { const i = process.argv.indexOf('--out'); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : 'frames-out'; })());
const shot = async (app, name) => { mkdirSync(OUT, { recursive: true }); writeFileSync(path.join(OUT, name + '.png'), Buffer.from(await app.screenshot(), 'base64')); };
const run = (tag, room) => async (app) => {
  const c = await pickMachina(app, room);
  await c.wait(400); await shot(app, tag + '-1-first');
  await c.wait(2000); await shot(app, tag + '-2-middle');
  await app.waitFor("!!document.querySelector('.wz-intake-splash[data-leaving=\"true\"]')", { label: 'the run at its floor', timeout: 15000 });
  await shot(app, tag + '-3-finished');
  await app.waitFor("!document.querySelector('.wz-intake-splash') && !!document.querySelector('.wz-popout')", { label: 'the box', timeout: 20000 });
  await sleep(1200);   // the job's own frame: the box over the finished picture
};
export default { 'night': run('night', 'dark'), 'day': run('day', 'light') };
