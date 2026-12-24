// FREE WRITE ON VERY LONG PAGES, THE PURE HALF (MOBILE-B; Fable, Dec 24, 8:58 am: go). Browserless: the real components/freeWriteChunks.ts bundled with esbuild.
// Finished lines of her Page go into chunks (`fo-chunk`) so a letter lays out only what follows the last one. The words stay byte for byte.
//   U1  a Page under two chunks is today's html, byte for byte
//   U2  a long Page is chunked, and its words are the same letter for letter
//   U3  a chunk ends only at a newline of hers that is not struck, after a line with words
//   U4  a struck run that crosses a chunk's edge stays struck on both sides
//   U5  what follows the last chunk is at least a chunk, and it holds the last run
//   U6  the same words cut the same way: a change after a chunk leaves it as it was
//   U7  a Page with no Enter is never chunked
//
// Run:  node apps/desktop/scripts/harness/fw-chunks-unit.mjs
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
const WANT = 7;
if (!fs.existsSync(path.join(SRC, 'components', 'freeWriteChunks.ts'))) {
  console.log('FAIL  src/components/freeWriteChunks.ts does not exist yet\n\nFW-CHUNKS-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './components/freeWriteChunks'; export { runElementHtml } from './components/freeWriteHost';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.stack || e)); } };

const words = (html) => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const plain = (runs) => runs.map((r) => `${m.runElementHtml(r)}`).join('');
const chunksIn = (html) => (html.match(/<span class="fo-chunk">/g) ?? []).length;
const para = (n) => `Line ${n} of the tide, and the boats came in under the quay one by one until the light went. `.repeat(3).trim();
const long = (lines) => Array.from({ length: lines }, (_, i) => para(i)).join('\n');
const C = m.CHUNK;

run('U1 a Page under two chunks is today\'s html', () => {
  const runs = [{ struck: false, inner: long(Math.floor((2 * C - 10) / (para(0).length + 1))) }, { struck: true, inner: 'gone' }, { struck: false, inner: ' and on' }];
  const got = m.chunkedHtml(runs);
  return [got === plain(runs), `${words(got).length} letters, ${chunksIn(got)} chunks`];
});
run('U2 a long Page is chunked, its words the same', () => {
  const runs = [{ struck: false, inner: long(80) }, { struck: true, inner: 'gone\nand gone' }, { struck: false, inner: ` more\n\n${long(30)}` }];
  const got = m.chunkedHtml(runs);
  return [chunksIn(got) >= 3 && words(got) === words(plain(runs)), `${chunksIn(got)} chunks, ${words(got).length} letters`];
});
run('U3 a chunk ends at a newline not struck, after a line with words', () => {
  const runs = [{ struck: false, inner: `${long(40)}\n\n\n${long(40)}` }];
  const got = m.chunkedHtml(runs);
  const parts = got.split(/<\/span><\/span>\n/);
  return [chunksIn(got) >= 2 && !/\n<\/span><\/span>\n/.test(got), `${parts.length} parts`];
});
run('U4 a struck run across a chunk\'s edge stays struck both sides', () => {
  const first = long(14);
  const runs = [{ struck: false, inner: `${first}\n` }, { struck: true, inner: `struck ${long(30)}` }, { struck: false, inner: `\n${long(40)}` }];
  const got = m.chunkedHtml(runs);
  const struck = got.match(/<span class="fo-run fo-struck">[^]*?<\/span>/g) ?? [];
  return [words(got) === words(plain(runs)) && struck.map(words).join('') === `struck ${long(30)}`, `${struck.length} struck spans`];
});
run('U5 what follows the last chunk is at least a chunk and holds the last run', () => {
  const runs = [{ struck: false, inner: long(100) }, { struck: true, inner: 'x' }, { struck: false, inner: 'tail' }];
  const got = m.chunkedHtml(runs);
  const tail = got.slice(got.lastIndexOf('</span></span>\n') + 15);
  return [words(tail).length >= C && tail.endsWith('<span class="fo-run">tail</span>'), `${words(tail).length}`];
});
run('U6 a change after a chunk leaves it as it was', () => {
  const a = m.chunkedHtml([{ struck: false, inner: long(90) }]);
  const b = m.chunkedHtml([{ struck: false, inner: `${long(90)}\nnew words` }]);
  const chunks = (h) => h.match(/<span class="fo-chunk">[^]*?<\/span><\/span>/g) ?? [];
  return [chunks(a).length >= 2 && chunks(a).every((c, i) => chunks(b)[i] === c), `${chunks(a).length} and ${chunks(b).length}`];
});
run('U7 a Page with no Enter is never chunked', () => {
  const runs = [{ struck: false, inner: para(1).repeat(200) }];
  return [m.chunkedHtml(runs) === plain(runs), `${words(plain(runs)).length} letters`];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFW-CHUNKS-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
