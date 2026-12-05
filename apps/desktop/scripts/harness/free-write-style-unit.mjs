// BROWSERLESS CHECK for FREE WRITE'S ONE-LINE RESTYLE (Fable, Dec 4, 5:41 pm: "finished lines stay as they are and only the line she is on is restyled; a pure function with its own unit"). Every committed word used to restyle every line of the page
// (about 3,000 at 50,000 words) to add one word. src/components/freeWriteHost.ts styleRun keeps the finished lines' html and styles only what follows them. This runs the REAL module (esbuild).
//   S0  the module exports styleRun
//   S1  EQUIVALENCE: over 6,000 random edits (a word, a space, Enter, erased letters, an erased line break, a change in an early line, a pasted block, the same text again) the html is exactly every line styled and joined
//   S2  THE WORK, on 3,000 lines: a word added styles 1 line; Enter styles 2 (the line it ends, the new one); an erased letter of the last line styles 1; the same text again styles 1
//   S3  what the styler reads besides the line changed (the key): every line is styled again, in the new way
//   S4  a change in a finished line: every line is styled again (nothing stale is ever kept)
//   S5  THE REAL STYLER (store/draftDecoration.ts): a page with every heading level, every line prefix alone and stacked, tabs, every mark, font and size spans, escapes, footnote markers and note lines, and marks opened on one line and closed
//       on the next, typed one character at a time, erased back and changed in an early line: the kept-lines html equals what the old whole-page call (decorateMarkdownForCard) gives, at every step, with note lines set apart and not
//       (nothing is carried from one line to the next)
//   MUT1  the finished lines kept without comparing the text: S1 and S4 go RED
//   MUT2  the key not compared: S3 goes RED
//   MUT3  nothing kept: S2 goes RED
// RED on the tree without styleRun. Run (from apps/desktop): node scripts/harness/free-write-style-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.resolve(here, '..', '..', 'src', 'components', 'freeWriteHost.ts');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
let fails = 0;
let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${detail}]` : ''}`); if (!cond) fails += 1; };

