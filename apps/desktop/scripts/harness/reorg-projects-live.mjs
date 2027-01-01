// THE PROJECTS GUIDE, LIVE (Fable, Nov 30, 3:00 pm and 5:50 pm; project-presets.md). Machina, ?reorg=1; Arbor and Flux for the tiles. The fixture is one loose page she is on.
//   G1  the Projects pop-out's "+" opens the Guide as "New Project": Nick's six tiles, each with its picture and hint; Something Else adds Book, Screenplay, Grant or Pitch; Close writes nothing
//   G2  resting on a tile that lands at once shows "It Makes": its Pages and Boards by name
//   G3  Serial, Web Serial: the landing names Serial with It Makes, and its "?" shows the type's line
//   S1  Start makes one Project "Serial": Episode 1 and Story Bible (its five Sections), Series Arc and Character Study; Character Study linked to Episode 1; the Series Arc is the Story Bible's Plan Board with four cards; the walk's place is saved; she is on Episode 1
//   S2  Screenplay: a script Page, and its Plan Board "Fifteen Beats" with the beats on it
//   S3  Worldbuilding twice: the second is "Worldbuilding 2", and she lands on the Worldbuilding Board
//   S4  Not Sure Yet, Start: "Empty Project" with one blank Page
//   T1  Arbor and Flux open the same six tiles with their pictures
// Run (the Actions harness):  node apps/desktop/scripts/harness/reorg-projects-live.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const STORE = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); return { drawers: g('writer-studio-drawers').filter((d) => !d.deletedAt), sets: g('writer-studio-projects').filter((p) => !p.deletedAt), entries: g('writer-studio-journal-entries').filter((e) => !e.deletedAt) }; })()";
// one Project's contents, by name
const PROJECT = (s, name) => {
  const d = s.drawers.find((x) => x.name === name); if (!d) return null;
  const sets = s.sets.filter((p) => p.drawerId === d.id);
  const entries = s.entries.filter((e) => sets.some((p) => p.id === e.projectId));
  const pages = entries.filter((e) => e.pageType !== 'board'), boards = entries.filter((e) => e.pageType === 'board');
  return { d, sets, pages, boards, board: (n) => boards.find((b) => (b.text || '').split('\n')[0] === n), setPages: (n) => { const set = sets.find((p) => p.title === n); return set ? pages.filter((e) => e.projectId === set.id).sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)) : []; } };
};
const links = (e) => (e?.pageLinks || []).filter((l) => !l.deletedAt).map((l) => l.bEntryId);
const GUIDE = "(() => { const g = document.querySelector('[data-guide][data-guide-kind-of=projects]'); if (!g) return null; return { head: (g.querySelector('.guide-top-name') || {}).textContent, tiles: [...g.querySelectorAll('[data-guide-option]')].map((b) => ({ id: b.dataset.guideOption, word: (b.querySelector('.guide-ans-word') || {}).textContent, hint: (b.querySelector('[data-guide-hint]') || {}).textContent || null, art: !!b.querySelector('[data-guide-art] svg') })), makes: [...g.querySelectorAll('[data-guide-makes] [data-makes]')].map((e) => e.textContent) }; })()";

