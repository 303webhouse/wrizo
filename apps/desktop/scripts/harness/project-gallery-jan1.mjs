// NEW PROJECT, AS PICTURES (Fable, Jan 1, 2027; Nick, Dec 31, 5:41 pm: "preset lists ... are very sparse, text-heavy, uninspiring, thin, or confusing. We need organized, visual, engaging hand-holding"). + New in Projects opens a gallery: every kind of Project as the
// Pages and Boards it makes, where she stands at the left, and the one she points at large at the right, with a field for her name for it and Start. What it shows is what it makes. Then a Project's room: the same pieces, hers.
//   G1 every kind of Project is there once, each with a sheet for every Page and a small Board for every Board          G6 her name for it is its name; with none, its kind; a second one is numbered
//   G2 the one she presses stays at the right while she points at others; a second press, or Start, makes it              G7 the one question: a Novel's answer lays its Plan, a TV Series' answer picks the pilot
//   G3 what is made is what was shown: the same Pages and Boards, by the same names                                       G8 Not Sure? is the Guide, and its Close comes back; Esc shuts the gallery; Tab stays inside
//   G4 a Board from a preset is laid in its shape, as the picture shows it                                                G9 in the smallest window Start, her name for it and the picture are all in sight
//   G5 on her way right, a tile she only crosses does not take the place of the one she meant                             G10 search finds a kind by what is in it
//   R1 a Project that arrives with four pieces opens its room: pictures, a line for each, and Start Here on the one it opens on      R2 later: her own first lines on a Page's sheet, her own notes on a Board's picture, and no count of nothing
// Run (the Actions harness, WS_CI_RUNNER=1):  node apps/desktop/scripts/harness/project-gallery-jan1.mjs
import { hand } from '../nomad-hand.mjs';
import { PROJECT_TYPES } from './one-list/types.mjs';

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await hand('PROJECT-GALLERY-JAN1', 12, async (k) => {
  const { app, ev, ok } = k;
  await k.window(2046, 1003, 1); await k.fresh();
  await ev("(() => { window.wrizoCreateJournalPage({ id: 'pg-1', text: 'The ferry left at six.', createdAt: '2026-12-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return null; })()");
  const at = (js) => ev(`(() => { const e = ${js}; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [Math.round(r.left + Math.min(r.width / 2, 120)), Math.round(r.top + r.height / 2)]; })()`);
  const press = async (sel, wait = 600) => { const p = await at(`document.querySelector(${J(sel)})`); if (p) await k.press(p, wait); return !!p; };
  const open = async () => { await k.go('pg-1', { theme: 'machina', tone: 'dark' }); await press('[data-reorg-rail] [data-category=reorg-projects]', 1100); await press('[data-onelist] [data-new=project]', 300); await app.waitFor("!!document.querySelector('[data-project-new]')", { label: 'the gallery', timeout: 8000 }).catch(() => {}); await sleep(500); };
  const shown = () => ev("document.querySelector('[data-project-look]')?.dataset.projectLook ?? null");
  const pick = async (id) => { await ev(`document.querySelector('[data-new-project="${id}"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(150); await press(`[data-new-project="${id}"]`, 500); };
  const look = () => ev("(() => { const l = document.querySelector('[data-project-look]'); const names = (g) => [...l.querySelectorAll('[data-pieces=' + g + '] li b')].map((b) => b.textContent); return { pages: names('pages'), boards: names('boards'), lines: [...l.querySelectorAll('.wz-pp-all li b + span')].filter((x) => x.textContent.trim()).length, notes: [...l.querySelectorAll('[data-pieces=boards] li')].map((x) => x.querySelectorAll('.wz-shape-note').length) }; })()");
  const store = () => ev("(() => { window.wrizoFlushNow(); const g = (x) => JSON.parse(localStorage.getItem(x) || '[]').filter((y) => !y.deletedAt); return { drawers: g('writer-studio-drawers').map((d) => ({ id: d.id, name: d.name })), sets: g('writer-studio-projects').map((p) => ({ id: p.id, title: p.title, drawer: p.drawerId })), entries: g('writer-studio-journal-entries').map((e) => ({ id: e.id, set: e.projectId, type: e.pageType, name: (e.text || '').split('\\n')[0], kind: e.pageSettings?.docKind ?? e.pageSettings?.kind, plan: e.planBoardId, boxes: (e.boxes || []).filter((b) => !b.deletedAt && b.kind === 'text').map((b) => ({ t: (b.text || '').split('\\n')[0], x: b.x, y: b.y, shaped: !!b.shaped })) })) }; })()");
  // Start, and what is new in the store since
  const made = async (act) => { const was = await store(); await act(); await sleep(2200); const now = await store(), d = now.drawers.filter((x) => !was.drawers.some((y) => y.id === x.id)), sets = now.sets.filter((x) => d.some((y) => y.id === x.drawer)); return { drawers: d, sets, entries: now.entries.filter((x) => !was.entries.some((y) => y.id === x.id)), room: await ev("!!document.querySelector('[data-project-room]')"), hash: await ev('location.hash') }; };

  await open();
  const g = await ev("(() => { const box = document.querySelector('[data-project-new]'); return [...box.querySelectorAll('.wz-pg-list [data-new-project]')].map((x) => ({ id: x.dataset.newProject, sheets: x.querySelectorAll('.wz-sheets').length, boards: x.querySelectorAll('.wz-pp-board').length, word: x.querySelector('b').textContent, part: x.closest('[data-need]').dataset.need })); })()");
  const want = PROJECT_TYPES, off = want.filter((w) => { const x = g.filter((y) => y.id === w.id); return x.length !== 1 || x[0].sheets !== w.pages || x[0].boards !== w.boards; }).map((w) => [w.id, g.filter((y) => y.id === w.id)]);
  ok('G1 every kind of Project is there once, each with a sheet for every Page and a small Board for every Board', g.length === want.length && !off.length, { n: g.length, want: want.length, off });

  await pick('book-series'); const a = await shown(); const b0 = await at("document.querySelector('[data-new-project=\"memoir\"]')"); await app.mouseMove(b0[0], b0[1]); await sleep(500); const b = await shown();
  const bs = await look(); const m = await made(() => press('[data-project-start]', 300));
  const pages = m.sets.map((s) => s.title), boards = m.entries.filter((e) => e.type === 'board').map((e) => e.name);
  ok('G2 the one she presses stays at the right while she points at others, and Start makes it', a === 'book-series' && b === 'book-series' && m.drawers.length === 1 && m.drawers[0].name === 'Book Series', { a, b, drawers: m.drawers });
  ok('G3 what is made is what was shown: the same Pages and Boards, by the same names, each with what it is for', bs.pages.every((n) => pages.includes(n)) && bs.boards.every((n) => boards.includes(n)) && bs.pages.length === 2 && boards.length === bs.boards.length && bs.lines === 4, { shown: bs, pages, boards });
  const cast = m.entries.find((e) => e.name === 'Character Study')?.boxes ?? [], xs = [...new Set(cast.map((c) => c.x.toFixed(2)))];
  ok('G4 a Board from a preset is laid in its shape, with as many notes as its picture has', cast.length === bs.notes[1] && cast.length > 4 && cast.every((c) => c.shaped) && xs.length >= 3, { notes: cast.length, shown: bs.notes, xs });

  const room = await ev(`(() => { const r = document.querySelector('[data-project-room]'); if (!r) return null; const c = [...r.querySelectorAll('[data-room-card]')]; return { n: c.length, sheets: r.querySelectorAll('[data-room-group=pages] .wz-sheets').length, stands: r.querySelectorAll('[data-room-group=boards] .wz-pp-stand svg').length, lines: r.querySelectorAll('[data-room-card-line]').length,
    first: c.filter((x) => x.querySelector('[data-room-start]')).map((x) => x.querySelector('[data-room-card-name]').textContent), notes: [...r.querySelectorAll('[data-room-group=boards] .wz-pp-stand')].map((x) => x.querySelectorAll('.wz-shape-note').length), words: r.textContent }; })()`);
  await k.shot('room');
  ok('R1 a Project that arrives with four pieces opens its room: a picture and a line for each, and Start Here on the one it opens on', !!room && room.n === 4 && room.sheets === 2 && room.stands === 2 && room.lines === 4 && J(room.first) === J(['Story Bible']) && J(room.notes) === J(bs.notes) && !/Untitled|\b0 /.test(room.words), room);
  const bible = m.entries.find((e) => e.type !== 'board' && m.sets.find((s) => s.title === 'Story Bible')?.id === e.set);
  await k.key('Escape', 'Escape', 27, 0, 400);
  await ev(`window.wrizoPatchEntry(${J(bible?.id)}, { text: 'Kell has two bridges and one of them lies.' }); window.wrizoFlushNow(); null`);
  await press('[data-reorg-rail] [data-category=reorg-projects]', 1000); const row = await at(`document.querySelector('[data-onelist] [data-reorg-project=${J(m.drawers[0]?.id)}]')`); if (row) await k.press(row, 700, 'right');
  const line = await at("[...document.querySelectorAll('[role=menuitem]')].find((x) => /project room/i.test(x.textContent))"); if (line) await k.press(line, 1100);
  const later = await ev("(() => { const r = document.querySelector('[data-project-room]'); if (!r) return null; return { words: r.querySelector('.wz-room-words')?.textContent ?? null, line: r.querySelector('[data-room-line]')?.textContent ?? null, start: !!r.querySelector('[data-room-start]'), counts: [...r.querySelectorAll('[data-room-card-count]')].map((x) => x.textContent) }; })()");
  ok('R2 later: her own first lines stand on a Page’s sheet, no line of the kind’s, and nothing that is not there is counted', !!later && /^Kell has two bridges/.test(later.words ?? '') && later.line === null && !later.start && later.counts.every((c) => !/^[01] S|^0/.test(c)), later);
  await k.key('Escape', 'Escape', 27, 0, 400);

  // her hand on its way to the right
  await open();
  const from = await at("document.querySelector('[data-new-project=\"novel\"]')"), to = await at("document.querySelector('[data-project-start]')");
  await app.mouseMove(from[0] - 4, from[1]); await sleep(60); await app.mouseMove(from[0], from[1] + 2); await sleep(400); const s1 = await shown(), crossed = [];
  for (let i = 1; i <= 18; i += 1) { await app.mouseMove(Math.round(from[0] + ((to[0] - from[0]) * i) / 18), from[1] + 2); crossed.push(await shown()); }
  const s2 = await shown(); await app.mouseMove(to[0], to[1]); await sleep(300); const s3 = await shown();
  const mem = await at("document.querySelector('[data-new-project=\"memoir\"]')"); await app.mouseMove(mem[0], mem[1] + 60); await sleep(60); await app.mouseMove(mem[0], mem[1] + 40); await sleep(400); const s4 = await shown();
  ok('G5 on her way right, a tile she only crosses does not take the place of the one she meant; one she stops on does', s1 === 'novel' && s2 === 'novel' && s3 === 'novel' && s4 === 'memoir', { s1, s2, s3, s4, crossed: [...new Set(crossed)] });

  // her own name for it; a second press on the same tile is Start; a second of its kind is numbered
  await pick('blog'); await press('[data-project-name]', 300); await app.typeKeys('Salt and Rope'); const named = await made(() => press('[data-new-project="blog"]', 300));
  await open(); await pick('blog'); const one = await made(() => press('[data-project-start]', 300)); await open(); await pick('blog'); const two = await made(() => press('[data-project-start]', 300));
  ok('G6 her name for it is its name; with none it is called by its kind, and a second one is numbered', named.drawers[0]?.name === 'Salt and Rope' && one.drawers[0]?.name === 'Blog' && two.drawers[0]?.name === 'Blog 2', [named.drawers, one.drawers, two.drawers]);

  await open(); await pick('novel'); const asks = await ev("[...document.querySelectorAll('[data-project-answer]')].map((x) => x.textContent)"); await press('[data-project-answer="person"]', 300); const nv = await made(() => press('[data-project-start]', 300));
  const planId = nv.entries.find((e) => e.plan)?.plan, plan = nv.entries.find((e) => e.id === planId)?.boxes ?? [];
  await open(); await pick('tv-series'); await press('[data-project-answer="hour"]', 300); const tv = await made(() => press('[data-project-start]', 300));
  ok('G7 the one question: a Novel’s answer lays its Plan and says which, and a TV Series’ answer picks the pilot', asks.length >= 3 && asks.some((x) => /Three-Act/.test(x)) && plan.length > 8 && tv.entries.filter((e) => e.type !== 'board').length > 4, { asks, plan: plan.length, tv: tv.entries.length });

  await open(); await press('[data-project-guide]', 900); const guide = await ev("!!document.querySelector('[data-guide][data-guide-kind-of=projects]') && !document.querySelector('[data-project-new]')"); await press('[data-guide] [data-guide-close]', 800); const back = await ev("!!document.querySelector('[data-project-new]') && !document.querySelector('[data-guide]')");
  for (let i = 0; i < 3; i += 1) await k.key('Tab', 'Tab', 9, 8, 120); const inside = await ev("!!document.activeElement?.closest('[data-project-new]')");
  const beforeEsc = await store(); await k.key('Escape', 'Escape', 27, 0, 600); const shut = await ev("!document.querySelector('[data-project-new]')"); const afterEsc = await store();
  ok('G8 Not Sure? is the Guide, and its Close comes back; Tab stays inside; Esc shuts the gallery and nothing was made', guide && back && inside && shut && J(beforeEsc) === J(afterEsc), { guide, back, inside, shut });

  await open(); await press('[data-new-search]', 200); await app.typeKeys('storyboa'); await sleep(300); const none = await ev("[...document.querySelectorAll('[data-new-project]')].length"); await ev("(() => { const i = document.querySelector('[data-new-search]'); i.select(); return null; })()"); await app.typeKeys('fact-check'); await sleep(400); const hit = await ev("[...document.querySelectorAll('[data-new-project]')].map((x) => x.dataset.newProject)");
  ok('G10 search finds a kind by what is in it, and shows it large', hit[0] === 'investigation' && hit.length < 4 && (await shown()) === 'investigation', { none, hit });
  await k.key('Escape', 'Escape', 27, 0, 500);

  await k.window(1280, 590, 1); await open(); await pick('worldbuilding');
  const small = await ev("(() => { const seen = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 20 && r.bottom <= innerHeight && r.right <= innerWidth && !!h && (h === e || e.contains(h)); }; return { start: seen('[data-project-start]'), name: seen('[data-project-name]'), look: document.querySelector('[data-pieces=pages] .wz-sheets')?.getBoundingClientRect().width ?? 0, guide: seen('[data-project-guide]'), empty: seen('[data-project-empty]') }; })()");
  const blank = await made(() => press('[data-project-empty]', 300));
  ok('G9 in the smallest window Start, her name for it and the picture are all in sight; Empty Project makes one Project with one blank Page', small.start && small.name && small.look > 40 && small.guide && small.empty && blank.drawers[0]?.name === 'Empty Project' && blank.entries.length === 1, { small, blank: [blank.drawers, blank.entries.length] });
});
