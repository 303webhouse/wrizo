// THE GREY LINE ON A CARD'S FACE: A CARD THAT CARRIES A QUESTION SHOWS IT UNTIL SHE WRITES UNDER ITS FIRST LINE (Fable, Dec 7, 12:54 pm: "the rule in your probe"; VISUAL-B). Machina, ?reorg=1&plans=1. The rule is store/guided.ts greyToShow.
// The face is read as the app draws it: the `data-prompt` attribute on a Card's `.board-text` (the grey line rides there and is painted by `::after`; it is never the Card's text), and the `::after` content itself.
//   ARRIVE-THREADS  a Tabletop Campaign made through the guide (real pointer): its Threads Board shows each of the three starter questions, in order, on the untouched Cards
//   ARRIVE-ARC      a Serial made through the guide: its Series Arc Board shows the Long Question and the three Episode questions
//   BODY            a starter Card with a body under its first line shows no question
//   RENAMED         a starter Card whose first line she renamed, its line end kept, still shows its question
//   VISUAL          a Visual-preset Card (no text, a question): shows it untouched; one word typed (real keys, shown to land in storage) hides it; Enter with nothing under it shows it again; a word under the line hides it again
//   CHILD           a "Scene n" child Card (a title and a line end, a question, no deckStep) shows its question
//   CONTROLS        a dealt step (deckStep) still shows its question; a Card with no question shows none
//   HEIGHT          an untouched starter Card draws at one height with its question (all seven of the two arrival Boards); a Card edited to fit its words grows by the question's line, measured against a twin (at most 6 px)
// Run (the Actions harness):  node apps/desktop/scripts/harness/grey-first-line.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1100)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const J = (v) => JSON.stringify(v);
const AT = '2026-04-01T00:00:00.000Z';

const STORE = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); return { drawers: g('writer-studio-drawers').filter((d) => !d.deletedAt), sets: g('writer-studio-projects').filter((p) => !p.deletedAt), entries: g('writer-studio-journal-entries').filter((e) => !e.deletedAt) }; })()";
const boardId = (s, project, board) => {
  const d = s.drawers.find((x) => x.name === project); if (!d) return null;
  const sets = s.sets.filter((p) => p.drawerId === d.id).map((p) => p.id);
  const b = s.entries.find((e) => e.pageType === 'board' && sets.includes(e.projectId) && (e.text || '').split('\n')[0] === board);
  return b ? b.id : null;
};
// every live Card of the open Board, in screen order: its first line and the grey line it shows (null: none), as the face carries them
const FACES = "(() => [...document.querySelectorAll('.board-canvas .board-box')].map((b) => { const t = b.querySelector('.board-text'); const r = b.getBoundingClientRect(); return { id: b.dataset.boxId || null, line: ((t && t.textContent) || '').split('\\n')[0].slice(0, 40), grey: t ? (t.getAttribute('data-prompt') || null) : null, after: t ? getComputedStyle(t, '::after').content : null, h: Math.round(r.height * 10) / 10, x: Math.round(r.left), y: Math.round(r.top) }; }).sort((a, b) => a.y - b.y || a.x - b.x))()";
const face = (id) => `(() => { const b = document.querySelector('.board-canvas .board-box[data-box-id=' + ${q(id)} + ']'); if (!b) return null; const t = b.querySelector('.board-text'); const r = b.getBoundingClientRect(); return { grey: t ? (t.getAttribute('data-prompt') || null) : null, after: t ? getComputedStyle(t, '::after').content : null, h: r.height, text: t ? t.textContent : null }; })()`;
const stored = (id, entry) => `(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${q(entry)}); const b = e && (e.boxes || []).find((x) => x.id === ${q(id)}); return b ? { text: b.text, prompt: b.prompt, parentId: b.parentId || null, deckStep: b.deckStep || null } : null; })()`;
const shownAfter = (f) => !!f && !!f.grey && typeof f.after === 'string' && f.after.includes(f.grey.slice(0, 12));

