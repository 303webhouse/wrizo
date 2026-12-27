// THE PROJECTS GUIDE, ITS PURE HALF (Nick's Nov 30 review section 11; Fable, Nov 30, 3:00 pm and 5:50 pm: "build from project-presets.md ... The first wave: the 14 types", "the Projects guide mirrors the Pages guide"). BROWSERLESS: no browser, no box turn.
// The real projectTypes.ts, projectGuide.ts, presetGuide.ts, docKinds.ts and planPresets.ts are transpiled and run; the decks' ids are read from their files. Each law is given a mutant that must LAND and turn its own check red.
//   WAVE     the 14 first-wave types, each with at most three Pages and three Boards
//   ARRIVES  what each type arrives with, Page by Page and Board by Board, as project-presets.md section 3 says
//   PIECES   every Pages preset, deck and structure a type uses is in the app
//   TILES    question 1 is Nick's six tiles, then "Something Else" adds Book, Screenplay, Grant or Pitch (Work Project and Game have no first-wave type)
//   PATHS    every answer path lands on a type that exists; an answer with no type in the app is not shown; a question left with one answer is skipped
//   PLAN     Serial's and Book Series' Plan cards are the Series Arc's, hung from the Story Bible; Screenplay's are the Fifteen Beats; Novel's are what question 3 lands on
//   PURE     the two modules read and write nothing
// Run: node scripts/harness/reorg-projects-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const J = (v) => JSON.stringify(v);
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const SRC = { types: rd('reorg/projects/projectTypes.ts'), guide: rd('reorg/projects/projectGuide.ts'), preset: rd('reorg/presetGuide.ts'), kinds: rd('reorg/docKinds.ts'), plans: rd('reorg/backMenu/planPresets.ts'), chrome: rd('store/lexicon/canonical/chrome.ts') };
const DECK_IDS = new Set(fs.readdirSync(new URL('../../src/decks/library/', import.meta.url)).flatMap((f) => { const m = /\n {2}id: '([a-z-]+)',/.exec(rd('decks/library/' + f)); return m ? [m[1]] : []; }));

