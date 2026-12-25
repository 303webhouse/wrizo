// VISUAL 2.5, THE VISUAL PRESETS, on the screen (load sheet of Dec 4; Fable's rulings, Dec 4, 12:19 am). The pieces come from the real store/visualPresets.ts and stand on a Board seeded through the app's
// own seam; the Board's preset list that calls it is PRESETS-B's, with its own checks. The prompts here are this check's own words: every word she reads is theirs.
//   L1  Storyboard: twelve frame Sheets in three rows of four, each with a card that paints the grey prompt and holds no text
//   L2  Thumbnail, 24: eight to a row, every Sheet wide enough to see, the prompt whole inside its card, no card over another, on screen
//   L3  a real pointer opens a Sheet: its empty notes show the same grey prompt, readable, in Arbor, Flux and Machina
//   L4  her first word takes the prompt away (these cards have no title line) and is the only thing saved as hers; emptied, the prompt is back; closed, the other cards keep theirs
//   L5  Comic Pages: an opened Sheet's notes show no prompt
//   L6  Map: at 1366, the arrow, the N, the scale line and its card all stand inside the Board's own frame, unscrolled, and are drawn; the card paints its prompt
//   R   every press landed on a control she can see and reach
// Run: node scripts/harness/visual-presets.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
import { createRequire } from 'node:module';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
// (Dec 22: boxTombstones.ts imports carrySwatches.ts, which imports inkSwatches.ts - INK I2b; the real three, in that order, as visual-presets-unit loads them)
const Swatches = load(read('../../src/store/inkSwatches.ts'));
const Carry = load(read('../../src/store/carrySwatches.ts'), { './inkSwatches': Swatches });
const Tomb = load(read('../../src/store/boxTombstones.ts'), { './carrySwatches': Carry, './boardLand': load(read('../../src/store/boardLand.ts'), {}) });
// N3 (NOMAD, Dec 22): the foot of a turned Card is store/cardShape.ts's to say; loaded for real, in a theme that is not Nomad (nothing is turned here)
const Turned = load(read('../../src/store/cardShape.ts'), { '../nomad/flag': { isNomad: () => false } });
const Sheet = load(read('../../src/store/inkSheet.ts'), { './boxTombstones': Tomb, './cardShape': Turned });
// (the L114 pair, Fable, Dec 24: a line may be a river, a road or a border, store/mapLines.ts; the real one)
// (Fable, Dec 25: and a name may run along a line, store/inkAlong.ts, which asks the map looks for their colours; the real ones)
const Lines = load(read('../../src/store/mapLines.ts'));
const Along = load(read('../../src/store/inkAlong.ts'), { './mapLines': Lines, '../studio/map/looks/names': load(read('../../src/studio/map/looks/names.ts')) });
const Ink = load(read('../../src/store/ink.ts'), { './mapLines': Lines, './inkAlong': Along });
const Shape = load(read('../../src/store/inkShape.ts'), { './ink': Ink });
const P = load(read('../../src/store/visualPresets.ts') || 'export {};', { './inkSheet': Sheet, './inkShape': Shape, './boxTombstones': Tomb, './cardShape': Turned });

