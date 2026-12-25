// EXPORT: A SCRIPT WITH ITS STORYBOARD, in the PDF (Fable, next wave three, part 6, 1). The frames are made by Board This Scene itself (store/sceneBoard.ts) on a fixture store, and the PDF by the
// screenplay's own writer. No browser; the pictures here are stand-ins (the drawing is the live check's).
//   T1  each scene's frames, each with the line it was made from, in the Board's order; one Board for the whole script; a Sheet she drew by hand on it belongs to no scene
//   T2  every frame of a scene that goes is in the file, at most three to a row, inside the margins
//   T3  a scene's frames stand after its last line and before the next scene's heading
//   T4  each frame's line stands under its own picture, inside its width
//   T5  with the tick off the file is byte for byte what it was
//   T6  many frames run on: a row is never split, and nothing goes below the bottom margin
//   T7  the whole script: each Section's scenes take their own frames; this Page takes only its own
// Run: node scripts/harness/export-win-script-board-unit-dec24.mjs (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');
const checks = [];
const NAMES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
  const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nEXPORT-WIN-SCRIPT-BOARD-UNIT-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-SCRIPT-BOARD-UNIT-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

// ---- the fixture: a screenplay of two Sections in one Project
const el = (id, t, text) => ({ id, t, text });
const scene = (heading, ...body) => ({ id: heading.id, heading, body });
const section = (id, n, ...scenes) => ({ id, pageType: 'script', projectId: 'p1', text: '', orderIndex: n, createdAt: `2026-01-0${n}`, updatedAt: `2026-01-0${n}`, script: { scenes } });
const long = Array.from({ length: 14 }, (_, i) => el(`w${i}`, 'action', `Wave ${i + 1} breaks.`));
const store = {
  n: 0,
  projects: [{ id: 'p1', title: 'Salt Road' }],
  entries: [
    section('s1', 1,
      scene(el('h1', 'scene', 'INT. HARBOR - DAY'), el('a1', 'action', 'The boat leaves.'), el('a2', 'action', 'Gulls lift.'), el('c1', 'character', 'MARA'), el('d1', 'dialogue', 'Not yet.')),
      scene(el('h2', 'scene', 'EXT. QUAY - NIGHT'), el('a3', 'action', 'Nobody waits.')),
      scene(el('h3', 'scene', 'INT. ROOM'), el('a4', 'action', 'She sleeps.'))),
    section('s2', 2, scene(el('h4', 'scene', 'EXT. HILL - DAWN'), el('a5', 'action', 'Light comes up.'))),
    { id: 's3', pageType: 'script', projectId: 'p2', text: '', createdAt: '2026-01-03', updatedAt: '2026-01-03', script: { scenes: [scene(el('h5', 'scene', 'EXT. SEA - DAY'), ...long)] } },
  ],
};
store.projects.push({ id: 'p2', title: 'Waves' });
globalThis.__scriptBoardStore = store;
const STUB = `
const S = globalThis.__scriptBoardStore;
const one = (id) => S.entries.find((e) => e.id === id && !e.deletedAt);
const make = (more) => { const e = { id: 'b' + (++S.n), createdAt: '2026-02-01', updatedAt: '2026-02-01', pageLinks: [], ...more }; S.entries.push(e); return e; };
module.exports = {
  getJournalEntry: one,
  getJournalEntries: () => S.entries,
  getDeletedEntries: () => [],
  getProject: (id) => S.projects.find((p) => p.id === id),
  getBinderPages: (pid) => S.entries.filter((e) => e.projectId === pid && !e.deletedAt),
  isAutoSet: () => false,
  getSystemKind: () => undefined,
  storedRowToken: () => ({ row: null, at: null }),
  generateId: () => 'id' + (++S.n),
  createBoardPage: (projectId, text) => make({ pageType: 'board', projectId, text, boxes: [] }),
  createJournalPage: (more) => make(more),
  saveBoardBoxes: (id, boxes) => { one(id).boxes = boxes; },
  addPageLink: (id, link) => { const e = one(id); e.pageLinks = [...(e.pageLinks ?? []), { ...link }]; },
  softDeleteEntry: () => {},
};`;

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const bundle = async (contents) => {
  const res = await build({
    stdin: { contents, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /(^|\/)persistence(\/entries)?$/ }, () => ({ path: 'store', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: STUB, loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /boardSheetsFiles$/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = {};', loader: 'js' })); } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  return m.exports;
};
globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });

let W, B, F;
try {
  W = await bundle("export { scriptPdf } from './store/scriptPdf';");
  B = await bundle("export { boardScene } from './store/sceneBoard';");
} catch (e) { for (const n of NAMES) ok(n, false, String(e?.message ?? e)); done(); }

// T5 first: the tick off, before any Board is made
const off = await Promise.all(['page', 'script'].map((scope) => W.scriptPdf('s1', scope)));
const sum = crypto.createHash('sha256').update(off[0].bytes).update(off[1].bytes).digest('hex');

// Board This Scene, as she presses it
B.boardScene('s1', 'h1', new Set(['a1', 'a2']), 'Storyboard');
B.boardScene('s1', 'h2', new Set(['a3']), 'Storyboard');
B.boardScene('s2', 'h4', new Set(['a5']), 'Storyboard');
B.boardScene('s3', 'h5', new Set(long.map((l) => l.id)), 'Storyboard');
const board = store.entries.find((e) => e.pageType === 'board' && e.projectId === 'p1');
board.boxes = [...board.boxes, { id: 'drawn', kind: 'ink', sheet: 'frame', x: 0.4, y: 3, w: 0.3, h: 0.17, z: 99, strokes: [] }];
const after = await Promise.all(['page', 'script'].map((scope) => W.scriptPdf('s1', scope, new Map())));
ok('T5', sum === '374230f4df61a870fbf6d23831b72bc4a0962665f01c01fc1ab23dd14266356b' && crypto.createHash('sha256').update(after[0].bytes).update(after[1].bytes).digest('hex') === sum, { sum });

try { F = await bundle("export { framesByScene } from './reorg/scriptStoryboard';"); }
catch (e) { for (const n of NAMES.filter((x) => x !== 'T5')) ok(n, false, String(e?.message ?? e)); done(); }

const by = F.framesByScene('s1');
const said = (map) => [...map].map(([k, list]) => `${k}: ${list.map((f) => f.line).join(' | ')}`).sort();
const want = ['s1/h1: The boat leaves. | Gulls lift.', 's1/h2: Nobody waits.', 's2/h4: Light comes up.'];
ok('T1', JSON.stringify(said(by)) === JSON.stringify(want) && JSON.stringify(said(F.framesByScene('s2'))) === JSON.stringify(want) && ![...by.values()].flat().some((f) => f.sheet.box.id === 'drawn'), said(by));

// the frames as the writer takes them: a stand-in picture, 16 by 9, told apart by its bytes
const asPdf = (map) => new Map([...map].map(([k, list], i) => [k, list.map((f, j) => ({ jpeg: Uint8Array.of(0xff, 0xd8, i, j, 0xff, 0xd9), pw: 1200, ph: 675, line: f.line }))]));
const inOrder = (r) => r.pages.flatMap((runs, p) => [
  ...runs.map((x) => ({ p, top: x.y, x: x.x, text: x.text, size: x.size })),
  ...r.images[p].map((im) => ({ p, top: im.y + im.h, x: im.x, image: im })),
]).sort((a, b) => a.p - b.p || b.top - a.top || a.x - b.x);
const inside = (im) => im.x >= 108 - 0.01 && im.x + im.w <= 540 + 0.01 && im.y >= 72 - 0.01 && im.y + im.h <= 720 + 0.01;

const page = await W.scriptPdf('s1', 'page', asPdf(by));
const pics = page.images.flat();
const rows = new Map();
page.images.forEach((list, p) => list.forEach((im) => { const k = `${p}:${(im.y + im.h).toFixed(1)}`; rows.set(k, (rows.get(k) ?? 0) + 1); }));
ok('T2', pics.length === 3 && pics.every(inside) && [...rows.values()].every((n) => n <= 3) && [...rows.values()].sort().join() === '1,2'
  && Buffer.from(page.bytes).toString('latin1').split('/Filter /DCTDecode').length - 1 === 3, { pics: pics.map((i) => [i.x, i.y, i.w, i.h]) });

const flow = inOrder(page);
const at = (test) => flow.findIndex(test);
const word = (text) => at((i) => i.text === text);
const image = (i, j) => at((x) => x.image && x.image.jpeg[2] === i && x.image.jpeg[3] === j);
ok('T3', word('Not yet.') >= 0 && word('Not yet.') < image(0, 0) && image(0, 1) < word('EXT. QUAY - NIGHT') && word('Nobody waits.') < image(1, 0) && image(1, 0) < word('INT. ROOM') && word('INT. ROOM') >= 0,
  { flow: flow.map((i) => i.text ?? `[${i.image.jpeg[2]}.${i.image.jpeg[3]}]`) });

const captions = page.pages.flatMap((runs, p) => runs.filter((r) => r.size === 9).map((r) => ({ ...r, p })));
const under = page.images.flatMap((list, p) => list.map((im) => captions.filter((c) => c.p === p && Math.abs(c.x - im.x) < 0.01 && c.y < im.y && c.y > im.y - 40)
  .sort((a, b) => b.y - a.y).map((c) => c.text).join(' ')));
ok('T4', JSON.stringify([...under].sort()) === JSON.stringify(['Gulls lift.', 'Nobody waits.', 'The boat leaves.']) && captions.every((c) => c.text.length * 0.6 * 9 <= 138.1), { under });

const waves = await W.scriptPdf('s3', 'page', asPdf(F.framesByScene('s3')));
const tops = waves.images.map((list) => { const t = new Map(); for (const im of list) { const k = (im.y + im.h).toFixed(1); t.set(k, (t.get(k) ?? 0) + 1); } return [...t.values()]; });
ok('T6', waves.images.flat().length === 14 && waves.images.flat().every(inside) && tops.flat().join() === '3,3,3,3,2' && waves.pages.length === 2
  && waves.pages.flat().every((r) => r.y >= 72), { tops, pages: waves.pages.length, low: Math.min(...waves.pages.flat().map((r) => r.y)) });

const whole = await W.scriptPdf('s1', 'script', asPdf(by));
const all = inOrder(whole);
const hill = all.findIndex((i) => i.text === 'EXT. HILL - DAWN'), last = all.findIndex((x) => x.image && x.image.jpeg[2] === 2);
ok('T7', whole.images.flat().length === 4 && page.images.flat().length === 3 && hill >= 0 && last > hill && all.slice(0, hill).filter((i) => i.image).length === 3, { hill, last });

done();
