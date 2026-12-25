// VISUAL 5.3, THE REST OF SELECT (Fable, Dec 24, next wave two, part 7): Turn, Flip, Forward and Back, Line Up. The geometry alone, the real store files, without a browser.
//   A1  Turn: a quarter to the right about the middle of what is taken; four turns give it back
//   A2  Turn: a box, a circle and a frame stay what they are, first corner top left; an arrow keeps its way; a pen's pressure is kept
//   A3  Turn and Flip: lettering stays level and its words as typed; a balloon's tail goes round it and stays outside
//   A4  Turn: not made where it cannot stand; one that runs past an edge is brought back inside
//   A5  Flip: left to right about the middle, its rubs with it; twice gives it back
//   A6  Forward and Back: one step past the next thing it meets; what it does not meet does not count; nothing that way is null
//   A7  Forward and Back with rubs: its own rub goes with it; where a rub would come off or bite, no step
//   A8  the picture: 900 drawings at random, ink and rubs: a step changes only where what moved meets what it passed (no rubbed place comes back, nothing new is rubbed)
//   A9  Line Up: things lying over one another move as one (a figure in its frame); a rub goes with its piece; six edges; one piece is null
//   A10 what the icons are quiet by
//   A11 nothing new on a stroke: every stroke that comes back has only keys it could already have
//   A12 nothing here listens for a key, saves or sends
//   M*  each mutant turns its own check red
// Run: node scripts/harness/visual-5-arrange-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}

const I = load(read('../../src/store/ink.ts'), { './mapLines': { MAP_LINES: [], paintMapLine: () => {} } });
const Sh = load(read('../../src/store/inkShape.ts'), { './ink': I });
const marks = { readLead: () => ({ tokens: [], length: 0 }), stripLine: (s) => s };
const L = load(read('../../src/store/inkLetter.ts'), { './ink': I, './inkShape': Sh, './markRuns': marks });
const S = load(read('../../src/store/inkSelection.ts'), { './ink': I });
const SRC = read('../../src/store/inkArrange.ts');
const G = load(read('../../src/store/inkGroup.ts'));   // Group (Dec 24): what she made one lines up as one
const stubs = { './ink': I, './inkShape': Sh, './inkLetter': L, './inkSelection': S, './inkGroup': G };

const W = 1000;
const PAPER = { minX: 0, maxX: 1, minY: 0, maxY: 1.4 };
const line = (x0, y0, x1, y1, extra = {}) => ({ points: [{ x: x0, y: y0 }, { x: x1, y: y1 }], ...extra });
const rub = (x0, y0, x1, y1) => line(x0, y0, x1, y1, { eraser: true });
const shape = (kind, ax, ay, bx, by) => Sh.shapeStroke({ points: [] }, { kind, a: { x: ax, y: ay }, b: { x: bx, y: by } }, W);
const letter = (kind, ax, ay, bx, by, text = 'Who goes there?') => L.letterStroke({ points: [] }, { ...L.newLetter(kind, { x: ax, y: ay }, { x: bx, y: by }, W, false), text });
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const at = (p, x, y, e = 1e-9) => near(p.x, x, e) && near(p.y, y, e);
const samePoints = (a, b, e = 1e-9) => a.length === b.length && a.every((s, i) => s.points.length === b[i].points.length && s.points.every((p, j) => at(p, b[i].points[j].x, b[i].points[j].y, e)));
const all = (list) => list.map((_, i) => i);

// ── a picture in cells: ink paints its own number, a rub clears, as the canvas does ──
const CELL = 4;
function cellsOf(s) {
  const out = new Set();
  const r = I.strokeWidth(s) / 2;
  const put = (x, y) => {
    const px = x * W, py = y * W;
    for (let gx = Math.floor((px - r) / CELL); gx <= Math.floor((px + r) / CELL); gx++)
      for (let gy = Math.floor((py - r) / CELL); gy <= Math.floor((py + r) / CELL); gy++)
        if (Math.hypot((gx + 0.5) * CELL - px, (gy + 0.5) * CELL - py) <= r) out.add(`${gx},${gy}`);
  };
  for (let i = 1; i < s.points.length; i++) {
    const a = s.points[i - 1], b = s.points[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * W / 2));
    for (let k = 0; k <= n; k++) put(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n);
  }
  return out;
}
function picture(list) {
  const out = new Map();
  for (const s of list) for (const c of cellsOf(s)) { if (s.eraser) out.delete(c); else out.set(c, s.id); }
  return out;
}

