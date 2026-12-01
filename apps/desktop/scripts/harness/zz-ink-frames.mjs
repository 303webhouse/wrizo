// PROBE (never for a train): draws in the margins with a real pen and prints small JPEG frames as base64. Exits 1 so Actions keeps the output.
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = Array.from({ length: 40 }, (_, i) => `Line ${i + 1}: the writer kept going past midnight and a quiet river ran under the window.`).join('\n');
const G = `(() => { const R = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }; return { page: R('.mode-page'), scroll: R('.mode-scroll'), sheet: R('.wz-ink-sheet') }; })()`;

async function stroke(app, pts) {
  const ev = (type, p) => app.cdp('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen', force: type === 'mouseReleased' ? 0 : 0.6 });
  await ev('mousePressed', pts[0]);
  for (let i = 1; i < pts.length; i += 1) await ev('mouseMoved', pts[i]);
  await ev('mouseReleased', pts[pts.length - 1]);
  await sleep(350);
}
const line = (a, b, wob = 0, n = 14) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * 9) * wob]; });
async function frame(app, name, w, h) {
  const s = (await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 60, clip: { x: 0, y: 0, width: w, height: h, scale: 1000 / w } })).data;
  for (let i = 0; i < s.length; i += 4000) console.log(`FRAME ${name} ${s.slice(i, i + 4000)}`);
}

await withHarness(async (app) => {
  let n = 0;
  for (const [theme, w, h] of [['plateau', 1920, 1080], ['flux', 1366, 768]]) {
    n += 1;
    const id = `ifr-${n}`;
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
    await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
    await app.waitFor('!!window.wrizoTheme', { label: 'theme', timeout: 20000 });
    await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'page', timeout: 20000 });
    await sleep(900);
    const tab = async (m) => { await app.evalJs(`document.querySelector('.reorg-top .desk-mode-tab[data-mode-key="${m}"]')?.click(); null`); await sleep(1500); };
    const top = async () => { await app.evalJs("document.querySelector('.mode-scroll').scrollTop = 0; null"); await sleep(700); };
    await tab('draft');
    await app.evalJs("(() => { const g = document.querySelector('.wz-sliver-grip'); if (g && g.getAttribute('aria-expanded') !== 'true') g.click(); return null; })()");
    await sleep(500);
    await app.evalJs("document.querySelector('#wz-sliver-tab-ink')?.click(); null");
    await sleep(1200);
    await top();
    const g = await app.evalJs(G);
    const midY = (g.scroll.t + g.scroll.b) / 2;
    await stroke(app, line([g.page.l + 8, midY - 60], [g.sheet.l - 10, midY - 20], 14));                 // left margin
    await stroke(app, line([g.sheet.r + 10, midY + 10], [g.page.r - 14, midY + 40], 12));                // right margin
    await stroke(app, line([g.sheet.l + g.sheet.w * 0.55, g.page.t + 30], [g.sheet.l + g.sheet.w * 0.9, g.page.t + 40], 9));   // top margin
    await stroke(app, line([g.sheet.l + g.sheet.w * 0.3, midY + 80], [g.page.l + 6, midY + 120], 4));    // from the column out to the edge
    await stroke(app, line([g.sheet.l + g.sheet.w * 0.6, g.scroll.t + 30], [g.sheet.r + (g.page.r - g.sheet.r) * 0.5, g.page.t + 14], 3));   // from the words up into the corner
    console.log(`INFO ${theme} ${JSON.stringify(g)}`);
    await frame(app, `${theme}-draft`, w, h);
    await app.evalJs("document.querySelector('.mode-scroll').scrollTop = 120; null"); await sleep(700);
    await frame(app, `${theme}-scrolled`, w, h);
    await top();
    await tab('freewrite');
    await app.evalJs("(() => { const sc = document.querySelector('.mode-scroll'); sc.scrollTop = 0; return null; })()"); await sleep(900);
    await frame(app, `${theme}-freewrite`, w, h);
  }
});
console.log('\nZZ-FRAMES VERIFY: FAIL - probe only');
process.exit(1);
