// PRESETS-B, THE SECOND WAVE, the 16 presets, BROWSERLESS (Fable, Dec 1, 8:52 pm: "build the second wave"; the load sheet F:\wrizo-work\fable-orders\load-sheet-wave-2.md, sections 2 and 4.1, copied word for word by script, never retyped).
// No browser, no box: the real docKinds.ts, presetNotes.ts, searchWords.ts, doorData.ts and the lexicon's canonical words are transpiled and run; each law is given a mutant (a text rewrite of a source file) that must LAND and turn its own check red.
//   PRESETS  16 presets join the 38 in the Sections menu: group, name, kind (all Standard, none a Screenplay), and every Section in order; the italic ones are the live Special Sections (Title Page, Table of Contents, Acknowledgements, and Sources in the style guide's word)
//   GROUPS   the menu's groups are Academic 8, Business 15, Web and Journalism 9, Creative 18, Screenplay 4 (54 in all); the live presets still come first in each group, the first slice next, these last
//   NOTES    each preset's "?" note (in a line, what it does, the one invented example, and the line it must say where the sheet gives one), read back THROUGH THE LEXICON, equals the sheet
//   SEARCH   each preset's search words equal the sheet's, lower case, none empty, none repeated, none the preset's own name
//   FAMILY   each preset sits in a door-card family (More lists it)
//   SETUP    a new preset leaves Page Setup and the Style Guide alone: it carries nothing of the kind
//   HELD     W8: the grey questions are NOT loaded: no preset carries one and none of the sheet's questions is in the lexicon
//   LIVE     the first 38 presets are unchanged (ids and order)
// VERIFY: the verdict line at the foot (REORG-WAVE2-PRESETS-UNIT VERIFY).
// Run: node scripts/harness/reorg-wave2-presets-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
// one module per source text, with its own relative imports answered from `mods` (a name -> source map)
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}