function run(A) {
  const results = [];
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };

  ok('A1 a quarter to the right about the middle; four turns give it back', () => {
    const list = [line(0.2, 0.5, 0.4, 0.5), line(0.7, 0.9, 0.8, 0.9)];
    const one = A.turnSelection(list, [0], 'turn', W, PAPER);
    const p = one[0].points;
    const right = at(p[0], 0.3, 0.4) && at(p[1], 0.3, 0.6) && one[1] === list[1];
    let four = list;
    for (let k = 0; k < 4; k++) four = A.turnSelection(four, [0], 'turn', W, PAPER);
    return { pass: right && samePoints(four, list), detail: { p, right } };
  });

  ok('A2 shapes stay shapes, first corner top left; an arrow keeps its way; pressure kept', () => {
    const box = shape('box', 0.1, 0.3, 0.5, 0.4), oval = shape('circle', 0.1, 0.3, 0.5, 0.4), frame = shape('frame', 0.1, 0.3, 0.5, 0.4), arrow = shape('arrow', 0.2, 0.5, 0.4, 0.5);
    const got = [box, oval, frame].map((s) => A.turnSelection([s], [0], 'turn', W, PAPER)[0]);
    const boxes = got.every((s, i) => s.shape.kind === ['box', 'circle', 'frame'][i] && at(s.shape.a, 0.25, 0.15) && at(s.shape.b, 0.35, 0.55) && samePoints([s], [Sh.shapeStroke({ points: [] }, s.shape, W)]));
    const a = A.turnSelection([arrow], [0], 'turn', W, PAPER)[0];
    const way = a.shape.kind === 'arrow' && at(a.shape.a, 0.3, 0.4) && at(a.shape.b, 0.3, 0.6);
    const pressed = { points: [{ x: 0.2, y: 0.2, p: 0.3 }, { x: 0.3, y: 0.2, p: 0.9 }], press: true, tip: 'pen', hex: '#336699' };
    const k = A.turnSelection([pressed], [0], 'turn', W, PAPER)[0];
    const kept = k.press === true && k.hex === '#336699' && k.points[0].p === 0.3 && k.points[1].p === 0.9;
    return { pass: boxes && way && kept, detail: { boxes, way, kept } };
  });

  ok('A3 lettering stays level, its words as typed; a tail goes round and stays outside', () => {
    const speech = letter('speech', 0.3, 0.3, 0.6, 0.4), other = line(0.3, 0.3, 0.6, 0.55);
    const list = [speech, other];
    const turned = A.turnSelection(list, [0, 1], 'turn', W, PAPER)[0].letter;
    const flipped = A.turnSelection(list, [0, 1], 'flip', W, PAPER)[0].letter;
    const size = (l) => near(l.b.x - l.a.x, 0.3) && near(l.b.y - l.a.y, 0.1) && l.text === 'Who goes there?' && l.a.x < l.b.x && l.a.y < l.b.y && l.size === speech.letter.size;
    const out = (l) => { const cx = (l.a.x + l.b.x) / 2, cy = (l.a.y + l.b.y) / 2; return ((l.tail.x - cx) / ((l.b.x - l.a.x) / 2)) ** 2 + ((l.tail.y - cy) / ((l.b.y - l.a.y) / 2)) ** 2 > 1; };
    // below and to the left before; a quarter to the right puts it to the left and above
    const cx = (l) => (l.a.x + l.b.x) / 2, cy = (l) => (l.a.y + l.b.y) / 2;
    const went = turned.tail.x < cx(turned) && turned.tail.y < cy(turned) && flipped.tail.x > cx(flipped) && flipped.tail.y > cy(flipped);
    // alone, a balloon keeps its place and only its tail goes round
    const alone = A.turnSelection([speech], [0], 'turn', W, PAPER)[0].letter;
    return { pass: size(turned) && size(flipped) && out(turned) && out(flipped) && went && out(alone), detail: { size: size(turned), out: out(turned), went, turned: turned.tail, flipped: flipped.tail } };
  });

  ok('A4 not made where it cannot stand; one past an edge is brought back inside', () => {
    const tall = [line(0.1, 0.05, 0.1, 1.3)];
    const none = A.turnSelection(tall, [0], 'turn', W, PAPER);
    const edge = [line(0.02, 0.2, 0.02, 0.6)];
    const got = A.turnSelection(edge, [0], 'turn', W, PAPER);
    const b = S.selectionBox(got, [0]);
    return { pass: none === null && near(b.x0, 0) && near(b.x1, 0.4) && near(b.y0, 0.4), detail: { none: none === null, b } };
  });

  ok('A5 Flip mirrors about the middle, rubs with it; twice gives it back', () => {
    const list = [line(0.2, 0.2, 0.4, 0.3), rub(0.22, 0.19, 0.22, 0.23)];
    const one = A.turnSelection(list, [0, 1], 'flip', W, PAPER);
    const mirrored = at(one[0].points[0], 0.4, 0.2) && at(one[0].points[1], 0.2, 0.3) && at(one[1].points[0], 0.38, 0.19) && one[1].eraser === true;
    const two = A.turnSelection(one, [0, 1], 'flip', W, PAPER);
    return { pass: mirrored && samePoints(two, list), detail: { mirrored } };
  });

  ok('A6 one step past the next it meets; what it does not meet does not count', () => {
    const me = line(0.1, 0.2, 0.5, 0.2), far = line(0.7, 0.9, 0.8, 0.9), cross = line(0.2, 0.1, 0.2, 0.3), cross2 = line(0.4, 0.1, 0.4, 0.3);
    const list = [me, far, cross, cross2];
    const up = A.stepOrder(list, [0], 'forward', W);
    const upOk = up.next[0] === far && up.next[1] === cross && up.next[2] === me && up.next[3] === cross2 && JSON.stringify(up.indices) === '[2]';
    const up2 = A.stepOrder(up.next, up.indices, 'forward', W);
    const up2Ok = up2.next[3] === me;
    const top = A.stepOrder(up2.next, up2.indices, 'forward', W) === null;
    const down = A.stepOrder(up2.next, up2.indices, 'back', W);
    const downOk = down.next[2] === me && down.next[3] === cross2;
    const clear = A.stepOrder([me, far], [0], 'forward', W) === null && A.stepOrder([far, me], [1], 'back', W) === null;
    const two = A.stepOrder([line(0.1, 0.2, 0.5, 0.2), line(0.1, 0.25, 0.5, 0.25), cross], [0, 1], 'forward', W);
    const twoOk = two.next[0] === cross && JSON.stringify(two.indices) === '[1,2]';
    return { pass: upOk && up2Ok && top && downOk && clear && twoOk, detail: { upOk, up2Ok, top, downOk, clear, twoOk } };
  });

  ok('A7 its own rub goes with it; where a rub would come off or bite, no step', () => {
    const me = line(0.1, 0.2, 0.5, 0.2), mine = rub(0.45, 0.19, 0.45, 0.21), cross = line(0.2, 0.1, 0.2, 0.3);
    const up = A.stepOrder([me, mine, cross], [0, 1], 'forward', W);
    const went = !!up && up.next[0] === cross && up.next[1] === me && up.next[2] === mine && JSON.stringify(up.indices) === '[1,2]';
    const both = rub(0.2, 0.19, 0.2, 0.21);   // made over mine before the other was drawn: passing would rub the other
    const no = A.stepOrder([me, both, cross], [0, 1], 'forward', W) === null;
    const over = rub(0.2, 0.19, 0.2, 0.21);   // made over both: the place stays rubbed whichever is on top
    const same = A.stepOrder([me, cross, over], [0, 2], 'forward', W);
    const holds = !!same && same.next[0] === cross && same.next[1] === me && same.next[2] === over;
    const theirs = rub(0.2, 0.28, 0.2, 0.3);   // a rub of the other's alone
    const fine = A.stepOrder([me, cross, theirs], [0], 'forward', W);
    const stays = !!fine && fine.next[0] === cross && fine.next[1] === me && fine.next[2] === theirs;
    return { pass: went && no && holds && stays, detail: { went, no, holds, stays } };
  });

  ok('A8 nine hundred drawings: a step changes only where what moved meets what it passed', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    let made = 0, bad = 0, first = null;
    for (let n = 0; n < 900; n++) {
      const list = Array.from({ length: 6 + Math.floor(rnd() * 4) }, (_, id) => {
        const x = 0.1 + rnd() * 0.3, y = 0.1 + rnd() * 0.3;
        const s = line(x, y, x + (rnd() - 0.5) * 0.3, y + (rnd() - 0.5) * 0.3, { id });
        if (rnd() < 0.25) s.eraser = true;
        return s;
      });
      const ink = all(list).filter((i) => !list[i].eraser);
      if (!ink.length) continue;
      const t = ink[Math.floor(rnd() * ink.length)];
      const taken = S.pickAt(list, list[t].points[0].x, list[t].points[0].y, W);
      if (!taken.length) continue;
      const way = rnd() < 0.5 ? 'forward' : 'back';
      const got = A.stepOrder(list, taken, way, W);
      if (!got) continue;
      made++;
      const was = picture(list), now = picture(got.next);
      const movedIds = new Set(taken.map((i) => list[i]).filter((s) => !s.eraser).map((s) => s.id));
      // every cell painted before is painted after, and none is newly painted; where the colour changed it went to what moved (forward) or from it (back)
      let wrong = was.size !== now.size;
      for (const [c, id] of was) {
        const to = now.get(c);
        if (to === undefined) wrong = true;
        else if (to !== id && !(way === 'forward' ? movedIds.has(to) && !movedIds.has(id) : movedIds.has(id) && !movedIds.has(to))) wrong = true;
      }
      if (wrong) { bad++; first ??= { n, way, taken }; }
    }
    return { pass: made > 80 && bad === 0, detail: { made, bad, first } };
  });

  ok('A9 Line Up: a figure in its frame is one piece; a rub goes with its piece; six edges', () => {
    const frame = shape('frame', 0.1, 0.1, 0.3, 0.3), figure = line(0.15, 0.15, 0.2, 0.25), other = shape('box', 0.5, 0.4, 0.6, 0.8), eaten = rub(0.29, 0.1, 0.31, 0.1);
    const list = [frame, figure, other, eaten];
    const pieces = A.piecesOf(list, [0, 1, 2, 3], W).map((p) => [...p].sort().join()).sort();
    const two = JSON.stringify(pieces) === JSON.stringify(['0,1,3', '2']);
    const by = (edge) => A.lineUp(list, [0, 1, 2, 3], edge, W);
    const boxes = (g) => [S.selectionBox(g, [0, 1]), S.selectionBox(g, [2])];
    const edges = [['left', (a, b) => near(a.x0, 0.1) && near(b.x0, 0.1)], ['right', (a, b) => near(a.x1, 0.6) && near(b.x1, 0.6)], ['center', (a, b) => near((a.x0 + a.x1) / 2, 0.35) && near((b.x0 + b.x1) / 2, 0.35)],
      ['top', (a, b) => near(a.y0, 0.1) && near(b.y0, 0.1)], ['bottom', (a, b) => near(a.y1, 0.8) && near(b.y1, 0.8)], ['middle', (a, b) => near((a.y0 + a.y1) / 2, 0.45) && near((b.y0 + b.y1) / 2, 0.45)]];
    const bad = edges.filter(([e, fits]) => { const g = by(e); return !(g && fits(...boxes(g))); }).map(([e]) => e);
    const top = by('top');
    const inside = near(top[1].points[0].y, 0.15) && near(top[2].shape.a.y, 0.1);
    const left = by('left');
    const rode = near(left[1].points[0].x, 0.15) && near(left[3].points[0].x, 0.29) && near(by('bottom')[3].points[0].y, 0.6);
    const one = A.lineUp(list, [0, 1], 'left', W) === null;
    const same = A.lineUp(top, [0, 1, 2, 3], 'top', W) === null;
    return { pass: two && !bad.length && inside && rode && one && same, detail: { pieces, bad, inside, rode, one, same } };
  });

  ok('A10 the icons are quiet by what can be done', () => {
    const a = line(0.1, 0.2, 0.5, 0.2), b = line(0.2, 0.1, 0.2, 0.3), c = line(0.7, 0.7, 0.8, 0.8);
    const q = (list, taken) => A.canArrange(list, taken, W, PAPER);
    const got = {
      lone: q([a], [0]), under: q([a, b], [0]), over: q([a, b], [1]), apart: q([a, c], [0, 1]), caption: q([letter('caption', 0.2, 0.2, 0.5, 0.3)], [0]),
      box: q([shape('box', 0.2, 0.2, 0.5, 0.3)], [0]), tall: q([line(0.1, 0.05, 0.1, 1.3)], [0]), none: q([a], []),
    };
    // PARKED (Dec 24, Group): ... apart: 'turn flip line' - two things taken can now be made one
    const want = { lone: 'turn flip', under: 'turn flip forward', over: 'turn flip back', apart: 'turn flip line group', caption: '', box: 'turn', tall: 'flip', none: '' };
    const wrong = Object.keys(want).filter((k) => got[k] !== want[k]);
    return { pass: !wrong.length, detail: wrong.length ? Object.fromEntries(wrong.map((k) => [k, got[k]])) : '' };
  });

  ok('A11 nothing new on a stroke', () => {
    const known = new Set(['points', 'eraser', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'press', 'shape', 'letter']);
    const list = [line(0.1, 0.2, 0.5, 0.2), shape('arrow', 0.2, 0.1, 0.2, 0.3), letter('speech', 0.6, 0.6, 0.8, 0.7), rub(0.3, 0.19, 0.3, 0.21)];
    const every = all(list);
    const made = [A.turnSelection(list, every, 'turn', W, PAPER), A.turnSelection(list, every, 'flip', W, PAPER), A.lineUp(list, every, 'left', W), A.stepOrder(list, [0, 3], 'forward', W)?.next].filter(Boolean);
    const extra = made.flat().flatMap((s) => Object.keys(s).filter((k) => !known.has(k)));
    return { pass: made.length >= 3 && !extra.length && made.every((m) => m.length === list.length), detail: { made: made.length, extra } };
  });
  return results;
}

