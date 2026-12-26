// MAPS's find 10 (Fable, Dec 25, 11:02 pm): in the Boards list every Board was the same blank cream square. Each square wears its kind's mark, so her Map is told from her People at a glance.
//   M1  each Board's square (and its row's icon, for a Board in no Project) holds the mark of what the Board holds; in the three looks
//   M2  the mark is seen: it stands inside its square, well apart in tone from the card stock (a row with no square keeps the list's own icon tone), and no two kinds draw the same strokes
//   M3  nothing is written: the Boards' cards and words are as they were
//   M4  Nomad draws none of our marks (Fable, Dec 25, 11:45 pm: only the signs Nick drew): the rows stand, with no mark of ours in them
//   C0  every page and control was reached
// Run: node scripts/harness/board-marks-dec25.mjs (from apps/desktop; a box turn, or Actions). WS_FRAMES keeps a picture of the list in each look.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('BOARD-MARKS PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const FRAMES = process.env.WS_FRAMES || '';
const NAMES = ['M1', 'M2', 'M3', 'M4', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const card = (id, text, extra = {}) => ({ id, kind: 'text', text, x: 0.1, y: 0.1, w: 0.18, h: 0.1, z: 1, updatedAt: AT, ...extra });
const meta = (kind) => ({ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, boardKind: kind });
const sheet = (id, shape) => ({ id, kind: 'ink', sheet: shape, x: 0.05, y: 0.05, w: 0.3, h: 0.3, z: 1, updatedAt: AT, strokes: [] });
const BOARDS = [
  { id: 'bm-cards', text: 'Ideas', boxes: [card('a', 'An idea')], want: 'cards' },
  { id: 'bm-map', text: 'Map', boxes: [meta('map'), card('a', 'Varn')], want: 'map' },
  { id: 'bm-people', text: 'People', boxes: [card('a', 'Ilse', { cardKind: 'person' })], want: 'people' },
  { id: 'bm-places', text: 'Places', boxes: [card('a', 'The quay', { cardKind: 'place' })], want: 'places' },
  { id: 'bm-time', text: 'Timeline', boxes: [card('a', 'The flood', { cardKind: 'event' })], want: 'timeline' },
  { id: 'bm-study', text: 'Character Study', boxes: [card('a', 'Want', { deckStep: { deck: 'character-study', step: 's1' } })], want: 'people' },
  { id: 'bm-story', text: 'Scenes', boxes: [meta('storyboard'), card('a', 'One')], want: 'storyboard' },
  { id: 'bm-world', text: 'Worldbuilding', boxes: [card('a', 'Magic', { deckStep: { deck: 'worldbuilding', step: 's1' } })], want: 'world' },
  { id: 'bm-shots', text: 'Shot List', boxes: [sheet('s', 'frame'), card('a', 'Wide')], want: 'frames' },
  { id: 'bm-comic', text: 'Comic', boxes: [sheet('s', 'page'), card('a', 'Panel one')], want: 'panels' },
  { id: 'bm-loose-map', text: 'Coast', boxes: [meta('map'), card('a', 'Varn')], want: 'map', loose: true },
  { id: 'bm-loose-people', text: 'Cast', boxes: [card('a', 'Ilse', { cardKind: 'person' })], want: 'people', loose: true },
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  // ten in a Project (the app's Drawer and its Binder), as MAPS met them (squares); two in no Project (rows in their fold)
  await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('Low Water'), p = W.wrizoCreateBinder('Low Water', 'book', d.id);
    for (const b of ${J(BOARDS.map(({ want, loose, ...b }, i) => ({ ...b, loose: !!BOARDS[i].loose })))}) { const { loose, ...own } = b; W.wrizoCreateJournalPage({ ...own, pageType: 'board', source: 'page', origin: 'loose', createdAt: ${J(AT)} }); if (!loose) W.wrizoPatchEntry(own.id, { projectId: p.id, origin: 'project' }); }
    W.wrizoCreateJournalPage({ id: 'bm-page', text: 'Chapter one', source: 'page', origin: 'loose', createdAt: ${J(AT)} }); W.wrizoPatchEntry('bm-page', { projectId: p.id, origin: 'project' }); W.wrizoFlushNow(); return true; })()`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!window.wrizoTheme && typeof window.wrizoFlushNow === 'function'", { label: 'the app', timeout: 30000 });
  const stored = () => ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.id.startsWith('bm-') && e.pageType === 'board').map((e) => [e.id, e.text, e.boxes.map((b) => [b.id, b.text ?? ''])]).sort(); })()`);
  const before = await stored();
  console.log('SEEDED in the project: ' + J(await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.id.startsWith('bm-') && e.projectId).length")));
  const wrong = [], unseen = [], drawn = {};
  for (const theme of ['machina', 'plateau', 'flux']) {
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(900);
    await ev("location.hash = '#/page/bm-page'; null"); await sleep(1800);
    await app.mouseMove(40, 300); await sleep(600);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"plan\"]')?.click(); null"); await sleep(1500);
    await ev("[...document.querySelectorAll('.wz-one-folds .wz-one-open[aria-expanded=\"false\"]')].forEach((b) => b.click()); null"); await sleep(700);
    const wears = await ev("document.documentElement.getAttribute('data-theme')");
    const rows = await ev(`Object.fromEntries(${J(BOARDS.map((b) => b.id))}.map((id) => { const row = document.querySelector('[data-entry-id="' + id + '"]'), sq = row?.querySelector('.wz-thumb, .wz-one-icon'), m = sq?.querySelector('svg');
      if (!row || !sq) return [id, null];
      if (!m) return [id, { thumb: sq.getAttribute('data-thumb'), mark: null }];
      const a = sq.getBoundingClientRect(), b = m.getBoundingClientRect();
      const lum = (c) => { const n = (c.match(/[\\d.]+/g) || []).map(Number); return 0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]; };
      let ground = 'rgb(128,128,128)'; for (let x = sq; x; x = x.parentElement) { const bg = getComputedStyle(x).backgroundColor, n = (bg.match(/[\\d.]+/g) || []).map(Number); if (bg !== 'transparent' && n.length >= 3 && (n.length < 4 || n[3] > 0.5)) { ground = bg; break; } }
      return [id, { thumb: sq.getAttribute('data-thumb'), mark: m.getAttribute('data-mark'), strokes: m.innerHTML, inside: b.width > 8 && b.left >= a.left - 0.5 && b.right <= a.right + 0.5 && b.top >= a.top - 0.5 && b.bottom <= a.bottom + 0.5, apart: Math.abs(lum(ground) - lum(getComputedStyle(m).color)) }]; }))`);
    if (wears !== theme || !rows || Object.values(rows).some((r) => !r)) unreached.push(`${theme}: ${J({ wears, missing: Object.entries(rows ?? {}).filter(([, r]) => !r).map(([k]) => k) })}`);
    for (const b of BOARDS) {
      const r = rows?.[b.id];
      if (!r || r.mark !== b.want) wrong.push([theme, b.id, r?.mark ?? null, r?.thumb ?? null]);
      else { drawn[r.strokes] = drawn[r.strokes] || new Set(); drawn[r.strokes].add(r.mark); if (!r.inside || (r.thumb === 'board' && !(r.apart > 60))) unseen.push([theme, b.id, r.inside, Math.round(r.apart)]); }
    }
    if (FRAMES) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `board-marks-${theme}.png`), Buffer.from(await app.screenshot(), 'base64')); }
  }
  ok('M1 each square holds the mark of what its Board holds, in the three looks', wrong.length === 0, wrong);
  const shared = Object.values(drawn).filter((s) => s.size > 1).map((s) => [...s]);
  ok('M2 each mark stands inside its square, seen against what is under it, and no two kinds draw the same strokes', wrong.length === 0 && unseen.length === 0 && shared.length === 0, { unseen, shared, wrong: wrong.length });
  await ev("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/page/bm-page'); null");
  await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'Nomad', timeout: 30000 }).catch(() => {}); await sleep(3000);
  await ev("document.querySelector('[data-reorg-rail] [data-category=\"plan\"]')?.click(); null"); await sleep(1500);
  await ev("[...document.querySelectorAll('.wz-one-folds .wz-one-open[aria-expanded=\"false\"]')].forEach((b) => b.click()); null"); await sleep(900);
  const nomad = await ev("({ theme: document.documentElement.getAttribute('data-theme'), rows: document.querySelectorAll('[data-entry-id^=\"bm-\"]').length, ours: [...document.querySelectorAll('[data-entry-id^=\"bm-\"] .wz-kind-mark')].filter((m) => getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0).length })");
  if (FRAMES) fs.writeFileSync(path.join(FRAMES, 'board-marks-nomad.png'), Buffer.from(await app.screenshot(), 'base64'));
  if (nomad.theme !== 'nomad' || nomad.rows < 10) unreached.push('nomad: ' + J(nomad));
  ok('M4 Nomad draws none of our marks in the list: the rows stand, with no mark of ours', nomad.theme === 'nomad' && nomad.rows >= 10 && nomad.ours === 0, nomad);
  const after = await stored();
  ok('M3 the Boards keep their cards and words: nothing is written', J(after) === J(before), { before: before.length, after: after.length });
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nBOARD-MARKS VERIFY: PASS (${count} checks)` : `\nBOARD-MARKS VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