// a REAL pointer press, after showing the control is seen and reached: it has a box, nothing covers its middle
async function press(app, sel, wait = 500) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
// a point inside a Card's face that the Card itself is under (a real pointer reaches it)
const spot = (app, id) => app.evalJs(`(() => { const b = document.querySelector('.board-canvas .board-box[data-box-id=' + ${q(id)} + ']'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = Math.round(r.left + 24), y = Math.round(r.top + 22); const hit = document.elementFromPoint(x, y); return hit && b.contains(hit) ? { x, y } : null; })()`);
// write into a Card the way she does: a double click opens its popup, keys go in, Done closes it
async function writeIn(app, id, keys) {
  const p = await spot(app, id);
  if (!p) return { why: 'no spot' };
  await app.mouseMove(p.x, p.y); await app.doubleClick(p.x, p.y); await sleep(900);
  if (!(await app.evalJs("!!document.querySelector('.board-popup-done')"))) return { why: 'no popup' };
  await app.evalJs("document.querySelector('.board-popup-editor')?.focus(); null");
  for (const k of keys) { if (k === 'Enter') await app.key('Enter'); else await app.typeKeys(k); }
  await sleep(400);
  const done = await press(app, '.board-popup-done', 900);
  return done;
}
const settle = () => sleep(3200);   // past the Board's own save

