// SEVERAL CARDS ON THE SHELF AND IN THE TRASH (Fable, Dec 26: VISUAL-B's hand, my lists). Machina at 1366 x 768 and Nomad at 1366 x 625; every press by a real pointer.
//   SS1  the Shelf: three Pages in her hand and a right-click on one: "3 Cards" first and no press, then what a Page's own list offers for several: Add to a Project…, Copy To…, Trash
//   SS2  Trash asks once, with the number; Cancel and Escape leave them in her hand; Trash takes all three and no other
//   SS3  the Trash: the same three: "3 Cards", Restore, Delete for Good
//   SS4  Delete for Good asks with the number, says it cannot be put off ("Don't ask me again" is not there: it always asks), and Escape keeps her hand
//   SS5  Restore brings the three back to the Shelf, words and all, and leaves the fourth in the Trash
//   SS6  Delete for Good, pressed: they are gone from the Trash, after a reload too, and stand nowhere; the fourth is still there
// Red without the join: SS1, SS3 (no list opens). Run: node scripts/harness/several-on-shelf-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_NOMAD: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), LOOKS = [['machina', 1366, 768], ['nomad', 1366, 625]], EXPECTED = 6 * LOOKS.length;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const PAGES = [['h1', 'The heron stood in the drain.'], ['h2', 'Two numbers a night.'], ['h3', 'The rope is new.'], ['h4', 'Nobody argues about a hull.'], ['h5', 'Bread, lamp oil, string.']];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const mouse = (type, x, y, more = {}) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...more });
    const press = async (at, { shift = false, right = false, wait = 380 } = {}) => {
      if (!at) throw new Error('nothing to press'); const m = { modifiers: shift ? 8 : 0, ...(right ? { button: 'right' } : {}) };
      await app.mouseMove(at[0] - 6, at[1] + 4); await sleep(60); await app.mouseMove(at[0], at[1]); await sleep(80);
      await mouse('mousePressed', at[0], at[1], { ...m, buttons: right ? 2 : 1 }); await sleep(80); await mouse('mouseReleased', at[0], at[1], m); await sleep(wait);
    };
    const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 }); await sleep(400); };
    const cards = () => ev("[...document.querySelectorAll('.board-canvas .board-box')].filter((e) => e.getBoundingClientRect().width > 4).map((e) => { const b = e.getBoundingClientRect(); return { said: e.innerText.replace(/\\s+/g, ' '), at: [Math.round(b.left + b.width / 2), Math.round(b.top + b.height * 0.6)] }; })");
    const find = async (words) => (await cards()).find((c) => c.said.includes(words))?.at ?? null;
    const hand = () => ev("document.querySelector('[data-board-hand]')?.getAttribute('data-board-hand') ?? ''");
    const list = () => ev("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"], .wz-ctx .wz-ctx-item')].filter((e, i, all) => all.indexOf(e) === i).map((e) => [e.innerText.trim(), !!e.disabled || e.getAttribute('aria-disabled') === 'true'])");
    const line = (word) => ev(`(() => { const e = [...document.querySelectorAll('.wz-ctx [role="menuitem"], .wz-ctx .wz-ctx-item')].find((x) => x.innerText.trim() === ${J(word)}); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left + 24), Math.round(b.top + b.height / 2)]; })()`);
    const ask = () => ev("(() => { const d = document.querySelector('.wz-delete-dialog'); if (!d) return null; const go = d.querySelector('.wz-delete-go').getBoundingClientRect(), no = d.querySelector('.wz-delete-btn').getBoundingClientRect(); return { title: d.querySelector('.wz-delete-title').textContent, tick: !!d.querySelector('.wz-delete-chk'), go: [Math.round(go.left + go.width / 2), Math.round(go.top + go.height / 2)], no: [Math.round(no.left + no.width / 2), Math.round(no.top + no.height / 2)] }; })()");
    const board = async (route) => { await ev("location.hash = '#/'; null"); await sleep(500); await ev(`location.hash = '${route}'; null`); await until("!!document.querySelector('.board-canvas .board-box')", route, 15000); await sleep(1300); };
    const take = async (words) => { await press(await find(words[0])); for (const w of words.slice(1)) await press(await find(w), { shift: true }); };

    for (const [theme, W, H] of LOOKS) {
      const tag = `[${theme} ${W} x ${H}]`, three = [PAGES[0][1], PAGES[1][1], PAGES[2][1]];
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad-tour', 'done'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
      await ev(`(() => { for (const [id, text] of ${J(PAGES)}) window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + id[1] + '.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return null; })()`); await sleep(2500);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }); await sleep(900);

      await board('#/shelf-board'); await take(three); const held = await hand();
      await press(await find(three[1]), { right: true }); const said = await list();
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} SS1 on the Shelf "3 Cards" heads a list of what several Pages can do, and is no press`, held === '3' && said[0]?.[0] === '3 Cards' && said[0][1] === true && J(said.slice(1)) === J([['Add to a Project…', false], ['Copy To…', false], ['Trash', false]]), { held, said });
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> ok(`${tag} SS1 on the Shelf "3 Notes" heads a list of what several Pages can do, and is no press`, held === '3' && said[0]?.[0] === '3 Notes' && said[0][1] === true && J(said.slice(1)) === J([['Add to a Project…', false], ['Copy To…', false], ['Trash', false]]), { held, said });
      ok(`${tag} SS1 on the Shelf "3 Notes" heads a list of what several Pages can do, and is no press`, held === '3' && said[0]?.[0] === '3 Notes' && said[0][1] === true && J(said.slice(1)) === J([['Add to Project…', false], ['Copy To…', false], ['Trash', false]]), { held, said });

      await press(await line('Trash'), { wait: 500 }); const first = await ask(); await press(first?.no ?? null, { wait: 500 }); const kept = [await hand(), (await cards()).length];
      await press(await find(three[1]), { right: true }); await press(await line('Trash'), { wait: 500 }); const second = await ask(); await esc(); const kept2 = [await ask(), await hand(), (await cards()).length];
      await press(await find(three[1]), { right: true }); await press(await line('Trash'), { wait: 500 }); await press((await ask())?.go ?? null, { wait: 1500 }); const left = (await cards()).map((c) => c.said);
      ok(`${tag} SS2 Trash asks once with the number; Cancel and Escape leave them in her hand; Trash takes the three alone`, /3/.test(first?.title ?? '') && second?.title === first?.title && J(kept) === J(['3', 5]) && J(kept2) === J([null, '3', 5]) && left.length === 2 && !left.some((s) => three.some((w) => s.includes(w))), { first, kept, kept2, left });

      await press(await find(PAGES[3][1]), { right: true }); await press(await line('Trash'), { wait: 500 }); if (await ask()) await press((await ask()).go, { wait: 1200 }); await sleep(1800);   // a fourth, by itself
      await board('#/trash'); await take(three); await press(await find(three[0]), { right: true }); const bin = await list();
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} SS3 in the Trash "3 Cards" heads Restore and Delete for Good`, J(bin) === J([['3 Cards', true], ['Restore', false], ['Delete for Good', false]]), bin);
      ok(`${tag} SS3 in the Trash "3 Notes" heads Restore and Delete for Good`, J(bin) === J([['3 Notes', true], ['Restore', false], ['Delete for Good', false]]), bin);

      await press(await line('Delete for Good'), { wait: 500 }); const last = await ask(); await esc(); const still = [await hand(), (await cards()).length];
      // SUPERSEDED (TUTOR-B; Fable, Dec 27, 5:14 am, the small windows: an ask that is for good says what goes, by kind). As it stood:
      //> ok(`${tag} SS4 Delete for Good asks with the number, offers no "Don't ask me again", and Escape keeps her hand`, last?.title === 'Delete 3 Cards for good?' && last.tick === false && J(still) === J(['3', 4]), { last, still });
      ok(`${tag} SS4 Delete for Good asks with the number, offers no "Don't ask me again", and Escape keeps her hand`, last?.title === 'Delete 3 Pages for good?' && last.tick === false && J(still) === J(['3', 4]), { last, still });

      await press(await find(three[0]), { right: true }); await press(await line('Restore'), { wait: 1600 }); const bin2 = (await cards()).map((c) => c.said); await sleep(1500);
      await board('#/shelf-board'); const home = (await cards()).map((c) => c.said);
      ok(`${tag} SS5 Restore brings the three back to the Shelf with their words, and leaves the fourth in the Trash`, bin2.length === 1 && bin2[0].includes(PAGES[3][1]) && home.length === 4 && three.every((w) => home.some((s) => s.includes(w))), { bin2, home });

      await take(three); await press(await find(three[0]), { right: true }); await press(await line('Trash'), { wait: 500 }); await press((await ask())?.go ?? null, { wait: 2500 });
      await board('#/trash'); await take(three); await press(await find(three[2]), { right: true }); await press(await line('Delete for Good'), { wait: 500 }); await press((await ask())?.go ?? null, { wait: 2600 });
      const bin3 = (await cards()).map((c) => c.said); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }); await sleep(900);
      await board('#/trash'); const bin4 = (await cards()).map((c) => c.said); await board('#/shelf-board'); const home2 = (await cards()).map((c) => c.said);
      ok(`${tag} SS6 Delete for Good, pressed: the three are gone from the Trash, after a reload too, and stand nowhere; the fourth is still there`, [bin3, bin4].every((b) => b.length === 1 && b[0].includes(PAGES[3][1])) && home2.length === 1 && home2[0].includes(PAGES[4][1]), { bin3, bin4, home2 });
    }
  });
} catch (e) { ok('the run ended before its end', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(!fails && count === EXPECTED ? `\nSEVERAL-ON-SHELF-DEC26 VERIFY: PASS (${count} checks)` : `\nSEVERAL-ON-SHELF-DEC26 VERIFY: FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
