// THE WALK WITH NO MOUSE, SEVEN SMALL MENDS (Fable, Dec 25, 8:55 pm; NOMAD). Nomad, Machina and Flux at 1366, Arbor at 1920. No mouse event is sent, but in T6, which is about the mouse.
//   T1  a list opened from the rail by Enter is reached by Tab and stands: in Flux two buttons of the footer lie between, and Tab on them shut it
//   T2  Bring In on a Board, opened by Enter, is reached by Tab and stands
//   T3  More on a Board, opened by Enter, takes the keyboard: Down, Up and Tab move in it, Esc gives it back to More, a view picked leaves it on More
//   T4  in the A Page window Tab goes round and round in it, both ways
//   T5  Free Write by Enter puts the keyboard in her words: a space typed first is kept. A Page and a script
//   T6  Nomad: a press on the middle of her pinned Page is the pin's, and opens the Page; its options are beside it
//   T7  Nomad: the place she is in shows when the keyboard is on it
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const el = (id, t, text) => ({ id, t, text }), SCRIPT = { v: 1, scenes: [{ id: 's1', heading: el('s1', 'scene', 'INT. SALT HOUSE - NIGHT'), body: [el('a1', 'action', 'Water stands to the third stair.')] }] };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const enter = async (wait = 1100) => { const p = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 }; await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', text: '\r', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(wait); };
    const esc = async (wait = 800) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(wait); };
    const tab = async (shift = false) => { await app.key('Tab', { shift }); await sleep(60); };
    const on = (q) => ev(`!!document.activeElement?.closest?.(${J(q)})`), name = () => ev("(document.activeElement?.getAttribute('aria-label') || document.activeElement?.innerText || document.activeElement?.tagName || '').replace(/\\s+/g, ' ').trim().slice(0, 40)");
    const to = async (q, max = 60, shift = false) => { for (let k = 0; k <= max; k += 1) { if (await on(q)) return k; if (k && await on('.forward-only-editor, .script-sheet')) return -k; await tab(shift); } return -99; };
    const leave = async () => { if (await on('.forward-only-editor, .script-sheet')) await esc(900); };
    const open = async (theme, id) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: `${theme} ${id}`, timeout: 25000 }).catch(() => {}); await sleep(2300); };
    const words = (id) => ev(`window.wrizoFlushNow(), (() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${id}'); return e?.script ? e.script.scenes.flatMap((s) => [s.heading, ...s.body]).map((x) => x.text).join('|') : e?.text ?? null; })()`);
    for (const [theme, W, H] of [['nomad', 1366, 768], ['machina', 1366, 768], ['flux', 1366, 768], ['plateau', 1920, 1000]]) {
      const tag = `[${theme} ${W}]`; await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateDrawer === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Wall'), p = W.wrizoCreateProject('The Ninth Boat', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id); const mk = (id, text, k, o) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-25T00:00:0' + k + '.000Z', source: 'page', ...o });
        mk('kt-1', 'The water had been in the kitchen.', 1, { origin: 'project', projectId: p.id, orderIndex: 0 }); mk('kt-2', 'Another Page.', 2, { origin: 'loose' }); mk('kt-3', '', 3, { origin: 'loose', pageType: 'script', script: ${J(SCRIPT)} }); mk('kt-4', 'Ideas', 4, { origin: 'loose', pageType: 'board', boxes: [{ id: 'b1', kind: 'text', text: 'The harbor', x: 0.2, y: 0.2, w: 0.2, h: 0.12, z: 1, updatedAt: '2026-12-25T00:00:04.000Z' }] });
        for (const id of ['kt-1', 'kt-2', 'kt-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await open(theme, 'kt-1'); await leave(); const a = await to('[data-category="reorg-docs"]'); await enter(); const b = await to('.wz-cascade-panel:not([data-leaving])', 14), stands = await ev("!!document.querySelector('.wz-cascade-panel:not([data-leaving]) [data-onelist]')");
      ok(`${tag} T1 Tab reaches the list she opened from the rail, and it stands`, a >= 0 && b > 0 && stands, { a, b, stands, on: await name() });
      if (theme === 'nomad') {
        await open(theme, 'kt-1'); await leave(); const w = await to('[data-reorg-where]'), look = "(() => { const e = document.querySelector('[data-reorg-where]'), l = e.querySelector('.wz-strip-label'); return getComputedStyle(e).color + getComputedStyle(l).textDecorationLine; })()", lit = await ev(look); await tab(); const dark = await ev(look);
        ok(`${tag} T7 the place she is in shows when the keyboard is on it`, w >= 0 && lit !== dark && /underline/.test(lit), { w, lit, dark });
        await open(theme, 'kt-2'); const pin = "document.querySelector('.wz-reorg-pin')", at = await ev(`(() => { const e = ${pin}; if (!e) return null; const r = e.querySelector('.wz-reorg-box').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, id: e.dataset.reorgPin }; })()`);
        if (at) { await app.mouseMove(at.x + 40, at.y + 4); await sleep(60); await app.mouseMove(at.x, at.y); await sleep(300); const hit = await ev(`!!document.elementFromPoint(${at.x}, ${at.y})?.closest('.wz-reorg-pin')`), more = await ev("(() => { const r = document.querySelector('.wz-reorg-pin-more').getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h?.closest('.wz-reorg-pin-more'); })()"); await app.mouseDown(at.x, at.y); await sleep(90); await app.mouseUp(at.x, at.y); await sleep(1500);
          ok(`${tag} T6 a press on the middle of her pinned Page opens it, and its options are beside it`, hit && more && (await ev('location.hash')).includes(at.id) && !(await ev("!!document.querySelector('.wz-pin-menu')")), { at, hit, more, hash: await ev('location.hash') }); } else ok(`${tag} T6 her pinned Page is found`, false, 'no pin');
      }
      for (const [id, q, end] of [['kt-1', '.forward-only-editor', 'kitchen. Then'], ['kt-3', '.script-sheet', 'stair. Then']]) {
        await open(theme, id); if (id === 'kt-3') { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 }); await sleep(300); }
        await leave(); const f = await to('[data-mode-tab="journal"], [data-mode="journal"], .desk-mode-tab:first-child', 12, true); await enter(1700); const inWords = await on(q); await app.typeKeys(' Then'); await sleep(300); await esc(2600); const got = await words(id);   // out to Draft, where what she wrote is kept
        ok(`${tag} T5 Free Write by the keyboard: it is in her words, and the space typed first is kept (${id === 'kt-1' ? 'a Page' : 'a script'})`, inWords && (got ?? '').includes(end), { f, inWords, got });
      }
      // NOMAD, Dec 26: in Nomad a Board's squares stand round the one floating sign: Tab to it, Enter, and the arrows to the one she wants
      const square = async (id) => { if (theme !== 'nomad') return to(`[data-board-edge="${id}"]`, 50); const n = await to('[data-nomad-one-sign]', 50); if (n < 0) return n; await enter(700); for (let k = 0; k < 12 && !(await on(`[data-sign-of="${id}"]`)); k += 1) { await app.key('ArrowDown'); await sleep(60); } return (await on(`[data-sign-of="${id}"]`)) ? n : -1; };
      await open(theme, 'kt-4'); const br = await square('bring'); await enter(); const p = await to('.wz-tutor-panel', 45), up = await ev("document.querySelector('.wz-tutor-panel')?.dataset.open === 'true'");
      ok(`${tag} T2 Tab reaches Bring In's menu, and it stands`, br >= 0 && p >= 0 && up, { br, p, up, on: await name() });
      await open(theme, 'kt-4'); const m = await to('[data-board-more]', 30); await enter(500); const M = '[data-board-more-menu]', i1 = await on(M), n1 = await name(); await app.key('ArrowDown'); await sleep(80); const i2 = await on(M), n2 = await name(); await tab(); const i3 = await on(M), n3 = await name(); await app.key('ArrowUp'); await app.key('ArrowUp'); await sleep(80); const n4 = await name(); await esc(400); const back = await on('[data-board-more]'); await enter(500); const pick = await name(); await enter(1300); const after = await on('[data-board-more]'), gone = await ev(`!document.querySelector('${M}')`);
      ok(`${tag} T3 More takes the keyboard, moves with it, and gives it back`, m >= 0 && i1 && i2 && i3 && n1 !== n2 && n2 !== n3 && n4 === n1 && back && pick === n1 && after && gone, { m, i1, n1, n2, n3, n4, back, pick, after, gone });
      await open(theme, 'kt-4'); const g = await square('page'); await enter(900); const D = '[data-place-page]', inside = [await on(D)]; for (let k = 0; k < 9; k += 1) { await tab(); inside.push(await on(D)); } for (let k = 0; k < 4; k += 1) { await tab(true); inside.push(await on(D)); }
      ok(`${tag} T4 in the A Page window Tab goes round in it, both ways`, g >= 0 && inside.every(Boolean), { g, inside });
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`KEYS-WALK-2-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
