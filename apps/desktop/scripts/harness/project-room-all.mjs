// THE PROJECT ROOM FOR THE OTHER 24 TYPES, LIVE (VISUAL-B, Dec 15; Nick's "Defaults for all", 2:14 pm; Fable, 2:16 pm, item 6: YES, from VISUAL-B's second batch of Dec 10, 9:28 am, behind ?plans=1, Machina first, every word PROPOSED).
// Every type is made through the Projects guide with trusted pointer presses, one after another. For each:
//   - the screen opens BY ITSELF only when four or more things arrived (Fable, Dec 10): five types do, and the other nineteen land her on what they made
//   - a type that brings no Boards shows no Boards heading (Fable, Dec 16, 12:37 am: "leave the heading out")
//   - its line says the type's word, "new" and the type's line; every card says its own line (for the nineteen, on the first look from the Project's row)
// The cards are compared by name and line, in any order. Run (the Actions harness):  node apps/desktop/scripts/harness/project-room-all.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E - the list's rows carry one ⋯): a Project's room is a line of its row's menu. Each old line is kept verbatim (//>) with its successor.
import { roomByMenu } from './one-list/doors.mjs';

process.env.WS_PLACE = '1';
const TYPES = [
  // PARKED (PRESETS-B, Dec 22, People and Houses): where Plans is on, Worldbuilding has a fourth Board, People. The former row, verbatim:
  //>{"id": "worldbuilding", "path": ["worldbuilding"], "auto": true, "line": "Worldbuilding · new · for building a world beside its stories", "pages": [["World Bible", "The world's facts, one Section each"]], "boards": [["Worldbuilding", "Rules, history, places and peoples, a Card each"], ["Character Study", "Wants, wounds, voices, and who they are to each other"], ["Timeline", "What happened, in order"]]},
  // SUPERSEDED (PRESETS-B's Place Card, Nick's yes of Dec 22, 8:16 pm: a Worldbuilding Project opens with a Places Board too). The original, verbatim:
  //>{"id": "worldbuilding", "path": ["worldbuilding"], "auto": true, "line": "Worldbuilding · new · for building a world beside its stories", "pages": [["World Bible", "The world's facts, one Section each"]], "boards": [["Worldbuilding", "Rules, history, places and peoples, a Card each"], ["Character Study", "Wants, wounds, voices, and who they are to each other"], ["Timeline", "What happened, in order"], ["People", "Your people and their Houses, linked into a family"]]},
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> {"id": "worldbuilding", "path": ["worldbuilding"], "auto": true, "line": "Worldbuilding · new · for building a world beside its stories", "pages": [["World Bible", "The world’s facts, one Section each"]], "boards": [["Worldbuilding", "Rules, history, places and peoples, a Card each"], ["Character Study", "Wants, wounds, voices, and who they are to each other"], ["Timeline", "What happened, in order"], ["People", "Your people and their Houses, linked into a family"], ["Places", "Your places, each with its history"]]},
  {"id": "worldbuilding", "path": ["worldbuilding"], "auto": true, "line": "Worldbuilding · new · for building a world beside its stories", "pages": [["World Bible", "The world’s facts, one Section each"]], "boards": [["Worldbuilding", "Rules, history, places and peoples, a Note each"], ["Character Study", "Wants, wounds, voices, and who they are to each other"], ["Timeline", "What happened, in order"], ["People", "Your people and their Houses, linked into a family"], ["Places", "Your places, each with its history"]]},
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> {"id": "worldbuilding", "path": ["worldbuilding"], "auto": true, "line": "Worldbuilding · new · for building a world beside its stories", "pages": [["World Bible", "The world's facts, one Section each"]], "boards": [["Worldbuilding", "Rules, history, places and peoples, a Card each"], ["Character Study", "Wants, wounds, voices, and who they are to each other"], ["Timeline", "What happened, in order"], ["People", "Your people and their Houses, linked into a family"], ["Places", "Your places, each with its history"]]},
  {"id": "book-series", "path": ["serial", "books"], "auto": true, "line": "Book Series · new · for several books in one world", "pages": [["Story Bible", "What stays true: world, cast, timeline, open threads"], ["Book One", "The first book, chapter by chapter"]], "boards": [["Series Arc", "The long question, then one turn a book"], ["Character Study", "Who comes back, and what they want across the books"]]},
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> {"id": "art-collection", "path": ["collection", "art"], "auto": true, "line": "Art Collection · new · for a body of work and the words for it", "pages": [["Statement", "What you make, why and how"], ["List of Works", "Every piece, with its details"]], "boards": [["Pieces", "The works themselves, a Card each"], ["Sketches", "Studies and ideas not yet made"]]},
  {"id": "art-collection", "path": ["collection", "art"], "auto": true, "line": "Art Collection · new · for a body of work and the words for it", "pages": [["Statement", "What you make, why and how"], ["List of Works", "Every piece, with its details"]], "boards": [["Pieces", "The works themselves, a Note each"], ["Sketches", "Studies and ideas not yet made"]]},
  {"id": "investigation", "path": ["research", "reporting"], "auto": true, "line": "Investigation · new · for a story that has to be proved", "pages": [["Investigation", "The finding first, then how you know"]], "boards": [["Source Map", "Who and what you are drawing on"], ["Timeline", "What happened, and when"], ["Fact-Check Ledger", "Each claim, and what proves it"]]},
  {"id": "work-project", "path": ["more", "work", "run"], "auto": true, "line": "Work Project · new · for one piece of work, start to finish", "pages": [["Project Brief", "The goal, the scope and who decides"], ["Status Update", "Done, next, blocked"], ["Meeting Minutes", "Who came, what was decided, who does what"]], "boards": [["Stakeholder Map", "Who has a say, and what each needs"]]},
  {"id": "research", "path": ["research", "gathering"], "auto": false, "line": "Research · new · for a question you are still chasing", "pages": [["Notes", "Whatever you find, in your own words"]], "boards": [["Narrow My Question", "From a topic to a question you can answer"], ["Clippings", "Quotes and scraps worth keeping"]]},
  {"id": "thesis", "path": ["research", "thesis"], "auto": false, "line": "Thesis or Dissertation · new · for one long argument and its reading", "pages": [["Thesis or Dissertation", "Title page to your last chapter"]], "boards": [["Thesis", "The question, the method and the chapters"], ["Literature Map", "What you have read, grouped by theme"]]},
  {"id": "class-assignments", "path": ["class", "taking"], "auto": false, "line": "Class Assignments · new · for one class and its work", "pages": [["Assignment 1", "An essay, introduction to conclusion"], ["Class Notes", "What was said, class by class"]], "boards": [["Handouts", "What you were given"]]},
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> {"id": "memoir", "path": ["more", "book", "memoir"], "auto": false, "line": "Memoir · new · for a life, or one part of it", "pages": [["Memoir", "Your story, chapter by chapter"]], "boards": [["Timeline", "What happened, in order"], ["Memory Map", "What you remember, a Card each"]]},
  {"id": "memoir", "path": ["more", "book", "memoir"], "auto": false, "line": "Memoir · new · for a life, or one part of it", "pages": [["Memoir", "Your story, chapter by chapter"]], "boards": [["Timeline", "What happened, in order"], ["Memory Map", "What you remember, a Note each"]]},
  {"id": "grant", "path": ["more", "grant", "grant"], "auto": false, "line": "Grant · new · for an application and what the funder asked", "pages": [["Grant Application", "The application, summary to organization"]], "boards": [["Grant", "The case, point by point"], ["Funder’s Guidelines", "What the funder asked for, in their words"]]},
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> {"id": "grant", "path": ["more", "grant", "grant"], "auto": false, "line": "Grant · new · for an application and what the funder asked", "pages": [["Grant Application", "The application, summary to organization"]], "boards": [["Grant", "The case, point by point"], ["Funder's Guidelines", "What the funder asked for, in their words"]]},
  {"id": "course-i-teach", "path": ["class", "teaching"], "auto": false, "line": "Course I Teach · new · for a course, week by week", "pages": [["Syllabus", "What the course is, and what it asks"], ["Week 1", "One week’s plan: goal, activity, check"]], "boards": [["Handouts", "What your students get"]]},
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> {"id": "course-i-teach", "path": ["class", "teaching"], "auto": false, "line": "Course I Teach · new · for a course, week by week", "pages": [["Syllabus", "What the course is, and what it asks"], ["Week 1", "One week's plan: goal, activity, check"]], "boards": [["Handouts", "What your students get"]]},
  {"id": "tv-series", "path": ["serial", "tv", "half"], "auto": false, "line": "TV Series · new · for a series and its pilot", "pages": [["Series Bible", "The world, the cast and the seasons"], ["Pilot", "The first episode, as a script"]], "boards": [["Series Arc", "The long question, then one turn an episode"]]},
  // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
  //> {"id": "poetry-collection", "path": ["collection", "poems"], "auto": false, "line": "Poetry Collection · new · for poems that make a book", "pages": [["Poetry Collection", "Title page to acknowledgements"]], "boards": [["Collection Order", "Try which poem opens and which closes"], ["Image Bank", "Images you may want, a Card each"]]},
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> {"id": "poetry-collection", "path": ["collection", "poems"], "auto": false, "line": "Poetry Collection · new · for poems that make a book", "pages": [["Poetry Collection", "Title page to acknowledgments"]], "boards": [["Collection Order", "Try which poem opens and which closes"], ["Image Bank", "Images you may want, a Card each"]]},
  {"id": "poetry-collection", "path": ["collection", "poems"], "auto": false, "line": "Poetry Collection · new · for poems that make a book", "pages": [["Poetry Collection", "Title page to acknowledgments"]], "boards": [["Collection Order", "Try which poem opens and which closes"], ["Image Bank", "Images you may want, a Note each"]]},
  {"id": "nonfiction-book", "path": ["more", "book", "nonfiction"], "auto": false, "line": "Nonfiction Book · new · for a book of ideas and its material", "pages": [["Nonfiction Book", "Introduction, chapters and notes"]], "boards": [["Interview Notes", "What each person told you"], ["Clippings", "Quotes and scraps worth keeping"]]},
  {"id": "business-proposal", "path": ["more", "grant", "proposal"], "auto": false, "line": "Business Proposal · new · for a proposal and what backs it", "pages": [["Proposal", "The problem, the approach and the price"], ["Case Study", "One time you did it, and the result"]], "boards": [["Business Proposal", "The proposal’s parts, a question each"]]},
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> {"id": "business-proposal", "path": ["more", "grant", "proposal"], "auto": false, "line": "Business Proposal · new · for a proposal and what backs it", "pages": [["Proposal", "The problem, the approach and the price"], ["Case Study", "One time you did it, and the result"]], "boards": [["Business Proposal", "The proposal's parts, a question each"]]},
  {"id": "book-proposal", "path": ["more", "grant", "bookproposal"], "auto": false, "line": "Book Proposal · new · for what an editor asks to see", "pages": [["Nonfiction Book Proposal", "Overview, reader, outline and the rest"], ["Sample Chapter", "The chapter that shows how it reads"]], "boards": [["Comparable Books", "Books like yours, and how yours differs"]]},
  {"id": "product-launch", "path": ["more", "work", "launch"], "auto": false, "line": "Product Launch · new · for building a thing and announcing it", "pages": [["Product Spec", "What you will build, and what you will not"], ["Press Release", "The announcement, headline to contact"], ["FAQ", "What people will ask, answered"]], "boards": []},
  {"id": "blog", "path": ["column-blog", "blog"], "auto": false, "line": "Blog · new · for posts, one at a time", "pages": [["Post 1", "One post; each new one is its own Page"]], "boards": [["Story Ideas", "Posts you have not written yet"]]},
  {"id": "newsletter", "path": ["column-blog", "newsletter"], "auto": false, "line": "Newsletter · new · for issues sent to readers", "pages": [["Issue 1", "One issue; each new one is its own Page"]], "boards": [["Story Ideas", "What might go in the next issue"]]},
  {"id": "column", "path": ["column-blog", "column"], "auto": false, "line": "Column · new · for a regular column", "pages": [["Column 1", "One piece: hook, point, turn, landing"]], "boards": [["Story Ideas", "Next week’s ideas"]]},
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> {"id": "column", "path": ["column-blog", "column"], "auto": false, "line": "Column · new · for a regular column", "pages": [["Column 1", "One piece: hook, point, turn, landing"]], "boards": [["Story Ideas", "Next week's ideas"]]},
  {"id": "show", "path": ["serial", "show"], "auto": false, "line": "Show · new · for a podcast or video series", "pages": [["Episode 1", "One episode’s running order"]], "boards": [["Story Ideas", "Ideas for the next episodes"]]},
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> {"id": "show", "path": ["serial", "show"], "auto": false, "line": "Show · new · for a podcast or video series", "pages": [["Episode 1", "One episode's running order"]], "boards": [["Story Ideas", "Ideas for the next episodes"]]},
  {"id": "story-collection", "path": ["collection", "stories"], "auto": false, "line": "Story Collection · new · for stories that belong together", "pages": [["Linked Stories", "Your stories, one Section each"]], "boards": [["From My Pages", "Your stories in the order you will try"]]},
  {"id": "essay-collection", "path": ["collection", "essays"], "auto": false, "line": "Essay Collection · new · for essays around one life or subject", "pages": [["Memoir in Essays", "Your essays, one Section each"]], "boards": [["From My Pages", "Your essays in the order you will try"]]},
  {"id": "job-search", "path": ["more", "grant", "job"], "auto": false, "line": "Job Search · new · for applications you adapt", "pages": [["Cover Letter", "Why this role, why you, the ask"], ["Bio", "A short one and a long one"]], "boards": []},
];
const TOTAL = TYPES.length;
// what the type is for, with a capital: the Project is named for its type here (Fable, Jan 1)
const lineNow = (was) => { const l = was.split(' · ')[2]; return l[0].toUpperCase() + l.slice(1); };
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1400)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const J = (v) => JSON.stringify(v);
const same = (got, want) => J([...got].map(J).sort()) === J([...want].map(J).sort());

