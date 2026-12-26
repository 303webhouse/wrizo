// THE MARK READERS' SHORT ROADS ANSWER AS THE LONG ONES DID (FIX; Dec 26: a line with no mark is told so at once). Browserless. The readers as they stand are
// bundled twice: as written, and with the short roads taken out; thousands of lines made of every mark's own characters, escapes, brackets and HTML's three
// signs are read by both, and every answer is compared: the runs, the escapes, the plain line, the web line and the whole web markup.
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 600)}`); };

const SHORT = [
  ['store/markRuns.ts', "if (line.indexOf('\\\\') < 0) return out;"],
  ['store/markRuns.ts', 'if (!MAY_MARK.test(line)) return [];'],
  ['store/markRuns.ts', 'if (runs.length === 0 && escapes.length === 0) return text;'],
  ['reorg/publishingHtml.ts', 'if (runs.length === 0 && marked.length === 0) return escH(rest);'],
];
ok('premise: each short road is in the source', SHORT.every(([f, line]) => readFileSync(path.join(SRC, f), 'utf8').includes(line)), SHORT.filter(([f, line]) => !readFileSync(path.join(SRC, f), 'utf8').includes(line)).join(' | '));

const dir = mkdtempSync(path.join(os.tmpdir(), 'press-marks-'));
const build = async (name, long) => {
  const out = path.join(dir, `${name}.mjs`);
  await esbuild.build({
    stdin: { contents: "export { readMarks, readEscapes, removeMarkers, stripLine } from './store/markRuns'; export { inlineHtml, markdownToHtml } from './reorg/publishingHtml';", resolveDir: SRC, loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent',
    plugins: long ? [{ name: 'long', setup(b) { b.onLoad({ filter: /(markRuns|publishingHtml)\.ts$/ }, (a) => { let s = readFileSync(a.path, 'utf8'); for (const [, line] of SHORT) s = s.split(line).join(''); return { contents: s, loader: 'ts' }; }); } }] : [],
  });
  return import(pathToFileURL(out).href);
};
const short = await build('short', false), long = await build('long', true);

const PIECES = ['a', ' ', 'word', '*', '**', '***', '_', '__', '~', '~~', '^', '[', ']', ']{.font-12}', '\\', '\\*', '\\[', '#', '# ', '> ', '- ', '1. ', '&', '<', '>', '"', "'", '\t', '>< ', '>>', '[^1]', '.', '2 * 3', '{', '}', '|', '`'];
let seed = 20261226;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const lines = Array.from({ length: 6000 }, (_, i) => Array.from({ length: rnd(i % 3 === 0 ? 4 : 14) }, () => PIECES[rnd(PIECES.length)]).join(''));
const J = JSON.stringify;
const answers = (m, s) => J([m.readMarks(s), m.readEscapes(s), m.stripLine(s), m.stripLine(s, { lists: true }), m.inlineHtml(s), m.removeMarkers(s, m.readMarks(s), m.readEscapes(s))]);
const bad = lines.filter((s) => answers(short, s) !== answers(long, s));
ok(`the runs, the escapes, the plain line and the web line are the same on ${lines.length} lines`, bad.length === 0, J(bad.slice(0, 3)));
const texts = Array.from({ length: 400 }, (_, i) => Array.from({ length: 1 + rnd(9) }, () => lines[rnd(lines.length)]).join(i % 2 ? '\n' : '\n\n'));
const badText = texts.filter((t) => short.markdownToHtml(t, { scenes: true }) !== long.markdownToHtml(t, { scenes: true }) || short.markdownToHtml(t) !== long.markdownToHtml(t));
ok(`the whole web markup is the same on ${texts.length} texts`, badText.length === 0, J(badText.slice(0, 2)));
const marked = lines.filter((s) => long.readMarks(s).length || long.readEscapes(s).length).length;
ok('the lines are not all plain: hundreds of them hold marks or escapes', marked > 500, String(marked));

rmSync(dir, { recursive: true, force: true });
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-PRESS-MARKS-UNIT VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
