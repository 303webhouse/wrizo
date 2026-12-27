// FACES, WHAT THE CARD SAYS (INK; Fable's cast\brief.md, section 4): forty sentences and more, ten of them traps; no browser. Each says what the first throw should take from it, and nothing besides.
//   FH1  every plain sentence gives exactly what it says
//   FH2  every trap gives nothing
//   FH3  nothing of anybody's skin or people, whatever is said
//   FH4  a man or a woman: by those words, or by he or she as the first line's own subject (Fable, Dec 26, 10:09 pm)
//   FH5  the first throw from such a Card is all men, or all women
// Run: node scripts/harness/faces-words-dec26.mjs (from apps/desktop). Browserless.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "import './people/cast.js'; export * from './studio/faces/cardHints'; export { walkNear, someone } from './studio/faces/walk'; export { KIT } from './people/cast.js'; export { RACK } from './people/more/deal-court.js'; export { RACK as DRAWING } from './people/more/deal-drawing.js'; export { LIFE } from './people/more/deal-everywhere.js'; export { WEAR } from './people/figure.js';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const J = (x) => JSON.stringify(x, Object.keys(x ?? {}).sort());
const checks = [], EXPECTED = 5;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${JSON.stringify(got).slice(0, 1500)}`}`); };
const A = F.ageFor;
const PLAIN = [
  ['A bald man of fifty.', { age: A(50), hair: 'bald' }],
  ['Marlowe, fifty, tired.', { age: A(50) }],
  ['She is a child.', { age: 0.05, head: 'child' }],
  ['An old woman who sells maps.', { age: A(72) }],
  ['He is old.', { age: A(72) }],
  ['Aged 34.', { age: A(34) }],
  ['A 23-year-old nurse.', { age: A(23) }],
  ['In her late sixties.', { age: A(68) }],
  ['A girl of ten.', { age: A(10), head: 'child' }],
  ['He is twelve years old.', { age: A(12), head: 'child' }],
  ['A teenager with braids.', { age: A(15), hair: 'braids' }],
  ['Middle-aged and heavyset.', { age: A(52), weight: 0.6 }],
  ['Young, thin, quick to anger.', { age: A(24), weight: -0.5 }],
  ['She has long red hair.', { hair: 'straight', hairInk: 'brick' }],
  ['Curly black hair.', { hair: 'waves', hairInk: 'black' }],
  ['A redhead.', { hairInk: 'brick' }],
  ['He is blond.', { hairInk: 'blond' }],
  ['Her hair is gray.', { hairInk: 'iron' }],
  ['Graying hair and a beard.', { hairInk: 'pepper', beard: 'full' }],
  ['Clean-shaven.', { beard: null }],
  ['A thick mustache.', { beard: 'mustache' }],
  ['Stubble on his chin.', { beard: 'stubble' }],
  ['She wears glasses.', { extras: ['glasses'] }],
  ['A scar across one cheek.', { extras: ['scar'] }],
  ['Wears an eye patch.', { extras: ['patch'] }],
  ['A man in a hat.', { extras: ['hat'] }],
  ['A headscarf, always.', { hair: 'scarf' }],
  ['He has horns.', { extras: ['horns'] }],
  ['A heavy man with a bald head.', { weight: 0.6, hair: 'bald' }],
  ['Skinny and sharp.', { weight: -0.5 }],
  ['A stout baker.', { weight: 0.6 }],
  ['White hair in a bob.', { hairInk: 'white', hair: 'bob' }],
  ["He's balding, with brass spectacles.", { hair: 'thin', extras: ['brass'] }],
];
const TRAPS = [
  'He was not bald.',
  "She keeps her mother's glasses in a drawer.",
  'His wife has red hair.',
  'They live in an old house.',
  'He has an old friend in Lyon.',
  'They raised their glasses to the new year.',
  'The walls are thin and the rain is heavy.',
  'She has a child.',
  "The fifty-year-old car won't start.",
  'He never wears a hat.',
  'At the drop of a hat he is gone.',
  'Ten men waited two hours.',
  'Bob Gray lives on Brown Street.',
];
const but = (h) => { const { sex, ...rest } = h; return rest; };   // a man or a woman is FH4's
const wrong = PLAIN.flatMap(([said, want]) => { const got = but(F.hintsOf(said)); return J(got) === J(want) ? [] : [{ said, got, want }]; });
ok(`FH1: every plain sentence gives exactly what it says (${PLAIN.length})`, wrong.length === 0, wrong);
const caught = TRAPS.flatMap((said) => { const got = but(F.hintsOf(said)); return Object.keys(got).length === 0 ? [] : [{ said, got }]; });
ok(`FH2: every trap gives nothing (${TRAPS.length})`, TRAPS.length >= 10 && PLAIN.length + TRAPS.length >= 40 && caught.length === 0, caught);
const skin = ['A dark woman from Lagos.', 'A pale Irishman called Sean.', 'Her skin is brown.', 'Yuki Tanaka, a Japanese chemist.', 'Black, proud, forty.'].map((s) => F.hintsOf(s));
ok('FH3: nothing of anybody\'s skin or people, whatever is said', skin.every((h) => h.skin === undefined && h.iris === undefined), skin);
const SEXES = [['A bald man of fifty.', 'm'], ['An old woman who sells maps.', 'w'], ['A girl of ten.', 'w'], ['A boy of ten.', 'm'], ['Marlowe\nShe keeps the bees.', 'w'], ['Marlowe\nHe keeps the bees.', 'm'], ["Marlowe\nHe's late.", 'm'], ['Marlowe. She sells maps.', 'w'], ['Marlowe\nThe bees know he is kind.', null], ['Marlowe\nThe baker.\nShe left.', null], ['His wife is a woman of means.', null], ['A man and a woman.', null], ['Not a woman to cross.', null], ['Marlowe\nThey keep the bees.', null]];
const missed = SEXES.flatMap(([said, want]) => { const got = F.hintsOf(said).sex ?? null; return got === want ? [] : [{ said, got, want }]; });
ok(`FH4: a man or a woman, by those words or by the first line's own he or she (${SEXES.length})`, missed.length === 0, missed);
const rows = (g, id) => F.KIT[g].find((o) => o.id === id)?.roll;
const deals = (g, id, s) => { const r = rows(g, id); return !r || typeof r === 'number' || (g === 'beard' && id === null) || (typeof r === 'string' ? r.includes(s) || (s === 'm' && r.includes('o')) : !!(r[s] || (s === 'm' && r.o))); };
// SUPERSEDED (INK, Dec 27: The Court deals hair and faces from its own tables (people/more/deal-court.js), so the kit's letters say nothing of those; a Card's man or woman gets the clothes of that rack).
// The former lines, verbatim:
//> const odd = ['w', 'm'].flatMap((sex) => [1, 500, 90000].flatMap((seed) => F.walkNear(seed, { sex }, {}, 12).filter((w) => w.head !== 'child' && !['head', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'beard'].every((g) => deals(g, w[g] ?? null, sex))).map((w) => ({ sex, seed, w }))));
//> ok('FH5: the first throw from such a Card is all men, or all women (72 thrown)', odd.length === 0, { n: odd.length, first: odd[0] });
// L131 (Fable, Dec 27, 4:31 am): The Drawing Room and Today from everywhere deal by racks of their own too, of the same shape (who for, the tops). The former line, verbatim:
//> const racked = new Set(F.RACK.flatMap((q) => q[3].split(' ')));
const RACKS = [...F.RACK, ...F.DRAWING, ...F.LIFE], racked = new Set(RACKS.flatMap((q) => q[3].split(' ')));
// SUPERSEDED (Today from everywhere and the newer worlds: a rack speaks only for the clothes of its own world). The former line, verbatim:
//> const theirs = (w, sex) => (racked.has(w.top) ? RACKS.some((q) => q[1].includes(sex) && q[3].split(' ').includes(w.top)) : ['head', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'beard'].every((g) => deals(g, w[g] ?? null, sex)));
// (a rack speaks for the clothes of its own world: a tie dealt from the first Today or Noir is lettered by the kit like the face)
const rackOf = (top) => { const row = [...F.WEAR.top, ...F.KIT.top].find((o) => o.id === top); return row?.world === 'court' ? F.RACK : row?.world === 'drawing' ? F.DRAWING : row?.rule === 'everywhere' ? F.LIFE : null; };
const theirs = (w, sex) => { const kind = [...F.WEAR.top, ...F.KIT.top].find((o) => o.id === w.top)?.kind; if (kind) return kind.includes(sex); const rack = rackOf(w.top); return rack ? rack.some((q) => q[1].includes(sex) && q[3].split(' ').includes(w.top)) : ['head', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'beard'].every((g) => deals(g, w[g] ?? null, sex)); };
const thrown = ['w', 'm'].flatMap((sex) => ['any', 'court'].flatMap((world) => [1, 500, 90000].flatMap((seed) => F.walkNear(seed, { sex }, {}, 12, world).map((w) => ({ sex, world, seed, w })))));
// and many from The Court alone: the clothes are dealt by whom the seed makes, and about one throw in two hundred fell to the other sex's rack
const many = ['w', 'm'].flatMap((sex) => Array.from({ length: 1500 }, (_, i) => ({ sex, world: 'court', seed: i + 1, w: F.someone(i + 1, {}, 'court', sex) })));
const odd = [...thrown, ...many].filter(({ sex, w }) => w.head !== 'child' && !theirs(w, sex));
ok(`FH5: the first throw from such a Card is all men, or all women, The Court's clothes with the rest (${thrown.length + many.length} thrown)`, thrown.length === 144 && many.length === 3000 && thrown.filter(({ w }) => racked.has(w.top)).length >= 72 && odd.length === 0, { n: odd.length, court: thrown.filter(({ w }) => racked.has(w.top)).length, first: odd[0] });
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-WORDS VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-WORDS VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
