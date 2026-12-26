// A PROBE (not a check): the Connect list opened by a Board's right-click, in Arbor and Machina. What fades it, and how it looks.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const FRAMES = process.env.WS_FRAMES || '.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { for (const [id, text] of [['p1', 'Low Water'], ['p2', 'The Quay']]) window.wrizoCreateJournalPage({ id, text, source: 'page', origin: 'loose', projectId: null, createdAt: ${J(AT)} });
    window.wrizoCreateJournalPage({ id: 'cb', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: ${J(AT)}, boxes: [{ id: 'c1', kind: 'text', text: 'A Card', x: 0.1, y: 0.1, w: 0.18, h: 0.1, z: 1 }] }); window.wrizoFlushNow(); return true; })()`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!window.wrizoTheme", { label: 'the app', timeout: 30000 });
  for (const theme of ['machina', 'plateau']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(900);
    await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/cb'; null"); await sleep(2000);
    const p = await ev("(() => { const r = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.8 }; })()");
    await app.mouseMove(p.x, p.y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1, pointerType: 'mouse' }); await sleep(500);
    await ev("[...document.querySelectorAll('.wz-ctx-item')].find((b) => b.textContent.trim() === 'Connect Page')?.setAttribute('data-x', ''); null");
    const i = await ev("(() => { const e = document.querySelector('[data-x]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    if (i) { await app.mouseMove(i.x, i.y); await app.mouseDown(i.x, i.y); await app.mouseUp(i.x, i.y); }
    for (const wait of [300, 1500, 3000]) {
      await sleep(wait === 300 ? 300 : wait - 300);
      console.log(`LIST ${theme} after ${wait} ` + J(await ev("(() => { const l = document.querySelector('[data-top-connect-list]'); if (!l) return null; const chain = []; let o = 1; for (let n = l; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); const v = parseFloat(c.opacity); if (v < 1) chain.push([String(n.className).slice(0, 40), v]); o *= v; } const r = l.getBoundingClientRect(); return { opacity: o, chain, at: [r.left, r.top, r.width, r.height].map(Math.round), receded: document.querySelector('[data-chrome-receded]')?.getAttribute('data-chrome-receded') }; })()")));
    }
    fs.writeFileSync(path.join(FRAMES, `connect-${theme}.png`), Buffer.from(await app.screenshot(), 'base64'));
    await app.key('Escape'); await sleep(400);
  }
});
console.log('PROBE done');
