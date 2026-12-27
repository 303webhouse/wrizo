// VISUAL (Fable, Dec 3, 1:55 pm): in a window under 1100 px there is no pen. A Page with NO words shows its drawing (a
// phone's sketch looks right there). A Page WITH words keeps its drawing out of sight, because the words wrap differently
// there and the ink would sit on the wrong ones, and one quiet line says so. Browser check, all three themes, on screen.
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
const SAYS = 'This Page has a drawing. Widen the window to see it.';

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  const { press, unreached } = presser(app, sleep);
  const size = async (w) => { await app.emulateDpr(1, w, 768); await sleep(900); };

  // a drawing as saved: two level lines, in page widths from where the words start
  const line = (y) => ({ points: [{ x: 0.15, y }, { x: 0.5, y }, { x: 0.85, y }], tip: 'pen', size: 6 });
  const NEAR = [line(0.08), line(0.3)];
  const TALL = [line(0.08), line(1.8)];      // a phone's pad: about two page widths tall

  // made on the Desk through the app's own seams, then opened (the window is already the size under test)
  const make = async (theme, words, strokes) => {
    await app.evalJs("location.hash = '#/'");
    await sleep(700);
    return run(app, `window.wrizoTheme?.set(${JSON.stringify(theme)}); const id = window.wrizoCreateJournalPage(${words ? `{ text: ${JSON.stringify(words)} }` : ''}).id; ${strokes ? `window.wrizoPatchEntry(id, { strokes: ${JSON.stringify(strokes)} });` : ''} return id;`);
  };
  const open = async (id) => {
    await app.evalJs("location.hash = '#/'");
    await sleep(500);
    await app.evalJs(`location.hash = '#/page/${id}'`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page' });
    await sleep(1800);
  };
  const saved = (id) => run(app, `window.wrizoFlushNow?.(); const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === ${JSON.stringify(id)}); return e ? { text: e.text, strokes: e.strokes ?? [] } : null;`);

  // what she has in front of her: the ink canvas's inked rows (css px from the sheet's top), the line (if said, and
  // whether it can be seen), and where the paper stands
  const read = () => run(app, `
    const sheet = document.querySelector('.wz-ink-sheet'), c = document.querySelector('canvas.ink-committed');
    const framed = !!document.querySelector('.desk-frame');   // the narrow layout has a stage of its own, never the frame
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round); };
    const said = [...document.querySelectorAll('p, div, span')].find((e) => !e.children.length && e.textContent.trim() === ${JSON.stringify(SAYS)});
    let line = null;
    if (said) {
      const r = said.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      let opacity = 1;
      for (let n = said; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
      line = { seen: r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && hit === said && opacity >= 0.2 && getComputedStyle(said).visibility !== 'hidden', rect: [r.left, r.top, r.width, r.height].map(Math.round) };
    }
    const out = { framed, W: innerWidth, line, paper: box(document.querySelector('.mode-page')), permission: c?.getAttribute('data-ink-permission') ?? null, undo: !!document.querySelector('.ink-undo'), inkTab: !!document.querySelector('#wz-sliver-tab-ink'), canvases: document.querySelectorAll('.wz-ink-sheet canvas').length, sheetW: sheet?.offsetWidth ?? 0, sheetH: sheet?.offsetHeight ?? 0, rows: [] };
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

  // her own hand at the keyboard: press into the words, then type
  const write = async (words) => { const pressed = await press('.forward-only-editor', 500, { fy: 0.05 }); await app.type(words); await sleep(900); return pressed; };

  const seen = [];
  // parked (Arbor never ran: 'arbor' is no theme id, its id is 'plateau'): for (const theme of ['machina', 'flux', 'arbor']) {
  for (const theme of ['machina', 'flux', 'plateau']) {
    // SUCCESSOR (TRUST, Dec 26: the desk stands from 640 px since L124, so the narrow layout this asks for lives under 640). As it stood, verbatim:
    //> await size(900);
    await size(620);
    // a Page without a drawing: the yardstick for where a narrow Page's paper stands
    const bareId = await make(theme, 'The coat stayed on the seat.', null);
    await open(bareId);
    const bare = await read();
    const worn = await run(app, "return document.documentElement.getAttribute('data-theme');");   // setTheme ignores an unknown id: say which theme this really is

    const worded = await make(theme, 'The coat stayed on the seat.', NEAR);
    await open(worded);
    const a = await read();
    const pressed = await write(' Rain.');
    const a2 = await read();
    await sleep(1500);
    const typed = await saved(worded);

    const tall = await make(theme, '', TALL);
    await open(tall);
    const b = await read();
    const low = b.rows.at(-1) ?? null;
    const foot = low === null ? null : await footOnScreen(low);

    // no pen: a real drag across a drawing-only Page changes nothing
    const sketch = await make(theme, '', NEAR);
    await open(sketch);
    const area = await run(app, "const s = document.querySelector('.mode-scroll'); s.scrollIntoView({ block: 'center' }); const q = s.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height };");
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    await mouse('mousePressed', area.x + area.w * 0.3, area.y + area.h * 0.6);
    for (const f of [0.4, 0.5, 0.6]) await mouse('mouseMoved', area.x + area.w * f, area.y + area.h * 0.65);
    await mouse('mouseReleased', area.x + area.w * 0.6, area.y + area.h * 0.65);
    await sleep(700);
    const after = await saved(sketch);
    const c = await read();

    // words typed onto a drawing-only Page: nothing is taken away or moved under her; opened again, it has words
    const pressed2 = await write('Rain.');
    const c2 = await read();
    await sleep(1500);
    const sketched = await saved(sketch);
    await open(sketch);
    const c3 = await read();

    // widened to the desk and narrowed again
    await open(worded);
    await size(1366);
    const wide = await read();
    // SUCCESSOR (TRUST, Dec 26: the desk stands from 640 px since L124, so the narrow layout this asks for lives under 640). As it stood, verbatim:
    //> await size(900);
    await size(620);
    const again = await read();

    seen.push({ theme, worn, bare, a, a2, pressed, typed, b, low, foot, after, c, pressed2, c2, sketched, c3, wide, again });
  }

  const each = (f) => seen.length === 3 && seen.every((t) => t.worn === t.theme && f(t));
  const same = (p, q) => JSON.stringify(p) === JSON.stringify(q);
  const away = (r) => !r.framed && r.canvases === 0 && !!r.line?.seen;
  // SUCCESSOR (TRUST, Dec 26: the desk stands from 640 px since L124, so the narrow layout this asks for lives under 640). As it stood, verbatim:
  //> ok('N1 under 1100 px a Page with words keeps its drawing out of sight and one line says so, the paper standing where it stands without a drawing', each((t) => t.a.W === 900 && away(t.a) && same(t.a.paper, t.bare.paper)), seen.map((t) => ({ theme: t.theme, canvases: t.a.canvases, line: t.a.line, paper: t.a.paper, bare: t.bare.paper })));
  // SUCCESSOR (TRUST, Dec 26: under 640 an empty spacer above the Page is not drawn (4c114e692), so the line has its own 16 px). As it stood, verbatim:
  //> ok('N1 under 1100 px a Page with words keeps its drawing out of sight and one line says so, the paper standing where it stands without a drawing', each((t) => t.a.W === 620 && away(t.a) && same(t.a.paper, t.bare.paper)), seen.map((t) => ({ theme: t.theme, canvases: t.a.canvases, line: t.a.line, paper: t.a.paper, bare: t.bare.paper })));
  ok('N1 under 1100 px a Page with words keeps its drawing out of sight and one line says so, the paper standing just the line\u2019s 16 px under where it stands without a drawing', each((t) => t.a.W === 620 && away(t.a) && t.a.paper[0] === t.bare.paper[0] && t.a.paper[2] === t.bare.paper[2] && t.a.paper[1] - t.bare.paper[1] === 16), seen.map((t) => ({ theme: t.theme, canvases: t.a.canvases, line: t.a.line, paper: t.a.paper, bare: t.bare.paper })));
  ok('N2 a tall phone drawing on a Page with no words is shown: the paper takes its height, the lowest line can be seen, and nothing is said', each((t) => !t.b.framed && t.b.line === null && t.b.rows.length === 2 && t.b.sheetH >= 1.8 * t.b.sheetW && !!t.foot && t.foot.inPaper && t.foot.y > 0 && t.foot.y < t.foot.H && t.foot.y > t.foot.top && t.foot.y < t.foot.bottom), seen.map((t) => ({ theme: t.theme, sheet: [t.b.sheetW, t.b.sheetH], rows: t.b.rows, foot: t.foot, line: t.b.line })));
  ok('N3 there is no pen: the shown drawing lies inert, no Undo, no INK tab, and a drag changes nothing', each((t) => t.c.permission === 'inert' && t.c.rows.length === 2 && !t.c.undo && !t.c.inkTab && same(t.after?.strokes, NEAR)), seen.map((t) => ({ theme: t.theme, permission: t.c.permission, rows: t.c.rows, undo: t.c.undo, inkTab: t.c.inkTab, strokes: t.after?.strokes?.length })));
  ok('N4 typing on a Page with words is kept, its drawing is stored as it was, the line stays and the paper does not move', each((t) => t.pressed && !!t.typed?.text.includes('Rain.') && same(t.typed.strokes, NEAR) && !!t.a2.line && t.a2.canvases === 0 && same(t.a2.paper, t.a.paper)), seen.map((t) => ({ theme: t.theme, text: t.typed?.text, line: !!t.a2.line, paper: [t.a.paper, t.a2.paper] })));
  ok('N5 a Page with no drawing gets no ink layer and no line', each((t) => !t.bare.framed && t.bare.canvases === 0 && t.bare.line === null), seen.map((t) => ({ theme: t.theme, canvases: t.bare.canvases, line: t.bare.line })));
  ok('N6 widened to the desk the drawing is there and nothing is said; narrowed again it is out of sight and the line is back', each((t) => t.wide.framed && t.wide.rows.length === 2 && t.wide.line === null && away(t.again)), seen.map((t) => ({ theme: t.theme, wide: [t.wide.framed, t.wide.rows, t.wide.line], again: [t.again.canvases, t.again.line] })));
  ok('N7 words typed onto a drawing-only Page take nothing away and move nothing while she types; opened again it has words, so the line stands for the drawing', each((t) => t.pressed2 && !!t.sketched?.text.includes('Rain.') && same(t.sketched.strokes, NEAR) && same(t.c2.rows, t.c.rows) && t.c2.line === null && same(t.c2.paper, t.c.paper) && away(t.c3)), seen.map((t) => ({ theme: t.theme, rows: [t.c.rows, t.c2.rows], text: t.sketched?.text, paper: [t.c.paper, t.c2.paper], reopened: [t.c3.canvases, t.c3.line] })));
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-NARROW-INK VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
