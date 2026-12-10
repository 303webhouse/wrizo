// TRUST, T6 (the notes brief of Dec 9): a line that starts "[ ]" or "[x]" is a tick line. The REAL reader (store/tickLines.ts), no browser. Red first.
//
//   K1  both stored forms read: as typing stores them (each bracket behind a backslash) and bare
//   K2  what is not a tick line: in the middle of a line, "[]", a link "[x](…)", "[x]word"
//   K3  a tick changes one character of her words, either way, and back again
//
// Run: node scripts/harness/tick-lines-unit.mjs (from apps/desktop; on Actions via harness.yml). Exit 1 on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const B = String.fromCharCode(92);   // the backslash typing stores

const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const done = () => {
  for (const c of checks) process.stdout.write(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : '  ' + c.detail}\n`);
  const failed = checks.filter((c) => !c.pass).length;
  process.stdout.write(`\nTICK-LINES VERIFY: ${failed ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}\n`);
  process.exit(failed ? 1 : 0);
};

if (!fs.existsSync(path.join(SRC, 'store', 'tickLines.ts'))) { ok('the reader exists (store/tickLines.ts)', false); done(); }
const built = await esbuild.build({ stdin: { contents: "export * from './store/tickLines';", resolveDir: SRC, sourcefile: 'entry-ticks.ts', loader: 'ts' }, bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const read = (words) => m.ticksIn(words).map((t) => [t.line, t.done]);

const typed = `${B}[ ${B}] call the guild\n${B}[x${B}] salt coat`;
const bare = '[ ] call the guild\n[x] salt coat\n[X] bell\n[ ]';
ok('K1 both stored forms read', J(read(typed)) === J([[0, false], [1, true]]) && J(read(bare)) === J([[0, false], [1, true], [2, true], [3, false]]), J({ typed: read(typed), bare: read(bare) }));

const not = ['a [ ] in the middle', '[] empty', '[x](http://a.b) a link', '[x]word', ' [ ] indented', '[y] other', 'plain'];
const taken = not.filter((w) => m.ticksIn(w).length);
ok('K2 what is not a tick line', taken.length === 0, J(taken));

const one = m.toggleTick(typed, 0);
const two = m.toggleTick(bare, 2);
ok('K3 a tick changes one character, either way, and back',
  one === `${B}[x${B}] call the guild\n${B}[x${B}] salt coat` && m.toggleTick(one, 0) === typed && two === '[ ] call the guild\n[x] salt coat\n[ ] bell\n[ ]' && m.toggleTick(typed, 5) === typed, J({ one, two }));
done();
