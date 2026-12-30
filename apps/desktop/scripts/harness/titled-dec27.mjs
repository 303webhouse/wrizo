// WHAT TAKES HER TITLE, AND WHAT IS ONLY A COUNT, BROWSERLESS (PRESETS-B; Fable, Dec 27, 4:21 and 4:31 am, out of the walk "every preset, out of the door").
//   T1  a FAQ's "Question 1", Linked Stories' "Story 1" and a Memoir in Essays' "Essay 2" take her title: her first words there are its heading; a Resume's first Section too (her name)
//   T2  a Page of her own with one "Story 1", and a Short Story's "Part 1", take no title
//   T3  names that are only numbers stay out of a file (a Short Story's Parts, a Podcast's Segments, Story, Essay); "Chapter 1", "Part One" and "Verse 2" print
//   T4  a file sets a Short Story's, a Lyric Essay's, a Collage Essay's and a Podcast's Sections apart, and no other's
//   T5  a contents calls such a Section by her title, and leaves out a working name that has none
//   T6  As a Submission takes the words of a Section whose name stays hers (it dropped them: a Personal Essay went out empty)
// VERIFY: the verdict line at the foot (TITLED-DEC27 VERIFY). Run: node scripts/harness/titled-dec27.mjs   (from apps/desktop)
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
const EXPECTED = 6;

try {
  // (submissionOut brings the writers of files with it: their workers and font addresses are vite's to load, and nothing here runs them)
  const vites = { name: 'vites', setup(b) { b.onResolve({ filter: /\?(worker|url|raw|inline)/ }, (a) => ({ path: a.path, namespace: 'vites' })); b.onLoad({ filter: /.*/, namespace: 'vites' }, () => ({ contents: 'export default function none() {}', loader: 'js' })); } };
  const r = await build({ plugins: [vites], stdin: { contents: "export * as A from './reorg/sectionAsks'; export { PRESETS, presetParts } from './reorg/docKinds'; export { PRESET_TYPE } from './reorg/pageTypes'; export { contentsRows } from './store/builtSources'; export { submissionParts } from './reorg/submissionOut';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', jsx: 'automatic', nodePaths: [join(DESKTOP, 'node_modules')], loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty' } });
  const T = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  const names = (id) => T.presetParts(T.PRESETS.find((p) => p.id === id), 'none');
  const type = (id) => T.PRESET_TYPE[id] ?? null;
  const takes = (id, n) => !!T.A.takesHerTitle?.(names(id), type(id), n);
  const head = (id, n) => T.A.isHeadline(names(id), type(id), n);

  const t1 = [['faq', 'Question 1'], ['linked-stories', 'Story 1'], ['memoir-in-essays', 'Essay 2']].filter(([id, n]) => !takes(id, n) || !head(id, n)).map(([id, n]) => `${id}: ${n}`);
  ok('T1 a question, a story and an essay take her title, and a Resume\'s first words are her name, large', !t1.length && head('resume', 'Name and Contact') && !head('resume', 'Experience'), { t1, resume: head('resume', 'Name and Contact') });

  ok('T2 a Page of her own with one "Story 1", and a Short Story\'s "Part 1", take no title', !T.A.takesHerTitle?.(['Story 1'], null, 'Story 1') && !takes('short-story', 'Part 1') && !head('short-story', 'Part 1') && !head('novel', 'Chapter 1'), null);

  const hers = (id, more = []) => T.A.herNames([...names(id), ...more], type(id));
  const want = [['short-story', ['part 1', 'part 2', 'part 3']], ['linked-stories', ['story 1', 'story 5']], ['memoir-in-essays', ['essay 1', 'essay 6']], ['podcast-episode', ['segment 1', 'segment 3']]];
  const t3 = want.filter(([id, w]) => w.some((n) => !hers(id).has(n))).map(([id]) => `${id}: ${[...hers(id)].join(', ')}`);
  const printed = [['novel', 'chapter 1'], ['novella', 'part one'], ['song', 'verse 2'], ['podcast-episode', 'cold open']].filter(([id, n]) => hers(id).has(n)).map(([id, n]) => `${id}: ${n}`);
  ok('T3 names that are only numbers stay out of a file, a Part she adds too; "Chapter 1", "Part One" and "Verse 2" print', !t3.length && !printed.length && hers('short-story', ['Part 4']).has('part 4'), { t3, printed, fourth: [...hers('short-story', ['Part 4'])] });

  const apart = (id) => !!T.A.breaksBetween?.(names(id), type(id));
  const not = ['news-story', 'cover-letter', 'linked-stories', 'faq', 'novel'].filter(apart);
  ok('T4 a file sets a Short Story\'s, a Lyric Essay\'s, a Collage Essay\'s and a Podcast\'s Sections apart, and no other\'s', ['short-story', 'lyric-essay', 'collage-essay', 'podcast-episode'].every(apart) && !not.length && !T.A.breaksBetween?.(['Part 4', 'My Own'], null), { not });

  const rows = T.contentsRows('toc', [{ id: 'toc', name: 'Contents', level: 0 }, { id: 'a', name: 'Story 1', level: 0, unsaid: true, bare: true, listed: 'The Ferry' }, { id: 'b', name: 'Story 2', level: 0, unsaid: true, bare: true }, { id: 'c', name: 'Acknowledgments', level: 0 }]);
  ok('T5 a contents calls a Section by her title, and leaves out a count with none', J(rows.map((x) => x.name)) === J(['The Ferry', 'Acknowledgments']), rows);

  const went = T.submissionParts({ parts: [{ id: 'a', name: 'Section 1', unsaid: true, bare: true, html: 'x' }, { id: 'b', name: 'Map', bare: true, html: '' }, { id: 'c', name: 'Dedication', unsaid: true, bare: true, matter: 'dedication', html: 'x' }, { id: 'd', name: 'Chapter 1', html: 'x' }, { id: 'e', name: 'Front Matter', unsaid: true, bare: true, html: 'x' }] }, null).map((p) => p.id);
  ok('T6 As a Submission takes the words of a Section whose name stays hers, and still leaves a book\'s own pages, its Front Matter and a picture', J(went) === J(['a', 'd']), went);
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 700)); }

const fails = results.filter((r) => !r.pass).length, bad = fails || results.length !== EXPECTED;
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.pass || r.detail == null ? '' : `  -- ${J(r.detail).slice(0, 900)}`}`);
console.log(`\nTITLED-DEC27 VERIFY: ${bad ? `FAIL - ${fails}/${results.length} failed (expected ${EXPECTED})` : `PASS - ${results.length}/${results.length}`}`);
process.exitCode = bad ? 1 : 0;
