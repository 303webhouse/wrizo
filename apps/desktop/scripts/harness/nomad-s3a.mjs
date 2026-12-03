// nomad-s3a.mjs - BROWSERLESS checks for NOMAD S3a, the pure parts of the progress (Fable's build brief S3; sky spec §0, §0a, §0e): the figures, the stars, the walk. No browser, no box turn.
//   F1-F5  the twelve hand-made figures (nine stars each, joined into one shape) and the dictionary that picks one from HER words: Section name, then Plan rows, then the Page title, then her most-used
//          words; first match wins; none: an abstract figure seeded from the Page. No AI, no network.
//   S1-S4  the figure's stars light one at a time in a scattered order over her goal (one per 50 words with no goal); the dim stars arrive as she writes, capped a side, oldest first; nothing is saved.
//   W1-W6  the walk by day, §0e: seeded from the Page and the goal's number; zags and a straight stretch now and then; lopsided legs; every leg moves toward the horizon; ends there at her goal.
//   MUT    mutants each turn their own line red.
// Run: node apps/desktop/scripts/harness/nomad-s3a.mjs  ->  "NOMAD-S3A VERIFY: PASS (n checks)" or "NOMAD-S3A VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return null; } };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
const load = async (src) => { const out = await transform(src, { loader: 'ts', format: 'esm' }); return import('data:text/javascript;base64,' + Buffer.from(out.code + '\n//' + Math.random()).toString('base64')); };
const NAMES = ['tree', 'tower', 'flame', 'book', 'wave', 'boat', 'key', 'bird', 'mountain', 'door', 'eye', 'crown'];
const connected = (n, edges) => { const seen = new Set([0]); let grew = true; while (grew) { grew = false; for (const [a, b] of edges) { if (seen.has(a) !== seen.has(b)) { seen.add(a); seen.add(b); grew = true; } } } return seen.size === n; };
const shapeBad = (f) => { const bad = []; if (f.stars.length !== 9) bad.push(`${f.name}: ${f.stars.length} stars`); for (const [x, y] of f.stars) if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) bad.push(`${f.name}: outside`); for (let i = 0; i < f.stars.length; i++) for (let j = i + 1; j < f.stars.length; j++) if (Math.hypot(f.stars[i][0] - f.stars[j][0], f.stars[i][1] - f.stars[j][1]) < 0.09) bad.push(`${f.name}: stars ${i},${j} too close`); if (!connected(f.stars.length, f.edges) || f.edges.some(([a, b]) => !(a >= 0 && b >= 0 && a < f.stars.length && b < f.stars.length && a !== b))) bad.push(`${f.name}: not one joined shape`); return bad; };

