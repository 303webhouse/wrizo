// PRESETS-B: IN-WORLD DOCUMENTS, BROWSERLESS (Fable, Dec 24, 8:40 pm, in-world-documents-brief-dec24.md: "What is the date, the greeting, the headline, the sign-off is read from her lines in their order and
// from the marks she already has"). store/storyDocs.ts, bundled with esbuild. The Letter and the Newspaper.
//   LETTER   the date, the greeting, the words, the sign-off and her name, by their order
//   BARE     a letter with no date; a line of the body ending in a comma is not the sign-off
//   PAPER    the masthead, the date line, the headline, a second heading under it, the words
//   PLAIN    a paper with no date line; a first sentence is never taken for a headline
//   MISSING  the places still empty, in order; an empty page asks all of them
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
const WANT = 5;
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
done();
