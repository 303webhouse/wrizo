// FRAMES, never to ride (VISUAL-B; Fable, Dec 10, 11:29 pm): the first-run vines of three of the measured seeds, grown to 99 words, 1366 x 768,
// printed as PNG lines into this file's own output. 0 = a balanced draw (5 up, 5 down), 82 = 9 up 2 down, 93 = 2 up 9 down (zz-rhizome-seeds' numbers).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]).join(' ');
const hold = (at) => `(() => { const real = Date.now; Date.now = () => ${at}; addEventListener('DOMContentLoaded', () => { Date.now = real; }, { once: true }); })();`;
let shots = 0;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  let script = null;
  for (const seed of [0, 82, 93]) for (const room of ['night', 'day']) {
    if (script) await app.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: script });
    script = (await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: hold(1790000000000 + seed * 7919) })).identifier;
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=${room}#/intake'); null`);
    await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000); await sleep(1200);
    await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null"); await app.cdp('Input.insertText', { text: words(99) }); await sleep(1500);
    await ev("document.getAnimations().forEach((a) => { try { if (a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch {} }); null");
    await sleep(4000);
    const seen = await ev(`(() => { const f = document.querySelector('.wz-rhizome-field'); const ends = [...f.querySelectorAll('path.arbor2-vine[data-level="0"]')].map((p) => +p.dataset.ey); const mid = (Math.min(...ends) + Math.max(...ends)) / 2; return { up: ends.filter((y) => y < mid - 40).length, down: ends.filter((y) => y > mid + 40).length, room: document.documentElement.getAttribute('data-arbor2-room'), theme: document.documentElement.getAttribute('data-theme') }; })()`);
    const png = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data;
    // eslint-disable-next-line no-console
    console.log(`SEEN seed-${seed}-${room} ${JSON.stringify(seen)}`);
    // eslint-disable-next-line no-console
    console.log(`PNG seed-${seed}-${room} ${png}`);
    shots++;
  }
}, { label: 'rhizome-frame' });
// eslint-disable-next-line no-console
console.log(shots === 6 ? '\nRHIZOME-FRAME VERIFY: PASS (6 frames)' : `\nRHIZOME-FRAME VERIFY: FAIL - ${6 - shots}/6 frames missing`);
process.exit(shots === 6 ? 0 : 1);
