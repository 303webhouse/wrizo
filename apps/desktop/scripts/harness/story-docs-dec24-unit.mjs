// PRESETS-B: IN-WORLD DOCUMENTS, BROWSERLESS (Fable, Dec 24, 8:40 pm, in-world-documents-brief-dec24.md: "What is the date, the greeting, the headline, the sign-off is read from her lines in their order and
// from the marks she already has"). store/storyDocs.ts, bundled with esbuild. The Letter and the Newspaper.
//   LETTER   the date, the greeting, the words, the sign-off and her name, by their order
//   BARE     a letter with no date; a line of the body ending in a comma is not the sign-off
//   PAPER    the masthead, the date line, the headline, a second heading under it, the words
//   PLAIN    a paper with no date line; a first sentence is never taken for a headline
//   MISSING  the places still empty, in order; an empty page asks all of them
//   LOG      the Ship's Log: a dated line starts an entry and stands in the margin; the rest is the entry
//   WIRE     the Telegram: who it is to, its strips, who sends it; her capitals are never changed
//   FILES    going out, the dress is written as the marks Word and the PDF read, where she set none; her words unchanged
//   WORD     the Newspaper's Word file: a double rule under the masthead, a single under the date line, its words in two columns; the Letter's date at the right
// VERIFY: STORY-DOCS-DEC24-UNIT VERIFY. Run: node scripts/harness/story-docs-dec24-unit.mjs   (from apps/desktop; browserless)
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
const WANT = 9;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length; const clean = n === WANT && checks.length === WANT; console.log(clean ? `\nSTORY-DOCS-DEC24-UNIT VERIFY: PASS (${n} checks)` : `\nSTORY-DOCS-DEC24-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (${checks.length} of ${WANT} ran)`); process.exit(clean ? 0 : 1); };

