// DEAL FROM HER PAGES, LIVE (PRESETS-B; Fable, Dec 24, next wave two 1b). Machina; a Project seeded through the app's seams; real presses on a Board's Presets window, Visual door.
//   D1  Thumbnail Sheet on a Board of a Project with three Sections offers "One for Each Section · 3 Sections" first, then Eight, Sixteen, Twenty-four
//   D2  pressed: a page Sheet for each, empty, in her order, the Card under it her Section's name and the way back to it
//   D3  a fourth Section later, the same choice says "1 Section Has No Sheet Yet" and adds that one after hers, touching nothing
//   D4  Storyboard in a Project with a screenplay asks "How many frames?": one for each scene, or Twelve; a frame for each, its heading under it
//   D5  a Board in no Project asks as before
//   D6  over sixty it says the number and asks once; Not Now makes nothing
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/deal-pages-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { openBoardPresets } = await import('./presets-b/board-door.mjs');
const path = await import('node:path'); const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 6;
const AT = (n) => `2026-04-01T00:00:${String(n).padStart(2, '0')}.000Z`;
const el = (id, t, text) => ({ id, t, text });
const SCRIPT = { v: 1, scenes: [
  { id: 's1', heading: el('s1', 'scene', 'int. lighthouse - night'), body: [el('a1', 'action', 'The lamp turns.')] },
  { id: 's2', heading: el('s2', 'scene', 'ext. harbour - dawn'), body: [el('a2', 'action', 'Gulls.')] },
] };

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
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  // a Project with three Sections and a Board; a screenplay Project with a Board; a Project of sixty-one Sections; a loose Board
  const ids = await ev(`(() => {
    const made = {};
    const project = (name, key) => { const d = window.wrizoCreateDrawer(name); const b = window.wrizoCreateBinder(name, 'blank'); window.wrizoSetProjectDrawer(b.id, d.id); made[key] = b.id; return b.id; };
    const page = (id, projectId, name, extra) => window.wrizoCreateJournalPage(Object.assign({ id, projectId, text: name, createdAt: '2026-04-01T00:00:00.000Z', source: 'page' }, extra || {}));
    const book = project('The Ferry', 'book');
    page('sec-1', book, 'The Slip', { createdAt: ${J(AT(1))} }); page('sec-2', book, 'The Crossing', { createdAt: ${J(AT(2))} }); page('sec-3', book, 'The Far Side', { createdAt: ${J(AT(3))} });
    page('b-thumb', book, 'Roughs', { pageType: 'board', boxes: [] });
    const film = project('The Lamp', 'film');
    page('sc-1', film, 'The Lamp', { pageType: 'script', script: ${J(SCRIPT)}, createdAt: ${J(AT(4))} });
    page('b-story', film, 'Frames', { pageType: 'board', boxes: [] });
    const long = project('The Saga', 'long');
    for (let i = 0; i < 61; i += 1) page('lg-' + i, long, 'Part ' + i, { createdAt: new Date(Date.UTC(2026, 3, 2, 0, i)).toISOString() });
    page('b-long', long, 'All of It', { pageType: 'board', boxes: [] });
    window.wrizoCreateJournalPage({ id: 'b-loose', text: 'Loose', pageType: 'board', boxes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
    window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return made; })()`);
  const boardAt = async (id) => {
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-grip')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  const ask = async (preset) => {
    // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
    //> if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 800);
    //> await ev("(() => { document.querySelectorAll('[data-dp-door]').forEach((e) => e.removeAttribute('data-dp-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/.test(x.textContent || '')); if (b) b.setAttribute('data-dp-door', ''); return !!b; })()");
    //> await press('[data-dp-door]', 900);
    await openBoardPresets(app, press);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await press('.deck-wizard-dialog [data-door="visual"]', 700);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await press(`.deck-wizard-dialog [data-visual-id="${preset}"]`, 900);
    await press(`[data-new-window] [data-visual-id="${preset}"]`, 900);
    return ev("(() => ({ q: document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null, options: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.textContent.trim()) }))()");
  };
  const choose = async (label) => {
    const found = await ev(`(() => { document.querySelectorAll('[data-dp-pick]').forEach((e) => e.removeAttribute('data-dp-pick')); const b = [...document.querySelectorAll('.deck-wizard-option-btn')].find((x) => x.textContent.trim() === ${J(label)}); if (b) b.setAttribute('data-dp-pick', ''); return !!b; })()`);
    if (found) await press('[data-dp-pick]', 1200);
    return found;
  };
  const board = async (id) => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).boxes || []; })()`); };
  const live = (b) => b.filter((x) => !x.deletedAt && x.kind !== 'board-meta');
  const pairs = (b) => {
    const by = new Map();
    for (const x of live(b)) if (x.groupId) by.set(x.groupId, [...(by.get(x.groupId) ?? []), x]);
    return [...by.values()].map((g) => ({ sheet: g.find((x) => x.sheet), card: g.find((x) => !x.sheet) })).sort((a, c) => a.sheet.y - c.sheet.y || a.sheet.x - c.sheet.x);
  };

  await boardAt('b-thumb');
  const q1 = await ask('visual-thumbnail');
  await shot('deal-thumbnail-question-1366');
  ok('D1: Thumbnail Sheet offers one for each Section first, then the counts', q1.q === 'How many pages?' && J(q1.options) === J(['One for Each Section · 3 Sections', 'Eight', 'Sixteen', 'Twenty-four']), q1);

  await choose('One for Each Section · 3 Sections');
  const made = await board('b-thumb');
  const p = pairs(made);
  await shot('deal-thumbnail-board-1366');
  ok('D2: a page Sheet for each, empty, in her order, the Card under it her Section’s name and the way back to it', p.length === 3 && p.every((x) => x.sheet.sheet === 'page' && !(x.sheet.strokes ?? []).length && x.card.y > x.sheet.y)
    && J(p.map((x) => [x.card.text, x.card.sourceEntryId])) === J([['The Slip', 'sec-1'], ['The Crossing', 'sec-2'], ['The Far Side', 'sec-3']]), p.map((x) => [x.card?.text, x.card?.sourceEntryId, x.sheet?.sheet]));

  await ev(`window.wrizoCreateJournalPage({ id: 'sec-4', projectId: ${J(ids.book)}, text: 'The Return', createdAt: ${J(AT(30))}, source: 'page' }); window.wrizoFlushNow(); null`);
  await boardAt('b-thumb');
  const q3 = await ask('visual-thumbnail');
  await choose('1 Section Has No Sheet Yet');
  const again = await board('b-thumb');
  const p3 = pairs(again);
  const kept = live(made).every((b) => J(again.find((x) => x.id === b.id)) === J(b));
  ok('D3: the same choice says what is missing and adds it after hers, touching nothing', q3.options[0] === '1 Section Has No Sheet Yet' && p3.length === 4 && p3[3].card.text === 'The Return' && p3[3].card.sourceEntryId === 'sec-4' && p3[3].sheet.y > Math.max(...p3.slice(0, 3).map((x) => x.card.y + x.card.h)) && kept, { q: q3.options[0], frames: p3.map((x) => x.card.text), kept });

  await boardAt('b-story');
  const q4 = await ask('visual-storyboard');
  await choose('One for Each Scene · 2 Scenes');
  const s = pairs(await board('b-story'));
  ok('D4: Storyboard in a screenplay Project asks one for each scene or Twelve, and deals a frame for each with its heading', q4.q === 'How many frames?' && J(q4.options) === J(['One for Each Scene · 2 Scenes', 'Twelve']) && s.length === 2 && s.every((x) => x.sheet.sheet === 'frame' && x.card.sourceEntryId === 'sc-1')
    && J(s.map((x) => x.card.text)) === J(['INT. LIGHTHOUSE - NIGHT', 'EXT. HARBOUR - DAWN']), { q4, s: s.map((x) => x.card?.text) });

  await boardAt('b-loose');
  const q5 = await ask('visual-thumbnail');
  ok('D5: a Board in no Project asks as before', J(q5.options) === J(['Eight', 'Sixteen', 'Twenty-four']), q5);

  await boardAt('b-long');
  const q6 = await ask('visual-comic');
  await choose('One for Each Section · 61 Sections');
  const sure = await ev("(() => ({ q: document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null, options: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.textContent.trim()) }))()");
  await choose('Not Now');
  const none = live(await board('b-long'));
  ok('D6: over sixty it says the number and asks once; Not Now makes nothing', q6.options[0] === 'One for Each Section · 61 Sections' && sure.q === 'That is 61 Sheets. Make them all?' && J(sure.options) === J(['Make All 61', 'Not Now']) && none.length === 0, { q6: q6.options[0], sure, left: none.length });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nDEAL-PAGES VERIFY: PASS (${checks.length} checks)` : `\nDEAL-PAGES VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
