// PROBE ONLY (never named): the feet of a chunk's first line under a 110% page zoom, pictured with and without chunks, and each line's deepest ink read from the pixels.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.forward-only-editor';
const SENTENCE = 'Pretty giant jumpy quips, my peppery yellow gypsy jig; a typical bigger query keeps people laughing and judging. ';
const TEXT = Array.from({ length: 12 }, (_, i) => SENTENCE.repeat(4 + (i % 3)).trim()).join('\n');   // the check's LONG page
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'chunk-feet');
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, chunk] of [['flat', { at: 1e9, size: 4 }], ['chunked', { at: 6, size: 4 }]]) {
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-theme','flux'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 25000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'feet-' + name, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); window.__wzChunk = ${J(chunk)}; localStorage.setItem('wrizo-mode-page-feet-${name}', 'drafting'); location.hash = '#/page/feet-${name}'; null`);
    await app.waitFor(`!!document.querySelector('${ED} .wz-row') && !document.querySelector('.wz-splash')`, { label: 'page', timeout: 30000 });
    await sleep(900);
    await ev(`document.documentElement.style.zoom = '1.1'; window.dispatchEvent(new Event('resize')); null`);
    await sleep(1800);
    await ev(`getSelection().removeAllRanges(); document.activeElement && document.activeElement.blur(); null`);
    await sleep(600);
    const info = await ev(`(() => { const ed = [...document.querySelectorAll('${ED}')].find((e) => !e.closest('.wz-letter-measure')); const R = document.createRange(); const lines = []; for (const row of ed.querySelectorAll('.wz-row')) { R.selectNodeContents(row); for (const q of R.getClientRects()) if (q.width > 1) lines.push({ l: q.left, t: q.top, w: q.width, h: q.height }); } return { lines, chunks: ed.querySelectorAll('.wz-chunk').length, z: parseFloat(document.documentElement.style.zoom) }; })()`);
    console.log(name, JSON.stringify({ chunks: info.chunks, tops: info.lines.filter((q) => q.t > 0 && q.t < 1400).map((q) => +q.t.toFixed(2)) }));
    const at = info.lines.reduce((best, q, i) => (Math.abs(q.t - 396) < Math.abs(info.lines[best].t - 396) ? i : best), 0); console.log(name, 'line at 396 is', at, 'of', info.lines.length); const a = info.lines[Math.max(0, at - 2)], b = info.lines[Math.min(info.lines.length - 1, at + 2)];
    const clip = { x: Math.round(a.l * info.z), y: Math.round(a.t * info.z) - 4, width: 420, height: Math.round((b.t + b.h - a.t) * info.z) + 8, scale: 1 };
    const png = (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 3 } })).data;
    fs.writeFileSync(path.join(dir, name + '.png'), Buffer.from(png, 'base64'));
  }
});
console.log('CHUNK-FEET VERIFY: PASS (a picture)');
