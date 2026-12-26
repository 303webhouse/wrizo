// SHE ASKS FOR IT BY ITS EVERYDAY NAME, BROWSERLESS (PRESETS-B; Fable, Dec 26, 7:54 am: brief-ask-for-it-dec26.md, slice A). What stands first in Find or Do for what she types, from where she is.
//   K1  her presets answer to their own search words, by Fable's rank: a Page preset whose word is exactly it, then names, then a Board's or a Plan's word, then a word that begins with it
//   K2  the new everyday words find their preset
//   K3  the rank's edges: four letters for a word begun, two letters nothing, "a", "an", "the", "my" let go, ties in the list's own order; K3b at most four rows
//   K4  "mla", "apa", "chicago" offer one paper each: Class Essay in MLA, Academic Research in APA and in Chicago, on any Page and on none
//   K5  Style Guide and Abstract stand on a paper, and nowhere else; K5b the guide she named is the one lit
//   K6  the tools' new words find them ("justify" is Export's: Fable, 8:08 am)
//   K7  a Class Essay in MLA has its Heading Block (Fable, 8:08 am)
// Run: node scripts/harness/ask-for-it-dec26-unit.mjs (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
let failed = 0, total = 0;
// SUPERSEDED (PRESETS-B, Dec 26: K8 added). As it stood:
//> const EXPECTED = 9;
const EXPECTED = 10;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 900)}`}`); };

