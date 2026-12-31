// NOMAD'S ONE FLOATING SIGN ON A BOARD (Fable, Dec 26, 5:41 pm: "Then the Board"; the brief, 8: "the same glyph with the Board's own signs"). Nick, Dec 26, 6:02 pm: yes; Fable, 6:05 pm, 6. By hand, at 2560 x 1250 and 1366 x 768.
//   B1  one sign stands and the Board's two strips do not; the sign is off the rail, the top row and the zoom
//   B2  pressed the first time nothing opens by itself: the Board's six tools stand on its left and Bring In and Feedback on its right, with their names, whole in the window
//   B3  Card makes a Card; Line and Draw light the sign, and a press on it ends them; Bring In and Feedback open the right menu, the signs stay, a press on the sign shuts both, and the next press brings that menu back
//   B4  a Card pulled from its sign onto the Board lands where it is let go
//   B5  on a Map the Map's own strip stands, and the sign has what comes in and what is said back
//   B6  in another look the two strips stand and no floating sign
// (NOMAD, Dec 30: "whole in the window" is no longer asked: the signs keep their places round the sign wherever she puts it, and their names are said, not drawn; Nick, 6:49 and 6:53 am)
// Run (from apps/desktop): node scripts/harness/nomad-one-sign-board-dec26.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_ACCOUNT_FOLD: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 10, checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 1000))); };
const AT = '2026-04-01T00:00:00.000Z', card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: AT, ...extra });
const PLOT = [card('b1', 'The bell stops', 0.04, 0.05), card('b2', 'Eleven hulls', 0.3, 0.05)], MAP = [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, card('m1', 'Varn', 0.12, 0.2, { cardKind: 'place' })];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    let W = 2560, H = 1250;
    const key = async (k, vk, wait = 350, mod = 0) => { const p = { key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mod, ...(k === 'Enter' ? { text: '\r' } : {}) }; for (const type of [k === 'Enter' ? 'keyDown' : 'rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, ...p }); await sleep(wait); };
    const wake = async () => { for (const [x, y] of [[0.52, 34], [0.5, 18], [0.48, 10]]) { await app.mouseMove(Math.round(W * x), y); await sleep(60); } await sleep(650); };
    const at = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'); if (!e) return null; const r = e.getBoundingClientRect(), p = [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)], h = document.elementFromPoint(...p); return h && (h === e || e.contains(h)) ? p : [...p, 'covered']; })()`);
    const press = async (sel, wait = 900) => { const p = await at(sel); if (!p || p[2]) return false; await app.mouseMove(p[0] - 12, p[1] + 6); await sleep(60); await app.mouseMove(p[0], p[1]); await sleep(100); await app.mouseDown(p[0], p[1]); await sleep(90); await app.mouseUp(p[0], p[1]); await sleep(wait); return true; };
    const drag = async (from, to) => { await app.mouseMove(...from); await sleep(80); await app.mouseDown(...from); await sleep(60); for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from[0] + (to[0] - from[0]) * i / 8, y: from[1] + (to[1] - from[1]) * i / 8, button: 'left', buttons: 1 }); await sleep(30); } await app.mouseUp(...to); await sleep(500); };
    const look = () => ev(`(() => { const box = (e) => { const r = e?.getBoundingClientRect(); return r && r.width > 3 ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null; }, seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', meets = (a, b) => !!a && !!b && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
      const s = document.querySelector('[data-nomad-one-sign]'), b = seen(s) ? box(s) : null, signs = [...document.querySelectorAll('[data-sign-of]')].map((e) => ({ id: e.dataset.signOf, side: e.dataset.side, name: e.getAttribute('aria-label') ?? '', ring: box(e), mark: getComputedStyle(e.querySelector('i')).webkitMaskImage !== 'none' }));
      return { sign: b, on: s?.dataset.on === 'true', chrome: ['.reorg-top', '.desk-frame-strip', '.board-zoom', '[data-map-tools]'].filter((q) => meets(b, box(document.querySelector(q)))), signs, bad: signs.filter((q) => !q.ring || !q.name || !q.mark).map((q) => q.id), strips: ['.wz-edge-left', '.wz-edge-right'].filter((q) => seen(document.querySelector(q))).length, map: seen(document.querySelector('[data-map-tools]')), back: box(document.querySelector('.wz-tutor-panel[data-open="true"]')), cards: document.querySelectorAll('.board-box').length, pop: seen(document.querySelector('.board-popup')) }; })()`);
    const begin = async (room, theme = 'nomad') => {
      await app.emulateDpr(1, W, H); await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage && !!window.wrizoCreateProject", 25000); await sleep(1300);
      await ev(`(() => { const W = window, w = W.wrizoCreateProject('World', 'creative'); for (const [id, text, boxes] of ${J([['ob-plot', 'Plot', PLOT], ['ob-map', 'Map', MAP]])}) W.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: w.id, boxes }); W.wrizoFlushNow(); return true; })()`);
      await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); if (theme === 'nomad') { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); } await ev("location.hash = '#/page/ob-plot'; null"); await soft("!!document.querySelector('.board-canvas .board-box')"); await sleep(2200); await wake();
    };
    const pick = async (id, wait = 1000) => { if (!(await look()).signs.length) await press('[data-nomad-one-sign]', 700); return press(`[data-sign-of="${id}"]`, wait); };
    for (const [w0, h0, room] of [[2560, 1250, 'dark'], [1366, 768, 'light']]) {
      W = w0; H = h0; const tag = `[${W} x ${H}]`; await begin(room); const rest = await look(); await shot(`board-${W}-${room}-rest`);
      ok(`${tag} B1 one sign, the Board's two strips gone, clear of the rail, the top row and the zoom`, !!rest.sign && rest.strips === 0 && rest.chrome.length === 0 && rest.cards === 2, rest);
      await press('[data-nomad-one-sign]'); const arc = await look(); await shot(`board-${W}-${room}-pressed`); const ids = (side) => arc.signs.filter((s) => s.side === side).map((s) => s.id).join(' ');
      ok(`${tag} B2 pressed, the six tools on its left, Bring In and Feedback on its right, each with its name`, ids('left') === 'card line draw picture page preset' && ids('right') === 'bring feedback' && arc.bad.length === 0 && !arc.back && !arc.on, arc);
      const line = [await pick('line'), (await look()).on]; await press('[data-nomad-one-sign]', 700); line.push((await look()).on); const draw = [await pick('draw', 1500), (await look()).on]; await press('[data-nomad-one-sign]', 1200); draw.push((await look()).on);
      const right = []; for (const id of ['bring', 'feedback']) { const there = await pick(id, 1300), o = await look(); if (id === 'bring') await shot(`board-${W}-${room}-bring`); await press('[data-nomad-one-sign]', 1000); const z = await look(); await press('[data-nomad-one-sign]', 1300); const again = await look(); await press('[data-nomad-one-sign]', 1000); right.push([id, there, !!o.back, o.on, !!o.sign && o.signs.length === 8, !z.back && !z.on && !z.signs.length, !!again.back && again.signs.length === 8]); }
      const made = [await pick('card', 1500)], after = await look(); made.push(after.cards, after.pop); await key('Escape', 27, 500); await key('Escape', 27, 500);
      ok(`${tag} B3 Card makes a Card; Line and Draw light the sign and a press on it ends them; Bring In and Feedback open the right menu and a press shuts it`, J(line) === '[true,true,false]' && J(draw) === '[true,true,false]' && right.every((r) => r.slice(1).every(Boolean)) && made[0] && made[1] === 3, { line, draw, right, made });
      if (W === 2560) {
        const was = await look(); await press('[data-nomad-one-sign]', 700); const from = await at('[data-sign-of="card"]'), to = [Math.round(W * 0.45), Math.round(H * 0.6)];
        await app.cdp('Input.setInterceptDrags', { enabled: true }); const got = app.waitEvent('Input.dragIntercepted', 4000).catch(() => null);
        await app.mouseMove(from[0], from[1]); await sleep(80); await app.mouseDown(from[0], from[1]); await sleep(60); for (let i = 1; i <= 5; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from[0] - i * 8, y: from[1] - i * 4, button: 'left', buttons: 1 }); await sleep(40); } const caught = await got, data = caught?.data ?? caught?.params?.data ?? null;
        if (data) { for (const type of ['dragEnter', 'dragOver', 'drop']) { await app.cdp('Input.dispatchDragEvent', { type, x: to[0], y: to[1], data }); await sleep(120); } } await app.mouseUp(...to); await app.cdp('Input.setInterceptDrags', { enabled: false }); await sleep(1300);
        const now = await look(), where = await ev("[...document.querySelectorAll('.board-box')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; })"); await key('Escape', 27, 500);
        ok(`${tag} B4 a Card pulled from its sign lands where it is let go`, !!data && now.cards === was.cards + 1 && where.some((r) => to[0] >= r[0] - 12 && to[0] <= r[2] + 12 && to[1] >= r[1] - 12 && to[1] <= r[3] + 12), { data: !!data, was: was.cards, now: now.cards, to, where });
        await ev("location.hash = '#/page/ob-map'; null"); await sleep(2600); await wake(); const map = await look(); await press('[data-nomad-one-sign]', 800); const two = await look(); await shot(`board-${W}-${room}-map`);
        ok(`${tag} B5 on a Map its own strip stands, and the sign has Bring In and Feedback`, map.map && !!map.sign && map.chrome.length === 0 && two.signs.map((s) => s.id).join(' ') === 'bring feedback' && two.bad.length === 0, { map, two: two.signs });
        await begin(room, 'machina'); const off = await look(); await shot(`board-${W}-${room}-off`); ok(`${tag} B6 in Machina the two strips stand and no floating sign`, !off.sign && off.strips === 2, off);
      }
    }
    ok('B0 (premise) the Board was drawn at both sizes', checks.length === 9, checks.length);
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 400)); }
const good = checks.filter(Boolean).length, all = good === checks.length && checks.length === EXPECTED;
console.log(`NOMAD-ONE-SIGN-BOARD-DEC26 VERIFY: ${all ? 'PASS' : 'FAIL'} - ${good} of ${checks.length}, ${EXPECTED} expected`);
process.exit(all ? 0 : 1);
