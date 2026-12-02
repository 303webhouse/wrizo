// Frames of Machina's splash (diagnostic only; not for the train). Used by frames.yml's screens_file input.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const launch = async (app, ms) => {
  await app.evalJs("localStorage.removeItem('wrizo-splash-hold'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-splash .wz-splash-machina')", { label: 'the splash', timeout: 8000 });
  await sleep(ms);
};
export default {
  'ms-mid': async (app) => { await launch(app, 1500); },
  'ms-end': async (app) => { await launch(app, 2850); },
};
