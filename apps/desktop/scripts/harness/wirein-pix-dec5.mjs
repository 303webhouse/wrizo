// PROBE, NEVER MERGE: would she SEE the vignette or the grain go, in Wire In? The screen is held still (no animation, no passing words, no block cursor) and photographed as it is, twice (the noise),
// then without the vignette, without the grain and without both. Each picture is compared pixel by pixel with the first.
import { inflateSync } from 'node:zlib';
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const png = (buf) => {
  let at = 8, w = 0, h = 0, type = 0; const idat = [];
  while (at < buf.length) { const len = buf.readUInt32BE(at), name = buf.toString('ascii', at + 4, at + 8), d = buf.subarray(at + 8, at + 8 + len); at += 12 + len;
    if (name === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; if (d[8] !== 8 || (type !== 2 && type !== 6)) throw new Error('png kind ' + d[8] + '/' + type); }
    if (name === 'IDAT') idat.push(d); }
  const n = type === 6 ? 4 : 3, row = w * n, raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y += 1) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x += 1) {
      const v = raw[y * (row + 1) + 1 + x], a = x >= n ? px[y * row + x - n] : 0, b = y ? px[(y - 1) * row + x] : 0, c = x >= n && y ? px[(y - 1) * row + x - n] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      px[y * row + x] = (v + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0)) & 255;
    }
  }
  return { w, h, n, px };
};
const diff = (a, b) => {
  let any = 0, over3 = 0, over8 = 0, max = 0;
  for (let i = 0; i < a.w * a.h; i += 1) { let d = 0; for (let k = 0; k < 3; k += 1) d = Math.max(d, Math.abs(a.px[i * a.n + k] - b.px[i * b.n + k])); if (d) any += 1; if (d > 3) over3 += 1; if (d > 8) over8 += 1; if (d > max) max = d; }
  const pct = (v) => ((100 * v) / (a.w * a.h)).toFixed(3) + '%';
  return { max, any: pct(any), over3: pct(over3), over8: pct(over8) };
};
const VOCAB = 'the writer kept going past midnight and a quiet river ran under window of room where she had left her coat'.split(' ');
const TEXT = Array.from({ length: 40 }, (_, i) => Array.from({ length: 30 }, (__, j) => VOCAB[(i * 5 + j * 7) % VOCAB.length]).join(' ')).join('\n');
let good = true;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  for (const [vw, vh] of [[2560, 1440], [1366, 768]]) {
    await app.emulateDpr(1, vw, vh);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','flux'); true");
    await app.reload();
    await app.waitFor('!!window.wrizoCreateJournalPage', { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage({ id: 'px', text: ${JSON.stringify(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-px', 'journal'); history.replaceState(null, '', '/#/page/px'); null`);
    await app.reload();
    await app.waitFor("document.documentElement.hasAttribute('data-flux3-jacked') && !document.querySelector('.wz-splash')", { label: 'Wire In', timeout: 60000 });
    await sleep(6000);
    await app.mouseMove(vw - 8, vh - 8);
    await ev("(() => { const s = document.createElement('style'); s.textContent = '*, *::before, *::after{ animation:none !important; transition:none !important; caret-color:transparent !important } .flux-block-caret, .flux3-nudge, .flux3-exit-line, .flux3-leave-x, .flux3-prompt-btn, .flux3-burst, .flux3-pop{ visibility:hidden !important }'; document.head.appendChild(s); document.getAnimations().forEach((a) => a.cancel()); const t = document.createElement('style'); t.id = 'px-take'; document.head.appendChild(t); return true; })()");
    await sleep(2500);
    const shot = async (css) => { await ev(`document.getElementById('px-take').textContent = ${JSON.stringify(css)}; null`); await sleep(700); return png(Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
    const V = 'html body::after{ box-shadow:none !important; }', G = 'html body::before{ display:none !important; }';
    const base = await shot('');
    for (const [name, css] of [['as it is, again', ''], ['without the vignette', V], ['without the grain', G], ['without both', V + G]]) {
      const d = diff(base, await shot(css));
      console.log(`PIX ${base.w}x${base.h} ${name}: largest step ${d.max} of 255 | pixels changed ${d.any}, by more than 3: ${d.over3}, more than 8: ${d.over8}`);
    }
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.hasAttribute('data-flux3-jacked'), getComputedStyle(document.body, '::before').display, getComputedStyle(document.body, '::after').boxShadow]");
    if (worn[0] !== 'flux' || !worn[1] || worn[2] !== 'none' || worn[3] !== 'none') { good = false; console.log(`PIX-BAD stood ${worn}`); }
  }
  return [];
});
console.log(good ? '\nWIREIN-PIX-DEC5 VERIFY: PASS (the pictures were compared; the numbers are the answer)' : '\nWIREIN-PIX-DEC5 VERIFY: FAIL - a picture was not taken as asked');
process.exit(good ? 0 : 1);
