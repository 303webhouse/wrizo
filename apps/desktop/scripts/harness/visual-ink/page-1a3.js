// VISUAL 1a.3 - ink where the plan says: the whole tab on a Board, the short set on a Page in BUILD and EDIT. The page side; load page.js first. The reorg's own surfaces (the live
// defaults: no ?reorg=0). Assigns window.__vi3. Strokes here are synthetic pointer events; visual-1a3.mjs types and draws with trusted ones as well.
(() => {
  const v = () => window.__vi;
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const J = (x) => JSON.stringify(x);
  const text = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : null);
  const entry = (id) => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((e) => e.id === id) || null; };
  const until = async (fn, ms = 6000) => { for (let i = 0; i < ms / 100; i++) { if (fn()) return true; await sleep(100); } return false; };
  // Arbor draws its tabs as folder tabs beside the drawer, outside .wz-sliver; its first tab is Format
  const tabs = () => all('[id^="wz-sliver-tab-"]').map((t) => t.id.replace('wz-sliver-tab-', '').replace('format', 'text'));
  // PARKED (INK, Dec 25: as in page.js: a Board's Draw square is its Ink tab, and the open menu's own icon shuts it). As it stood, verbatim:
  //> const tab = async (name) => { const t = q('#wz-sliver-tab-' + name) || (name === 'text' ? q('#wz-sliver-tab-format') : null); if (t) t.click(); await sleep(450); return !!t; };
  const menuOpen = () => !!q('.wz-sliver-panel') && q('.wz-sliver-panel').getAttribute('data-open') === 'true';
  const tab = async (name) => {
    const draw = name === 'ink' && q('[data-board-edge="draw"]');
    if (draw) { if (!menuOpen()) { draw.click(); await sleep(450); } return true; }
    const lit = name === 'text' && q('[data-board-edge="draw"][aria-pressed="true"]');
    if (lit) { lit.click(); await sleep(450); return true; }
    const t = q('#wz-sliver-tab-' + name) || (name === 'text' ? q('#wz-sliver-tab-format') : null);
    if (t && !(menuOpen() && t.getAttribute('aria-selected') === 'true')) t.click();
    await sleep(450); return !!t;
  };
  const stage = async (mode) => { await v().click(`.desk-mode-tab[data-mode-key="${mode}"]`, 900); };

  /** A Doc page open in BUILD with the Front menu out. It is a Journal page unless `home` says where it lives (it needs `words`). */
  const buildPage = async (theme, words = '', home = null) => {
    location.hash = '#/';
    await sleep(500);
    if (theme && window.wrizoTheme) window.wrizoTheme.set(theme);
    const id = window.wrizoCreateJournalPage(words ? { text: words, ...home } : undefined).id;
    location.hash = '#/page/' + id;
    await until(() => !!q('.forward-only-editor'));
    await sleep(500);
    await stage('draft');
    await v().openDrawer();
    return id;
  };

  const paper = () => (q('.mode-page') ? q('.mode-page').getAttribute('data-instrument') : null);
  // PARKED (INK, Dec 25: the rows she draws with stand above the Studio). As it stood, verbatim:
  //> const rows = () => all('.wz-ink-studio-body [data-ink-row]').map((b) => b.getAttribute('data-ink-row'));
  const rows = () => all('.wz-ink-tab [data-ink-row]').map((x) => x.getAttribute('data-ink-row'));

  /** P1-P8: the Page in BUILD and EDIT. Expects a BUILD page with words, drawer out. */
  const pageSet = async (id) => {
    const out = [];
    const ok = (name, pass, detail) => out.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
    const before = entry(id).text;

    // SUPERSEDED (Nov 30, nov30-review-plan.md section 8: a Journal Page always opens in Free Write, with no Sections tab): these pages are born in the Journal. The original, verbatim:
    // ok('P1: BUILD\'s Front menu has an INK tab between the first and the last', J(tabs()) === J(['text', 'ink', 'parts']), tabs());
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('P1 [successor, a Journal Page: no Sections tab]: BUILD\'s Front menu has its first tab and then INK', J(tabs()) === J(['text', 'ink']), tabs());
    ok('P1 [Notes successor, a Page born in the Journal is a loose Page]: BUILD\'s Front menu has its first tab, INK and Sections', J(tabs()) === J(['text', 'ink', 'parts']), tabs());
    await tab('ink');
    await until(() => !!q('.wz-ink-face'));
    await sleep(500);
    // PARKED - SUPERSEDED (Nick, Dec 21, Fable 3:35 pm I1: the Ink tab opens with Studio already open). The original, verbatim:
    //> ok('P2: the INK tab shows the face and a closed Studio, and the paper is in ink', !!q('.wz-ink-face') && !!q('.wz-ink-studio') && q('.wz-ink-studio').getAttribute('aria-expanded') === 'false' && paper() === 'ink', { paper: paper() });
    ok('P2 [successor, Dec 21]: the INK tab shows the face and an open Studio, and the paper is in ink', !!q('.wz-ink-face') && !!q('.wz-ink-studio') && q('.wz-ink-studio').getAttribute('aria-expanded') === 'true' && paper() === 'ink', { paper: paper() });
    await v().setStudio(true);
    const door = q('.wz-ink-studio-body .wz-ink-door');
    const bodyText = text(q('.wz-ink-studio-body'));
    // PARKED - SUPERSEDED by VISUAL 2.4 (Dec 3: Studio has a third built row, Shapes). The original, verbatim:
    // ok('P3: Studio on a Page holds only built rows of the short set (Brushes, Colour) and the "Draw on a Board" door at its foot; no Effects, Frames, Pictures, Layers or Guides',
    //   J(rows()) === J(['brushes', 'colour']) && !!door && /^Draw on a Board/.test(text(door)) && door === q('.wz-ink-studio-body').lastElementChild && !/effects|frames|pictures|layers|guides|shapes|lettering|select|export/i.test(bodyText), { rows: rows(), bodyText });
    // PARKED (INK, Dec 25: Shapes left the Studio for the rows under the face). As it stood, verbatim:
    //> ok('P3 [successor, 2.4]: Studio on a Page holds only built rows of the short set (Brushes, Colour, Shapes) and the "Draw on a Board" door at its foot; no Effects, Frames, Pictures, Layers or Guides',
      //> J(rows()) === J(['brushes', 'colour', 'shapes']) && !!door && /^Draw on a Board/.test(text(door)) && door === q('.wz-ink-studio-body').lastElementChild && !/effects|frames|pictures|layers|guides|lettering|select|export/i.test(bodyText), { rows: rows(), bodyText });
    ok('P3 [successor, piece N]: a Page\'s INK tab holds only built rows (Shapes, then the Studio\'s Brushes and Colour) and the "Draw on a Board" door at the Studio\'s foot; no Effects, Frames, Pictures, Layers or Guides',
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> J(rows()) === J(['shapes', 'brushes', 'colour']) && !!door && /^Draw on a Board/.test(text(door)) && door === q('.wz-ink-studio-body').lastElementChild && !/effects|frames|pictures|layers|guides|lettering|select|export/i.test(bodyText), { rows: rows(), bodyText });
      J(rows()) === J(['shapes', 'brushes', 'colour']) && !!door && /^Draw on Board/.test(text(door)) && door === q('.wz-ink-studio-body').lastElementChild && !/effects|frames|pictures|layers|guides|lettering|select|export/i.test(bodyText), { rows: rows(), bodyText });
    await v().openRow('brushes');
    ok('P4: with a row open the door folds away with the other rows', !q('.wz-ink-studio-body .wz-ink-door') && J(rows()) === J(['brushes']), { rows: rows() });
    await v().setStudio(false);

    const n = (entry(id).strokes || []).length;
    await v().draw([{ x: 0.3, y: 0.5 }, { x: 0.5, y: 0.52 }, { x: 0.7, y: 0.5 }]);
    const after = entry(id);
    ok('P5: a stroke drawn in BUILD is stored on the page, and her words are exactly as they were', (after.strokes || []).length === n + 1 && after.text === before, { strokes: (after.strokes || []).length, same: after.text === before });

    await tab('text');
    ok('P6: back on the first tab the paper is out of ink and the INK tab is gone from the drawer', paper() !== 'ink' && !q('.wz-ink-face'), { paper: paper() });

    await tab('ink');
    await sleep(300);
    await stage('revise');
    await v().openDrawer();
    // SUPERSEDED (Nov 30, nov30-review-plan.md section 8: a Journal Page always opens in Free Write, with no Sections tab): these pages are born in the Journal. The original, verbatim:
    // ok('P7: changing stage puts the pen down: EDIT opens in words, with its own INK tab', paper() !== 'ink' && J(tabs()) === J(['text', 'ink', 'parts']), { paper: paper(), tabs: tabs() });
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('P7 [successor, a Journal Page: no Sections tab]: changing stage puts the pen down: EDIT opens in words, with its own INK tab', paper() !== 'ink' && J(tabs()) === J(['text', 'ink']), { paper: paper(), tabs: tabs() });
    ok('P7 [Notes successor, a Page born in the Journal is a loose Page]: changing stage puts the pen down: EDIT opens in words, with its own INK tab', paper() !== 'ink' && J(tabs()) === J(['text', 'ink', 'parts']), { paper: paper(), tabs: tabs() });
    await tab('ink');
    await until(() => !!q('.wz-ink-face'));
    const inEdit = !!q('.wz-ink-face') && paper() === 'ink';
    await stage('freewrite');
    ok('P8: SPRINT draws no Front menu and never keeps the pen (no way to be stuck in ink)', inEdit && !q('.wz-sliver') && paper() !== 'ink', { inEdit, sliver: !!q('.wz-sliver'), paper: paper() });
    await stage('draft');
    // SUCCESSOR (FIX; Fable, Dec 31, 2:00 am: the tab used last stands at rest, Nick, Dec 30, so a press on it is a press on Ink; every change of stage still puts the pen down). The old lines, verbatim:
    //> await v().openDrawer();
    //> ok('P9: and BUILD comes back in words', paper() !== 'ink' && !q('.wz-ink-face'), { paper: paper() });
    const down = { paper: paper(), open: menuOpen(), face: !!q('.wz-ink-face') }, rests = q('.wz-sliver-grip .wz-pgedge-mark svg path')?.getAttribute('d') || '';
    await v().openDrawer(); await until(() => !!q('.wz-ink-face'));
    const taken = paper() === 'ink' && !!q('.wz-ink-face');
    await tab('text');
    ok('P9 successor: BUILD comes with the pen down and no menu open; Ink stands at rest, pressed it takes the pen, and Text gives her words back', down.paper !== 'ink' && !down.open && !down.face && rests.startsWith('M3.5 16.5') && taken && paper() !== 'ink' && !q('.wz-ink-face'), { down, rests, taken, paper: paper() });
    return out;
  };

  /** P10-P11 (run in a narrow window, where one panel yields to another): a BUILD page in ink. Another panel taking the drawer's place puts the pen down; her own close keeps it. */
  const yields = async (id) => {
    const out = [];
    const ok = (name, pass, detail) => out.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
    const grip = () => q('.wz-sliver-grip');
    const open = () => grip() && grip().getAttribute('aria-expanded') === 'true';
    await v().openDrawer();
    await tab('ink');
    await until(() => !!q('.wz-ink-face'));
    await sleep(400);
    // PARKED - SUPERSEDED by Fable, Nov 25, 6:35 pm ("when she closes the drawer herself, the pen goes down too. Keys must never go nowhere"). The original, verbatim:
    //   grip().click();
    //   await sleep(700);
    //   ok('P11: closing the drawer herself keeps the pen (as Free Write), the grip showing it', !open() && paper() === 'ink' && !!q('.wz-sliver-grip-mark[data-instrument="ink"]'), { open: open(), paper: paper() });
    //   grip().click();
    //   await sleep(700);
    grip().click();
    await sleep(700);
    ok('P11 successor: closing the drawer herself puts the pen down too - no ink on the paper, no pen on the grip, and her caret is back in her words', !open() && paper() !== 'ink' && !q('.wz-sliver-grip-mark[data-instrument="ink"]') && !!document.activeElement && document.activeElement.classList.contains('forward-only-editor'), { open: open(), paper: paper(), focus: document.activeElement && document.activeElement.className });
    grip().click();
    await sleep(700);
    await tab('ink');
    await until(() => !!q('.wz-ink-face'));
    await sleep(300);
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the rail's Docs door reads Pages; it is found by its data-category. The original, verbatim:
    //   const docs = all('.desk-frame-strip button').find((b) => b.textContent.trim() === 'Docs');
    const docs = q('.desk-frame-strip button[data-category="reorg-docs"]');
    if (docs) docs.click();
    await sleep(1200);
    ok('P10: another panel taking the drawer\'s place puts the pen down - she is never left in ink with no menu, typing into nothing', !!docs && !open() && paper() !== 'ink', { docs: !!docs, open: open(), paper: paper() });
    return out;
  };

  /** A page with no ink, INK never opened: nothing of the ink code, and the drawer looks as it did but for the tab. */
  const cold = () => v().loads();

  /** "Draw on a Board" from a BUILD page: this Doc's Board opens with INK out; returns the Board's id. */
  const throughTheDoor = async () => {
    await tab('ink');
    await until(() => !!q('.wz-ink-studio'));
    await v().setStudio(true);
    const door = q('.wz-ink-studio-body .wz-ink-door');
    if (!door) return null;
    door.click();
    await until(() => !!q('.board-canvas'));
    await sleep(900);
    return location.hash.split('/page/')[1] || null;
  };

  /** B1-B8: the Board. Expects an ordinary Board open on its canvas. */
  const boardSet = async (boardId) => {
    const out = [];
    const ok = (name, pass, detail) => out.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
    await v().openDrawer();
    // PARKED (INK, Dec 25: since the Edge a Board has no tab of its own; its one left menu is its Ink, behind Draw). As it stood, verbatim:
    //> ok('B1: a Board\'s drawer has two tabs, its own and INK', tabs().length === 2 && tabs()[1] === 'ink', tabs());
    ok('B1 [successor, Dec 25]: a Board has Draw on its edge and no tab of its own beside Ink', !!q('[data-board-edge="draw"]') && tabs().every((t) => t === 'ink'), tabs());
    await tab('ink');
    await until(() => !!q('.wz-ink-face') && !!q('.wz-board-ink-sheet'));
    await sleep(700);
    await v().setStudio(true);
    // PARKED - SUPERSEDED by VISUAL 2.4 (Dec 3: Studio has a third built row, Shapes). The original, verbatim:
    // ok('B2: the INK tab on a Board is the face and the whole Studio that is built (Brushes, Colour), with no "Draw on a Board" door', J(rows()) === J(['brushes', 'colour']) && !q('.wz-ink-door'), { rows: rows() });
    // PARKED - SUPERSEDED by VISUAL 2.1 (Dec 3: on a Board, Studio also has the Sheets row). The 2.4 successor, verbatim:
    // ok('B2 [successor, 2.4]: the INK tab on a Board is the face and the whole Studio that is built (Brushes, Colour, Shapes), with no "Draw on a Board" door', J(rows()) === J(['brushes', 'colour', 'shapes']) && !q('.wz-ink-door'), { rows: rows() });
    // PARKED - SUPERSEDED (Fable, Dec 4, 11:12 am: a Board's Studio also has the Lettering row). The 2.1 successor, verbatim:
    // ok('B2 [successor, 2.1]: the INK tab on a Board is the face and the whole Studio that is built (Brushes, Colour, Shapes, Sheets), with no "Draw on a Board" door', J(rows()) === J(['brushes', 'colour', 'shapes', 'sheets']) && !q('.wz-ink-door'), { rows: rows() });
    // PARKED (INK, Dec 25: Shapes and Lettering are rows she draws with, above the Studio). As it stood, verbatim:
    //> ok('B2 [successor, Dec 4]: the INK tab on a Board is the face and the whole Studio that is built (Brushes, Colour, Shapes, Lettering, Sheets), with no "Draw on a Board" door', J(rows()) === J(['brushes', 'colour', 'shapes', 'lettering', 'sheets']) && !q('.wz-ink-door'), { rows: rows() });
    ok('B2 [successor, Dec 25]: the INK tab on a Board is the face and the whole Studio that is built (Brushes, Colour, Shapes, Lettering, Sheets), with no "Draw on a Board" door', J(rows()) === J(['shapes', 'lettering', 'brushes', 'colour', 'sheets']) && !q('.wz-ink-door'), { rows: rows() });
    await v().setStudio(false);

    const sheet = q('.wz-board-ink-sheet'), canvas = q('.board-canvas');
    if (!sheet || !canvas) { ok('B3-B7: the Board has a drawing layer to draw on', false, { sheet: !!sheet, canvas: !!canvas }); return out; }
    const sr = sheet.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
    ok('B3: the drawing layer covers the Board exactly', Math.abs(sr.width - cr.width) < 1 && Math.abs(sr.height - cr.height) < 1 && Math.abs(sr.left - cr.left) < 1, { sheet: [sr.width, sr.height], canvas: [cr.width, cr.height] });

    const boxes = () => (entry(boardId) && entry(boardId).boxes || []).length;
    const had = boxes();
    const ev = (type, x, y, buttons) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'mouse', button: 0, buttons, clientX: cr.left + x, clientY: cr.top + y });
    sheet.dispatchEvent(ev('pointerdown', 60, 60, 1));
    for (let i = 1; i < 10; i++) { sheet.dispatchEvent(ev('pointermove', 60 + i * 18, 60 + i * 6, 1)); await sleep(10); }
    sheet.dispatchEvent(ev('pointerup', 222, 114, 0));
    await sleep(700);
    const e = entry(boardId);
    const s = (e.strokes || [])[0];
    ok('B4: a stroke on the Board is stored in the Board\'s own strokes, normalised by the Board\'s width as its cards are, and it made no card',
      (e.strokes || []).length === 1 && !!s && Math.abs(s.points[0].x - 60 / cr.width) < 0.01 && Math.abs(s.points[0].y - 60 / cr.width) < 0.01 && boxes() === had, { strokes: (e.strokes || []).length, first: s && s.points[0], boxes: [had, boxes()] });

    const painted = () => { const c = sheet.querySelector('.ink-committed'); if (!c || c.width < 2) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n; };
    ok('B5: and it is painted on the Board', painted() > 20, { painted: painted() });

    // the face is whole and on top of whatever is under it (Arbor's Board keeps its width, so the drawer lies over it there)
    await v().setStudio(false);
    const faceBox = q('.wz-ink-face').getBoundingClientRect();
    const hit = [[0.1, 0.25], [0.9, 0.25], [0.1, 0.8], [0.9, 0.8]].map(([fx, fy]) => { const el = document.elementFromPoint(faceBox.left + faceBox.width * fx, faceBox.top + faceBox.height * fy); return !!el && !!el.closest('.wz-ink-face'); });
    ok('B8: on a Board the face is whole - at least 160 px wide, and nothing lies over it', faceBox.width >= 160 && hit.every(Boolean), { width: Math.round(faceBox.width), hit });

    const wrap = q('.board-canvas-wrap').getBoundingClientRect(), panel = q('.wz-sliver-panel').getBoundingClientRect();
    ok('B6: the tab is never taller than the Board it opens from (it follows the Board\'s own height)', panel.height <= wrap.height + 1, { panel: panel.height, board: wrap.height });

    await tab('text');
    const inert = getComputedStyle(q('.wz-board-ink-sheet')).pointerEvents;
    ok('B7: off INK the drawing stays on show and takes no pointer, so cards are hers to work again', inert === 'none' && painted() > 20, { inert, painted: painted() });
    return out;
  };

  /** After Back from a Board reached by the door: that Board stands beside the page, and the drawing she just made is on it. */
  const beside = (boardId) => {
    const asset = q('.wz-split-asset');
    const c = asset && asset.querySelector('.wz-board-own-ink');
    let painted = 0;
    if (c && c.width > 1) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) painted++; }
    return { split: !!asset && asset.getAttribute('data-split-asset') === boardId, painted, empty: !!(asset && asset.querySelector('.wz-split-board-empty')), focused: !!document.activeElement && document.activeElement.classList.contains('forward-only-editor') };
  };
  /** Draw across the Board that is open. */
  const drawOnBoard = async () => {
    const sheet = q('.wz-board-ink-sheet');
    if (!sheet) return false;
    const r = sheet.getBoundingClientRect();
    const ev = (t, x, y, b) => new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'mouse', button: 0, buttons: b, clientX: r.left + x, clientY: r.top + y });
    sheet.dispatchEvent(ev('pointerdown', 50, 50, 1));
    for (let i = 1; i < 8; i++) { sheet.dispatchEvent(ev('pointermove', 50 + i * 20, 50 + i * 10, 1)); await sleep(10); }
    sheet.dispatchEvent(ev('pointerup', 190, 120, 0));
    await sleep(600);
    return true;
  };
  const back = async () => { const b = all('button').find((x) => x.textContent.trim() === 'Back'); if (b) b.click(); await sleep(2500); return !!b; };

  const readBoard = (boardId) => { const e = entry(boardId); return { strokes: (e && e.strokes || []).length, boxes: (e && e.boxes || []).length, painted: (() => { const c = q('.wz-board-ink-sheet .ink-committed'); return c ? [c.width, c.height] : null; })() }; };

  /** Put the caret after the words' `n`th character, as a writer's click would. */
  const caretAt = (n) => {
    const ed = q('.forward-only-editor');
    ed.focus();
    const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
    let left = n, node = walk.nextNode();
    while (node && left > node.length) { left -= node.length; node = walk.nextNode(); }
    const r = document.createRange();
    if (node) r.setStart(node, left); else { r.selectNodeContents(ed); r.collapse(false); }
    r.collapse(true);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
  };
  const inkOnPaper = async () => { await tab('ink'); await until(() => !!q('.wz-ink-face')); await sleep(600); };
  const shown = () => ({ paper: paper(), open: !!q('.wz-sliver-grip') && q('.wz-sliver-grip').getAttribute('aria-expanded') === 'true', focus: !!document.activeElement && document.activeElement.classList.contains('forward-only-editor') });

  /** D-checks: the dark stand-in. Expects a BUILD page open on INK under Page: Dark. */
  const lumOf = (css) => { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.fillStyle = css; g.fillRect(0, 0, 1, 1); const [r, gg, b] = g.getImageData(0, 0, 1, 1).data; return (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255; };
  const painted = (selector) => { const c = q(selector); if (!c || c.width < 2) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let best = -1; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { best = i; break; } return best < 0 ? null : `rgb(${d[best]}, ${d[best + 1]}, ${d[best + 2]})`; };
  const sheetInk = (id, selector) => {
    const e = entry(id);
    const s = (e && e.strokes && e.strokes[0]) || {};
    const col = painted(selector);
    const sw = q('.wz-ink-swatch[aria-label="Walnut"]');
    return { stored: s.ink, painted: col, lum: col ? Math.round(lumOf(col) * 100) / 100 : null, swatchLum: sw ? Math.round(lumOf(getComputedStyle(sw).backgroundColor) * 100) / 100 : null };
  };

  /** K-checks: which keys the pen-down typing rule takes. Expects a BUILD page in ink with the drawer open. The key events are made here (their routing is what is under test). */
  const keyRules = async () => {
    const out = [];
    const ok = (name, pass, detail) => out.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
    const press = (init, altGraph) => {
      const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
      if (altGraph) Object.defineProperty(e, 'getModifierState', { value: (k) => k === 'AltGraph' });
      (document.activeElement || document.body).dispatchEvent(e);
    };
    const toInk = async () => { if (paper() !== 'ink') { await v().openDrawer(); await tab('text'); await inkOnPaper(); } if (document.activeElement) document.activeElement.blur(); };
    const d = document.createElement('div');
    d.setAttribute('role', 'dialog');
    d.innerHTML = '<button type="button">Keep</button>';
    document.body.appendChild(d);
    await toInk();
    d.querySelector('button').focus();
    press({ key: 'k' });
    await sleep(400);
    ok('K4: a letter typed inside a dialog stays there - the pen-down rule never pulls the focus out of a dialog or the Board beside the page', document.activeElement === d.querySelector('button') && paper() === 'ink', { paper: paper(), focus: document.activeElement && document.activeElement.tagName });
    d.remove();
    await toInk();
    press({ key: '€', ctrlKey: true, altKey: true }, true);
    await sleep(400);
    ok('K5: an AltGr character (Ctrl+Alt on Windows) counts as typing: the pen goes down', paper() !== 'ink', { paper: paper() });
    await toInk();
    press({ key: 'Dead' });
    await sleep(400);
    ok('K6: an accent\'s dead key counts as typing too', paper() !== 'ink', { paper: paper() });
    await toInk();
    press({ key: 's', ctrlKey: true });
    await sleep(400);
    ok('K7: a real shortcut (Ctrl+S) is not typing: the pen stays down', paper() === 'ink', { paper: paper() });
    // she went back into the words with the pen still down (Tab, say) and placed her caret: closing the drawer must leave it exactly there
    await toInk();
    await v().openDrawer();
    caretAt(8);
    await sleep(300);
    const ed = q('.forward-only-editor');
    const at = () => { const s = getSelection(); if (!s.rangeCount || !ed.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; };
    const before = { inWords: document.activeElement === ed, caret: at(), paper: paper() };
    press({ key: 'Escape' });
    await sleep(700);
    ok('K8: back in the words with the pen still down, closing the drawer puts the pen down and leaves her caret where she has it', before.inWords && before.caret === 8 && before.paper === 'ink' && paper() !== 'ink' && at() === 8, { before, after: at(), paper: paper() });
    return out;
  };

  /** U-checks (Fable, Nov 25, 8:30 pm: the no-overlap rule): the one-level Undo arrow after a stroke on a Page. Expects a Page with a stroke just drawn. */
  const undoClear = () => {
    const u = q('.wz-ink-sheet > .ink-undo'), ed = q('.forward-only-editor'), paperEl = q('.mode-page'), sc = q('.mode-scroll');
    if (!u || !ed || !paperEl || !sc) return { pass: false, why: { undo: !!u, ed: !!ed, paper: !!paperEl, scroll: !!sc } };
    const b = u.getBoundingClientRect(), t = ed.getBoundingClientRect(), p = paperEl.getBoundingClientRect();
    const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    const got = { arrow: [Math.round(b.left), Math.round(b.right)], words: [Math.round(t.left), Math.round(t.right)], paperRight: Math.round(p.right), sideways: sc.scrollWidth - sc.clientWidth, pressable: hit === u };
    return { pass: b.width > 0 && b.left >= t.right - 0.5 && b.right <= p.right + 0.5 && got.sideways <= 0 && got.pressable, why: got };
  };

  /** U-checks: the same arrow on a Board, which scrolls when it is wider than the window. Expects a Board with a stroke just drawn. */
  const undoOnBoard = () => {
    const u = q('.wz-board-ink-sheet .ink-undo'), wrap = q('.board-canvas-wrap');
    if (!u || !wrap) return { pass: false, why: { undo: !!u, wrap: !!wrap } };
    const seen = () => {
      const b = u.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return { arrow: [Math.round(b.left), Math.round(b.top), Math.round(b.right)], board: [Math.round(w.left), Math.round(w.top), Math.round(w.left + wrap.clientWidth)], ok: b.width > 0 && b.left >= w.left && b.right <= Math.min(w.left + wrap.clientWidth, innerWidth) + 0.5 && b.top >= w.top - 0.5 && hit === u };
    };
    const atStart = seen();
    wrap.scrollLeft = wrap.scrollWidth; wrap.scrollTop = wrap.scrollHeight;
    const atEnd = seen();
    wrap.scrollLeft = 0; wrap.scrollTop = 0;
    return { pass: atStart.ok && atEnd.ok, why: { atStart, atEnd, scrolls: wrap.scrollWidth > wrap.clientWidth } };
  };

  window.__vi3 = { undoOnBoard, undoClear, keyRules, caretAt, inkOnPaper, shown, sheetInk, painted, yields, beside, drawOnBoard, back, buildPage, pageSet, boardSet, throughTheDoor, readBoard, cold, tabs, tab, stage, paper, entry, until };
})();
