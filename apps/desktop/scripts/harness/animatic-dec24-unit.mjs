// PRESETS-B: A BOARD PLAYS, BROWSERLESS (Fable, Dec 24, 7:00 pm, animatic-brief-dec24.md, sections 2, 3, 4 and 9). store/animatic.ts, bundled with esbuild: the order of her Sheets, what her note says
// about time and the camera, what lies over a Sheet, and the clock. Nothing is drawn and nothing is saved.
//   ORDER   row by row from the top, each row from the left; a crooked row is one row; Right to Left turns each row round; a column of Sheets is one to a row
//   TIME    4s, 4 sec, 4 seconds and 0:04, alone on a line or at either end of the first line; she wins over the reckoning; words that only look like a time are left as words
//   RECKON  two seconds and her words at three a second, never more than twelve
//   CAMERA  Push In, Zoom In, Pull Out, Zoom Out, Pan and Tilt, Hold, Dissolve, Fade at the start of a line, whatever the capitals; any other word stands as written
//   NOTE    the note under the frame is hers without the time and the camera word
//   OVER    a picture and a text Card that lie mostly on a Sheet are drawn there; her typed note under it is the note; a picture's caption is never the note
//   EMPTY   a Sheet with nothing drawn, nothing over it and no note is passed over; a selected one begins at the next
//   CLOCK   the frames follow by their own times; the bar reads m:ss
//   MOVE    a tenth over the frame's time, eased at both ends
//   PANEL   (Panel by Panel; Fable, Dec 24, 7:36 pm) the rectangles and frames she drew on a comic page, rows from the top, each from the left (from the right with Right to Left); not what stands inside one,
//           not a mark too small to be a panel, never a screen frame; fewer than two and the page stands whole
//   SHOTS   the page whole for a second, then each panel for as long as its lettering takes to read, two seconds at least; a time she wrote is the page's whole time; switched off, whole pages
// VERIFY: ANIMATIC-DEC24-UNIT VERIFY. Run: node scripts/harness/animatic-dec24-unit.mjs   (from apps/desktop; browserless)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const J = (s) => JSON.stringify(s);
const checks = [];
const WANT = 11;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length; const clean = n === WANT && checks.length === WANT; console.log(clean ? `\nANIMATIC-DEC24-UNIT VERIFY: PASS (${n} checks)` : `\nANIMATIC-DEC24-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (${checks.length} of ${WANT} ran)`); process.exit(clean ? 0 : 1); };

