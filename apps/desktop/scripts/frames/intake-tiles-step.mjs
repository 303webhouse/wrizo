// THE INTAKE'S TILES STEP, from the real road (FIX, piece E; Fable, Dec 6, 4:55 am, THE JOIN, line 4.6: "Frames of the step from the real road (after 100 typed words) at 1366 and 1024"). Not in the suite:
//   gh workflow run frames.yml -R 303webhouse/wrizo --ref ci/actions-harness -f ref=<branch> -f themes=plateau -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/intake-tiles-step.mjs -f screens=step-1366,step-1024,notice-1366,intake-1024,intake-820,step-820
//   step-1366 / step-1024   the hundred words typed into the intake, the notice, "Pick Your Theme ›" pressed by a real pointer: the tiles over the whole window (three over two at 1024)
//   notice-1366             the same road, one step earlier: the notice over the stopped Page, for the beside-it read
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const HUNDRED = `${Array.from({ length: 99 }, (_, i) => WORDS[i % 10]).join(' ')} river.`;
const ED = '.wz-intake .forward-only-editor';

const toNotice = async (app, w) => {
  await app.emulateDpr(1, w, 768);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-intake .forward-only-editor')", { label: 'the intake', timeout: 30000 });
  await sleep(1500);
  await app.evalJs(`document.querySelector(${J(ED)})?.focus(); null`);
  await app.typeKeys(HUNDRED);
  await app.waitFor("!!document.querySelector('.wz-intake-pick')", { label: 'the notice', timeout: 20000 });
  await sleep(2500);
};
const pressPick = async (app) => {
  const p = await app.evalJs("(() => { const e = document.querySelector('.wz-intake-pick'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
  if (!p) throw new Error('no pick button');
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  await app.waitFor("document.querySelectorAll('.wz-tile').length === 5", { label: 'the five tiles', timeout: 15000 });
  await sleep(1800);
  await app.mouseMove(5, 5);
  await sleep(400);
};

// the typing screen under 1100 px (the intake's own Page there): sixty words in, at 1024 and 820
const sixty = async (app, w) => {
  await app.emulateDpr(1, w, 768);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-intake .forward-only-editor')", { label: 'the intake', timeout: 30000 });
  await sleep(1500);
  await app.evalJs(`document.querySelector(${J(ED)})?.focus(); null`);
  await app.typeKeys(HUNDRED.split(' ').slice(0, 60).join(' ') + ' ');
  await sleep(2500);
};

export default {
  'intake-1024': async (app) => { await sixty(app, 1024); },
  'intake-820': async (app) => { await sixty(app, 820); },
  'step-820': async (app) => { await toNotice(app, 820); await pressPick(app); },
  'step-1366': async (app) => { await toNotice(app, 1366); await pressPick(app); },
  'step-1024': async (app) => { await toNotice(app, 1024); await pressPick(app); },
  'notice-1366': async (app) => { await toNotice(app, 1366); },
};
