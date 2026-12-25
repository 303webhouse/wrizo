// THE BOARD WITHOUT A MOUSE, ITS GEOMETRY (TRUST; Fable, Dec 24, 8:35 pm): which Card Tab stops on first, which one an arrow goes to, and what a step of moving or sizing does. Pure. No browser.
// The keys on a real Board are board-keys-dec24-live.mjs. Run (from apps/desktop): node scripts/harness/board-keys-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 5;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
function load(file) {
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)(require, m, m.exports);
  return m.exports;
}
try {
  const K = load(path.join(SRC, 'components', 'board', 'cardKeys.ts'));
  const c = (id, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.1, h: 0.06, z: 1, ...extra });
  const list = [c('d', 0.6, 0.31), c('a', 0.1, 0.1), c('c', 0.1, 0.3), c('b', 0.6, 0.11)];
  ok('B1 reading order: rows from the top, each from the left, two Cards almost level in one row', J(K.readingOrder(list).map((b) => b.id)) === J(['a', 'b', 'c', 'd']), K.readingOrder(list).map((b) => b.id));
  const go = (from, key) => K.nearest(list, list.find((b) => b.id === from), key)?.id ?? null;
  ok('B2 an arrow goes to the nearest Card that way, and nowhere where there is none', J([go('a', 'ArrowRight'), go('a', 'ArrowDown'), go('d', 'ArrowLeft'), go('d', 'ArrowUp'), go('a', 'ArrowUp'), go('a', 'ArrowLeft')]) === J(['b', 'c', 'c', 'b', null, null]), [go('a', 'ArrowRight'), go('a', 'ArrowDown'), go('d', 'ArrowLeft'), go('d', 'ArrowUp'), go('a', 'ArrowUp')]);
  const stop = (chosen, last) => K.tabStop(list, chosen, last);
  ok('B3 Tab stops on the Card she last chose or stood on, else the first in reading order; never on one that is gone', stop(null, null) === 'a' && stop('d', null) === 'd' && stop('d', 'c') === 'c' && stop('gone', 'gone') === 'a' && K.tabStop([], null, null) === null, [stop(null, null), stop('d', 'c')]);
  const moved = K.moved(list, new Set(['a', 'b']), -0.2, 0.05, 'T', 1);
  ok('B4 a step moves the Cards named and no other, stops at the Board\'s edge, and stamps them', J(moved.map((b) => [b.id, +b.x.toFixed(2), +b.y.toFixed(2), b.updatedAt ?? null])) === J([['d', 0.6, 0.31, null], ['a', 0, 0.15, 'T'], ['c', 0.1, 0.3, null], ['b', 0.4, 0.16, 'T']]), moved.map((b) => [b.id, b.x, b.y]));
  const shaped = (b) => ({ ...b, w: 0.05, h: 0.08 });
  const sized = K.sized(list, 'a', 'T', shaped).find((b) => b.id === 'a');
  const picture = K.sized(list.map((b) => (b.id === 'a' ? { ...b, kind: 'page-pin' } : b)), 'a', 'T', shaped).find((b) => b.id === 'a');
  ok('B5 a step sizes one Card to the shape handed in, stamps it, and keeps that size as hers on a text Card alone', sized.w === 0.05 && sized.h === 0.08 && sized.sizedByHand === true && sized.updatedAt === 'T' && picture.w === 0.05 && !('sizedByHand' in picture), [sized, picture]);
} catch (e) { ok('B0 the module loads', false, String(e.message).slice(0, 300)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `BOARD-KEYS-UNIT VERIFY: PASS - ${n}/${EXPECTED}` : `BOARD-KEYS-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