const clean = run(load(SRC || 'export {};', stubs));
const checks = [...clean];
checks.push({ name: 'A12 no key, no save, nothing sent', pass: SRC.length > 0 && !/key(down|up|press)|localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|setPref/.test(SRC.replace(/\/\/.*$/gm, '')), detail: '' });

const MUTANTS = [
  ['M1 turned to the left', 'A1', 'x: c.x - (p.y - c.y), y: c.y + (p.x - c.x)', 'x: c.x + (p.y - c.y), y: c.y - (p.x - c.x)'],
  ['M2 a box left with its corners where they fell', 'A2', "shape.kind === 'box' || shape.kind === 'circle' || shape.kind === 'frame'", "shape.kind === 'never'"],
  ['M3 lettering turned over with the rest', 'A3', 'if (letter) return', 'if (letter && way === \'never\') return'],
  ['M4 made though it cannot stand', 'A4', 'return null;   // it cannot stand on the paper', 'return next;'],
  ['M5 a step that asks nothing of the rubs', 'A8', 'if (kept(order)) return', 'if (order) return'],
  ['M6 its own rub left behind', 'A7', '...moving, ...travel', '...moving'],
  ['M7 past anything, met or not', 'A6', 'ink(j) && !chosen.has(j) && taken.some((t) => (up ? t < j : t > j) && met(t, j))', 'ink(j) && !chosen.has(j) && taken.some((t) => (up ? t < j : t > j))'],
  ['M8 every stroke a piece of its own', 'A9', 'if (over(a, b)) join(a, b);', ''],
  ['M9 a rub that rides with no piece', 'A9', 'const rubs = indices.filter((i) => strokes[i]?.eraser);', 'const rubs: number[] = [];'],
  ['M10 every icon ready', 'A10', "return out.join(' ');", "return 'turn flip back forward line';"],
];
for (const [name, target, from, to] of MUTANTS) {
  if (SRC.split(from).length !== 2) { checks.push({ name: `${name}: its line is in the file once`, pass: false, detail: from }); continue; }
  const red = run(load(SRC.replace(from, () => to), stubs)).filter((c) => !c.pass).map((c) => c.name.split(' ')[0]);
  checks.push({ name: `${name} turns ${target} red`, pass: red.includes(target), detail: red.includes(target) ? '' : `red: ${red.join(' ') || 'none'}` });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && c.detail !== '""' ? `  [${c.detail}]` : ''}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-5-ARRANGE-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
