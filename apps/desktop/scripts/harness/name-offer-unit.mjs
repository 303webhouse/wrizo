// LINKING A NAME AS SHE TYPES, THE PURE HALF (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md B). Browserless: the real store/nameOffer.ts bundled with esbuild.
// Which Cards the words at her caret name, by the app's one way of finding a name (store/storyNames.ts `findNames`). Nothing is read from the store and nothing is written.
//   N1  the word before her caret, which is all a key looks at
//   N2  a whole name is found; a part of a name is not
//   N3  Also Called counts
//   N4  where her Card writes a capital the words must too (a Card called Will does not take "the will")
//   N5  "'s", a stop, a closing quote and a leading "The" don't hide a name
//   N6  the longer name wins where two overlap
//   N7  only a Card with a kind; a Source Card is left out, and a Card with none
//   N8  two Cards of one name both come back, the one whose own name it is first
//   N9  only the line her caret is on
//   N10 the offer's words: the name, its kind and its Board
//   N11 a key is cheap with 2,000 Cards (the middle of five runs of a thousand keys under 20 ms)
//
// Run:  node apps/desktop/scripts/harness/name-offer-unit.mjs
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
const WANT = 11;
if (!fs.existsSync(path.join(SRC, 'store', 'nameOffer.ts'))) {
  console.log('FAIL  src/store/nameOffer.ts does not exist yet\n\nNAME-OFFER-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/nameOffer';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields: [{ id: 'alsocalled', name: 'Also Called', type: 'text' }] } });
const card = (id, text, kind, extra = {}) => ({ id, kind: 'text', x: 0, y: 0, w: 0.2, h: 0.1, z: 1, text, ...(kind ? { cardKind: kind } : {}), ...extra });
const PEOPLE = { id: 'b1', name: 'People', boxes: [def('person', 'Person'), card('maren', 'Maren Oake\nKeeps the harbour.', 'person', { fields: { alsocalled: 'Harbourmistress' } }), card('will', 'Will', 'person'), card('oake', 'Oake', 'person'), card('loose', 'Nobody Kind', ''), card('src', 'The Ledger', 'source')] };
const PLACES = { id: 'b2', name: 'Places', boxes: [def('studio-place', 'Place'), card('inn', 'The Salt Inn', 'studio-place'), card('maren2', 'Maren Oake\nA boat.', 'studio-place')] };
const ix = m.offerIndex([PEOPLE, PLACES]);
const ids = (r) => (r ? r.cards.map((c) => c.card) : []);
const at = (s) => m.namedAtCaret(ix, s);
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.message || e)); } };

run('N1 the word before her caret', () => {
  const got = [m.lastWord('and Maren'), m.lastWord('Maren. '), m.lastWord('Jonah’s'), m.lastWord('Maren\n'), m.lastWord(''), m.lastWord('“Where is Inn?”')];
  return [J(got) === J(['maren', 'maren', 'jonah', '', '', 'inn']), J(got)];
});
run('N2 a whole name is found; a part of one is not', () => {
  const got = [ids(at('She saw Maren Oake')), ids(at('She saw Maren'))];
  return [got[0].includes('maren') && got[1].length === 0, J(got)];
});
run('N3 Also Called counts', () => { const got = ids(at('Ask the Harbourmistress')); return [J(got) === J(['maren']), J(got)]; });
run('N4 a capital on her Card asks for one', () => { const got = [ids(at('the will')), ids(at('Ask Will'))]; return [got[0].length === 0 && J(got[1]) === J(['will']), J(got)]; });
run('N5 "\'s", a stop, a quote and "The" do not hide a name', () => {
  const got = [ids(at('the Salt Inn')), ids(at('Salt Inn. ')), ids(at('“Go to the Salt Inn.”')), ids(at('That is Will’s')), ids(at('Will, '))];
  return [got.every((g) => g.length === 1), J(got)];
});
run('N6 the longer name wins', () => { const got = ids(at('and Maren Oake')); return [!got.includes('oake') && got.includes('maren'), J(got)]; });
run('N7 only a Card with a kind, and no Source Card', () => { const got = [ids(at('Nobody Kind')), ids(at('in The Ledger'))]; return [got[0].length === 0 && got[1].length === 0, J(got)]; });
run('N8 two Cards of one name both come back', () => { const got = ids(at('Maren Oake')); return [J(got) === J(['maren', 'maren2']), J(got)]; });
run('N9 only the line her caret is on', () => { const got = [ids(at('Maren Oake\nand then')), ids(at('and then\nMaren Oake'))]; return [got[0].length === 0 && got[1].length === 2, J(got)]; });
run('N10 the name, its kind and its Board', () => { const c = at('the Salt Inn').cards[0]; return [c.name === 'The Salt Inn' && c.kind === 'Place' && c.boardName === 'Places' && c.board === 'b2', J(c)]; });
run('N11 a key is cheap with 2,000 Cards', () => {
  const many = { id: 'b9', name: 'Many', boxes: [def('person', 'Person'), ...Array.from({ length: 2000 }, (_, i) => card(`c${i}`, `Person${i} Family${i % 50}`, 'person'))] };
  const big = m.offerIndex([many]);
  const times = [];
  for (let r = 0; r < 5; r += 1) { const from = performance.now(); for (let k = 0; k < 1000; k += 1) m.mayName(big, 'and then the tide came in under the quay'); times.push(performance.now() - from); }
  const mid = times.sort((a, b) => a - b)[2];
  return [mid < 20 && m.mayName(big, 'Person7 Family7') === true, `${mid.toFixed(2)} ms for a thousand keys`];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nNAME-OFFER-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