const ROOM = `(() => {
  const r = document.querySelector('[data-project-room]'); if (!r) return null;
  const text = (root, sel) => { const e = root.querySelector(sel); return e ? e.textContent.trim() : null; };
  const cards = (g) => [...r.querySelectorAll('[data-room-group=' + g + '] [data-room-card]')].map((c) => [text(c, '[data-room-card-name]'), text(c, '[data-room-card-line]')]);
  return { id: r.dataset.projectRoom, line: text(r, '[data-room-line]'), foot: text(r, '[data-room-foot]'), tip: text(r, '[data-room-tip]'), pages: cards('pages'), boards: cards('boards'), boardsHead: !!r.querySelector('[data-room-group=boards]') };
})()`;

async function press(app, sel, wait = 500) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const top = document.elementFromPoint(x, y); return top && (e === top || e.contains(top)) ? { x, y } : { why: 'covered' }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
async function open(app, plans) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-pg-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=${plans}#/page/pg-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
const openProjects = async (app) => ((await app.evalJs("!!document.querySelector('.wz-reorg-projects')")) ? { pressed: true } : press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800));
let DRAWERS = '';   // written inside the run, after the seams are up (item141, the settle guard)
/** A Project made through the guide; says what it made, whether every press landed, and the room as it stands right after. */
async function start(app, path) {
  const had = new Set((await app.evalJs(DRAWERS)).map((d) => d.id));
  await openProjects(app);
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
  //> const steps = [await press(app, '[data-new=project]', 800)];
  const steps = [await press(app, '[data-new=project]', 800), await press(app, '[data-project-guide]', 600)];
  for (const sel of path) steps.push(await press(app, sel, 700));
  steps.push(await press(app, '[data-guide] [data-guide-start]', 2500));
  const made = (await app.evalJs(DRAWERS)).find((d) => !had.has(d.id));
  return { id: made?.id ?? 'none', name: made?.name ?? null, pressed: steps.every((s) => s.pressed), steps, room: await app.evalJs(ROOM), hash: await app.evalJs('location.hash') };
}
async function look(app, drawerId) {
  await openProjects(app);
  //> const p = await press(app, `[data-room-door=${q(drawerId)}]`, 900);
  const p = await roomByMenu(app, drawerId);
  return { pressed: !!p.pressed, room: await app.evalJs(ROOM) };
}
const shut = async (app) => { await app.key('Escape'); await sleep(500); };
const sel = (id) => (id === 'more' ? '[data-guide] [data-guide-more]' : `[data-guide] [data-guide-option=${id}]`);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-reorg','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  DRAWERS = "(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]').filter((d) => !d.deletedAt).map((d) => ({ id: d.id, name: d.name })); })()";
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page to start from', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  for (const t of TYPES) {
    // each type starts from the same Page and a fresh screen
    await open(app, '1');
    const made = await start(app, t.path.map(sel));
    let room = made.room, how = 'at arrival';
    if (!t.auto && made.id !== 'none' && !room) { const l = await look(app, made.id); room = l.room; how = 'first look from its row'; }
    const arrivedRight = t.auto ? !!made.room && made.room.id === made.id : made.room === null;
    ok(`${t.id}: ${t.auto ? 'opens by itself' : 'arrives with no screen; the first look from its row'} with its line and each card's`,
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
      //> made.pressed && made.id !== 'none' && arrivedRight && !!room && room.line === t.line && room.foot === null && room.tip === null && same(room.pages, t.pages) && same(room.boards, t.boards) && room.boardsHead === (t.boards.length > 0),
      made.pressed && made.id !== 'none' && arrivedRight && !!room && room.line === lineNow(t.line) && room.foot === null && room.tip === null && same(room.pages, t.pages) && same(room.boards, t.boards) && room.boardsHead === (t.boards.length > 0),
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
      //> { how, pressed: made.pressed, atArrival: made.room, room, want: { line: t.line, pages: t.pages, boards: t.boards } });
      { how, pressed: made.pressed, atArrival: made.room, room, want: { line: lineNow(t.line), pages: t.pages, boards: t.boards } });
    await shut(app);
  }
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === TOTAL ? `\nPROJECT-ROOM-ALL VERIFY: PASS (${checks.length} checks)` : `\nPROJECT-ROOM-ALL VERIFY: FAIL - ${checks.length - passed}/${TOTAL} failed`);
process.exit(passed === checks.length && checks.length === TOTAL ? 0 : 1);
