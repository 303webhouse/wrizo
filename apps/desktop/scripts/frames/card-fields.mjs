// KINDS AND FIELDS ON A CARD, as frames (PRESETS-B; mockup G22a; behind ?plans=1, Machina night, 1366 wide):
//   g22a-card-fields    the mockup's scene: Ser Odren, a Person, with Role, Home (link · Place), Faction (link · Faction), Wants, his words, and "Fields for Person" beside them
//   g22a-add-field      the same, with the new field's name and type box open
//   card-no-kind        an opened Card with no kind yet (the mockup has no frame for it)
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/card-fields.mjs -f screens=g22a-card-fields,g22a-add-field,card-no-kind
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams, never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const kind = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const BOXES = [
  card('odren', 'Ser Odren\n\nWarden of the eel gate until the water took it. Keeps the old tide book and will not say where the last page went.', 0.06, 0.08,
    { cardKind: 'person', fields: { role: 'Captain of the Eel Guild', home: { e: 'cfx-people', b: 'corrow' }, faction: { e: 'cfx-people', b: 'guild' }, wants: 'The gate back, and nobody asking how it was lost' } }),
  card('ilse', 'Ilse Varro', 0.32, 0.08, { cardKind: 'person' }),
  card('corrow', 'Corrow', 0.06, 0.34, { cardKind: 'place' }),
  card('guild', 'The Eel Guild', 0.32, 0.34, { cardKind: 'faction' }),
  card('plain', 'The bell at dusk', 0.58, 0.08),
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT },
  kind('person', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'home', name: 'Home', type: 'link', to: 'place' }, { id: 'faction', name: 'Faction', type: 'link', to: 'faction' }, { id: 'wants', name: 'Wants', type: 'text' }]),
  kind('place', 'Place', []),
  kind('faction', 'Faction', []),
];

async function openCard(app, id) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'cfx-people')) { window.wrizoCreateJournalPage({ id: 'cfx-people', text: 'People of Corrow', createdAt: ${q(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${q(BOXES)} }); window.wrizoFlushNow(); } window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/cfx-people'); return null; })()`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-box-id]') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  const at = await app.evalJs(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (at) { await app.doubleClick(at.x, at.y); await sleep(1000); }
}

const SCREENS = {
  'g22a-card-fields': async (app) => { await openCard(app, 'odren'); },
  'g22a-add-field': async (app) => { await openCard(app, 'odren'); await app.evalJs("document.querySelector('[data-kind-field-add]')?.click(); null"); await sleep(600); },
  'card-no-kind': async (app) => { await openCard(app, 'plain'); },
};
export default SCREENS;
