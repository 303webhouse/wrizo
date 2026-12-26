// FROM THE WALK (Dec 25; Fable, 5:31 pm): a Board she has not named is called what it is, wherever Boards are listed and on its crumb; a plain one stays Untitled; her own name wins. Nothing is written.
//   K1  in the list's Boards, a Timeline, a Family and a Map with no name of their own read Timeline, Family, Map; a plain one Untitled; a named one her name
//   K2  the crumb of each says the same
//   K3  the Board's stored words are as they were: none
//   C0  every page and control was reached
// Run: node scripts/harness/walk-kind-names-dec25.mjs (from apps/desktop; a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('WALK-KIND-NAMES PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['K1', 'K2', 'K3', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 700)}`}`); };
const card = (id, text, extra = {}) => ({ id, kind: 'text', text, x: 0.1, y: 0.1, w: 0.18, h: 0.1, z: 1, updatedAt: AT, ...extra });
const meta = (kind) => ({ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, boardKind: kind });
const BOARDS = [
  { id: 'kn-time', text: '', boxes: [card('a', '', { deckStep: { deck: 'timeline', step: 's1' } })], want: 'Timeline' },
  { id: 'kn-family', text: '', boxes: [card('a', '', { deckStep: { deck: 'people-and-houses', step: 's1' } })], want: 'Family' },
  { id: 'kn-map', text: '', boxes: [meta('map'), card('a', 'Varn')], want: 'Map' },
  { id: 'kn-plain', text: '', boxes: [card('a', 'An idea')], want: 'Untitled' },
  { id: 'kn-mine', text: 'The quay', boxes: [meta('map'), card('a', 'Varn')], want: 'The quay' },
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { for (const b of ${J(BOARDS.map(({ want, ...b }) => b))}) window.wrizoCreateJournalPage({ ...b, pageType: 'board', source: 'page', origin: 'loose', projectId: null, createdAt: ${J(AT)} }); window.wrizoCreateJournalPage({ id: 'kn-page', text: 'Low Water', source: 'page', origin: 'loose', projectId: null, createdAt: ${J(AT)} }); window.wrizoFlushNow(); return true; })()`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoFlushNow === 'function'", { label: 'the app', timeout: 30000 });
  await ev("location.hash = '#/page/kn-page'; null"); await sleep(1800);
  await app.mouseMove(40, 300); await sleep(600);
  await ev("document.querySelector('[data-reorg-rail] [data-category=\"plan\"]')?.click(); null"); await sleep(1200);
  const rows = await ev(`Object.fromEntries(${J(BOARDS.map((b) => b.id))}.map((id) => [id, document.querySelector('[data-entry-id="' + id + '"]')?.textContent ?? null]))`);
  ok('K1 in the list\'s Boards each is called what it is, a plain one Untitled, a named one her name', BOARDS.every((b) => typeof rows[b.id] === 'string' && rows[b.id].includes(b.want)), rows);
  const crumbs = {};
  for (const b of BOARDS) {
    await ev("location.hash = '#/'; null"); await sleep(400); await ev(`location.hash = '#/page/${b.id}'; null`);
    await app.waitFor("!!document.querySelector('[data-top-name=\"board\"]')", { label: b.id, timeout: 12000 }).catch(() => unreached.push(b.id));
    await sleep(900);
    crumbs[b.id] = await ev("document.querySelector('[data-top-name=\"board\"]')?.textContent.trim() ?? null");
  }
  ok('K2 the crumb of each says the same', BOARDS.every((b) => crumbs[b.id] === b.want), crumbs);
  const kept = await ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.id.startsWith('kn-') && e.pageType === 'board').map((e) => [e.id, e.text]); })()`);
  ok('K3 the Boards keep the words they had: none but hers', kept.length === BOARDS.length && kept.every(([id, text]) => text === (id === 'kn-mine' ? 'The quay' : '')), kept);
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nWALK-KIND-NAMES VERIFY: PASS (${count} checks)` : `\nWALK-KIND-NAMES VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
