// VISUAL 2.8 - THE DRAWING'S KEYS (Fable, Dec 3, 4:19 pm): P, E and S, and Ctrl+Z with Ctrl+Shift+Z for the drawing, only while the pen is on and no text holds the caret. With a caret in
// her words every key is hers. On a Page the three letters are not taken: on a Doc page a typed letter puts the pen down and lands in her words (Fable, Nov 25, "typing lands, always").
// Each theme runs whole (Machina, Flux, Arbor by its id 'plateau') and reads back the theme the page wears.
//   K1  a Page, pen on: Ctrl+Z steps back one stroke, Ctrl+Shift+Z brings it, her words untouched
//   K2  a Page, pen on: a typed "e" still puts the pen down and lands in her words, no stroke changed
//   K3  pen off, caret in her words: "pes" is typed into her words, Ctrl+Z changes no stroke, no tool changed
//   K4  a Page, pen on, caret put back in her words: Ctrl+Z changes no stroke
//   K5  a Board, pen on: E takes the eraser, S Select, P the brush again, and the next stroke is what the key said
//   K6  Ctrl+E and Shift+E are not the keys: no tool changes
//   K7  a Board, pen on: Ctrl+Z and Ctrl+Shift+Z step the drawing, and the Board's own Ctrl+Z never hears them
//   K8  an open Sheet, caret in her notes: "pes" is typed into the notes, no tool changes, Ctrl+Z changes no stroke (it is her notes' own Undo)
//   K9  an open Sheet, focus on a tool: E, S, P and Ctrl+Z, Ctrl+Shift+Z work on the Sheet's drawing
//   K10 caret in her notes, then a stroke on the Sheet: the caret is out of her notes, the focus stays on the Sheet (2.8b, Fable, Dec 3, 5:50 pm)
//   K11 then the keys act on the Sheet's drawing, not on her notes and not on the Board behind
//   K12 a press in her notes puts the caret back
// THE REAL APP, a real mouse and real key events. Run: node scripts/harness/visual-2-keys.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const THEMES = ['machina', 'flux', 'plateau'];

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  [${theme}] ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const WORDS = 'The coat stayed on the seat.';
const KEYS = { p: ['KeyP', 80], e: ['KeyE', 69], s: ['KeyS', 83], z: ['KeyZ', 90] };