let M;
try {
  const res = await build({ stdin: { contents: "export * from './store/animatic';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { ok('ORDER there is a module to ask', false, String(e?.message || e).split('\n')[0]); done(); }

const ink = (id, x, y, extra = {}) => ({ id, kind: 'ink', sheet: 'frame', x, y, w: 0.2, h: 0.1125, z: 1, strokes: [{ points: [] }], ...extra });
const note = (id, groupId, text, extra = {}) => ({ id, kind: 'text', x: 0, y: 5, w: 0.2, h: 0.09, z: 1, groupId, text, ...extra });
const ids = (frames) => frames.map((f) => f.sheet.id);

// two rows of three, made out of order; the middle one of the first row stands a little low
const grid = [ink('b', 0.3, 0.14), ink('f', 0.55, 0.4), ink('a', 0.05, 0.1), ink('d', 0.05, 0.4), ink('c', 0.55, 0.11), ink('e', 0.3, 0.41)];
const column = [ink('two', 0.05, 0.4), ink('one', 0.05, 0.1), ink('three', 0.05, 0.7)];
ok('ORDER rows from the top, each from the left; a crooked row is one row; Right to Left; a column',
  J(ids(M.framesOf(grid))) === J(['a', 'b', 'c', 'd', 'e', 'f']) && J(ids(M.framesOf(grid, true))) === J(['c', 'b', 'a', 'f', 'e', 'd']) && J(ids(M.framesOf(column))) === J(['one', 'two', 'three']),
  [ids(M.framesOf(grid)), ids(M.framesOf(grid, true)), ids(M.framesOf(column))]);

const sec = (t) => { const r = M.readNote(t); return [r.seconds, r.note]; };
const times = [
  ['4s', [4, '']], ['4 sec', [4, '']], ['4 seconds', [4, '']], ['0:04', [4, '']], ['1:05', [65, '']], ['2.5s', [2.5, '']],
  ['4s The kettle boils', [4, 'The kettle boils']], ['The kettle boils, 6 sec', [6, 'The kettle boils']], ['The kettle boils (0:07)', [7, 'The kettle boils']], ['4s: she turns', [4, 'she turns']],
  ['The kettle\n8 seconds\nShe turns', [8, 'The kettle\nShe turns']], ['30s on the clock face', [30, 'on the clock face']],
];
const wrong = times.filter(([from, want]) => J(sec(from)) !== J(want)).map(([from]) => [from, sec(from)]);
ok('TIME each way of writing it, alone on a line or at either end of the first', wrong.length === 0, wrong);

const words = ['4 sisters at the door', 'She takes the 0:04 train home', 'A diner in the 1950s', 'She looks in her 30s', 'An 80s arcade, night', '80s arcade, night', 'Meet me at 3:00 a.m.', 'The kettle\nTake 4s and wait', 'Scene 4', '0s'];
const taken = words.filter((w) => M.readNote(w).seconds !== null || M.readNote(w).note !== w).map((w) => [w, sec(w)]);
ok('TIME words that only look like a time stay words', taken.length === 0 && M.readNote('the 0:04 train').seconds === null, taken);

const reckon = [M.secondsFor('', null), M.secondsFor('one two three', null), M.secondsFor('one two three four five six', null), M.secondsFor('word '.repeat(90), null), M.secondsFor('word '.repeat(90), 20), M.secondsFor('', 1)];
ok('RECKON two seconds and three words a second, twelve at the most; her own time wins', J(reckon) === J([2, 3, 4, 12, 20, 1]), reckon);

const cam = (t) => { const r = M.readNote(t); return [r.move, r.comes, r.note]; };
const moves = [
  ['Push In on her face', ['push', null, 'on her face']], ['ZOOM IN', ['push', null, '']], ['pull out: the whole room', ['pull', null, 'the whole room']], ['Zoom Out', ['pull', null, '']],
  ['Pan Left', ['left', null, '']], ['pan right, slowly', ['right', null, 'slowly']], ['Tilt Up', ['up', null, '']], ['TILT DOWN to the floor', ['down', null, 'to the floor']], ['Hold.', ['hold', null, '']],
  ['Dissolve\nThe next morning', [null, 'dissolve', 'The next morning']], ['Fade in.', [null, 'fade', '']], ['Dissolve, push in, slowly', ['push', 'dissolve', 'slowly']], ['4s Push In on the cup', ['push', null, 'on the cup']],
  ['Hold the door open', [null, null, 'Hold the door open']], ['She pushes in', [null, null, 'She pushes in']], ['Crane up over the roofs', [null, null, 'Crane up over the roofs']],
  ['Push In\nPan Left', ['push', null, 'Pan Left']],
];
const off = moves.filter(([from, want]) => J(cam(from)) !== J(want)).map(([from]) => [from, cam(from)]);
ok('CAMERA the words at the start of a line, whatever the capitals; any other word stands as she wrote it', off.length === 0, off);

const scene = [
  ink('s1', 0.05, 0.1, { groupId: 'g1' }), note('n1', 'g1', 'Push In 3s\n**The kettle** boils'),
  { id: 'pic', kind: 'text', x: 0.07, y: 0.12, w: 0.05, h: 0.05, z: 3, file: 'file:abc', text: 'a kettle from the shop' },
  { id: 'say', kind: 'text', x: 0.14, y: 0.1, w: 0.08, h: 0.04, z: 2, text: 'DRIP' },
  { id: 'off', kind: 'text', x: 0.21, y: 0.1, w: 0.2, h: 0.04, z: 2, text: 'beside it, not on it' },
  { id: 'gone', kind: 'text', x: 0.08, y: 0.13, w: 0.02, h: 0.02, z: 4, text: 'trashed', deletedAt: '2026-01-01' },
  ink('s2', 0.3, 0.1),
];
const [one] = M.framesOf(scene);
ok('NOTE and OVER her typed note is the note, without time and camera word; what lies on the Sheet is drawn there, in its stacking order; a caption is never the note',
  one.note === 'The kettle boils' && one.seconds === 3 && one.move === 'push' && J(one.over.map((b) => b.id)) === J(['say', 'pic']),
  { note: one.note, seconds: one.seconds, move: one.move, over: one.over.map((b) => b.id) });

const blank = [ink('a', 0.05, 0.1, { strokes: [] }), ink('b', 0.3, 0.1), ink('c', 0.55, 0.1, { strokes: [], groupId: 'gc' }), note('nc', 'gc', '4s'), ink('d', 0.05, 0.4, { strokes: [{ points: [], eraser: true }] }), ink('e', 0.3, 0.4)];
const shown = M.framesOf(blank);
ok('EMPTY a Sheet with nothing to show is passed over; a selected one begins at the next; with none selected, the first',
  J(ids(shown)) === J(['b', 'c', 'e']) && M.startAt(shown, blank, 'c') === 1 && M.startAt(shown, blank, 'd') === 2 && M.startAt(shown, blank, 'a') === 0 && M.startAt(shown, blank, null) === 0 && M.startAt(shown, blank, 'nc') === 0,
  [ids(shown), M.startAt(shown, blank, 'c'), M.startAt(shown, blank, 'd')]);

const plan = M.planOf([{ seconds: 3 }, { seconds: 2 }, { seconds: 61 }]);
const at = (t) => { const f = M.frameAt(plan, t); return [f.i, Math.round(f.into * 100) / 100, Math.round(f.p * 100) / 100]; };
ok('CLOCK the frames follow by their own times, and the bar reads minutes and seconds',
  J(plan) === J({ starts: [0, 3, 5], total: 66 }) && J([at(0), at(2.9999), at(3), at(4), at(66), at(99)]) === J([[0, 0, 0], [0, 3, 1], [1, 0, 0], [1, 1, 0.5], [2, 61, 1], [2, 61, 1]]) && J([M.clock(0), M.clock(14.6), M.clock(62), M.clock(600)]) === J(['0:00', '0:14', '1:02', '10:00']),
  [plan, at(2.9999), at(4), at(99), M.clock(62)]);

const m = (move, p) => { const r = M.motionAt(move, p); return [+r.scale.toFixed(3), +r.dx.toFixed(3), +r.dy.toFixed(3)]; };
ok('MOVE a tenth over the frame’s time, eased at both ends; no word and Hold stand still',
  J([m('push', 0), m('push', 0.5), m('push', 1), m('pull', 1), m('left', 0), m('left', 1), m('right', 1), m('up', 1), m('down', 1), m('hold', 0.7), m(null, 0.7)])
    === J([[1, 0, 0], [1.05, 0, 0], [1.1, 0, 0], [0.9, 0, 0], [1, 0.05, 0], [1, -0.05, 0], [1, 0.05, 0], [1, 0, -0.05], [1, 0, 0.05], [1, 0, 0], [1, 0, 0]])
    && M.motionAt('push', 0.05).scale - 1 < 0.002,
  [m('push', 0.5), m('left', 0), m('down', 1)]);

// PANEL BY PANEL: a comic page with two tiers, the top tier in two; a window drawn inside one; a speck
const rect = (kind, x0, y0, x1, y1) => ({ points: [], shape: { kind, a: { x: x0, y: y0 }, b: { x: x1, y: y1 } } });
const letters = (x, y, text) => ({ points: [], letter: { kind: 'speech', a: { x, y }, b: { x: x + 0.2, y: y + 0.1 }, text, size: 16 } });
const page = (id, strokes, extra = {}) => ({ id, kind: 'ink', sheet: 'page', x: 0.05, y: 0.05, w: 0.3, h: 0.45, z: 1, strokes, ...extra });
const drawnPage = [rect('frame', 0.52, 0.05, 0.95, 0.6), rect('box', 0.05, 0.05, 0.48, 0.6), rect('frame', 0.05, 0.65, 0.95, 1.45), rect('box', 0.6, 0.2, 0.75, 0.35), rect('box', 0.1, 0.7, 0.15, 0.75), letters(0.55, 0.1, 'one two three four five six seven eight nine')];
const corners = (list) => list.map((r) => [+r.x.toFixed(2), +r.y.toFixed(2)]);
let got = [];
try { got = [corners(M.panelsOf({ shape: 'page', sheet: page('p', drawnPage) })), corners(M.panelsOf({ shape: 'page', sheet: page('p', drawnPage) }, true)),
  M.panelsOf({ shape: 'frame', sheet: { ...page('p', drawnPage), sheet: 'frame' } }).length, M.panelsOf({ shape: 'page', sheet: page('p', [rect('frame', 0.05, 0.05, 0.95, 1.4)]) }).length,
  M.panelsOf({ shape: 'page', sheet: page('p', [rect('frame', 0.05, 0.05, 0.48, 0.6), { ...rect('frame', 0.52, 0.05, 0.95, 0.6), eraser: true }]) }).length]; } catch (e) { got = [String(e.message)]; }
ok('PANEL her rectangles and frames, rows from the top, each from the left or the right; nothing inside one, no speck, no screen frame, never fewer than two',
  J(got) === J([[[0.05, 0.05], [0.52, 0.05], [0.05, 0.65]], [[0.52, 0.05], [0.05, 0.05], [0.05, 0.65]], 0, 0, 0]), got);

let shots = [];
const view = (list) => list.map((s) => [s.f, s.view ? +s.view.x.toFixed(2) : null, +s.seconds.toFixed(2)]);
try {
  const comic = (note) => M.framesOf([page('p', drawnPage, { groupId: 'g' }), ...(note ? [{ id: 'n', kind: 'text', x: 0.05, y: 0.6, w: 0.3, h: 0.09, z: 1, groupId: 'g', text: note }] : []), ink('after', 0.5, 0.05)]);
  shots = [view(M.shotsOf(comic(), { panels: true })), view(M.shotsOf(comic('15s'), { panels: true })), view(M.shotsOf(comic(), { panels: false }))];
} catch (e) { shots = [String(e.message)]; }
ok('SHOTS the page whole a second, then each panel for its lettering, two seconds at least; a written time is the page’s whole time; switched off, whole pages',
  J(shots) === J([[[0, null, 1], [0, 0.05, 2], [0, 0.52, 3], [0, 0.05, 2], [1, null, 2]], [[0, null, 1], [0, 0.05, 4], [0, 0.52, 6], [0, 0.05, 4], [1, null, 2]], [[0, null, 2], [1, null, 2]]]), shots);
done();
