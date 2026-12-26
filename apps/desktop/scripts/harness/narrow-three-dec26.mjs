// THREE SMALL THINGS IN A NARROW WINDOW (MOBILE-B; Fable, Dec 25, 11:50 pm; the L120 walk's 3, 4 and 5). Under 1100 px the settings popover shuts with Escape and with a press elsewhere (S1-S4);
// a Board keeps a way to add a Card once it has its first (C1-C3); and "⋯ more" is out from under the gear (M1-M4).
// Run (from apps/desktop, after build:web): node scripts/harness/narrow-three-dec26.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 11;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1000, 700);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: 's1', text: 'The log of the keeper\\nNight one. Forty ships went out past the light and forty came home, and I wrote the number down.', createdAt: now, origin: 'loose', source: 'page', pageType: 'manuscript' });
      window.wrizoCreateJournalPage({ id: 'b1', text: '', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.08, z: 1, text: 'Her brother' }], createdAt: now, origin: 'loose', source: 'page' });
      window.wrizoCreateJournalPage({ id: 'b0', text: '', pageType: 'board', boxes: [], createdAt: now, origin: 'loose', source: 'page' });
      localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);

    const open = async (w, h, hash, ready) => {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'; null"); await sleep(500);
      await ev(`location.hash = '${hash}'; null`);
      await soft(`!!document.querySelector('${ready}') && !document.querySelector('.wz-splash')`, 30000);
      await sleep(1500);
    };
    const mid = (sel) => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; })()`);
    const press = async (sel) => { const at = typeof sel === 'string' ? await mid(sel) : sel; if (!at) return false; await app.mouseMove(at[0], at[1]); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1, buttons: type === 'mousePressed' ? 1 : 0 }); await sleep(350); return true; };
    const panels = () => ev("document.querySelectorAll('.mode-gear-wrap .mode-settings').length");
    const esc = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' }); await sleep(350); };

    // THE SETTINGS
    await open(1000, 700, '#/page/s1', '.forward-only-editor');
    await press('.mode-gear');
    const first = await panels();
    await esc();
    const afterEsc = await panels();
    ok('S1 Escape shuts the settings, and the gear has the keys again', first > 0 && afterEsc === 0 && (await ev("!!document.activeElement && document.activeElement.classList.contains('mode-gear')")), { first, afterEsc });
    if (await panels() === 0) await press('.mode-gear');
    const before = await panels();
    await press([40, 650]);
    ok('S2 a press elsewhere shuts them', before > 0 && (await panels()) === 0, { before, after: await panels() });
    if (await panels() === 0) await press('.mode-gear');
    await press('.mode-gear-wrap .mode-settings h4');
    ok('S3 a press inside them leaves them open', (await panels()) > 0, await panels());
    await press('.mode-gear');
    ok('S4 the gear still shuts them', (await panels()) === 0, await panels());

    // THE BOARD'S NEXT CARD
    const cards = () => ev("document.querySelectorAll('.board-canvas .board-box').length");
    const NEW = '[data-narrow-new-card]';
    await open(1000, 700, '#/page/b1', '.board-canvas');
    const had = await cards();
    const stands = !!(await mid(NEW));
    if (stands) await press(NEW);
    await sleep(600);
    const has = await cards();
    ok('C1 a narrow Board with a Card has a New Card button, and it makes the next one', had === 1 && stands && has === 2, { had, stands, has });
    await open(1000, 700, '#/page/b0', '.board-canvas');
    ok('C2 an empty Board shows its own doors and no second button', !!(await mid('[data-beginnings="board"]')) && !(await mid(NEW)), { doors: !!(await mid('[data-beginnings="board"]')), button: !!(await mid(NEW)) });
    await open(1366, 768, '#/page/b1', '.board-canvas');
    ok('C3 at 1366 the desk has its Tools and not this button', (await ev("!!document.querySelector('.desk-frame')")) && !(await mid(NEW)));

    // "⋯ more" AND THE GEAR
    for (const [n, w, h] of [[1, 480, 800], [2, 600, 800], [3, 800, 900], [4, 900, 700]]) {
      await open(w, h, '#/page/s1', '.forward-only-editor');
      const got = await ev(`(() => {
        const more = document.querySelector('.mode-bar .mode-tmore'), gear = document.querySelector('.mode-gear');
        if (!more || !gear) return null;
        const a = more.getBoundingClientRect(), b = gear.getBoundingClientRect();
        const over = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return { over, more: [a.left, a.right, a.top].map(Math.round), gear: [b.left, b.right, b.top].map(Math.round), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      })()`);
      ok(`M${n} at ${w} "⋯ more" is clear of the gear and nothing scrolls sideways`, !!got && !got.over && got.more[1] <= w && got.sideways <= 1, got);
    }
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nNARROW-THREE-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
