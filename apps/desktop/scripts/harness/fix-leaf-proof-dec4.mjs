// PROBE, NEVER MERGE (Fable, Dec 4, 2:11 pm: the leaf mend's proof). The same file on main and on fix-leaf-rest, Arbor's day room, chosen and read back:
//   PICTURES  the shade at rest and at the shiver's first peak (249.6 ms), 1366 and 2560, every other animation held, to compare byte for byte
//   BACK      the Back's FIRST opening after a load at 2560, press to opaque, six loads (the method of 47412586398)
//   TYPING    Draft, a 20,000-word page, 120 keys at its end: key to the second frame after beforeinput (hosted, advisory)
process.env.WS_ARBOR2 = 'default';
Object.assign(process.env, { WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const shots = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), `leaf-frames-${process.env.HARNESS_PARKED ? 'parked' : 'default'}`);
fs.mkdirSync(shots, { recursive: true });
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const WORDS = 20000, VOCAB = 'the writer kept going past midnight and a quiet river ran under window of room where she had left her coat'.split(' ');
const BIG = (() => { const out = []; let n = 0, i = 0; while (n < WORDS) { const len = Math.min(60, WORDS - n); out.push(Array.from({ length: len }, () => VOCAB[(i += 7) % VOCAB.length]).join(' ')); n += len; } return out.join('\n'); })();
const OP = "(() => { let a = document.querySelector('.wz-tutor-panel'); if (!a) return -1; let o = 1; for (; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return o; })()";
const ARM = `(() => { const m = window.__m = { done: null, frames: 0 }; addEventListener('pointerdown', () => { const t0 = performance.now(); const step = () => { const t = performance.now() - t0; m.frames += 1; if (document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' && ${OP} >= 0.99) { m.done = t; return; } if (t < 20000) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { capture: true, once: true }); return true; })()`;
const KEYS = `(() => { const m = window.__k = []; let t0 = 0; addEventListener('keydown', () => { t0 = performance.now(); }, true); addEventListener('beforeinput', () => { const s = t0; requestAnimationFrame(() => requestAnimationFrame(() => m.push(performance.now() - s))); }, true); return true; })()`;
// hold every leaf at one moment (gust: mark the layers first - nothing on a tree without the mend)
const HOLD = (gust) => `(() => { const layers = [...document.querySelectorAll('.arbor2-pergola, .arbor2-pagesh')];
  ${gust ? "layers.forEach((l) => l.removeAttribute('data-gust')); void document.getAnimations(); layers.forEach((l) => l.setAttribute('data-gust', 'true'));" : ''} void document.getAnimations();
  let n = 0; for (const a of document.getAnimations()) { if (a.animationName === 'arbor2-breeze') { a.pause(); a.currentTime = ${gust ? 249.6 : 5000}; n += 1; } else { try { a.finish(); } catch { a.pause(); } } }
  document.activeElement && document.activeElement.blur(); let turned = 0;
  for (const g of document.querySelectorAll('.arbor2-live .wz-leaf')) { const t = getComputedStyle(g).transform; if (t !== 'none' && !/^matrix\\(1, 0, 0, 1,/.test(t)) turned += 1; }
  return { anims: n, turned }; })()`;

let good = true;
const back = [];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject', { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('mc-1', ${q(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('mc-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('lp-big', ${q(BIG)}, { origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);
  const stand = async (w, h, id) => {
    await app.emulateDpr(1, w, h);
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 60000 });
    await ev("document.documentElement.setAttribute('data-room', 'light'); null");
    await sleep(900);
    await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(2200);
    const stood = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    if (stood[0] !== 'plateau' || stood[1] !== 'day') { good = false; console.log(`LEAF-PROOF: stood ${stood}, asked Arbor by day`); }
  };
  const press = async (sel) => { const g = await ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); };

  for (const [w, h] of [[1366, 768], [2560, 1440]]) {
    for (const gust of [false, true]) {
      await stand(w, h, 'mc-1');
      await app.mouseMove(w - 8, h - 8);
      await sleep(2500);
      const held = await ev(HOLD(gust));
      await sleep(900);
      const r = await app.cdp('Page.captureScreenshot', { format: 'png' });
      const name = `${w}-${gust ? 'shiver' : 'rest'}`;
      fs.writeFileSync(path.join(shots, `${name}.png`), Buffer.from(r.data, 'base64'));
      console.log(`LEAF-PICTURE ${name}: breeze animations held ${held.anims}, leaves turned ${held.turned}`);
      if (gust ? held.turned < 200 : held.turned !== 0) good = false;
    }
  }

  for (let i = 0; i < 6; i += 1) {
    await stand(2560, 1440, 'mc-1');
    await press('.wz-sliver-grip'); await sleep(2500); await press('.wz-sliver-grip'); await sleep(2500);
    await app.mouseMove(1200, 40); await sleep(300);
    await ev(ARM);
    const running = await ev("document.getAnimations().filter((a) => a.animationName === 'arbor2-breeze' && a.playState === 'running').length");
    await press('.wz-tutor-grip');
    await app.waitFor('window.__m.done !== null', { label: 'opaque', timeout: 21000 }).catch(() => {});
    const m = await ev('window.__m');
    if (m.done === null) good = false; else back.push(m);
    console.log(`LEAF-BACK load ${i + 1}: press to opaque ${m.done === null ? 'never' : Math.round(m.done) + ' ms'}, frames ${m.frames}, breeze running at the press ${running}`);
  }

  const rounds = [];
  for (let i = 0; i < 3; i += 1) {
    await stand(1920, 1080, 'lp-big');
    await ev("document.querySelector('.forward-only-editor').focus(); true");
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
    await sleep(2000);
    await ev(KEYS);
    for (let k = 0; k < 120; k += 1) {
      const c = k % 7 === 6 ? ' ' : 'a';
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c, code: c === ' ' ? 'Space' : 'KeyA', windowsVirtualKeyCode: c === ' ' ? 32 : 65 });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c, code: c === ' ' ? 'Space' : 'KeyA', windowsVirtualKeyCode: c === ' ' ? 32 : 65 });
      await sleep(90);
    }
    await sleep(800);
    const m = await ev('window.__k');
    const s = [...m].sort((a, b) => a - b);
    if (m.length < 110) good = false;
    rounds.push(m);
    console.log(`LEAF-TYPING round ${i + 1}: ${m.length} keys, median ${s[Math.floor(s.length / 2)]?.toFixed(1)} ms, p95 ${s[Math.floor(s.length * 0.95)]?.toFixed(1)}, worst ${s[s.length - 1]?.toFixed(1)}, first key ${m[0]?.toFixed(1)}`);
  }
  const all = rounds.flat().sort((a, b) => a - b);
  console.log(`LEAF-TYPING all: ${all.length} keys, median ${all[Math.floor(all.length / 2)]?.toFixed(1)} ms, p95 ${all[Math.floor(all.length * 0.95)]?.toFixed(1)}, worst ${all[all.length - 1]?.toFixed(1)}`);
  return [];
});
const d = back.map((m) => m.done).sort((a, b) => a - b), f = back.map((m) => m.frames).sort((a, b) => a - b);
console.log(`LEAF-BACK all: median ${d.length ? Math.round((d[2] + d[3]) / 2) : 'none'} ms (${d.map(Math.round).join(' ')}), frames ${f.join(' ')}`);
console.log(good ? '\nLEAF-PROOF VERIFY: PASS (the measures were taken; the numbers are the answer)' : '\nLEAF-PROOF VERIFY: FAIL - a measure was not taken');
process.exit(good ? 0 : 1);