// ================= F: THE FIGURES =================
const figSrc = read('nomad/figures.ts');
ok('F0 premise: nomad/figures.ts exists', figSrc !== null);
const pick = (m, over) => m.pickFigure({ sectionName: '', planRows: [], title: '', text: '', seed: 'p1', ...over });
if (figSrc !== null) {
  const m = await load(figSrc);
  ok('F1 the twelve figures, nine stars each, each one joined shape inside its box', NAMES.every((n) => m.FIGURES.some((f) => f.name === n)) && m.FIGURES.length === 12 && m.FIGURES.flatMap(shapeBad).length === 0, m.FIGURES.flatMap(shapeBad).slice(0, 3).join(' | '));
  const ex = [['The orchard', 'tree'], ['The city', 'tower'], ['The ledger', 'book'], ['The kiln door', 'flame']].filter(([s, n]) => pick(m, { sectionName: s }).name !== n);
  ok('F2 the spec\'s own example: The orchard a tree, The city a tower, The ledger a book, The kiln door a flame', ex.length === 0, ex.map(([s]) => `${s} -> ${pick(m, { sectionName: s }).name}`).join(' | '));
  const order = pick(m, { sectionName: 'Chapter two', planRows: ['she finds the key'], title: 'The sea', text: 'bird bird bird' }).name === 'key'
    && pick(m, { sectionName: '', planRows: [], title: 'The sea', text: 'bird bird bird' }).name === 'wave'
    && pick(m, { title: 'Draft', text: 'the the the the and and a bird a bird flew past the mountain and the bird sang' }).name === 'bird';
  ok('F3 it looks at the Section name, then the Plan rows, then the title, then her most-used words, common words skipped; the first match wins', order);
  const a = pick(m, { text: 'zzz qqq', seed: 'p1' }), b = pick(m, { text: 'zzz qqq', seed: 'p1' }), c = pick(m, { text: 'zzz qqq', seed: 'p2' });
  ok('F4 no match: an abstract figure seeded from the Page - the same for one Page, its own for another, a joined shape of nine', a.name === 'abstract' && JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a.stars) !== JSON.stringify(c.stars) && shapeBad(a).length === 0, shapeBad(a).join(' | '));
  ok('F5 no AI and no network: the file asks nothing of anyone', !/fetch\(|XMLHttpRequest|api\.|import\(/.test(figSrc));
  const mm = await load(figSrc.replace(/kiln/g, 'kilnx'));
  ok('MUT1 a dictionary without "kiln" turns F2 red', pick(mm, { sectionName: 'The kiln door' }).name !== 'flame');
} else for (const n of ['F1', 'F2', 'F3', 'F4', 'F5', 'MUT1']) ok(`${n} (needs nomad/figures.ts)`, false);

// ================= S: THE STARS =================
const starSrc = read('nomad/stars.ts');
ok('S0 premise: nomad/stars.ts exists', starSrc !== null);
if (starSrc !== null) {
  const s = await load(starSrc);
  const o = s.lightOrder('p1|0', 9);
  ok('S1 the figure\'s stars light in a scattered order: a seeded permutation, the same every time, not simply 0,1,2...', [...o].sort((x, y) => x - y).join() === '0,1,2,3,4,5,6,7,8' && o.join() === s.lightOrder('p1|0', 9).join() && o.join() !== '0,1,2,3,4,5,6,7,8' && o.join() !== s.lightOrder('p2|0', 9).join());
  ok('S2 spread over her goal, all nine at the goal; with no goal one every 50 words and complete at nine', s.litCount({ frac: 0, words: 0 }) === 0 && s.litCount({ frac: 0.5, words: 10 }) === 4 && s.litCount({ frac: 0.99, words: 10 }) === 8 && s.litCount({ frac: 1, words: 10 }) === 9 && s.litCount({ frac: null, words: 49 }) === 0 && s.litCount({ frac: null, words: 160 }) === 3 && s.litCount({ frac: null, words: 5000 }) === 9);
  const w0 = s.dimSpan(0, 40), w1 = s.dimSpan(400, 40), w2 = s.dimSpan(100000, 12);
  ok('S3 dim stars arrive as she writes, capped a side, the oldest first to fade: a new Page has one a side, the span never exceeds the cap and never goes back', w0.from === 0 && w0.to === 1 && w1.to > 1 && w1.to - w1.from <= 40 && w2.to - w2.from === 12 && w2.from > 0 && s.dimSpan(401, 40).to >= w1.to);
  ok('S4 nothing is saved and nothing is drawn here', !/localStorage|setPref|save[A-Z]\w*\(|document\.|window\./.test(starSrc.replace(/\/\/.*$/gm, '')));
  const mm = await load(starSrc.replace('Math.floor(frac * 9)', 'Math.ceil(frac * 9)'));
  ok('MUT2 a figure that lights early turns S2 red', mm.litCount({ frac: 0.99, words: 10 }) !== 8);
} else for (const n of ['S1', 'S2', 'S3', 'S4', 'MUT2']) ok(`${n} (needs nomad/stars.ts)`, false);

// ================= W: THE WALK =================
const walkSrc = read('nomad/walk.ts');
ok('W0 premise: nomad/walk.ts exists', walkSrc !== null);
if (walkSrc !== null) {
  const w = await load(walkSrc);
  const one = w.walkFor('page-1', 0);
  ok('W1 seeded from the Page and the goal\'s number: the same on every device and reload, a new one each goal', JSON.stringify(one) === JSON.stringify(w.walkFor('page-1', 0)) && JSON.stringify(one) !== JSON.stringify(w.walkFor('page-1', 1)) && JSON.stringify(one) !== JSON.stringify(w.walkFor('page-2', 0)));
  let straight = 0, zag = 0, swaps = 0, pairs = 0, backward = 0, wild = 0, off = 0; const lens = []; let short = 0;
  for (let i = 0; i < 400; i++) {
    const k = w.walkFor('seed' + i, 0); let side = 0, z = 0;
    for (const leg of k.legs) {
      if (!(leg.to[1] > leg.from[1] - 1e-9) || leg.from[1] < z - 1e-6) backward++;
      z = leg.to[1];
      if (Math.abs(leg.heading) > 85.001) wild++;
      if (Math.abs(leg.to[0]) > 1.0001 || Math.abs(leg.from[0]) > 1.0001) off++;
      if (!leg.cut) { if (Math.abs(leg.heading) <= 15.001) straight++; else { zag++; if (Math.abs(leg.heading) < 39.999) wild++; const sd = Math.sign(leg.heading); if (side) { pairs++; if (sd !== side) swaps++; } side = sd; } lens.push(leg.length); }
    }
    if (k.legs[k.legs.length - 1].to[1] < 0.999) short++;
  }
  ok('W2 every leg moves toward the horizon, none past 85 degrees', backward === 0 && wild === 0, `backward ${backward} wild ${wild}`);
  const sr = straight / (straight + zag), wr = swaps / pairs;
  ok('W3 a straight stretch (within 15 degrees) now and then, zags of 40 to 85 that usually swap sides', sr > 0.12 && sr < 0.4 && wr > 0.65 && wr < 0.93, `straight ${sr.toFixed(2)} swaps ${wr.toFixed(2)}`);
  const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
  ok('W4 lopsided lengths: some very short jinks, some long crossings', lens.filter((l) => l < 0.4 * mean).length / lens.length > 0.05 && lens.filter((l) => l > 1.7 * mean).length / lens.length > 0.05);
  const marks = w.walkMarks(one);
  const shown = (f) => w.marksShown(marks.length, f);
  ok('W5 it always gets there: the walk ends at the horizon, and one mark arrives for every few words until the last at her goal', short === 0 && marks.length >= 20 && marks[marks.length - 1].z >= 0.95 && shown(0) === 0 && shown(0.5) === Math.floor(marks.length * 0.5) && shown(1) === marks.length, `short ${short} marks ${marks.length}`);
  ok('W6 it stays on the screen, and the marks alternate a little left and right of the line', off === 0 && marks.every((x) => Math.abs(x.u) <= 1.05) && marks.slice(1).every((x, i) => x.side !== marks[i].side), `off ${off}`);
  const mm = await load(walkSrc.replace('const MAX_HEADING = 85', 'const MAX_HEADING = 120').replace('40 + r() * 45', '40 + r() * 80'));
  ok('MUT3 a walk allowed to turn back turns W2 red', mm.walkFor('seed1', 0).legs.concat(...[2, 3, 4, 5].map((i) => mm.walkFor('seed' + i, 0).legs)).some((l) => Math.abs(l.heading) > 85.001));
  // W7: A WALK ALWAYS ENDS. Found Dec 3 (while building S3c): just under the horizon every leg left was too short to keep, so some pages looped for ever. In the day room that is a frozen app,
  // frozen again at every reopening, and W1-W6 never met such a seed. Run under a clock, so the check itself cannot hang.
  const endless = async (src, ms) => {
    const out = await transform(src, { loader: 'ts', format: 'cjs' });
    const box = { module: { exports: {} } };
    vm.createContext(box);
    vm.runInContext(out.code, box);
    try { vm.runInContext("for (let i = 1; i <= 3000; i++) for (let g = 0; g < 2; g++) { const k = module.exports.walkFor('nc-' + i, g); if (k.legs[k.legs.length - 1].to[1] < 0.999) throw new Error('short ' + i + ' goal ' + g); }", box, { timeout: ms }); return ''; }
    catch (e) { return String(e.message).slice(0, 80); }
  };
  const stuck = await endless(walkSrc, 30000);
  ok('W7 a walk always ends, at the horizon: 3000 pages, two goals each, none loops', stuck === '', stuck);
  const looping = walkSrc.replace(' && z + dz * length < 1 - 1e-9) continue;', ') continue;').replace(' && tries < 2000', '');
  ok('MUT4 a walk that throws away its last short step turns W7 red', looping !== walkSrc && (await endless(looping, 4000)) !== '');
} else for (const n of ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'MUT3', 'MUT4']) ok(`${n} (needs nomad/walk.ts)`, false);

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S3A VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S3A VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