const ASK = 'What does the camera see?';
const THUMB = 'What is the one thing this page must show?';
const FAR = 'How far does this line stand for?';
const SEEDS = [['vps', 'storyboard', null, ASK], ['vpt', 'thumbnail', '24', THUMB], ['vpc', 'comic', '4', ''], ['vpm', 'map', null, FAR]];
const pieces = {};
for (const [id, preset, answer, prompt] of SEEDS) {
  let n = 0;
  pieces[id] = P.visualPieces ? P.visualPieces(preset, answer, prompt, [], [], () => `${id}-${++n}`) : { boxes: [], strokes: [], firstId: null };
}

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.emulateDpr(1, 1366, 768);
  for (const [id] of SEEDS) {
    await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'Board ' + id, pageType: 'board', boxes: pieces[id].boxes, strokes: pieces[id].strokes, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow();`);
  }
  const { doublePress, press, unreached } = presser(app, sleep);

  const open = async (theme, id) => {
    await run(app, `window.wrizoTheme.set(${JSON.stringify(theme)}); location.hash = '#/';`);
    await sleep(400);
    await run(app, `location.hash = '#/page/${id}';`);
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'the Board ' + id, timeout: 12000 });
    await sleep(2600);   // the Board settles its cards' sizes, and saves 2 s after a change
    await app.mouseMove(1300, 740);
    return run(app, "return document.documentElement.getAttribute('data-theme');");
  };
  const entry = (id) => run(app, `await new Promise((r) => setTimeout(r, 2400)); if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${JSON.stringify(id)}); return { boxes: (e && e.boxes) || [], strokes: (e && e.strokes) || [] };`);
  // every card as it stands on the screen, with what its grey line paints
  const cards = () => run(app, `return [...document.querySelectorAll('.board-canvas [data-box-id]')].filter((e) => e.classList.contains('board-box')).map((e) => {
    const r = e.getBoundingClientRect(), t = e.querySelector('.board-text'), after = t ? getComputedStyle(t, '::after').content : 'none';
    return { id: e.getAttribute('data-box-id'), sheet: e.getAttribute('data-sheet'), x: r.left, y: r.top, w: r.width, h: r.height, painted: after && after !== 'none' ? after.slice(1, -1) : '', text: t ? t.textContent : null, clipped: t ? t.scrollHeight > t.clientHeight + 1 || e.scrollHeight > e.clientHeight + 1 : false };
  });`);
  const rows = (list) => { const out = []; for (const c of list) { const row = out.find((q) => Math.abs(q[0].y - c.y) < 4); if (row) row.push(c); else out.push([c]); } return out; };
  const overlaps = (list) => list.flatMap((a, i) => list.slice(i + 1).filter((b) => a.x < b.x + b.w - 1 && a.x + a.w > b.x + 1 && a.y < b.y + b.h - 1 && a.y + a.h > b.y + 1).map((b) => `${a.id}/${b.id}`));

  const wornS = await open('machina', 'vps');
  const s = await cards();
  const sSheets = s.filter((c) => c.sheet), sNotes = s.filter((c) => !c.sheet);
  ok('L1 Storyboard: twelve frame Sheets in three rows of four, each with a card that paints the prompt and holds no text', wornS === 'machina' && sSheets.length === 12 && sSheets.every((c) => c.sheet === 'frame') && rows(sSheets).map((r) => r.length).join() === '4,4,4' && sNotes.length === 12 && sNotes.every((c) => c.painted === ASK && c.text === '') && overlaps(s).length === 0, { wornS, sheets: sSheets.length, rows: rows(sSheets).map((r) => r.length), painted: sNotes.filter((c) => c.painted === ASK).length, over: overlaps(s).slice(0, 3) });

  await open('machina', 'vpt');
  const t = await cards();
  const tSheets = t.filter((c) => c.sheet), tNotes = t.filter((c) => !c.sheet);
  ok('L2 Thumbnail, 24: eight to a row, each Sheet wide enough to see, the prompt whole in its card, no card over another', tSheets.length === 24 && rows(tSheets).map((r) => r.length).join() === '8,8,8' && tSheets.every((c) => c.w >= 80) && tNotes.length === 24 && tNotes.every((c) => c.painted === THUMB && !c.clipped) && overlaps(t).length === 0, { sheets: tSheets.length, w: tSheets[0] && Math.round(tSheets[0].w), card: tNotes[0] && [Math.round(tNotes[0].w), Math.round(tNotes[0].h)], clipped: tNotes.filter((c) => c.clipped).length, over: overlaps(t).slice(0, 3) });

  // the opened Sheet's notes: what the grey line paints, and how well it reads on what is really behind it
  const notes = () => run(app, `const e = document.querySelector('.wz-sheet-notes .board-popup-editor'); if (!e) return null;
    const rgb = (v) => (v.match(/[\\d.]+/g) || []).map(Number);
    const a = getComputedStyle(e, '::after');
    let back = null; for (let n = e; n && !back; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length === 3 || c[3] > 0.5) back = c; }
    const lum = (c) => c.slice(0, 3).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }).reduce((m, v, i) => m + v * [0.2126, 0.7152, 0.0722][i], 0);
    const fore = rgb(a.color), r = e.getBoundingClientRect();
    const one = back ? (Math.max(lum(fore), lum(back)) + 0.05) / (Math.min(lum(fore), lum(back)) + 0.05) : 0;
    return { prompt: e.getAttribute('data-prompt'), empty: e.getAttribute('data-body-empty'), painted: a.content && a.content !== 'none' ? a.content.slice(1, -1) : '', text: e.textContent, ratio: Math.round(one * 100) / 100, seen: r.width > 0 && r.height > 0 && r.bottom <= innerHeight && r.right <= innerWidth };`);
  const opened = [];
  const first = (pieces.vps.boxes.find((b) => b.sheet) || {}).id;
  for (const theme of ['plateau', 'flux', 'machina']) {
    const worn = await open(theme, 'vps');
    await doublePress(`.board-box[data-box-id="${first}"]`);
    await sleep(900);
    opened.push({ theme, worn, ...(await notes()) });
    if (theme !== 'machina') { await press('.wz-sheet-pop .board-popup-done'); await sleep(700); }
  }
  ok("L3 an opened Sheet's empty notes show its card's grey prompt, readable, in the three themes", opened.length === 3 && opened.every((o) => o.worn === o.theme && o.painted.includes(ASK) && o.empty === 'true' && o.text === '' && o.seen && o.ratio >= 4.5), opened);

  await run(app, "document.querySelector('.wz-sheet-notes .board-popup-editor')?.focus();");
  await app.type('Kettle');
  await sleep(900);
  const typed = await notes();
  // emptied with her own keys, the question is back; then her word again
  const key = async (type, k, code, vk, modifiers = 0, commands) => app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, modifiers, ...(commands ? { commands } : {}) });
  await key('keyDown', 'a', 'KeyA', 65, 2, ['selectAll']);
  await key('keyUp', 'a', 'KeyA', 65, 2);
  await key('keyDown', 'Backspace', 'Backspace', 8);
  await key('keyUp', 'Backspace', 'Backspace', 8);
  await sleep(700);
  const emptied = await notes();
  await app.type('Kettle');
  await sleep(900);
  await press('.wz-sheet-pop .board-popup-done');
  await sleep(900);
  const after = await entry('vps');
  const live = after.boxes.filter((b) => !b.deletedAt && !b.purgedAt);
  const mine = live.find((b) => b.kind === 'text' && b.text === 'Kettle');
  const shown = (await cards()).filter((c) => !c.sheet);
  ok('L4 her first word takes the prompt away and is all that is saved as hers; emptied, it is back; the other cards stand with their prompts', !!typed && typed.painted === '' && typed.text === 'Kettle' && !!emptied && emptied.text === '' && emptied.painted.includes(ASK) && live.length === 24 && !!mine && mine.prompt === ASK && live.filter((b) => b.kind === 'text' && b.text === '').length === 11 && shown.filter((c) => c.painted === ASK).length === 11, { typed, emptied, saved: live.length, mine: mine && mine.text, prompted: shown.filter((c) => c.painted === ASK).length });

  await open('machina', 'vpc');
  const comic = (pieces.vpc.boxes.find((b) => b.sheet) || {}).id;
  const c = await cards();
  await doublePress(`.board-box[data-box-id="${comic}"]`);
  await sleep(900);
  const plain = await notes();
  ok('L5 Comic Pages: four page Sheets in a row, and an opened Sheet\'s notes show no prompt', c.filter((q) => q.sheet === 'page').length === 4 && rows(c.filter((q) => q.sheet)).length === 1 && c.filter((q) => !q.sheet).every((q) => q.painted === '') && !!plain && plain.painted === '' && plain.prompt === null, { sheets: c.filter((q) => q.sheet).length, plain });
  if (plain) { await press('.wz-sheet-pop .board-popup-done'); await sleep(500); }

  await open('machina', 'vpm');
  const marks = pieces.vpm.strokes.map((q) => q.shape).filter(Boolean);
  // ink where each line's middle is, read off the Board's own ink canvas at the point she looks at
  const drawn = await run(app, `const sheet = document.querySelector('.wz-board-ink-sheet'), wrap = document.querySelector('.board-canvas-wrap'); if (!sheet || !wrap) return null; const box = sheet.getBoundingClientRect(), f = wrap.getBoundingClientRect();
    const inFrame = (x, y) => x > f.left && x < f.right && y > f.top && y < Math.min(f.bottom, innerHeight);
    return ${JSON.stringify(marks)}.map(({ a, b }) => { const x = box.left + (a.x + b.x) / 2 * box.width, y = box.top + (a.y + b.y) / 2 * box.width; let best = 0;
      for (const cv of sheet.querySelectorAll('canvas')) { const r = cv.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue; const g = cv.getContext('2d'); if (!g) continue; const d = g.getImageData(Math.round((x - r.left) * cv.width / r.width) - 2, Math.round((y - r.top) * cv.height / r.height) - 2, 5, 5).data; for (let i = 3; i < d.length; i += 4) best = Math.max(best, d[i]); }
      const at = (q) => inFrame(box.left + q.x * box.width, box.top + q.y * box.width);
      return { seen: wrap.scrollTop === 0 && at(a) && at(b), alpha: best }; });`);
  const m = await cards();
  const whole = await run(app, "const f = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); const r = document.querySelector('.board-canvas .board-box').getBoundingClientRect(); return r.top >= f.top && r.bottom <= Math.min(f.bottom, innerHeight) && r.left >= f.left && r.right <= f.right;");
  ok('L6 Map: the arrow, the N, the scale line and its card stand inside the Board as it opens, drawn, the card painting its prompt', marks.length === 5 && !!drawn && drawn.every((d) => d.seen && d.alpha > 60) && m.length === 1 && whole && m[0].painted === FAR && m[0].text === '' && !m[0].clipped, { drawn, whole, card: m[0] });
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-PRESETS VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length || 1} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
