// BOARD CLICK-TO-CREATE (Fable, Oct 14). A click on EMPTY board space makes a card at that point; a click-drag sizes it first, with a ghost outline following the pointer; on release the card
// pop-up opens; a card made this way and closed while still EMPTY is discarded. The empty board's starters fade out on the first press anywhere on the board.
//
// What an empty-space press did BEFORE (read from BoardEditor.tsx, 2026-10-14) and must still do: the canvas's own pointerdown deselects the selected card (and nothing more - no capture, no
// marquee, no pan, no double-click action); while the card pop-up is open every board gesture stands down; while a thread is armed a press starts a thread-drag.
//
//   S  source pins (browserless half, with mutants): the gate (OPEN projection, ordinary board, press lands ON the canvas itself, primary button), the deselect still there, the discard on close
//   C1 a plain click creates a card whose top-left is AT the press, the ghost shows at the press while it is held, and the pop-up opens on release
//   C2 a click-drag: the ghost follows the pointer and is the size of the rectangle dragged; the card takes that size; the pop-up opens
//   C3 closing the pop-up while the card is still empty DISCARDS it; C4 a card with words in it is kept
//   C5 a press ON a card makes no card (it selects); C6 a press on empty space still deselects
//   C7 the starters: present on an empty board, fading out on the first press anywhere (while the pointer is still down), and a door pressed as that first click still does its act (one card)
//   C8 no creation where it does not belong: STORYBOARD, OUTLINE, a system board
//   C9 selecting a card never moves the canvas       C10 the "Remove" row is DELETED: an ordinary selected card shows no row and no Remove button, and selecting adds NO element above or over the header strip
//   C12 the interim action row (Ungroup etc., on a grouped card) sits INSIDE the canvas wrapper, top-right: it never shifts the canvas, never reaches the header strip   C13 the board's name reads as plain title text (no button face, text cursor)
//   C11 Delete and Backspace remove the selected card (the Remove row's path: one undo snapshot, so Undo brings it back); with nothing selected they remove nothing
//
// Needs a box turn (withHarness refuses without WS_BOX_TURN). Run: WS_BOX_TURN=<token> node scripts/harness/board-click-create.mjs   (from apps/desktop, dist-web built)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
import { srcText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const BOARD = 'bcc-board';

// ---- S: the source pins ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const be = noCR(srcText(SRC, 'components/BoardEditor.tsx'));
const pins = (text) => ({
  gate: /createAllowedRef\.current = !isSystemBoard && boardMode === 'open';/.test(text),
  press: /if \(!hadSelectedCard && createAllowedRef\.current && target === canvas && \(e\.pointerType !== 'mouse' \|\| e\.button === 0\)\) \{/.test(text),
  // PARKED (VISUAL-B, Dec 26; several Cards, Fable's brief: a press on the ground lets go of what she holds as well as the chosen Card, and a Shift drag there draws a box). As it stood:
  //> deselect: /if \(!boxEl\) \{\n(?:\s*\/\/[^\n]*\n)*\s*const hadSelectedCard = selectedIdRef\.current != null;\n\s*setSelectedId\(null\);/.test(text),
  deselect: /const hadSelectedCard = selectedIdRef\.current != null \|\| handRef\.current\.ids\(\)\.length > 0;\n\s*handRef\.current\.clear\(\);\n\s*setSelectedId\(null\);/.test(text)
    && /target === canvas && e\.pointerType === 'mouse' && e\.button === 0 && \(e\.shiftKey \|\| plainBox\)/.test(text),   // the box is drawn only with Shift, or where a drag makes no Card
  // PARKED (PRESETS-B, Dec 10; Card fields, presets-b/card-fields): a new Card she gave a Kind or a field is kept though it has no words yet. The line as it stood:
  //   discard: /if \(freshEmptyIdsRef\.current\.delete\(closingId\)\) \{\n\s*const b = boxesRef\.current\.find\(x => x\.id === closingId\);\n\s*if \(b && b\.kind === 'text' && !\(b\.text \?\? ''\)\.trim\(\)\) \{/.test(text),
  discard: /if \(freshEmptyIdsRef\.current\.delete\(closingId\)\) \{\n\s*const b = boxesRef\.current\.find\(x => x\.id === closingId\);\n\s*if \(b && b\.kind === 'text' && !\(b\.text \?\? ''\)\.trim\(\) && !b\.cardKind && !b\.fields\) \{/.test(text),
  // PARKED (VISUAL-B, Dec 26; the thin box's hands stand between the ghost's end and the move's start now). As it stood:
  //> popupOpensOnRelease: /setPopupBoxId\(box\.id\);\n\s*\};\n\n\s*const beginMove/.test(text),
  popupOpensOnRelease: /setSelectedId\(box\.id\);\n\s*setPopupBoxId\(box\.id\);\n\s*\};/.test(text),
  cancelClean: /if \(phase === 'creating'\) \{ finishCreate\(false\); return; \}/.test(text),
});
{
  const p = pins(be);
  ok('S1: the gesture is gated to the OPEN projection on an ordinary board, begins only when the press lands ON the canvas itself (not a door, a hairline, the resize handle) with the primary button, and the old deselect is still the first thing an empty press does',
    p.gate && p.press && p.deselect, JSON.stringify(p));
  ok('S2: closing the pop-up discards a card this gesture made ONLY if it is still empty text; a pointercancel (a touch drag turning into a scroll) cancels the card cleanly; release opens the pop-up', p.discard && p.cancelClean && p.popupOpensOnRelease, JSON.stringify(p));
  // PARKED (VISUAL-B, Dec 26: the box's own condition names the canvas too, so the mutant takes the guard from the creating press by name). As it stood:
  //> const m1 = be.replace("target === canvas && ", '');
  const m1 = be.replace('createAllowedRef.current && target === canvas && ', 'createAllowedRef.current && ');
  const m2 = be.replace("&& !(b.text ?? '').trim()", '');
  const m3 = be.replace("createAllowedRef.current = !isSystemBoard && boardMode === 'open';", 'createAllowedRef.current = !isSystemBoard;');
  const m4 = be.replace('if (!hadSelectedCard && createAllowedRef.current', 'if (createAllowedRef.current');
  ok('S (mutants): dropping "the press landed on the canvas itself", dropping the "still empty" test, allowing STORYBOARD/OUTLINE, or dropping "nothing was selected" each turn a pin RED (each mutation landed)',
    m1 !== be && !pins(m1).press && m2 !== be && !pins(m2).discard && m3 !== be && !pins(m3).gate && m4 !== be && !pins(m4).press, '');
  const m5 = be.replace(' && !b.cardKind && !b.fields', '');
  ok('S (mutant): discarding a new Card that has a Kind or a field but no words turns the discard pin RED (the mutation landed)', m5 !== be && !pins(m5).discard, '');
}

// ---- S3: the approved look (Nick, Oct 14): the board's starters are a thin SQUARE outline at about 40% opacity, lifted on hover/focus; the ghost is a hairline square outline that never takes the pointer ----
{
  const css = noCR(srcText(SRC, 'index.css'));
  const look = (c) => ({
    starter: /\.wz-beginnings\[data-beginnings='board'\] \.wz-beginning\{\n\s*border:1px solid currentColor; border-radius:0; opacity:\.4;/.test(c),
    lift: /\.wz-beginnings\[data-beginnings='board'\] \.wz-beginning:focus-visible\{ opacity:\.9; \}/.test(c),
    faded: /\.wz-beginnings\.wz-beginnings--faded\{ opacity:0; visibility:hidden; transition:opacity \.35s ease, visibility 0s linear \.35s; \}/.test(c),
    ghost: /\.board-create-ghost\{[^}]*border:1px solid[^}]*background:none;[^}]*pointer-events:none;[^}]*border-radius:0;/.test(c),
    boardOnly: !/\n\.wz-beginning\{[^}]*opacity:\.4/.test(c),
  });
  const l = look(css);
  // ARCHIVED PARK (#13 step 14): archive/board-click-create.mjs.parked.md record 1
  void l;
  const look3 = (c) => ({
    starter: /\.wz-beginnings\[data-beginnings='board'\] \.wz-beginning\{\n\s*border:1px solid currentColor;[^}]*?opacity:\.4;/.test(c),
    lift: /\.wz-beginnings\[data-beginnings='board'\] \.wz-beginning:focus-visible\{ opacity:\.9; \}/.test(c),
    faded: /\.wz-beginnings\.wz-beginnings--faded\{ opacity:0; visibility:hidden; transition:opacity \.35s ease, visibility 0s linear \.35s; \}/.test(c),
    ghost: /\.board-create-ghost\{[^}]*border:1px solid[^}]*background:none;[^}]*pointer-events:none;/.test(c),
    boardOnly: !/\n\.wz-beginning\{[^}]*opacity:\.4/.test(c),
  });
  const l3 = look3(css);
  // SUPERSEDED (#136, Fable, Nov 25, 10:50 pm: fix the faint starters on every Board): the 40% is the outline's alone now; the words and icons are solid. The originals, verbatim:
  //  ok('S3 [law-3 successor]: the board\'s starters are a thin outline at about 40% opacity (lifted on hover and keyboard focus), they fade away with opacity first and visibility after, the ghost is a hairline outline that never takes the pointer - and the look is scoped to the BOARD row',
  //    Object.values(l3).every(Boolean), JSON.stringify(l3));
  //  const mut3 = css.replace(/(\.wz-beginnings\[data-beginnings='board'\] \.wz-beginning\{\n\s*border:1px solid currentColor;[^}]*?)opacity:\.4;/, '$1opacity:1;');
  //  ok('S3 [law-3 successor] (mutant): a full-opacity starter turns the pin RED (the mutation landed)', mut3 !== css && !look3(mut3).starter, '');
  void l3;
  const look136 = (c) => ({
    starter: /\.wz-beginnings\[data-beginnings='board'\] \.wz-beginning\{\n\s*border:1px solid color-mix\(in srgb, currentColor 40%, transparent\);[^}]*?opacity:1;/.test(c),
    lift: /\.wz-beginnings\[data-beginnings='board'\] \.wz-beginning:focus-visible\{ border-color:currentColor; \}/.test(c),
    faded: look3(c).faded,
    ghost: look3(c).ghost,
    boardOnly: look3(c).boardOnly,
  });
  const l136 = look136(css);
  ok('S3 [#136 successor]: the board\'s starters are a thin outline at about 40% (lifted to full on hover and keyboard focus) round solid words, they fade away with opacity first and visibility after, the ghost is a hairline outline that never takes the pointer - and the look is scoped to the BOARD row',
    Object.values(l136).every(Boolean), JSON.stringify(l136));
  const mut136 = css.replace('border:1px solid color-mix(in srgb, currentColor 40%, transparent); border-radius:0; opacity:1;', 'border:1px solid currentColor; border-radius:0; opacity:.4;');
  ok('S3 [#136 successor] (mutant): the old 40% starter turns the pin RED (the mutation landed)', mut136 !== css && !look136(mut136).starter, '');
}