async function openPage(app, hash) {
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1&plans=1#/page/' + ${q(hash)}); null`);
  await app.reload();
  try { await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-canvas .board-box')", { label: 'the Board', timeout: 20000 }); } catch { /* the checks record what follows */ }
  await sleep(1500);
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoApplyRemoteBoard === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina'); window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-pg-1', 'drafting'); null");

  // ---------------------------------------------------------------- the two Boards a type makes, through the guide
  const guide = async (answers) => {
    await app.evalJs("history.replaceState(null, '', '/?reorg=1&plans=1#/page/pg-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
    await sleep(900);
    if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800);
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> await press(app, '[data-new=project]', 800);
    await press(app, '[data-new=project]', 800); await press(app, '[data-project-guide]', 600);
    const steps = [];
    for (const a of answers) steps.push(await press(app, a === 'more' ? '[data-guide] [data-guide-more]' : `[data-guide] [data-guide-option=${a}]`, 700));
    steps.push(await press(app, '[data-guide] [data-guide-start]', 2600));
    return steps;
  };
  const s1 = await guide(['more', 'game']);
  const st1 = await app.evalJs(STORE);
  const threads = boardId(st1, 'Tabletop Campaign', 'Threads');
  if (threads) await openPage(app, threads);
  const f1 = threads ? await app.evalJs(FACES) : [];
  const wantThreads = ['What is unresolved?', 'What did you tell the players would matter?', 'What happens if the party does nothing?'];
  ok('ARRIVE-THREADS the Threads Board of a Tabletop Campaign (made through the guide) shows each starter question on its untouched Card, in order',
    !!threads && f1.length === 3 && J(f1.map((f) => f.grey)) === J(wantThreads) && f1.every(shownAfter), { s1, threads: !!threads, faces: f1 });

  const s2 = await guide(['serial', 'web']);
  const st2 = await app.evalJs(STORE);
  const arc = boardId(st2, 'Serial', 'Series Arc');
  if (arc) await openPage(app, arc);
  const f2 = arc ? await app.evalJs(FACES) : [];
  const wantArc = ['What question runs under all of them?', 'What turn belongs to this one alone?', 'What turn belongs to this one alone?', 'What turn belongs to this one alone?'];
  ok('ARRIVE-ARC the Series Arc Board of a Serial (made through the guide) shows the Long Question and the three Episode questions on its untouched Cards',
    !!arc && f2.length === 4 && J(f2.map((f) => f.grey)) === J(wantArc) && f2.every(shownAfter), { s2, arc: !!arc, faces: f2 });

  // ---------------------------------------------------------------- the rule's other cases, on one seeded Board
  const Q = 'What is the question?';
  const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.28, h: 0.13, z: 1, text, updatedAt: AT, ...extra });
  const board = { id: 'gf-board', text: 'Grey line board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: [
    { id: 'gf-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, boardKind: 'board', homeView: 'open' },
    card('gf-body', 'Promises Made\nThey swore it at the gate', 0.04, 0.04, { prompt: Q }),
    card('gf-renamed', 'My own title\n', 0.36, 0.04, { prompt: Q }),
    card('gf-visual', '', 0.68, 0.04, { prompt: Q }),
    card('gf-parent', 'Opening\n', 0.04, 0.34, { prompt: 'What opens it?', deckStep: { deck: 'three-act', step: 'st0' } }),
    card('gf-child', 'Scene 1\n', 0.36, 0.34, { prompt: 'What happens in this scene?', parentId: 'gf-parent' }),
    card('gf-plain', 'Plain\n', 0.68, 0.34),
    card('gf-twin', '', 0.04, 0.64),
  ] };
  await app.evalJs(`window.wrizoApplyRemoteBoard(${J(board)}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
  await openPage(app, 'gf-board');
  const g = async (id) => app.evalJs(face(id));
  const body = await g('gf-body'), renamed = await g('gf-renamed'), visual0 = await g('gf-visual'), child = await g('gf-child'), parent = await g('gf-parent'), plain = await g('gf-plain');

  ok('BODY a starter Card with a body under its first line shows no question', !!body && body.grey === null && /swore it/.test(body.text || ''), { body });
  ok('RENAMED a starter Card whose first line she renamed, its line end kept, still shows its question', !!renamed && renamed.grey === Q && shownAfter(renamed), { renamed });
  ok('CHILD a "Scene n" child Card (a title and a line end, a question, no deckStep) shows its question', !!child && child.grey === 'What happens in this scene?' && shownAfter(child), { child });

  // VISUAL: real keys into the Card, each shown to land in storage
  const heights = [visual0 && visual0.h];
  const t1 = await writeIn(app, 'gf-visual', ['word']); await settle();
  const sv1 = await app.evalJs(stored('gf-visual', 'gf-board')); const v1 = await g('gf-visual'); heights.push(v1 && v1.h);
  const t2 = await writeIn(app, 'gf-visual', ['Enter']); await settle();
  const sv2 = await app.evalJs(stored('gf-visual', 'gf-board')); const v2 = await g('gf-visual'); heights.push(v2 && v2.h);
  // the twin: a Card with no question, given the same keys, to read what the question adds to a Card's height
  const w1 = await writeIn(app, 'gf-twin', ['word']); await settle();
  const w2 = await writeIn(app, 'gf-twin', ['Enter']); await settle();
  const swt = await app.evalJs(stored('gf-twin', 'gf-board')); const tw = await g('gf-twin');
  const t3 = await writeIn(app, 'gf-visual', ['under it']); await settle();
  const sv3 = await app.evalJs(stored('gf-visual', 'gf-board')); const v3 = await g('gf-visual'); heights.push(v3 && v3.h);
  ok('VISUAL a Visual-preset Card shows its question untouched; one word (real keys, in storage) hides it; Enter with nothing under it shows it again; a word under the line hides it again',
    !!visual0 && visual0.grey === Q && shownAfter(visual0)
      && t1.pressed && sv1 && sv1.text === 'word' && !!v1 && v1.grey === null
      && t2.pressed && sv2 && sv2.text === 'word\n' && !!v2 && v2.grey === Q && shownAfter(v2)
      && t3.pressed && sv3 && /^word\n.*under it/.test(sv3.text || '') && !!v3 && v3.grey === null,
    { visual0, t1, sv1, v1: v1 && { grey: v1.grey }, t2, sv2, v2: v2 && { grey: v2.grey }, t3, sv3, v3: v3 && { grey: v3.grey } });

  ok('CONTROLS a dealt step still shows its question; a Card with no question shows none',
    !!parent && parent.grey === 'What opens it?' && shownAfter(parent) && !!plain && plain.grey === null, { parent, plain });
  const starters = [...f1, ...f2];
  ok('HEIGHT the question adds no height to an untouched starter Card (the starter Cards of the two arrival Boards all draw at one height), and at most 6 px to a Card edited to fit its words (the same keys into a Card with a question shown and one without; the difference is printed)',
    !!v2 && v2.grey === Q && !!tw && tw.grey === null && !!swt && swt.text === 'word\n' && !!w1.pressed && !!w2.pressed && v2.h - tw.h >= 0 && v2.h - tw.h <= 6
      && starters.length === 7 && starters.every((f) => f.h === starters[0].h),
    { withQuestion: v2 && v2.h, without: tw && tw.h, added: v2 && tw && Math.round((v2.h - tw.h) * 100) / 100, stored: swt, starterHeights: starters.map((f) => f.h), states: heights });
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 8 ? `\nGREY-FIRST-LINE VERIFY: PASS (${checks.length} checks)` : `\nGREY-FIRST-LINE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 8 ? 0 : 1);
