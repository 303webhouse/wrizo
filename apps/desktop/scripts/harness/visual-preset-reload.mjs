// PRESETS-B - AFTER A VISUAL PRESET ARRIVES, A RELOAD SHOWS ALL OF IT (Fable, Dec 4, 8:27 am). Every press is a real pointer, nothing in this file asks for a save, and each line says what storage held just before the reload.
// Onto a Board of hers (R1, R2) the reload comes 150 ms after the press, inside the Board's 2 s wait before it saves its cards: the Board writes them as the page leaves.
// A new Board (R3, R4) is reloaded 1 s after the press: a new row reaches storage 0.3 s after it is made (persistence FLUSH_DELAY, every new row's own wait) and nothing writes it on the way out.
// At 150 ms R3 and R4 found no new Board at all (Actions 47374857971, both legs).
//   R1  Thumbnail, Twenty-four, onto a Board of hers: 24 Sheets and their 24 notes cards with the prompt, on screen and saved; her card and stroke too
//   R2  Map, onto a Board of hers: its card and five lines saved beside her stroke, and every line drawn
//   R3  Storyboard, a new Board from the Boards tab: twelve frames and twelve cards on screen and saved; one new Board, not two
//   R4  Map, a new Board from the Boards tab: its card and five lines saved and drawn; one new Board
//   R0  every press above was one a pointer could make
// VERIFY: the verdict line at the foot (VISUAL-PRESET-RELOAD VERIFY).
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/visual-preset-reload.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const { openBoardPresets } = await import('./presets-b/board-door.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

const THUMB_ASK = 'What is the one thing this page must show?';
const STORY_ASK = 'What does the camera see?';
const MAP_ASK = 'How far does this line stand for?';
const HERS = { id: 'vl-hers', kind: 'text', x: 0.1, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'Hers' };
const STROKE = { points: [{ x: 0.5, y: 0.1, p: 0.5 }, { x: 0.7, y: 0.2, p: 0.5 }], width: 2 };

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.emulateDpr(1, 1366, 768);
  for (const id of ['vl-thumb', 'vl-map', 'vl-door']) {
    await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'Board ' + id, pageType: 'board', boxes: [HERS], strokes: [STROKE], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow();`);
  }
  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const go = async (theme, id) => {
    await run(app, `window.wrizoTheme.set(${JSON.stringify(theme)}); location.hash = '#/';`);
    await sleep(500);
    await run(app, `location.hash = '#/page/${id}';`);
    await wait("!!document.querySelector('.board-canvas')", 12000);
    await sleep(2600);   // the Board settles its cards' sizes, and saves 2 s after a change
  };
  // what storage holds, read as it lies (no flush asked for)
  const stored = () => run(app, "return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').map((e) => ({ id: e.id, boxes: (e.boxes || []).filter((b) => !b.deletedAt && !b.purgedAt), strokes: e.strokes || [] }));");
  const sheetsOf = (e) => (e ? e.boxes.filter((b) => b.sheet) : []);
  const askedOf = (e, ask) => (e ? e.boxes.filter((b) => b.kind === 'text' && !b.sheet && b.prompt === ask && b.text === '') : []);
  const reload = async () => {
    await app.reload();
    await wait("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash') && !!document.querySelector('.board-canvas')", 20000);
    await sleep(2600);
  };
  const screen = (ask) => run(app, `const all = [...document.querySelectorAll('.board-canvas [data-box-id]')].filter((e) => e.classList.contains('board-box') && e.getBoundingClientRect().width > 0);
    const painted = all.filter((e) => { const t = e.querySelector('.board-text'); return t && getComputedStyle(t, '::after').content.includes(${JSON.stringify(ask)}); });
    return { sheets: all.filter((e) => e.getAttribute('data-sheet')).length, cards: all.filter((e) => !e.getAttribute('data-sheet')).length, painted: painted.length, hers: all.some((e) => e.getAttribute('data-box-id') === ${JSON.stringify(HERS.id)}), theme: document.documentElement.getAttribute('data-theme') };`);
  // the strongest ink at each saved line's middle, the Board scrolled there first
  const drawn = async (strokes) => {
    const out = [];
    for (const s of strokes) {
      const pts = s.shape ? [s.shape.a, s.shape.b] : s.points;
      const m = { x: (pts[0].x + pts[pts.length - 1].x) / 2, y: (pts[0].y + pts[pts.length - 1].y) / 2 };
      const there = await run(app, `const sheet = document.querySelector('.wz-board-ink-sheet'), wrap = document.querySelector('.board-canvas-wrap'); if (!sheet || !wrap) return false;
        const f = wrap.getBoundingClientRect(); wrap.scrollTop += sheet.getBoundingClientRect().top + ${m.y} * sheet.getBoundingClientRect().width - (f.top + Math.min(f.height, innerHeight - f.top) / 2); return true;`);
      await sleep(500);
      out.push(!there ? -1 : await run(app, `const sheet = document.querySelector('.wz-board-ink-sheet'); const box = sheet.getBoundingClientRect(); const x = box.left + ${m.x} * box.width, y = box.top + ${m.y} * box.width; let best = 0;
        for (const cv of sheet.querySelectorAll('canvas')) { const r = cv.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue; const g = cv.getContext('2d'); if (!g) continue; const d = g.getImageData(Math.round((x - r.left) * cv.width / r.width) - 2, Math.round((y - r.top) * cv.height / r.height) - 2, 5, 5).data; for (let i = 3; i < d.length; i += 4) best = Math.max(best, d[i]); }
        return best;`));
    }
    return out;
  };
  const deckDoor = async () => {
    // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
    //> await press('.wz-sliver-grip', 900);
    // SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): the line as it stood, verbatim:
    // await run(app, "const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => x.textContent.trim() === 'From a deck…'); if (b) b.setAttribute('data-vl-door', ''); return !!b;");
    //> await run(app, "const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /^From a (deck|Preset)…$/.test(x.textContent.trim())); if (b) b.setAttribute('data-vl-door', ''); return !!b;");
    //> await press('[data-vl-door]', 900);
    await openBoardPresets(app, press);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
    //> await press('.deck-wizard-dialog [data-door="visual"]', 500);   // PRESETS-B, Dec 4: the four stand behind the Visual door
  };
  // the last press of a preset, then the reload `after` ms later; returns what storage held between the two
  const pressAndReload = async (selector, after = 150) => {
    await press(selector, after);
    const was = await stored();
    await reload();
    return was;
  };
  const unsaved = (was, id) => { const e = was.find((x) => x.id === id); return e ? { boxes: e.boxes.length, strokes: e.strokes.length } : 'no row'; };

  // ---- R1: Thumbnail, Twenty-four, onto her Board ----
  await go('machina', 'vl-thumb');
  await deckDoor();
  //>await press('[data-visual-group] [data-visual-id="visual-thumbnail"]', 700);
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
  //> await press('.deck-wizard-dialog [data-visual-id="visual-thumbnail"]', 700);
  await press('[data-new-window] [data-visual-id="visual-thumbnail"]', 700);
  let was = await pressAndReload('.deck-wizard-option-btn[data-option-id="24"]');
  let e = (await stored()).find((x) => x.id === 'vl-thumb');
  let s = await screen(THUMB_ASK);
  ok('R1 Thumbnail, 24, onto her Board, reloaded at once: 24 Sheets and 24 notes cards with the prompt, on screen and saved; her card and stroke too',
    sheetsOf(e).length === 24 && askedOf(e, THUMB_ASK).length === 24 && e.boxes.some((b) => b.id === HERS.id && b.text === 'Hers') && e.strokes.length === 1 && s.sheets === 24 && s.cards === 25 && s.painted === 24 && s.hers,
    { before: unsaved(was, 'vl-thumb'), saved: e && { sheets: sheetsOf(e).length, cards: askedOf(e, THUMB_ASK).length, strokes: e.strokes.length }, screen: s });

  // ---- R2: Map, onto her Board ----
  await go('flux', 'vl-map');
  await deckDoor();
  //>was = await pressAndReload('[data-visual-group] [data-visual-id="visual-map"]');
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, what makes a Board stands by family; a preset's questions are still the wizard's). As it stood:
  //> was = await pressAndReload('.deck-wizard-dialog [data-visual-id="visual-map"]');
  was = await pressAndReload('[data-new-window] [data-visual-id="visual-map"]');
  e = (await stored()).find((x) => x.id === 'vl-map');
  s = await screen(MAP_ASK);
  let ink = e ? await drawn(e.strokes) : [];
  // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and deals nothing; Fable, next wave two 1a). The former lines, verbatim:
  //>ok('R2 Map onto her Board, reloaded at once: the card and five lines saved beside her stroke, every line drawn',
  //>!!e && e.strokes.length === 6 && askedOf(e, MAP_ASK).length === 1 && s.cards === 2 && s.painted === 1 && s.hers && ink.length === 6 && ink.every((a) => a > 60),
  //>{ before: unsaved(was, 'vl-map'), saved: e && { strokes: e.strokes.length, cards: askedOf(e, MAP_ASK).length }, screen: s, ink });
  const mapOf = (list, had) => list.filter((x) => !had.includes(x.id) && (x.boxes || []).some((bx) => bx.kind === 'board-meta' && bx.boardKind === 'map'));
  ok('R2 Map on her Board that holds something, reloaded at once: her Board as it was; a Map Board made beside it and saved',
    !!e && e.strokes.length === 1 && e.boxes.filter((bx) => bx.kind !== 'board-meta').length === 1 && e.boxes.some((bx) => bx.id === HERS.id) && mapOf(await stored(), ['vl-map', 'vl-thumb', 'vl-door']).length === 1,
    { before: unsaved(was, 'vl-map'), saved: e && { strokes: e.strokes.length, boxes: e.boxes.length }, maps: mapOf(await stored(), ['vl-map', 'vl-thumb', 'vl-door']).length });

  // RETIRED (FIX, Dec 25: the menu review's piece E - Nick's yes; the brief's rule 5: "Presets" stops being a door word): the rail's Boards tab is the one list and holds no Presets block, so a new Board is
  // no longer made from a visual preset in one press there. The four stand on a Board (From a Preset): the picker cases above and A1/A5 hold them. The cases as they stood, verbatim (//>):
  //> // ---- R3 and R4: a new Board from the Boards tab ----
  //> const popout = async (theme) => {
  //>   await go(theme, 'vl-door');
  //>   await press('.wz-strip [data-category="plan"]', 900);
  //>   await wait("!!document.querySelector('.wz-sections[data-kind=boards]')", 6000);
  //> };
  //> const fresh = async (row) => {
  //>   const had = (await stored()).map((x) => x.id);
  //>   // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>   //>const before = await pressAndReload(`.wz-sections [data-visual-id="${row}"]`, 1000);
  //>   await press('.wz-sections [data-door="visual"]', 700);   // PRESETS-B: the four stand behind the Visual door
  //>   const before = await pressAndReload(`.wz-sections [data-visual-id="${row}"]`, 1000);
  //>   const made = (await stored()).filter((x) => !had.includes(x.id));
  //>   return { had, made, before: before.filter((x) => !had.includes(x.id)).map((x) => ({ boxes: x.boxes.length, strokes: x.strokes.length })), hash: await run(app, 'return location.hash;') };
  //> };

  //> await popout('plateau');
  //> let r = await fresh('visual-storyboard');
  //> e = r.made[0];
  //> s = await screen(STORY_ASK);
  //> ok('R3 Storyboard, a new Board, reloaded 1 s after: twelve frames and twelve cards on screen and saved; one new Board',
  //>   r.made.length === 1 && sheetsOf(e).length === 12 && sheetsOf(e).every((b) => b.sheet === 'frame') && askedOf(e, STORY_ASK).length === 12 && s.sheets === 12 && s.cards === 12 && s.painted === 12,
  //>   { before: r.before, made: r.made.length, saved: e && { sheets: sheetsOf(e).length, cards: askedOf(e, STORY_ASK).length }, screen: s, hash: r.hash });

  //> await popout('machina');
  //> r = await fresh('visual-map');
  //> e = r.made[0];
  //> s = await screen(MAP_ASK);
  //> ink = e ? await drawn(e.strokes) : [];
  //> // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and deals nothing; Fable, next wave two 1a). The former lines, verbatim:
  //> //>ok('R4 Map, a new Board, reloaded 1 s after: the card and five lines saved and drawn; one new Board',
  //> //>r.made.length === 1 && !!e && e.strokes.length === 5 && askedOf(e, MAP_ASK).length === 1 && s.cards === 1 && s.painted === 1 && ink.length === 5 && ink.every((a) => a > 60),
  //> //>{ before: r.before, made: r.made.length, saved: e && { strokes: e.strokes.length, cards: askedOf(e, MAP_ASK).length }, screen: s, ink, hash: r.hash });
  //> const waiting = await run(app, "return [!!document.querySelector('[data-beginning=terrain]'), !!document.querySelector('[data-beginning=draw]')];");
  //> ok('R4 Map, a new Board, reloaded 1 s after: New Board\u2019s Map Board, saved, nothing dealt on it, its two buttons waiting; one new Board',
  //>   r.made.length === 1 && !!e && e.boxes.some((bx) => bx.kind === 'board-meta' && bx.boardKind === 'map') && e.strokes.length === 0 && e.boxes.filter((bx) => bx.kind !== 'board-meta').length === 0 && waiting[0] && waiting[1],
  //>   { before: r.before, made: r.made.length, saved: e && { strokes: e.strokes.length, boxes: e.boxes.map((bx) => bx.kind) }, waiting, hash: r.hash });


  ok('R0 every press was one a pointer could make', unreached.length === 0, unreached.slice(0, 6));
}, process.env.WR_DIST ? { dist: (await import('node:path')).resolve(process.env.WR_DIST) } : undefined);   // WR_DIST: another built app, for seeing a new check red on the one before

const bad = checks.filter((c) => !c.pass).length;
console.log(`VISUAL-PRESET-RELOAD VERIFY: ${checks.length && !bad ? 'PASS' : 'FAIL'} (${checks.length - bad}/${checks.length})`);
process.exit(checks.length && !bad ? 0 : 1);
