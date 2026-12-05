// THE INK STUDIO 2.3, LETTERING (data D2, Nick, Nov 23: "text boxes and balloons, saved as things she can still change tomorrow"; slice 2's line: "text box, speech and thought balloons, caption, sound
// effect, label, upright text"; Fable, Dec 3, 7:08 am: yes to the plan).
//   H1  a Lettering row in an open Sheet's Studio (six kinds and Upright), and in the Board's own (Dec 4)
//   H2  Speech: drag out its place, and the words open under the sheet with the caret in them
//   H3  typed words are kept in the balloon and painted inside it
//   H4  Done: the notes come back, and no notes card was made by the words
//   H5  a double tap opens the words again; Esc closes the words and not the sheet
//   H6  the paste wall stands in the words
//   H7  a balloon left with no words goes
//   H8  Undo takes a new balloon away and Redo brings it back with its words; undoing a later line keeps them
//   H9  Select moves a balloon, words and tail with it
//   H10 Export carries the words
//   H11 saved, and standing after a reload; the card on the Board shows it
//   H12 Flux and Arbor: the words stand out inside the balloon
// THE REAL APP, trusted pointer and key events. Run: node scripts/harness/visual-2-lettering.mjs   (from apps/desktop; dist-web built)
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

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);

  const load = async () => { await app.evalJs(PAGE); await app.evalJs(PAGE3); };
  const openBoard = async (theme) => {
    await load();
    await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900); await window.__vi.setStudio(true); await window.__vi.sleep(300);`);
    return run(app, 'const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
  };
  let board = await openBoard('machina');

  // a Board saves 2 s after her last change (components/board/geometry.ts AUTOSAVE_MS): wait that out, then flush
  const entry = () => run(app, `await new Promise((r) => setTimeout(r, 2400)); if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(board)}); return { boxes: (e && e.boxes) || [] };`);
  const sheetNow = async () => (await entry()).boxes.find((b) => b.sheet && !b.deletedAt);
  const strokesNow = async () => (await sheetNow())?.strokes ?? [];
  const liveCards = async () => (await entry()).boxes.filter((b) => !b.deletedAt).length;
  const rect = (sel) => run(app, `const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };`);
  const mouse = (type, x, y, clickCount = 1) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount, pointerType: 'mouse' });
  const drag = async (pts) => {
    await mouse('mousePressed', pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]);
    await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]);
    await sleep(800);
  };
  const { press: click, doublePress, unreached } = presser(app, sleep);
  // a double tap on the open sheet's middle, v sheet-widths down: the sheet must be seen there and be what the pointer meets
  const dblOnSheet = (v, box) => doublePress('.wz-sheet-draw', 900, { fy: (v * box.w) / box.h });
  const exists = (sel) => run(app, `return !!document.querySelector(${JSON.stringify(sel)});`);
  const esc = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(700); };
  const studioRow = async (scope, row) => {
    const studio = `${scope} .wz-ink-studio`;
    if (await run(app, `return document.querySelector(${JSON.stringify(studio)})?.getAttribute('aria-expanded') !== 'true';`)) await click(studio);
    const open = await run(app, `return document.querySelector(${JSON.stringify(scope)} + ' [data-ink-row][aria-expanded="true"]')?.getAttribute('data-ink-row') ?? null;`);
    if (open && open !== row) await click(`${scope} [data-ink-row="${open}"]`);
    if (open !== row) await click(`${scope} [data-ink-row="${row}"]`);
  };
  const rows = (scope) => run(app, `return [...document.querySelectorAll(${JSON.stringify(scope)} + ' [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));`);
  const body = '.wz-sheet-tools [data-ink-row-body="lettering"]';
  const words = '.wz-sheet-words .board-popup-editor';
  const wordsText = () => run(app, `return document.querySelector(${JSON.stringify(words)})?.textContent ?? null;`);
  const done = () => click('.wz-sheet-words .wz-letter-done', 900);
  const take = async (kind) => {
    await studioRow('.wz-sheet-tools', 'lettering');
    if (await run(app, `return document.querySelector(${JSON.stringify(`${body} .wz-ink-form[data-letter="${kind}"]`)})?.getAttribute('aria-pressed') !== 'true';`)) await click(`${body} .wz-ink-form[data-letter="${kind}"]`);
  };
  // the sheet's own pixels in a patch around a point of the screen: the darkest and the lightest there, as brightness 0 to 255
  const patch = (x, y, half) => run(app, `const c = document.querySelector('.wz-sheet-draw canvas.ink-committed'); if (!c) return null; const r = c.getBoundingClientRect(), k = c.width / r.width; const d = c.getContext('2d').getImageData(Math.round((${x} - ${half} - r.left) * k), Math.round((${y} - ${half} - r.top) * k), Math.round(${half} * 2 * k), Math.round(${half} * 2 * k)).data; let lo = 999, hi = -1, solid = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; solid++; const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; if (l < lo) lo = l; if (l > hi) hi = l; } return { lo, hi, solid: solid / (d.length / 4) };`);

  await run(app, 'await window.__vi.setStudio(true); await window.__vi.sleep(400);');
  const onBoard = await rows('.wz-sliver-panel');
  await studioRow('.wz-sliver-panel', 'sheets');
  await click('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1500);
  await studioRow('.wz-sheet-tools', 'lettering');
  const onSheet = await rows('.wz-sheet-tools');
  // PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the choice is a picture that carries its name). The original, verbatim:
  // const offered = await run(app, `return [...document.querySelectorAll(${JSON.stringify(body)} + ' .wz-ink-form')].map((e) => e.textContent.trim());`);
  const offered = await run(app, `return [...document.querySelectorAll(${JSON.stringify(body)} + ' .wz-ink-form')].map((e) => e.getAttribute('aria-label'));`);
  // PARKED - SUPERSEDED (Fable, Dec 4, 11:12 am: lettering on a Board's own ink). The original, verbatim:
  // ok('H1 a Lettering row in an open Sheet, not on the Board', onSheet.join().includes('lettering') && !onBoard.includes('lettering') && offered.join() === 'Text,Speech,Thought,Caption,Sound,Label,Upright', { onSheet, onBoard, offered });
  ok('H1 [successor, Dec 4]: a Lettering row in an open Sheet, and on the Board too', onSheet.join().includes('lettering') && onBoard.includes('lettering') && offered.join() === 'Text,Speech,Thought,Caption,Sound,Label,Upright', { onSheet, onBoard, offered });

  const cards = await liveCards();
  let d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? { x: 0, y: 0, w: 1, h: 1 };
  const at = (u, v) => [d.x + u * d.w, d.y + v * d.w];   // both in the sheet's widths
  await take('speech');
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await drag([at(0.2, 0.2), at(0.5, 0.35), at(0.8, 0.5)]);
  let s = await strokesNow();
  const focused = await run(app, `return !!document.activeElement && document.activeElement === document.querySelector(${JSON.stringify(words)});`);
  const L0 = s[0]?.letter;
  ok('H2 Speech: its place dragged out, the words open with the caret in them', s.length === 1 && L0?.kind === 'speech' && Math.abs(L0.a.x - 0.2) < 0.006 && Math.abs(L0.b.y - 0.5) < 0.006 && L0.text === '' && !!L0.tail && L0.tail.y > 0.5 && focused, { n: s.length, L0, focused });

  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  const bare = await patch(...at(0.5, 0.35), d.w * 0.12);
  await app.type('I kept the coat.');
  await sleep(900);
  s = await strokesNow();
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  const inked = await patch(...at(0.5, 0.35), d.w * 0.12);
  ok('H3 the words are kept in the balloon and painted inside it', s[0]?.letter?.text === 'I kept the coat.' && !!bare && !!inked && bare.solid > 0.9 && bare.hi - bare.lo < 20 && inked.hi - inked.lo > 90, { text: s[0]?.letter?.text, bare, inked });

  await done();
  const notesBack = await exists('.wz-sheet-notes .board-popup-editor') && !(await exists('.wz-sheet-words'));
  ok('H4 Done: the notes come back, and the words made no notes card', notesBack && (await liveCards()) === cards, { notesBack, added: (await liveCards()) - cards });

  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await dblOnSheet(0.35, d);
  const reopened = await wordsText();
  await esc();
  const escaped = !(await exists('.wz-sheet-words')) && await exists('.wz-sheet-pop');
  s = await strokesNow();
  ok('H5 a double tap opens the words; Esc closes the words, not the sheet', reopened === 'I kept the coat.' && escaped && s.length === 1 && s[0].letter.text === 'I kept the coat.', { reopened, escaped, n: s.length });

  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await dblOnSheet(0.35, d);
  const pasted = await run(app, `const el = document.querySelector(${JSON.stringify(words)}); if (!el) return null; el.focus(); const data = new DataTransfer(); data.setData('text/plain', 'Somebody else wrote this.'); const e = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented;`);
  await done();
  s = await strokesNow();
  ok('H6 the paste wall stands in the words', pasted === true && s[0]?.letter?.text === 'I kept the coat.', { pasted, text: s[0]?.letter?.text });

  await take('caption');
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await drag([at(0.1, 1.0), at(0.5, 1.1), at(0.9, 1.2)]);
  const open7 = await exists('.wz-sheet-words');
  await done();
  s = await strokesNow();
  ok('H7 one left with no words goes', open7 && s.length === 1 && s[0].letter.kind === 'speech', { open7, n: s.length });

  await take('text');
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await drag([at(0.1, 0.8), at(0.5, 0.9), at(0.9, 1.0)]);
  await app.type('Dusk');
  await sleep(800);
  await done();
  await click(`${body} .wz-ink-form[data-letter="text"]`);   // put down
  await click('.wz-sheet-draw > .ink-undo', 900);
  const gone = await strokesNow();
  await click('.wz-sheet-draw > .ink-redo', 900);
  const back = await strokesNow();
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await drag([at(0.1, 1.3), at(0.5, 1.35), at(0.9, 1.3)]);   // a line, then undone
  await click('.wz-sheet-draw > .ink-undo', 900);
  const kept = await strokesNow();
  ok('H8 Undo takes a new one away, Redo brings it with its words; undoing a later line keeps them', gone.length === 1 && back.length === 2 && back[1].letter?.text === 'Dusk' && kept.length === 2 && kept[0].letter?.text === 'I kept the coat.' && kept[1].letter?.text === 'Dusk', { gone: gone.length, back: back.map((x) => x.letter?.text), kept: kept.map((x) => x.letter?.text) });

  await click('.wz-sheet-tools .wz-ink-select');
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  const was = (await strokesNow())[0]?.letter ?? null;
  await drag([at(0.5, 0.35), at(0.5, 0.35)]);   // a tap takes it
  await drag([at(0.5, 0.35), at(0.55, 0.38), at(0.6, 0.4)]);
  const now = (await strokesNow())[0]?.letter ?? null;
  ok('H9 Select moves a balloon, tail and words with it', !!now?.tail && !!was?.tail && Math.abs(now.a.x - was.a.x - 0.1) < 0.008 && Math.abs(now.tail.y - was.tail.y - 0.05) < 0.008 && now.text === was.text, { dx: now && was ? now.a.x - was.a.x : null, dy: now?.tail && was?.tail ? now.tail.y - was.tail.y : null });
  await click('.wz-sheet-tools .wz-ink-select');

  await app.evalJs("(() => { window.__out = []; const made = new Map(); const was = URL.createObjectURL; URL.createObjectURL = (b) => { const u = was.call(URL, b); made.set(u, b); return u; }; const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__out.push({ name: this.download, blob: made.get(this.href) }); return; } return click.call(this); }; return true; })()");
  await click('.wz-sheet-tools .wz-ink-export');
  await click('.wz-sheet-tools .wz-ink-export-kind[data-kind="png"]', 1500);
  const middle = await run(app, `const o = window.__out.at(-1); if (!o) return null; const bmp = await createImageBitmap(o.blob); const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const g = c.getContext('2d'); g.drawImage(bmp, 0, 0); const k = bmp.width; const x = Math.round((${now ? now.a.x + now.b.x : 1} / 2) * k), y = Math.round((${now ? now.a.y + now.b.y : 1} / 2) * k), h = Math.round(0.12 * k); const p = g.getImageData(x - h, y - h, h * 2, h * 2).data; let lo = 999, hi = -1; for (let i = 0; i < p.length; i += 4) { const l = 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]; if (l < lo) lo = l; if (l > hi) hi = l; } return { lo, hi };`);
  ok('H10 Export carries the words', !!now && !!middle && middle.hi - middle.lo > 90, middle ?? '');

  const before = await strokesNow();
  const sid = (await sheetNow())?.id ?? null;
  await click('.wz-sheet-pop .board-popup-done', 900);
  await app.reload();
  await sleep(3000);
  await load();
  const after = await strokesNow();
  const card = await rect(`.board-box[data-box-id="${sid}"] canvas`);
  const shows = await run(app, `const c = document.querySelector('.board-box[data-box-id="${sid}"] canvas'); if (!c) return 0; const p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < p.length; i += 4) if (p[i] > 100) n++; return n / (c.width * c.height);`);
  ok('H11 saved and standing after a reload; the card shows it', after.length === 2 && JSON.stringify(after) === JSON.stringify(before) && !!card && shows > 0.03, { n: after.length, shows });

  const themes = [];
  // parked (Arbor never ran: 'arbor' is no theme id, its id is 'plateau'): for (const theme of ['flux', 'arbor']) {
  for (const theme of ['flux', 'plateau']) {
    await app.goto('/');
    await sleep(800);
    board = await openBoard(theme);
    const worn = await run(app, "return document.documentElement.getAttribute('data-theme');");   // setTheme ignores an unknown id: say which theme this really is
    await run(app, 'await window.__vi.setStudio(true); await window.__vi.sleep(300);');
    await studioRow('.wz-sliver-panel', 'sheets');
    await click('.wz-sliver-panel .wz-sheet-new[data-sheet="frame"]', 1500);
    await take('speech');
    d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
    await drag([at(0.2, 0.08), at(0.5, 0.2), at(0.8, 0.36)]);
    await app.type('Wait');
    await sleep(900);
    await done();
    d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
    const seen = await patch(...at(0.5, 0.22), d.w * 0.07);
    themes.push({ theme, worn, diff: seen ? Math.round(seen.hi - seen.lo) : null, solid: seen ? +seen.solid.toFixed(2) : null });
    await click('.wz-sheet-pop .board-popup-done', 900);
  }
  ok('H12 Flux and Arbor: the words stand out inside the balloon', themes.every((t) => t.worn === t.theme && t.diff > 90 && t.solid > 0.9), themes);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-LETTERING VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