// the store is not asked anything here: whatever the list reaches for answers empty
const stubs = { name: 'stubs', setup(b) {
  b.onResolve({ filter: /store\/(persistence|deskLexicon)$/ }, (a) => ({ path: /persistence$/.test(a.path) ? 'p' : 'd', namespace: 's' }));
  b.onLoad({ filter: /.*/, namespace: 's' }, (a) => ({ contents: a.path === 'd' ? 'module.exports = { deskTerm: (k) => k, useDeskLexicon: () => ({}) };' : 'module.exports = { getJournalEntries: () => [], getJournalEntry: () => null, getProject: () => null, getSystemKind: () => null };', loader: 'js' }));
} };
const load = async (entry) => {
  const r = await build({ plugins: [stubs], stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' } });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};

try {
  const M = await load("export { newList } from './reorg/newWindow/newList'; export { presetFinds } from './reorg/find/findPresets'; export { FIND_TOOLS, nearTool } from './reorg/find/findTools'; export { opensHere } from './reorg/find/findHere'; export { CANONICAL_CHROME } from './store/lexicon/canonical/chrome'; export { CANONICAL_DECKS } from './store/lexicon/canonical/decks'; export { CANONICAL_SETTINGS } from './store/lexicon/canonical/settings'; export { ONE_WORD_ROWS } from './store/lexicon/overrides/oneWords'; export { PRESETS, presetParts } from './reorg/docKinds';");
  const P = await load("export * from './reorg/find/findPapers';").catch(() => ({}));
  const words = { ...M.CANONICAL_CHROME, ...M.CANONICAL_DECKS, ...M.CANONICAL_SETTINGS };
  for (const [k, v] of Object.entries(M.ONE_WORD_ROWS)) if (typeof v === 'string') words[k] = v;
  const items = M.newList((k) => words[k] ?? k);

  const page = (type) => ({ e: { id: 'p', pageType: 'manuscript', text: 'x' }, type });
  const WHERE = { shelf: { e: null, type: null }, essay: page('paper'), article: page('article'), story: page('story'), plain: page(null), board: { e: { id: 'b', pageType: 'board', text: 'Ideas', boxes: [] }, type: null } };
  // what the box lists when nothing of hers answers: the tools, then a paper in her style, then the presets (as FindOrDo.tsx puts them)
  const rows = (typed, where) => {
    const word = typed.trim().toLowerCase(), { e, type } = WHERE[where];
    const near = (x) => M.nearTool(words[x.word] ?? '', x.everyday, word);
    const tools = word.length < 2 ? [] : M.FIND_TOOLS.flatMap((x) => { const n = near(x); return n === null ? [] : [{ x, n }]; }).sort((a, b) => a.n - b.n).filter(({ n }, _i, all) => n < 4 || all[0].n >= 4).map(({ x }) => x).filter((x) => M.opensHere(x, e, false, type)).slice(0, 6).map((x) => `tool:${x.id}`);
    const asked = P.paperAsked ? P.paperAsked(word) : null;
    return [...tools, ...(asked ? [`paper:${asked}`] : []), ...M.presetFinds(items, word).map((x) => `${x.kind}:${x.id}`)];
  };
  const firstPreset = (all) => all.find((r) => /^(preset|structure|deck):/.test(r)) ?? null;
  /** Each row of a table: what she types, where she is, what must stand first of its kind. */
  const miss = (table) => table.flatMap(([typed, where, want]) => {
    const all = rows(typed, where), kind = want.split(':')[0];
    const got = kind === 'tool' ? all[0] ?? null : kind === 'paper' ? all.find((r) => !r.startsWith('tool:')) ?? null : kind === 'none' ? (all.length ? all.join(' ') : 'none') : kind === 'has' ? (all.includes(want.slice(4)) ? want : all.join(' ')) : kind === 'nopreset' ? firstPreset(all) ?? 'nopreset' : firstPreset(all);
    return got === want ? [] : [`${typed} (${where}): ${got}, not ${want}`];
  });
  const check = (name, table) => { const bad = miss(table); ok(`${name} (${table.length} asks)`, bad.length === 0, bad); };

  check('K1 her presets answer to their own words, in Fable\'s rank', [
    ['homework', 'shelf', 'preset:class-essay'], ['school essay', 'shelf', 'preset:class-essay'], ['research paper', 'shelf', 'preset:academic-research'], ['research paper', 'essay', 'preset:academic-research'],
    ['book', 'shelf', 'preset:novel'], ['story', 'shelf', 'preset:short-story'], ['novel', 'shelf', 'preset:novel'], ['movie', 'shelf', 'preset:screenplay-feature'], ['poetry', 'shelf', 'preset:poem'],
    ['manga', 'shelf', 'deck:visual-manga'], ['comic', 'shelf', 'deck:visual-comic'], ['home', 'shelf', 'preset:class-essay'],
  ]);
  check('K2 the new everyday words find their preset', [
    ['term paper', 'shelf', 'preset:academic-research'], ['essay for class', 'shelf', 'preset:academic-research'], ['college paper', 'shelf', 'preset:academic-research'], ['science paper', 'shelf', 'preset:academic-research'], ['journal article', 'shelf', 'preset:academic-research'],
    ['high school essay', 'shelf', 'preset:class-essay'], ['english paper', 'shelf', 'preset:class-essay'], ['five paragraphs', 'shelf', 'preset:class-essay'],
    ['my book', 'shelf', 'preset:novel'], ['write a book', 'shelf', 'preset:novel'], ['long story', 'shelf', 'preset:novel'], ['write a story', 'shelf', 'preset:short-story'],
    ['website post', 'shelf', 'preset:blog-post'], ['web page text', 'shelf', 'preset:blog-post'], ['essay for the web', 'shelf', 'preset:blog-post'], ['letter for a job', 'shelf', 'preset:cover-letter'], ['my life', 'shelf', 'preset:memoir'],
    ['film', 'shelf', 'preset:screenplay-feature'], ['write a movie', 'shelf', 'preset:screenplay-feature'], ['play', 'shelf', 'preset:stage-play'], ['theater', 'shelf', 'preset:stage-play'], ['theatre', 'shelf', 'preset:stage-play'], ['drama', 'shelf', 'preset:stage-play'],
    ['guide', 'shelf', 'preset:how-to-guide'], ['instructions for', 'shelf', 'preset:how-to-guide'],
  ]);
  const four = rows('essay', 'shelf').filter((r) => /^(preset|structure|deck):/.test(r));
  check('K3 the rank\'s edges', [
    ['hom', 'shelf', 'nopreset'], ['no', 'shelf', 'nopreset'], ['a novel', 'shelf', 'preset:novel'], ['the memoir', 'shelf', 'preset:memoir'], ['make a novel', 'shelf', 'preset:novel'], ['an op-ed', 'shelf', 'preset:op-ed'],
    ['comics', 'shelf', 'deck:visual-comic'], ['comic book', 'shelf', 'deck:visual-comic'], ['graphic novel', 'shelf', 'deck:visual-comic'], ['graphic n', 'shelf', 'deck:visual-comic'], ['webcomic', 'shelf', 'deck:visual-scroll'],
  ]);
  ok('K3b "essay" gives four rows and no more', four.length === 4, four);

  check('K4 a paper in the style she names, from anywhere', [
    ['mla', 'shelf', 'paper:mla'], ['apa', 'shelf', 'paper:apa'], ['chicago', 'shelf', 'paper:chicago'], ['mla paper', 'shelf', 'paper:mla'], ['apa format', 'shelf', 'paper:apa'], ['mla essay', 'shelf', 'paper:mla'], ['new mla essay', 'shelf', 'paper:mla'],
    ['mla', 'story', 'paper:mla'], ['mla', 'essay', 'paper:mla'], ['mla', 'essay', 'tool:styleguide'], ['mlax', 'shelf', 'none'],
  ]);
  check('K5 Style Guide and Abstract on a paper, and nowhere else', [
    ['style guide', 'essay', 'tool:styleguide'], ['style guide', 'article', 'tool:styleguide'], ['mla', 'article', 'tool:styleguide'], ['apa', 'essay', 'tool:styleguide'], ['chicago', 'essay', 'tool:styleguide'], ['turabian', 'essay', 'tool:styleguide'],
    ['citation style', 'essay', 'tool:styleguide'], ['format my paper', 'essay', 'tool:styleguide'], ['abstract', 'essay', 'tool:abstract'],
    ['style guide', 'story', 'none'], ['style guide', 'board', 'none'], ['style guide', 'shelf', 'none'], ['abstract', 'article', 'none'], ['abstract', 'story', 'none'],
  ]);
  const lit = P.guideAsked ? { mla: P.guideAsked('mla'), apa: P.guideAsked('apa format'), tur: P.guideAsked('turabian'), ap: P.guideAsked('ap style'), none: P.guideAsked('style guide'), paper: P.guideAsked('paper format') } : null;
  ok('K5b the style she named is the one lit, else hers', JSON.stringify(lit) === JSON.stringify({ mla: 'mla', apa: 'apa', tur: 'chicago', ap: 'ap', none: null, paper: null }), lit);

  check('K6 the tools\' new words find them', [
    ['double spaced', 'essay', 'tool:spacing'], ['single spaced', 'essay', 'tool:spacing'], ['one and a half', 'essay', 'tool:spacing'], ['1.5', 'essay', 'tool:spacing'],
    ['times new roman', 'essay', 'tool:typeface'], ['times', 'essay', 'tool:typeface'], ['arial', 'essay', 'tool:typeface'], ['courier', 'essay', 'tool:typeface'], ['garamond', 'essay', 'tool:typeface'], ['serif', 'essay', 'tool:typeface'],
    // SUPERSEDED (PRESETS-B, Dec 26, 8:08 am: Fable, "my own table was wrong in one row": justified text is in the Export window). As it stood:
    //> ['justify', 'essay', 'has:tool:center'], ['justified', 'essay', 'has:tool:center'], ['right align', 'essay', 'tool:center'], ['left align', 'essay', 'tool:center'],
    ['justify', 'essay', 'tool:export'], ['justified', 'essay', 'tool:export'], ['justified text', 'essay', 'tool:export'], ['right align', 'essay', 'tool:center'], ['left align', 'essay', 'tool:center'],
    ['photo', 'essay', 'tool:figures'], ['photograph', 'essay', 'tool:figures'], ['photograph', 'board', 'tool:board-picture'], ['special characters', 'essay', 'tool:symbols'], ['accents', 'essay', 'tool:symbols'],
    ['brainstorm', 'essay', 'tool:mode-freewrite'], ['morning pages', 'essay', 'tool:mode-freewrite'], ['pomodoro', 'essay', 'tool:goal'], ['diary', 'shelf', 'tool:page'], ['journal entry', 'shelf', 'tool:page'],
  ]);

  // THE EVERYDAY TEN (slice B): each by its name and by every word on the load sheet ("job application" is a Cover Letter's too, and it stands first)
  check('K8 the everyday ten answer to their names and their words', [["speech", "shelf", "preset:speech"], ["talk", "shelf", "preset:speech"], ["remarks", "shelf", "preset:speech"], ["keynote", "shelf", "preset:speech"], ["address", "shelf", "preset:speech"], ["graduation speech", "shelf", "preset:speech"], ["commencement", "shelf", "preset:speech"], ["presentation", "shelf", "preset:speech"], ["toast", "shelf", "preset:toast"], ["wedding speech", "shelf", "preset:toast"], ["wedding toast", "shelf", "preset:toast"], ["best man", "shelf", "preset:toast"], ["maid of honor", "shelf", "preset:toast"], ["birthday speech", "shelf", "preset:toast"], ["anniversary", "shelf", "preset:toast"], ["retirement speech", "shelf", "preset:toast"], ["eulogy", "shelf", "preset:eulogy"], ["funeral", "shelf", "preset:eulogy"], ["funeral speech", "shelf", "preset:eulogy"], ["memorial", "shelf", "preset:eulogy"], ["tribute", "shelf", "preset:eulogy"], ["in memory of", "shelf", "preset:eulogy"], ["letter", "shelf", "preset:letter"], ["dear", "shelf", "preset:letter"], ["complaint letter", "shelf", "preset:letter"], ["thank you letter", "shelf", "preset:letter"], ["resignation", "shelf", "preset:letter"], ["recommendation letter", "shelf", "preset:letter"], ["love letter", "shelf", "preset:letter"], ["recipe", "shelf", "preset:recipe"], ["cooking", "shelf", "preset:recipe"], ["cookbook", "shelf", "preset:recipe"], ["baking", "shelf", "preset:recipe"], ["dish", "shelf", "preset:recipe"], ["song", "shelf", "preset:song"], ["lyrics", "shelf", "preset:song"], ["song lyrics", "shelf", "preset:song"], ["songwriting", "shelf", "preset:song"], ["hymn", "shelf", "preset:song"], ["rap", "shelf", "preset:song"], ["ballad", "shelf", "preset:song"], ["resume", "shelf", "preset:resume"], ["cv", "shelf", "preset:resume"], ["résumé", "shelf", "preset:resume"], ["curriculum vitae", "shelf", "preset:resume"], ["work history", "shelf", "preset:resume"], ["personal statement", "shelf", "preset:personal-statement"], ["college essay", "shelf", "preset:personal-statement"], ["application essay", "shelf", "preset:personal-statement"], ["admissions essay", "shelf", "preset:personal-statement"], ["statement of purpose", "shelf", "preset:personal-statement"], ["scholarship essay", "shelf", "preset:personal-statement"], ["book review", "shelf", "preset:book-review"], ["book report", "shelf", "preset:book-review"], ["review", "shelf", "preset:book-review"], ["film review", "shelf", "preset:book-review"], ["movie review", "shelf", "preset:book-review"], ["fan fiction", "shelf", "preset:fan-fiction"], ["fanfic", "shelf", "preset:fan-fiction"], ["fanfiction", "shelf", "preset:fan-fiction"], ["fic", "shelf", "preset:fan-fiction"], ["alternate universe", "shelf", "preset:fan-fiction"], ["crossover", "shelf", "preset:fan-fiction"]]);

  const essay = M.PRESETS.find((p) => p.id === 'class-essay');
  const lists = { mla: M.presetParts(essay, 'mla'), none: M.presetParts(essay, 'none') };
  ok('K7 a Class Essay in MLA has a Heading Block, then its five, then the sources; without MLA it is as it was', JSON.stringify(lists.mla) === JSON.stringify(['Heading Block', 'Introduction', 'Body 1', 'Body 2', 'Body 3', 'Conclusion', 'Works Cited']) && JSON.stringify(lists.none) === JSON.stringify(['Introduction', 'Body 1', 'Body 2', 'Body 3', 'Conclusion', 'Sources']), lists);
} catch (e) {
  failed += 1;
  console.log(`FAIL  the check itself stopped  ${String(e && e.stack || e).slice(0, 700)}`);
}

const all = failed === 0 && total === EXPECTED;
console.log(all ? `ASK-FOR-IT-DEC26 VERIFY: PASS (${total} checks)` : `ASK-FOR-IT-DEC26 VERIFY: FAIL - ${failed} failed, ${total}/${EXPECTED} ran`);
process.exit(all ? 0 : 1);