const mods = (src) => {
  const kinds = load(src.kinds);
  const plans = load(src.plans);
  const preset = load(src.preset, { './docKinds': kinds, './backMenu/planPresets': plans });
  const types = load(src.types);
  const guide = load(src.guide, { '../presetGuide': preset, './projectTypes': types });
  return { kinds, plans, preset, types, guide };
};
// the canonical (Machina) word for a key: what the check compares names by
const word = (src, key) => { const m = new RegExp("\\n  " + key + ": '((?:[^'\\\\]|\\\\.)*)',").exec(src.chrome) || new RegExp('\\n  ' + key + ': "((?:[^"\\\\]|\\\\.)*)",').exec(src.chrome); return m ? m[1].replace(/\\'/g, "'") : `?${key}`; };

const WAVE = ['worldbuilding', 'research', 'research-paper', 'thesis', 'blog', 'newsletter', 'class-assignments', 'serial', 'book-series', 'art-collection', 'novel', 'memoir', 'screenplay', 'grant'];
const SECOND = ["investigation", "column", "course-i-teach", "tv-series", "show", "poetry-collection", "story-collection", "essay-collection", "nonfiction-book", "business-proposal", "book-proposal", "job-search", "work-project", "product-launch"];   // PRESETS-B, the second wave (Dec 1): read by reorg-wave2-types-unit.mjs
// SUPERSEDED (PRESETS-B, Dec 26: Fable, Dec 26, 10:28 and 11:25: Research, "Paper" makes a Term Paper, and the one with Methods and Results stands beside it as a Research Study). As it stood:
//> const ALL_TYPES = WAVE.concat(SECOND);
const ALL_TYPES = WAVE.concat(SECOND, ['term-paper']);
// [Pages as name(preset|sections), Boards as name(deck|cards)]
const ARRIVES = {
  worldbuilding: [['World Bible(The World|Rules|Peoples and Factions|Places|History|Open Questions)'], ['Worldbuilding(worldbuilding)', 'Character Study(character-study)', 'Timeline(timeline)']],
  research: [['Notes'], ['Narrow My Question(narrow-my-question)', 'Clippings']],
  'research-paper': [['Academic Research(academic-research)'], ['Literature Map(literature-map)', 'Narrow My Question(narrow-my-question)']],
  thesis: [['Thesis or Dissertation(thesis-or-dissertation)'], ['Thesis(thesis)', 'Literature Map(literature-map)']],
  blog: [['Post 1(blog-post)'], ['Story Ideas(story-ideas)']],
  newsletter: [['Issue 1(newsletter)'], ['Story Ideas(story-ideas)']],
  'class-assignments': [['Assignment 1(class-essay)', 'Class Notes'], ['Handouts']],
  serial: [['Episode 1', 'Story Bible(Premise|World|Cast|Timeline|Open Threads)'], ['Series Arc(series-arc)', 'Character Study(character-study)']],
  'book-series': [['Story Bible(Premise|World|Cast|Timeline|Open Threads)', 'Book One(novel)'], ['Series Arc(series-arc-books)', 'Character Study(character-study)']],
  'art-collection': [['Statement(What I Make|Why|How|This Collection)', 'List of Works'], ['Pieces', 'Sketches']],
  novel: [['Novel(novel)'], ['Character Study(character-study)']],
  memoir: [['Memoir(memoir)'], ['Timeline(timeline)', 'Memory Map(memory-map)']],
  screenplay: [['Feature(screenplay-feature)'], ['Fifteen Beats', 'Character Study(character-study)']],
  grant: [['Grant Application(grant-application)'], ['Grant(grant)', "Funder’s Guidelines"]],
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> grant: [['Grant Application(grant-application)'], ['Grant(grant)', "Funder's Guidelines"]],
};
// THE TERM PAPER (PRESETS-B, Dec 26): a Class Essay's Sections behind a Title Page, where a paper's style makes its own first page
ARRIVES['term-paper'] = [['Term Paper(class-essay)'], ['Narrow My Question(narrow-my-question)']];
const shapeOf = (src, m, t) => [
  t.pages.map((p) => { const name = p.name ? word(src, p.name) : (m.kinds.PRESETS.find((x) => x.id === p.preset) || {}).label; const with_ = p.preset || (p.sections || []).join('|'); return with_ ? `${name}(${with_})` : name; }),
  t.boards.map((b) => { const name = word(src, b.name); const with_ = b.deck || b.cards; return with_ ? `${name}(${with_})` : name; }),
];

const LAWS = {
  // PARKED (PRESETS-B, Dec 1, the second wave: the 14 Project types the sixteen presets and six decks unlock; Fable, Dec 1 8:52 pm). The original, verbatim:
  //>WAVE: (src) => { const m = mods(src); const ids = m.types.PROJECT_TYPES.map((t) => t.id); const big = m.types.PROJECT_TYPES.filter((t) => t.pages.length > 3 || t.boards.length > 3).map((t) => t.id); return [J(ids) === J(WAVE) && big.length === 0, J({ ids, big })]; },
  WAVE: (src) => { const m = mods(src); const ids = m.types.PROJECT_TYPES.map((t) => t.id); const big = m.types.PROJECT_TYPES.filter((t) => t.pages.length > 3 || t.boards.length > 3).map((t) => t.id); return [J(ids) === J(ALL_TYPES) && big.length === 0, J({ ids, big })]; },
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, Dec 26, 10:28 and 11:25: Research, "Paper" makes a Term Paper, and the one with Methods and Results stands beside it as a Research Study). As it stood:
  //> ARRIVES: (src) => { const m = mods(src); const wrong = WAVE.filter((id) => { const t = m.types.PROJECT_TYPES.find((x) => x.id === id); return !t || J(shapeOf(src, m, t)) !== J(ARRIVES[id]); }); return [wrong.length === 0, J(wrong.map((id) => { const t = m.types.PROJECT_TYPES.find((x) => x.id === id); return [id, t ? shapeOf(src, m, t) : null]; }).slice(0, 3))]; },
  ARRIVES: (src) => { const m = mods(src); const wrong = WAVE.concat(['term-paper']).filter((id) => { const t = m.types.PROJECT_TYPES.find((x) => x.id === id); return !t || J(shapeOf(src, m, t)) !== J(ARRIVES[id]); }); return [wrong.length === 0, J(wrong.map((id) => { const t = m.types.PROJECT_TYPES.find((x) => x.id === id); return [id, t ? shapeOf(src, m, t) : null]; }).slice(0, 3))]; },
  PIECES: (src) => {
    const m = mods(src); const bad = [];
    for (const t of m.types.PROJECT_TYPES) {
      for (const p of t.pages) if (p.preset && !m.kinds.PRESETS.some((x) => x.id === p.preset)) bad.push(`${t.id}:${p.preset}`);
      for (const b of t.boards) if (b.deck && !DECK_IDS.has(b.deck)) bad.push(`${t.id}:${b.deck}`);
      if (t.plan && t.plan.structure && !m.plans.PLAN_PRESETS.some((x) => x.id === t.plan.structure)) bad.push(`${t.id}:${t.plan.structure}`);
    }
    return [m.types.PROJECT_TYPES.length > 0 && bad.length === 0, J(bad)];
  },
  TILES: (src) => {
    const m = mods(src); const tree = m.guide.projectTree();
    const first = tree.answers.map((a) => word(src, a.word)), more = tree.more.map((a) => word(src, a.word));
    // PARKED (PRESETS-B, Dec 1, the second wave: the 14 Project types the sixteen presets and six decks unlock; Fable, Dec 1 8:52 pm). The original, verbatim:
    //>return [word(src, tree.word) === 'What Are You Starting?' && J(first) === J(['Worldbuilding', 'Research', 'Column or Blog', 'Class Assignments', 'Serial', 'Collection']) && J(more) === J(['Book', 'Screenplay', 'Grant or Pitch']), J({ first, more })];
    return [word(src, tree.word) === 'What Are You Starting?' && J(first) === J(['Worldbuilding', 'Research', 'Column or Blog', 'Class Assignments', 'Serial', 'Collection']) && J(more) === J(['Book', 'Screenplay', 'Grant or Pitch', 'Work Project']), J({ first, more })];
  },
  PATHS: (src) => {
    const m = mods(src); const all = m.preset.allPaths(m.preset.LIVE, m.guide.projectTree());
    // PARKED (PRESETS-B, Dec 1, the second wave: the 14 Project types the sixteen presets and six decks unlock; Fable, Dec 1 8:52 pm). The original, verbatim:
    //>const lost = all.filter((p) => !WAVE.includes(p.landing.project) || (p.landing.altProject && !WAVE.includes(p.landing.altProject)));
    const lost = all.filter((p) => !ALL_TYPES.includes(p.landing.project) || (p.landing.altProject && !ALL_TYPES.includes(p.landing.altProject)));
    const of = (path) => { const hit = all.find((p) => p.path.join('/') === path); return hit ? [hit.landing.project, hit.landing.altProject || null] : null; };
    const want = {
      // SUPERSEDED (PRESETS-B, Dec 26: Fable, Dec 26, 10:28 and 11:25: Research, "Paper" makes a Term Paper, and the one with Methods and Results stands beside it as a Research Study). As it stood:
      //> worldbuilding: ['worldbuilding', 'novel'], 'research/paper': ['research-paper', 'research'], 'research/thesis': ['thesis', 'research'], 'research/gathering': ['research', null],
      worldbuilding: ['worldbuilding', 'novel'], 'research/paper': ['term-paper', 'research'], 'research/study': ['research-paper', 'research'], 'research/thesis': ['thesis', 'research'], 'research/gathering': ['research', null],
      // PARKED (PRESETS-B, Dec 1, the second wave: the 14 Project types the sixteen presets and six decks unlock; Fable, Dec 1 8:52 pm). The original, verbatim:
      //>'column-blog/blog': ['blog', null], 'column-blog/newsletter': ['newsletter', 'blog'], class: ['class-assignments', 'research-paper'], 'serial/web': ['serial', null], 'serial/books': ['book-series', 'serial'],
      // SUPERSEDED (PRESETS-B, Dec 26: Fable, Dec 26, 10:28 and 11:25: Research, "Paper" makes a Term Paper, and the one with Methods and Results stands beside it as a Research Study). As it stood:
      //> 'column-blog/blog': ['blog', null], 'column-blog/newsletter': ['newsletter', 'blog'], 'class/taking': ['class-assignments', 'research-paper'], 'serial/web': ['serial', null], 'serial/books': ['book-series', 'serial'],
      'column-blog/blog': ['blog', null], 'column-blog/newsletter': ['newsletter', 'blog'], 'class/taking': ['class-assignments', 'term-paper'], 'serial/web': ['serial', null], 'serial/books': ['book-series', 'serial'],
      // PARKED (PRESETS-B, Dec 1, the second wave: the 14 Project types the sixteen presets and six decks unlock; Fable, Dec 1 8:52 pm). The original, verbatim:
      //>collection: ['art-collection', null], 'book/memoir': ['memoir', null], screenplay: ['screenplay', null], grant: ['grant', null],
      'collection/art': ['art-collection', null], 'book/memoir': ['memoir', 'book-proposal'], screenplay: ['screenplay', 'tv-series'], 'grant/grant': ['grant', null],
    };
    const wrong = Object.entries(want).filter(([path, w]) => J(of(path)) !== J(w)).map(([path]) => [path, of(path)]);
    // PARKED (PRESETS-B, Dec 1, the second wave: the 14 Project types the sixteen presets and six decks unlock; Fable, Dec 1 8:52 pm). The original, verbatim:
    //>const hidden = all.filter((p) => p.path.some((id) => ['reporting', 'column', 'teaching', 'tv', 'show', 'poems', 'stories', 'essays', 'nonfiction', 'picture', 'proposal', 'bookproposal', 'job', 'work', 'game'].includes(id))).map((p) => p.path.join('/'));
    const hidden = all.filter((p) => p.path.some((id) => ['picture', 'video', 'tabletop', 'game'].includes(id))).map((p) => p.path.join('/'));
    // PARKED (PRESETS-B, Dec 1, the second wave: the 14 Project types the sixteen presets and six decks unlock; Fable, Dec 1 8:52 pm). The original, verbatim:
    //>return [lost.length === 0 && wrong.length === 0 && hidden.length === 0 && all.length === 17, J({ n: all.length, lost: lost.map((p) => p.path.join('/')), wrong, hidden })];
    // SUPERSEDED (PRESETS-B, Dec 26: Research has a Term Paper and a Research Study now: one type more, one path more; Fable, Dec 26). As it stood:
    //> return [lost.length === 0 && wrong.length === 0 && hidden.length === 0 && all.length === 32, J({ n: all.length, lost: lost.map((p) => p.path.join('/')), wrong, hidden })];
    return [lost.length === 0 && wrong.length === 0 && hidden.length === 0 && all.length === 33, J({ n: all.length, lost: lost.map((p) => p.path.join('/')), wrong, hidden })];
  },
  PLAN: (src) => {
    const m = mods(src); const T = (id) => m.types.PROJECT_TYPES.find((x) => x.id === id);
    const arc = ['serial', 'book-series'].every((id) => { const t = T(id); return !!t.plan && word(src, t.pages[t.plan.page].name) === 'Story Bible' && /^series-arc/.test(t.boards[t.plan.board].cards || ''); });
    const sp = T('screenplay'); const beats = !!sp.plan && sp.plan.structure === 'beats' && word(src, sp.boards[sp.plan.board].name) === 'Fifteen Beats';
    const novel = m.preset.allPaths(m.preset.LIVE, m.guide.projectTree()).filter((p) => p.path[0] === 'book' && p.path[1] === 'novel');
    const plans = novel.map((p) => `${p.path[2]}:${p.landing.pick.structure}`);
    return [arc && beats && novel.length === 4 && plans.includes('person:three') && plans.includes('nothing:null'), J({ arc, beats, plans })];
  },
  PURE: (src) => { const text = (src.types + src.guide).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); const hit = /localStorage|sessionStorage|indexedDB|fetch\(|document\.|window\.|from 'react|persistence/.exec(text); return [src.types.length > 0 && src.guide.length > 0 && !hit, hit ? hit[0] : '']; },
};
const NAMES = {
  WAVE: 'the 14 first-wave types, each with at most three Pages and three Boards',
  ARRIVES: 'each type arrives with the Pages and Boards the presets file names',
  PIECES: 'every preset, deck and structure a type uses is in the app',
  TILES: "question 1 is Nick's six tiles, then Something Else adds Book, Screenplay, Grant or Pitch",
  PATHS: 'every path lands on a type that exists; an answer with none is not shown; a one-answer question is skipped (17 paths)',
  PLAN: "the Plan cards: the Series Arc's from the Story Bible, the Fifteen Beats, and Novel's from question 3",
  PURE: 'the two modules read and write nothing',
};

let n = 0, bad = 0;
const ok = (pass, name, detail = '') => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 700)}]`}`); };
const run = (law, src) => { try { return LAWS[law](src); } catch (e) { return [false, String(e && e.message ? e.message : e)]; } };
for (const law of Object.keys(LAWS)) { const [pass, detail] = run(law, SRC); ok(pass, `${law} ${NAMES[law]}`, detail); }

