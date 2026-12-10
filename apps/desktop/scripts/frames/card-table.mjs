// THE TABLE VIEW OF A BOARD, as frames (PRESETS-B; mockup G22b; behind ?plans=1, Machina night, 1366 wide):
//   g22b-table     the Persons of the Board, sorted by Home, with one filter chip beside the kind
//   g22b-persons   the kind chosen, every Person
//   g22b-all       no kind chosen: Name and Kind, every text Card
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/card-table.mjs -f screens=g22b-table,g22b-persons,g22b-all
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams, never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const AT = '2026-04-01T00:00:00.000Z';
const kind = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const card = (id, text, at, extra = {}) => ({ id, kind: 'text', x: 0.04 + (at % 4) * 0.23, y: 0.06 + Math.floor(at / 4) * 0.18, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const to = (b) => ({ e: 'ctx-people', b });
const person = (id, name, at, role, home, faction, wants) => card(id, name, at, { cardKind: 'person', fields: { ...(role ? { role } : null), ...(home ? { home: to(home) } : null), ...(faction ? { faction: to(faction) } : null), ...(wants ? { wants } : null) } });
const BOXES = [
  person('odren', 'Ser Odren', 0, 'Captain of the Eel Guild', 'corrow', 'guild', 'The gate back'),
  person('ilse', 'Ilse Varro', 1, 'Tide reader', 'greyholm', 'chapel', 'The last page of the tide book'),
  person('brea', 'Brea Moss', 2, 'Ferry cook', 'corrow', 'guild', ''),
  person('tamsin', 'Tamsin', 3, 'Runner', 'saltrow', '', 'To leave Corrow'),
  person('hale', 'Old Hale', 4, 'Bell keeper', 'greyholm', 'chapel', 'Quiet'),
  person('wen', 'Wen the Younger', 5, '', '', 'guild', ''),
  card('corrow', 'Corrow', 6, { cardKind: 'place' }),
  card('greyholm', 'Greyholm', 7, { cardKind: 'place' }),
  card('saltrow', 'Salt Row', 8, { cardKind: 'place' }),
  card('guild', 'The Eel Guild', 9, { cardKind: 'faction' }),
  card('chapel', 'The Tide Chapel', 10, { cardKind: 'faction' }),
  card('bell', 'The bell at dusk', 11),
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT },
  kind('person', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'home', name: 'Home', type: 'link', to: 'place' }, { id: 'faction', name: 'Faction', type: 'link', to: 'faction' }, { id: 'wants', name: 'Wants', type: 'text' }]),
  kind('place', 'Place', []),
  kind('faction', 'Faction', []),
];

async function openTable(app) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'ctx-people')) { window.wrizoCreateJournalPage({ id: 'ctx-people', text: 'People of Corrow', createdAt: ${q(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${q(BOXES)} }); window.wrizoFlushNow(); } history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/ctx-people'); return null; })()`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-box-id], [data-card-table]') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(900);   // night, whatever the runner's clock says
  await app.evalJs("document.querySelector('.show-as [data-board-mode-tab=\"table\"]')?.click(); null");
  await sleep(700);
}
const choose = async (app, label) => { await app.evalJs(`(() => { const s = document.querySelector('[data-table-add]'); const o = s && [...s.options].find((x) => x.textContent === ${q(label)}); if (o) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); } return null; })()`); await sleep(500); };

const SCREENS = {
  'g22b-table': async (app) => { await openTable(app); await choose(app, 'Person'); await choose(app, 'The Eel Guild'); await app.evalJs("document.querySelector('[data-table-sort=\"home\"]')?.click(); null"); await sleep(500); },
  'g22b-persons': async (app) => { await openTable(app); await choose(app, 'Person'); },
  'g22b-all': async (app) => { await openTable(app); },
};
export default SCREENS;
