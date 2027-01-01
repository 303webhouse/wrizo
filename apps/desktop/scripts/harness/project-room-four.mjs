// THE PROJECT ROOM FOR FOUR MORE TYPES, LIVE (VISUAL-B, Dec 10; my twelve lines of 6:40 am; Fable, 7:31 am: GO, "it opens by itself at arrival only when FOUR or more things arrived ... With three or fewer she lands on
// the Page with the caret, as today, and the screen is one press away on the Project's row ... All four types get their lines either way"). Machina, ?reorg=1, behind ?plans=1. Every press is a trusted pointer press.
//
// SERIAL   four things: it arrives with the room up, its line with "new", each card's line; no foot
// THREE    a Screenplay (three things) arrives on its Page with no room
// FIRST    the first look from its row says the Screenplay's line and each card's
// LATER    the next look says none of them
// NOVEL    a Novel with a Plan: no room by itself; the Plan is the novel's own, in the Project with it and named for it (Dec 25)
// PAPER    a Research Paper: no room by itself; the first look has its lines
// TWO      a Novel with nothing yet (two things): no room by itself; the first look has its two lines
// RELOAD   after a reload the first look has no lines: nothing was kept
// SAVES    the first look writes nothing
// OFF      the switch off: a Serial arrives with no room
// Run (the Actions harness):  node apps/desktop/scripts/harness/project-room-four.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E - the list's rows carry one ⋯): a Project's room is a line of its row's menu. Each old line is kept verbatim (//>) with its successor.
import { roomByMenu, roomDoors } from './one-list/doors.mjs';

process.env.WS_PLACE = '1';
const TOTAL = 10;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1400)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const J = (v) => JSON.stringify(v);