await withHarness(async (app) => {
  for (theme of THEMES) {
    const { press: tap, unreached } = presser(app, sleep);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    const load = async () => { await app.evalJs(PAGE); await app.evalJs(PAGE3); };
    await load();

    // a real key: a bare letter types where the focus takes it; a Ctrl chord types nothing
    const key = async (k, { ctrl = false, shift = false } = {}) => {
      const [code, vk] = KEYS[k];
      const modifiers = (ctrl ? 2 : 0) | (shift ? 8 : 0);
      const name = shift ? k.toUpperCase() : k;
      const down = ctrl ? { type: 'rawKeyDown' } : { type: 'keyDown', text: name };
      await app.cdp('Input.dispatchKeyEvent', { ...down, key: name, code, windowsVirtualKeyCode: vk, modifiers });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk, modifiers });
      await sleep(500);
    };
    const undoKey = () => key('z', { ctrl: true });
    const redoKey = () => key('z', { ctrl: true, shift: true });
    // a real stroke across the part of `selector` that is on screen, from (u0, v) to (u1, v) in its own widths and heights
    const draw = async (selector, u0, u1, v) => {
      const r = await run(app, `const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); const top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom); return { x: r.left, y: top, w: r.width, h: bottom - top };`);
      const at = (u) => ({ x: r.x + u * r.w, y: r.y + v * r.h, pointerType: 'mouse', button: 'left' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...at(u0), buttons: 1, clickCount: 1 });
      for (const u of [(u0 + u1) / 2, u1]) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at(u), buttons: 1 });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at(u1), buttons: 0, clickCount: 1 });
      await sleep(700);
    };
    const tools = (scope) => run(app, `const q = (s) => document.querySelector(${JSON.stringify(scope)} + ' ' + s); const on = (s) => (q(s) ? q(s).getAttribute('aria-pressed') === 'true' : null); return { eraser: on('.wz-ink-eraser'), select: on('.wz-ink-select') };`);
    const is = (t, eraser, select) => t.eraser === eraser && t.select === select;
    const focused = () => run(app, "const a = document.activeElement; return a ? a.tagName.toLowerCase() + '.' + String(a.getAttribute('class') || '').split(' ')[0] : null;");

    // ---- a Page
    const id = await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, ${JSON.stringify(WORDS)}); await window.__vi.sleep(1500); return id;`);
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok('T the page wears the theme asked for', worn === theme, { worn });
    const page = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return { strokes: (e && e.strokes) || [], text: (e && e.text) || '' };`);
    const paper = () => run(app, 'return window.__vi3.paper();');
    const shape = (list) => JSON.stringify(list.map((s) => [!!s.eraser, s.points.map((p) => [p.x, p.y])]));
    await draw('.wz-ink-sheet', 0.3, 0.6, 0.45);
    await draw('.wz-ink-sheet', 0.3, 0.6, 0.6);
    const two = await page();
    await undoKey();
    const back = await page();
    await redoKey();
    const again = await page();
    ok('K1 a Page, pen on: Ctrl+Z steps back one stroke, Ctrl+Shift+Z brings it, her words untouched', two.strokes.length === 2 && back.strokes.length === 1 && shape(again.strokes) === shape(two.strokes) && again.text === WORDS && (await paper()) === 'ink', { two: two.strokes.length, back: back.strokes.length, again: again.strokes.length, paper: await paper() });

    await key('e');
    await sleep(1500);
    // her words reach the store at her pause (up to 2.5 s since storage step 2): wait for them, not for a clock (Fable, Dec 24, L117)
    await app.waitFor(`((window.__vi3.entry(${JSON.stringify(id)}) || {}).text || '').length > ${WORDS.length}`, { label: 'the letter in the store', timeout: 8000 }).catch(() => {});
    const typed = await page();
    ok('K2 a Page, pen on: a typed "e" still puts the pen down and lands in her words, no stroke changed', (await paper()) !== 'ink' && typed.text.length === WORDS.length + 1 && typed.text.includes('e') && shape(typed.strokes) === shape(two.strokes), { paper: await paper(), text: typed.text });

    await run(app, `window.__vi3.caretAt(${WORDS.length + 1});`);
    for (const k of ['p', 'e', 's']) await key(k);
    await sleep(1500);
    await undoKey();
    const inWords = await page();
    await run(app, 'await window.__vi.openDrawer(); await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);');
    const after = await tools('.wz-sliver-panel');
    ok('K3 pen off, caret in her words: "pes" is typed into her words, Ctrl+Z changes no stroke, no tool changed', inWords.text.includes('pes') && shape(inWords.strokes) === shape(two.strokes) && is(after, false, false), { text: inWords.text, n: inWords.strokes.length, after });

    await run(app, 'window.__vi3.caretAt(3);');
    await sleep(300);
    const had = { paper: await paper(), at: await focused() };
    await undoKey();
    const kept = await page();
    ok('K4 a Page, pen on, caret put back in her words: Ctrl+Z changes no stroke', had.paper === 'ink' && /forward-only-editor/.test(had.at) && shape(kept.strokes) === shape(two.strokes), { had, n: kept.strokes.length });

    // ---- a Board, through the door
    const board = await run(app, 'if (document.activeElement) document.activeElement.blur(); const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
    const entry = () => run(app, `await new Promise((r) => setTimeout(r, 2400)); if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(board)}); return { boxes: ((e && e.boxes) || []).filter((b) => !b.deletedAt && !b.purgedAt), strokes: (e && e.strokes) || [] };`);
    await draw('.wz-board-ink-sheet', 0.5, 0.75, 0.25);
    const first = (await entry()).strokes;
    await key('e');
    const e1 = await tools('.wz-sliver-panel');
    await draw('.wz-board-ink-sheet', 0.55, 0.6, 0.45);
    const afterE = (await entry()).strokes;
    await key('s');
    const s1 = await tools('.wz-sliver-panel');
    await key('p');
    const p1 = await tools('.wz-sliver-panel');
    await draw('.wz-board-ink-sheet', 0.5, 0.75, 0.55);
    const afterP = (await entry()).strokes;
    ok('K5 a Board, pen on: E takes the eraser, S Select, P the brush again, and the next stroke is what the key said', first.length === 1 && is(e1, true, false) && afterE.length === 2 && afterE[1].eraser === true && is(s1, false, true) && is(p1, false, false) && afterP.length === 3 && !afterP[2].eraser, { e1, s1, p1, n: [first.length, afterE.length, afterP.length] });

    await key('e', { ctrl: true });
    const c1 = await tools('.wz-sliver-panel');
    await key('e', { shift: true });
    const c2 = await tools('.wz-sliver-panel');
    ok('K6 Ctrl+E and Shift+E are not the keys: no tool changes', is(c1, false, false) && is(c2, false, false), { c1, c2 });

    await run(app, "window.__heard = 0; window.__hear = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') window.__heard++; }; window.addEventListener('keydown', window.__hear);");
    await undoKey();
    const bBack = (await entry()).strokes;
    await redoKey();
    const bAgain = (await entry()).strokes;
    const heard = await run(app, "window.removeEventListener('keydown', window.__hear); return window.__heard;");
    ok("K7 a Board, pen on: Ctrl+Z and Ctrl+Shift+Z step the drawing, and the Board's own Ctrl+Z never hears them", bBack.length === 2 && shape(bAgain) === shape(afterP) && heard === 0, { back: bBack.length, again: bAgain.length, heard });

    // ---- a Sheet, opened large
    const studio = '.wz-sliver-panel .wz-ink-studio';
    if (await run(app, `return document.querySelector(${JSON.stringify(studio)})?.getAttribute('aria-expanded') !== 'true';`)) await tap(studio);
    await tap('.wz-sliver-panel [data-ink-row="sheets"]');
    await tap('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1500);
    const sheet = async () => (await entry()).boxes.find((b) => b.sheet) ?? null;
    const strokesOf = async () => (await sheet())?.strokes ?? [];
    const noteOf = async () => { const e = await entry(); const s = e.boxes.find((b) => b.sheet); return e.boxes.find((b) => b.kind === 'text' && s?.groupId && b.groupId === s.groupId)?.text ?? ''; };
    await draw('.wz-sheet-pop .wz-sheet-draw', 0.2, 0.8, 0.3);
    await draw('.wz-sheet-pop .wz-sheet-draw', 0.2, 0.8, 0.5);
    const drawn = await strokesOf();
    await tap('.wz-sheet-notes .board-popup-editor', 500);
    const inNotes = await focused();
    for (const k of ['p', 'e', 's']) await key(k);
    await sleep(900);
    const note = await noteOf();
    // Ctrl+Z with the caret there is her notes' own Undo, not the drawing's
    await undoKey();
    const k8 = await tools('.wz-sheet-tools');
    ok('K8 an open Sheet, caret in her notes: "pes" is typed into the notes, no tool changes, Ctrl+Z changes no stroke', drawn.length === 2 && note.includes('pes') && is(k8, false, false) && shape(await strokesOf()) === shape(drawn), { inNotes, note, k8 });
    // VISUAL 2.8b: a stroke that starts on a Sheet takes the caret out of her notes
    const where = () => run(app, "const a = document.activeElement; return { notes: !!a?.closest?.('.wz-sheet-notes'), sheet: !!a?.closest?.('.wz-sheet-pop'), ring: a ? getComputedStyle(a).outlineStyle : '' };");
    const boardWas = shape((await entry()).strokes);
    const noteWas = await noteOf();
    await tap('.wz-sheet-notes .board-popup-editor', 500);
    const was = await where();
    await draw('.wz-sheet-pop .wz-sheet-draw', 0.2, 0.8, 0.7);
    const now = await where();
    ok('K10 an open Sheet, caret in her notes: a stroke on the Sheet takes the caret out, and the focus stays on the Sheet', was.notes && !now.notes && now.sheet && now.ring === 'none' && (await strokesOf()).length === 3, { was, now });

    await key('e');
    const a1 = await tools('.wz-sheet-tools');
    await key('s');
    const a2 = await tools('.wz-sheet-tools');
    await key('p');
    const a3 = await tools('.wz-sheet-tools');
    await undoKey();
    const aBack = (await strokesOf()).length;
    await redoKey();
    const aAgain = (await strokesOf()).length;
    const noteNow = await noteOf();
    ok("K11 then E, S, P and Ctrl+Z, Ctrl+Shift+Z act on the Sheet's drawing: nothing typed into her notes, the Board's drawing untouched", is(a1, true, false) && is(a2, false, true) && is(a3, false, false) && aBack === 2 && aAgain === 3 && noteNow === noteWas && shape((await entry()).strokes) === boardWas, { a1, a2, a3, n: [aBack, aAgain], noteWas, noteNow });

    await tap('.wz-sheet-notes .board-popup-editor', 500);
    const pressed = await where();
    await key('s');
    await sleep(900);
    const noteBack = await noteOf();
    const k12 = await tools('.wz-sheet-tools');
    ok('K12 a press in her notes puts the caret back: letters type there and are no tool', pressed.notes && noteBack.length === noteWas.length + 1 && is(k12, false, false), { pressed, noteWas, noteBack, k12 });

    const three = await strokesOf();
    await tap('.wz-sheet-tools .wz-ink-select', 400);
    await tap('.wz-sheet-tools .wz-ink-select', 400);
    await key('e');
    const t1 = await tools('.wz-sheet-tools');
    await key('s');
    const t2 = await tools('.wz-sheet-tools');
    await key('p');
    const t3 = await tools('.wz-sheet-tools');
    await undoKey();
    const sBack = await strokesOf();
    await redoKey();
    const sAgain = await strokesOf();
    ok('K9 an open Sheet, focus on a tool: E, S, P and Ctrl+Z, Ctrl+Shift+Z work on the Sheet\'s drawing', three.length === 3 && is(t1, true, false) && is(t2, false, true) && is(t3, false, false) && sBack.length === 2 && shape(sAgain) === shape(three), { t1, t2, t3, n: [three.length, sBack.length, sAgain.length] });
    ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-KEYS VERIFY: ${failed || checks.length < 42 ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed || checks.length < 42 ? 1 : 0);
