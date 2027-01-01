// THE TABLETOP CAMPAIGN PROJECT, LIVE (build step 3, slice T1; Fable, Dec 7, 8:46 am; tabletop-build-brief-dec7.md T1; the mockup C11). Machina, ?reorg=1, behind ?plans=1. The fixture is one loose page she is on.
//   OFF    the switch off (?plans=0): the Projects guide's "Something Else" is as it is today (Book, Screenplay, Grant or Pitch, Work Project) and has no Game answer
//   GUIDE  the switch on: "Something Else" adds a Game answer; pressing it lands on Tabletop Campaign with "It Makes" the nine names in order (the four Pages, then the five Boards), and its "?" shows the brief's line
//   ARRIVE Start makes one Project "Tabletop Campaign": four Pages in order (Campaign Bible, Session Notes, House Rules, Player Handout), each with the Sections the brief names; five Boards in order (World, People, Places,
//          Threads, Session Prep); World and People dealt from their decks, Places empty, Threads' three and Session Prep's four starter Cards; Threads is the Campaign Bible's Plan Board; the others are linked to the Bible; she
//          lands on the Campaign Bible
//   PLAIN  nothing about the type is saved: the Drawer holds only what every Drawer holds, and only the Session Notes Page's set has a kind
//   AGAIN  the switch turned off again (?plans=0): the Game answer is gone
// Every press is a trusted pointer event on a control shown to be reached first (no scripted click). Seeding goes through the app's seams.
// Run (the Actions harness):  node apps/desktop/scripts/harness/tabletop-live.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1100)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const STORE = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); return { drawers: g('writer-studio-drawers').filter((d) => !d.deletedAt), sets: g('writer-studio-projects').filter((p) => !p.deletedAt), entries: g('writer-studio-journal-entries').filter((e) => !e.deletedAt) }; })()";
const PROJECT = (s, name) => {
  const d = s.drawers.find((x) => x.name === name); if (!d) return null;
  const sets = s.sets.filter((p) => p.drawerId === d.id);
  const entries = s.entries.filter((e) => sets.some((p) => p.id === e.projectId));
  const pages = entries.filter((e) => e.pageType !== 'board'), boards = entries.filter((e) => e.pageType === 'board');
  return { d, sets, pages, boards, board: (n) => boards.find((b) => (b.text || '').split('\n')[0] === n), setPages: (n) => { const set = sets.find((p) => p.title === n); return set ? pages.filter((e) => e.projectId === set.id).sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)) : []; } };
};
const links = (e) => (e?.pageLinks || []).filter((l) => !l.deletedAt).map((l) => l.bEntryId);
const GUIDE = "(() => { const g = document.querySelector('[data-guide][data-guide-kind-of=projects]'); if (!g) return null; return { head: (g.querySelector('.guide-top-name') || {}).textContent, tiles: [...g.querySelectorAll('[data-guide-option]')].map((b) => ({ id: b.dataset.guideOption, word: ((b.querySelector('.guide-ans-word') || b).textContent || '').trim() })), makes: [...g.querySelectorAll('[data-makes]')].map((e) => e.textContent) }; })()";

// a REAL pointer press, after showing the control is seen and reached: it has a box, nothing covers its middle
async function press(app, sel, wait = 500) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}

