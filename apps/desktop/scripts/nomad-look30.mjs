// LOOK ONLY, never joined (NOMAD, Dec 30): frames and measures for Nick's list of this morning
import fs from 'node:fs'; import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = path.join(process.env.RUNNER_TEMP || '.', 'suite', 'frames'); fs.mkdirSync(FRAMES, { recursive: true });
export async function run(fn, before = '') {
  const { withHarness } = await import('./runtime-verify.mjs'); const { rooms } = await import('./frames/nomad-land-frames.mjs'); const { menuAt } = await import('./menu-at.mjs');
  await withHarness(async (app) => {
    if (before) await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: before });
    const ev = (js) => app.evalJs(js), k = { app, ev, menuAt, rooms };
    k.shot = async (n) => { const p = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 84 }); fs.writeFileSync(path.join(FRAMES, `${n}.jpg`), Buffer.from(p.data, 'base64')); };
    k.go = async (id, { theme = 'nomad', tone = 'light', mode = 'drafting' } = {}) => { await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.desk-frame')", { label: id, timeout: 25000 }).catch(() => {}); if (theme === 'nomad') { await ev(`document.documentElement.setAttribute('data-room', '${tone}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${tone === 'light' ? 'day' : 'night'}'`, { label: 'land', timeout: 15000 }).catch(() => {}); } await sleep(1500); };
    k.at = async (q) => ev(`(() => { for (const e of document.querySelectorAll(${J(q)})) { const r = e.getBoundingClientRect(); if (r.width > 2) return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; } return null; })()`);
    k.press = async (q, wait = 900, button = 'left') => { const p = typeof q === 'string' ? await k.at(q) : q; if (!p) return false; await app.mouseMove(p[0] - 14, p[1] + 8); await sleep(60); await app.mouseMove(...p); await sleep(90); if (button === 'left') { await app.mouseDown(...p); await sleep(70); await app.mouseUp(...p); } else for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button, clickCount: 1, pointerType: 'mouse' }); await sleep(wait); return true; };
    k.pull = async (to) => { const p = await k.at('[data-nomad-one-sign]'); await app.mouseMove(...p); await app.mouseDown(...p); for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(p[0] + ((to[0] - p[0]) * i) / 8), y: Math.round(p[1] + ((to[1] - p[1]) * i) / 8), button: 'left', buttons: 1 }); await sleep(25); } await app.mouseUp(...to); await sleep(500); };
    k.box = (q) => ev(`[...document.querySelectorAll(${J(q)})].filter((e) => e.getClientRects().length).slice(0, 12).map((e) => { const r = e.getBoundingClientRect(); return [(e.dataset.signOf || e.getAttribute('aria-label') || e.className || '').toString().slice(0, 24), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; })`);
    k.say = (n, v) => console.log(`P ${n} ${J(v)}`);
    await fn(k);
  });
}
