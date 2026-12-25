// ICONS BEFORE WORDS, THE INK TAB (Nick, Dec 4, 7:40 pm: "The studio -> shapes menu should use icons, not words"; Fable, 7:42 pm: Line, Arrow, Box and Circle are icons, the chosen one marked as the other
// tools mark theirs, each naming itself in a pop-up on hover and focus; then the rest of the INK tab). RED FIRST.
//   K1  Shapes: four pictures and no word, each named for a screen reader, no two alike
//   K2  a pointer resting on one names it in a pop-up; moved away, the pop-up goes
//   K3  the keyboard: Tab onto one names it; Space takes it up, marked as chosen
//   K4  taken with the pointer it is marked, and the face's line shows the same pictures
//   K5  Lettering (an open Sheet): six kinds and Upright as pictures
//   K6  Frames: the screen shapes, Cut and the gutters as pictures; the face's line too
//   K7  Select's Box and Loop, the nibs, the Sheets of a Board and the brush in her hand as pictures
//   K8  the pictures that were there (the inks, the eraser, Select, size, brushes) name themselves the same way
//   K9  what stays words reads as before: Studio, the rows' names, Export, the papers, PNG and PDF
//   T   Flux, Machina and Arbor (by day), read back: the shape pictures are seen on their ground and name themselves
//   R   every press and hover landed on what she can see and reach
// THE REAL APP, trusted pointer and key events. Run (from apps/desktop): node scripts/harness/visual-ink-icons.mjs   (dist-web built)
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
const q = (s) => JSON.stringify(s);