// the Page open with the rail showing; `plans` is the switch asked at load ('1', '0', or null for no ask: the device's own memory)
async function open(app, plans) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-pg-1', 'drafting'); history.replaceState(null, '', '/?reorg=1${plans === null ? '' : `&plans=${plans}`}#/page/pg-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
async function openGuide(app) {
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800);
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
  //> return press(app, '[data-new=project]', 800);
  await press(app, '[data-new=project]', 800); return press(app, '[data-project-guide]', 600);
}
const closeGuide = (app) => press(app, '[data-guide] [data-guide-close]');

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  // ---------------------------------------------------------------- OFF
  // PARKED, NOT DELETED (Fable, Dec 16, 6:20 pm: Plans is on for a device that asked for nothing, so "off" is now asked for). The former lines, verbatim; the check below them is unchanged and reads the same thing:
  //>  // ---------------------------------------------------------------- OFF: the device remembers nothing, no switch asked
  //>  await open(app, null);
  await open(app, '0');
  const opened0 = await openGuide(app);
  const more0 = await press(app, '[data-guide] [data-guide-more]');
  const g0 = await app.evalJs(GUIDE);
  ok('OFF the switch off: "Something Else" is as it is today (Book, Screenplay, Grant or Pitch, Work Project) and has no Game answer',
    !!g0 && g0.tiles.map((t) => t.word).slice(6).join('|') === 'Book|Screenplay|Grant or Pitch|Work Project' && !g0.tiles.some((t) => t.id === 'game'), { opened0, more0, tiles: g0 && g0.tiles });
  await closeGuide(app);

  // ---------------------------------------------------------------- GUIDE: the switch on
  await open(app, '1');
  const opened1 = await openGuide(app);
  const more1 = await press(app, '[data-guide] [data-guide-more]');
  const g1 = await app.evalJs(GUIDE);
  const gameAnswer = g1 && g1.tiles.find((t) => t.id === 'game');
  const pressedGame = await press(app, '[data-guide] [data-guide-option=game]', 700);
  const card = await app.evalJs("(() => { const c = document.querySelector('[data-guide] .guide-card'); return c ? { pick: c.dataset.guidePick, name: (c.querySelector('.guide-card-name') || {}).textContent, makes: [...c.querySelectorAll('[data-makes]')].map((e) => e.textContent) } : null; })()");
  await press(app, '[data-guide] [data-guide-why]');
  const why = await app.evalJs("(document.querySelector('[data-guide] [data-guide-note] .guide-note-line') || {}).textContent || null");
  await press(app, '[data-guide] [data-guide-note-back]');
  ok('GUIDE the switch on: "Something Else" adds Game; pressing it lands on Tabletop Campaign with "It Makes" its nine names in order, and its "?" shows the brief\'s line',
    !!gameAnswer && !!pressedGame.pressed && !!card && card.pick === 'tabletop-campaign' && card.name === 'Tabletop Campaign'
      && card.makes.join('|') === 'Campaign Bible|Session Notes|House Rules|Player Handout|World|People|Places|Threads|Session Prep'
      && why === 'For game masters: a campaign bible, notes for every session, and Boards for your world, people, places and open threads.', { opened1, more1, gameAnswer, pressedGame, card, why });

  // ---------------------------------------------------------------- ARRIVE
  const started = await press(app, '[data-guide] [data-guide-start]', 2500);
  const s = await app.evalJs(STORE);
  const tt = PROJECT(s, 'Tabletop Campaign');
  const hash = await app.evalJs('location.hash');
  const pageNames = ['Campaign Bible', 'Session Notes', 'House Rules', 'Player Handout'];
  const sectionsOf = (name) => (tt ? tt.setPages(name).map((e) => e.pageSettings?.name) : []);
  const wantSections = {
    'Campaign Bible': ['The Pitch', 'Tone and Lines', 'The World in Brief', 'Powers and Factions', 'The Party', 'Open Questions'],
    'Session Notes': ['Session 1'],
    'House Rules': ['Table Rules', 'Rulings So Far', 'Changes to the Game'],
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> 'Player Handout': ['What You Know', 'Where You Are', 'Who You Have Met', 'Rumours'],
    'Player Handout': ['What You Know', 'Where You Are', 'Who You Have Met', 'Rumors'],
  };
  ok('ARRIVE-PAGES Start makes one Project "Tabletop Campaign" of four Pages in order (Campaign Bible, Session Notes, House Rules, Player Handout), each with the Sections the brief names',
    !!started.pressed && !!tt && J2(tt.sets.map((p) => p.title)) === J2(pageNames) && pageNames.every((n) => J2(sectionsOf(n)) === J2(wantSections[n])), { started, sets: tt && tt.sets.map((p) => p.title), sections: pageNames.map(sectionsOf) });
  const live = (b) => ((b && b.boxes) || []).filter((x) => !x.deletedAt && !x.purgedAt && x.kind === 'text');
  const titleOf = (x) => (x.text || '').split('\n')[0];
  const boardNames = ['World', 'People', 'Places', 'Threads', 'Session Prep'];
  const boards = boardNames.map((n) => tt && tt.board(n));
  const [world, people, places, threads, prep] = boards;
  const bible = tt ? tt.setPages('Campaign Bible')[0] : null;
  const bibleWithPlan = tt ? tt.setPages('Campaign Bible').find((e) => e.planBoardId) : null;
  ok('ARRIVE-BOARDS five Boards (World, People, Places, Threads, Session Prep); World and People dealt from their decks, Places empty, Threads\' three Cards and Session Prep\'s four, in order with their questions',
    boards.every(Boolean) && live(world).length > 0 && live(people).length > 0 && live(places).length === 0
      && J2(live(threads).map(titleOf)) === J2(['Open Plots', 'Promises Made', 'Clocks Ticking'])
      && J2(live(threads).map((x) => x.prompt)) === J2(['What is unresolved?', 'What did you tell the players would matter?', 'What happens if the party does nothing?'])
      && J2(live(prep).map(titleOf)) === J2(["Tonight’s Scenes", 'Encounters', 'Secrets and Clues', 'Loose Ends From Last Time']),
      // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
      //> && J2(live(prep).map(titleOf)) === J2(["Tonight's Scenes", 'Encounters', 'Secrets and Clues', 'Loose Ends From Last Time']),
    { found: boards.map(Boolean), world: live(world).length, people: live(people).length, places: live(places).length, threads: live(threads).map(titleOf), prep: live(prep).map(titleOf) });
  ok('ARRIVE-LINKS Threads is the Campaign Bible\'s Plan Board; World, People, Places and Session Prep are linked to the Bible; she lands on the Campaign Bible',
    !!bible && !!bibleWithPlan && !!threads && bibleWithPlan.planBoardId === threads.id && [world, people, places, prep].every((b) => links(bible).includes(b.id)) && !links(bible).includes(threads.id) && hash.includes(bible.id),
    { plan: bibleWithPlan && bibleWithPlan.planBoardId, threads: threads && threads.id, links: bible && links(bible), hash });
  const plainKeys = tt ? Object.keys(tt.d).sort().join(',') : '';
  const ALLOWED = ['createdAt', 'id', 'name', 'order', 'updatedAt'];
  // PARKED (VISUAL-B, Dec 9, build step 3 S2; Nick said yes to the kind: the Session Notes Page now carries it, so that Session to Story can know the Page). The original, verbatim:
  //>ok('PLAIN nothing about the type is saved: the Drawer holds only what every Drawer holds, and none of the four Pages\' sets has a kind',
  //>!!tt && Object.keys(tt.d).every((k) => ALLOWED.includes(k)) && tt.sets.length === 4 && tt.sets.every((p) => p.kind === undefined), { keys: tt && Object.keys(tt.d).sort(), kinds: tt && tt.sets.map((p) => p.kind) });
  ok('PLAIN nothing about the type is saved: the Drawer holds only what every Drawer holds, and of the four Pages\' sets only Session Notes has a kind (session-notes)',
    !!tt && Object.keys(tt.d).every((k) => ALLOWED.includes(k)) && tt.sets.length === 4 && tt.sets.every((p) => p.kind === (p.title === 'Session Notes' ? 'session-notes' : undefined)), { keys: tt && Object.keys(tt.d).sort(), kinds: tt && tt.sets.map((p) => [p.title, p.kind ?? null]) });

  // ---------------------------------------------------------------- AGAIN: the switch turned off
  await open(app, '0');
  await openGuide(app);
  await press(app, '[data-guide] [data-guide-more]');
  const g2 = await app.evalJs(GUIDE);
  ok('AGAIN the switch turned off again (?plans=0): the Game answer is gone and the Project she made stays an ordinary Project', !!g2 && !g2.tiles.some((t) => t.id === 'game') && !!PROJECT(await app.evalJs(STORE), 'Tabletop Campaign'), { tiles: g2 && g2.tiles.map((t) => t.id) });
  return checks;
});

function J2(v) { return JSON.stringify(v); }
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 7 ? `\nTABLETOP-LIVE VERIFY: PASS (${checks.length} checks)` : `\nTABLETOP-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 7 ? 0 : 1);
