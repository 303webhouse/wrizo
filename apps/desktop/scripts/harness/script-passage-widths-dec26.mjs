// THE CHOOSING AND THE PASTED LINES STAY WHEN THE WINDOW CHANGES ITS WIDTH (TRUST, Dec 26). Below 640 the screenplay is drawn in another layout, and its sheets are new ones; what was listening on the old sheets heard nothing.
//   W1  at 1366: lines chosen with the mouse, cut and pasted back line for line (the yardstick)
//   W2  the window drawn narrow (620): the same
//   W3  and wide again: the same
// Machina. Run: node scripts/harness/script-passage-widths-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const ROWS = [['scene', 'INT. KITCHEN - NIGHT'], ...Array.from({ length: 5 }, (_, k) => [['action', `(${k}) Water on the floor, and the lamp turned low.`], ['character', ['MAREN', 'TOBIAS'][k % 2]], ['dialogue', `Eleven, she said. (${k})`]]).flat()];
const SCRIPT = { v: 1, scenes: [{ id: 'sp-0', heading: { id: 'sp-0', t: 'scene', text: ROWS[0][1] }, body: ROWS.slice(1).map(([t, text], i) => ({ id: `sp-${i + 1}`, t, text })) }] };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const mouse = (type, x, y, { held = false, shift = false } = {}) => app.cdp('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: type === 'mouseMoved' && !held ? 'none' : 'left', buttons: held || type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, modifiers: shift ? 8 : 0 });
    const rects = () => ev("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })");
    // where a letter of a line stands on the screen
    const spot = (i, n) => ev(`(() => { const e = [...document.querySelectorAll('.script-sheet .script-el')][${i}], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let left = ${n}, t = w.nextNode(); while (t && left > t.length) { left -= t.length; t = w.nextNode(); } const g = document.createRange(); g.setStart(t, Math.min(left, t.length)); g.collapse(true); const r = g.getClientRects()[0] ?? e.getBoundingClientRect(); return [r.left, r.top + r.height / 2]; })()`);
    const press = async (i, n, shift = false) => { const [x, y] = await spot(i, n); await mouse('mouseMoved', x, y, { shift }); await mouse('mousePressed', x, y, { shift }); await mouse('mouseReleased', x, y, { shift }); await sleep(260); };
    const pull = async ([x0, y0], [x1, y1]) => { await mouse('mouseMoved', x0, y0); await sleep(40); await mouse('mousePressed', x0, y0); for (let k = 1; k <= 8; k += 1) { await mouse('mouseMoved', x0 + ((x1 - x0) * k) / 8, y0 + ((y1 - y0) * k) / 8, { held: true }); await sleep(24); } await mouse('mouseReleased', x1, y1); await sleep(320); };
    // (a menu opened or shut moves the sheet, and one that went away as she wrote comes back, or lets the sheet go back, as the mouse moves: a line is pressed only once the mouse has moved and the sheet stands still)
    const still = async () => { let last = '', same = 0; for (let k = 0; k < 40 && same < 4; k += 1) { const at = await ev("JSON.stringify([...document.querySelectorAll('.script-sheet .script-el')].slice(0, 2).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width]; }))"); same = at === last ? same + 1 : 0; last = at; await sleep(80); } };
    const drag = async (i, n, j, m) => { await mouse('mouseMoved', 300, 420); await sleep(60); await mouse('mouseMoved', 290, 430); await still(); await pull(await spot(i, n), await spot(j, m)); };
    const key = async (k, { code = k, vk = 0, mod = 0, text, commands } = {}) => { await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod, ...(text ? { text } : {}), ...(commands ? { commands } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod }); await sleep(320); };
    const ctrl = (l, more = {}) => key(l, { code: /\d/.test(l) ? `Digit${l}` : `Key${l.toUpperCase()}`, vk: l.toUpperCase().charCodeAt(0), mod: 2, ...more });
    const lines = () => ev("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => `${e.dataset.type.slice(0, 2)}|${e.textContent.replace(/\\u200b/g, '')}`)");
    // what is seen chosen, as line and letter at each end; and the line open to write in, with its caret
    const seen = () => ev(`(() => { const s = getSelection(), els = [...document.querySelectorAll('.script-sheet .script-el')]; if (!s.rangeCount) return null; const at = (n, o) => { const e = (n.nodeType === 1 ? n : n.parentElement).closest('.script-el'); if (!e) return null; const r = document.createRange(); r.setStart(e, 0); r.setEnd(n, o); return [els.indexOf(e), r.toString().replace(/\\u200b/g, '').length]; }; const g = s.getRangeAt(0); return { from: at(g.startContainer, g.startOffset), to: at(g.endContainer, g.endOffset), none: s.isCollapsed, open: els.findIndex((e) => e.isContentEditable) }; })()`);
    const chose = (s, i, n, j, m) => !!s && !s.none && s.open === -1 && J(s.from) === J([i, n]) && J(s.to) === J([j, m]);
    const caret = (s, i, n) => !!s && s.none && s.open === i && J(s.from) === J([i, n]);

    try {
        await app.emulateDpr(1, 1366, 768); await ev("location.hash = '#/'; true"); await sleep(200);
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', '${theme}'); true`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
        await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'sp', text: 'INT. KITCHEN - NIGHT', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('sp', { script: ${J(SCRIPT)} }); localStorage.setItem('wrizo-mode-page-sp', 'drafting'); W.wrizoFlushNow(); return true; })()`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
        await ev("location.hash = '#/page/sp'; true"); await soft("document.querySelectorAll('.script-sheet .script-el').length > 10 && !document.querySelector('.wz-splash')", 20000); await sleep(1600);
        await app.cdp('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => null);
        for (const [W, step] of [[1366, 'W1 at 1366'], [620, 'W2 drawn narrow, 620'], [1366, 'W3 wide again']]) {
          try {
            await app.emulateDpr(1, W, 768); await sleep(1500);
            await ev("document.querySelector('.script-sheet')?.scrollIntoView({ block: 'start' }); true"); await sleep(400);
            const was = await lines();
            await press(4, 3); await drag(1, 4, 4, 3); const c = await seen();
            await ev("(() => { window.__got = null; document.addEventListener('copy', (e) => { window.__got = e.clipboardData.getData('text/plain'); }, { once: true }); return true; })()");
            await ctrl('x'); await sleep(300); const cut = await lines();
            await ctrl('v', { commands: ['paste'] }); await sleep(600); const back = await lines();
            ok(step + ": lines are chosen with the mouse over the open line, cut, and pasted back line for line", chose(c, 1, 4, 4, 3) && cut.length === was.length - 3 && back.length === was.length, { c, was: was.length, cut: cut.length, back: back.length, got: await ev("window.__got") });
          } catch (e) { ok(step + " ran", false, String((e && e.message) || e).slice(0, 700)); }
        }
      } catch (e) { ok("the fixture ran", false, String((e && e.message) || e).slice(0, 700)); }
  });
} catch (e) { ok("the run", false, String((e && e.stack) || e).slice(0, 700)); }
console.log(fails ? "SCRIPT-PASSAGE-WIDTHS VERIFY: FAIL - " + fails + " of " + count : "SCRIPT-PASSAGE-WIDTHS VERIFY: PASS - " + count + " of " + count);
process.exit(fails ? 1 : 0);
