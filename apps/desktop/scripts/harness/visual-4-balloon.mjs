// VISUAL 4.4, A LINE OF HER SCRIPT ONTO A PANEL (Nick's yes of Nov 23; Fable, Dec 24, next wave two, part 7). The balloon's making is visual-4-balloon-unit.mjs's; this is her hand on the screen.
//   W1  the Script beside a Sheet says words can be dragged to it, and her words there can be taken
//   W2  words from outside, dropped on the Sheet, make nothing
//   W3  she takes a name and its line by the mouse, drags them to the Sheet: a balloon stands there with the line, the name left behind, in her pen
//   W4  her script is as it was; one Undo takes the balloon off, one Redo brings it back
//   W5  the balloon is on the Sheet when it is closed and opened again, and nothing new is kept on it
//   R   every press landed on a control she can see and reach
// THE REAL APP, a real mouse and the browser's own drag (Input.setInterceptDrags). Run: node scripts/harness/visual-4-balloon.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const THEMES = ['machina', 'flux', 'plateau'];
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames-visual-4') : '');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  [${theme}] ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

const SCRIPT = `
  const scene = (id, heading, body) => ({ id, heading: { id, t: 'scene', text: heading }, body: body.map(([t, text], i) => ({ id: id + '-' + i, t, text })) });
  window.wrizoCreateJournalPage({ id: 'bl-script', text: '', pageType: 'script', script: { v: 1, scenes: [scene('s1', 'int. kitchen - night', [['action', 'The kettle ticks.'], ['character', 'mara'], ['dialogue', 'You kept it all these years.'], ['action', 'A pause.']])] }, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
  window.wrizoFlushNow(); return true;`;

