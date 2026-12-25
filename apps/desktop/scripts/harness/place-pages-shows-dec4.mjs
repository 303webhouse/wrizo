// A PAGE SHE PLACES FROM THE BOARD'S FRONT MENU SHOWS ON THE BOARD AT ONCE, AND STAYS (found Dec 4 by board-takes-room's red run). The picker wrote the pin into the store
// only: the open Board drew nothing, and the next save of the open Board wrote its own cards back over it. Read live in the redesign with a real pointer:
//   P1  the chosen Page's card is on the Board as soon as the picker shuts
//   P2  after she then adds a Card (the Board saves), both are in what is stored
//   P3  after a reload, the placed card is still on the Board
// Run (from apps/desktop): node scripts/harness/place-pages-shows-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

for (const theme of ['machina', 'plateau', 'flux']) {
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (find) => {
      const p = await ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200);
      return true;
    };
    const item = (re) => `[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-item-btn')].find((e) => e.getClientRects().length && ${re}.test(e.textContent.trim()))`;
    const pins = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'pp-b'); const live = (e?.boxes || []).filter((b) => !b.deletedAt); return { pins: live.filter((b) => b.kind === 'page-pin' && b.entryId === 'pp-p').map((b) => b.id), cards: live.filter((b) => b.kind === 'text').length }; })()");
    const onBoard = (id) => ev(`!!document.querySelector('.board-canvas .board-box[data-box-id=${J(id || 'none')}]')`);
    const arrive = async () => {
      // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
      //> await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-grip') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }).catch(() => {});
      await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-board-strip]') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }).catch(() => {});
      if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
      await sleep(1500);
    };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev("window.wrizoCreateJournalPage({ id: 'pp-b', text: 'Plot board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.5, y: 0.02, w: 0.2, h: 0.08, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoCreateJournalPage({ id: 'pp-p', text: 'The flood scene', createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null");
    await ev("location.hash = '#/page/pp-b'");
    await arrive();
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");

    // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
    //> const open = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press("document.querySelector('.wz-sliver-grip')");
    //> const picker = open && await press(item('/Filed|Existing|^Place Pages/'));
    const open = true;
    const picker = await press("document.querySelector('[data-board-edge=\"page\"]')");
    const chose = picker && await press("[...document.querySelectorAll('.board-dest-row')].find((e) => /The flood scene/.test(e.textContent))");
    await sleep(600);
    const stored = await pins();
    const id = stored.pins[0];
    ok(`P1 [${theme}] the placed Page's card is on the Board at once`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day') && chose && !!id && await onBoard(id), { worn, open, picker, chose, stored });

    // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
    //> const added = await press(item('/^Add Card$/i'));
    const added = await press("document.querySelector('[data-board-edge=\"card\"]')");
    await ev("document.querySelector('.board-popup-done')?.click(); null");
    await sleep(3200);   // past the Board's own 2 s save
    const after = await pins();
    ok(`P2 [${theme}] after she adds a Card, the placed Page is still stored beside it`, added && after.pins.length === 1 && after.cards === 2, { added, after });

    await app.reload();
    await arrive();
    const kept = await pins();
    ok(`P3 [${theme}] after a reload the placed card is still on the Board`, kept.pins.length === 1 && await onBoard(kept.pins[0]), kept);
  }); } catch (e) { ok(`HARNESS [${theme}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`\nPLACE-PAGES-SHOWS-DEC4 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
