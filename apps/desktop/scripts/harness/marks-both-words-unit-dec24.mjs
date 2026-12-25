// HER TWO WORDINGS ON ONE COMMENT (MOBILE-B; Fable, Dec 24, 8:21 pm: "her words are never dropped. Keep both, one under the other, but only where the Comment was changed on both sides since the two last met; where
// one side stands as it was, the other's wording stands alone"). Browserless: the engine bundled and run.
//   U1  changed on both sides: both wordings, the older first, the same both ways round
//   U2  changed on one side: that wording alone, even where the other side's colour is newer (which stays)
//   U3  a second run changes nothing
//   U4  two long wordings are read back whole
//   U5  one side removes the Comment, the other rewrites it: the words stay
//   U6  with no record of when they met, the newer wins, as before; and the join through the settings carry says the same
//   M1  an engine that does not ask when they met turns U1 red
// Run:  node apps/desktop/scripts/harness/marks-both-words-unit-dec24.mjs   (a turn, or the Actions harness)
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const made = await build({ stdin: { contents: "export * from './store/marks'; export { carryPageSettings } from './store/carryPageSettings';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const code = made.outputFiles[0].text;
const load = (c) => import(`data:text/javascript;base64,${Buffer.from(c).toString('base64')}`);
const M = await load(code);

const T = (n) => new Date(Date.UTC(2026, 11, 24, 12, 0, n)).toISOString();
const TEXT = 'The tide turned at noon and nobody saw it.';
const mark = (note, at, c = 1) => ({ id: 'm1', q: 'tide turned', pre: 'The ', post: ' at noon', c, at, ...(note ? { note } : {}) });
const since = (met) => (id, note) => (id in met ? note !== met[id] : undefined);
const MET = since({ m1: 'first wording' });
const one = (M2, a, b, s = MET) => M2.mergeMarks([a], [b], TEXT, s)[0];

const phone = mark('from the phone', T(20)), desk = mark('from the desk', T(10));
const ab = one(M, phone, desk), ba = one(M, desk, phone);
ok('U1 changed on both sides: both, the older first, the same both ways round', ab.note === 'from the desk\nfrom the phone' && ba.note === ab.note && ab.at === ba.at && ab.at > T(20), [ab, ba]);
const recoloured = mark('first wording', T(30), 3), rewritten = mark('rewritten', T(10));
const two = one(M, rewritten, recoloured), twoBack = one(M, recoloured, rewritten);
ok('U2 changed on one side: that wording alone, and the newer colour stays', two.note === 'rewritten' && two.c === 3 && twoBack.note === 'rewritten' && twoBack.c === 3, [two, twoBack]);
const again = one(M, ab, desk), again2 = one(M, ab, phone), again3 = one(M, ab, ab);
ok('U3 a second run changes nothing', again.note === ab.note && again2.note === ab.note && again.at === ab.at && again3.note === ab.note && again3.at === ab.at, [again, again2]);
const long = one(M, mark('p'.repeat(500), T(20)), mark('d'.repeat(500), T(10)));
ok('U4 two long wordings are read back whole', M.readPageMarks([long])[0].note.length === 1001, M.readPageMarks([long])[0].note?.length);
const gone = one(M, mark('', T(40)), mark('kept words', T(10)));
ok('U5 one side removes the Comment, the other rewrites it: the words stay', gone.note === 'kept words', gone);
const none = M.mergeMarks([phone], [desk], TEXT)[0];
const carried = M.carryPageSettings({ pageSettings: { marks: [phone] }, text: TEXT }, { pageSettings: { marks: [desk] } }, MET);
ok('U6 with no record of when they met the newer wins; through the carry both are kept', none.note === 'from the phone' && carried?.marks?.[0]?.note === 'from the desk\nfrom the phone', [none.note, carried?.marks?.[0]?.note]);
const mutant = code.replace(/if \(since\) \{/, 'if (false) {');
const M2 = await load(mutant);
ok('M1 an engine that does not ask when they met turns U1 red', mutant !== code && one(M2, phone, desk).note !== 'from the desk\nfrom the phone', one(M2, phone, desk).note);

const failed = checks.filter((c) => !c).length + (checks.length === 7 ? 0 : 1);
console.log(`\nMARKS-BOTH-WORDS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
