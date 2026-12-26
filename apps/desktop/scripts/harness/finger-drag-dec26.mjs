// A CARD DRAGGED BY A FINGER (Fable, Dec 26, 8:08: a tablet writer could not move a Card in Nomad; the browser took the finger on its words for a scroll). All four looks at 1366, touch emulated.
//   F1  held a moment (with the small tremor of a real finger) and dragged, a Card goes with her finger; one Undo puts it back
//   F2  a quick swipe over a Card moves no Card
//   F3  with a second Card added by a long press, a drag moves both
//   F4  a Card of many words (in Nomad it can scroll a little): held, it goes with the finger; a swipe over its words still scrolls them where they can
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 600)}`}`); };
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.18, h: 0.09, z: 1, updatedAt: AT, sizedByHand: true });
const CARDS = [card('a', 'The harbor', 0.08, 0.04), card('b', 'The bell that rang twice in the night and woke nobody at all', 0.36, 0.04), card('c', 'The ninth boat', 0.64, 0.04)];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const touch = (type, pts) => app.cdp('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const finger = async (p, dx, dy, { hold = 900, step = 40 } = {}) => {
      await touch('touchStart', [{ x: p.x, y: p.y }]);
      if (hold) { await sleep(hold / 2); await touch('touchMove', [{ x: p.x + 2, y: p.y + 1 }]); await sleep(hold / 2); }
      for (let i = 1; i <= 8; i += 1) { await touch('touchMove', [{ x: p.x + (dx * i) / 8, y: p.y + (dy * i) / 8 }]); await sleep(hold ? step : 14); }
      await touch('touchEnd', []); await sleep(800);
    };
    const spot = (id) => ev(`(() => { const r = document.querySelector('.board-canvas .board-box[data-box-id="${id}"]')?.getBoundingClientRect(); return r ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height - 14, 40)) } : null; })()`);
    const stored = async () => { await sleep(2300); return ev("window.wrizoFlushNow(), (window.wrizoStoredBoxes?.('fb') ?? []).filter((b) => !b.deletedAt)"); };
    const by = (list, id) => list.find((b) => b.id === id);
    for (const [theme, W, H] of [['nomad', 1366, 768], ['machina', 1366, 768], ['flux', 1366, 768], ['plateau', 1366, 768]]) {
      const tag = `[${theme} ${W}]`;
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'fb', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(CARDS)} }); window.wrizoFlushNow(); true`);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/fb'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id]')", { label: 'board', timeout: 25000 }); await sleep(2200);
      await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      const s0 = await stored(); await finger(await spot('b'), 0, 170); const s1 = await stored();
      await ev('document.activeElement?.blur?.(); null'); await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, modifiers: 2 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, modifiers: 2 }); await sleep(600); const s2 = await stored();
      ok(`${tag} F1 held and dragged by a finger, a Card goes with it, and one Undo puts it back`, !!by(s1, 'b') && by(s1, 'b').y - by(s0, 'b').y > 0.09 && Math.abs(by(s2, 'b').y - by(s0, 'b').y) < 0.002, { from: by(s0, 'b')?.y, to: by(s1, 'b')?.y, back: by(s2, 'b')?.y });
      await finger(await spot('c'), 0, 150, { hold: 0 }); const s3 = await stored();
      ok(`${tag} F2 a quick swipe over a Card moves none`, ['a', 'b', 'c'].every((id) => by(s3, id).x === by(s2, id).x && by(s3, id).y === by(s2, id).y), { before: s2.map((b) => [b.id, b.y]), after: s3.map((b) => [b.id, b.y]) });
      const a = await spot('a'); await touch('touchStart', [a]); await sleep(70); await touch('touchEnd', []); await sleep(600);
      const c = await spot('c'); await touch('touchStart', [c]); await sleep(900); await touch('touchEnd', []); await sleep(600);
      const s4 = await stored(); await finger(await spot('a'), 0, 170); const s5 = await stored();
      ok(`${tag} F3 a second Card added by a long press, a drag moves both`, ['a', 'c'].every((id) => by(s5, id).y - by(s4, id).y > 0.09) && by(s5, 'b').y === by(s4, 'b').y, { moved: ['a', 'b', 'c'].map((id) => [id, by(s5, id).y - by(s4, id).y]) });
      await ev(`window.wrizoCreateJournalPage({ id: 'fl', text: 'Long', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J([card('d', 'The tide came in. '.repeat(40), 0.3, 0.03)])} }); window.wrizoFlushNow(); true`);
      await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false, maxTouchPoints: 1 });
      await ev("history.replaceState(null, '', '/?reorg=1#/page/fl'); null"); await app.reload(); await app.waitFor("!!document.querySelector('.board-box[data-box-id=\"d\"]')", { label: 'long', timeout: 25000 }); await sleep(2200);
      await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      const words = () => ev("(() => { const t = document.querySelector('.board-box[data-box-id=\"d\"] > .board-text'), r = t.getBoundingClientRect(); return { top: Math.round(r.top), can: t.scrollHeight > t.clientHeight && getComputedStyle(t).overflowY !== 'hidden', at: t.scrollTop, p: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 60) } }; })()");
      const w0 = await words(); await finger(w0.p, 0, -30, { hold: 0 }); const w1 = await words(); await finger(w1.p, 60, 90); const w2 = await words();
      ok(`${tag} F4 a Card of many words goes with a held finger, and a swipe still scrolls its words where they can`, w2.top - w1.top > 50 && w1.top === w0.top && (!w0.can || w1.at > w0.at), { w0, w1, w2 });
      await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false, maxTouchPoints: 1 });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`FINGER-DRAG-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