// THE SHEET, as data (generated from the load sheet by _out/w2parse.py)
const SHEET = [{"id": "investigation", "name": "Investigation", "group": "web", "parts": ["The Finding", "How We Know", "The Response", "Why It Matters", "How We Reported This"], "questions": ["What did you find, in one sentence you could defend in court?", "What documents and people support each claim?", "What did the people named say when you put it to them?", "Who is affected, and what could change?", "What did you do to find out, and what couldn't you confirm?"], "line": "A reported finding, with its proof and the other side's answer.", "does": "It opens with the one thing you found and can prove. Two Sections are there so two questions can't be skipped quietly: how you know, and what the people you name said when you asked them.", "must": "A preset can't check your facts. It only keeps the questions in front of you.", "eg": "A reporter finds that a town sold public land for a third of its valuation."}, {"id": "column", "name": "Column", "group": "web", "parts": ["The Hook", "The Point", "The Turn", "The Landing"], "questions": ["What got you thinking about this?", "What do you think?", "Where does it go somewhere the reader didn't expect?", "What do you leave them with?"], "line": "A short opinion piece in your own voice, built around one turn.", "does": "It starts from what got you thinking and says what you think. Then it goes somewhere the reader didn't expect before it lands.", "must": null, "eg": "A weekly column on why the writer always reads the last page of a novel first."}, {"id": "lesson-plan", "name": "Lesson Plan", "group": "academic", "parts": ["Goal", "What They Already Know", "Activity", "Check", "Next Time"], "questions": ["What will they be able to do at the end that they can't do now?", "What can you build on?", "What will they actually do, and for how long?", "How will you know?", "What does this lesson set up?"], "line": "One lesson, planned from what students will be able to do at the end.", "does": "It starts from the goal, not the activity. \"Check\" is there so you decide how you'll know it worked before you teach, not after.", "must": null, "eg": "A forty-minute lesson on reading a bus timetable, for adults learning English."}, {"id": "series-bible", "name": "Series Bible", "group": "creative", "parts": ["Logline", "The World", "Characters", "The Pilot", "Season One", "Future Seasons", "Why Now"], "questions": ["Who wants what, against what, and what happens if they fail?", "What are the rules here that the audience needs early?", "Who are they, and what does each want from the others?", "What happens in the first episode, and what does it promise?", "Where does everyone start and end the season?", "What keeps this going after the first question is answered?", "Why does this story belong to this moment, and to you?"], "line": "The document that sells a series and keeps it consistent.", "does": "It sets out the world, the people and the first episode. Then it shows where a season goes, and why the story can keep going once its first question is answered.", "must": null, "eg": "A half-hour comedy about three siblings who inherit a failing mini-golf course."}, {"id": "podcast-episode", "name": "Podcast Episode", "group": "creative", "parts": ["Cold Open", "Intro", "Segment 1", "Segment 2", "Segment 3", "Outro"], "questions": ["What moment or question will make someone keep listening?", "Who are you, and what will this episode give them?", "What is the one thing this segment is for?", "What is the one thing this segment is for?", "What is the one thing this segment is for?", "What should they remember, or do, when it ends?"], "line": "One episode, from the cold open to the sign-off.", "does": "It gives each segment one job. The strongest moment goes first, so a listener has a reason to stay.", "must": null, "eg": "An episode on why a town's clock has run four minutes fast since 1962."}, {"id": "poetry-collection", "name": "Poetry Collection", "group": "creative", "parts": ["Title Page", "Table of Contents", "Poem 1", "Poem 2", "Poem 3", "Poem 4", "Poem 5", "Notes", "Acknowledgements"], "questions": [null, null, null, null, null, null, null, null, null], "line": "A book of poems, with its front and back pages.", "does": "Each poem has its own Section, and its page stays bare. Contents fills itself in from the poems' names. Add or drop poems freely.", "must": "No question ever sits on a poem's page.", "eg": "Thirty poems about a year of night shifts at a bakery."}, {"id": "linked-stories", "name": "Linked Stories", "group": "creative", "parts": ["Title Page", "Story 1", "Story 2", "Story 3", "Story 4", "Story 5", "Acknowledgements"], "questions": [null, "What does this story know that the others don't?", "What does this story know that the others don't?", "What does this story know that the others don't?", "What does this story know that the others don't?", "What does this story know that the others don't?", null], "line": "Stories that stand alone and add up to something larger.", "does": "Each story gets its own Section. The one question on each is what keeps a linked collection from repeating itself.", "must": null, "eg": "Five stories set on one street, each in a different decade."}, {"id": "memoir-in-essays", "name": "Memoir in Essays", "group": "creative", "parts": ["Essay 1", "Essay 2", "Essay 3", "Essay 4", "Essay 5", "Essay 6"], "questions": ["What does this essay circle that the others only pass?", "What does this essay circle that the others only pass?", "What does this essay circle that the others only pass?", "What does this essay circle that the others only pass?", "What does this essay circle that the others only pass?", "What does this essay circle that the others only pass?"], "line": "A life told as separate essays instead of one continuous story.", "does": "Each essay circles its own subject. Together they make the portrait, in whatever order you choose.", "must": null, "eg": "Six essays about one kitchen: who cooked in it, who left and who came back."}, {"id": "nonfiction-book", "name": "Nonfiction Book", "group": "creative", "parts": ["Introduction", "Chapter 1", "Chapter 2", "Chapter 3", "Chapter 4", "Chapter 5", "Chapter 6", "Chapter 7", "Chapter 8", "Conclusion", "Notes", "{sources}"], "questions": ["What will this book let the reader do or understand, and why are you the one to say it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What is the one idea of this chapter, and what story or evidence carries it?", "What should the reader carry out of the book?", null, null], "line": "A book that explains or argues, chapter by chapter.", "does": "The introduction makes a promise to the reader, each chapter carries one idea, and the conclusion says what to take away. Notes and Sources sit at the back.", "must": null, "eg": "A book on how city trees are chosen, planted and fought over."}, {"id": "case-study", "name": "Case Study", "group": "business", "parts": ["The Client", "The Challenge", "What We Did", "The Result", "In Their Words"], "questions": ["Who are they, and what do they do?", "What were they stuck on?", "What did you do, in the order you did it?", "What changed for them, in numbers if you have them?", "What did they say about it?"], "line": "The story of one client's problem and what changed.", "does": "It moves from who they are, through what was stuck and what you did, to the result. The last Section gives the client the final word.", "must": "In Their Words holds the client's own words. Quote them exactly, and with their permission.", "eg": "A two-person bakery halves its order mistakes with a new order form."}, {"id": "nonfiction-book-proposal", "name": "Nonfiction Book Proposal", "group": "creative", "parts": ["Overview", "The Reader", "Comparable Books", "About the Author", "Chapter Outline", "Sample Chapter"], "questions": ["What is the book, and why does it need to exist now?", "Who will buy it, and what are they already reading?", "Which books sit beside yours on the shelf, and what does yours do differently?", "Why are you the one to write this?", "What does each chapter do, in two or three sentences?", null], "line": "The package that sells a nonfiction book before it is written.", "does": "It says what the book is, who will buy it and what sits beside it on the shelf. Then it outlines every chapter and ends with one finished sample.", "must": "Agents and publishers post their own guidelines. Theirs come first.", "eg": "A proposal for a book on the history of the lunch break."}, {"id": "cover-letter", "name": "Cover Letter", "group": "business", "parts": ["Why This Role", "Why Me", "The Ask"], "questions": ["What about this job, at this place, do you actually want?", "What have you done that shows you can do this?", "What do you want to happen next?"], "line": "A short letter that says why this job, why you, and what you are asking for.", "does": "It starts with what you want from this role at this place, which most letters skip. Then it shows what you have done, and ends by asking for something.", "must": null, "eg": "A line cook applies to run a school kitchen."}, {"id": "bio", "name": "Bio", "group": "business", "parts": ["Short", "Long"], "questions": ["Who are you, in two sentences a stranger could repeat?", "What would you add if you had a paragraph?"], "line": "Who you are, in a short version and a long one.", "does": "The short one is two sentences a stranger could repeat. The long one adds what you would say with a paragraph. You will be asked for both.", "must": null, "eg": "A bio for a potter who also teaches night classes."}, {"id": "project-brief", "name": "Project Brief", "group": "business", "parts": ["Goal", "Audience", "Scope", "Deliverables", "Timeline", "Who Decides"], "questions": ["What does done look like?", "Who is this for?", "What is in, and what is out?", "What will exist at the end?", "What is due when?", "Whose yes is needed at each step?"], "line": "One page that says what a project is for, what is in it and who decides.", "does": "It defines \"done\" before work starts. It also names whose yes is needed at each step, so nobody finds out late.", "must": null, "eg": "A brief for redesigning a library's sign-up form."}, {"id": "press-release", "name": "Press Release", "group": "business", "parts": ["Headline", "Dateline and Lead", "Body", "Quote", "About", "Contact"], "questions": ["What happened, in under ten words?", "Who did what, when, where, and why does it matter today?", "What else does a reporter need, most important first?", "Who said what, that adds something the facts don't?", "Who are you, in three sentences?", null], "line": "A news announcement, written so a reporter can use it.", "does": "The headline and the first paragraph carry the whole story, and the rest runs from most important to least. The quote should add something the facts don't.", "must": "Most newsrooms expect AP style. You can choose it in the Style Guide.", "eg": "A community pool announces free swimming lessons for adults."}, {"id": "faq", "name": "FAQ", "group": "business", "parts": ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"], "questions": ["What do people actually ask, in their words?", "What do people actually ask, in their words?", "What do people actually ask, in their words?", "What do people actually ask, in their words?", "What do people actually ask, in their words?"], "line": "The questions people really ask, with a plain answer to each.", "does": "Each Section is one question, written in the asker's words and not yours. It starts with five. Rename each Section to its question, and add or drop as you go.", "must": null, "eg": "What a new member of a community garden asks in the first month."}];
const SEARCH = {"investigation": ["investigative", "exposé", "watchdog", "accountability"], "column": ["opinion column", "weekly column", "columnist", "commentary"], "lesson-plan": ["lesson", "teaching", "class plan", "teacher"], "series-bible": ["show bible", "tv bible", "series pitch", "pitch document"], "podcast-episode": ["podcast", "audio", "episode script", "show notes"], "poetry-collection": ["poems", "book of poems", "poetry manuscript"], "linked-stories": ["story collection", "short story collection", "story cycle", "novel in stories"], "memoir-in-essays": ["essay collection", "personal essays", "linked essays"], "nonfiction-book": ["book", "manuscript", "chapters", "popular nonfiction"], "case-study": ["customer story", "success story", "client story"], "nonfiction-book-proposal": ["book proposal", "book pitch", "agent", "comp titles"], "cover-letter": ["job application", "application letter", "applying"], "bio": ["about me", "author bio", "speaker bio", "short bio"], "project-brief": ["brief", "creative brief", "kickoff", "scope"], "press-release": ["news release", "media release", "announcement"], "faq": ["frequently asked questions", "questions and answers", "help page"]};
const FIRST38 = ["academic-research", "argumentative-essay", "literature-review", "memo", "report", "proposal", "meeting-minutes", "blog-post", "newsletter", "news-story", "feature", "short-story", "novel", "personal-essay", "screenplay-feature", "tv-half-hour", "tv-hour", "short-film", "class-essay", "thesis-or-dissertation", "lab-report", "research-proposal", "grant-application", "one-pager", "decision-memo", "product-spec", "status-update", "op-ed", "profile", "explainer", "poem", "memoir", "flash-fiction", "novella", "lyric-essay", "collage-essay", "treatment", "how-to-guide"];
const FAMILY_OF = {"investigation": "journalism", "column": "journalism", "lesson-plan": "academic", "series-bible": "script", "podcast-episode": "script", "poetry-collection": "poetry", "linked-stories": "fiction", "memoir-in-essays": "nonfiction", "nonfiction-book": "nonfiction", "nonfiction-book-proposal": "nonfiction", "case-study": "business", "cover-letter": "business", "bio": "business", "project-brief": "business", "press-release": "business", "faq": "business"};

const SRC = {
  kinds: rd('reorg/docKinds.ts'), notes: rd('reorg/presetNotes.ts'), search: rd('reorg/searchWords.ts'), doors: rd('reorg/doors/doorData.ts'),
  chrome: rd('store/lexicon/canonical/chrome.ts'), decks: rd('store/lexicon/canonical/decks.ts'),
};
const pascal = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

function suite(src) {
  const R = {};
  const t = (name, fn) => { try { R[name] = fn(); } catch (e) { R[name] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const words = () => ({ ...load(src.chrome).CANONICAL_CHROME, ...load(src.decks).CANONICAL_DECKS });
  const K = () => load(src.kinds);
  t('PRESETS', () => {
    const k = K();
    const bad = [];
    for (const n of SHEET) {
      const p = k.PRESETS.find((x) => x.id === n.id);
      if (!p) { bad.push({ missing: n.id }); continue; }
      const expand = (style) => n.parts.flatMap((x) => (x === '{sources}' ? (k.sourcesName(style) ? [k.sourcesName(style)] : []) : [x]));
      if (p.group !== n.group || p.label !== n.name || p.kind !== 'standard' || J(k.presetParts(p, 'none')) !== J(expand('none')) || J(k.presetParts(p, 'apa')) !== J(expand('apa')) || J(k.presetParts(p, 'ap')) !== J(expand('ap'))) bad.push({ id: n.id, group: p.group, label: p.label, kind: p.kind, parts: k.presetParts(p, 'none') });
    }
    // the italic Sections are the live Special Sections
    const special = (id, i, kind) => { const p = k.PRESETS.find((x) => x.id === id); return !!p && k.specialOf({ id: 'x', name: k.presetParts(p, 'none')[i], template: null }) === kind; };
    const sp = special('poetry-collection', 0, 'title') && special('poetry-collection', 1, 'toc') && special('poetry-collection', 8, 'ack') && special('linked-stories', 0, 'title') && special('linked-stories', 6, 'ack');
    const nf = k.PRESETS.find((x) => x.id === 'nonfiction-book');
    const src = !!nf && k.presetParts(nf, 'mla').slice(-1)[0] === 'Works Cited' && k.presetParts(nf, 'none').slice(-1)[0] === 'Sources' && k.presetParts(nf, 'ap').slice(-1)[0] === 'Notes';
    return { pass: bad.length === 0 && sp && src && k.PRESETS.length === 54, detail: J({ n: k.PRESETS.length, sp, src, bad: bad.slice(0, 3) }) };
  });
  t('GROUPS', () => {
    const k = K();
    const groups = {};
    for (const p of k.PRESETS) groups[p.group] = (groups[p.group] || 0) + 1;
    const orderOk = ['academic', 'business', 'web', 'creative'].every((g) => {
      const ids = k.PRESETS.filter((p) => p.group === g).map((p) => p.id);
      const waveAt = ids.map((id, i) => (SHEET.some((s) => s.id === id) ? i : -1)).filter((i) => i >= 0);
      const firstAt = ids.findIndex((id) => FIRST38.includes(id) && !FIRST38.slice(0, 18).includes(id));
      return waveAt.every((i, j) => i === ids.length - waveAt.length + j) && (firstAt < 0 || firstAt < ids.length - waveAt.length);
    });
    return { pass: J(groups) === J({ academic: 8, business: 15, web: 9, creative: 18, screenplay: 4 }) && orderOk, detail: J({ groups, orderOk }) };
  });
  t('NOTES', () => {
    const N = load(src.notes, { '../store/lexicon/terms': {}, './backMenu/planPresets': {} }).PRESET_NOTES, W = words();
    const bad = [];
    for (const n of SHEET) {
      const note = N[n.id];
      if (!note) { bad.push({ missing: n.id }); continue; }
      const got = { line: W[note.line], does: W[note.does], eg: note.eg ? W[note.eg] : undefined, must: note.must ? W[note.must] : undefined };
      const want = { line: n.line, does: n.does, eg: n.eg, must: n.must || undefined };
      if (J(got) !== J(want)) bad.push({ id: n.id, got, want });
    }
    return { pass: bad.length === 0, detail: J(bad.slice(0, 2)) };
  });
  t('SEARCH', () => {
    const S = load(src.search).PRESET_SEARCH;
    const bad = [];
    for (const n of SHEET) {
      const want = SEARCH[n.id], got = S[n.id];
      const own = n.name.toLowerCase();
      if (J(got) !== J(want)) bad.push({ id: n.id, got, want });
      else if (got.some((w) => w !== w.toLowerCase() || !w.trim() || w === own) || new Set(got).size !== got.length) bad.push({ id: n.id, rule: got });
    }
    return { pass: bad.length === 0, detail: J(bad.slice(0, 3)) };
  });
  t('FAMILY', () => {
    const D = load(src.doors, { '../docKinds': load(src.kinds), '../backMenu/planPresets': { PLAN_PRESETS: [] }, '../searchWords': load(src.search), '../../store/lexicon/terms': {} });
    const bad = SHEET.filter((n) => D.familyOf('preset', n.id) !== FAMILY_OF[n.id]).map((n) => [n.id, D.familyOf('preset', n.id)]);
    return { pass: bad.length === 0, detail: J(bad.slice(0, 4)) };
  });
  t('SETUP', () => {
    const k = K();
    const fields = SHEET.map((n) => k.PRESETS.find((p) => p.id === n.id)).filter(Boolean).map((p) => Object.keys(p).filter((x) => !['id', 'group', 'label', 'kind', 'parts', 'variants'].includes(x)));
    return { pass: fields.length === 16 && fields.every((f) => f.length === 0), detail: J(fields.filter((f) => f.length).slice(0, 2)) };
  });
  t('HELD', () => {
    const k = K(), W = words();
    const qs = SHEET.flatMap((n) => n.questions).filter(Boolean);
    const inLex = qs.filter((q) => Object.values(W).includes(q));
    const inKinds = SHEET.map((n) => k.PRESETS.find((p) => p.id === n.id)).filter(Boolean).filter((p) => JSON.stringify(p).includes('?'));
    return { pass: qs.length > 40 && inLex.length === 0 && inKinds.length === 0 && SHEET.some((n) => n.id === 'poetry-collection'), detail: J({ asked: qs.length, inLex: inLex.slice(0, 2), inKinds: inKinds.map((p) => p.id) }) };
  });
  t('LIVE', () => {
    const k = K();
    return { pass: J(k.PRESETS.slice(0, 38).map((p) => p.id)) === J(FIRST38), detail: J(k.PRESETS.slice(0, 38).map((p) => p.id)) };
  });
  return R;
}

const base = suite(SRC);
for (const k of ['PRESETS', 'GROUPS', 'NOTES', 'SEARCH', 'FAMILY', 'SETUP', 'HELD', 'LIVE']) ok(`${k} on the real docKinds.ts / presetNotes.ts / searchWords.ts / doorData.ts / lexicon`, base[k] && base[k].pass, base[k] ? base[k].detail : 'missing');

const MUT = [
  ['a Section of the Investigation is renamed', 'PRESETS', 'kinds', (t) => t.replace("'How We Know'", () => "'How we know'")],
  ['the Column joins the Creative group', 'PRESETS', 'kinds', (t) => t.replace("std('column', 'web', 'Column'", () => "std('column', 'creative', 'Column'")],
  ['the Nonfiction Book writes its sources Section as a plain word', 'PRESETS', 'kinds', (t) => t.replace("'Conclusion', 'Notes', S]", () => "'Conclusion', 'Notes', 'Sources']")],
  ['the Poetry Collection spells Contents, not the live Table of Contents', 'PRESETS', 'kinds', (t) => t.replace("'Table of Contents', 'Poem 1'", () => "'Contents', 'Poem 1'")],
  ['the Press Release loses its Contact Section', 'PRESETS', 'kinds', (t) => t.replace(", 'About', 'Contact']", () => ", 'About']")],
  ['a preset is put in front of the live ones', 'GROUPS', 'kinds', (t) => t.replace('[...LIVE_PRESETS, ...FIRST_SLICE_PRESETS, ...SECOND_WAVE_PRESETS]', () => '[...SECOND_WAVE_PRESETS, ...LIVE_PRESETS, ...FIRST_SLICE_PRESETS]')],
  ['a "?" note line is changed', 'NOTES', 'chrome', (t) => t.replace('A reported finding, with its proof and the other side\'s answer.', () => 'A reported finding.')],
  ['the Poetry Collection loses the line it must say', 'NOTES', 'notes', (t) => t.replace(/(['"]poetry-collection['"]: \{[^}]*?), must: 'reorgKindNotePoetryCollectionMust'/, (m, a) => a)],
  ['a search word is changed', 'SEARCH', 'search', (t) => t.replace('"exposé"', () => '"expose"')],
  ['a search word is left capitalised', 'SEARCH', 'search', (t) => t.replace('"watchdog"', () => '"Watchdog"')],
  ['a preset is left out of the families', 'FAMILY', 'doors', (t) => t.replace("'lesson-plan': 'academic',", () => '')],
  ['a preset carries a Page Setup of its own', 'SETUP', 'kinds', (t) => t.replace("const std = (id: string, group: PresetGroup, label: string, parts: readonly string[], variants?: Preset['variants']): Preset => ({ id, group, label, kind: 'standard', parts,", () => "const std = (id: string, group: PresetGroup, label: string, parts: readonly string[], variants?: Preset['variants']): Preset => ({ id, group, label, kind: 'standard', parts, margins: 'wide' as never,")],
  ['a grey question rides on a preset', 'HELD', 'kinds', (t) => t.replace("std('column', 'web', 'Column', ['The Hook'", () => "std('column', 'web', 'Column', ['The Hook?'")],
  ['a live preset leaves the front', 'LIVE', 'kinds', (t) => t.replace("std('memo', 'business', 'Memo'", () => "std('memo-2', 'business', 'Memo'")],
];
for (const [name, key, file, fn] of MUT) {
  const text = SRC[file];
  const after = fn(text);
  const landed = after !== text;
  let res = null, err = null;
  try { res = landed ? suite({ ...SRC, [file]: after }) : null; } catch (e) { err = e; }
  const red = !!res && res[key] && res[key].pass === false;
  ok(`MUT ${name}: it LANDED and ${key} goes RED`, landed && !err && red, J({ landed, err: err && String(err.message).slice(0, 120), key, pass: res && res[key] && res[key].pass }));
}

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nREORG-WAVE2-PRESETS-UNIT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nREORG-WAVE2-PRESETS-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
