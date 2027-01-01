// STORY BIBLE, LIVE (PRESETS-B; Fable, Dec 22; place-card-brief-dec22.md section 4; picture menus-r2-03). Machina. Real presses. Seeded through the app's own seams.
//   L [size]  at 2560 and 1366: a script's second Back tab, "Story Bible", lists her Cards of this script first with its scene counts, the name the script used beside a Card called otherwise, Houses and
//             the rest of the Project in folds, and the Notes tab's own list under them; no name is cut short; nothing is saved by looking
//   P         a press on a row opens that Card on its Board
//   A         + beside Locations makes a Card of her word on the Board that holds the kind, says where, and lists it with its count
//   N         a script with no Board: the empty words say what makes one show; + beside Characters makes a Board named People, says so, and lists the Card
// Run:  node apps/desktop/scripts/harness/story-bible-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 7;

const S1 = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls twice.'], ['character', 'MARA'], ['dialogue', 'Nine in.'], ['character', 'HARBOURMASTER'], ['dialogue', 'Then somebody was told wrong.'],
  ['scene', 'EXT. QUAY - DAWN'], ['character', 'JORY'], ['dialogue', 'Count again.'], ['character', 'MARA'], ['dialogue', 'I did.']];
const S2 = [['scene', 'EXT. QUAY - NIGHT'], ['character', 'MARA'], ['dialogue', 'Eight.']];
const S3 = [['scene', 'INT. FERRY DECK - DAY'], ['character', 'MARA'], ['dialogue', 'I do.']];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, ...extra });
const BOXES = [
  def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), def('house', 'House'), def('studio-place', 'Place'),
  card('mara', 'Mara\nCounts every hull twice.', 0.05, 0.05, { cardKind: 'person' }), card('maren', 'Maren Oake\nHarbourmaster of Varn.', 0.3, 0.05, { cardKind: 'person', fields: { alsocalled: 'Harbourmaster' } }),
  card('jory', 'Jory Oake\nSails the salt barges.', 0.55, 0.05, { cardKind: 'person' }), card('ansel', 'Ansel Brask\nNot in this script.', 0.75, 0.05, { cardKind: 'person' }), card('quay', 'The Quay\nNine berths.', 0.05, 0.3, { cardKind: 'studio-place' }), card('oake', 'Oake', 0.3, 0.3, { cardKind: 'house' }),
];
const ROWS = "(() => { const w = document.querySelector('[data-story-bible]'); if (!w) return null; const of = (s) => Array.from(w.querySelectorAll(s + ' [data-sb-row]')).map((li) => [li.dataset.sbRow, li.querySelector('.wz-sb-as')?.textContent || '', li.querySelector('.wz-sb-scenes')?.textContent || '']);"
  + " return { people: of('[data-sb-head=\"person\"]'), places: of('[data-sb-head=\"place\"]'), heads: Array.from(w.querySelectorAll('.wz-sb-head')).map((h) => h.textContent), more: of('[data-sb-fold=\"more\"]'), said: w.querySelector('[data-sb-said]')?.textContent || '', empty: Array.from(w.querySelectorAll('[data-sb-empty]')).map((p) => p.textContent) }; })()";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const missed = [];
  const press = async (sel, wait = 500) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit) || hit.contains(e)) ? { x, y } : null; })()`);
    if (!p) { missed.push(sel); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  let n = 0;
  const open = async ({ width, height, loose = false }) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await fresh();
    const secs = loose ? [S1] : [S1, S2, S3];
    const ids = secs.map((_, k) => `sb-${tag}-${k}`);
    await ev(`(() => { const W = window; const p = ${loose ? 'null' : "W.wrizoCreateProject('The Ninth Boat')"};
      ${secs.map((r, k) => `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(r.map((x) => x[1]).join('\n\n'))}, pageType: 'script', projectId: p ? p.id : null, origin: ${loose ? "'loose'" : "'project'"}, source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k}.000Z' }); W.wrizoPatchEntry(${J(ids[k])}, { script: ${J(docOf(ids[k], r))} });`).join(' ')}
      ${loose ? '' : `W.wrizoCreateJournalPage({ id: 'sb-${tag}-b', text: 'People', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(BOXES)} });`}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${ids[0]}'); null`);
    await fresh();
    await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the script page', 60000);
    await sleep(1200);
    if (!(await ev("!!document.querySelector('#wz-tutor-tab-links') && document.querySelector('.wz-tutor-grip')?.dataset.open === 'true'"))) await press('.wz-tutor-grip', 900);
    await press('#wz-tutor-tab-links', 900);
    await until("!!document.querySelector('[data-story-bible] [data-sb-head]')", 'Story Bible');
    return { ids, board: `sb-${tag}-b` };
  };
  const stored = (id) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return e ? e.boxes.filter((b) => b.kind === 'text').map((b) => [b.text.split('\\n')[0], b.cardKind || '']) : null; })()`);

  // SUCCESSOR (Fable, Dec 23, 8:24 am: a cue that is one word of a Card's name is offered, "+ JORY", and the row comes up into the list). The former line, verbatim:
  //>const WANT_PEOPLE = [['Mara', '', '4 Scenes'], ['Maren Oake', 'HARBOURMASTER', '1 Scene']];
  const WANT_PEOPLE = [['Mara', '', '4 Scenes'], ['Maren Oake', 'HARBOURMASTER', '1 Scene'], ['Jory Oake', '', '']];
  let at;
  for (const [width, height] of [[2560, 1250], [1366, 768]]) {
    at = await open({ width, height });
    const tab = await ev("document.querySelector('#wz-tutor-tab-links')?.textContent || ''");
    const got = await ev(ROWS);
    await press('[data-sb-fold="more"] .wz-sb-fold');
    const folded = await ev(ROWS);
    const under = await ev("(() => { const w = document.querySelector('[data-story-bible]'); const next = w && w.nextElementSibling; return !!next && next.getBoundingClientRect().height > 40 && next.getBoundingClientRect().top >= w.getBoundingClientRect().bottom - 1; })()");
    const cards = await stored(at.board);
    const whole = await ev("Array.from(document.querySelectorAll('[data-story-bible] .wz-sb-name')).every((e) => e.scrollWidth <= e.clientWidth + 1)");
    ok(`L [${width}] "Story Bible" lists this script's Cards first with its counts, folds Houses and the rest, keeps the Notes tab's list under them, and saves nothing by looking`,
      /story bible/i.test(tab) && got && J(got.people) === J(WANT_PEOPLE) && J(got.places) === J([['The Quay', '', '2 Scenes']]) && got.heads.some((h) => /^Houses 1/.test(h)) && got.more.length === 0 && J(folded.more) === J([['Ansel Brask', '', '']]) && under && cards.length === 6 && whole,
      { tab, got, folded: folded && folded.more, under, n: cards && cards.length, theme: await ev("document.documentElement.getAttribute('data-theme')"), whole, missed });
  }

  // O: the offer, its press and its Undo (at 1366, where `at` stands)
  const jory = () => ev("(() => { const r = document.querySelector('[data-sb-head=\"person\"] [data-sb-row=\"Jory Oake\"]'); const o = r && r.querySelector('[data-offer]'); const s = document.querySelector('[data-names-taken]'); return { offer: o ? o.textContent : null, says: o ? o.title : null, scenes: r?.querySelector('.wz-sb-scenes')?.textContent ?? '', line: s ? s.textContent : null }; })()");
  const alias = () => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(at.board)}); return e ? e.boxes.find((b) => b.id === 'jory')?.fields?.alsocalled ?? null : null; })()`);
  const o0 = await jory(), c0 = await alias();
  await press('[data-sb-row="Jory Oake"] [data-offer]', 1200);
  const o1 = await jory(), c1 = await alias();
  await press('[data-names-taken] [data-names-undo]', 1200);
  const o2 = await jory(), c2 = await alias();
  ok('O "+ JORY" beside Jory Oake; the press puts Jory on her Card and counts the scene; Undo puts the Card back',
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> o0.offer === '+ JORY' && o0.says === '“Jory” in 1 Scene. Count It Too' && o0.scenes === '' && c0 === null && o1.offer === null && o1.scenes === '1 Scene' && c1 === 'Jory' && /“Jory” is on Jory Oake’s Card now\./.test(o1.line || '')
    o0.offer === '+ JORY' && o0.says === '“Jory” in 1 Scene. Count It Too' && o0.scenes === '' && c0 === null && o1.offer === null && o1.scenes === '1 Scene' && c1 === 'Jory' && /“Jory” is on Jory Oake’s Note now\./.test(o1.line || '')
    // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
    //> o0.offer === '+ JORY' && o0.says === '“Jory” in 1 Scene. Count It Too' && o0.scenes === '' && c0 === null && o1.offer === null && o1.scenes === '1 Scene' && c1 === 'Jory' && /“Jory” is on Jory Oake's Card now\./.test(o1.line || '')
      && o2.offer === '+ JORY' && o2.scenes === '' && c2 === null && o2.line === null, { o0, c0, o1, c1, o2, c2, missed });

  await press('[data-sb-head="person"] [data-sb-row="Mara"] .wz-sb-card', 1600);
  await until("!!document.querySelector('.board-popup-editor')", "Mara's Card");
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> const there = await ev("({ page: location.hash, words: (document.querySelector('.board-popup-editor')?.textContent || '').slice(0, 60) })");
  const there = await ev("({ page: location.hash, words: ((document.querySelector('.board-popup [data-note-name]')?.value || '') + ' ' + (document.querySelector('.board-popup-editor')?.textContent || '')).slice(0, 60) })");
  ok('P a press on a row opens that Card on its Board', there.page.includes(at.board) && /^Mara/.test(there.words), { ...there, missed });

  at = await open({ width: 2560, height: 1250 });
  await press('[data-sb-add="place"]');
  const held = () => ev("(() => { const a = document.activeElement; const i = document.querySelector('[data-story-bible] input'); return { on: a ? (a.className || a.tagName) : null, box: i ? i.value : null }; })()");
  const boxed = [await held()];
  await app.type('Ferry Deck'); boxed.push(await held()); await app.key('Enter'); await sleep(900);
  const after = await ev(ROWS);
  const made = (await stored(at.board)).filter(([name]) => name === 'Ferry Deck');
  ok('A + beside Locations makes a Card of her word on the Board that holds the kind, says where, and lists it with its count',
    J(made) === J([['Ferry Deck', 'studio-place']]) && /Added to People\./.test(after.said) && after.places.some((r) => r[0] === 'Ferry Deck' && r[2] === '1 Scene'), { made, after: { said: after.said, places: after.places }, boxed, missed });

  at = await open({ width: 1366, height: 768, loose: true });
  const bare = await ev(ROWS);
  await press('[data-sb-add="person"]');
  await app.type('Mara'); await app.key('Enter'); await sleep(900);
  const born = await ev(ROWS);
  const board = await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((x) => x.pageType === 'board' && x.text === 'People'); return e.map((b) => b.boxes.filter((c) => c.kind === 'text').map((c) => [c.text, c.cardKind])); })()`);
  ok('N with no Board the empty words say what makes one show; + beside Characters makes a Board named People, says so, and lists the Card',
    // SUPERSEDED (PRESETS-B, Dec 25: an empty list says nothing now, its + is the way in (the menu review, rule 3; piece Q)). As it stood:
    //> bare.people.length === 0 && bare.empty.length === 2 && J(board) === J([[['Mara', 'person']]]) && /Added to People, a new Board\./.test(born.said) && J(born.people) === J([['Mara', '', '2 Scenes']]), { bare: bare.empty, board, born: { said: born.said, people: born.people }, missed });
    bare.people.length === 0 && bare.empty.length === 0 && J(board) === J([[['Mara', 'person']]]) && /Added to People, a new Board\./.test(born.said) && J(born.people) === J([['Mara', '', '2 Scenes']]), { bare: bare.empty, board, born: { said: born.said, people: born.people }, missed });
  // her Project holds another set: a Page with its own Board, and a Board of the Project's own (Fable, Dec 23, 8:41 pm: the Names tab and a script's Facts read every Board of the Project)
  const elsewhere = (first) => ev(`(() => { const W = window; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === ${J(first)}); const d = W.wrizoCreateDrawer('Harbour'); W.wrizoSetProjectDrawer(e.projectId, d.id);
    const other = W.wrizoCreateProject('Side Story'); W.wrizoSetProjectDrawer(other.id, d.id);
    const person = (id, text) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text, cardKind: 'person' });
    const def = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'person', name: 'Person', fields: [] } };
    const page = (x) => W.wrizoCreateJournalPage({ projectId: other.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z', ...x });
    page({ id: 'elsewhere-page', text: 'A side story.' });
    page({ id: 'elsewhere-its-board', text: 'Side People', pageType: 'board', boxes: [def, person('dob', 'Dob')] });
    page({ id: 'elsewhere-own-board', text: 'Crew', pageType: 'board', boxes: [def, person('bo', 'Bo Ferrow')] });
    W.wrizoPatchEntry('elsewhere-page', { planBoardId: 'elsewhere-its-board' });
    W.wrizoFlushNow(); return null; })()`);
  at = await open({ width: 2560, height: 1250 });
  await elsewhere(at.ids[0]);
  await fresh(); await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the script page', 60000); await sleep(1200);
  if (!(await ev("!!document.querySelector('#wz-tutor-tab-links') && document.querySelector('.wz-tutor-grip')?.dataset.open === 'true'"))) await press('.wz-tutor-grip', 900);
  await press('#wz-tutor-tab-links', 900);
  await until("!!document.querySelector('[data-story-bible] [data-sb-head]')", 'Story Bible');
  await press('[data-sb-fold="more"] .wz-sb-fold', 700);   // those this script does not name stand folded
  const facts = await ev(ROWS);
  const listed = [...facts.people, ...facts.more].map((r) => r[0]);
  ok('E a Person on another Page\'s Board, and one on the Project\'s own Board, are listed', listed.includes('Dob') && listed.includes('Bo Ferrow') && listed.includes('Mara'), listed);
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nSTORY-BIBLE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nSTORY-BIBLE-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
