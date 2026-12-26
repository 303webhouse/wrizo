// LETTERING ON A BOARD'S OWN INK (Fable, Dec 4, 11:12 am: "go, as planned"; the build list's 2.3, "text boxes on a Board: yes"). The same six kinds as in a Sheet, drawn on the Board's own drawing; her words
// are typed in the card editor, in a small box by the lettering. Nothing new is saved: the Board row's own `strokes`, with the `letter` a Sheet's strokes already carry.
//   L1  the Board's Studio offers Lettering (six kinds and Upright) and no Frames
//   L2  Speech: drag out its place on the Board, and the words open in a box by it, in the window, off the balloon, with the caret
//   L3  typed words (P, E and S among them) are letters, kept in the balloon and painted inside it on the Board's own paper
//   L4  Done: the box goes, and no card was made or moved
//   L5  a double tap opens the words again; Esc closes the words, and the pen stays on
//   L6  the paste wall stands in the words
//   L7  a balloon left with no words goes
//   L8  a drag elsewhere on the drawing closes the open words, keeps them, and makes the next one
//   L9  Undo takes a new one away and Redo brings it back with its words
//   L10 Select moves a balloon, words and tail with it
//   L11 a Sheet opened over the Board keeps its own words box; closed, the Board's opens again
//   L12 the pen put down: the box closes and the words are kept
//   L13 saved, and painted after a reload with the pen down; her card stands where it stood
//   L14 a narrow window: the lettering is shown, and there is no pen and no words box
//   T   each theme, read back: the words stand out in the balloon on the Board, and on the Board beside her page
// Every place is right of u = 0.28: the INK drawer lies over the Board's left side where the margin is too narrow for it.
// THE REAL APP, trusted pointer and key events. Run: node scripts/harness/visual-2-board-lettering.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const SHEET = '.wz-board-ink-sheet';
const BOX = '.wz-letter-box';
const WORDS = `${BOX} .board-popup-editor`;
const BODY = '.wz-sliver-panel [data-ink-row-body="lettering"]';
const CARD = { id: 'bl-card', kind: 'text', x: 0.72, y: 0.06, w: 0.2, h: 0.09, z: 1, text: 'A card of hers' };

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);

  const load = async () => { await app.evalJs(PAGE); await app.evalJs(PAGE3); };
  await load();
  const { press, unreached } = presser(app, sleep);
  const exists = (sel) => run(app, `return !!document.querySelector(${JSON.stringify(sel)});`);
  const rect = (sel) => run(app, `const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };`);
  const mouse = (type, x, y, clickCount = 1) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount, pointerType: 'mouse' });
  // a place on the Board's drawing, u and v both in its widths; a press there must meet the drawing
  let d = { x: 0, y: 0, w: 1, h: 1 };
  const at = (u, v) => [d.x + u * d.w, d.y + v * d.w];
  const measure = async () => { d = (await rect(SHEET)) ?? d; };
  const meets = async (x, y) => {
    const hit = await run(app, `const e = document.elementFromPoint(${x}, ${y}); return e && e.closest(${JSON.stringify(SHEET)}) ? null : e ? e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '').split(' ')[0] : 'nothing';`);
    if (hit) unreached.push({ selector: SHEET, at: [Math.round(x), Math.round(y)], why: 'under ' + hit });
    return !hit;
  };
  const drag = async (uvs) => {
    await measure();
    const pts = uvs.map(([u, v]) => at(u, v));
    if (!(await meets(...pts[0]))) return;
    await mouse('mousePressed', ...pts[0]);
    for (const p of pts.slice(1)) await mouse('mouseMoved', ...p);
    await mouse('mouseReleased', ...pts.at(-1));
    await sleep(800);
  };
  const doubleTap = async (u, v) => {
    await measure();
    const p = at(u, v);
    if (!(await meets(...p))) return;
    for (const n of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await mouse(type, ...p, n);
    await sleep(900);
  };
  const esc = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(700); };
  const studio = async () => {
    // SUPERSEDED (Dec 25, piece H: the Board's pen is the Draw square; the side handle and the Board's own tab are gone), verbatim:
    //> if (await run(app, "return document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false';")) await press('.wz-sliver-grip', 700);
    //> if (!(await exists('.wz-sliver-panel .wz-ink-face'))) await press('#wz-sliver-tab-ink', 1200);
    if (!(await exists('.wz-sliver-panel .wz-ink-face'))) {
      if (await run(app, "return document.querySelector('[data-board-edge=\"draw\"]')?.getAttribute('aria-pressed') === 'true';")) await press('[data-board-edge="draw"]', 700);
      await press('[data-board-edge="draw"]', 1200);
    }
    if (await run(app, "return document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true';")) await press('.wz-sliver-panel .wz-ink-studio', 600);
  };
  const studioRow = async (row) => {
    await studio();
    const open = await run(app, "return document.querySelector('.wz-sliver-panel [data-ink-row][aria-expanded=\"true\"]')?.getAttribute('data-ink-row') ?? null;");
    if (open && open !== row) await press(`.wz-sliver-panel [data-ink-row="${open}"]`);
    if (open !== row) await press(`.wz-sliver-panel [data-ink-row="${row}"]`);
  };
  const take = async (kind) => {
    await studioRow('lettering');
    const chip = `${BODY} .wz-ink-form[data-letter="${kind}"]`;
    if ((await exists(chip)) && (await run(app, `return document.querySelector(${JSON.stringify(chip)}).getAttribute('aria-pressed') !== 'true';`))) await press(chip);
  };
  const wordsText = () => run(app, `return document.querySelector(${JSON.stringify(WORDS)})?.textContent ?? null;`);
  const done = async () => { if (await exists(BOX)) await press(`${BOX} .wz-letter-done`, 900); };
  // the canvas's own pixels in a patch around a point of the screen: darkest and lightest brightness there, how much of it is solid, and whether the point is in the window
  const patch = (canvas, x, y, half) => run(app, `const c = document.querySelector(${JSON.stringify(canvas)}); if (!c) return null; const r = c.getBoundingClientRect(), k = c.width / r.width; if (!(Math.round(${half} * 2 * k) >= 1)) return null; const d = c.getContext('2d').getImageData(Math.round((${x} - ${half} - r.left) * k), Math.round((${y} - ${half} - r.top) * k), Math.round(${half} * 2 * k), Math.round(${half} * 2 * k)).data; let lo = 999, hi = -1, solid = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; solid++; const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; if (l < lo) lo = l; if (l > hi) hi = l; } return { lo, hi, solid: solid / (d.length / 4), seen: ${x} > 0 && ${x} < innerWidth && ${y} > 0 && ${y} < innerHeight };`);
  const COMMITTED = `${SHEET} canvas.ink-committed`;
  // the balloon's fill beside the Board's own ground, as two RGB triples (Flux's canvas is clear over its drawn circuit layer: the ground is that layer's)
  const fillAndGround = (x, y) => run(app, `const c = document.querySelector(${JSON.stringify(COMMITTED)}); if (!c) return null; const r = c.getBoundingClientRect(), k = c.width / r.width; const p = c.getContext('2d').getImageData(Math.round((${x} - r.left) * k), Math.round((${y} - r.top) * k), 1, 1).data; const own = (el) => el ? (getComputedStyle(el).backgroundColor.match(/[\\d.]+/g) || []).map(Number) : []; let n = own(document.querySelector('.board-canvas')), from = 'canvas'; if (n.length === 4 && n[3] === 0) { n = own(document.querySelector('[data-flux3-layer]')); from = 'flux layer'; } const g = n.slice(0, 3); const sh = document.querySelector(${JSON.stringify(SHEET)}), v = (el, n) => el ? getComputedStyle(el).getPropertyValue(n).trim() : null; return { fill: [p[0], p[1], p[2]], alpha: p[3], ground: g, from, named: v(c, '--ink-letter-paper'), paperAtSheet: v(sh, '--paper'), paperAtBoard: v(document.querySelector('.board-canvas'), '--paper') };`);
  const sameColour = (f) => !!f && f.alpha > 240 && f.ground.length === 3 && f.fill.every((v, i) => Math.abs(v - f.ground[i]) <= 4);

  // ---- a Board of hers with one card, made through the app's own door
  const bid = 'bl-board';
  await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id: bid, text: 'Board', pageType: 'board', boxes: [CARD], strokes: [], origin: 'loose', source: 'page' })}); window.wrizoFlushNow();`);
  const open = async () => {
    await run(app, "location.hash = '#/';");
    await sleep(500);
    await run(app, `location.hash = '#/page/${bid}';`);
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'the Board', timeout: 20000 });
    await sleep(1500);
  };
  // a Board saves 2 s after her last change: wait that out, then flush
  const entry = () => run(app, `await new Promise((r) => setTimeout(r, 2400)); if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(bid)}); return { boxes: ((e && e.boxes) || []).filter((b) => !b.deletedAt), strokes: (e && e.strokes) || [] };`);
  const strokesNow = async () => (await entry()).strokes;
  const words = async () => (await strokesNow()).map((s) => s.letter?.text);

  await open();
  await studio();
  const rows = await run(app, "return [...document.querySelectorAll('.wz-sliver-panel [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));");
  await studioRow('lettering');
  // PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the choice is a picture that carries its name). The original, verbatim:
  // const offered = await run(app, `return [...document.querySelectorAll(${JSON.stringify(`${BODY} .wz-ink-form`)})].map((e) => e.textContent.trim());`);
  const offered = await run(app, `return [...document.querySelectorAll(${JSON.stringify(`${BODY} .wz-ink-form`)})].map((e) => e.getAttribute('aria-label'));`);
  ok('L1 the Board offers Lettering, six kinds and Upright, and no Frames', rows.includes('lettering') && !rows.includes('frames') && offered.join() === 'Text,Speech,Thought,Caption,Sound,Label,Upright', { rows, offered });

  const cards = JSON.stringify((await entry()).boxes);
  await take('speech');
  await drag([[0.30, 0.05], [0.40, 0.09], [0.52, 0.14]]);
  let s = await strokesNow();
  const L0 = s[0]?.letter;
  const W = await run(app, `return document.querySelector(${JSON.stringify(SHEET)})?.offsetWidth ?? 0;`);
  await measure();
  const box = await rect(BOX);
  const focused = await run(app, `return !!document.activeElement && document.activeElement === document.querySelector(${JSON.stringify(WORDS)});`);
  const win = await run(app, 'return { w: innerWidth, h: innerHeight };');
  const inWindow = !!box && box.x >= 0 && box.y >= 0 && box.x + box.w <= win.w + 1 && box.y + box.h <= win.h + 1;
  const clearOf = !!box && !!L0?.tail && (box.y >= d.y + Math.max(L0.b.y, L0.tail.y) * d.w - 1 || box.y + box.h <= d.y + L0.a.y * d.w + 1);
  ok('L2 Speech: its place dragged out on the Board, the words open in a box by it, in the window, off the balloon, with the caret', s.length === 1 && L0?.kind === 'speech' && Math.abs(L0.a.x - 0.30) < 0.006 && Math.abs(L0.b.y - 0.14) < 0.006 && L0.text === '' && Math.abs(L0.size * W - 22) < 0.5 && focused && inWindow && clearOf, { n: s.length, L0, W, box, focused, inWindow, clearOf });

  await measure();
  const half = d.w * 0.035;
  const bare = await patch(COMMITTED, ...at(0.41, 0.095), half);
  await app.type('pes: I kept it');
  await sleep(900);
  const penStill = await run(app, "return { eraser: document.querySelector('.wz-sliver-panel .wz-ink-eraser')?.getAttribute('aria-pressed'), select: document.querySelector('.wz-sliver-panel .wz-ink-select')?.getAttribute('aria-pressed') };");
  s = await strokesNow();
  await measure();
  const inked = await patch(COMMITTED, ...at(0.41, 0.095), half);
  const under = await fillAndGround(...at(0.41, 0.062));
  ok('L3 the words are typed as letters, kept in the balloon and painted inside it on the Board\'s paper', s[0]?.letter?.text === 'pes: I kept it' && penStill.eraser !== 'true' && penStill.select !== 'true' && !!bare && !!inked && bare.solid > 0.9 && bare.hi - bare.lo < 20 && inked.hi - inked.lo > 90 && inked.seen && sameColour(under), { text: s[0]?.letter?.text, penStill, bare, inked, under });

  await done();
  ok('L4 Done: the box goes, and no card was made or moved', !(await exists(BOX)) && JSON.stringify((await entry()).boxes) === cards, { box: await exists(BOX), cards: (await entry()).boxes.length });

  await doubleTap(0.41, 0.095);
  const reopened = await wordsText();
  await esc();
  const escaped = !(await exists(BOX)) && (await run(app, `return document.querySelector(${JSON.stringify(SHEET)})?.getAttribute('data-ink') === 'true';`));
  ok('L5 a double tap opens the words; Esc closes them, and the pen stays on', reopened === 'pes: I kept it' && escaped && (await words()).join('|') === 'pes: I kept it', { reopened, escaped, words: await words() });

  await doubleTap(0.41, 0.095);
  const pasted = await run(app, `const el = document.querySelector(${JSON.stringify(WORDS)}); if (!el) return null; el.focus(); const data = new DataTransfer(); data.setData('text/plain', 'Somebody else wrote this.'); const e = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented;`);
  await done();
  ok('L6 the paste wall stands in the words', pasted === true && (await words()).join('|') === 'pes: I kept it', { pasted, words: await words() });

  await take('caption');
  await drag([[0.30, 0.25], [0.40, 0.28], [0.50, 0.31]]);
  const open7 = await exists(BOX);
  await done();
  ok('L7 one left with no words goes', open7 && (await words()).join('|') === 'pes: I kept it', { open7, words: await words() });

  await take('text');
  await drag([[0.30, 0.25], [0.40, 0.28], [0.50, 0.31]]);
  await app.type('Dusk');
  await sleep(800);
  await drag([[0.54, 0.25], [0.60, 0.28], [0.68, 0.31]]);
  const nextOpen = (await wordsText()) === '';
  await app.type('Dawn');
  await sleep(800);
  await done();
  ok('L8 a drag elsewhere closes the open words, keeps them, and makes the next one', nextOpen && (await words()).join('|') === 'pes: I kept it|Dusk|Dawn', { nextOpen, words: await words() });

  await press(`${SHEET} > .ink-undo`, 900);
  const gone = await words();
  await press(`${SHEET} > .ink-redo`, 900);
  const back = await words();
  ok('L9 Undo takes the last one away, Redo brings it back with its words', gone.join('|') === 'pes: I kept it|Dusk' && back.join('|') === 'pes: I kept it|Dusk|Dawn', { gone, back });

  await press('.wz-sliver-panel .wz-ink-select');
  const was = (await strokesNow())[0]?.letter ?? null;
  await drag([[0.41, 0.095], [0.41, 0.095]]);   // a tap takes it
  await drag([[0.41, 0.095], [0.44, 0.115], [0.47, 0.135]]);
  const now = (await strokesNow())[0]?.letter ?? null;
  ok('L10 Select moves a balloon, tail and words with it', !!now?.tail && !!was?.tail && Math.abs(now.a.x - was.a.x - 0.06) < 0.008 && Math.abs(now.tail.y - was.tail.y - 0.04) < 0.008 && now.text === was.text, { dx: now && was ? now.a.x - was.a.x : null, dy: now?.tail && was?.tail ? now.tail.y - was.tail.y : null });
  await press('.wz-sliver-panel .wz-ink-select');

  // a Sheet over the Board, then the Board again
  await studioRow('sheets');
  await press('.wz-sliver-panel .wz-sheet-new[data-sheet="frame"]', 1500);
  const sheetStudio = async () => {
    if (await run(app, "return document.querySelector('.wz-sheet-tools .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true';")) await press('.wz-sheet-tools .wz-ink-studio');
    const row = await run(app, "return document.querySelector('.wz-sheet-tools [data-ink-row][aria-expanded=\"true\"]')?.getAttribute('data-ink-row') ?? null;");
    if (row && row !== 'lettering') await press(`.wz-sheet-tools [data-ink-row="${row}"]`);
    if (row !== 'lettering') await press('.wz-sheet-tools [data-ink-row="lettering"]');
    const chip = '.wz-sheet-tools [data-ink-row-body="lettering"] .wz-ink-form[data-letter="speech"]';
    if (await run(app, `return document.querySelector(${JSON.stringify(chip)})?.getAttribute('aria-pressed') !== 'true';`)) await press(chip);
  };
  await sheetStudio();
  const sd = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? { x: 0, y: 0, w: 1, h: 1 };
  const sat = (u, v) => [sd.x + u * sd.w, sd.y + v * sd.w];
  await mouse('mousePressed', ...sat(0.2, 0.08));
  await mouse('mouseMoved', ...sat(0.5, 0.2));
  await mouse('mouseMoved', ...sat(0.8, 0.36));
  await mouse('mouseReleased', ...sat(0.8, 0.36));
  await sleep(900);
  const inSheet = { sheetWords: await exists('.wz-sheet-words'), boardBox: await exists(BOX) };
  await app.type('In the sheet');
  await sleep(900);
  await press('.wz-sheet-pop .board-popup-done', 1200);
  await take('caption');
  await drag([[0.74, 0.25], [0.82, 0.29], [0.90, 0.33]]);
  const boardAgain = await exists(BOX);
  await app.type('Later');
  await sleep(800);
  await done();
  const onBoardNow = await words();
  ok('L11 a Sheet keeps its own words box; closed, the Board\'s opens again', inSheet.sheetWords && !inSheet.boardBox && boardAgain && onBoardNow.join('|') === 'pes: I kept it|Dusk|Dawn|Later', { inSheet, boardAgain, onBoardNow });

  // the pen put down with words open
  await doubleTap(0.47, 0.135);
  const wasOpen = await exists(BOX);
  // SUPERSEDED (Dec 25, piece H: the Board's pen is the Draw square; the side handle and the Board's own tab are gone), verbatim:
  //> const boardTab = await run(app, "const t = [...document.querySelectorAll('[id^=\"wz-sliver-tab-\"]')].find((e) => e.id !== 'wz-sliver-tab-ink'); return t ? '#' + t.id : null;");
  const boardTab = '[data-board-edge="draw"]';   // the pen is put down where it was taken up
  await press(boardTab, 1200);
  const closed = !(await exists(BOX));
  ok('L12 the pen put down: the box closes and the words are kept', wasOpen && closed && (await words())[0] === 'pes: I kept it', { wasOpen, closed, boardTab });

  const before = (await entry());
  await app.reload();
  await sleep(2000);
  await load();
  await open();
  const after = await entry();
  await measure();
  const standing = await patch(COMMITTED, ...at(0.47, 0.135), d.w * 0.035);
  const cardNow = JSON.stringify(after.boxes.find((b) => b.id === CARD.id));
  ok('L13 saved and painted after a reload with the pen down; her card stands where it stood', after.strokes.length === 4 && JSON.stringify(after.strokes) === JSON.stringify(before.strokes) && !!standing && standing.hi - standing.lo > 90 && standing.seen && cardNow === JSON.stringify(before.boxes.find((b) => b.id === CARD.id)), { n: after.strokes.length, standing });

  await app.emulateDpr(1, 900, 768);
  await sleep(1500);
  await measure();
  const narrow = await patch(COMMITTED, ...at(0.47, 0.135), d.w * 0.035);
  const noPen = { tab: await exists('#wz-sliver-tab-ink'), live: await run(app, `return document.querySelector(${JSON.stringify(SHEET)})?.getAttribute('data-ink') === 'true';`) };
  const p = at(0.47, 0.135);
  for (const n of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await mouse(type, ...p, n);
  await sleep(900);
  ok('L14 a narrow window shows the lettering, with no pen and no words box', !!narrow && narrow.hi - narrow.lo > 60 && narrow.seen && !noPen.tab && !noPen.live && !(await exists(BOX)) && JSON.stringify((await entry()).strokes) === JSON.stringify(before.strokes), { narrow, noPen });
  await app.emulateDpr(1, 1366, 768);
  await sleep(900);

  // ---- each theme: on the Board, and on the Board beside her page
  const themes = [];
  for (const theme of ['machina', 'flux', 'plateau']) {
    await app.goto('/');
    await sleep(800);
    await load();
    await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900); await window.__vi.setStudio(true); await window.__vi.sleep(300);`);
    const made = await run(app, 'const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
    const worn = await run(app, "return document.documentElement.getAttribute('data-theme');");
    await take('speech');
    await drag([[0.30, 0.05], [0.40, 0.09], [0.52, 0.14]]);
    if (await exists(BOX)) { await app.type('Wait'); await sleep(900); }
    await done();
    await measure();
    const here = await patch(COMMITTED, ...at(0.41, 0.095), d.w * 0.035);
    const under2 = await fillAndGround(...at(0.41, 0.062));
    await run(app, 'await window.__vi3.back();');
    await sleep(1500);
    const own = '.wz-split-asset canvas.wz-board-own-ink';
    const r = await rect(own);
    const beside = r ? await patch(own, r.x + 0.41 * r.w, r.y + 0.095 * r.w, r.w * 0.035) : null;
    themes.push({ theme, worn, made: !!made, here: here ? Math.round(here.hi - here.lo) : null, solid: here ? +here.solid.toFixed(2) : null, seen: !!here?.seen, paper: sameColour(under2), under: under2, beside: beside ? Math.round(beside.hi - beside.lo) : null, besideSolid: beside ? +beside.solid.toFixed(2) : null, besideSeen: !!beside?.seen });
  }
  ok('T each theme, read back: the words stand out in the balloon on the Board and on the Board beside her page', themes.every((t) => t.worn === t.theme && t.here > 90 && t.solid > 0.9 && t.seen && t.paper && t.beside > 60 && t.besideSolid > 0.7 && t.besideSeen), themes);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-BOARD-LETTERING VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