const swap = (file, a, b) => ({ ...SRC, [file]: SRC[file].split(a).join(b) });
const MUTANTS = [
  // PARKED (PRESETS-B, Dec 1, the second wave: Column is a preset the app has now, so the mutant names one it does not, Zine). The original, verbatim:
  //>['a type uses a preset the app does not have', 'PIECES', () => swap('types', "preset: 'blog-post'", "preset: 'column'")],
  ['a type uses a preset the app does not have', 'PIECES', () => swap('types', "preset: 'blog-post'", "preset: 'zine'")],
  ['a Section of the World Bible goes', 'ARRIVES', () => swap('types', "'Open Questions'", "'Open'")],
  ['an answer with no type is shown', 'PATHS', () => swap('guide', 'has(row.type)', 'true')],
  ["the Series Arc is not the Plan", 'PLAN', () => swap('types', 'plan: { page: 1, board: 0 }', 'plan: { page: 0, board: 1 }')],
  ['the guide reaches storage', 'PURE', () => swap('guide', 'export function projectTree', 'const x = () => localStorage;\nexport function projectTree')],
];
for (const [label, law, make] of MUTANTS) {
  const m = make();
  const landed = J(m) !== J(SRC);
  const [pass] = run(law, m);
  ok(landed && !pass, `MUTANT ${label}: ${law} goes red`, landed ? '' : 'the mutant did not land');
}

console.log(bad === 0 ? `\nREORG-PROJECTS-UNIT VERIFY: PASS (${n} checks)` : `\nREORG-PROJECTS-UNIT VERIFY: FAIL - ${bad}/${n} failed`);
process.exit(bad === 0 ? 0 : 1);