// every element that has any area above the canvas's top edge (the header strip and whatever overlays it), as a sorted descriptor list - selecting a card must not add to it
const strip = (app) => app.evalJs(`(() => { const top = document.querySelector('.board-canvas').getBoundingClientRect().top; const out = [];
  for (const e of document.body.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && r.top < top) out.push(e.tagName + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className)); }
  return out.sort(); })()`);
const seedBoard = async (app, boxes = []) => {
  await app.emulateDpr(1, 1400, 900);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 14000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: BOARD, text: 'Board', pageType: 'board', boxes, createdAt: new Date().toISOString(), origin: null, source: null })})`);
  await sleep(450);
  await app.evalJs(`location.hash = '#/page/${BOARD}'`);
  const there = await waitSoft(app, "!!document.querySelector('.board-canvas')", { label: 'the board', timeout: 9000 });
  await sleep(900);
  return there;
};
const cards = (app) => app.evalJs("document.querySelectorAll('.board-box[data-kind=\"text\"]').length");
const popupOpen = (app) => app.evalJs("!!document.querySelector('.board-popup')");
// a point on the canvas where the pointer would hit the canvas ITSELF (no card, door or line under it), at least `room` px from the right/bottom of the visible canvas
const emptyPoint = (app, room = 300) => app.evalJs(`(() => { const c = document.querySelector('.board-canvas'); const r = c.getBoundingClientRect();
  for (let y = Math.max(r.top, 0) + 50; y < Math.min(r.bottom, window.innerHeight - ${room > 150 ? 150 : 40}); y += 30) for (let x = r.left + 50; x < r.right - ${room}; x += 30) {
    if (document.elementFromPoint(x, y) === c) return { x: Math.round(x), y: Math.round(y) }; }
  return null; })()`);
const ghost = (app) => app.evalJs(`(() => { const g = document.querySelector('.board-create-ghost'); if (!g) return null; const cs = getComputedStyle(g); const r = g.getBoundingClientRect();
  return { display: cs.display, left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }; })()`);
const firstCard = (app) => app.evalJs(`(() => { const e = document.querySelector('.board-box[data-kind="text"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height), id: e.dataset.boxId }; })()`);
const near = (a, b, tol = 4) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= tol;

await withHarness(async (app) => {
  // ===== C1: a plain click =========================================================================================================================================================
  if (!(await seedBoard(app))) { ok('fixture: the empty board opened', false); return; }
  const starters0 = await app.evalJs("!!document.querySelector('.wz-beginnings[data-beginnings=\"board\"]')");
  ok('fixture: an empty board, with its starters, and no card', starters0 === true && (await cards(app)) === 0, String(starters0));
  const p = await emptyPoint(app);
  if (!p) { ok('fixture: a point on the empty canvas exists', false); return; }
  const canvasTop0 = await app.evalJs("Math.round(document.querySelector('.board-canvas').getBoundingClientRect().top * 10) / 10");
  await app.mouseMove(p.x, p.y); await sleep(80);
  await app.mouseDown(p.x, p.y); await sleep(120);
  const gHeld = await ghost(app);
  ok('C1: while the press is HELD the ghost outline is on the board at the press point (its top-left at the pointer), not yet a card', !!gHeld && gHeld.display === 'block' && near(gHeld.left, p.x) && near(gHeld.top, p.y) && (await cards(app)) === 0, JSON.stringify({ p, gHeld }));
  await app.mouseUp(p.x, p.y);
  await waitSoft(app, "!!document.querySelector('.board-popup')", { label: 'popup', timeout: 4000 });
  const c1 = await firstCard(app);
  const canvasTopAfterCreate = await app.evalJs("Math.round(document.querySelector('.board-canvas').getBoundingClientRect().top * 10) / 10");
  ok('C9: and creating (which selects) the new card does not move the canvas either - so the card lands where the pointer was', canvasTop0 != null && canvasTop0 === canvasTopAfterCreate, JSON.stringify({ canvasTop0, canvasTopAfterCreate }));
  ok('C1: on release a card exists with its top-left AT the press point, and its pop-up is open AT ONCE - as if it had been double-clicked (Nick\'s correction: a plain click opens the pop-up too); the ghost is gone', (await cards(app)) === 1 && !!c1 && near(c1.left, p.x) && near(c1.top, p.y) && (await popupOpen(app)) && ((await ghost(app)) || {}).display === 'none', JSON.stringify({ p, c1 }));

  // ===== C3: closed while still empty -> discarded; C4: with words -> kept =======================================================================================================
  await app.key('Escape'); await sleep(500);
  ok('C3: closing the pop-up while the new card is STILL EMPTY discards it (no card is left)', (await cards(app)) === 0 && !(await popupOpen(app)), JSON.stringify({ cards: await cards(app) }));
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y);
  await waitSoft(app, "!!document.querySelector('.board-popup-editor')", { label: 'popup editor', timeout: 4000 });
  await app.evalJs("document.querySelector('.board-popup-editor')?.focus()"); await sleep(150);
  await app.typeKeys('first words'); await sleep(400);
  await app.key('Escape'); await sleep(600);
  const kept = await app.evalJs("(() => { const e = document.querySelector('.board-box[data-kind=\"text\"]'); return e ? e.textContent : null; })()");
  ok('C4: a card that has words in it when its pop-up closes is KEPT', (await cards(app)) === 1 && !!kept && kept.includes('first words'), JSON.stringify({ kept }));

  // ===== C5 / C6: a press ON a card makes none; a press on empty still deselects ==================================================================================================
  const card = await firstCard(app);
  const stripBefore = await strip(app);
  const canvasTopBeforeSelect = await app.evalJs("Math.round(document.querySelector('.board-canvas').getBoundingClientRect().top * 10) / 10");
  await app.mouseMove(card.left + card.width / 2, card.top + card.height / 2); await app.mouseDown(card.left + card.width / 2, card.top + card.height / 2); await sleep(60); await app.mouseUp(card.left + card.width / 2, card.top + card.height / 2); await sleep(300);
  const selectedAfterCardPress = await app.evalJs("document.querySelector('.board-box[data-kind=\"text\"]')?.getAttribute('data-selected')");
  const canvasTopAfterSelect = await app.evalJs("Math.round(document.querySelector('.board-canvas').getBoundingClientRect().top * 10) / 10");
  ok('C9: SELECTING a card never moves the canvas (the selected-card row is an overlay that adds no height) - the canvas top is the same before and after, for an EXISTING card', canvasTopBeforeSelect != null && canvasTopBeforeSelect === canvasTopAfterSelect, JSON.stringify({ canvasTopBeforeSelect, canvasTopAfterSelect }));
  const stripAfter = await strip(app);
  const removeRow = await app.evalJs("({ rows: document.querySelectorAll('.board-action-row').length, removeBtn: [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Remove').length })");
  ok('C10: the "Remove" row is DELETED - an ordinary selected card shows no action row and no Remove button anywhere', removeRow.rows === 0 && removeRow.removeBtn === 0, JSON.stringify(removeRow));
  ok('C10: and selecting a card adds NO element above or over the header strip (the list of elements with area above the canvas is identical before and after)', JSON.stringify(stripBefore) === JSON.stringify(stripAfter) && stripBefore.length > 0, JSON.stringify({ before: stripBefore.length, after: stripAfter.length, added: stripAfter.filter((x) => !stripBefore.includes(x)) }));
  ok('C5: a press ON a card selects it and makes NO new card', (await cards(app)) === 1 && selectedAfterCardPress === 'true', JSON.stringify({ cards: await cards(app), selectedAfterCardPress }));
  // THE RULING (Fable, Oct 14): with a card selected, the FIRST empty-space click only deselects and creates nothing; the next one (nothing selected) is the one that creates.
  const q = await emptyPoint(app);
  await app.mouseMove(q.x, q.y); await app.mouseDown(q.x, q.y); await sleep(60);
  const selectedDuring = await app.evalJs("document.querySelector('.board-box[data-kind=\"text\"]')?.getAttribute('data-selected')");
  const ghostWhileDeselecting = await ghost(app);
  await app.mouseUp(q.x, q.y); await sleep(600);
  ok('C6: with a card SELECTED, the first empty-space click only DESELECTS it - no ghost, no new card, no pop-up (the old deselect, kept)',
    selectedDuring === 'false' && (await cards(app)) === 1 && !(await popupOpen(app)) && (!ghostWhileDeselecting || ghostWhileDeselecting.display === 'none'), JSON.stringify({ selectedDuring, cards: await cards(app), ghostWhileDeselecting }));
  await app.mouseMove(q.x, q.y); await app.mouseDown(q.x, q.y); await sleep(60); await app.mouseUp(q.x, q.y);
  await waitSoft(app, "!!document.querySelector('.board-popup')", { timeout: 3000 });
  ok('C6: and the NEXT empty-space click, with nothing selected, creates the card and opens its pop-up (the empty close below then discards it)', (await cards(app)) === 2 && (await popupOpen(app)), JSON.stringify({ cards: await cards(app) }));
  await app.key('Escape'); await sleep(500);
  ok('C6: closed empty, that new card is discarded; the first card is untouched', (await cards(app)) === 1, JSON.stringify({ cards: await cards(app) }));

  // ===== C11: the Delete key is how a card is removed now =========================================================================================================================
  {
    const undoBtn = "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Undo')";
    await app.key('Delete'); await sleep(300);
    ok('C11 (control): Delete with NOTHING selected removes nothing', (await cards(app)) === 1, JSON.stringify({ cards: await cards(app) }));
    for (const key of ['Delete', 'Backspace']) {
      const cx = await firstCard(app);
      await app.mouseMove(cx.left + cx.width / 2, cx.top + cx.height / 2); await app.mouseDown(cx.left + cx.width / 2, cx.top + cx.height / 2); await sleep(60); await app.mouseUp(cx.left + cx.width / 2, cx.top + cx.height / 2); await sleep(400);
      await app.evalJs("window.wrizoAskBeforeDelete.set(false)");   // BOARD CONTEXT MENU: the Delete key asks "Send to Trash?" unless the writer turned asking off - that dialog is board-context-menu.mjs's subject, this check is about the removal
      await app.key(key); await sleep(400);
      const gone = (await cards(app)) === 0;
      const undoPresent = await app.evalJs(`!!(${undoBtn})`);
      if (undoPresent) await app.evalJs(`(${undoBtn}).click()`);
      await sleep(400);
      ok(`C11: ${key} on the selected card REMOVES it, and the one undo snapshot brings it back (Undo)`, gone && undoPresent && (await cards(app)) === 1, JSON.stringify({ gone, undoPresent, cardsAfterUndo: await cards(app) }));
      await app.mouseMove(5, 5); await sleep(200);
    }
  }

  // ===== C2: a click-drag ==========================================================================================================================================================
  await seedBoard(app);
  const d = await emptyPoint(app, 420);
  await app.mouseMove(d.x, d.y); await app.mouseDown(d.x, d.y); await sleep(80);
  const DX = 240, DY = 120;
  for (let i = 1; i <= 8; i += 1) { await app.mouseMove(d.x + (DX * i) / 8, d.y + (DY * i) / 8); await sleep(25); }
  const gDrag = await ghost(app);
  ok('C2: during a click-drag the ghost outline FOLLOWS the pointer - anchored at the press, sized to the rectangle dragged so far (about 240 x 120)', !!gDrag && gDrag.display === 'block' && near(gDrag.left, d.x) && near(gDrag.top, d.y) && near(gDrag.width, DX, 6) && near(gDrag.height, DY, 6), JSON.stringify({ d, gDrag }));
  await app.mouseUp(d.x + DX, d.y + DY);
  await waitSoft(app, "!!document.querySelector('.board-popup')", { label: 'popup', timeout: 4000 });
  const cd = await firstCard(app);
  ok('C2: on release the card has the DRAGGED size and sits where the drag began, and its pop-up is open', (await cards(app)) === 1 && !!cd && near(cd.left, d.x) && near(cd.top, d.y) && near(cd.width, DX, 6) && cd.height >= DY - 6 && (await popupOpen(app)), JSON.stringify({ d, cd }));
  await app.key('Escape'); await sleep(500);

  // ===== C7: the starters ==========================================================================================================================================================
  await seedBoard(app);
  const s0 = await app.evalJs("(() => { const e = document.querySelector('.wz-beginnings[data-beginnings=\"board\"]'); return e ? { opacity: getComputedStyle(e).opacity, visibility: getComputedStyle(e).visibility } : null; })()");
  const door0 = await app.evalJs("(() => { const b = document.querySelector('.wz-beginnings[data-beginnings=\"board\"] .wz-beginning'); if (!b) return null; const cs = getComputedStyle(b); return { opacity: cs.opacity, border: cs.borderTopWidth + ' ' + cs.borderTopStyle, radius: cs.borderTopLeftRadius }; })()");
  // SUPERSEDED (#136, Fable, Nov 25, 10:50 pm: fix the faint starters on every Board): the 40% is the outline's alone; the words and icons are solid. The original, verbatim:
  //  ok('C7b: at rest each starter is a thin SQUARE outline at about 40% opacity (1px solid, no radius, opacity 0.4)', !!door0 && door0.opacity === '0.4' && door0.border === '1px solid' && door0.radius === '0px', JSON.stringify(door0));
  ok('C7b [#136 successor]: at rest each starter is solid inside a thin SQUARE outline (1px solid, no radius, opacity 1; the outline is drawn at about 40%)', !!door0 && door0.opacity === '1' && door0.border === '1px solid' && door0.radius === '0px', JSON.stringify(door0));
  const sp = await emptyPoint(app);
  await app.mouseMove(sp.x, sp.y); await app.mouseDown(sp.x, sp.y); await sleep(700);   // HELD: the fade is about the first PRESS, not the release
  const s1 = await app.evalJs("(() => { const e = document.querySelector('.wz-beginnings[data-beginnings=\"board\"]'); return e ? { opacity: getComputedStyle(e).opacity, visibility: getComputedStyle(e).visibility, faded: e.dataset.faded } : null; })()");
  await app.mouseUp(sp.x, sp.y); await waitSoft(app, "!!document.querySelector('.board-popup')", { timeout: 3000 }); await app.key('Escape'); await sleep(400);
  ok('C7: the empty board\'s starters are there at first (opaque, visible) and FADE OUT on the first press anywhere on the board (faded, opacity 0, no longer visible - while the pointer is still down)', !!s0 && s0.opacity === '1' && s0.visibility === 'visible' && !!s1 && s1.faded === 'true' && s1.opacity === '0' && s1.visibility === 'hidden', JSON.stringify({ s0, s1 }));
  await seedBoard(app);
  const door = await app.evalJs("(() => { const b = document.querySelector('.wz-beginning[data-beginning=\"newCard\"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (!door) ok('C7: the New card starter exists', false);
  else {
    await app.mouseMove(door.x, door.y); await app.mouseDown(door.x, door.y); await sleep(60); await app.mouseUp(door.x, door.y);
    await waitSoft(app, "!!document.querySelector('.board-popup')", { timeout: 4000 });
    ok('C7: a starter pressed AS the first click still does its act - exactly ONE card, its pop-up open (the fade does not eat the click, and the press made no card of its own)', (await cards(app)) === 1 && (await popupOpen(app)), JSON.stringify({ cards: await cards(app) }));
    await app.key('Escape'); await sleep(300);
  }

  // ===== C12 / C13: the interim row inside the canvas; the title as plain text ==================================================================================================
  {
    const grouped = await seedBoard(app, [
      { id: 'gr-a', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'Grouped A', groupId: 'gr-g' },
      { id: 'gr-b', kind: 'text', x: 0.4, y: 0.1, w: 0.2, h: 0.1, z: 2, text: 'Grouped B', groupId: 'gr-g' },
    ]);
    if (!grouped) ok('C12 fixture: the grouped board opened', false);
    else {
      const top0 = await app.evalJs("Math.round(document.querySelector('.board-canvas').getBoundingClientRect().top * 10) / 10");
      const stripBefore12 = await strip(app);
      const gcard = await app.evalJs("(() => { const r = document.querySelector('[data-box-id=\"gr-a\"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      await app.mouseMove(gcard.x, gcard.y); await app.mouseDown(gcard.x, gcard.y); await sleep(60); await app.mouseUp(gcard.x, gcard.y); await sleep(500);
      // ARCHIVED PARK (#13 step 14): archive/board-click-create.mjs.parked.md record 2
      const title = await app.evalJs(`(() => { const b = document.querySelector('.crumb-rename-btn'); if (!b) return null; const cs = getComputedStyle(b);
        const probe = document.createElement('span'); probe.className = 'crumb-here'; b.parentElement.appendChild(probe); const ps = getComputedStyle(probe);
        const out = { bg: cs.backgroundColor, border: cs.borderTopWidth + ' ' + cs.borderTopStyle, cursor: cs.cursor, sameFont: cs.fontFamily === ps.fontFamily && cs.fontSize === ps.fontSize && cs.fontWeight === ps.fontWeight, sameColour: cs.color === ps.color };
        probe.remove(); return out; })()`);
      ok('C13: the board\'s name has NO button face - transparent ground, no border - and reads as the crumb text (same family, size, weight and colour as .crumb-here) with a text cursor',
        !!title && /rgba\(0, 0, 0, 0\)|transparent/.test(title.bg) && (/^0px/.test(title.border) || /none/.test(title.border)) && title.cursor === 'text' && title.sameFont && title.sameColour, JSON.stringify(title));
    }
  }

  // ===== C8: where it does not belong ================================================================================================================================================
  for (const mode of ['storyboard', 'outline']) {
    await seedBoard(app);
    await app.evalJs(`document.querySelector('[data-board-mode-tab="${mode}"]')?.click()`); await sleep(700);
    const clickAt = await app.evalJs("(() => { const r = (document.querySelector('.board-canvas-wrap') || document.body).getBoundingClientRect(); return { x: Math.round(r.left + 120), y: Math.round(r.top + 120) }; })()");
    await app.mouseMove(clickAt.x, clickAt.y); await app.mouseDown(clickAt.x, clickAt.y); await sleep(60); await app.mouseUp(clickAt.x, clickAt.y); await sleep(500);
    ok(`C8: in ${mode.toUpperCase()} a click on empty space makes no card and opens no pop-up (those projections have their own card doors)`, (await cards(app)) === 0 && !(await popupOpen(app)), JSON.stringify({ cards: await cards(app) }));
  }
  {
    await app.emulateDpr(1, 1400, 900);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50');");
    await app.reload(); await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
    await waitSoft(app, "!document.querySelector('.wz-splash')", { timeout: 14000 });
    // DRIVER re-point 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal): /journal is the Notes Board, an ordinary Board; the Shelf's is a system Board. The line as it stood, verbatim:
    //   await app.evalJs("location.hash = '#/journal'");
    await app.evalJs("location.hash = '#/shelf-board'");
    const sys = await waitSoft(app, "!!document.querySelector('.board-canvas')", { label: 'the system Board', timeout: 9000 });
    await sleep(900);
    const sp2 = sys ? await emptyPoint(app) : null;
    if (!sp2) ok('C8: a system board (Journal) with an empty point on its canvas', false, String(sys));
    else {
      await app.mouseMove(sp2.x, sp2.y); await app.mouseDown(sp2.x, sp2.y); await sleep(60); await app.mouseUp(sp2.x, sp2.y); await sleep(500);
      ok('C8: on a SYSTEM board (its cards are derived) a click on empty space makes no card and opens no pop-up', (await cards(app)) === 0 && !(await popupOpen(app)), JSON.stringify({ cards: await cards(app) }));
    }
  }
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const failed = checks.filter((c) => !c.pass);
// eslint-disable-next-line no-console
console.log(failed.length === 0 ? `\nBOARD-CLICK-CREATE VERIFY: PASS (${checks.length} checks)` : `\nBOARD-CLICK-CREATE VERIFY: FAIL - ${failed.length}/${checks.length}\n` + failed.map((c) => '  FAIL ' + c.name + ' | ' + String(c.detail).slice(0, 240)).join('\n'));
process.exit(failed.length === 0 ? 0 : 1);
