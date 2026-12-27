// WHAT THE THREE CHECKS OF NOMAD'S SKY SHARE (NOMAD, Dec 26; scripts/harness/nomad-sky-dec26.mjs, nomad-steps-dec26.mjs, nomad-turn-dec26.mjs): a writer with one Page in a Project, the app's clock set to an hour, her writing and her hand.
import fs from 'node:fs';
import path from 'node:path';
const J = JSON.stringify;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : process.env.WS_FRAMES || null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
export function tally(name) {
  let count = 0, fails = 0;
  return {
    ok: (what, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1100)}`}`); },
    end: (expected) => { const bad = fails > 0 || count !== expected; console.log(`${name} VERIFY: ${bad ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${expected} expected`); process.exitCode = bad ? 1 : 0; },
  };
}
/** `n` words of a sentence, over and over. */
export const say = (n, line) => { const w = line.split(' '); return Array.from({ length: n }, (_, i) => w[i % w.length]).join(' '); };
export const HARBOR = 'the harbor lay still and a boat went by the harbor wall';
export const PLAIN = 'and then it was the same as it had been for them';
// the app's clock, moved to the minute the check names and running on from there, also over a reload (set back at each one, a later press of hers looked earlier than the one before); every pen stroke on any canvas counted from the first
const CLOCK = "(() => { const at = Number(localStorage.getItem('zz-minute') ?? NaN), set = Number(localStorage.getItem('zz-set')); if (!Number.isFinite(at) || !set) return; const R = Date, n = new R(set), off = new R(n.getFullYear(), n.getMonth(), n.getDate(), Math.floor(at / 60), at % 60).getTime() - n.getTime(); window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; })();";
const PENS = "(() => { window.__pens = 0; for (const k of ['drawImage', 'putImageData', 'fillRect']) { const was = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (...a) { window.__pens += 1; return was.apply(this, a); }; } })();";
/** The brightest of the few points round each place, on the painted land. */
export const LIGHT = (pts) => `(() => { const c = document.querySelector('.nomad-land-back:not(.nomad-land-was)'), k = c.width / innerWidth, x = c.getContext('2d', { willReadFrequently: true }); return ${J(pts)}.map(([a, b]) => { const d = x.getImageData(Math.round(a * k) - 2, Math.round(b * k) - 2, 5, 5).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i + 1]); return m; }); })()`;
/** Her words' ink against what lies behind them, from the Page's top to 84 percent of the window: the land, and the marks of her walk upon it. */
export const INK = `(() => { const c = document.querySelector('.nomad-land-back:not(.nomad-land-was)'), s = document.querySelector('.nomad-prints'), pg = document.querySelector('.mode-page'), ed = document.querySelector('.forward-only-editor'); if (!c || !pg || !ed) return null; const p = pg.getBoundingClientRect(), e = ed.getBoundingClientRect(), k = c.width / innerWidth;
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b), ink = getComputedStyle(ed).color.match(/[\\d.]+/g).slice(0, 3).map(Number), li = L(...ink);
  const x = Math.round(e.left * k), w = Math.round(e.width * k), y = Math.round((p.top + 40) * k), h = Math.round(innerHeight * 0.84 * k) - y, t = document.createElement('canvas'); t.width = w; t.height = h; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, -x, -y); if (s && s.width > 2) g.drawImage(s, -x, -y);
  const d = g.getImageData(0, 0, w, h).data, out = []; for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const o = (j * w + i) * 4, lb = L(d[o], d[o + 1], d[o + 2]); out.push((Math.max(li, lb) + 0.05) / (Math.min(li, lb) + 0.05)); }
  out.sort((a, b) => a - b); return { worst: Math.round(out[Math.floor(out.length / 1000)] * 100) / 100, middle: Math.round(out[out.length >> 1] * 100) / 100, ink }; })()`;

export async function kit(app) {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `${CLOCK}${PENS}` });
  const ev = (js) => app.evalJs(js);
  const me = {
    ev,
    shot: async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); },
    /** (The clock is set before anything is made: a Page made at the real hour was newer than every later copy of it.) A writer with one Page of `text`, another of six hundred plain words, her goal, and nothing before. */
    start: async (W, H, { text, goal = { n: 250, unit: 'words' }, transition = false, theme = 'nomad', off = false }) => {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('zz-minute', '1260'); localStorage.setItem('zz-set', '${Date.now()}'); localStorage.setItem('wrizo-theme','${theme}'); Storage.prototype.setItem = () => {}; null`);   // (her settings are written once more as the app goes: what was switched off came back)
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'nk', text: ${J(text)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 }); W.wrizoPatchEntry('nk', { pageSettings: { menuType: 'story', name: 'One' } }); W.wrizoCreateJournalPage({ id: 'nk2', text: ${J(say(600, PLAIN))}, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', shelved: true }); W.wrizoSetWritingGoal(${J(goal)}); localStorage.setItem('wrizo-mode-page-nk2', 'drafting'); localStorage.setItem('wrizo-mode-page-nk', 'drafting'); W.wrizoFlushNow();
        const prefs = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'), at = '2026-04-01T00:00:00.000Z'; delete prefs.themeCustom; delete prefs.flourishOff; if (${transition}) prefs.themeCustom = { at, nomad: { transition: 'on' }, fieldAt: { nomad: at } }; if (${off}) prefs.flourishOff = { nomad: true, at }; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(prefs)); return true; })()`);
    },
    /** Her Page in a room, as it is when she comes back to it: the land laid, the first reading made. */
    go: async (room, minute = room === 'dark' ? 1260 : 720) => {
      const stood = await ev("localStorage.getItem('zz-minute')"); await ev(`localStorage.setItem('zz-minute', '${minute}'); ${stood === String(minute) ? '' : `localStorage.setItem('zz-set', '${Date.now()}');`} history.replaceState(null, '', '/?reorg=1#/page/nk'); null`); await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }); await sleep(600);
      await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 25000 }); await sleep(1800);
    },
    until: async (expr, ms = 9000, every = 60) => { const t = Date.now(); let v = null; while (Date.now() - t < ms) { v = await ev(expr); if (v) break; await sleep(every); } return v; },
    toEnd: () => ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"),
    /** Many words at once, as she would have written them; her pause begins here. */
    write: async (t) => { await me.toEnd(); await app.cdp('Input.insertText', { text: ` ${t}` }); },
    /** Letters under her fingers, one every `each` ms; `look` is asked after every one. */
    letters: async (t, each = 45, look = null) => { const seen = []; for (const ch of t) { await app.typeKeys(ch); await sleep(each); if (look) seen.push(await ev(look)); } return seen; },
    /** Her hand moves off the words, to somewhere nothing stands. */
    away: async () => { const w = await ev('innerWidth'); await app.mouseMove(Math.round(w / 2) - 30, 320); await sleep(60); await app.mouseMove(Math.round(w / 2), 340); await sleep(350); },
    /** The bars and the menus' signs are faded while she writes, and take no press until her hand has moved. */
    wake: async () => { const w = await ev('innerWidth'); for (const [x, y] of [[0.52, 34], [0.5, 18], [0.48, 10]]) { await app.mouseMove(Math.round(w * x), y); await sleep(60); } await sleep(700); },
    press: async (x, y) => { await app.mouseMove(x, y); await sleep(60); await app.mouseDown(x, y); await sleep(90); await app.mouseUp(x, y); await sleep(250); },
    /** What her Page keeps, as it is stored. */
    kept: () => ev("(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'nk'); return e?.pageSettings?.nomadSky?.goals ?? []; })()"),
  };
  return me;
}
