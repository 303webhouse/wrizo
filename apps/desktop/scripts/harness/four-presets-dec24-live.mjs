// FOUR MORE UNDER VISUAL, LIVE (PRESETS-B; Fable, Dec 24, next wave two 1c). Machina; a Project seeded through the app's seams; real presses on a Board's Presets window.
//   F1  Character Sheet: three upright Sheets in a row, six frames under them, one note with its gray question
//   F2  Beat Board with no Plan: twelve frames, each with its gray question; with one Plan: a frame for each row, the row's words under it
//   F3  several Plans: it asks which, and deals that one's rows
//   F4  Book Dummy: a cover and sixteen spreads, four to a row, each with its Card
//   F5  Spread: one spread and its note
//   F6  the window's search finds each by its own words
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/four-presets-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { openBoardPresets } = await import('./presets-b/board-door.mjs');
const path = await import('node:path'); const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 6;
const AT = '2026-04-01T00:00:00.000Z';
const row = (id, text, seq) => ({ id, kind: 'text', x: 0.1, y: 0.05 + seq * 0.1, w: 0.3, h: 0.08, z: seq + 1, text, seq, updatedAt: AT });
const META = (kind) => ({ id: `m-${kind}`, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: kind, updatedAt: AT });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 600) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await ev(`(() => {
    const project = (name) => { const d = window.wrizoCreateDrawer(name); const b = window.wrizoCreateBinder(name, 'blank'); window.wrizoSetProjectDrawer(b.id, d.id); return b.id; };
    const page = (id, projectId, name, extra) => window.wrizoCreateJournalPage(Object.assign({ id, projectId, text: name, createdAt: ${J(AT)}, source: 'page' }, extra || {}));
    const bare = project('Bare'), one = project('One Plan'), two = project('Two Plans');
    for (const b of ['b-char', 'b-beats', 'b-dummy', 'b-spread', 'b-search']) page(b, bare, b, { pageType: 'board', boxes: [] });
    page('b-one', one, 'Beats here', { pageType: 'board', boxes: [] });
    page('plan-one', one, 'The Heist', { pageType: 'board', boxes: ${J([META('plan'), row('r1', 'The crew meets', 1), row('r2', 'The vault opens', 2), row('r3', 'The getaway', 3)])} });
    page('b-two', two, 'Which', { pageType: 'board', boxes: [] });
    page('plan-a', two, 'Act One', { pageType: 'board', boxes: ${J([META('plan'), row('a1', 'A letter arrives', 1)])} });
    page('plan-b', two, 'Act Two', { pageType: 'board', boxes: ${J([META('plan'), row('b1', 'The bridge falls', 1), row('b2', 'A choice', 2)])}, createdAt: '2026-04-02T00:00:00.000Z' });
    window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return null; })()`);
  const boardAt = async (id) => {
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-grip')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  const visualDoor = async () => {
    // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
    //> if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 800);
    //> await ev("(() => { document.querySelectorAll('[data-fp-door]').forEach((e) => e.removeAttribute('data-fp-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/.test(x.textContent || '')); if (b) b.setAttribute('data-fp-door', ''); return !!b; })()");
    //> await press('[data-fp-door]', 900);
    await openBoardPresets(app, press);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await press('.deck-wizard-dialog [data-door="visual"]', 700);
  };
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
  //> const pick = async (id) => { await visualDoor(); await press(`.deck-wizard-dialog [data-visual-id="${id}"]`, 1200); };
  const pick = async (id) => { await visualDoor(); await press(`[data-new-window] [data-visual-id="${id}"]`, 1200); };
  const asked = () => ev("(() => ({ q: document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null, options: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.textContent.trim()) }))()");
  const board = async (id) => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow(); return ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).boxes || []).filter((x) => !x.deletedAt && x.kind !== 'board-meta'); })()`); };
  const sheets = (b) => b.filter((x) => x.sheet).sort((a, c) => a.y - c.y || a.x - c.x);
  const cards = (b) => b.filter((x) => !x.sheet).sort((a, c) => a.y - c.y || a.x - c.x);
  const rowsOf = (list) => [...new Set(list.map((x) => x.y.toFixed(3)))].map((y) => list.filter((x) => x.y.toFixed(3) === y).length);

  await boardAt('b-char'); await pick('visual-character');
  const ch = await board('b-char');
  await shot('character-sheet-1366');
  ok('F1: Character Sheet: three upright Sheets in a row, six frames under them, one note with its gray question', J(rowsOf(sheets(ch))) === J([3, 6]) && sheets(ch).slice(0, 3).every((s) => s.sheet === 'page' && s.h > s.w) && sheets(ch).slice(3).every((s) => s.sheet === 'frame') && cards(ch).length === 1 && cards(ch)[0].prompt === 'What would you know them by in silhouette?', { sheets: rowsOf(sheets(ch)), cards: cards(ch).map((c) => c.prompt) });

  await boardAt('b-beats'); await pick('visual-beats');
  const none = await board('b-beats');
  await boardAt('b-one'); await pick('visual-beats');
  const oneQ = await asked();
  const oneB = await board('b-one');
  await shot('beat-board-1366');
  ok('F2: Beat Board: twelve frames with the gray question where there is no Plan; with one Plan, a frame for each row and the row’s words under it', sheets(none).length === 12 && cards(none).every((c) => c.text === '' && c.prompt === 'What is the single image of this beat?')
    && oneQ.q === null && sheets(oneB).length === 3 && J(cards(oneB).map((c) => c.text)) === J(['The crew meets', 'The vault opens', 'The getaway']), { none: sheets(none).length, one: cards(oneB).map((c) => c.text), oneQ });

  await boardAt('b-two'); await pick('visual-beats');
  const q = await asked();
  await ev("(() => { const b = [...document.querySelectorAll('.deck-wizard-option-btn')].find((x) => x.textContent.trim() === 'Act Two'); if (b) b.setAttribute('data-fp-pick', ''); return !!b; })()");
  await press('[data-fp-pick]', 1200);
  const twoB = await board('b-two');
  ok('F3: several Plans: it asks which, and deals that one’s rows', q.q === 'Which Plan?' && J(q.options) === J(['Act One', 'Act Two']) && J(cards(twoB).map((c) => c.text)) === J(['The bridge falls', 'A choice']), { q, two: cards(twoB).map((c) => c.text) });

  await boardAt('b-dummy'); await pick('visual-dummy');
  const d = await board('b-dummy');
  await shot('book-dummy-1366');
  ok('F4: Book Dummy: a cover and sixteen spreads, four to a row, each with its Card', sheets(d).length === 17 && sheets(d)[0].sheet === 'page' && J(rowsOf(sheets(d).slice(1))) === J([4, 4, 4, 4]) && sheets(d).slice(1).every((s) => s.sheet === 'spread') && cards(d).length === 17 && sheets(d).every((s) => d.some((c) => !c.sheet && c.groupId === s.groupId)), { sheets: rowsOf(sheets(d)), cards: cards(d).length });

  await boardAt('b-spread'); await pick('visual-spread');
  const s = await board('b-spread');
  ok('F5: Spread: one spread and its note', sheets(s).length === 1 && sheets(s)[0].sheet === 'spread' && cards(s).length === 1 && cards(s)[0].groupId === sheets(s)[0].groupId, { s: s.map((x) => x.sheet ?? x.text) });

  await boardAt('b-search');
  // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
  //> if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 800);
  await visualDoor();
  const found = {};
  for (const [word, id] of [['turnaround', 'visual-character'], ['beats', 'visual-beats'], ['page turns', 'visual-dummy'], ['double page', 'visual-spread']]) {
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await ev(`(() => { const i = document.querySelector('.deck-wizard-dialog input[type=search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ${J(word)}); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()`);
    await ev(`(() => { const i = document.querySelector('[data-new-window] input[type=search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ${J(word)}); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()`);
    await sleep(500);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> found[word] = await ev(`!!document.querySelector('.deck-wizard-dialog [data-visual-id="${id}"]')`);
    found[word] = await ev(`!!document.querySelector('[data-new-window] [data-visual-id="${id}"]')`);
  }
  ok('F6: the window’s search finds each by its own words', Object.values(found).every(Boolean), found);
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nFOUR-PRESETS VERIFY: PASS (${checks.length} checks)` : `\nFOUR-PRESETS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