let M;
try {
  const res = await build({ stdin: { contents: "export * from './store/storyDocs';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { ok('LETTER there is a module to ask', false, String(e?.message || e).split('\n')[0]); done(); }

/** The roles of her lines that hold words, and what is still missing. */
const read = (kind, lines) => { const r = M.storyRead(kind, lines.join('\n')); return [lines.map((l, i) => (l.trim() ? r.roles[i] : null)).filter((x) => x !== null), r.missing]; };

const letter = read('letter', ['Varn, the fourth of Thaw, 1861', '', 'Dear Jory,', '', 'The ice went out on Tuesday.', 'Mother is better, and asks after you.', '', 'Your sister,', 'Maren']);
ok('LETTER the date, the greeting, the words, the sign-off and her name', J(letter) === J([['date', 'greeting', 'body', 'body', 'signoff', 'signed'], []]), letter);

const bare = [read('letter', ['Dear Jory,', 'Come home.', 'Love,', 'M.']), read('letter', ['Dear Jory,', 'When the ice goes,', 'and the boats are out,', 'I will write again.', 'There is more to say than this.', 'Much more.'])];
ok('BARE a letter with no date; a line of the body ending in a comma is not the sign-off',
  J(bare) === J([[['greeting', 'body', 'signoff', 'signed'], []], [['greeting', 'body', 'body', 'body', 'body', 'body'], ['signoff']]]), bare);

const paper = read('newspaper', ['THE HARBOR GAZETTE', 'Tuesday, March 3, 1861 · One Penny', '# Fire on the Quay', '## Nine boats lost', 'The blaze began in the night.', 'No one saw it start.']);
ok('PAPER the masthead, the date line, the headline, a heading under it, the words', J(paper) === J([['masthead', 'dateline', 'headline', 'subhead', 'body', 'body'], []]), paper);

const plain = [read('newspaper', ['The Gazette', 'Fire on the Quay', 'The blaze began in the night.']), read('newspaper', ['The Gazette', 'The blaze began in the night.'])];
ok('PLAIN a paper with no date line; a first sentence is never taken for a headline',
  J(plain) === J([[['masthead', 'headline', 'body'], []], [['masthead', 'body'], ['dateline', 'headline']]]), plain);

const missing = [M.storyRead('letter', '').missing, M.storyRead('newspaper', '').missing, M.storyRead('newspaper', 'The Gazette').missing];
ok('MISSING the places still empty, in order; an empty page asks all of them', J(missing) === J([['date', 'greeting', 'body', 'signoff'], ['masthead', 'dateline', 'headline', 'body'], ['dateline', 'headline', 'body']]), missing);
let marked = [];
try {
  marked = [M.storyMarks('letter', ['Varn, 1861', '', 'Dear Jory,', 'Come home.', '>< Love,', 'Maren'].join('\n')),
    M.storyMarks('newspaper', ['The Gazette', 'March 3, 1861', '# Fire on the Quay', '## Nine boats', 'It burned.'].join('\n'))];
} catch (e) { marked = [String(e.message)]; }
ok('FILES the dress goes out as marks Word and the PDF read, where she set none; her words unchanged',
  J(marked) === J([['>> Varn, 1861', '', 'Dear Jory,', 'Come home.', '>< Love,', '>> Maren'].join('\n'), ['>< # **The Gazette**', '>< March 3, 1861', '>< # Fire on the Quay', '>< ## Nine boats', 'It burned.'].join('\n')]), marked);
let word = null;
try {
  const res = await build({ stdin: { contents: "export { proseDocx } from './store/proseDocx'; export { storyMarks } from './store/storyDocs';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], external: ['@fontsource/*', '@fontsource-variable/*'] });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: () => ({ matches: false }) };
  globalThis.document = { addEventListener() {}, removeEventListener() {}, documentElement: { getAttribute: () => null } };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
  const W = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
  const part = (story, lines) => { const src = W.storyMarks(story, lines.join('\n')); return { id: story, name: '', level: 0, n: 1, heading: '', words: 0, md: src, txt: src, src, html: '', view: '', story, empty: false }; };
  const xml = (story, lines) => { const bytes = Buffer.from(W.proseDocx(null, [part(story, lines)], null)); const at = bytes.indexOf('word/document.xml'); const from = bytes.indexOf('<w:document', at); return bytes.slice(from, bytes.indexOf('</w:document>', from)).toString('utf8'); };
  const np = xml('newspaper', ['The Gazette', 'March 3, 1861', '# Fire on the Quay', 'It burned all night.', '', 'No one saw it start.']);
  const lt = xml('letter', ['Varn, 1861', '', 'Dear Jory,', 'Come home.']);
  const body = np.slice(np.indexOf('Fire on the Quay'));
  word = { double: /<w:bottom w:val="double"/.test(np), single: /<w:bottom w:val="single"/.test(np), cols: (np.match(/<w:cols w:num="2"/g) || []).length, after: /w:cols w:num="2"/.test(body), justified: /<w:jc w:val="both"\/>/.test(body), date: /<w:jc w:val="right"\/>[\s\S]{0,400}Varn/.test(lt), noCols: !/w:cols w:num/.test(lt) };
} catch (e) { word = String(e.message).slice(0, 300); }
ok('WORD the Newspaper’s Word file keeps its rules and two columns; the Letter’s date stands at the right',
  word && word.double && word.single && word.cols === 1 && word.after && word.justified && word.date && word.noCols, word);
const log = [read('log', ['March the 3rd', 'Wind east, two points. Sail shortened.', 'The cook is sick.', '', '4 March, noon', 'Calm.']), M.storyRead('log', '').missing, M.storyRead('log', 'Wind east.').missing];
ok('LOG a dated line starts an entry; the rest is the entry; an empty log asks the date and the entry',
  J(log) === J([[['logdate', 'body', 'body', 'logdate', 'body'], []], ['logdate', 'body'], ['logdate']]), log);

const wire = [read('telegram', ['MRS J VARN HARBOR ROW', 'COME HOME STOP', 'ICE GONE OUT STOP', 'THOMAS']), read('telegram', ['COME HOME STOP']), M.storyRead('telegram', '').missing];
ok('WIRE who it is to, its strips, who sends it; a lone line is a strip',
  J(wire) === J([[['to', 'strip', 'strip', 'from'], []], [['strip'], ['to', 'from']], ['to', 'strip', 'from']]) && M.storyMarks('telegram', 'MRS VARN\nCOME\nT') === 'MRS VARN\nCOME\nT', wire);
done();
