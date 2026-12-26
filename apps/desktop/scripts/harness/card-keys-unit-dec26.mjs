// A BOARD'S CARDS BY KEYS, THE RULES (NOMAD; Fable, Dec 25, 11:45 pm). The real components/board/cardKeys.ts, asked directly. Browserless.
//   U1  the nearest Card that way: one straight that way before a nearer one off to a side; none that way is none
//   U2  reading order: row by row from the top, each from the left, a Card a little lower still in its row
//   U3  a move is held inside the Board, together: the first to meet an edge stops them all; none moved is the same list; no size changes
//   MUT each rule taken out is caught
// Run: node scripts/harness/card-keys-unit-dec26.mjs (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (mutate) => {
  const plugins = [{ name: 'geometry', setup(b) { b.onLoad({ filter: /geometry\.ts$/ }, () => ({ contents: 'export const BOARD_MAX_Y = 3, BOARD_BREATHING_ROOM = 0.08;', loader: 'ts' })); } }];
  if (mutate) plugins.push({ name: 'mutant', setup(b) { b.onLoad({ filter: /cardKeys\.ts$/ }, (a) => { const t = fs.readFileSync(a.path, 'utf8'); if (!t.includes(mutate[0])) throw new Error('mutant text not found: ' + mutate[0]); return { contents: t.replace(mutate[0], mutate[1]), loader: 'ts' }; }); } });
  const r = await build({ stdin: { contents: "export * from './components/board/cardKeys';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', plugins });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
let count = 0, fails = 0; const J = JSON.stringify, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got)?.slice(0, 500)}`}`); };
const c = (id, x, y, w = 0.2, h = 0.1) => ({ id, kind: 'text', x, y, w, h, z: 1 });
const B = [c('a', 0.05, 0.1), c('b', 0.35, 0.13), c('c', 0.7, 0.1), c('d', 0.05, 0.5), c('e', 0.36, 0.9)];
const asks = (M) => ({
  U1: J(['right', 'down', 'left', 'up'].map((w) => M.cardThatWay(B, B[0], w)?.id ?? null)) === J(['b', 'd', null, null]) && M.cardThatWay(B, B[1], 'down')?.id === 'e' && M.cardThatWay(B, B[2], 'left')?.id === 'b' && M.cardThatWay(B, B[4], 'up')?.id === 'b',
  U2: M.inReadingOrder([B[4], B[2], B[3], B[1], B[0]]).map((b) => b.id).join('') === 'abcde',
  U3: (() => { const two = M.movedBy(B, new Set(['a', 'b']), -0.5, 0), one = M.movedBy(B, new Set(['c']), 0.5, 0), low = M.movedBy(B, new Set(['e']), 0, 9); const at = (l, id) => l.find((b) => b.id === id), near = (p, q) => Math.abs(p - q) < 1e-9;
    return near(at(two, 'a').x, 0) && near(at(two, 'b').x, 0.3) && near(at(one, 'c').x, 0.8) && near(at(low, 'e').y, 3 - 0.08 - 0.1) && M.movedBy(two, new Set(['a']), -0.1, 0) === two && M.movedBy(B, new Set(['none']), 1, 1) === B && at(two, 'a').w === 0.2 && at(two, 'c') === B[2]; })(),
});
try {
  const M = await load(), r = asks(M);
  ok('U1 the nearest Card that way, one straight that way first; none is none', r.U1, ['right', 'down', 'left', 'up'].map((w) => M.cardThatWay(B, B[0], w)?.id ?? null));
  ok('U2 the Cards in reading order', r.U2, M.inReadingOrder([...B].reverse()).map((b) => b.id));
  ok('U3 a move stays inside the Board, all of them together, and no size changes', r.U3, M.movedBy(B, new Set(['a', 'b']), -0.5, 0));
  const MUTS = [['U1', '2 * across', '0 * across'], ['U2', 'mid(b).y <= head.y + head.h', 'false'], ['U3', 'Math.max(...them.map((b) => -b.x))', '-9']], left = [];
  for (const [k, a, z] of MUTS) if (asks(await load([a, z]))[k]) left.push(k);
  ok('MUT each rule taken out is caught', left.length === 0, left);
} catch (e) { ok('the rules load and run', false, String(e?.stack || e).slice(0, 500)); }
console.log(`CARD-KEYS-UNIT-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails ? 1 : 0);
