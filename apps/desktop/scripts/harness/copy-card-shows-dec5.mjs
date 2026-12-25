// A CARD SHE COPIES ONTO THE BOARD THAT IS OPEN SHOWS AT ONCE, AND STAYS (Dec 5; the same shape as the placed Page: place-pages-shows-dec4).
// On a Board: rail Boards, a connected Board, one of its cards' menu, "Copy to a board...", and she picks the Board she is on. Read live in the redesign, real pointer:
//   C1  the copy is on the open Board as soon as the picker shuts
//   C2  after she then adds a Card (the Board saves), the copy is still stored beside it
//   C3  after a reload, the copy is still on the Board
// Run (from apps/desktop): node scripts/harness/copy-card-shows-dec5.mjs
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
    const first = (sel, re) => `[...document.querySelectorAll('${sel}')].find((e) => e.getClientRects().length && ${re}.test(e.textContent.trim()))`;
    const stored = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'cc-b'); const live = (e?.boxes || []).filter((b) => !b.deletedAt); return { copies: live.filter((b) => b.copiedFromBoardId === 'cc-a').map((b) => b.id), cards: live.filter((b) => b.kind === 'text').length }; })()");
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
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
    // Board A pins Board B, so B's rail lists A as connected; both are filed in one Project, so the picker lists B
    await ev(`(() => { const p = window.wrizoCreateProject('Plots');
      window.wrizoCreateJournalPage({ id: 'cc-b', text: 'Open board', pageType: 'board', projectId: p.id, boxes: [{ id: 'cc-have', kind: 'text', text: 'Alpha', x: 0.5, y: 0.02, w: 0.2, h: 0.08, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
      window.wrizoCreateJournalPage({ id: 'cc-a', text: 'Other board', pageType: 'board', projectId: p.id, boxes: [{ id: 'cc-card', kind: 'text', text: 'The flood card', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1 }], createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' });
      window.wrizoPinPageToBoard('cc-b', 'cc-a'); return null; })()`);
    await ev("location.hash = '#/page/cc-b'");
    await arrive();
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");

    const rail = await press("document.querySelector('.desk-frame-strip [data-category=\"plan\"]')");
    const row = rail && await press("document.querySelector('.wz-cascade-boardrow[data-link-entry=\"cc-a\"] .wz-cascade-boardrow-open')");
    const menu = row && await press("[...document.querySelectorAll('.wz-cascade-survey .wz-cascade-thumb')].find((t) => /The flood card/.test(t.textContent))?.querySelector('.wz-cascade-thumb-menu-btn')");
    const copy = menu && await press("document.querySelector('.wz-cascade-copy-card')");
    const proj = copy && await press(first('.board-sheet .board-dest-row', '/Plots/'));
    const chose = proj && await press(first('.board-sheet .board-dest-row', '/Open board/'));
    await sleep(600);
    const s1 = await stored();
    const id = s1.copies[0];
    ok(`C1 [${theme}] the copied card is on the open Board at once`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day') && chose && !!id && await onBoard(id), { worn, rail, row, menu, copy, proj, chose, s1 });

    // the rail's button shuts its pop-out and the card list with it
    await press("document.querySelector('.desk-frame-strip [data-category=\"plan\"]')");
    // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
    //> const open = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press("document.querySelector('.wz-sliver-grip')");
    //> const added = open && await press(first('.wz-sliver-panel .wz-sliver-item-btn', '/^Add Card$/i'));
    const open = true;
    const added = await press("document.querySelector('[data-board-edge=\"card\"]')");
    await press("document.querySelector('.board-popup-done')");
    await sleep(3200);   // past the Board's own 2 s save
    const s2 = await stored();
    ok(`C2 [${theme}] after she adds a Card, the copy is still stored beside it`, added && s2.copies.length === 1 && s2.cards === 3, { open, added, s2 });

    await app.reload();
    await arrive();
    const s3 = await stored();
    ok(`C3 [${theme}] after a reload the copy is still on the Board`, s3.copies.length === 1 && await onBoard(s3.copies[0]), s3);
  }); } catch (e) { ok(`HARNESS [${theme}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`\nCOPY-CARD-SHOWS-DEC5 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
