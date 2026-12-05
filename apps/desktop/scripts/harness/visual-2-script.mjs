// VISUAL 2.6 - THE SCRIPT BESIDE A SHEET (the slice's line 2.6; Fable, Dec 3, 4:19 pm: "Read only. The choice is not saved."). An opened Sheet offers a Script she has written, in a
// column beside the drawing, to read while she draws. Each theme runs whole (Machina, Flux, Arbor by its id 'plateau') and reads back the theme the page wears.
//   S1  with no Script anywhere, an open Sheet offers none
//   S2  with Scripts written, the Sheet's top line has "Script", not pressed, and no column stands
//   S3  pressed, a column stands beside the Sheet, clear of it and of the tools, whole in the window, with the newest Script's lines in her order and the speech set in from the action
//   S4  it is read only: nothing in it takes words, and typing there changes no Script, no note and no card
//   S5  with more than one, each is named (a loose one by its scene heading, in capitals as the script sets it); pressing another shows its words (a Project's Sections read as one Script)
//   S6  the Sheet still draws beside it: a stroke lands where the pointer went
//   S7  in a 1100 x 700 window the column, the Sheet and the tools are all whole and none lies over another
//   S8  the choice is not saved: closed and opened again, the Sheet is as it was before, and showing the Script wrote nothing
//   S9  Escape closes the Sheet with the column out
//   S10 the words on "Script" and on each name can be read on their ground, and the chosen one looks chosen
//   S11 by Tab she reaches the Script's words (to scroll them with her keys), and Tab stays in the Sheet
// THE REAL APP, a real mouse and real key events. Run: node scripts/harness/visual-2-script.mjs   (from apps/desktop; dist-web built)
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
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

const DOOR = '.wz-sheet-pop .wz-sheet-script-door';
const COLUMN = '.wz-sheet-pop .wz-sheet-script';
const STATE = `(() => { const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null; };
  const door = document.querySelector('${DOOR}'), col = document.querySelector('${COLUMN}');
  const lines = col ? [...col.querySelectorAll('.script-el')].map((e) => ({ t: e.getAttribute('data-type'), text: e.textContent, left: Math.round(e.getBoundingClientRect().left), caps: getComputedStyle(e).textTransform, font: getComputedStyle(e).fontFamily.slice(0, 30) })) : [];
  return { door: door ? { word: door.textContent.trim(), on: door.getAttribute('aria-pressed') } : null, column: box('${COLUMN}'), sheet: box('.wz-sheet-main'), tools: box('.wz-sheet-tools'), draw: box('.wz-sheet-draw'),
    names: col ? [...col.querySelectorAll('.wz-sheet-script-list button')].map((b) => [b.textContent.trim(), b.getAttribute('aria-pressed')]) : [], lines,
    editable: col ? col.querySelectorAll('[contenteditable]:not([contenteditable="false"]), textarea, input').length : 0, view: [innerWidth, innerHeight] }; })()`;
// each button's words against what is painted behind them (WCAG's ratio), and how it is drawn
const LOOK = `(() => { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
  const rgba = (v) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = v; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
  const lum = ([r, gg, b]) => { const f = (n) => { n /= 255; return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
  return [...document.querySelectorAll('${DOOR}, ${COLUMN} .wz-sheet-script-list button')].map((e) => {
    let ground = null; for (let n = e; n && !ground; n = n.parentElement) { const v = rgba(getComputedStyle(n).backgroundColor); if (v[3] > 200) ground = v; }
    const s = getComputedStyle(e), ink = rgba(s.color), a = lum(ink), b = lum(ground || [255, 255, 255]);
    return { word: e.textContent.trim().slice(0, 20), on: e.getAttribute('aria-pressed'), ratio: Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 10) / 10, drawn: s.color + ' | ' + s.borderTopColor }; }); })()`;
const apart = (a, b) => !!a && !!b && (a[2] <= b[0] + 1 || b[2] <= a[0] + 1 || a[3] <= b[1] + 1 || b[3] <= a[1] + 1);
const inside = (a, view) => !!a && a[0] >= 0 && a[1] >= 0 && a[2] <= view[0] && a[3] <= view[1];

// two Scripts, made through the app's own seams: a loose one, and (newer) a Project's two Sections
const SCRIPTS = `
  const scene = (id, heading, body) => ({ id, heading: { id, t: 'scene', text: heading }, body: body.map(([t, text], i) => ({ id: id + '-' + i, t, text })) });
  const make = (id, scenes, home) => window.wrizoCreateJournalPage({ id, text: '', pageType: 'script', script: { v: 1, scenes }, createdAt: home.at, source: 'page', origin: home.projectId ? 'project' : 'loose', projectId: home.projectId, orderIndex: home.order });
  make('sc-loose', [scene('l1', 'ext. pier - dawn', [['action', 'Gulls.']])], { at: '2026-04-01T00:00:00.000Z' });
  const p = window.wrizoCreateProject('Night Train');
  make('sc-one', [scene('a1', 'int. kitchen - night', [['action', 'The kettle ticks.'], ['character', 'mara'], ['dialogue', 'You kept it.']])], { at: '2026-04-02T00:00:00.000Z', projectId: p.id, order: 0 });
  make('sc-two', [scene('b1', 'int. hall - night', [['action', 'A door.']])], { at: '2026-04-03T00:00:00.000Z', projectId: p.id, order: 1 });
  window.wrizoFlushNow(); return true;`;

