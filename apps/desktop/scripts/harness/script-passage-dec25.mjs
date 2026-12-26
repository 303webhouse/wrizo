// A PASSAGE OF A SCREENPLAY (Fable, Dec 25; components/script/usePassage.ts). Only the line she was on could be written in, so nothing past its edge could be chosen: three lines could not be cut, a speech could not be typed over.
//   P1  the mouse drawn from one line to another, over the line that is open: they are chosen; Delete takes them out, one Undo brings them back, her caret where she was choosing
//   P2  Shift and a press; Shift and the arrows past a line's edge; Ctrl + A: the whole script
//   P3  a letter takes their place; Enter makes them a break
//   P4  cut, and pasted back where they were: the same lines, element for element; what the clipboard holds is a script's own way of writing them down
//   P5  every line of them made one element, by Ctrl and a number and from the Elements list with the mouse; they stay chosen
//   P6  Search opened and shut again gives them back; a press on a bare part of the app lets them go, and a letter then takes nothing away
//   P8  a few words of one line that is not the open one: they stay chosen, and a letter takes their place
//   P7  begun from the sheet's margin; and off in Free Write, which only goes forward
// Machina and Nomad at 1366. Run: node scripts/harness/script-passage-dec25.mjs (from apps/desktop; Actions or the box).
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
    const drag = async (i, n, j, m) => { await mouse('mouseMoved', 700, 420); await sleep(60); await mouse('mouseMoved', 690, 430); await still(); await pull(await spot(i, n), await spot(j, m)); };
    const key = async (k, { code = k, vk = 0, mod = 0, text, commands } = {}) => { await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod, ...(text ? { text } : {}), ...(commands ? { commands } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod }); await sleep(320); };
    const ctrl = (l, more = {}) => key(l, { code: /\d/.test(l) ? `Digit${l}` : `Key${l.toUpperCase()}`, vk: l.toUpperCase().charCodeAt(0), mod: 2, ...more });
    const lines = () => ev("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => `${e.dataset.type.slice(0, 2)}|${e.textContent.replace(/\\u200b/g, '')}`)");
    // what is seen chosen, as line and letter at each end; and the line open to write in, with its caret
    const seen = () => ev(`(() => { const s = getSelection(), els = [...document.querySelectorAll('.script-sheet .script-el')]; if (!s.rangeCount) return null; const at = (n, o) => { const e = (n.nodeType === 1 ? n : n.parentElement).closest('.script-el'); if (!e) return null; const r = document.createRange(); r.setStart(e, 0); r.setEnd(n, o); return [els.indexOf(e), r.toString().replace(/\\u200b/g, '').length]; }; const g = s.getRangeAt(0); return { from: at(g.startContainer, g.startOffset), to: at(g.endContainer, g.endOffset), none: s.isCollapsed, open: els.findIndex((e) => e.isContentEditable) }; })()`);
    const chose = (s, i, n, j, m) => !!s && !s.none && s.open === -1 && J(s.from) === J([i, n]) && J(s.to) === J([j, m]);
    const caret = (s, i, n) => !!s && s.none && s.open === i && J(s.from) === J([i, n]);

    for (const [theme, name] of [['machina', 'Machina'], ['nomad', 'Nomad']]) {
      try {
        await app.emulateDpr(1, 1366, 768); await ev("location.hash = '#/'; true"); await sleep(200);
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', '${theme}'); true`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
        await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'sp', text: 'INT. KITCHEN - NIGHT', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('sp', { script: ${J(SCRIPT)} }); localStorage.setItem('wrizo-mode-page-sp', 'drafting'); W.wrizoFlushNow(); return true; })()`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
        await ev("location.hash = '#/page/sp'; true"); await soft("document.querySelectorAll('.script-sheet .script-el').length > 10 && !document.querySelector('.wz-splash')", 20000); await sleep(1600);
        const was = await lines();

        await press(4, 3); await drag(1, 4, 5, 2); const c1 = await seen(); await key('Delete', { vk: 46 }); const l1 = await lines(), a1 = await seen(); await ctrl('z'); const u1 = await lines(), b1 = await seen();
        ok(`[${name}] P1 drawn with the mouse over the open line, taken out with Delete, brought back by one Undo`, chose(c1, 1, 4, 5, 2) && l1.length === was.length - 4 && l1[1] === `ac|${was[1].slice(3, 7)}${was[5].slice(5)}` && caret(a1, 1, 4) && J(u1) === J(was) && caret(b1, 5, 2), { c1, l1: l1.slice(0, 3), a1, same: J(u1) === J(was), b1 });

        await press(2, 1); await press(4, 6, true); const c2 = await seen(); await key('Escape', { vk: 27 }); const e2 = await seen();
        await press(3, 0); await key('ArrowUp', { vk: 38, mod: 8 }); await key('ArrowUp', { vk: 38, mod: 8 }); const s2 = await seen(); await ctrl('a'); const all = await seen(); await key('ArrowRight', { vk: 39 }); const r2 = await seen(), last = was.length - 1;
        ok(`[${name}] P2 Shift and a press; Shift and the arrows past the line's edge; Ctrl + A is the whole script`, chose(c2, 2, 1, 4, 6) && caret(e2, 4, 6) && !!s2 && !s2.none && s2.from[0] === 1 && s2.to[0] === 3 && s2.to[1] === 0 && chose(all, 0, 0, last, was[last].length - 3) && caret(r2, last, was[last].length - 3), { c2, e2, s2, all, r2 });

        await drag(2, 0, 3, 6); await key('J', { code: 'KeyJ', vk: 74, mod: 8, text: 'J' }); const l3 = await lines(), a3 = await seen(); await ctrl('z'); await drag(1, 9, 3, 6); await key('Enter', { vk: 13, text: '\r' }); const m3 = await lines(), b3 = await seen(); await ctrl('z'); const u3 = await lines();
        ok(`[${name}] P3 a letter takes their place; Enter makes them a break; each one Undo`, l3.length === was.length - 1 && /^di\|J, she said/.test(l3[2]) && !!a3?.none && a3.open === 2 && a3.from[1] === 1 && m3.length === was.length - 1 && m3[1] === `ac|${was[1].slice(3, 12)}` && caret(b3, 2, 0) && J(u3) === J(was), { l3: l3.slice(1, 4), a3, m3: m3.slice(1, 4), b3, same: J(u3) === J(was) });

        await ev("(() => { window.__got = null; document.addEventListener('copy', (e) => { window.__got = e.clipboardData.getData('text/plain'); }); return true; })()");
        await drag(1, 4, 4, 3); await ctrl('x'); const l4 = await lines(), got = await ev('window.__got');
        await app.cdp('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => null); await ctrl('v', { commands: ['paste'] }); await sleep(300); const p4 = await lines();
        ok(`[${name}] P4 cut, and pasted back where they were: the same lines, element for element`, l4.length === was.length - 3 && got === `${was[1].slice(7)}\n\nMAREN\n${was[3].slice(3)}\n\n${was[4].slice(3, 6)}` && J(p4) === J(was), { l4: l4.slice(0, 3), got, p4: p4.slice(0, 6) });

        await drag(2, 1, 4, 3); await ctrl('2'); const l5 = await lines(), c5 = await seen();
        await ev("(() => { const g = document.querySelector('.wz-sliver-grip'); if (g?.getAttribute('aria-expanded') !== 'true') g?.click(); return true; })()"); await sleep(1100);
        const door = await ev("(() => { const e = document.querySelector('[data-script-element=\"dialogue\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; })()");
        if (door) { await mouse('mouseMoved', ...door); await sleep(300); await mouse('mousePressed', ...door); await sleep(240); await mouse('mouseReleased', ...door); await sleep(400); } const m5 = await lines(), d5 = await seen(); await ctrl('z'); await ctrl('z'); const u5 = await lines();
        ok(`[${name}] P5 every line of them made one element, by keys and from the list with the mouse; they stay chosen`, l5.slice(2, 5).every((l) => l.startsWith('ac|')) && l5[5] === was[5] && chose(c5, 2, 1, 4, 3) && !!door && m5.slice(2, 5).every((l) => l.startsWith('di|')) && !!d5 && !d5.none && d5.open === -1 && J(u5) === J(was), { l5: l5.slice(1, 6), c5, door, m5: m5.slice(1, 6), d5, same: J(u5) === J(was) });
        await ev("(() => { const g = document.querySelector('.wz-sliver-grip'); if (g?.getAttribute('aria-expanded') === 'true') g?.click(); return true; })()"); await sleep(700);

        await drag(1, 4, 5, 2); const c0 = await seen(); await ctrl('f'); const field = await soft("!!document.activeElement?.matches?.('[data-search-q]')", 4000); await key('Escape', { vk: 27 }); await sleep(700); const c6 = await seen();
        const bare = await ev("(() => { for (const y of [600, 500, 400, 700]) for (const x of [1340, 1300, 130, 1200]) { const e = document.elementFromPoint(x, y); if (e && !e.closest('button, a, input, .script-sheet, [role=\"menuitem\"], .wz-tutor-panel, .wz-sliver-panel')) return [x, y]; } return null; })()");
        if (bare) { await mouse('mouseMoved', ...bare); await mouse('mousePressed', ...bare); await mouse('mouseReleased', ...bare); } await sleep(600); const free = await seen(); await app.typeKeys('q'); await sleep(300); const l6 = await lines(); await ctrl('z'); const u6 = await lines();
        ok(`[${name}] P6 Search opened and shut gives them back; a press on a bare part lets them go, and a letter then takes nothing away`, field && chose(c0, 1, 4, 5, 2) && chose(c6, 1, 4, 5, 2) && !!bare && (!free || free.none) && l6.length === was.length && l6.join('').length <= was.join('').length + 1 && J(u6) === J(was), { field, c0, c6, bare, free, l6: l6.length, same: J(u6) === J(was) });

        await press(1, 3); await drag(4, 4, 4, 9); const c8 = await seen(); await key('X', { code: 'KeyX', vk: 88, mod: 8, text: 'X' }); const l8 = await lines(), a8 = await seen(); await ctrl('z'); const u8 = await lines();
        ok(`[${name}] P8 a few words of a line that is not open: they stay chosen, and a letter takes their place`, chose(c8, 4, 4, 4, 9) && l8[4] === `ac|${was[4].slice(3, 7)}X${was[4].slice(12)}` && caret(a8, 4, 5) && J(u8) === J(was), { c8, l8: l8[4], a8, same: J(u8) === J(was) });

        const r7 = await rects(), sheet = await ev("document.querySelector('.script-sheet').getBoundingClientRect().left"); await pull([sheet + 14, r7[1][1] + 8], [sheet + 14, r7[4][1] + 8]); const c7 = await seen(); await key('Escape', { vk: 27 });
        await ev("document.querySelector('[data-mode-key=\"freewrite\"]')?.click(); true"); await sleep(1300); const forward = await ev("document.querySelector('.desk-mode-tab.active')?.dataset.modeKey ?? null"); await drag(1, 4, 3, 3); await key('Delete', { vk: 46 }); const l7 = await lines();
        ok(`[${name}] P7 begun from the sheet's margin; off in Free Write, where nothing is taken out`, !!c7 && !c7.none && c7.open === -1 && c7.from[0] === 1 && c7.to[0] >= 3 && forward === 'freewrite' && l7.length >= was.length && was.every((l) => l7.some((x) => x.slice(3).startsWith(l.slice(3)))), { c7, forward, l7: l7.length });
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { fails += 1; console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`); }
const EXPECTED = 16, pass = !fails && count === EXPECTED;
console.log(`\nSCRIPT-PASSAGE-DEC25 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exitCode = pass ? 0 : 1;
