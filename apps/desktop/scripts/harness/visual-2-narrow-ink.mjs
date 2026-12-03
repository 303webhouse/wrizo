// VISUAL (Fable, Dec 3, 1:02 pm): in a window under 1100 px a Page shows its drawing, without a pen. A phone drawing
// opened there must not look like an empty Page. Browser check, all three themes, on screen.
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  const { press, unreached } = presser(app, sleep);
  const size = async (w) => { await app.emulateDpr(1, w, 768); await sleep(900); };

  // a drawing as saved: two level lines, in page widths from where the words start
  const line = (y) => ({ points: [{ x: 0.15, y }, { x: 0.5, y }, { x: 0.85, y }], tip: 'pen', size: 6 });
  const NEAR = [line(0.08), line(0.3)];      // a drawing among her words
  const TALL = [line(0.08), line(1.8)];      // a phone's pad: about two page widths tall

  // made on the Desk through the app's own seams, then opened (the window is already the size under test)
  const make = async (theme, words, strokes) => {
    await app.evalJs("location.hash = '#/'");
    await sleep(700);
    return run(app, `window.wrizoTheme?.set(${JSON.stringify(theme)}); const id = window.wrizoCreateJournalPage(${words ? `{ text: ${JSON.stringify(words)} }` : ''}).id; ${strokes ? `window.wrizoPatchEntry(id, { strokes: ${JSON.stringify(strokes)} });` : ''} return id;`);
  };
  const open = async (id) => {
    await app.evalJs(`location.hash = '#/page/${id}'`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page' });
    await sleep(1800);
  };
  const saved = (id) => run(app, `window.wrizoFlushNow?.(); const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === ${JSON.stringify(id)}); return e ? { text: e.text, strokes: e.strokes ?? [] } : null;`);

  // what stands painted: the ink canvas's inked rows, as places on the sheet (css px from its top)
  const read = () => run(app, `
    const sheet = document.querySelector('.wz-ink-sheet'), c = document.querySelector('canvas.ink-committed');
    const framed = !!document.querySelector('.desk-frame');   // the narrow layout has a stage of its own, never the frame
    const out = { framed, W: innerWidth, canvas: !!c, permission: c?.getAttribute('data-ink-permission') ?? null, undo: !!document.querySelector('.ink-undo'), inkTab: !!document.querySelector('#wz-sliver-tab-ink'), canvases: document.querySelectorAll('.wz-ink-sheet canvas').length, sheetW: sheet?.offsetWidth ?? 0, sheetH: sheet?.offsetHeight ?? 0, rows: [] };
    if (!c || c.width < 2) return out;
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, k = c.height / c.offsetHeight;
    let from = null;
    for (let y = 0; y <= c.height; y += 1) {
      let on = false;
      if (y < c.height) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 40) { on = true; break; }
      if (on && from === null) from = y;
      if (!on && from !== null) { out.rows.push(Math.round((from + y) / 2 / k)); from = null; }
    }
    return out;`);

  // scrolled to the foot of the paper: is the lowest painted line on the screen, inside the paper she sees?
  const footOnScreen = (row) => run(app, `
    const s = document.querySelector('.wz-ink-sheet').closest('.mode-scroll'), c = document.querySelector('canvas.ink-committed');
    s.scrollTop = s.scrollHeight; await new Promise((r) => setTimeout(r, 500));
    s.scrollIntoView({ block: 'end' }); await new Promise((r) => setTimeout(r, 300));
    const y = c.getBoundingClientRect().top + ${row}, box = s.getBoundingClientRect();
    const x = box.left + box.width / 2, hit = document.elementFromPoint(x, y);
    return { y: Math.round(y), top: Math.round(box.top), bottom: Math.round(box.bottom), H: innerHeight, inPaper: !!hit && s.contains(hit) };`);

  const seen = [];
  for (const theme of ['machina', 'flux', 'arbor']) {
    await size(900);
    const near = await make(theme, 'The coat stayed on the seat.', NEAR);
    await open(near);
    const a = await read();

    const tall = await make(theme, '', TALL);
    await open(tall);
    const b = await read();
    const low = b.rows.at(-1) ?? null;
    const foot = low === null ? null : await footOnScreen(low);

    // no pen: a real drag across the paper changes nothing
    await open(near);
    const box = await run(app, "const r = document.querySelector('.mode-scroll').getBoundingClientRect(); document.querySelector('.mode-scroll').scrollIntoView({ block: 'center' }); const q = document.querySelector('.mode-scroll').getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height };");
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    await mouse('mousePressed', box.x + box.w * 0.3, box.y + box.h * 0.6);
    for (const f of [0.4, 0.5, 0.6]) await mouse('mouseMoved', box.x + box.w * f, box.y + box.h * 0.65);
    await mouse('mouseReleased', box.x + box.w * 0.6, box.y + box.h * 0.65);
    await sleep(700);
    const after = await saved(near);
    const noPen = await read();

    // her words are still hers to write, and the drawing is untouched by them
    const pressed = await press('.forward-only-editor', 500, { fy: 0.05 });
    await app.type(' Rain.');
    await sleep(900);
    const dom = await run(app, "return document.querySelector('.forward-only-editor').textContent;");
    const shown = await read();
    await sleep(1500);
    const typed = await saved(near);

    const bare = await make(theme, 'No drawing here.', null);
    await open(bare);
    const none = await read();

    // widened to the desk: the same drawing, and the desk's own terms
    await open(near);
    await size(1366);
    const wide = await read();
    await size(900);
    const again = await read();

    seen.push({ theme, a, b, low, foot, after, noPen, pressed, dom, shown, typed, none, wide, again });
  }

  const each = (f) => seen.length === 3 && seen.every(f);
  ok('N1 under 1100 px the Page shows its drawing: both lines painted', each((t) => !t.a.framed && t.a.W === 900 && t.a.rows.length === 2), seen.map((t) => ({ theme: t.theme, W: t.a.W, framed: t.a.framed, rows: t.a.rows })));
  ok('N2 a tall phone drawing on a Page with no words: the paper takes its height and the lowest line can be seen', each((t) => t.b.rows.length === 2 && t.b.sheetH >= 1.8 * t.b.sheetW && !!t.foot && t.foot.inPaper && t.foot.y > 0 && t.foot.y < t.foot.H && t.foot.y > t.foot.top && t.foot.y < t.foot.bottom), seen.map((t) => ({ theme: t.theme, sheet: [t.b.sheetW, t.b.sheetH], rows: t.b.rows, foot: t.foot })));
  ok('N3 there is no pen: the ink lies inert, no Undo, no INK tab, and a drag changes nothing', each((t) => t.noPen.canvas && t.noPen.permission === 'inert' && !t.noPen.undo && !t.noPen.inkTab && JSON.stringify(t.after?.strokes) === JSON.stringify(NEAR)), seen.map((t) => ({ theme: t.theme, permission: t.noPen.permission, undo: t.noPen.undo, inkTab: t.noPen.inkTab, strokes: t.after?.strokes?.length })));
  ok('N4 her typing is kept and leaves the drawing as it was, still shown', each((t) => t.pressed && !!t.typed?.text.includes('Rain.') && JSON.stringify(t.typed.strokes) === JSON.stringify(NEAR) && t.shown.rows.length === 2), seen.map((t) => ({ theme: t.theme, dom: t.dom, text: t.typed?.text, rows: t.shown.rows })));
  ok('N5 a Page with no drawing gets no ink layer in a narrow window', each((t) => !t.none.framed && t.none.canvases === 0), seen.map((t) => ({ theme: t.theme, canvases: t.none.canvases })));
  ok('N6 widened to the desk and narrowed again, the drawing stays', each((t) => t.wide.framed && t.wide.rows.length === 2 && !t.again.framed && t.again.rows.length === 2), seen.map((t) => ({ theme: t.theme, wide: [t.wide.framed, t.wide.rows], again: [t.again.framed, t.again.rows] })));
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-NARROW-INK VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