await withHarness(async (app) => {
  const run = (js) => app.evalJs(`(async () => { ${js} })()`);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  const { press, unreached } = presser(app, sleep);

  // a Page of her words, then its Board, drawing ready (the way visual-2-lettering gets there)
  const openBoard = async (theme) => {
    await app.evalJs(PAGE); await app.evalJs(PAGE3);
    await run(`await window.__vi3.buildPage(${q(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900); await window.__vi.setStudio(true); await window.__vi.sleep(300);`);
    await run('await window.__vi3.throughTheDoor(); await window.__vi.sleep(900);');
    await run('await window.__vi.setStudio(true); await window.__vi.sleep(400);');
  };
  const exists = (sel) => run(`return !!document.querySelector(${q(sel)});`);
  const studioRow = async (scope, row) => {
    const studio = `${scope} .wz-ink-studio`;
    if (await run(`return document.querySelector(${q(studio)})?.getAttribute('aria-expanded') !== 'true';`)) await press(studio);
    const open = await run(`return document.querySelector(${q(scope)} + ' [data-ink-row][aria-expanded="true"]')?.getAttribute('data-ink-row') ?? null;`);
    if (open && open !== row) await press(`${scope} [data-ink-row="${open}"]`);
    if (open !== row) await press(`${scope} [data-ink-row="${row}"]`);
  };

  // what she sees of each control: its words (the arrow is not one), its picture, its names
  const look = (sel) => run(`return [...document.querySelectorAll(${q(sel)})].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.wz-ink-arrow, svg').forEach((n) => n.remove()); const s = e.querySelector('svg'), r = s ? s.getBoundingClientRect() : null;
    return { name: e.getAttribute('aria-label'), words: c.textContent.trim(), w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, drawing: s ? s.innerHTML : '', title: e.getAttribute('title') }; });`);
  const pictures = (list, names) => list.length === names.length && list.every((b, i) => b.name === names[i] && b.words === '' && b.w >= 10 && b.h >= 7 && !b.title) && new Set(list.map((b) => b.drawing)).size === names.length;
  const brief = (list) => list.map(({ drawing, ...rest }) => rest);

  const popNow = () => run("const p = document.querySelector('[data-ink-pop]'); if (!p) return null; const r = p.getBoundingClientRect(), s = getComputedStyle(p); return { text: p.textContent.trim(), seen: r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && s.visibility !== 'hidden' && Number(s.opacity) > 0.5, x: r.left, y: r.top, w: r.width, h: r.height };");
  const move = (x, y) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0, pointerType: 'mouse' });
  // rest the pointer on the nth match, read the pop-up, carry the pointer off, read again
  const hover = async (sel, n = 0) => {
    const at = await run(`const e = document.querySelectorAll(${q(sel)})[${n}]; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, mine: !!hit && (hit === e || e.contains(hit)), name: e.getAttribute('aria-label') };`);
    if (!at || !at.mine) { unreached.push({ selector: `${sel} [${n}]`, why: at ? 'covered' : 'not there' }); return { name: at?.name ?? null, on: null, off: null }; }
    await move(at.x - 2, at.y); await move(at.x, at.y); await sleep(400);
    const on = await popNow();
    await move(1300, 740); await sleep(300);
    return { name: at.name, on, off: await popNow() };
  };
  const hoversName = (h) => !!h.name && !!h.on && h.on.seen && h.on.text.startsWith(h.name) && h.off === null;
  const key = async (k, code, vk, text) => {
    await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, ...(text ? { text } : {}) });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(350);
  };

  const panel = '.wz-sliver-panel';
  const shapes = `${panel} [data-ink-row-body="shapes"] .wz-ink-form`;
  const SHAPES = ['Line', 'Arrow', 'Box', 'Circle'];

  await openBoard('machina');
  await studioRow(panel, 'shapes');
  const four = await look(shapes);
  ok('K1 Shapes: four pictures and no word, each named for a screen reader, no two alike', pictures(four, SHAPES), brief(four));

  const rests = [];
  for (let i = 0; i < 4; i++) rests.push(await hover(shapes, i));
  ok('K2 a pointer resting on one names it in a pop-up, and moved away the pop-up goes', rests.every(hoversName) && rests.map((h) => h.on?.text).join() === SHAPES.join(), rests.map((h) => ({ name: h.name, pop: h.on?.text ?? null, left: h.off?.text ?? null })));

  // the keyboard: from the row's own button, Tab goes to the first shape
  await press(`${panel} [data-ink-row="shapes"]`);   // folds
  await press(`${panel} [data-ink-row="shapes"]`);   // opens: the row's button has the focus
  const walk = [];
  for (let i = 0; i < 4; i++) {
    await key('Tab', 'Tab', 9);
    walk.push({ on: await run("return document.activeElement?.getAttribute('data-form') ?? null;"), pop: (await popNow())?.text ?? null });
  }
  await key(' ', 'Space', 32, ' ');
  const spaced = await run(`return [...document.querySelectorAll(${q(shapes)})].map((e) => e.getAttribute('aria-pressed'));`);
  ok('K3 the keyboard: Tab onto each names it, and Space takes it up', walk.map((w) => w.on).join() === 'line,arrow,box,circle' && walk.map((w) => w.pop).join() === SHAPES.join() && spaced.join() === 'false,false,false,true', { walk, spaced });
  await key(' ', 'Space', 32, ' ');   // put it down

  await press(`${shapes}[data-form="box"]`);
  const marked = await run(`return [...document.querySelectorAll(${q(shapes)})].map((e) => ({ form: e.getAttribute('data-form'), on: e.getAttribute('aria-pressed'), edge: getComputedStyle(e).borderTopColor }));`);
  const face = await look(`${panel} .wz-ink-face .wz-ink-forms .wz-ink-form`);
  const box = marked.find((m) => m.form === 'box'), rest = marked.filter((m) => m.form !== 'box');
  ok('K4 taken with the pointer it is marked, and the face\'s line shows the same pictures', box?.on === 'true' && rest.every((m) => m.on === 'false' && m.edge !== box.edge) && pictures(face, SHAPES), { marked, face: brief(face) });
  await press(`${shapes}[data-form="box"]`);   // down again

  // the Board's own Sheets, then an open Sheet for Frames and Lettering
  await studioRow(panel, 'sheets');
  const sheets = await look(`${panel} .wz-sheet-new`);
  await press(`${panel} .wz-sheet-new[data-sheet="page"]`, 1500);
  const tools = '.wz-sheet-tools';
  await studioRow(tools, 'lettering');
  const letters = await look(`${tools} [data-ink-row-body="lettering"] .wz-ink-form`);
  const letterPop = await hover(`${tools} [data-ink-row-body="lettering"] .wz-ink-form`, 1);
  ok('K5 Lettering: six kinds and Upright as pictures', pictures(letters, ['Text', 'Speech', 'Thought', 'Caption', 'Sound', 'Label', 'Upright']) && hoversName(letterPop) && letterPop.on.text === 'Speech', { letters: brief(letters), pop: letterPop.on?.text ?? null });

  await studioRow(tools, 'frames');
  const screens = await look(`${tools} .wz-frame-screens .wz-ink-form`);
  const cut = await look(`${tools} [data-ink-row-body="frames"] .wz-ink-form[data-form="cut"]`);
  const gutters = await look(`${tools} .wz-frame-gutter`);
  const screenPop = await hover(`${tools} .wz-frame-screens .wz-ink-form`, 2);
  await press(`${tools} .wz-frame-screens .wz-ink-form[data-screen="16:9"]`);
  const framing = await look(`${tools} .wz-ink-face .wz-ink-forms .wz-ink-form`);
  ok('K6 Frames: the screen shapes, Cut and the gutters as pictures, and the face\'s line too', pictures(screens, ['Free', '4:3', '16:9', '2.39:1', '9:16']) && pictures(cut, ['Cut']) && pictures(gutters, ['Narrow', 'Medium', 'Wide']) && pictures(framing, ['Frame', 'Cut']) && hoversName(screenPop) && screenPop.on.text === '16:9',
    { screens: brief(screens), cut: brief(cut), gutters: brief(gutters), framing: brief(framing), pop: screenPop.on?.text ?? null });
  await press(`${tools} .wz-frame-screens .wz-ink-form[data-screen="16:9"]`);

  await press(`${tools} .wz-ink-select`);
  const catches = await look(`${tools} .wz-ink-shape`);
  await press(`${tools} .wz-ink-select`);
  await studioRow(tools, 'brushes');
  const nibs = await look(`${tools} .wz-ink-nib`);
  const brush = await look(`${tools} .wz-ink-brush`);
  ok('K7 Select\'s Box and Loop, the nibs, a Board\'s Sheets and the brush in her hand are pictures', pictures(catches, ['Box', 'Loop']) && pictures(nibs, ['Fine', 'Regular', 'Broad']) && pictures(sheets, ['Page', 'Frame', 'Spread']) && brush.length === 1 && brush[0].words === '' && brush[0].w >= 10 && /Pen/.test(brush[0].name ?? '') && !brush[0].title,
    { catches: brief(catches), nibs: brief(nibs), sheets: brief(sheets), brush: brief(brush) });

  const were = [];
  for (const [sel, n] of [[`${tools} .wz-ink-swatch`, 0], [`${tools} .wz-ink-last`, 0], [`${tools} .wz-ink-eraser`, 0], [`${tools} .wz-ink-select`, 0], [`${tools} .wz-ink-size-up`, 0], [`${tools} .wz-ink-tip`, 1], [`${tools} .wz-ink-brush`, 0]]) were.push({ sel: sel.slice(tools.length + 1), ...(await hover(sel, n)) });
  const titled = await run(`return [...document.querySelectorAll(${q(tools)} + ' .wz-ink-tab [title]')].map((e) => e.className);`);
  ok('K8 the pictures that were there name themselves the same way', were.every(hoversName) && titled.length === 0, { were: were.map((w) => ({ sel: w.sel, name: w.name, pop: w.on?.text ?? null })), titled });

  // something drawn, so Export is offered
  const sheet = await run("const r = document.querySelector('.wz-sheet-pop .wz-sheet-draw')?.getBoundingClientRect(); return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;");
  if (sheet) {
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    await mouse('mousePressed', sheet.x + sheet.w * 0.2, sheet.y + sheet.h * 0.2); await mouse('mouseMoved', sheet.x + sheet.w * 0.5, sheet.y + sheet.h * 0.3); await mouse('mouseReleased', sheet.x + sheet.w * 0.5, sheet.y + sheet.h * 0.3);
    await sleep(900);
  }
  if (await exists(`${tools} .wz-ink-export`)) await press(`${tools} .wz-ink-export`);
  await studioRow(tools, 'brushes'); await press(`${tools} [data-ink-row="brushes"]`);   // fold: the rows' names show
  const wordy = await run(`const t = (s) => [...document.querySelectorAll(${q(tools)} + ' ' + s)].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.wz-ink-arrow, svg').forEach((n) => n.remove()); return c.textContent.trim(); });
    return { studio: t('.wz-ink-studio'), rows: t('[data-ink-row]'), exportDoor: t('.wz-ink-export'), papers: t('.wz-ink-paper-choice'), kinds: t('.wz-ink-export-kind') };`);
  // parked (INK, Dec 24, VISUAL 8.4: SVG is Export's third kind):
  // ok('K9 what stays words reads as before', wordy.studio.join() === 'Studio' && wordy.rows.join() === 'Brushes,Colour,Shapes,Frames,Lettering' && wordy.exportDoor.join() === 'Export' && wordy.papers.join() === 'As shown,On white,No background' && wordy.kinds.join() === 'PNG,PDF', wordy);
  // PARKED (Fable, Dec 24, L117: American spelling in the whole app). As it stood:
  //>ok('K9 what stays words reads as before', wordy.studio.join() === 'Studio' && wordy.rows.join() === 'Brushes,Colour,Shapes,Frames,Lettering' && wordy.exportDoor.join() === 'Export' && wordy.papers.join() === 'As shown,On white,No background' && wordy.kinds.join() === 'PNG,PDF,SVG', wordy);
  // PARKED (chat 1 on Fable's word, Dec 25, L118: the Guides row is the sixth). As it stood:
  //>ok('K9 what stays words reads as before', wordy.studio.join() === 'Studio' && wordy.rows.join() === 'Brushes,Color,Shapes,Frames,Lettering' && wordy.exportDoor.join() === 'Export' && wordy.papers.join() === 'As shown,On white,No background' && wordy.kinds.join() === 'PNG,PDF,SVG', wordy);
  // PARKED (INK, Dec 25: the rows in their new order). As it stood, verbatim:
  //> ok('K9 what stays words reads as before', wordy.studio.join() === 'Studio' && wordy.rows.join() === 'Brushes,Color,Shapes,Frames,Lettering,Guides' && wordy.exportDoor.join() === 'Export' && wordy.papers.join() === 'As shown,On white,No background' && wordy.kinds.join() === 'PNG,PDF,SVG', wordy);
  ok('K9 what stays words reads as before', wordy.studio.join() === 'Studio' && wordy.rows.join() === 'Shapes,Frames,Lettering,Guides,Brushes,Color' && wordy.exportDoor.join() === 'Export' && wordy.papers.join() === 'As shown,On white,No background' && wordy.kinds.join() === 'PNG,PDF,SVG', wordy);

  const themes = [];
  for (const theme of ['flux', 'machina', 'plateau']) {
    await app.goto('/');
    await sleep(600);
    // Arbor's room is chosen, never left to the hour: the room pin (arbor2/flag.ts) is read as the app loads with Arbor on
    if (theme === 'plateau') { await app.evalJs("window.wrizoTheme.set('plateau'); history.replaceState(null, '', '/?arbor2room=day#/'); null"); await sleep(600); await app.reload(); await sleep(1500); }
    await openBoard(theme);
    await studioRow(panel, 'shapes');
    const seen = await look(shapes);
    // the picture's own colour against the first painted ground behind it
    const contrast = await run(`const lum = (c) => { const m = c.match(/[\\d.]+/g)?.map(Number); if (!m) return null; const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return { l: 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]), a: m[3] ?? 1 }; };
      const e = document.querySelector(${q(shapes)}); if (!e) return null; const ink = lum(getComputedStyle(e).color); let ground = null; for (let n = e; n && !ground; n = n.parentElement) { const g = lum(getComputedStyle(n).backgroundColor); if (g && g.a > 0.5) ground = g; }
      if (!ink || !ground) return null; const [hi, lo] = ink.l > ground.l ? [ink.l, ground.l] : [ground.l, ink.l]; return +((hi + 0.05) / (lo + 0.05)).toFixed(2);`);
    const pop = await hover(shapes, 3);
    themes.push({ theme, worn: await run("return document.documentElement.getAttribute('data-theme');"), room: await run("return document.documentElement.getAttribute('data-arbor2-room');"), pictures: pictures(seen, SHAPES), contrast, pop: pop.on?.text ?? null, popSeen: !!pop.on?.seen });
  }
  ok('T in each theme, read back (Arbor by day), the shape pictures are seen on their ground and name themselves', themes.every((t) => t.worn === t.theme && (t.theme !== 'plateau' || t.room === 'day') && t.pictures && t.contrast >= 3 && t.pop === 'Circle' && t.popSeen), themes);
  ok('R every press and hover landed on what she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-INK-ICONS VERIFY: ${checks.length === 11 && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length === 11 && !failed ? 0 : 1);