await withHarness(async (app) => {
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  for (theme of THEMES) {
    const { press: tap, unreached } = presser(app, sleep);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs(PAGE); await app.evalJs(PAGE3);
    await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'A page.'); await window.__vi.sleep(1500); return id;`);
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok('T the page wears the theme asked for', worn === theme, { worn });
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);');
    const board = await run(app, 'if (document.activeElement) document.activeElement.blur(); const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
    await run(app, SCRIPT);
    const boxes = () => run(app, `await new Promise((r) => setTimeout(r, 1500)); window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(board)}); return ((e && e.boxes) || []).filter((b) => !b.deletedAt && !b.purgedAt);`);
    const sheet = async () => (await boxes()).find((b) => b.sheet);
    const scripts = () => run(app, "return JSON.stringify(window.__vi3.entry('bl-script').script);");

    await tap('.wz-sliver-panel [data-ink-row="sheets"]');
    await tap('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1500);
    await tap('.wz-sheet-pop .wz-sheet-script-door', 900);
    const column = await run(app, `const hint = document.querySelector('.wz-sheet-script-hint'), text = document.querySelector('.wz-sheet-script-text'); const r = hint?.getBoundingClientRect(), t = text?.getBoundingClientRect();
      return { hint: hint?.textContent ?? null, over: !!r && !!t && r.bottom <= t.top + 1 && r.height > 8, select: text ? getComputedStyle(text).userSelect : null };`);
    ok('W1 the column says words can be dragged to the Sheet, and they can be taken', column.hint === 'Drag words onto the Sheet to make a balloon.' && column.over && column.select === 'text', column);

    const spot = () => run(app, "const r = document.querySelector('.wz-sheet-pop .wz-sheet-draw').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };");
    const drag = async (data, u, v) => {
      const r = await spot();
      for (const type of ['dragEnter', 'dragOver', 'dragOver', 'drop']) await app.cdp('Input.dispatchDragEvent', { type, x: r.x + u * r.w, y: r.y + v * r.h, data });
      await sleep(600);
    };

    await drag({ items: [{ mimeType: 'text/plain', data: 'Words from somewhere else.' }], dragOperationsMask: 19 }, 0.5, 0.5);
    const outside = await sheet();
    ok('W2 words from outside, dropped on the Sheet, make nothing', !!outside && (outside.strokes || []).length === 0, { strokes: outside?.strokes?.length });

    // she takes the name and its line with the mouse: from the start of the name to the end of the line
    const ends = await run(app, `const of = (t) => [...document.querySelectorAll('.wz-sheet-script-text .script-el')].find((e) => e.dataset.type === t);
      const box = (e, atEnd) => { const range = document.createRange(); range.selectNodeContents(e); const list = [...range.getClientRects()]; const r = atEnd ? list.at(-1) : list[0]; return { x: atEnd ? r.right - 1 : r.left + 1, y: r.top + r.height / 2 }; };
      return { from: box(of('character'), false), to: box(of('dialogue'), true) };`);
    const mouse = (type, x, y, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : 'left', buttons, clickCount: 1, pointerType: 'mouse' });
    await mouse('mousePressed', ends.from.x, ends.from.y, 1);
    await mouse('mouseMoved', (ends.from.x + ends.to.x) / 2, (ends.from.y + ends.to.y) / 2, 1);
    await mouse('mouseMoved', ends.to.x, ends.to.y, 1);
    await mouse('mouseReleased', ends.to.x, ends.to.y, 0);
    await sleep(400);
    const chosen = await app.evalJs('window.getSelection().toString()');

    const were = await scripts();
    await app.cdp('Input.setInterceptDrags', { enabled: true });
    const caught = app.waitEvent('Input.dragIntercepted', 8000);
    await mouse('mousePressed', ends.to.x - 20, ends.to.y, 1);
    for (const [dx, dy] of [[-30, 4], [-80, 14], [-160, 24]]) await mouse('mouseMoved', ends.to.x + dx, ends.to.y + dy, 1);
    const dragged = await caught;
    if (dragged) await drag(dragged.data, 0.4, 0.3);
    await mouse('mouseReleased', ends.to.x - 160, ends.to.y + 24, 0);
    await app.cdp('Input.setInterceptDrags', { enabled: false });
    const after = await sheet();
    const strokes = after?.strokes || [];
    const b = strokes[0]?.letter;
    const mid = b ? { u: (b.a.x + b.b.x) / 2, v: ((b.a.y + b.b.y) / 2) * (600 / 900) } : null;
    await frame(`${theme}-balloon`);
    ok('W3 the name and its line, dragged to the Sheet, make a balloon with the line, where she dropped it, in her pen', /mara/i.test(chosen) && chosen.includes('You kept it') && !!dragged && strokes.length === 1 && b?.kind === 'speech' && b.text === 'You kept it all these years.' && !!mid && Math.abs(mid.u - 0.4) < 0.03 && Math.abs(mid.v - 0.3) < 0.03 && !!strokes[0].tip,
      { chosen, dragged: !!dragged, n: strokes.length, text: b?.text, mid });

    const same = (await scripts()) === were;
    await tap('.wz-sheet-pop .ink-undo', 900);
    const undone = ((await sheet())?.strokes || []).length;
    await tap('.wz-sheet-pop .ink-redo', 900);
    const redone = ((await sheet())?.strokes || []).length;
    ok('W4 her script is as it was; one Undo takes the balloon off and one Redo brings it back', same && undone === 0 && redone === 1, { same, undone, redone });

    await tap('.wz-sheet-pop .board-popup-done', 900);
    const kept = (await sheet())?.strokes || [];
    const known = new Set(['points', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'letter']);
    const extra = kept.flatMap((s) => Object.keys(s).filter((k) => !known.has(k)));
    ok('W5 the balloon stays when the Sheet is closed, and nothing new is kept on it', kept.length === 1 && kept[0].letter?.text === 'You kept it all these years.' && extra.length === 0 && Object.keys(kept[0].letter).sort().join() === 'a,b,kind,size,tail,text', { n: kept.length, extra });
    ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-4-BALLOON VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
