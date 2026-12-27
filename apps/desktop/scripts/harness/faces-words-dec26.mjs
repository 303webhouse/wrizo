// FACES, WHAT THE CARD SAYS (INK; Fable's cast\brief.md, section 4): forty sentences and more, ten of them traps; no browser. Each says what the first throw should take from it, and nothing besides.
//   FH1  every plain sentence gives exactly what it says
//   FH2  every trap gives nothing
//   FH3  nothing of anybody's skin or people, whatever is said
// Run: node scripts/harness/faces-words-dec26.mjs (from apps/desktop). Browserless.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "export * from './studio/faces/cardHints';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const J = (x) => JSON.stringify(x, Object.keys(x ?? {}).sort());
const checks = [], EXPECTED = 3;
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
const wrong = PLAIN.flatMap(([said, want]) => { const got = F.hintsOf(said); return J(got) === J(want) ? [] : [{ said, got, want }]; });
ok(`FH1: every plain sentence gives exactly what it says (${PLAIN.length})`, wrong.length === 0, wrong);
const caught = TRAPS.flatMap((said) => { const got = F.hintsOf(said); return Object.keys(got).length === 0 ? [] : [{ said, got }]; });
ok(`FH2: every trap gives nothing (${TRAPS.length})`, TRAPS.length >= 10 && PLAIN.length + TRAPS.length >= 40 && caught.length === 0, caught);
const skin = ['A dark woman from Lagos.', 'A pale Irishman called Sean.', 'Her skin is brown.', 'Yuki Tanaka, a Japanese chemist.', 'Black, proud, forty.'].map((s) => F.hintsOf(s));
ok('FH3: nothing of anybody\'s skin or people, whatever is said', skin.every((h) => h.skin === undefined && h.iris === undefined), skin);
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-WORDS VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-WORDS VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
