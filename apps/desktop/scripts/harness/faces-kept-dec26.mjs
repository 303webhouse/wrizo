// FACES, WHAT IS KEPT (INK; Fable's cast\brief.md, sections 5 and 7); no browser.
//   KF1  a kept face is drawn as the one she saw: six hundred throws, every line of the drawing the same
//   KF2  only the names of the parts, the age, the build and the mood are written
//   KF3  every reader that passes a Silhouette by passes a face by; what is not a face is none
//   KF4  their note in a Folder of Notes says the face, and it comes back the same
// Run: node scripts/harness/faces-kept-dec26.mjs (from apps/desktop). Browserless.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "export { faceValue, faceOf, isKept, keptOf } from './store/keptPerson'; export { roll, toSVG, KIT } from './studio/faces/cast.js'; export { faceLines, faceOfNote } from './store/worldFolder';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${JSON.stringify(got).slice(0, 900)}`}`); };
const throws = [];
for (let s = 0; s < 600; s++) {
  const held = s % 5 === 0 ? { extras: [F.KIT.extras[1 + (s % (F.KIT.extras.length - 1))].id], mood: F.KIT.mood[s % F.KIT.mood.length].id } : s % 7 === 0 ? { age: (s % 100) / 100, weight: ((s % 21) - 10) / 10 } : {};
  throws.push(F.roll(s * 13 + 1, held));
}
const stored = (w) => JSON.parse(JSON.stringify(F.faceValue(w)));
const other = throws.filter((w) => F.toSVG(F.faceOf(stored(w))) !== F.toSVG(w));
ok('KF1: a kept face is drawn as the one she saw (600 throws)', other.length === 0, { n: other.length, first: other[0] });
const NAMES = ['v', 'head', 'hair', 'hairInk', 'beard', 'brows', 'eyes', 'iris', 'nose', 'mouth', 'ear', 'skin', 'coat', 'mood', 'extras', 'age', 'weight'];
const junk = stored({ ...throws[0], seed: 41, light: 'noir', hand: 'lino', picture: 'data:...', held: {} });
ok('KF2: only the names of the parts, the age, the build and the mood are written', junk.e === '' && Object.keys(junk).join() === 'e,face' && Object.keys(junk.face).every((k) => NAMES.includes(k)), junk);
const v = stored(throws[1]);
ok('KF3: passed by as a Silhouette is; what is not a face is none', F.isKept(v) && F.keptOf(v) === null && !!F.faceOf(v) && [null, 'words', { e: 'b' }, { e: '', face: {} }, { e: '', face: { v: 2, head: 'square' } }, { e: '', face: { v: 1 } }].every((x) => F.faceOf(x) === null), { v });
const lost = throws.filter((w) => { const kept = stored(w), note = `---\n${F.faceLines(kept, []).join('\n')}\n---\n\nA person.\n`; return JSON.stringify(F.faceOfNote(note)) !== JSON.stringify(kept); });
ok('KF4: their note says the face, and it comes back the same', lost.length === 0 && F.faceOfNote('---\nFace:\n  - "like a hawk"\n---\n') === null, { n: lost.length, first: lost[0] && F.faceLines(stored(lost[0]), []) });
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-KEPT VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-KEPT VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
