// THE INK STUDIO, SLICE 1b.2 - MANY-STEP UNDO AND REDO FOR DRAWING (Fable, Dec 2, 2:08 pm: "many-step Undo and Redo for drawing, apart from her words' Undo; a stack of
// changes for the sitting, nothing saved"). Two buttons where the one arrow stood (keys came with 2.8).
//   U1  three strokes, then Undo three times: 2, 1, 0 strokes, each step saved as drawn
//   U2  Redo three times: the three strokes return, point for point
//   U3  a new stroke after an Undo empties Redo
//   U4  an erase is a step like any other
//   U5  for the sitting: she leaves the page and comes back, and Undo still steps back
//   U6  nothing saved: after a reload neither button is offered, and no new key appeared in storage
//   U7  apart from her words: Undo leaves her text alone, and Ctrl+Z in INK changes no stroke
//   U8  neither button in Free Write's typing half
// THE REAL APP, a real mouse. Run: node scripts/harness/visual-1b-undo.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
// Machina, Flux and Arbor (its theme id is 'plateau'); every theme's run reads back the theme the page wears
const THEMES = ['machina', 'flux', 'plateau'];

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (called, pass, detail = '') => mark(`[${theme}] ${called}`, pass, detail);
const mark = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const WORDS = 'The coat stayed on the seat.';
const line = (y) => [{ x: 0.3, y }, { x: 0.45, y: y + 0.02 }, { x: 0.6, y }];

