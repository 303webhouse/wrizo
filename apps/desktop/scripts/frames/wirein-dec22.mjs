// WIRE IN, W2 and W3 (VISUAL-B, Dec 22): the signal at rest, the signal mid-ease as a new line goes up, and the note at the window's foot. Flux, as it ships, at 2560 x 1250 first and then 1366 x 768.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=flux -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/wirein-dec22.mjs -f screens=w2-rest-2560,w2-ease-2560,w3-note-2560,w2-rest-1366,w2-ease-1366,w3-note-1366
// Each screen sets its own window size. 'ease' types until a line goes up, then holds the row transitions at 120 ms of their 320 (a real frame of the glide, the document's own animations paused there).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TEXT = 'the river ran under the window of the room where she had left her coat and the morning came in slow across the table while she kept on writing ';

const lines = (app) => app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return 0; const lh = parseFloat(getComputedStyle(e).lineHeight) || 0; return lh ? Math.round(e.offsetHeight / lh) : 0; })()");

async function jack(app, w, h) {
  await app.emulateDpr(1, w, h);
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'wf-' + w, text: 'The tunnel waits for her.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-wf-${w}', 'journal'); localStorage.setItem('wrizo-theme', 'flux'); history.replaceState(null, '', '/#/page/wf-${w}'); true`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-flux3-corridor]')", { label: 'the corridor', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 }).catch(() => {});
  await sleep(4600);
  await app.evalJs("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); true");
}
let ti = 0;
const typeOne = async (app) => { await app.typeKeys(TEXT[ti % TEXT.length]); ti += 1; };
// type until the page holds `n` lines
async function until(app, n) { for (let i = 0; i < 900 && (await lines(app)) < n; i += 1) { await typeOne(app); await sleep(12); } }

const rest = (w, h) => async (app) => { await jack(app, w, h); await until(app, 9); await sleep(1500); console.log(`FRAME rest ${w}x${h} lines ${await lines(app)}`); };
const ease = (w, h) => async (app) => {
  await jack(app, w, h);
  await until(app, 8);
  await sleep(1500);
  const before = await lines(app);
  for (let i = 0; i < 400 && (await lines(app)) === before; i += 1) { await typeOne(app); await sleep(12); }
  const held = await app.evalJs("(async () => { const t0 = performance.now(); while (performance.now() - t0 < 700) { const an = document.getAnimations().filter((a) => a.transitionProperty && a.effect && a.effect.target && a.effect.target.classList && a.effect.target.classList.contains('flux3-compile-row')); if (an.length) { an.forEach((a) => { a.pause(); a.currentTime = 120; }); return an.length; } await new Promise((r) => requestAnimationFrame(r)); } return 0; })()");
  console.log(`FRAME ease ${w}x${h} rows held mid-ease: ${held}`);
};
const note = (w, h) => async (app) => {
  await jack(app, w, h);
  await until(app, 6);
  await sleep(11500);   // her last key was a moment ago: the note waits 9 s, then fades in
  console.log(`FRAME note ${w}x${h} nudge present: ${await app.evalJs("!!document.querySelector('.flux3-nudge')")}`);
};

export default {
  'w2-rest-2560': rest(2560, 1250), 'w2-ease-2560': ease(2560, 1250), 'w3-note-2560': note(2560, 1250),
  'w2-rest-1366': rest(1366, 768), 'w2-ease-1366': ease(1366, 768), 'w3-note-1366': note(1366, 768),
};
