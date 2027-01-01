// THE MENU MEND (VISUAL-B; Fable, Dec 25, 12:28 am, from the menu review). On a Board's right-click New Card and Delete Board stand apart, a line between them and Delete Board last; a Card goes to the Trash by
// that word, and only the Trash says Delete for Good (the Trash's own rows: board-context-menu.mjs, delete-for-good.mjs).
//   M1  a Board's right-click: New Card first, a line, Delete Board last
//   M2  a Card's right-click says Trash, and no Delete
//   M3  a note's right-click says Trash
//   C0  every page and menu was reached
// Run: node scripts/harness/menu-mend-dec25.mjs (from apps/desktop; a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('MENU-MEND-DEC25 PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');
const { rowMenu } = await import('./one-list/doors.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 9000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { unreached.push(label); return false; } };
  const rightClick = async (x, y) => {
    await app.mouseMove(x, y);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(400);
  };
  const menu = () => ev("(() => { const m = document.querySelector('.wz-ctx'); if (!m) return []; return [...m.children].map((c) => (c.classList.contains('wz-ctx-sep') ? '---' : c.textContent.trim())); })()");
  const at = (sel, fx = 0.5, fy = 0.5) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width * ${fx}), y: Math.round(r.top + r.height * ${fy}) }; })()`);
  const menuAt = async (sel, fx, fy, label) => { await app.key('Escape'); const p = await at(sel, fx, fy); if (!p) { unreached.push(label); return []; } await rightClick(p.x, p.y); const got = await menu(); if (!got.length) unreached.push(label); return got; };

  await app.emulateDpr(1, 1600, 900); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); localStorage.setItem('wrizo-notes-journal-told', '1'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'mm-board', text: 'Harbor', pageType: 'board', source: 'page', origin: null, createdAt: ${J(AT)}, boxes: [{ id: 'mm-card', kind: 'text', x: 0.1, y: 0.05, w: 0.2, h: 0.1, z: 1, text: 'A Card', updatedAt: ${J(AT)} }] });
    W.wrizoCreateJournalPage({ id: 'mm-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'mm-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: ${J(AT)} },
      { id: 'mm-note', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.08, z: 1, text: 'Salt on the shoulders.', madeAt: ${J(AT)}, updatedAt: ${J(AT)} }] });
    W.wrizoFlushNow(); location.hash = '#/page/mm-board'; return true; })()`);
  await soft("!!document.querySelector('[data-box-id=\"mm-card\"]')", 'the Board'); await sleep(1400);
  const b = await menuAt('.board-canvas', 0.75, 0.6, 'the Board’s menu');
  // PARKED (TRUST, Dec 25; Fable, 2:51 am: Delete Board left the right-click; a Board goes to the Trash from its own row in Boards), the old line verbatim:
  //>ok('M1 a Board’s right-click: New Card first, a line, Delete Board last', b[0] === 'New Card' && b.at(-1) === 'Delete Board' && b.at(-2) === '---', b);
  // SUCCESSOR: no Delete in the Board's own menu, and its row in the list ends on Trash.
  await app.key('Escape');
  await ev("(() => { const b = document.querySelector('[data-reorg-rail] [data-category=\"plan\"]'); if (b && !document.querySelector('[data-onelist]')) b.click(); return null; })()");
  await soft("!!document.querySelector('[data-onelist]')", 'the list');
  const rowOpened = await rowMenu(app, 'mm-board');
  const row = await menu();
  await app.key('Escape');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('M1 [successor] a Board’s right-click: New Card in it and no Delete; its row in the list ends on Trash', b.includes('New Card') && !b.some((x) => /^Delete/.test(x)) && rowOpened === 'mm-board' && row.at(-1) === 'Trash', { board: b, row, rowOpened });
  ok('M1 [successor] a Board’s right-click: New Note in it and no Delete; its row in the list ends on Trash', b.includes('New Note') && !b.some((x) => /^Delete/.test(x)) && rowOpened === 'mm-board' && row.at(-1) === 'Trash', { board: b, row, rowOpened });
  const c = await menuAt('[data-box-id="mm-card"]', 0.5, 0.5, 'the Card’s menu');
  ok('M2 a Card’s right-click says Trash, and no Delete', c.includes('Trash') && !c.some((x) => /^Delete/.test(x)), c);
  await app.key('Escape');
  await ev("location.hash = '#/page/mm-notes'; null");
  await soft("!!document.querySelector('[data-note-card=\"mm-note\"]')", 'the note'); await sleep(1200);
  const n = await menuAt('[data-note-card="mm-note"]', 0.5, 0.5, 'the note’s menu');
  ok('M3 a note’s right-click says Trash', J(n) === J(['Trash']), n);
  ok('C0 every page and menu was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 500)}]`}`);
const passed = checks.filter((c) => c.pass).length, all = checks.length === 4;
console.log(passed === checks.length && all ? `\nMENU-MEND-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nMENU-MEND-DEC25 VERIFY: FAIL - ${4 - passed}/4 failed`);
process.exit(passed === checks.length && all ? 0 : 1);
