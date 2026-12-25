// FOUR MORE UNDER VISUAL, WAVE THREE, LIVE (PRESETS-B; Fable, Dec 24, 2:30 pm). Machina; a Project seeded through the app's seams; real presses on a Board's Presets window.
//   G1  E-konte (Anime Sheet): four upright Sheets with five frames drawn down each, a notes Card beside each with the gray question
//   G2  Chart Sketch: four wide frames, each with its faint shape, and a note under each
//   G3  Graphic Layout: one upright Sheet with five frames, and its note
//   G4  Loop Wall: three lanes, each with its heading Card and four Cards
//   G5  the window's search finds each by its own words
//   G6  on the screen: the drawing shows on the Sheets' Cards (ink painted), at 1366 and 2560
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/visual-four-dec24-live.mjs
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
    for (const b of ['b-ekonte', 'b-chart', 'b-graphic', 'b-loop', 'b-search']) page(b, bare, b, { pageType: 'board', boxes: [] });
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
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
  //> const pick = async (id) => { await visualDoor(); await press(`.deck-wizard-dialog [data-visual-id="${id}"]`, 1200); };
  const pick = async (id) => { await visualDoor(); await press(`[data-new-window] [data-visual-id="${id}"]`, 1200); };
  const asked = () => ev("(() => ({ q: document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null, options: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.textContent.trim()) }))()");
  const board = async (id) => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow(); return ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).boxes || []).filter((x) => !x.deletedAt && x.kind !== 'board-meta'); })()`); };
  const sheets = (b) => b.filter((x) => x.sheet).sort((a, c) => a.y - c.y || a.x - c.x);
  const cards = (b) => b.filter((x) => !x.sheet).sort((a, c) => a.y - c.y || a.x - c.x);
  const rowsOf = (list) => [...new Set(list.map((x) => x.y.toFixed(3)))].map((y) => list.filter((x) => x.y.toFixed(3) === y).length);

  const inked = (s) => (s.strokes || []).filter((k) => !k.eraser);
  // ink painted on the Sheets' canvases, on the screen
  const painted = () => ev("(() => [...document.querySelectorAll('.board-canvas canvas')].filter((c) => { const r = c.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) return true; return false; }).length)()");

  await boardAt('b-ekonte'); await pick('visual-ekonte');
  const e = await board('b-ekonte');
  const eInk = await painted();
  await shot('ekonte-1366');
  ok('G1: E-konte: four upright Sheets, five frames down each, a notes Card beside each with the gray question', sheets(e).length === 4 && sheets(e).every((s) => s.sheet === 'page' && inked(s).length === 5 && inked(s).every((k) => k.shape?.kind === 'frame')) && cards(e).length === 4 && cards(e).every((c) => c.text === '' && c.prompt === 'What does the camera see? Cut, action, dialogue, time.' && sheets(e).some((s) => s.groupId === c.groupId && c.x > s.x + s.w)), { sheets: sheets(e).map((s) => inked(s).length), cards: cards(e).length });

  await boardAt('b-chart'); await pick('visual-chart');
  const c = await board('b-chart');
  const cInk = await painted();
  await shot('chart-sketch-1366');
  ok('G2: Chart Sketch: four wide frames, each with its own faint shape, and a note under each', sheets(c).length === 4 && sheets(c).every((s) => s.sheet === 'frame' && inked(s).length >= 3 && inked(s).every((k) => k.alpha === 0.3)) && new Set(sheets(c).map((s) => J(inked(s).map((k) => k.shape?.kind)))).size === 4 && cards(c).length === 4 && cards(c).every((x) => x.prompt === 'What should the reader see first?'), { strokes: sheets(c).map((s) => inked(s).length) });

  await boardAt('b-graphic'); await pick('visual-graphic');
  const g = await board('b-graphic');
  const gInk = await painted();
  await shot('graphic-layout-1366');
  ok('G3: Graphic Layout: one upright Sheet with five frames, and its note', sheets(g).length === 1 && sheets(g)[0].sheet === 'page' && inked(sheets(g)[0]).length === 5 && cards(g).length === 1 && cards(g)[0].prompt === 'What is the one sentence this graphic proves?', { strokes: sheets(g).map((s) => inked(s).length) });

  await boardAt('b-loop'); await pick('visual-loop');
  const l = await board('b-loop');
  await shot('loop-wall-1366');
  ok('G4: Loop Wall: three lanes, each with its heading Card and four Cards with the gray question', sheets(l).length === 0 && J(l.filter((x) => x.text).sort((a, b) => a.x - b.x).map((x) => x.text)) === J(['Every Minute', 'Every Session', 'The Whole Game']) && l.filter((x) => !x.text && x.prompt === 'What does the player do again and again?').length === 12, { n: l.length });

  await boardAt('b-search');
  //> if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 800);
  await visualDoor();
  await shot('visual-window-1366');
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
  //> await ev(`(() => { document.querySelector('.deck-wizard-dialog [data-visual-id="visual-loop"]')?.scrollIntoView({ block: 'end' }); return null; })()`); await sleep(400); await shot('visual-window-end-1366');
  await ev(`(() => { document.querySelector('[data-new-window] [data-visual-id="visual-loop"]')?.scrollIntoView({ block: 'end' }); return null; })()`); await sleep(400); await shot('visual-window-end-1366');
  const found = {};
  for (const [word, id] of [['e-konte', 'visual-ekonte'], ['chart', 'visual-chart'], ['infographic', 'visual-graphic'], ['core loop', 'visual-loop']]) {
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
  await app.emulateDpr(1, 2560, 1440);
  const wide = {};
  for (const id of ['b-ekonte', 'b-chart', 'b-graphic', 'b-loop']) {
    await boardAt(id);
    wide[id] = await painted();
    await shot(`${id.slice(2)}-2560`);
  }
  // the other looks, pictures only
  await app.emulateDpr(1, 1366, 768);
  for (const theme of ['plateau', 'flux', 'nomad']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); window.wrizoFlushNow(); null`);
    for (const id of ['b-ekonte', 'b-chart']) {
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}'); null`); await app.reload();
      await soft("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 20000); await sleep(1200);
      await shot(`${id.slice(2)}-${theme}-1366`);
    }
  }
  ok('G6: the drawing is painted on the Sheets’ Cards, at 1366 and at 2560', eInk >= 4 && cInk >= 4 && gInk >= 1 && wide['b-ekonte'] >= 4 && wide['b-chart'] >= 4 && wide['b-graphic'] >= 1, { at1366: [eInk, cInk, gInk], at2560: wide });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nVISUAL-FOUR-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nVISUAL-FOUR-DEC24 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