const ROOM = `(() => {
  const r = document.querySelector('[data-project-room]'); if (!r) return null;
  const text = (root, sel) => { const e = root.querySelector(sel); return e ? e.textContent.trim() : null; };
  const cards = (g) => [...r.querySelectorAll('[data-room-group=' + g + '] [data-room-card]')].map((c) => [text(c, '[data-room-card-name]'), text(c, '[data-room-card-line]')]);
  return { id: r.dataset.projectRoom, line: text(r, '[data-room-line]'), foot: text(r, '[data-room-foot]'), tip: text(r, '[data-room-tip]'), pages: cards('pages'), boards: cards('boards') };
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
const OPT = (id) => `[data-guide] [data-guide-option=${id}]`;
const MORE = '[data-guide] [data-guide-more]';
const CAST = 'Wants, wounds, voices, and who they are to each other';
const noLines = (room) => !!room && [...room.pages, ...room.boards].every((c) => c[1] === null);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-reorg','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  DRAWERS = "(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]').filter((d) => !d.deletedAt).map((d) => ({ id: d.id, name: d.name })); })()";
  const RAW = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return ['writer-studio-drawers', 'writer-studio-projects', 'writer-studio-journal-entries'].map((k) => localStorage.getItem(k) || ''); })()";
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page to start from', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  await open(app, '1');

  const serial = await start(app, [OPT('serial'), OPT('web')]);
  const sr = serial.room;
  ok('SERIAL four things: it arrives with the room up, its line with "new", each card\'s line, no foot',
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> serial.pressed && !!sr && sr.id === serial.id && sr.line === 'Serial · new · for stories told in instalments' && sr.foot === null && sr.tip === null
    // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
    //> serial.pressed && !!sr && sr.id === serial.id && sr.line === 'Serial · new · for stories told in installments' && sr.foot === null && sr.tip === null
    serial.pressed && !!sr && sr.id === serial.id && sr.line === 'For stories told in installments' && sr.foot === null && sr.tip === null
      // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
      //> && J(sr.pages) === J([['Episode 1', 'One instalment; each new one is its own Page'], ['Story Bible', 'What stays true: world, cast, timeline, open threads']])
      && J(sr.pages) === J([['Episode 1', 'One installment; each new one is its own Page'], ['Story Bible', 'What stays true: world, cast, timeline, open threads']])
      && J(sr.boards) === J([['Series Arc', 'The long question, then one turn an episode'], ['Character Study', 'Who comes back, and what they want across the run']]), serial);
  await shut(app);

  const script = await start(app, [MORE, OPT('screenplay')]);
  ok('THREE a Screenplay arrives on its Page with no room', script.pressed && script.name === 'Screenplay' && script.room === null && /^#\/(page|script)\//.test(script.hash), script);

  const first = await look(app, script.id);
  const fr = first.room;
  ok('FIRST the first look from its row says the Screenplay\'s line and each card\'s',
    // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
    //> first.pressed && !!fr && fr.line === 'Screenplay · new · for feature films, act by act' && J(fr.pages) === J([['Feature', 'Your script, in four acts']])
    first.pressed && !!fr && fr.line === 'For feature films, act by act' && J(fr.pages) === J([['Feature', 'Your script, in four acts']])
      && J(fr.boards) === J([['Fifteen Beats', 'The film’s turns in order: the script’s Plan'], ['Character Study', CAST]]), first);
      // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
      //> && J(fr.boards) === J([['Fifteen Beats', 'The film\'s turns in order: the script\'s Plan'], ['Character Study', CAST]]), first);
  await shut(app);

  const later = await look(app, script.id);
  // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
  //> ok('LATER the next look says none of them', later.pressed && !!later.room && later.room.line === 'Project' && noLines(later.room), later);
  ok('LATER the next look says none of them', later.pressed && !!later.room && later.room.line === null && noLines(later.room), later);
  await shut(app);

  const novel = await start(app, [MORE, OPT('book'), OPT('novel'), OPT('person')]);
  const nl = await look(app, novel.id);
  const nr = nl.room;
  // the Plan did arrive, on the Page itself: without this the check would pass on a Novel that got no Plan
  const planned = await app.evalJs(`(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const sets = g('writer-studio-projects').filter((p) => p.drawerId === ${q(novel.id)}).map((p) => p.id); const es = g('writer-studio-journal-entries'); const page = es.find((e) => sets.includes(e.projectId) && e.planBoardId && !e.deletedAt); const board = page && es.find((e) => e.id === page.planBoardId); return board ? { cards: (board.boxes || []).length, inProject: !!board.projectId } : null; })()`);
  // SUCCESSOR (Fable, Dec 25: a Page's Board belongs where the Page does, so her novel's Plan is in the Project and in its room, by the novel's name). As it stood, verbatim:
  //> ok('NOVEL with a Plan: no room by itself; the Plan is the Page\'s own and the first look has the Project\'s one Board',
  //>   novel.pressed && novel.room === null && nl.pressed && !!nr && nr.line === 'Novel · new · for one long story, chapter by chapter' && J(nr.pages) === J([['Novel', 'Front matter and chapters, one Section each']])
  //>     && J(nr.boards) === J([['Character Study', CAST]]) && !!planned && planned.cards > 0 && !planned.inProject, { novel, nl, planned });
  ok('NOVEL with a Plan: no room by itself; the first look has the Project\'s Board and the novel\'s own Plan, by the novel\'s name and never "Front Matter"',
    // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
    //> novel.pressed && novel.room === null && nl.pressed && !!nr && nr.line === 'Novel · new · for one long story, chapter by chapter' && J(nr.pages) === J([['Novel', 'Front matter and chapters, one Section each']])
    novel.pressed && novel.room === null && nl.pressed && !!nr && nr.line === 'For one long story, chapter by chapter' && J(nr.pages) === J([['Novel', 'Front matter and chapters, one Section each']])
      && J([...nr.boards].sort((a, b) => a[0].localeCompare(b[0]))) === J([['Character Study', CAST], ['Novel — plan', null]]) && !!planned && planned.cards > 0 && planned.inProject, { novel, nl, planned });
  await shut(app);

  // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten, and Research's Term Paper and Research Study; Fable, Dec 26). As it stood:
  //> const paper = await start(app, [OPT('research'), OPT('paper')]);
  const paper = await start(app, [OPT('research'), OPT('study')]);
  const pl = await look(app, paper.id);
  const pr = pl.room;
  ok('PAPER a Research Paper: no room by itself; the first look has its lines',
    // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten, and Research's Term Paper and Research Study; Fable, Dec 26). As it stood:
    //> paper.pressed && paper.room === null && pl.pressed && !!pr && pr.line === 'Research Paper · new · for a question, what you read and what you found'
    //> && J(pr.pages) === J([['Academic Research', 'Title page to appendix, in reading order']])
    //> && J(pr.boards) === J([['Literature Map', 'What you have read, grouped by theme'], ['Narrow My Question', 'From a topic to a question you can answer']]), { paper, pl });
    // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
    //> paper.pressed && paper.room === null && pl.pressed && !!pr && pr.line === 'Research Study · new · for a question, what you read and what you found'
    paper.pressed && paper.room === null && pl.pressed && !!pr && pr.line === 'For a question, what you read and what you found'
      && J(pr.pages) === J([['Academic Research', 'Title page to appendix, in reading order']])
      && J(pr.boards) === J([['Literature Map', 'What you have read, grouped by theme'], ['Narrow My Question', 'From a topic to a question you can answer']]), { paper, pl });
  await shut(app);

  const bare = await start(app, [MORE, OPT('book'), OPT('novel'), OPT('nothing')]);
  const before = await app.evalJs(RAW);
  const bl = await look(app, bare.id);
  await sleep(3200);
  const br = bl.room;
  ok('TWO a Novel with nothing yet: no room by itself; the first look has its two lines',
    bare.pressed && bare.room === null && bl.pressed && !!br && J(br.pages) === J([['Novel', 'Front matter and chapters, one Section each']]) && J(br.boards) === J([['Character Study', CAST]]), { bare, bl });
  await shut(app);
  const after = await app.evalJs(RAW);

  const kept = await start(app, [MORE, OPT('screenplay')]);
  await open(app, '1');
  const rl = await look(app, kept.id);
  // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
  //> ok('RELOAD after a reload the first look has no lines: nothing was kept', kept.pressed && kept.room === null && rl.pressed && !!rl.room && rl.room.line === 'Project' && noLines(rl.room), { kept, rl });
  ok('RELOAD after a reload the first look has no lines: nothing was kept', kept.pressed && kept.room === null && rl.pressed && !!rl.room && rl.room.line === null && noLines(rl.room), { kept, rl });
  await shut(app);

  ok('SAVES the first look writes nothing', bl.pressed && !!br && before.length === 3 && before[2].length > 100 && J(before) === J(after), { same: before.map((v, i) => v === after[i]) });

  await open(app, '0');
  const off = await start(app, [OPT('serial'), OPT('web')]);
  //> ok('OFF the switch off: a Serial arrives with no room', off.pressed && !!off.name && off.room === null && (await app.evalJs("document.querySelectorAll('[data-room-door]').length")) === 0, off);
  ok('OFF the switch off: a Serial arrives with no room', off.pressed && !!off.name && off.room === null && (await roomDoors(app)).filter((d) => d.door).length === 0, off);
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === TOTAL ? `\nPROJECT-ROOM-FOUR VERIFY: PASS (${checks.length} checks)` : `\nPROJECT-ROOM-FOUR VERIFY: FAIL - ${checks.length - passed}/${TOTAL} failed`);
process.exit(passed === checks.length && checks.length === TOTAL ? 0 : 1);
