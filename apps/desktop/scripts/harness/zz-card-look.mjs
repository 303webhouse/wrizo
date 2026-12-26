// A CARD MOVED AND JOINED BY KEYS (NOMAD's walk with no mouse, find 8; Fable, Dec 25, 11:45 pm). Nomad, Machina and Flux at 1366, Arbor at 1920. The Card is chosen by a press (the arrows that choose one are FIX's); from there on, keys.
//   K1  Alt and the arrows move the chosen Card, with Shift a small step; its size stays; the browser does not go Back; one Undo puts the whole run back
//   K2  it stops at the Board's edge
//   K3  Shift and F10, "Connect To…": the arrows look at the Card that way, Tab at the next as they are read, Shift and Tab at the one before; Enter joins them, once, and the line is put down
//   K4  Escape lets go: nothing is joined, and the Card is still the chosen one
//   K5  with the mouse: right-click, "Connect To…", a press on another Card joins them
//   K6  Enter opens the chosen Card; nothing of the rest while she writes in it, and no "Connect To…" on a Board with one Card
//   K7  Settings' list of keys has them
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : 'frames'); fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.18, h: 0.1, z: 1, updatedAt: AT, sizedByHand: true });
const CARDS = [card('a', 'The harbor', 0.2, 0.08), card('b', 'The bell', 0.45, 0.09), card('c', 'The ninth boat', 0.7, 0.08), card('d', 'The rope', 0.2, 0.26)];
const VK = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Tab: 9, Enter: 13, Escape: 27, F10: 121, z: 90 };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), shot = async (n) => fs.writeFileSync(path.join(FRAMES, `card-${n}.png`), Buffer.from(await app.screenshot(), 'base64'));
    const key = async (k, { alt = false, ctrl = false, shift = false, wait = 130 } = {}) => { const p = { key: k, code: k === 'z' ? 'KeyZ' : k, windowsVirtualKeyCode: VK[k], nativeVirtualKeyCode: VK[k], modifiers: (alt ? 1 : 0) | (ctrl ? 2 : 0) | (shift ? 8 : 0) }; await app.cdp('Input.dispatchKeyEvent', { type: k === 'Enter' ? 'keyDown' : 'rawKeyDown', ...p, ...(k === 'Enter' ? { text: '\r' } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(wait); };
    const mouse = async (x, y, button = 'left') => { await app.mouseMove(x - 14, y + 6); await sleep(60); await app.mouseMove(x, y); await sleep(100); for (const type of ['mousePressed', 'mouseReleased']) { await app.cdp('Input.dispatchMouseEvent', { type, x, y, button, buttons: type === 'mousePressed' ? (button === 'right' ? 2 : 1) : 0, clickCount: 1, pointerType: 'mouse' }); await sleep(80); } await sleep(350); };
    const spot = (id) => ev(`(() => { const r = document.querySelector('.board-box[data-box-id="${id}"]')?.getBoundingClientRect(); return r ? { x: Math.round(r.left + r.width * 0.5), y: Math.round(r.top + r.height * 0.72) } : null; })()`);
    const kept = async (id = 'ck-b') => { await sleep(2300); return ev(`window.wrizoFlushNow(), (window.wrizoStoredBoxes?.('${id}') ?? []).filter((b) => !b.deletedAt)`); };
    const now = () => ev("(() => { const q = document.querySelector('.board-box[data-target=\"true\"]'), s = document.querySelector('.board-box[data-selected=\"true\"]'); return { at: q?.dataset.boxId ?? null, chosen: s?.dataset.boxId ?? null, out: document.querySelector('.board-canvas')?.dataset.threadArmed === 'true', menu: !!document.querySelector('.wz-ctx') }; })()");
    const open = async (id) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id]')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1800); };
    const choose = async (id) => { const p = await spot(id); await mouse(p.x, p.y); if (await ev("!!document.querySelector('.board-popup')")) await key('Escape', { wait: 500 }); return now(); };
    const connect = async () => { await key('F10', { shift: true, wait: 500 }); for (let k = 0; k < 14 && !(await ev("/^Connect To/.test((document.activeElement?.innerText || '').trim())")); k += 1) await key('ArrowDown', { wait: 60 }); const on = await ev("(document.activeElement?.innerText || '').trim()"); await key('Enter', { wait: 400 }); return on; };
    for (const [theme, W, H] of [['nomad', 1366, 768], ['machina', 1366, 768], ['flux', 1366, 768], ['plateau', 1920, 1000]]) {
      const tag = `[${theme} ${W}]`; await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`for (const [id, boxes] of ${J([['ck-b', CARDS], ['ck-one', [CARDS[0]]]])}) window.wrizoCreateJournalPage({ id, text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes }); window.wrizoFlushNow(); true`);
      await open('ck-b'); await choose('b'); await key('F10', { shift: true, wait: 600 }); await shot(`${theme}-1-menu`); await key('Escape', { wait: 400 }); await choose('b'); await connect(); await key('ArrowRight', { wait: 400 }); await shot(`${theme}-2-aimed`); await key('ArrowDown', { wait: 400 }); await key('Enter', { wait: 250 }); await shot(`${theme}-3-joined`); await sleep(1800); await shot(`${theme}-4-after`);
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`ZZ-CARD-LOOK VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