await withHarness(async (app) => {
  for (theme of THEMES) {
  const { press: tap, unreached } = presser(app, sleep);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
  const id = await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, ${JSON.stringify(WORDS)}); await window.__vi.sleep(1500); return id;`);
  await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  ok('T the page wears the theme asked for', worn === theme, { worn });

  const strokes = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
  const shape = (list) => JSON.stringify(list.map((s) => [!!s.eraser, s.points.map((p) => [p.x, p.y])]));
  const draw = async (points) => {
    const r = await run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
    const at = (p) => ({ x: r.x + p.x * r.w, y: r.y + p.y * r.h, pointerType: 'mouse', button: 'left' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...at(points[0]), buttons: 1, clickCount: 1 });
    for (const p of points.slice(1)) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at(p), buttons: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at(points.at(-1)), buttons: 0, clickCount: 1 });
    await sleep(700);
  };
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> const buttons = () => run(app, "const b = (s) => { const e = document.querySelector('.wz-ink-sheet > ' + s); if (!e) return null; const r = e.getBoundingClientRect(); return { off: e.disabled, name: e.getAttribute('aria-label'), x: r.left, y: r.top, w: r.width, h: r.height }; }; return { undo: b('.ink-undo'), redo: b('.ink-redo') };");
  const buttons = () => run(app, "const b = (s) => { const e = document.querySelector('.wz-ink-turn[data-turn=' + s + ']'); if (!e) return null; const r = e.getBoundingClientRect(); return { off: e.disabled, name: e.getAttribute('aria-label'), x: r.left, y: r.top, w: r.width, h: r.height }; }; return { undo: b('undo'), redo: b('redo') };");
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> const press = async (sel) => { const live = await run(app, `const b = document.querySelector('.wz-ink-sheet > ${sel}'); return !!b && !b.disabled;`); if (!live) { await sleep(700); return false; } return tap('.wz-ink-sheet > ' + sel, 700); };
  const press = async (sel) => { const live = await run(app, `const b = document.querySelector('${sel}'); return !!b && !b.disabled;`); if (!live) { await sleep(700); return false; } return tap(sel, 700); };

  const atStart = await buttons();
  ok('U0 (premise): INK is on a Page with her words, nothing drawn, neither button offered', (await strokes()).length === 0 && !atStart.undo && !atStart.redo, atStart);

  await draw(line(0.45)); await draw(line(0.55)); await draw(line(0.65));
  const three = await strokes();
  const b1 = await buttons();
  ok('U1a three strokes: Undo offered and live, Redo beside it and still, the two not on top of each other', three.length === 3 && !!b1.undo && !b1.undo.off && !!b1.redo && b1.redo.off && (b1.redo.y >= b1.undo.y + b1.undo.h - 1 || b1.redo.x >= b1.undo.x + b1.undo.w - 1), b1);
  const counts = [];
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> for (let i = 0; i < 3; i++) { await press('.ink-undo'); counts.push((await strokes()).length); }
  for (let i = 0; i < 3; i++) { await press('.wz-ink-turn[data-turn=undo]'); counts.push((await strokes()).length); }
  const b2 = await buttons();
  ok('U1 Undo three times steps back one stroke each time, saved: 2, 1, 0; then Undo rests and Redo is live', counts.join() === '2,1,0' && !!b2.undo && b2.undo.off && !!b2.redo && !b2.redo.off, { counts, b2 });
  const back = [];
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> for (let i = 0; i < 3; i++) { await press('.ink-redo'); back.push((await strokes()).length); }
  for (let i = 0; i < 3; i++) { await press('.wz-ink-turn[data-turn=redo]'); back.push((await strokes()).length); }
  ok('U2 Redo three times brings them back, point for point', back.join() === '1,2,3' && shape(await strokes()) === shape(three), { back });

  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> await press('.ink-undo');
  await press('.wz-ink-turn[data-turn=undo]');
  await draw(line(0.75));
  const b3 = await buttons();
  ok('U3 a new stroke after an Undo empties Redo', (await strokes()).length === 3 && !!b3.redo && b3.redo.off && !!b3.undo && !b3.undo.off, b3);

  const beforeErase = await strokes();
  await tap('.wz-ink-eraser', 300);
  const armed = await app.evalJs("!!document.querySelector('.wz-ink-eraser[aria-pressed=\"true\"]')");
  await draw([{ x: 0.4, y: 0.4 }, { x: 0.42, y: 0.8 }]);
  const erased = await strokes();
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> await press('.ink-undo');
  await press('.wz-ink-turn[data-turn=undo]');
  ok('U4 an erase is a step like any other', erased.length === beforeErase.length + 1 && erased.at(-1).eraser === true && shape(await strokes()) === shape(beforeErase), { armed, before: beforeErase.length, erased: erased.length });

  // for the sitting. A Journal Page comes back in Free Write, which never shows drawing buttons: go to Draft and INK again, and say whether that was reached (so U5 and U6 ask where buttons can be)
  const inkAgain = () => run(app, "await window.__vi3.stage('draft'); await window.__vi.openDrawer(); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900); return !!document.querySelector('.wz-ink-face');");
  await app.evalJs("location.hash = '#/'");
  await sleep(900);
  await app.evalJs(`location.hash = '#/page/${id}'`);
  await app.waitFor("!!document.querySelector('.wz-ink-sheet')", { label: 'the Page again' });
  await sleep(900);
  const in5 = await inkAgain();
  const n5 = (await strokes()).length;
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> const did5 = await press('.ink-undo');
  const did5 = await press('.wz-ink-turn[data-turn=undo]');
  ok('U5 for the sitting: after leaving the Page and coming back, Undo still steps back', in5 && did5 && n5 === 3 && (await strokes()).length === 2, { in5, n5, did5 });

  const text = await run(app, `return window.__vi3.entry(${JSON.stringify(id)}).text;`);
  const n7 = (await strokes()).length;
  // PARKED 2026-12-03 (VISUAL 2.8, Fable 4:19 pm: Ctrl+Z and Ctrl+Shift+Z are the drawing's while the pen is on and no text holds the caret). The lines as they stood, verbatim:
  //  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 2, windowsVirtualKeyCode: 90, key: 'z', code: 'KeyZ' });
  //  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, windowsVirtualKeyCode: 90, key: 'z', code: 'KeyZ' });
  //  await sleep(600);
  //  ok('U7 apart from her words: her text is as it was, and Ctrl+Z in INK changes no stroke (no key does this)', text === WORDS && (await strokes()).length === n7, { text, n7 });
  const ctrlZ = async (shift) => { const k = { modifiers: shift ? 10 : 2, windowsVirtualKeyCode: 90, key: shift ? 'Z' : 'z', code: 'KeyZ' }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...k }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...k }); await sleep(600); };
  await ctrlZ(false);
  const k1 = (await strokes()).length;
  await ctrlZ(true);
  ok('U7 [successor, 2.8]: apart from her words: Ctrl+Z in INK steps back one stroke and Ctrl+Shift+Z brings it, her text as it was', text === WORDS && k1 === n7 - 1 && (await strokes()).length === n7, { text, n7, k1 });

  const keys = await app.evalJs("Object.keys(localStorage).filter((k) => /undo|redo|history|step/i.test(k)).join()");
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.reload();
  await sleep(1500);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
  await app.waitFor("!!document.querySelector('.wz-ink-sheet')", { label: 'the Page after a reload' });
  const in6 = await inkAgain();
  const b6 = await buttons();
  ok('U6 nothing saved: no new key in storage, and after a reload neither button is offered', in6 && keys === '' && (await strokes()).length === 2 && !b6.undo && !b6.redo, { in6, keys, b6 });

  await draw(line(0.5));
  await run(app, "await window.__vi3.stage('freewrite'); await window.__vi.sleep(900);");
  const b8 = await buttons();
  const sheetThere = await app.evalJs("!!document.querySelector('.wz-ink-sheet')");
  ok('U8 neither button in Free Write\'s typing half', sheetThere && !b8.undo && !b8.redo, b8);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-1B-UNDO VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
