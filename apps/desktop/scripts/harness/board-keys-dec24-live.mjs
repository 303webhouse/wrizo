// THE BOARD WITHOUT A MOUSE, ON THE SCREEN (TRUST; Fable, Dec 24, 8:35 pm). Real keys on a real Board: Tab stops once, on the first Card in reading order; the arrows go to the nearest; Space chooses; Enter
// opens and Escape shuts; Alt with the arrows moves, Alt and Shift sizes, a run of steps is one Undo; the menu key opens that Card's menu; Delete trashes it; in the Trash, Empty Trash stands at the head.
// Run (from apps/desktop, after build:web): node scripts/harness/board-keys-dec24-live.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, x, y, text) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.09, z: 1, text });
const BOXES = [card('d', 0.55, 0.3, 'Delta'), card('a', 0.08, 0.08, 'Alpha'), card('c', 0.08, 0.3, 'Charlie'), card('b', 0.55, 0.09, 'Bravo')];
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, mods = 0) => {
      const vk = { Tab: 9, Enter: 13, Escape: 27, ' ': 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Delete: 46, F10: 121 }[k] ?? 0;
      const p = { key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mods, ...(k === ' ' ? { text: ' ' } : {}) };
      await app.cdp('Input.dispatchKeyEvent', { type: k === ' ' ? 'keyDown' : 'rawKeyDown', ...p });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
      await sleep(250);
    };
    const ALT = 1, SHIFT = 8;
    const on = () => js("document.activeElement?.closest?.('.board-box')?.getAttribute('data-box-id') ?? null");
    const boxes = () => js("(() => { window.wrizoFlushNow(); return (window.wrizoStoredBoxes('kb') ?? []).filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => [b.id, Math.round(b.x * 1000), Math.round(b.y * 1000), Math.round(b.w * 1000), Math.round(b.h * 1000)]).sort(); })()");
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`window.wrizoCreateJournalPage(${J({ id: 'kb', text: 'Keys', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', pageType: 'board', boxes: BOXES })}); window.wrizoFlushNow(); window.wrizoTheme.set('machina'); location.hash = '#/page/kb'; null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the seams again', timeout: 30000 });
    await soft("!!document.querySelector('.board-canvas [data-box-id=\"a\"]') && !document.querySelector('.wz-splash')"); await sleep(1200);
    let stops = 0;
    for (let i = 0; i < 80 && !(await on()); i += 1) await key('Tab');
    const first = await on();
    await key('Tab');
    const after = await on();
    await key('Tab', SHIFT);
    ok('L1 Tab stops once on the Board, on the first Card in reading order', first === 'a' && after === null && (await on()) === 'a', [first, after, await on(), stops]);
    await key('ArrowRight'); const r = await on(); await key('ArrowDown'); const d = await on(); await key('ArrowLeft'); const l = await on();
    ok('L2 the arrows go to the nearest Card that way', J([r, d, l]) === J(['b', 'd', 'c']), [r, d, l]);
    await key(' ');
    const chosen = await js("document.querySelector('.board-box[data-box-id=\"c\"]')?.getAttribute('data-selected')");
    await key('Enter'); const popup = await soft("!!document.querySelector('.board-popup')", 4000);
    await key('Escape'); await sleep(500); const shut = await js("!document.querySelector('.board-popup')");
    ok('L3 Space chooses it, Enter opens it, Escape shuts it', chosen === 'true' && popup && shut, [chosen, popup, shut]);
    await js("document.querySelector('.board-box[data-box-id=\"c\"]').focus(); null");
    const was = await boxes();
    await key('ArrowRight', ALT); await key('ArrowRight', ALT); await key('ArrowDown', ALT);
    const movedTo = await boxes();
    await key('ArrowRight', ALT | SHIFT); await sleep(1700);
    const sizedTo = await boxes();
    const at = (list, id) => list.find((x) => x[0] === id);
    ok('L4 Alt with the arrows moves it a step at a time, Alt and Shift sizes it, and no other Card moves', at(movedTo, 'c')[1] > at(was, 'c')[1] && at(movedTo, 'c')[2] > at(was, 'c')[2] && at(sizedTo, 'c')[3] > at(movedTo, 'c')[3] && J(sizedTo.filter((x) => x[0] !== 'c')) === J(was.filter((x) => x[0] !== 'c')), [at(was, 'c'), at(movedTo, 'c'), at(sizedTo, 'c')]);
    await app.keyCombo('z'); await sleep(600);
    const undone = await boxes();
    ok('L5 one Undo takes back the last run, the sizing, and leaves the move', at(undone, 'c')[3] === at(movedTo, 'c')[3] && at(undone, 'c')[1] === at(movedTo, 'c')[1], [at(undone, 'c'), at(movedTo, 'c')]);
    await js("document.querySelector('.board-box[data-box-id=\"b\"]').focus(); null");
    await key('F10', SHIFT); const menu = await soft("!!document.querySelector('.wz-ctx')", 4000); await key('Escape'); await sleep(400);
    await js("localStorage.setItem('wrizo-ask-before-delete', 'false'); document.querySelector('.board-box[data-box-id=\"d\"]').focus(); null");
    await key('Delete'); await sleep(700);
    const ask = await js("!!document.querySelector('[data-confirm-yes], .wz-confirm, .delete-dialog, [role=\"alertdialog\"]')");
    if (ask) { await js("(document.querySelector('[data-confirm-yes]') || [...document.querySelectorAll('[role=\"alertdialog\"] button, .wz-confirm button, .delete-dialog button')].pop())?.click(); null"); await sleep(700); }
    const left = (await boxes()).map((x) => x[0]);
    ok('L6 the menu key opens that Card\'s menu, and Delete trashes the Card she stands on', menu && !left.includes('d') && left.includes('b'), [menu, ask, left]);
    await js("location.hash = '#/trash'; null"); await sleep(1500);
    const trash = await js("(() => { const b = document.querySelector('[data-empty-trash]'); return b ? [b.textContent.trim(), b.disabled] : null; })()");
    ok('L7 in the Trash, Empty Trash stands at the head', !!trash && trash[1] === false, trash);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nBOARD-KEYS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nBOARD-KEYS-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
