// THE OTHER PAGE GRIDS, LIVE (PRESETS-B; Fable, Dec 24, wave four 5.2). Machina; a Project seeded through the app's seams; real presses on a Board's Presets window.
//   G1  Splash and Strips: asks "How many pages?" with Four, Eight and Twelve; Four makes four page Sheets, six panels drawn on each, left to right
//   G2  Manga Five: Eight makes eight Sheets of five panels, two rows of four, the first at the right
//   G3  Yonkoma: four Sheets of four equal panels down, the first at the right
//   G4  Scroll Strip: four Sheets of three panels, one under the next, a note beside each
//   G5  the window's search finds each by its own words
//   G6  on the screen: the panels show on the Sheets' Cards (ink painted), at 1366 and 2560
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/visual-grids-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path'); const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 6;
const AT = '2026-04-01T00:00:00.000Z';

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
    const bare = project('Bare');
    for (const b of ['b-splash', 'b-manga', 'b-yonkoma', 'b-scroll', 'b-search']) page(b, bare, b, { pageType: 'board', boxes: [] });
    window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return null; })()`);
  const boardAt = async (id) => {
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-grip')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  // SUPERSEDED (INK, Dec 25: since the Edge a Board's Presets is the square on its edge). As it stood:
  //> const visualDoor = async () => {
  //>   if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 800);
  //>   await ev("(() => { document.querySelectorAll('[data-fp-door]').forEach((e) => e.removeAttribute('data-fp-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/.test(x.textContent || '')); if (b) b.setAttribute('data-fp-door', ''); return !!b; })()");
  //>   await press('[data-fp-door]', 900);
  //>   await press('.deck-wizard-dialog [data-door="visual"]', 700);
  //> };
  const visualDoor = async () => {
    await press('[data-board-edge="preset"]', 900);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await press('.deck-wizard-dialog [data-door="visual"]', 700);
  };
  const pick = async (id, count) => {
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await visualDoor(); await press(`.deck-wizard-dialog [data-visual-id="${id}"]`, 900);
    await visualDoor(); await press(`[data-new-window] [data-visual-id="${id}"]`, 900);
    const was = await asked();
    await ev(`(() => { const b = [...document.querySelectorAll('.deck-wizard-option-btn')].find((x) => x.textContent.trim() === ${J(count)}); if (b) b.setAttribute('data-fp-pick', ''); return !!b; })()`);
    await press('[data-fp-pick]', 1200);
    return was;
  };
  const asked = () => ev("(() => ({ q: document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null, options: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.textContent.trim()) }))()");
  const board = async (id) => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow(); return ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).boxes || []).filter((x) => !x.deletedAt && x.kind !== 'board-meta'); })()`); };
  const sheets = (b) => b.filter((x) => x.sheet).sort((a, c) => a.y - c.y || a.x - c.x);
  const cards = (b) => b.filter((x) => !x.sheet).sort((a, c) => a.y - c.y || a.x - c.x);
  const rowsOf = (list) => [...new Set(list.map((x) => x.y.toFixed(3)))].map((y) => list.filter((x) => x.y.toFixed(3) === y).length);

  const inked = (s) => (s.strokes || []).filter((k) => !k.eraser);
  // ink painted on the Sheets' canvases, on the screen
  const painted = () => ev("(() => [...document.querySelectorAll('.board-canvas canvas')].filter((c) => { const r = c.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) return true; return false; }).length)()");

  const kept = {};
  // one grid: pick it on its own Board, read what was made, in the order it was made
  const grid = async (id, board_, count, name) => {
    await boardAt(board_); const q = await pick(id, count);
    const raw = await board(board_);
    const s = raw.filter((x) => x.sheet), c = raw.filter((x) => !x.sheet);
    const ink = await painted();
    await shot(`${name}-1366`);
    const rows = [...new Set(s.map((x) => x.y.toFixed(3)))];
    const first = s.filter((x) => x.y.toFixed(3) === rows[0]).map((x) => x.x);
    kept[board_] = ink;
    return { q, s, c, ink, rows, first, panels: s.map((x) => inked(x).filter((k) => k.shape?.kind === 'frame').length) };
  };
  const all = (list, n) => list.length > 0 && list.every((v) => v === n);
  const right = (x) => x.length > 1 && x.every((v, i) => i === 0 || v < x[i - 1]);
  const left = (x) => x.length > 1 && x.every((v, i) => i === 0 || v > x[i - 1]);
  const shape = (r) => ({ q: r.q, sheets: r.s.length, panels: r.panels, cards: r.c.length, rows: r.rows.length, first: r.first.map((v) => Number(v.toFixed(2))) });

  const sp = await grid('visual-splash', 'b-splash', 'Four', 'splash-and-strips');
  ok('G1: Splash and Strips asks how many pages; Four makes four page Sheets of six panels, left to right', sp.q.q === 'How many pages?' && J(sp.q.options) === J(['Four', 'Eight', 'Twelve']) && sp.s.length === 4 && sp.s.every((x) => x.sheet === 'page') && all(sp.panels, 6) && sp.c.length === 4 && sp.rows.length === 1 && left(sp.first), shape(sp));
  const mg = await grid('visual-manga', 'b-manga', 'Eight', 'manga-five');
  ok('G2: Manga Five: eight Sheets of five panels, two rows of four, the first at the right', mg.s.length === 8 && all(mg.panels, 5) && mg.c.length === 8 && mg.rows.length === 2 && right(mg.first), shape(mg));
  const yk = await grid('visual-yonkoma', 'b-yonkoma', 'Four', 'yonkoma');
  const tall = (s) => inked(s).map((k) => Math.abs(k.shape.b.y - k.shape.a.y));
  ok('G3: Yonkoma: four Sheets of four equal panels down, the first at the right', yk.s.length === 4 && all(yk.panels, 4) && Math.max(...yk.s.flatMap(tall)) - Math.min(...yk.s.flatMap(tall)) < 0.001 && right(yk.first), { ...shape(yk), tall: yk.s.length ? tall(yk.s[0]) : [] });
  const sc = await grid('visual-scroll', 'b-scroll', 'Four', 'scroll-strip');
  ok('G4: Scroll Strip: four Sheets of three panels, one under the next, a note beside each', sc.s.length === 4 && all(sc.panels, 3) && sc.rows.length === 4 && new Set(sc.s.map((x) => x.x.toFixed(3))).size === 1 && sc.c.length === 4 && sc.c.every((n, i) => n.x > sc.s[i].x + sc.s[i].w && Math.abs(n.y - sc.s[i].y) < 0.001), shape(sc));

  await boardAt('b-search');
  await visualDoor();
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
  //> await ev(`(() => { document.querySelector('.deck-wizard-dialog [data-visual-id="visual-splash"]')?.scrollIntoView({ block: 'start' }); return null; })()`); await sleep(400); await shot('grid-window-1366');
  await ev(`(() => { document.querySelector('[data-new-window] [data-visual-id="visual-splash"]')?.scrollIntoView({ block: 'start' }); return null; })()`); await sleep(400); await shot('grid-window-1366');
  const found = {};
  for (const [word, id] of [['splash', 'visual-splash'], ['right to left', 'visual-manga'], ['4koma', 'visual-yonkoma'], ['webtoon', 'visual-scroll']]) {
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await ev(`(() => { const i = document.querySelector('.deck-wizard-dialog input[type=search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ${J(word)}); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()`);
    await ev(`(() => { const i = document.querySelector('[data-new-window] input[type=search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ${J(word)}); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()`);
    await sleep(500);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> found[word] = await ev(`!!document.querySelector('.deck-wizard-dialog [data-visual-id="${id}"]')`);
    found[word] = await ev(`!!document.querySelector('[data-new-window] [data-visual-id="${id}"]')`);
  }
  ok('G5: the window’s search finds each by its own words', Object.values(found).every(Boolean), found);

  // the same four at 2560, for the pictures and the screen reading
  await app.emulateDpr(1, 2560, 1250);
  const wide = {};
  for (const [id, name] of [['b-splash', 'splash-and-strips'], ['b-manga', 'manga-five'], ['b-yonkoma', 'yonkoma'], ['b-scroll', 'scroll-strip']]) {
    await boardAt(id);
    wide[id] = await painted();
    await shot(`${name}-2560`);
  }
  await visualDoor();
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
  //> await ev(`(() => { document.querySelector('.deck-wizard-dialog [data-visual-id="visual-splash"]')?.scrollIntoView({ block: 'start' }); return null; })()`); await sleep(400); await shot('grid-window-2560');
  await ev(`(() => { document.querySelector('[data-new-window] [data-visual-id="visual-splash"]')?.scrollIntoView({ block: 'start' }); return null; })()`); await sleep(400); await shot('grid-window-2560');
  // the other looks, pictures only
  await app.emulateDpr(1, 1366, 768);
  for (const theme of ['plateau', 'flux', 'nomad']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); window.wrizoFlushNow(); null`);
    for (const [id, name] of [['b-manga', 'manga-five'], ['b-splash', 'splash-and-strips']]) {
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}'); null`); await app.reload();
      await soft("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 20000); await sleep(1200);
      await shot(`${name}-${theme}-1366`);
    }
  }
  const lit = (o) => Object.values(o).every((v) => v >= 1);
  ok('G6: the panels are painted on the Sheets’ Cards, at 1366 and at 2560', Object.keys(kept).length === 4 && lit(kept) && Object.keys(wide).length === 4 && lit(wide), { at1366: kept, at2560: wide });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nVISUAL-GRIDS-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nVISUAL-GRIDS-DEC24 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