async function load(source) {
  const out = await esbuild.build({ stdin: { contents: source, loader: 'ts', resolveDir: path.dirname(FILE), sourcefile: 'freeWriteHost.ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
}
const src = fs.readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n');
const mutate = (from, to) => { if (!src.includes(from)) throw new Error(`mutant anchor missing: ${from.slice(0, 60)}`); return src.replace(from, to); };

// the styler: counts its calls; its output names the line and the way (so a kept line from another way is seen)
let calls = 0;
const styler = (way) => (line) => { calls += 1; return `<${way}:${line}>`; };
const whole = (text, way) => text.split('\n').map((l) => `<${way}:${l}>`).join('\n');

function suite(M) {
  const r = {};
  const keep = (k, pass, detail = '') => { r[k] = { pass: !!pass, detail }; };
  keep('S0', typeof M.styleRun === 'function');
  if (typeof M.styleRun !== 'function') return r;
  const run = M.styleRun;
  // S1
  let seed = 4242; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const word = () => ['the', 'quiet', 'river', 'ran', '**b**', '# h', '- x', '[^1]: n', '&<>'][Math.floor(rnd() * 9)];
  let text = ''; let prev = null; let bad = '';
  for (let i = 0; i < 6000 && !bad; i += 1) {
    const x = rnd();
    if (x < 0.30) text += word();
    else if (x < 0.48) text += ' ';
    else if (x < 0.62) text += '\n';
    else if (x < 0.74) text = text.slice(0, Math.max(0, text.length - 1 - Math.floor(rnd() * 3)));
    else if (x < 0.80) { const k = text.lastIndexOf('\n'); if (k >= 0) text = text.slice(0, k); }
    else if (x < 0.86) { const at = Math.floor(rnd() * (text.length + 1)); text = text.slice(0, at) + word() + text.slice(at); }
    else if (x < 0.90) text += `${word()}\n${word()}\n\n${word()}`;
    else if (x < 0.92) text = '';
    // else the same text again
    if (text.length > 600) text = text.slice(-300);
    prev = run(prev, text, 'a', styler('a'));
    if (prev.html !== whole(text, 'a')) bad = `step ${i}: ${JSON.stringify(text.slice(-60))}`;
  }
  keep('S1', !bad, bad);
  // S2
  const page = Array.from({ length: 3000 }, (_, i) => `line ${i} of the page`).join('\n') + '\nthe last ';
  const cost = (before, after) => { const a = run(null, before, 'a', styler('a')); calls = 0; const b = run(a, after, 'a', styler('a')); return [calls, b.html === whole(after, 'a')]; };
  const w = cost(page, `${page}word `); const en = cost(page, `${page}\n`); const er = cost(page, page.slice(0, -1)); const again = cost(page, page);
  keep('S2', w[0] === 1 && en[0] === 2 && er[0] === 1 && again[0] === 1 && w[1] && en[1] && er[1] && again[1], `word ${w[0]} enter ${en[0]} erase ${er[0]} same ${again[0]}`);
  // S3
  const a3 = run(null, 'one\ntwo\nthree', 'a', styler('a'));
  const b3 = run(a3, 'one\ntwo\nthree four', 'b', styler('b'));
  keep('S3', b3.html === whole('one\ntwo\nthree four', 'b'), b3.html.slice(0, 60));
  // S4
  const a4 = run(null, 'one\ntwo\nthree', 'a', styler('a'));
  calls = 0;
  const b4 = run(a4, 'onE\ntwo\nthree', 'a', styler('a'));
  keep('S4', b4.html === whole('onE\ntwo\nthree', 'a') && calls === 3, `${calls} ${b4.html.slice(0, 40)}`);
  return r;
}

// THE REAL STYLER, bundled with the three things it reads from the app stood in for: her theme, the reorg switch and the font roster
const STORE = path.resolve(here, '..', '..', 'src', 'store');
const STANDINS = {
  './theme': 'export const getTheme = () => "plateau";',
  '../reorg/flag': 'export const reorgFor = () => !!globalThis.__notesApart;',
  './fontRoster': 'export const ensureFaceLoaded = () => Promise.resolve(); export const faceForSlug = (s) => ({ name: s }); export const faceStack = (f) => f.name;',
};
async function loadStyler() {
  const out = await esbuild.build({
    stdin: { contents: "export { decorateMarkdownForCard, decorateLineForCard } from './draftDecoration';", loader: 'ts', resolveDir: STORE, sourcefile: 'entry.ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    plugins: [{ name: 'standins', setup: (b) => {
      b.onResolve({ filter: /^(\.\/theme|\.\.\/reorg\/flag|\.\/fontRoster)$/ }, (a) => ({ path: a.path, namespace: 'standin' }));
      b.onLoad({ filter: /.*/, namespace: 'standin' }, (a) => ({ contents: STANDINS[a.path], loader: 'js' }));
    } }],
  });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
}
const EVERY_MARK = [
  '# One', '## Two', '### Three', '#### Four', '##### Five', '###### Six', '####### seven is text', '\ta first line indent', '\t\t# an indented heading',
  '>< centred', '>> to the right', '>| a block', '>| >| a deeper block', '> a quote', '- a bullet', '-+ a hollow bullet', '-= a square bullet', '> - ## a stack', '>< > centred quote',
  'some **bold** and *italic* and ***both*** words', '__under__ ~~struck~~ x^2^ H~2~O', 'empty **** ** pairs ^^ ~~~~', '[a face]{.font-lora} [a size]{.size-18} [both]{.font-lora .size-14.5} [sic]',
  '\\*typed stars\\* \\[typed\\] \\# \\\\ & < >', 'a claim[^1] and another[^e1] a[^2]^up^', 'opened **here', 'and closed** here', '[a span opened', 'closed]{.font-lora} later', '# **bold in a heading', 'still** open?',
  '', 'ends plainly', '[^1]: a note line', '[^e1]: an end note with *italic*', 'words after a note', '[^2]: the last note', '',
].join('\n');
const CLASSES = ['md-h1', 'md-h2', 'md-h3', 'md-h4', 'md-h5', 'md-h6', 'md-align-center', 'md-align-right', 'md-block', 'md-quote', 'md-bullet', 'md-bullet-circle', 'md-bullet-square', 'md-bold', 'md-italic', 'md-underline', 'md-strike', 'md-sup', 'md-sub', 'md-font', 'md-escape', 'md-note'];
function realStyler(M, S) {
  let bad = ''; let steps = 0; const seen = new Set();
  for (const apart of [true, false]) {
    globalThis.__notesApart = apart;
    let prev = null;
    const at = (text) => {
      if (bad) return;
      steps += 1;
      prev = M.styleRun(prev, text, apart ? 'notes' : 'plain', (l) => S.decorateLineForCard(l, null));
      const old = S.decorateMarkdownForCard(text, null);
      if (prev.html !== old) bad = `apart=${apart} at ${JSON.stringify(text.slice(-50))}: ${JSON.stringify(prev.html.slice(-90))} against ${JSON.stringify(old.slice(-90))}`;
    };
    for (let i = 1; i <= EVERY_MARK.length; i += 1) at(EVERY_MARK.slice(0, i));
    if (prev) for (const c of CLASSES) if (prev.html.includes(c)) seen.add(c);
    for (let i = EVERY_MARK.length - 1; i > EVERY_MARK.length - 160; i -= 1) at(EVERY_MARK.slice(0, i));
    at(EVERY_MARK.replace('# One', '# Won'));
    at(`${EVERY_MARK.replace('# One', '# Won')} more`);
  }
  const unseen = CLASSES.filter((c) => !seen.has(c));
  return { pass: !bad && unseen.length === 0, detail: bad || (unseen.length ? `the page never showed ${unseen.join(', ')}` : `${steps} steps, ${CLASSES.length} kinds of mark`) };
}

const styler5 = await loadStyler();
const real = suite(await load(src));
if (real.S0?.pass) real.S5 = realStyler(await load(src), styler5);
const NAMES = { S0: 'the one-line restyle exists (freeWriteHost.ts styleRun)', S1: 'over 6,000 random edits the html is every line styled and joined', S2: 'on 3,000 lines a word styles one line, Enter two', S3: 'a change in what the styler reads styles every line again', S4: 'a change in a finished line styles every line again', S5: 'with the real styler, a page of every mark is the old whole-page html at every step: nothing is carried between lines' };
for (const k of Object.keys(NAMES)) ok(real[k]?.pass, `${k} ${NAMES[k]}`, real[k]?.detail ?? 'not run');
if (real.S0?.pass) {
  const MUTANTS = [
    ['MUT1 the finished lines kept without comparing the text', ' && text.startsWith(prev.head)', '', ['S1', 'S4', 'S5']],
    ['MUT2 the key not compared', ' && prev.key === key', '', ['S3']],
    ['MUT3 nothing kept', 'const kept = prev &&', 'const kept = false && prev &&', ['S2']],
  ];
  for (const [name, from, to, reds] of MUTANTS) {
    const mutant = await load(mutate(from, to));
    const m = suite(mutant);
    if (reds.includes('S5')) m.S5 = realStyler(mutant, styler5);
    ok(reds.every((k) => m[k] && !m[k].pass), `${name}: ${reds.join(' and ')} go RED`, reds.map((k) => `${k}=${m[k]?.pass ? 'green' : 'red'}`).join(' '));
  }
}
console.log(`\nFREE-WRITE-STYLE-UNIT VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${checks - fails}/${checks}`);
process.exit(fails ? 1 : 0);
