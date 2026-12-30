// A KIND SHE CALLS "CHARACTER" IS A PERSON, TO EVERY READER, BROWSERLESS (PRESETS-B; Fable, Dec 27, 3:28 am: "all of them ask that one function").
//   C1  her Character Card opens with a face, is asked what a person is asked, and stands among the people a script names
//   C2  the family chart and the story bible count her Character
//   C3  Who's Missing? and Interview take her Character Card, and a Board with a Character's portrait goes out as a cast
//   C4  a kind of hers that is neither (an Animal) stays what it is
// VERIFY: the verdict line at the foot (CHARACTER-UNIT-DEC27 VERIFY). Run: node scripts/harness/character-unit-dec27.mjs   (from apps/desktop; Actions or the box)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const J = JSON.stringify;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const results = [];
const ok = (name, pass, detail) => results.push({ name, pass: !!pass, detail });
const EXPECTED = 4;

try {
  const vites = { name: 'vites', setup(b) { b.onResolve({ filter: /\?(worker|url|raw|inline)/ }, (a) => ({ path: a.path, namespace: 'vites' })); b.onLoad({ filter: /.*/, namespace: 'vites' }, () => ({ contents: 'export default function none() {}', loader: 'js' })); } };
  const r = await build({ plugins: [vites], stdin: { contents: [
    "export { withKind } from './store/cardKinds';", "export { askedKind } from './store/leftOpen';", "export { peopleOn } from './store/scriptWho';", "export { holdsCast } from './store/boardGoesOut';",
    "export { peopleChart } from './store/peopleChart';", "export { kindedCards } from './store/storyBible';", "export { personCards, isPersonCard } from './store/questionsSend';", "export { faceKind } from './reorg/CardFields';", "export { faceValue } from './store/keptPerson';",
  ].join(' '), resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', jsx: 'automatic', nodePaths: [join(DESKTOP, 'node_modules')], loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty' } });
  const T = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  const at = '2026-12-27T00:00:00.000Z', say = (k) => (k === 'peopleKindPerson' ? 'Person' : k === 'eventKind' ? 'Event' : k);
  const card = (id, kind, name, more = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: `${name}\n`, cardKind: kind, updatedAt: at, ...more });
  const FACE = T.faceValue({ head: 'oval', extras: [] });   // a face she kept, as the app keeps one (this check gave a picture's name before, which is no face: Fable, Dec 30)
  const board = (kindName) => T.withKind([], { id: 'k-hers', name: kindName }, at).concat([card('c1', 'k-hers', 'Nora Vale', { fields: { portrait: FACE } })]);
  const hers = board('Character'), c = hers.find((b) => b.id === 'c1'), other = board('Animal'), o = other.find((b) => b.id === 'c1');

  ok('C1 her Character Card opens with a face, is asked as a person, and is among the people a script names', T.faceKind(hers, c) === 'person' && T.askedKind(hers, c) === 'person' && J(T.peopleOn([{ boxes: hers }])) === J(['Nora Vale']), { face: T.faceKind(hers, c), asked: T.askedKind(hers, c), on: T.peopleOn([{ boxes: hers }]) });

  const chart = T.peopleChart(hers, 'b1'), bible = T.kindedCards({ id: 'b1', boxes: hers });
  const inChart = chart.noParent.includes('c1');   // (a person with no link yet stands in no row: she is under "No Parent Yet")
  ok('C2 the family chart and the story bible count her Character', inChart && bible.length === 1 && bible[0].kind === 'person', { noParent: chart.noParent, inChart, bible: bible.map((x) => x.kind) });

  const sent = T.personCards(hers, say, () => null), goes = T.holdsCast({ boxes: hers });
  ok('C3 Who\'s Missing? and Interview take her Character Card, and a Board with a Character\'s portrait goes out as a cast', sent.length === 1 && T.isPersonCard(hers, c, say) && goes === true, { sent: sent.map((x) => x.title), goes });

  ok('C4 a kind of hers that is neither stays what it is', T.faceKind(other, o) === null && T.askedKind(other, o) === null && T.peopleOn([{ boxes: other }]).length === 0 && T.personCards(other, say, () => null).length === 0, null);
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 700)); }

const fails = results.filter((r) => !r.pass).length, bad = fails || results.length !== EXPECTED;
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.pass || r.detail == null ? '' : `  -- ${J(r.detail).slice(0, 900)}`}`);
console.log(`\nCHARACTER-UNIT-DEC27 VERIFY: ${bad ? `FAIL - ${fails}/${results.length} failed (expected ${EXPECTED})` : `PASS - ${results.length}/${results.length}`}`);
process.exitCode = bad ? 1 : 0;
