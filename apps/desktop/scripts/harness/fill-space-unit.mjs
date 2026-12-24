// FILL THIS SPACE, THE PURE HALF (MOBILE-B; Fable, Dec 24, 5:45 am; figures-build-brief-dec23.md F2). Browserless: the real store/fillSpace.ts and store/pageBreaks.ts bundled with esbuild.
// A figure that doesn't fit at a page's foot starts the next; the press moves its own block down past the paragraphs after it. Pure: a new text from the old one, every line kept letter for letter.
//   F1  what may be passed: the paragraphs after the figure, up to a heading, another figure, a footnote's own line or the Section's end; a list is one
//   F2  one paragraph passed: the figure's block and every line are as they were, in a new order; the blank lines keep their places
//   F3  plain lines that follow one another are one paragraph
//   F4  a table's lines move together
//   F5  no more than there are; nothing to pass, no move
//   F6  how many: those that fit whole in the space, and at least one
//   F7  the walk says what space is left where a page ends
//
// Run:  node apps/desktop/scripts/harness/fill-space-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 7;
if (!fs.existsSync(path.join(SRC, 'store', 'fillSpace.ts'))) {
  console.log('FAIL  src/store/fillSpace.ts does not exist yet\n\nFILL-SPACE-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/fillSpace'; export { walkRun } from './store/pageBreaks';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.stack || e)); } };

const PIC = '![The quay](file:abcdef123){w=800 h=600}';
const TABLE = ['```figure:table Boats', '| Name | Year |', '| --- | --- |', '| Tern | 1910 |', '```'];
const t = (...lines) => lines.join('\n');
const at = (text, block) => text.indexOf(block);

run('F1 what may be passed stops at a heading, a figure, a footnote and the end; a list is one', () => {
  const a = t(PIC, '', 'One.', '', 'Two.', '', '## Next', '', 'Three.');
  const b = t(PIC, '', 'One.', '', ...TABLE, '', 'Two.');
  const c = t(PIC, '', 'One.', '', '[^1]: a note.');
  const d = t(PIC, '', '- a', '- b', '- c', '', 'Two.');
  const got = [a, b, c, d].map((x) => m.paragraphsAfter(x, 0).length);
  return [J(got) === J([2, 1, 1, 2]), J(got)];
});
run('F2 one paragraph passed: every line kept, the blank lines in their places', () => {
  const text = t('Before.', '', PIC, '', 'One.', '', '', 'Two.');
  const out = m.movePast(text, at(text, PIC), 1);
  return [out === t('Before.', '', 'One.', '', PIC, '', '', 'Two.'), J(out)];
});
run('F3 plain lines that follow one another are one paragraph', () => {
  const text = t('Before.', PIC, 'One', 'and on.', '', 'Two.');
  const out = m.movePast(text, at(text, PIC), 1);
  return [out === t('Before.', 'One', 'and on.', PIC, '', 'Two.'), J(out)];
});
run('F4 a table moves whole, past two', () => {
  const text = t(...TABLE, '', 'One.', '', 'Two.', '', 'Three.');
  const out = m.movePast(text, 0, 2);
  return [out === t('One.', '', 'Two.', '', ...TABLE, '', 'Three.'), J(out)];
});
run('F5 no more than there are, and nothing to pass is no move', () => {
  const some = t(PIC, '', 'One.');
  const got = [m.movePast(some, 0, 9), m.movePast(t(PIC, '', '## Head', '', 'One.'), 0, 1), m.movePast(t('One.', '', PIC), at(t('One.', '', PIC), PIC), 1)];
  return [J(got) === J([t('One.', '', PIC), null, null]), J(got)];
});
run('F6 those that fit whole, and at least one', () => {
  const got = [m.howMany([100, 100, 100], 250), m.howMany([100, 100], 50), m.howMany([], 500), m.howMany([80, 80], 400)];
  return [J(got) === J([2, 1, 0, 2]), J(got)];
});
run('F7 the walk says what space is left where a page ends', () => {
  const unit = (h, base) => ({ h, n: 1, starts: [0], base });
  const r = m.walkRun([unit(300, 0), unit(300, 10), unit(500, 20)], 864);
  return [J(r.breaks) === J([20]) && J(r.left) === J([264]), J([r.breaks, r.left])];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFILL-SPACE-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
