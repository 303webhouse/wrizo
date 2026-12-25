// FIGURES-COUNT-DEC24 - BROWSERLESS. One word count everywhere (Fable, Dec 24, 7:22 am): her words in cells and captions count, the marks that draw a figure never. The page's foot, the Export and the Continuity Check ask the one
// counter (store/wordCount.ts); the server, which counts for users.words_written, says the same.
//   K1  a table: its caption, its cells and the note printed under it; never its fences, pipes or rule row
//   K2  a picture: its caption; never the file's name, its size, its Description or its width
//   K3  a chart: its caption, column names, labels and numbers; never the kind word, the colour or a half row
//   K4  what is not one of the app's figures is words, as before (a pasted pipe table, a block with no close, a picture with a web address)
//   K5  a long page counts the same, and one key on it is still one line looked at
//   K6  over thousands of edited texts with figures' lines in them, the server and the desktop never differ
//   K7  Export adds her figures' words to the words it lifted them from; the Continuity Check asks the same counter
//   K8  an opener left above a whole block is words, and the lines between are not lost (K6 found it)
//   K9  the Goal's own count (Machina's Run, Nomad's meter) leaves the marks out too
// Run: node scripts/harness/figures-count-dec24.mjs   (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SERVER = join(DESKTOP, '..', 'server');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (entry, dir) => {
  const r = await build({ stdin: { contents: entry, resolveDir: dir, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
let failed = 0, total = 0;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined || pass ? '' : '  ' + detail}`); };

try {
  const desk = await load("export * from './store/wordCount'; export { countGoalWords } from './store/writingGoal';", join(DESKTOP, 'src'));
  const serv = await load("export { wordCount } from './wordCount';", join(SERVER, 'src'));
  const both = (text) => [desk.wordCount(text), serv.wordCount(text)];
  const says = (text, n) => { const [d, s] = both(text); return d === n && s === n; };

  const TABLE = '```figure:table Cargo landed\n{note=Counted%20by%20hand}\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n| Leith | 140 |\n```';
  const PICTURE = '![A harbour at dusk](file:ab12cd34ef56){w=1200 h=800 alt=Boats%20and%20a%20wall fit=half}';
  const CHART = '```figure:chart bars Boats counted\n{cols=Month,Boats%20seen colour=blue half=July%20}\nMay | 12\nJune | 40\n```';
  // the words she wrote in each, by hand: caption + cells (+ the note)
  const HERS = { table: 2 + 6 + 3, picture: 4, chart: 2 + 3 + 4 };

  const t = 'Before the table.\n\n' + TABLE + '\n\nAfter it.';
  ok('K1 a table counts its caption, cells and note, and none of its marks', says(t, 3 + HERS.table + 2), JSON.stringify({ got: both(t), want: 3 + HERS.table + 2 }));
  const p = PICTURE + '\nOne line.';
  ok('K2 a picture counts its caption only', says(p, HERS.picture + 2), JSON.stringify({ got: both(p), want: HERS.picture + 2 }));
  const c = CHART;
  ok('K3 a chart counts its caption, column names, labels and numbers', says(c, HERS.chart), JSON.stringify({ got: both(c), want: HERS.chart }));

  const asProse = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  const not = ['| a | b |\n| --- | --- |\n| 1 | 2 |', '```figure:table Cut off\n| a | b |\n| --- | --- |', '![one two](https://example.invalid/x.png)', '```\nplain fence\n```', '```figure:chart bars No rows\n```'];
  const off = not.filter((x) => !says(x, asProse(x)));
  ok('K4 what is not one of her figures is words, as before', off.length === 0, JSON.stringify(off.map((x) => [x, both(x), asProse(x)])));

  const para = Array.from({ length: 1000 }, (_, i) => ['the', 'river', 'ran', 'under'][i % 4]).join(' ');   // 1,000 words, over the counter's long-page line (4,000 characters)
  const long = [para, TABLE, 'Between them.', PICTURE, CHART, 'She'].join('\n\n');
  const want = 1000 + HERS.table + 2 + HERS.picture + HERS.chart + 1;
  const first = desk.wordCount(long);
  const before = desk.countedLines();
  const next = desk.wordCount(long + ' writes');
  const looked = desk.countedLines() - before;
  ok('K5 a long page counts her figures the same, and one key is one line looked at', first === want && serv.wordCount(long) === want && next === want + 1 && looked === 1, JSON.stringify({ first, next, want, looked, server: serv.wordCount(long) }));

  let seed = 11; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
  const PIECES = [...TABLE.split('\n'), ...CHART.split('\n'), PICTURE, '```', '```figure:table', '```figure:chart pie', '| x\\|y | z |', '| --- | --- |', 'A | 3', '{note=two%20words}', 'the river ran', 'under [a]{.size-14} window[^1]', '', '- one', '![](file:abcdef123456){w=1 h=1}', '[^1]: a note', '![x](file:abcdef123456){w=0 h=1}'];
  let wrong = null, tried = 0;
  for (let run = 0; run < 90 && !wrong; run += 1) {
    let lines = Array.from({ length: 2 + rnd(30) }, () => PIECES[rnd(PIECES.length)]);
    if (run % 2 === 0) lines = [para, TABLE, ...lines];
    for (let e = 0; e < 40; e += 1) {
      const at = rnd(lines.length + 1), how = rnd(5);
      if (how === 0) lines.splice(at, 0, ...[CHART, TABLE, PICTURE, PIECES[rnd(PIECES.length)]][rnd(4)].split('\n'));
      else if (how === 1 && lines.length > 1) lines.splice(at, 1);
      else if (how === 2 && lines[at] !== undefined) lines[at] += [' more', 'x', ' |', '`'][rnd(4)];
      else if (how === 3 && lines[at] !== undefined) lines[at] = lines[at].slice(0, -1);
      else lines.push(PIECES[rnd(PIECES.length)]);
      const text = lines.join('\n'); tried += 1;
      const [d, s] = both(text);
      if (d !== s) { wrong = { d, s, tail: text.slice(-300) }; break; }
    }
  }
  ok(`K6 the server and the desktop agree over ${tried} edited texts with figures in them`, !wrong && tried > 3000, JSON.stringify(wrong));

  const read = (f) => readFileSync(join(DESKTOP, 'src', f), 'utf8');
  const lifted = desk.wordsInFigures ? desk.wordsInFigures(t) : null;
  ok('K7 Export adds her figures\' words to the words it lifted them from, and the Continuity Check asks the same counter', lifted === HERS.table && /wordCount\(files\.bare\)[^;\n]*wordsInFigures\(e\.text/.test(read('reorg/publishing.ts')) && /import \{ wordCount \} from '\.\.\/store\/wordCount'/.test(read('reorg/ContinuityCheck.tsx')), JSON.stringify({ lifted }));

  const stray = [para, '```figure:chart pie', 'one two three', CHART].join('\n');
  ok('K8 an opener left above a whole block is words, and the lines between are not lost', says(stray, 1000 + 2 + 3 + HERS.chart), JSON.stringify({ got: both(stray), want: 1000 + 2 + 3 + HERS.chart }));
  const goal = desk.countGoalWords(t);
  ok('K9 the Goal\'s own count leaves the marks out too', goal === 3 + HERS.table + 2, JSON.stringify({ goal, want: 3 + HERS.table + 2 }));
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); failed += 1; total += 1; }

console.log(`\nFIGURES-COUNT-DEC24 VERIFY: ${failed ? 'FAIL' : 'PASS'} - ${total - failed}/${total}`);
process.exit(failed ? 1 : 0);
