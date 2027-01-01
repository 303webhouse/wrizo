// A HAND FOR NOMAD'S CHECKS (NOMAD, Dec 30): a fresh app with a Page, Boards and a Project in it, any look, any window (`d`: how much the window is enlarged; Nick reads at 2048 x 1152 and 1.25), a press, a pull with the button held, and what stands where.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
/** `fn(k)` on a running app; `lines` is how many lines it must say. */
export async function hand(name, lines, fn) {
  const { withHarness } = await import('./runtime-verify.mjs'), { rooms } = await import('./frames/nomad-land-frames.mjs');
  let n = 0, bad = 0; const ok = (what, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
  try {
    await withHarness(async (app) => {
      const ev = (js) => app.evalJs(js), k = { app, ev, ok, W: 0, H: 0 };
      k.shot = async (f) => { if (!FRAMES) return; const p = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 84 }); fs.writeFileSync(path.join(FRAMES, `${f}.jpg`), Buffer.from(p.data, 'base64')); };
      k.window = async (W, H, d = 1) => { k.W = W; k.H = H; await app.emulateDpr(d, W, H); };
      k.fresh = () => rooms(app);
      k.go = async (id, { theme = 'nomad', tone = 'light', mode = 'drafting' } = {}) => {
        await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.desk-frame')", { label: id, timeout: 25000 }).catch(() => {});
        // SUCCESSOR (FIX, Dec 31): the app knows the rooms light and dark only. Asked for 'night' it went by the clock, so night checks passed from 19:00 to 05:30 and failed by day. The old line, verbatim:
        //> if (theme === 'nomad') { await ev(`document.documentElement.setAttribute('data-room', '${tone}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${tone === 'light' ? 'day' : 'night'}'`, { label: 'the land', timeout: 15000 }).catch(() => {}); await app.waitFor("!!document.querySelector('[data-nomad-one-sign]')", { label: 'the sign', timeout: 8000 }).catch(() => {}); } await sleep(900);
        if (theme === 'nomad') { await ev(`document.documentElement.setAttribute('data-room', '${tone === 'light' ? 'light' : 'dark'}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${tone === 'light' ? 'day' : 'night'}'`, { label: 'the land', timeout: 15000 }).catch(() => {}); await app.waitFor("!!document.querySelector('[data-nomad-one-sign]')", { label: 'the sign', timeout: 8000 }).catch(() => {}); } await sleep(900);
      };
      k.at = (q) => ev(`(() => { for (const e of document.querySelectorAll(${J(q)})) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.right > 0) return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; } return null; })()`);
      k.press = async (q, wait = 800, button = 'left') => { const p = typeof q === 'string' ? await k.at(q) : q; if (!p) return false; await app.mouseMove(p[0] - 14, p[1] + 8); await sleep(50); await app.mouseMove(...p); await sleep(90); if (button === 'left') { await app.mouseDown(...p); await sleep(80); await app.mouseUp(...p); } else for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button, clickCount: 1, pointerType: 'mouse' }); await sleep(wait); return true; };
      k.pull = async (q, to) => { const p = await k.at(q); await app.mouseMove(...p); await sleep(60); await app.mouseDown(...p); for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(p[0] + ((to[0] - p[0]) * i) / 8), y: Math.round(p[1] + ((to[1] - p[1]) * i) / 8), button: 'left', buttons: 1 }); await sleep(25); } await app.mouseUp(...to); await sleep(450); };
      k.key = async (key, code, vk, mod = 0, wait = 300) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mod }); await sleep(wait); };
      await fn(k);
    });
  } catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 400)); }
  console.log(`${name} VERIFY: ${bad || n !== lines ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, ${lines} expected`); process.exitCode = bad || n !== lines ? 1 : 0;
}
