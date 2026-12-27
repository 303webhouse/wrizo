// PRESETS-B, THE SECOND WAVE, the 14 Project types, BROWSERLESS (Fable, Dec 1, 8:52 pm: "§5's Project types come in as their pieces land, through the Projects guide you built"; project-presets.md section 3, "Arrives with" and the "?" lines, copied by script).
// No browser, no box: the real projectTypes.ts, projectGuide.ts, presetGuide.ts, docKinds.ts and planPresets.ts are transpiled and run; the decks' ids are read from their files; each law is given a mutant that must LAND and turn its own check red.
//   TYPES    the 14 join the first 14 (28 in all): each with at most three Pages and three Boards, and what each arrives with, Page by Page and Board by Board, as section 3 says; no Plan cards; its name and its "?" line equal the file's
//   PIECES   every Pages preset and every deck a new type uses is in the app (the sixteen presets and six decks the second wave built)
//   PATHS    the answers the Guide held back are drawn and land where question 2's table says; Picture Book, Game and Tabletop Campaign (they wait for VISUAL) are still not shown; every path lands on a type that exists
//   TV       TV Series asks question 3, "Half-Hour or Hour?", and it picks the pilot's Page (TV Half-Hour or TV Hour); the type itself names the Half-Hour as the pilot's own
//   PLAIN    a type is a fixed table: its keys are the ones a type has, and none of the new ones asks for a field to be saved
// VERIFY: the verdict line at the foot (REORG-WAVE2-TYPES-UNIT VERIFY).
// Run: node scripts/harness/reorg-wave2-types-unit.mjs   (from apps/desktop; browserless: needs no box turn)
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
const word = (src, key) => { const m = new RegExp("\\n  " + key + ": '((?:[^'\\\\]|\\\\.)*)',").exec(src.chrome) || new RegExp('\\n  ' + key + ': "((?:[^"\\\\]|\\\\.)*)",').exec(src.chrome); return m ? m[1].replace(/\\'/g, "'").replace(/\\"/g, '"') : `?${key}`; };