async function open(app, theme = 'machina') {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-pg-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/pg-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
const click = async (app, sel, wait = 400) => { const hit = await app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
async function openGuide(app) {
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await click(app, '[data-reorg-rail] [data-category=reorg-projects]', 700);
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
  //> await click(app, '[data-new=project]', 700);
  await click(app, '[data-new=project]', 700); await click(app, '[data-project-guide]', 600);
}
const answer = (app, id) => click(app, `[data-guide] [data-guide-option=${id}]`);
const start = (app) => click(app, '[data-guide] [data-guide-start]', 1800);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  await open(app);
  const before = await app.evalJs(STORE);
  await openGuide(app);
  const g1 = await app.evalJs(GUIDE);
  await click(app, '[data-guide] [data-guide-more]');
  const g1more = await app.evalJs(GUIDE);
  await click(app, '[data-guide] [data-guide-close]');
  const closed = await app.evalJs(STORE);
  ok('G1 the Projects "+" opens "New Project": the six tiles with their pictures and hints; Something Else adds Book, Screenplay, Grant or Pitch; Close writes nothing',
    !!g1 && g1.head === 'New Project' && g1.tiles.map((t) => t.word).join('|') === 'Worldbuilding|Research|Column or Blog|Class Assignments|Serial|Collection' && g1.tiles.every((t) => t.art && t.hint)
      // PARKED (PRESETS-B, Dec 1, the second wave: the Work Project answer is drawn now that its type is in the app; Fable, Dec 1 8:52 pm). The original, verbatim:
      //>&& !!g1more && g1more.tiles.map((t) => t.word).slice(6).join('|') === 'Book|Screenplay|Grant or Pitch' && closed.drawers.length === before.drawers.length && closed.entries.length === before.entries.length, { g1, more: g1more && g1more.tiles.length });
      // PARKED (PRESETS-B, Dec 16: Plans is on in Machina for everyone, so the Game answer is drawn). The former line, verbatim:
      //>&& !!g1more && g1more.tiles.map((t) => t.word).slice(6).join('|') === 'Book|Screenplay|Grant or Pitch|Work Project' && closed.drawers.length === before.drawers.length && closed.entries.length === before.entries.length, { g1, more: g1more && g1more.tiles.length });
      && !!g1more && g1more.tiles.map((t) => t.word).slice(6).join('|') === 'Book|Screenplay|Grant or Pitch|Work Project|Game' && closed.drawers.length === before.drawers.length && closed.entries.length === before.entries.length, { g1, more: g1more && g1more.tiles.length });

  await openGuide(app);
  await app.evalJs("document.querySelector('[data-guide] [data-guide-option=worldbuilding]')?.focus(); null"); await sleep(300);
  const g2 = await app.evalJs(GUIDE);
  // PARKED (PRESETS-B, Dec 22, People and Houses): where Plans is on, Worldbuilding makes a People Board too. The former line, verbatim:
  //>ok('G2 resting on Worldbuilding shows "It Makes": World Bible, Worldbuilding, Character Study, Timeline', !!g2 && g2.makes.join('|') === 'World Bible|Worldbuilding|Character Study|Timeline', g2 && g2.makes);
  // PARKED (PRESETS-B, Dec 22: a Places Board stands beside People). The former line, verbatim:
  //>ok('G2 [people successor] resting on Worldbuilding shows "It Makes": World Bible, Worldbuilding, Character Study, Timeline, People', !!g2 && g2.makes.join('|') === 'World Bible|Worldbuilding|Character Study|Timeline|People', g2 && g2.makes);
  ok('G2 [Places successor] resting on Worldbuilding shows "It Makes": World Bible, Worldbuilding, Character Study, Timeline, People, Places', !!g2 && g2.makes.join('|') === 'World Bible|Worldbuilding|Character Study|Timeline|People|Places', g2 && g2.makes);

  await answer(app, 'serial'); await answer(app, 'web');
  const card = await app.evalJs("(() => { const c = document.querySelector('[data-guide] .guide-card'); return c ? { pick: c.dataset.guidePick, name: (c.querySelector('.guide-card-name') || {}).textContent, makes: [...c.querySelectorAll('[data-makes]')].map((e) => e.textContent) } : null; })()");
  await click(app, '[data-guide] [data-guide-why]');
  const why = await app.evalJs("(document.querySelector('[data-guide] [data-guide-note] .guide-note-line') || {}).textContent || null");
  await click(app, '[data-guide] [data-guide-note-back]');
  // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 1.1, POLISH: one set of words in every theme, so Machina says Page; Fable, Dec 1, 2:31 am). The original, verbatim:
  // ok('G3 Serial, Web Serial lands on Serial with It Makes, and "?" shows its line',
  //   !!card && card.pick === 'serial' && card.name === 'Serial' && card.makes.join('|') === 'Episode 1|Story Bible|Series Arc|Character Study' && why === 'A story published in instalments, with each episode on its own Doc.', { card, why });
  ok('G3 [one-words successor] Serial, Web Serial lands on Serial with It Makes, and "?" shows its line, which says Page',
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> !!card && card.pick === 'serial' && card.name === 'Serial' && card.makes.join('|') === 'Episode 1|Story Bible|Series Arc|Character Study' && why === 'A story published in instalments, with each episode on its own Page.', { card, why });
    !!card && card.pick === 'serial' && card.name === 'Serial' && card.makes.join('|') === 'Episode 1|Story Bible|Series Arc|Character Study' && why === 'A story published in installments, with each episode on its own Page.', { card, why });

  await start(app);
  let s = await app.evalJs(STORE);
  const serial = PROJECT(s, 'Serial');
  const hash = await app.evalJs('location.hash');
  const bible = serial ? serial.setPages('Story Bible') : [], episode = serial ? serial.setPages('Episode 1') : [];
  const arc = serial && serial.board('Series Arc'), cast = serial && serial.board('Character Study');
  const bibleDoc = serial && serial.sets.find((p) => p.title === 'Story Bible');
  const planPage = bible.find((e) => e.planBoardId);
  ok('S1 one Project "Serial": Episode 1 and Story Bible (five Sections), Series Arc and Character Study; the Study linked to Episode 1; the Arc is the Story Bible\'s Plan Board with four cards; the walk place saved; she is on Episode 1',
    !!serial && serial.sets.length === 2 && bible.length === 5 && bible.map((e) => e.pageSettings?.name).join('|') === 'Premise|World|Cast|Timeline|Open Threads' && episode.length === 1 && !!arc && !!cast
      && links(episode[0]).includes(cast.id) && !links(episode[0]).includes(arc.id) && !!planPage && planPage.planBoardId === arc.id && (arc.boxes || []).filter((b) => !b.deletedAt).length === 4
      && !!bibleDoc?.docSettings?.walk?.stepId && hash.includes(episode[0].id), { n: serial && [serial.sets.length, bible.length, episode.length], names: bible.map((e) => e.pageSettings?.name), plan: planPage && planPage.planBoardId, walk: bibleDoc && bibleDoc.docSettings, hash });

  await openGuide(app); await click(app, '[data-guide] [data-guide-more]'); await answer(app, 'screenplay'); await start(app);
  s = await app.evalJs(STORE);
  const sp = PROJECT(s, 'Screenplay');
  const feature = sp ? sp.setPages('Feature')[0] : null, beats = sp && sp.board('Fifteen Beats');
  ok('S2 Screenplay: a script Page, and its Plan Board "Fifteen Beats" with the beats on it',
    !!feature && feature.pageType === 'script' && !!beats && feature.planBoardId === beats.id && (beats.boxes || []).filter((b) => !b.deletedAt && b.kind === 'text').length >= 15, { type: feature && feature.pageType, plan: feature && feature.planBoardId, cards: beats && (beats.boxes || []).length });

  await open(app); await openGuide(app); await answer(app, 'worldbuilding'); await start(app);
  await open(app); await openGuide(app); await answer(app, 'worldbuilding'); await start(app);
  s = await app.evalJs(STORE);
  const second = PROJECT(s, 'Worldbuilding 2');
  const where = await app.evalJs('location.hash');
  ok('S3 a second Worldbuilding is "Worldbuilding 2", and she lands on its Worldbuilding Board', !!second && !!second.board('Worldbuilding') && where.includes(second.board('Worldbuilding').id), { names: s.drawers.map((d) => d.name), where });

  await open(app); await openGuide(app); await click(app, '[data-guide] [data-guide-not-sure]'); await start(app);
  s = await app.evalJs(STORE);
  const empty = PROJECT(s, 'Empty Project');
  ok('S4 Not Sure Yet, Start: "Empty Project" with one blank Page and no Board', !!empty && empty.pages.length === 1 && empty.boards.length === 0 && !empty.pages[0].text, { pages: empty && empty.pages.length });

  const themes = {};
  for (const theme of ['plateau', 'flux']) {
    await open(app, theme); await openGuide(app);
    const g = await app.evalJs(GUIDE);
    themes[theme] = g ? g.tiles.filter((t) => t.art).length : 0;
  }
  ok('T1 Arbor and Flux open the same six tiles with their pictures', themes.plateau === 6 && themes.flux === 6, themes);
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 8 ? `\nREORG-PROJECTS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-PROJECTS-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 8 ? 0 : 1);
