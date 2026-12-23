// FIX-WORD-COUNT-LINES-UNIT-DEC23 - BROWSERLESS. The one word counter recounts only the lines that changed (Fable, Dec 23: "Counting only the paragraph she is in is the first thing I'd try. Not a word may be counted differently").
//   W1  its answer is the whole-page count's, over thousands of edited texts: font and size spans, footnote markers and note lines, list markers, quotes, tabs, blank lines, escaped marks
//   W2  after one line changes on a long page, one line is looked at again (red before: the whole page)
//   MUT a counter that keeps the note lines, or that forgets a changed line, is caught
// Run: node scripts/harness/fix-word-count-lines-unit-dec23.mjs   (from apps/desktop; needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${detail}]` : ''}`); if (!cond) fails += 1; };

const out = path.join(here, `.wcl-${process.pid}.mjs`);
esbuild.buildSync({ stdin: { contents: "export { wordCount, countedLines } from './store/wordCount'; export { withoutFontMarks, withoutListMarkers } from './store/markRuns'; export { wordsOnly } from './reorg/footnotes';", resolveDir: SRC, loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' });
let M;
try { M = await import(pathToFileURL(out).href); } finally { fs.rmSync(out, { force: true }); }
const { wordCount, countedLines, withoutFontMarks, withoutListMarkers, wordsOnly } = M;
// the counter as it was, whole page every time: the law the new one is held to
const whole = (text) => { const t = withoutListMarkers(wordsOnly(withoutFontMarks(text))).trim(); return t ? t.split(/\s+/).length : 0; };

let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const WORDS = ['the', 'river', 'ran', 'under', 'a', 'window', 'of', 'her', 'room'];
const pieces = () => [WORDS[rnd(WORDS.length)], ' ', '  ', '\t', ' ', '[^1]', '\\[^2]', '{.font-serif}', '{/.font}', '{.size-18}', '{/.size}', '**', '*', '_', '~~', '- ', '* ', '# ', '## ', '#. ', '#a. ', '> ', '-', '#', '>', '.', ',', '^', '\\', '[@c1]', ' [@c2|p. 4]', '[@c3|p. 9|sentence]'][rnd(33)]   /* a cite in its three forms (TRUST, Cite 4: a cite is no more her word than a note's mark) */;
const line = () => { const k = rnd(9); if (k === 0) return ''; if (k === 1) return `[^${1 + rnd(3)}]: ${WORDS[rnd(9)]} ${WORDS[rnd(9)]}`; if (k === 2) return '   '; let s = ['', '- ', '#. ', '> ', '\t', '# ', ''][rnd(7)]; const n = 1 + rnd(12); for (let i = 0; i < n; i += 1) s += pieces() || 'x'; return s; };
const page = (n) => Array.from({ length: n }, line);

let wrong = null; let tried = 0;
for (let run = 0; run < 120 && !wrong; run += 1) {
  let lines = page(1 + rnd(120));
  // long enough to be kept line by line, whatever the counter's threshold
  if (run % 2 === 0) lines = [Array.from({ length: 900 }, () => WORDS[rnd(9)]).join(' '), ...lines];
  for (let e = 0; e < 60; e += 1) {
    const at = rnd(lines.length + 1), how = rnd(6);
    if (how === 0) lines.splice(at, 0, line());
    else if (how === 1 && lines.length > 1) lines.splice(at, 1);
    else if (how === 2) lines.push(`[^1]: ${WORDS[rnd(9)]}`);
    else if (how === 3 && lines[at] !== undefined) lines[at] += pieces() || 'y';
    else if (how === 4 && lines[at] !== undefined) lines[at] = lines[at].slice(0, -1);
    else lines[lines.length - 1] += ['a', ' ', ' b'][rnd(3)];
    const text = lines.join('\n'); tried += 1;
    const a = wordCount(text), b = whole(text);
    if (a !== b) { wrong = { a, b, tail: text.slice(-200) }; break; }
  }
}
ok(!wrong && tried > 3000, `W1 the line-by-line count is the whole-page count over ${tried} edited texts`, wrong ? JSON.stringify(wrong) : '');

const long = page(3000).filter((l) => !/^\[\^/.test(l));
long.push('She');
wordCount(long.join('\n'));
const before = countedLines();
long[long.length - 1] = 'She writes';
const n = wordCount(long.join('\n'));
const looked = countedLines() - before;
ok(looked === 1 && n === whole(long.join('\n')), 'W2 one line changed on a long page: one line is looked at again', `looked ${looked} of ${long.length}`);
const mid = Math.floor(long.length / 2);
const b2 = countedLines(); long.splice(mid, 0, 'a new line in the middle'); const n2 = wordCount(long.join('\n'));
ok(countedLines() - b2 === 1 && n2 === whole(long.join('\n')), 'W2 a line added in the middle: that line only', `looked ${countedLines() - b2}`);

// MUT: the law itself can fail
const keepsNotes = (t) => { const x = withoutListMarkers(withoutFontMarks(t)).trim(); return x ? x.split(/\s+/).length : 0; };
ok(keepsNotes('a b\n[^1]: c d') !== whole('a b\n[^1]: c d'), 'MUT a counter that keeps the note lines differs from the law');
const forgets = (() => { let kept = null; return (t) => { if (kept === null) kept = whole(t); return kept; }; })();
forgets('a'); ok(forgets('a b') !== whole('a b'), 'MUT a counter that forgets a changed line differs from the law');

console.log(`\nFIX-WORD-COUNT-LINES-UNIT VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks - fails}/${checks})`);
process.exit(fails ? 1 : 0);