const FIRST14 = ['worldbuilding', 'research', 'research-paper', 'thesis', 'blog', 'newsletter', 'class-assignments', 'serial', 'book-series', 'art-collection', 'novel', 'memoir', 'screenplay', 'grant'];
// THE SHEET, as data (generated from project-presets.md section 3 by _out/w2asm_types.py): [id, name, "?" line, Pages as name(preset), Boards as name(deck|cards)]
const SECOND = [["investigation", "Investigation", "Reporting where every claim has to be proved before it runs.", ["Investigation(investigation)"], ["Source Map(source-map)", "Timeline(timeline)", "Fact-Check Ledger(fact-check-ledger)"]], ["column", "Column", "A regular column, piece by piece, with next week’s ideas kept beside it.", ["Column 1(column)"], ["Story Ideas(story-ideas)"]], ["course-i-teach", "Course I Teach", "A course you teach: the syllabus first, then one plan for each week.", ["Syllabus", "Week 1(lesson-plan)"], ["Handouts"]], ["tv-series", "TV Series", "A series bible and a pilot script, with the season’s arc on a Board.", ["Series Bible(series-bible)", "Pilot(tv-half-hour)"], ["Series Arc(series-arc)"]], ["show", "Show", "A podcast or video series made episode by episode, with a Board of ideas for the next ones.", ["Episode 1(podcast-episode)"], ["Story Ideas(story-ideas)"]], ["poetry-collection", "Poetry Collection", "Poems gathered in one Page, with a Board for trying their order.", ["Poetry Collection(poetry-collection)"], ["Collection Order(collection-order)", "Image Bank(image-bank)"]], ["story-collection", "Story Collection", "Stories that belong together, and a Board for trying their order.", ["Linked Stories(linked-stories)"], ["From My Pages(from-my-pages)"]], ["essay-collection", "Essay Collection", "Essays that circle one life or one subject, and a Board for trying their order.", ["Memoir in Essays(memoir-in-essays)"], ["From My Pages(from-my-pages)"]], ["nonfiction-book", "Nonfiction Book", "A book of ideas, with a place for your interviews and your material.", ["Nonfiction Book(nonfiction-book)"], ["Interview Notes(interview-notes)", "Clippings"]], ["business-proposal", "Business Proposal", "A proposal, and the case study that backs it.", ["Proposal(proposal)", "Case Study(case-study)"], ["Business Proposal(business-proposal)"]], ["book-proposal", "Book Proposal", "What an agent or editor asks for before a nonfiction book is written.", ["Nonfiction Book Proposal(nonfiction-book-proposal)", "Sample Chapter"], ["Comparable Books(comparable-books)"]], ["job-search", "Job Search", "Your letter and your bio in one place, ready to adapt for each application.", ["Cover Letter(cover-letter)", "Bio(bio)"], []], ["work-project", "Work Project", "One piece of work: its brief, its updates and its meeting notes.", ["Project Brief(project-brief)", "Status Update(status-update)", "Meeting Minutes(meeting-minutes)"], ["Stakeholder Map(stakeholder-map)"]], ["product-launch", "Product Launch", "What you are building, how you will announce it, and what people will ask.", ["Product Spec(product-spec)", "Press Release(press-release)", "FAQ(faq)"], []]];
// SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
//> const SECOND = [["investigation", "Investigation", "Reporting where every claim has to be proved before it runs.", ["Investigation(investigation)"], ["Source Map(source-map)", "Timeline(timeline)", "Fact-Check Ledger(fact-check-ledger)"]], ["column", "Column", "A regular column, piece by piece, with next week's ideas kept beside it.", ["Column 1(column)"], ["Story Ideas(story-ideas)"]], ["course-i-teach", "Course I Teach", "A course you teach: the syllabus first, then one plan for each week.", ["Syllabus", "Week 1(lesson-plan)"], ["Handouts"]], ["tv-series", "TV Series", "A series bible and a pilot script, with the season's arc on a Board.", ["Series Bible(series-bible)", "Pilot(tv-half-hour)"], ["Series Arc(series-arc)"]], ["show", "Show", "A podcast or video series made episode by episode, with a Board of ideas for the next ones.", ["Episode 1(podcast-episode)"], ["Story Ideas(story-ideas)"]], ["poetry-collection", "Poetry Collection", "Poems gathered in one Page, with a Board for trying their order.", ["Poetry Collection(poetry-collection)"], ["Collection Order(collection-order)", "Image Bank(image-bank)"]], ["story-collection", "Story Collection", "Stories that belong together, and a Board for trying their order.", ["Linked Stories(linked-stories)"], ["From My Pages(from-my-pages)"]], ["essay-collection", "Essay Collection", "Essays that circle one life or one subject, and a Board for trying their order.", ["Memoir in Essays(memoir-in-essays)"], ["From My Pages(from-my-pages)"]], ["nonfiction-book", "Nonfiction Book", "A book of ideas, with a place for your interviews and your material.", ["Nonfiction Book(nonfiction-book)"], ["Interview Notes(interview-notes)", "Clippings"]], ["business-proposal", "Business Proposal", "A proposal, and the case study that backs it.", ["Proposal(proposal)", "Case Study(case-study)"], ["Business Proposal(business-proposal)"]], ["book-proposal", "Book Proposal", "What an agent or editor asks for before a nonfiction book is written.", ["Nonfiction Book Proposal(nonfiction-book-proposal)", "Sample Chapter"], ["Comparable Books(comparable-books)"]], ["job-search", "Job Search", "Your letter and your bio in one place, ready to adapt for each application.", ["Cover Letter(cover-letter)", "Bio(bio)"], []], ["work-project", "Work Project", "One piece of work: its brief, its updates and its meeting notes.", ["Project Brief(project-brief)", "Status Update(status-update)", "Meeting Minutes(meeting-minutes)"], ["Stakeholder Map(stakeholder-map)"]], ["product-launch", "Product Launch", "What you are building, how you will announce it, and what people will ask.", ["Product Spec(product-spec)", "Press Release(press-release)", "FAQ(faq)"], []]];
const shapeOf = (src, m, t) => [
  t.pages.map((p) => { const name = p.name ? word(src, p.name) : (m.kinds.PRESETS.find((x) => x.id === p.preset) || {}).label; const with_ = p.preset || (p.sections || []).join('|'); return with_ ? `${name}(${with_})` : name; }),
  t.boards.map((b) => { const name = word(src, b.name); const with_ = b.deck || b.cards; return with_ ? `${name}(${with_})` : name; }),
];
const HIDDEN_STILL = ['picture', 'video', 'tabletop'];

