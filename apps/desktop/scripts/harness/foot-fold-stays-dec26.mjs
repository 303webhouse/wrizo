// A ROW AT THE FOOT OF THE TEXT MENU STAYS UNDER HER POINTER (Fable, Dec 26). Its inside opens above it ("folds in the foot open upward"); where the menu is taller than its room (every laptop) there was no room above, so the row itself went down
// by all that opened, and "Style Guide" stood under its own settings, 122 px from where she had pressed it. The menu scrolls by as much now.
//   FF1..FF4  Machina, Arbor, Flux, Nomad at 1366 x 625: each row of the foot pressed open and shut again: it moves 2 px at most (or what opened, taller than the room over the row, begins at the menu's top), and what opened begins inside the menu
//   FF5  in a tall window (2560 x 1250) every row stays too, and the two short ones open with nothing scrolled
//   FF6  the mutant: the scroll taken back, the row stands where it went before: more than 60 px down
// Red without it: FF1..FF4. Run: node scripts/harness/foot-fold-stays-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_NOMAD: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const LOOKS = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    await app.emulateDpr(1, 1366, 625); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-mode-page-e0', 'drafting'); null"); await ready();
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('A Paper', 'academic');
      ['Introduction', 'Body 1'].forEach((name, i) => { W.wrizoCreateJournalPage({ id: 'e' + i, text: i ? 'One reason.' : 'The wall was a promise.', createdAt: '2026-04-01T00:00:0' + i + '.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); W.wrizoPatchEntry('e' + i, { pageSettings: { menuType: 'paper', name } }); });
      W.wrizoFlushNow(); return null; })()`); await sleep(2500); await ready();
    const menu = async (theme, w, h) => {
      await app.emulateDpr(1, w, h); await ev(`window.wrizoTheme.set('${theme}'); null`); await sleep(1200); await ev("location.hash = '#/page/e0'; null"); await until("!!document.querySelector('.forward-only-editor')", 'her Page', 30000); await sleep(900);
      if (!(await ev("!!document.querySelector('[data-text-foot]') && document.querySelector('[data-text-foot]').getBoundingClientRect().width > 0"))) await ev("window.wrizoOpenMenuAt('text'); null");
      await until("!!document.querySelector('[data-text-foot]') && document.querySelector('[data-text-foot]').getBoundingClientRect().width > 0", 'the Text menu'); await sleep(800);
    };
    const at = (k) => `document.querySelector('[data-text-foot] [data-text-fold="${k}"]')`;
    const top = (k) => ev(`Math.round(${at(k)}.getBoundingClientRect().top)`);
    // each row of the foot by itself: where it stands, where it stands open, where what opened begins within the menu, and where it stands shut again
    const walk = async () => {
      const rows = [];
      for (const k of await ev("[...document.querySelectorAll('[data-text-foot] > .reorg-foot-fold > [data-text-fold], [data-text-foot] > * > .reorg-foot-fold > [data-text-fold]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.dataset.textFold)")) {
        await ev(`${at(k)}.scrollIntoView({ block: 'nearest' }); null`); await sleep(120);
        const was = await top(k); await ev(`${at(k)}.click(); null`); await sleep(350);
        // SUCCESSOR (Fable, Dec 26, 3:11: the row stays under her pointer and the menu scrolls by what does not fit, which is the rule; the menu's height is read with the rest). The two as they stood, verbatim:
        //> const open = await top(k), inside = await ev(`(() => { const b = document.querySelector('[data-text-fold-body="${k}"]'), m = b.closest('.wz-drawer-body'), r = b.getBoundingClientRect(); return [Math.round(r.top - m.getBoundingClientRect().top), Math.round(r.height), Math.round(m.scrollTop)]; })()`);
        const open = await top(k), inside = await ev(`(() => { const b = document.querySelector('[data-text-fold-body="${k}"]'), m = b.closest('.wz-drawer-body'), r = b.getBoundingClientRect(); return [Math.round(r.top - m.getBoundingClientRect().top), Math.round(r.height), Math.round(m.scrollTop), Math.round(m.scrollHeight - m.clientHeight)]; })()`);
        await ev(`${at(k)}.click(); null`); await sleep(350);
        rows.push({ k, was, open, inside, shut: await top(k) });
      }
      return rows;
    };
    // (where what opens is taller than all the room over the row, it begins at the menu's own top and the row goes down by the rest; shut, a row stays where it was pressed)
    const stays = (rows) => rows.length >= 3 && rows.every((r) => (Math.abs(r.open - r.was) <= 2 || (r.open > r.was && r.inside[0] <= 2)) && Math.abs(r.shut - r.open) <= 2 && r.inside[0] >= 0 && r.inside[1] > 20);
    let n = 0;
    for (const [theme, look] of LOOKS) { await menu(theme, 1366, 625); const rows = await walk(); n += 1; ok(`FF${n} ${look} at 1366 by 625: a row of the foot stays where she pressed it, open and shut, and what it opens begins inside the menu`, stays(rows), rows); }
    await menu('machina', 2560, 1250); const tall = await walk();
    //> ok('FF5 in a tall window every row stays, and the two short ones open with nothing scrolled', stays(tall) && tall.every((r) => r.open === r.was) && tall.filter((r) => ['styleguide', 'more'].includes(r.k)).every((r) => r.inside[2] === 0), tall);
    // SUCCESSOR (FIX; Nick, Dec 30: "all under a Settings drop down" - what Settings holds stands under its row, so at the window's foot the row goes up by that much). The old line, verbatim:
    //> ok('FF5 in a tall window every row stays, and the two short ones scroll only by what does not fit', stays(tall) && tall.every((r) => r.open === r.was) && tall.filter((r) => ['styleguide', 'more'].includes(r.k)).every((r) => Math.abs(r.inside[2] - Math.max(0, r.inside[3])) <= 2), tall);
    const drop = (r) => r.k === 'settings' && Math.abs((r.was - r.open) - r.inside[1]) <= 2 && Math.abs(r.shut - r.was) <= 2 && r.inside[0] >= 0 && r.inside[1] > 20;
    ok('FF5 in a tall window every row stays but Settings, a drop-down that goes up by exactly what it holds under it and comes back; the two short ones scroll only by what does not fit', tall.length >= 3 && tall.some(drop) && tall.every((r) => drop(r) || (Math.abs(r.open - r.was) <= 2 && r.open === r.was && Math.abs(r.shut - r.open) <= 2 && r.inside[0] >= 0 && r.inside[1] > 20)) && tall.filter((r) => ['styleguide', 'more'].includes(r.k)).every((r) => Math.abs(r.inside[2] - Math.max(0, r.inside[3])) <= 2), tall);
    await menu('machina', 1366, 625); await ev(`${at('styleguide')}.scrollIntoView({ block: 'nearest' }); null`); await sleep(120);
    const from = await ev(`(() => { const m = ${at('styleguide')}.closest('.wz-drawer-body'); return [Math.round(${at('styleguide')}.getBoundingClientRect().top), m.scrollTop]; })()`);
    await ev(`${at('styleguide')}.click(); null`); await sleep(350); await ev(`${at('styleguide')}.closest('.wz-drawer-body').scrollTop = ${from[1]}; null`); await sleep(120);
    const went = (await top('styleguide')) - from[0];
    ok('FF6 (mutant) with the scroll taken back the row stands far under where she pressed it', went > 60, { went });
  });
} catch (e) { ok('the run ended before its end', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(!fails && count === EXPECTED ? `\nFOOT-FOLD-STAYS-DEC26 VERIFY: PASS (${count} checks)` : `\nFOOT-FOLD-STAYS-DEC26 VERIFY: FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
