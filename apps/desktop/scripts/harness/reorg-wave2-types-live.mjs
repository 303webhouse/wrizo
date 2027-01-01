// THE SECOND WAVE'S PROJECT TYPES, LIVE (Fable, Dec 1, 8:52 pm: "§5's Project types come in as their pieces land, through the Projects guide you built"; project-presets.md section 3). Machina, ?reorg=1; the fixture is one loose page she is on.
//   W1  Serial, TV Series asks question 3, "Half-Hour or Hour?"; Half-Hour: the landing names TV Series with It Makes (Series Bible, Pilot, Series Arc), and Start makes the Project: the Series Bible (its seven Sections), the Pilot as a TV Half-Hour script Page, and the Series Arc linked to the Bible
//   W2  the same with Hour: the Pilot is a TV Hour script Page (Teaser and five Acts)
//   W3  Collection, Poems: Poetry Collection arrives with one Page of nine Sections (Poem 1 to Poem 5 among them) and two Boards, Collection Order and Image Bank (three Image cards); the Boards are linked to the Page
//   W4  Grant or Pitch, Job Search: a Cover Letter (three Sections) and a Bio (two), and no Board
//   W5  Something Else, Work Project, Project I Run: three Pages (Project Brief, Status Update, Meeting Minutes) and the Stakeholder Map with its three cards
//   W6  Book, Nonfiction: a Nonfiction Book Page of twelve Sections, an Interview Notes Board (two cards) and an empty Clippings Board
// Run (the Actions harness):  node apps/desktop/scripts/harness/reorg-wave2-types-live.mjs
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
  const names = (pages) => pages.map((e) => e.pageSettings?.name || '');
  const live = (b) => (b.boxes || []).filter((x) => !x.deletedAt && x.kind === 'text');

  // W1 TV Series, Half-Hour
  await openGuide(app); await answer(app, 'serial'); await answer(app, 'tv');
  const q3 = await app.evalJs("(() => { const g = document.querySelector('[data-guide][data-guide-kind-of=projects]'); return g ? [...g.querySelectorAll('[data-guide-option]')].map((b) => [b.dataset.guideOption, (b.textContent || '').replace(/\\s+/g, ' ').trim()]) : null; })()");
  await answer(app, 'half');
  const card = await app.evalJs("(() => { const c = document.querySelector('[data-guide] .guide-card'); return c ? { pick: c.dataset.guidePick, name: (c.querySelector('.guide-card-name') || {}).textContent, makes: [...c.querySelectorAll('[data-makes]')].map((e) => e.textContent) } : null; })()");
  await start(app);
  let s = await app.evalJs(STORE);
  let tv = PROJECT(s, 'TV Series');
  let bible = tv ? tv.setPages('Series Bible') : [], pilot = tv ? tv.setPages('Pilot') : [], arc = tv && tv.board('Series Arc');
  ok('W1 Serial, TV Series asks "Half-Hour or Hour?"; Half-Hour lands on TV Series (Series Bible, Pilot, Series Arc) and Start makes a Series Bible of seven Sections, a Half-Hour script Pilot and the Series Arc linked to the Bible',
    !!q3 && q3.map((x) => x[0]).join('|') === 'half|hour' && q3.map((x) => x[1]).join('|').includes('Half-Hour') && !!card && card.pick === 'tv-series' && card.makes.join('|') === 'Series Bible|Pilot|Series Arc'
      && !!tv && bible.length === 7 && names(bible).join('|') === 'Logline|The World|Characters|The Pilot|Season One|Future Seasons|Why Now' && pilot.length === 4 && pilot.every((e) => e.pageType === 'script') && names(pilot).join('|') === 'Cold Open|Act One|Act Two|Tag'
      && !!arc && links(bible[0]).includes(arc.id), { q3, card, bible: names(bible), pilot: names(pilot), types: pilot.map((e) => e.pageType) });

  // W2 TV Series, Hour
  await open(app); await openGuide(app); await answer(app, 'serial'); await answer(app, 'tv'); await answer(app, 'hour'); await start(app);
  s = await app.evalJs(STORE);
  tv = PROJECT(s, 'TV Series 2'); pilot = tv ? tv.setPages('Pilot') : [];
  ok('W2 TV Series, Hour: the Pilot is a TV Hour script Page: Teaser and five Acts', !!tv && pilot.length === 6 && pilot.every((e) => e.pageType === 'script') && names(pilot).join('|') === 'Teaser|Act One|Act Two|Act Three|Act Four|Act Five', { pilot: names(pilot) });

  // W3 Poetry Collection
  await open(app); await openGuide(app); await answer(app, 'collection'); await answer(app, 'poems'); await start(app);
  s = await app.evalJs(STORE);
  const po = PROJECT(s, 'Poetry Collection');
  const poPage = po ? po.setPages('Poetry Collection') : [], order = po && po.board('Collection Order'), bank = po && po.board('Image Bank');
  ok('W3 Collection, Poems: Poetry Collection arrives with one Page of nine Sections (Poem 1 to Poem 5 among them), a Collection Order Board and an Image Bank of three Image cards, both linked to the Page',
    !!po && poPage.length === 9 && ['Poem 1', 'Poem 2', 'Poem 3', 'Poem 4', 'Poem 5'].every((n) => names(poPage).includes(n)) && !!order && !!bank && live(order).length === 0 && live(bank).length === 3
      && links(poPage[0]).includes(order.id) && links(poPage[0]).includes(bank.id), { n: poPage.length, names: names(poPage), bank: bank && live(bank).length });

  // W4 Job Search
  await open(app); await openGuide(app); await click(app, '[data-guide] [data-guide-more]'); await answer(app, 'grant'); await answer(app, 'job'); await start(app);
  s = await app.evalJs(STORE);
  const job = PROJECT(s, 'Job Search');
  const cover = job ? job.setPages('Cover Letter') : [], bio = job ? job.setPages('Bio') : [];
  // SUPERSEDED (PRESETS-B, Dec 27: the receiver's first lines, the Headline, curly names; Fable, Dec 27, 3:45 and 4:05). As it stood:
  //> ok('W4 Grant or Pitch, Job Search: a Cover Letter of three Sections and a Bio of two, and no Board', !!job && cover.length === 3 && names(cover).join('|') === 'Why This Role|Why Me|The Ask' && bio.length === 2 && names(bio).join('|') === 'Short|Long' && job.boards.length === 0, { cover: names(cover), bio: names(bio), boards: job && job.boards.length });
  ok('W4 Grant or Pitch, Job Search: a Cover Letter of four Sections and a Bio of two, and no Board', !!job && cover.length === 4 && names(cover).join('|') === 'Addresses|Why This Role|Why Me|The Ask' && bio.length === 2 && names(bio).join('|') === 'Short|Long' && job.boards.length === 0, { cover: names(cover), bio: names(bio), boards: job && job.boards.length });

  // W5 Work Project
  await open(app); await openGuide(app); await click(app, '[data-guide] [data-guide-more]'); await answer(app, 'work'); await answer(app, 'run'); await start(app);
  s = await app.evalJs(STORE);
  const wp = PROJECT(s, 'Work Project');
  const sm = wp && wp.board('Stakeholder Map');
  ok('W5 Something Else, Work Project, Project I Run: Project Brief, Status Update and Meeting Minutes, and the Stakeholder Map with its three cards',
    !!wp && ['Project Brief', 'Status Update', 'Meeting Minutes'].every((n) => wp.setPages(n).length > 0) && wp.sets.length === 3 && !!sm && live(sm).length === 3, { sets: wp && wp.sets.map((x) => x.title), cards: sm && live(sm).length });

  // W6 Nonfiction Book
  await open(app); await openGuide(app); await click(app, '[data-guide] [data-guide-more]'); await answer(app, 'book'); await answer(app, 'nonfiction'); await start(app);
  s = await app.evalJs(STORE);
  const nf = PROJECT(s, 'Nonfiction Book');
  const nfPage = nf ? nf.setPages('Nonfiction Book') : [], notes = nf && nf.board('Interview Notes'), clip = nf && nf.board('Clippings');
  ok('W6 Book, Nonfiction: a Nonfiction Book Page of twelve Sections, an Interview Notes Board of two cards and an empty Clippings Board', !!nf && nfPage.length === 12 && names(nfPage)[0] === 'Introduction' && names(nfPage).includes('Chapter 8') && !!notes && live(notes).length === 2 && !!clip && live(clip).length === 0, { n: nfPage.length, notes: notes && live(notes).length });
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 6 ? `\nREORG-WAVE2-TYPES-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-WAVE2-TYPES-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 6 ? 0 : 1);