const LAWS = {
  TYPES: (src) => {
    const m = mods(src); const all = m.types.PROJECT_TYPES; const ids = all.map((t) => t.id);
    const big = all.filter((t) => t.pages.length > 3 || t.boards.length > 3).map((t) => t.id);
    const wrong = SECOND.filter(([id, name, why, pages, boards]) => { const t = all.find((x) => x.id === id); return !t || J(shapeOf(src, m, t)) !== J([pages, boards]) || word(src, t.word) !== name || word(src, t.why) !== why || !!t.plan || !!t.opens; }).map(([id]) => id);
    // SUPERSEDED (PRESETS-B, Dec 26: Research has a Term Paper and a Research Study now: one type more, one path more; Fable, Dec 26). As it stood:
    //> return [J(ids.slice(0, 14)) === J(FIRST14) && J(ids.slice(14)) === J(SECOND.map((x) => x[0])) && big.length === 0 && wrong.length === 0, J({ n: ids.length, big, wrong })];
    return [J(ids.slice(0, 14)) === J(FIRST14) && J(ids.slice(14)) === J(SECOND.map((x) => x[0]).concat('term-paper')) && big.length === 0 && wrong.length === 0, J({ n: ids.length, big, wrong })];
  },
  PIECES: (src) => {
    const m = mods(src); const bad = [];
    for (const [id] of SECOND) {
      const t = m.types.PROJECT_TYPES.find((x) => x.id === id); if (!t) { bad.push(id); continue; }
      for (const p of t.pages) if (p.preset && !m.kinds.PRESETS.some((x) => x.id === p.preset)) bad.push(`${id}:${p.preset}`);
      for (const b of t.boards) if (b.deck && !DECK_IDS.has(b.deck)) bad.push(`${id}:${b.deck}`);
    }
    return [bad.length === 0, J(bad)];
  },
  PATHS: (src) => {
    const m = mods(src); const tree = m.guide.projectTree(); const all = m.preset.allPaths(m.preset.LIVE, tree);
    const ids = new Set(m.types.PROJECT_TYPES.map((t) => t.id));
    const lost = all.filter((p) => !ids.has(p.landing.project) || (p.landing.altProject && !ids.has(p.landing.altProject)));
    const of = (path) => { const hit = all.find((p) => p.path.join('/') === path); return hit ? [hit.landing.project, hit.landing.altProject || null] : null; };
    const want = {
      // SUPERSEDED (PRESETS-B, Dec 26: Fable, Dec 26, 10:28 and 11:25: Research, "Paper" makes a Term Paper, and the one with Methods and Results stands beside it as a Research Study). As it stood:
      //> 'research/reporting': ['investigation', 'research'], 'column-blog/column': ['column', 'blog'], 'class/teaching': ['course-i-teach', 'research-paper'],
      'research/reporting': ['investigation', 'research'], 'column-blog/column': ['column', 'blog'], 'class/teaching': ['course-i-teach', 'term-paper'],
      'serial/show': ['show', 'serial'], 'serial/tv/half': ['tv-series', 'serial'], 'serial/tv/hour': ['tv-series', 'serial'],
      'collection/poems': ['poetry-collection', null], 'collection/stories': ['story-collection', null], 'collection/essays': ['essay-collection', null],
      'book/nonfiction': ['nonfiction-book', 'book-proposal'],
      'grant/proposal': ['business-proposal', null], 'grant/bookproposal': ['book-proposal', null], 'grant/job': ['job-search', null],
      'work/run': ['work-project', null], 'work/launch': ['product-launch', null],
    };
    const wrong = Object.entries(want).filter(([path, w]) => J(of(path)) !== J(w)).map(([path]) => [path, of(path)]);
    const still = all.filter((p) => p.path.some((id) => HIDDEN_STILL.includes(id)) || p.path[0] === 'game').map((p) => p.path.join('/'));
    // SUPERSEDED (PRESETS-B, Dec 26: Research has a Term Paper and a Research Study now: one type more, one path more; Fable, Dec 26). As it stood:
    //> return [lost.length === 0 && wrong.length === 0 && still.length === 0 && all.length === 32, J({ n: all.length, lost: lost.map((p) => p.path.join('/')), wrong, still })];
    return [lost.length === 0 && wrong.length === 0 && still.length === 0 && all.length === 33, J({ n: all.length, lost: lost.map((p) => p.path.join('/')), wrong, still })];
  },
  TV: (src) => {
    const m = mods(src); const tree = m.guide.projectTree(); const T = m.types.PROJECT_TYPES.find((x) => x.id === 'tv-series');
    const node = (m.preset.walk(['serial', 'tv'], m.preset.LIVE, tree));
    const q = node.kind === 'question' ? node.question : null;
    const of = (a) => { const s = m.preset.walk(['serial', 'tv', a], m.preset.LIVE, tree); return s.kind === 'landing' ? [s.landing.project, s.landing.pick.preset] : null; };
    const pilot = !!T && !!T.pilot && T.pilot.page === 1 && J(T.pilot.options) === J(['tv-half-hour', 'tv-hour']) && T.pages[1].preset === 'tv-half-hour' && word(src, T.pages[1].name) === 'Pilot';
    return [!!q && word(src, q.word) === 'Half-Hour or Hour?' && J(q.answers.map((a) => word(src, a.word))) === J(['Half-Hour', 'Hour']) && J(of('half')) === J(['tv-series', 'tv-half-hour']) && J(of('hour')) === J(['tv-series', 'tv-hour']) && pilot, J({ q: q && q.answers.map((a) => a.id), half: of('half'), hour: of('hour'), pilot })];
  },
  PLAIN: (src) => {
    // PARKED (VISUAL-B, Dec 10; Fable, 7:31 am: four types of this table now carry `room`, the Project screen's lines). The original, verbatim:
    //>const m = mods(src); const allowed = new Set(['id', 'word', 'why', 'pages', 'boards', 'plan', 'opens', 'pilot']);
    //>const bad = m.types.PROJECT_TYPES.filter((t) => Object.keys(t).some((k) => !allowed.has(k))).map((t) => t.id);
    // SUCCESSOR: `room` is allowed, and holds word keys only (nothing a Project would have to save)
    const m = mods(src); const allowed = new Set(['id', 'word', 'why', 'pages', 'boards', 'plan', 'opens', 'pilot', 'room']);
    const words = new Set(['line', 'pages', 'boards', 'foot', 'tip']);
    const bad = m.types.PROJECT_TYPES.filter((t) => Object.keys(t).some((k) => !allowed.has(k)) || Object.entries(t.room || {}).some(([k, v]) => !words.has(k) || [v].flat().some((w) => typeof w !== 'string' || !w.startsWith('guideProjRoom')))).map((t) => t.id);
    const text = src.types.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    return [bad.length === 0 && !/localStorage|sessionStorage|indexedDB|fetch\(|document\.|window\.|from 'react|persistence/.test(text), J(bad)];
  },
};

const sub = (text, a, b) => (text.includes(a) ? text.replace(a, () => b) : null);
const MUTANTS = [
  ['a Page of the Investigation is another preset', 'TYPES', (s) => ({ ...s, types: sub(s.types, "pages: [{ preset: 'investigation' }]", "pages: [{ preset: 'column' }]") })],
  ['the Poetry Collection loses its Image Bank', 'TYPES', (s) => ({ ...s, types: sub(s.types, ", { name: 'guideProjBoardImageBank', deck: 'image-bank' }", '') })],
  ['the Job Search arrives with a Board', 'TYPES', (s) => ({ ...s, types: sub(s.types, "pages: [{ preset: 'cover-letter' }, { preset: 'bio' }],\n    boards: []", "pages: [{ preset: 'cover-letter' }, { preset: 'bio' }],\n    boards: [{ name: 'guideProjBoardHandouts' }]") })],
  ['a "?" line is changed', 'TYPES', (s) => ({ ...s, chrome: sub(s.chrome, 'Reporting where every claim has to be proved before it runs.', 'Reporting.') })],
  ['a type uses a preset the app does not have', 'PIECES', (s) => ({ ...s, types: sub(s.types, "preset: 'press-release'", "preset: 'zine'") })],
  ['a type uses a deck the app does not have', 'PIECES', (s) => ({ ...s, types: sub(s.types, "deck: 'stakeholder-map'", "deck: 'stakeholder-web'") })],
  ['the Picture Book answer is drawn with no type behind it', 'PATHS', (s) => ({ ...s, types: sub(s.types, "export const projectType", "PROJECT_TYPES.push({ id: 'picture-book', word: 'guideProjNovel', why: 'guideProjWhyNovel', pages: [], boards: [] });\nexport const projectType") })],
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, Dec 26, 10:28 and 11:25: Research, "Paper" makes a Term Paper, and the one with Methods and Results stands beside it as a Research Study). As it stood:
  //> ['Course I Teach lands on the wrong alternative', 'PATHS', (s) => ({ ...s, guide: sub(s.guide, "answers(CLASS, 'research-paper')", "answers(CLASS, 'blog')") })],
  ['Course I Teach lands on the wrong alternative', 'PATHS', (s) => ({ ...s, guide: sub(s.guide, "answers(CLASS, 'term-paper')", "answers(CLASS, 'blog')") })],
  ['TV Series skips question 3', 'TV', (s) => ({ ...s, guide: sub(s.guide, ", ans('hour', 'guideProjAnsHour', land('tv-series', 'serial', null, 'tv-hour'))", '') })],
  ['the pilot has no second option', 'TV', (s) => ({ ...s, types: sub(s.types, "options: ['tv-half-hour', 'tv-hour']", "options: ['tv-half-hour']") })],
  ['a type asks for a field of its own', 'PLAIN', (s) => ({ ...s, types: sub(s.types, "  { id: 'show', word:", "  { saved: 'x', id: 'show', word:") })],
  ["a type's screen keeps something besides words", 'PLAIN', (s) => ({ ...s, types: sub(s.types, "room: { line: 'guideProjRoomSerLine',", "room: { saved: 'x', line: 'guideProjRoomSerLine',") })],
];

const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail });
const run = (src) => { const r = {}; for (const [k, fn] of Object.entries(LAWS)) { try { const [pass, detail] = fn(src); r[k] = { pass: !!pass, detail }; } catch (e) { r[k] = { pass: false, detail: 'THREW ' + String(e && e.message).slice(0, 160) }; } } return r; };
const base = run(SRC);
for (const k of Object.keys(LAWS)) ok(`${k} on the real projectTypes.ts / projectGuide.ts / docKinds.ts / lexicon`, base[k].pass, base[k].detail);
for (const [name, key, mut] of MUTANTS) {
  const s = mut(SRC);
  const landed = Object.values(s).every((x) => x !== null && x !== undefined);
  const r = landed ? run(s) : null;
  ok(`MUT ${name}: it LANDED and ${key} goes RED`, landed && r[key].pass === false, J({ landed, pass: r && r[key].pass }));
}
let failed = 0;
for (const x of results) { if (!x.pass) failed += 1; console.log(`${x.pass ? 'PASS' : 'FAIL'}  ${x.name}${x.pass ? '' : '  -- ' + x.detail}`); }
console.log(`REORG-WAVE2-TYPES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${results.length} failed` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