await withHarness(async (app) => {
  for (theme of THEMES) {
    const { press: tap, doublePress, unreached } = presser(app, sleep);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs(PAGE); await app.evalJs(PAGE3);

    const draw = async (u0, u1, v) => {
      const r = await run(app, "const r = document.querySelector('.wz-sheet-pop .wz-sheet-draw').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };");
      const at = (u) => ({ x: r.x + u * r.w, y: r.y + v * r.h, pointerType: 'mouse', button: 'left' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...at(u0), buttons: 1, clickCount: 1 });
      for (const u of [(u0 + u1) / 2, u1]) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at(u), buttons: 1 });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at(u1), buttons: 0, clickCount: 1 });
      await sleep(700);
    };

    await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'A page.'); await window.__vi.sleep(1500); return id;`);
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok('T the page wears the theme asked for', worn === theme, { worn });
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);');
    const board = await run(app, 'if (document.activeElement) document.activeElement.blur(); const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
    const entry = () => run(app, `await new Promise((r) => setTimeout(r, 1500)); window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(board)}); return ((e && e.boxes) || []).filter((b) => !b.deletedAt && !b.purgedAt);`);
    const scripts = () => run(app, "return JSON.stringify(['sc-loose', 'sc-one', 'sc-two'].map((id) => { const e = window.__vi3.entry(id); return e ? e.script : null; }));");

    await tap('.wz-sliver-panel [data-ink-row="sheets"]');
    await tap('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1500);
    const none = await app.evalJs(STATE);
    ok('S1 with no Script anywhere, an open Sheet offers none', !!none.draw && !none.door && !none.column, none.door);
    const sid = (await entry()).find((b) => b.sheet)?.id;
    // the same Sheet, closed and opened again by her double press on its card
    const reopen = async () => {
      // the Front menu shut by its own grip: that puts the pen down (the Board's ink lies over the card) and takes the menu off the card
      if (await app.evalJs("!!document.querySelector('.wz-sliver-grip[aria-expanded=\"true\"]')")) await tap('.wz-sliver-grip[aria-expanded="true"]', 900);
      await run(app, `document.querySelector('.board-box[data-box-id="${sid}"]')?.scrollIntoView({ block: 'center', inline: 'center' });`);
      await sleep(400);
      await doublePress(`.board-box[data-box-id="${sid}"]`, 1500, { fy: 0.4 });
    };
    await tap('.wz-sheet-pop .board-popup-done', 900);

    await run(app, SCRIPTS);
    await reopen();
    const shut = await app.evalJs(STATE);
    ok('S2 with Scripts written, the Sheet\'s top line has "Script", not pressed, and no column stands', !!shut.door && shut.door.word === 'Script' && shut.door.on === 'false' && !shut.column, shut.door);

    const look = async () => { await app.mouseMove(4, 760); await sleep(500); return app.evalJs(LOOK); };
    const unpressed = await look();
    // sync keeps copies of its own as it goes (wrizo-sync-...): they are not the Sheet's
    const keys = () => run(app, "return JSON.stringify(Object.keys(localStorage).filter((k) => !k.startsWith('wrizo-sync-')).sort());");
    const keysWere = await keys();
    const were = await scripts();
    await tap(DOOR, 900);
    const open = await app.evalJs(STATE);
    const of = (t) => open.lines.find((l) => l.t === t);
    ok('S3 pressed, a column stands beside the Sheet, whole and clear, with the newest Script\'s lines in her order, the speech set in from the action',
      open.door?.on === 'true' && inside(open.column, open.view) && apart(open.column, open.sheet) && apart(open.column, open.tools)
      && JSON.stringify(open.lines.map((l) => l.text)) === JSON.stringify(['int. kitchen - night', 'The kettle ticks.', 'mara', 'You kept it.', 'int. hall - night', 'A door.'])
      && of('scene')?.caps === 'uppercase' && of('character')?.caps === 'uppercase' && of('dialogue')?.left > of('action')?.left && of('character')?.left > of('dialogue')?.left && /Courier/i.test(of('action')?.font || ''),
      { column: open.column, sheet: open.sheet, tools: open.tools, lines: open.lines });

    const pressed = await look();
    const door = pressed[0], chosen = pressed.slice(1).find((b) => b.on === 'true'), unchosen = pressed.slice(1).find((b) => b.on === 'false');
    ok('S10 the words on "Script" and on each name can be read, and the chosen one looks chosen',
      pressed.length === 3 && [...unpressed, ...pressed].every((b) => b.ratio >= 4.5) && !!unpressed[0] && door.drawn !== unpressed[0].drawn && !!chosen && !!unchosen && chosen.drawn !== unchosen.drawn, { unpressed, pressed });
    let reached = false, kept_in = true;
    for (let i = 0; i < 40 && !reached; i++) {
      await app.key('Tab'); await sleep(60);
      const at = await app.evalJs("(() => { const a = document.activeElement; return { text: !!a?.classList.contains('wz-sheet-script-text'), in: !!a?.closest('.wz-sheet-pop') }; })()");
      reached = at.text; kept_in = kept_in && at.in;
    }
    ok('S11 by Tab she reaches the words of the Script, and Tab stays in the Sheet', reached && kept_in, { reached, kept_in });

    const kept = JSON.stringify(await entry());
    await tap(`${COLUMN} .script-el[data-type="action"]`, 500);
    for (const ch of ['x', 'q']) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
    await sleep(600);
    const after = await app.evalJs(STATE);
    ok('S4 it is read only: nothing in it takes words, and typing there changes no Script, no note and no card',
      open.lines.length > 0 && after.editable === 0 && JSON.stringify(after.lines.map((l) => l.text)) === JSON.stringify(open.lines.map((l) => l.text)) && (await scripts()) === were && JSON.stringify(await entry()) === kept, { editable: after.editable });

    const other = await run(app, `const b = [...document.querySelectorAll('${COLUMN} .wz-sheet-script-list button')].find((x) => /pier/i.test(x.textContent)); if (!b) return null; b.setAttribute('data-pick', ''); return true;`);
    if (other) await tap(`${COLUMN} [data-pick]`, 700);
    const second = await app.evalJs(STATE);
    ok('S5 each Script is named, and pressing another shows its words',
      open.names.length === 2 && open.names[0][0] === 'Night Train' && open.names[0][1] === 'true' && second.names.find((n) => /pier/i.test(n[0]))?.[1] === 'true' && second.names.some((n) => n[0] === 'EXT. PIER - DAWN')
      && JSON.stringify(second.lines.map((l) => l.text)) === JSON.stringify(['ext. pier - dawn', 'Gulls.']), { names: open.names, second: second.lines.map((l) => l.text) });

    const strokes = async () => (await entry()).filter((b) => b.sheet).flatMap((b) => b.strokes || []);
    const before = (await strokes()).length;
    if (second.draw) await draw(0.25, 0.75, 0.4);
    const drawn = await strokes();
    const last = drawn[drawn.length - 1]?.points || [];
    // the sheet's own units are of its width: a stroke from a quarter to three quarters across
    ok('S6 the Sheet still draws beside it: a stroke lands where the pointer went', !!second.column && drawn.length === before + 1 && Math.abs(last[0]?.x - 0.25) < 0.02 && Math.abs(last[last.length - 1]?.x - 0.75) < 0.02, { before, after: drawn.length, from: last[0], to: last[last.length - 1] });

    await app.emulateDpr(1, 1100, 700); await sleep(900);
    const small = await app.evalJs(STATE);
    ok('S7 in a 1100 x 700 window the column, the Sheet and the tools are all whole and none lies over another',
      inside(small.column, small.view) && inside(small.sheet, small.view) && inside(small.tools, small.view) && apart(small.column, small.sheet) && apart(small.column, small.tools) && apart(small.sheet, small.tools), { column: small.column, sheet: small.sheet, tools: small.tools, view: small.view });
    await app.emulateDpr(1, 1366, 768); await sleep(900);

    await tap('.wz-sheet-pop .board-popup-done', 900);
    await reopen();
    const again = await app.evalJs(STATE);
    const keysNow = await keys();
    ok('S8 the choice is not saved: opened again the column is away and nothing was written for it', !!again.door && again.door.on === 'false' && !again.column && keysNow === keysWere && (await scripts()) === were, { door: again.door, keysWere, keysNow });

    await tap(DOOR, 900);
    const out = await app.evalJs(STATE);
    await app.key('Escape'); await sleep(900);
    const gone = await app.evalJs("!document.querySelector('.wz-sheet-pop')");
    ok('S9 Escape closes the Sheet with the column out', !!out.column && gone, { column: out.column, gone });
    ok('R every press was a press she could make', unreached.length === 0, unreached);
  }
});

const bad = checks.filter((c) => !c.pass).length;
console.log(bad ? `\nVISUAL-2-SCRIPT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nVISUAL-2-SCRIPT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
