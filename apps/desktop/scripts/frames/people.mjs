// PEOPLE AND HOUSES, for looking (PRESETS-B, Dec 22): the two pickers (B2), in Machina. The job's tone is set as the room (dark = night, light = day). A signed-in writer against a stand-in server in the page, so
// two drawn portraits and a shield go in through the file seam. A frame is a LOOK, never a verdict. Seeded through the app's own seams, never raw collection writes.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=2560,1366 -f tones=dark,light \
//      -f screens_file=apps/desktop/scripts/frames/people.mjs -f screens=pick-portrait,picked,seat-places,seat-set
// and the People chart (world-a 02 to 04): -f screens=people-family,people-houses,people-loop
// and the face of a Person or a House: -f screens=face-chart,face-house,face-grid,face-none
// and of a Place: -f screens=face-place
// and Story Bible on a script (menus-r2-03): -f screens=story-bible,story-bible-more
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
export const AT = '2026-04-01T00:00:00.000Z';
export const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
export const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
export const link = (id, name, to) => ({ id, name, type: 'link', ...(to ? { to } : {}) });
export const PERSON = def('person', 'Person', [link('parent', 'Parent', 'person'), link('parent2', 'Other Parent', 'person'), link('partner', 'Partner', 'person'), link('house', 'House', 'house'), { id: 'born', name: 'Born', type: 'text' }, link('portrait', 'Portrait')]);
export const HOUSE = def('house', 'House', [link('crest', 'Crest'), link('seat', 'Seat')]);

const FAKE_SERVER = `(() => {
  const orig = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/auth/me')) return json({ id: 'u-people', email: 'writer@example.invalid', name: 'Test' });
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (u.includes('/api/file/')) throw new TypeError('Failed to fetch');   // the picture waits on the device and shows from the device's own copy: this stand-in serves no files (an upload taken would send the app to an address that 404s)
    if (/\\/api\\/(prefs|rail|page-defaults|proofing|theme-unlock)/.test(u)) return json({}, 404);
    return orig(url, init);
  };
})();`;
const DRAW = `window.__portrait = (ground) => new Promise((res) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; const g = c.getContext('2d');
  g.fillStyle = ground; g.fillRect(0, 0, 320, 400); g.fillStyle = '#3c434c'; g.beginPath(); g.arc(160, 140, 72, 0, 7); g.fill(); g.beginPath(); g.ellipse(160, 370, 130, 140, 0, 0, 7); g.fill(); c.toBlob(res, 'image/png'); });
window.__shield = (mark) => new Promise((res) => { const c = document.createElement('canvas'); c.width = 300; c.height = 300; const g = c.getContext('2d');
  g.fillStyle = '#f0ede4'; g.fillRect(0, 0, 300, 300); g.strokeStyle = '#23272c'; g.lineWidth = 14; g.beginPath(); g.moveTo(60, 50); g.lineTo(240, 50); g.lineTo(240, 150); g.quadraticCurveTo(230, 230, 150, 265); g.quadraticCurveTo(70, 230, 60, 150); g.closePath(); g.stroke(); g.beginPath(); if (mark === 'wave') { g.moveTo(95, 120); g.bezierCurveTo(130, 85, 165, 155, 205, 120); g.moveTo(95, 165); g.bezierCurveTo(130, 130, 165, 200, 205, 165); } else { g.moveTo(105, 195); g.lineTo(195, 85); } g.stroke(); c.toBlob(res, 'image/png'); });`;

/** A signed-in writer in Machina with real pictures; `boards(refs)` gives [id, title, boxes] for each Board; opens the first. */
export async function seed(app, ctx, boards) {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE_SERVER });
  await app.emulateDpr(1, ctx.width, ctx.width >= 2560 ? 1250 : 768);
  await app.evalJs("indexedDB.deleteDatabase('wrizo-files'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoFiles === 'object' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await sleep(1200);
  await app.evalJs(DRAW + 'null');
  const refs = await app.evalJs(`(async () => { const out = []; for (const p of [await __portrait('#c5cbd3'), await __portrait('#d8d2c4'), await __shield('wave'), await __shield('bar')]) { const a = await wrizoFiles.addFile(p, out.length + '.png'); out.push(a.ref || a.why); } return out; })()`);
  const made = boards(refs);
  await app.evalJs(`(() => { for (const [id, text, boxes] of ${J(made)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'loose', boxes }); window.wrizoFlushNow(); return true; })()`);
  // each theme as she wears it today: no switch turned off
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1${ctx.theme === 'nomad' ? '&nomad=1' : ''}${ctx.theme === 'machina' ? '&arbor2=0&flux3=0' : ''}#/page/${made[0][0]}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]')", { label: 'the Board', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(1200);
}
export const press = async (app, sel, wait = 900) => {
  const hit = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`);
  if (!hit) console.log(`  absent: ${sel}`);
  await sleep(wait);
  return hit;
};
export const openCard = async (app, id) => {
  const at = await app.evalJs(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (at) { await app.doubleClick(at.x, at.y); await sleep(1100); } else console.log(`  absent card: ${id}`);
};
export const settle = async (app) => { await app.evalJs('document.activeElement?.blur(); null'); await app.mouseMove(683, 760); await sleep(900); };   // over nothing that answers a pointer
const choose = async (app, sel, label) => { await app.evalJs(`(() => { const s = document.querySelector(${J(sel)}); if (!s) return false; const o = [...s.options].find((x) => x.textContent === ${J(label)}); if (!o) return false; s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(900); };

const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.16, z: 1, text, updatedAt: AT, ...extra });
const pickerBoards = (refs) => [
  ['fr-people', 'People', [card('ph1', 'Hesper at the harbour', 0.04, 0.08, { file: refs[0] }), card('ph2', 'Dob at the ford', 0.26, 0.08, { file: refs[1] }), card('cr1', 'The Oake shield', 0.48, 0.08, { file: refs[2] }), card('cr2', 'The Ferrow shield', 0.7, 0.08, { file: refs[3] }),
    card('ser', 'Hesper Oake', 0.04, 0.36, { cardKind: 'person' }), card('oake', 'Oake\nHarbour-keepers of Varn since the flood.', 0.26, 0.36, { cardKind: 'house' }), card('quay', 'The Quay', 0.48, 0.36, { cardKind: 'pl' }), META, PERSON, HOUSE, def('pl', 'Place', [])]],
];

const BOARD = 'fr-chart';
const to = (b) => ({ e: BOARD, b });
const kin = (a, b) => ({ parent: to(a), ...(b ? { parent2: to(b) } : {}) });
// the drawings' own world (world-a 02 to 04); `loop` adds the two who name each other
const chartBoards = (loop) => (refs) => {
  let i = 0;
  const at = () => { const n = i++; return [0.02 + (n % 5) * 0.19, 0.04 + Math.floor(n / 5) * 0.19]; };
  const one = (id, text, extra) => { const [x, y] = at(); return card(id, text, x, y, extra); };
  const person = (id, name, house, born, extra = {}) => one(id, name, { cardKind: 'person', fields: { ...(house ? { house: to(house) } : {}), ...(born ? { born: `Ledger ${born}` } : {}), ...extra } });
  return [[BOARD, 'People', [
    person('ansel', 'Ansel Ferrow', 'ferrow', 352), person('hesper', 'Hesper Oake', 'oake', 361, { partner: to('tam'), portrait: to('ph1') }), person('tam', 'Tam Oake', 'oake', 358),
    person('dob', 'Dob', 'ferrow', 386, { ...kin('ansel'), partner: to('sela'), portrait: to('ph2') }), person('sela', 'Sela Oake', 'oake', 393, kin('hesper', 'tam')),
    person('maren', 'Maren Oake', 'oake', 391, kin('hesper', 'tam')), person('jory', 'Jory Oake', 'oake', 389, { ...kin('hesper', 'tam'), portrait: to('ph2') }), person('pip', 'Pip', 'ferrow', 418, kin('dob', 'sela')),
    person('wen', 'Abbot Wen', 'abbey', null, loop ? kin('ilse') : {}), person('ilse', 'Brother Ilse', 'abbey', null, { portrait: to('ph1'), ...(loop ? kin('wen') : {}) }), person('hull', 'The Hull-Counter', null, null),
    one('oake', 'Oake\nHarbour-keepers of Varn since the flood. They count everything twice.', { cardKind: 'house', fields: { crest: to('cr1') } }),
    one('ferrow', 'Ferrow\nFerrymen at Orrin\u2019s Ford. Paid in coin, never in promises.', { cardKind: 'house', fields: { crest: to('cr2') } }),
    one('abbey', 'Glass Abbey\nKeepers of the ledger. No one is born to it.', { cardKind: 'house' }),
    one('ph1', 'Hesper at the harbour', { file: refs[0] }), one('ph2', 'Dob at the ford', { file: refs[1] }), one('cr1', 'The Oake shield', { file: refs[2] }), one('cr2', 'The Ferrow shield', { file: refs[3] }),
    META, PERSON, HOUSE]]];
};
const chart = async (app, ctx, mode, loop) => { await seed(app, ctx, chartBoards(loop)); await press(app, '.show-as-btn[data-view="chart"]', 1200); await press(app, `[data-chart-mode="${mode}"]`, 1200); await settle(app); };

// the face (world-a 02 and 03): her words and a tag, a Page as her Bio, a place as the Seat
const faceBoards = (refs) => {
  const [[id, title, boxes]] = chartBoards(false)(refs);
  const set = (cardId, change) => boxes.map((b) => (b.id === cardId ? { ...b, ...change, fields: { ...b.fields, ...(change.fields || {}) } } : b));
  let out = set('jory', { text: 'Jory Oake\nMaren\u2019s brother. Sails the salt barges and is never where he said. #varn', fields: { bio: { e: 'fr-bio' } } });
  const after = out.map((b) => (b.id === 'oake' ? { ...b, fields: { ...b.fields, seat: to('varn'), history: { e: 'fr-history' } } } : b));
  const person = { ...PERSON, cardKindDef: { ...PERSON.cardKindDef, fields: [...PERSON.cardKindDef.fields, link('bio', 'Bio', 'page')] } };
  const house = { ...HOUSE, cardKindDef: { ...HOUSE.cardKindDef, fields: [...HOUSE.cardKindDef.fields, link('history', 'History', 'page')] } };
  return [[id, title, [...after.filter((b) => b.id !== PERSON.id && b.id !== HOUSE.id), card('varn', 'Varn', 0.4, 0.8, { cardKind: 'pl' }), person, house, def('pl', 'Place', [])]]];
};
const pages = async (app) => app.evalJs(`(() => { for (const [id, words] of [['fr-bio', ${J('He was born the flood year and has not forgiven the water for it. '.repeat(20))}], ['fr-history', ${J('The Oakes have kept the harbour since before the flood. '.repeat(30))}]]) window.wrizoCreateJournalPage({ id, text: words, createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()`);
const faced = async (app, ctx) => { await seed(app, ctx, faceBoards); await pages(app); };
const inChart = async (app, mode, sel) => { await press(app, '.show-as-btn[data-view="chart"]', 1200); await press(app, `[data-chart-mode="${mode}"]`, 1200); await press(app, sel, 1300); await settle(app); };

// a Place (place-card-brief-dec22.md): the kind "Places" makes, its picture, its words and a History
const text = (id, name) => ({ id, name, type: 'text' });
const PLACE = def('studio-place', 'Place', [text('alsocalled', 'Also Called'), link('picture', 'Picture'), text('size', 'Size'), text('condition', 'Condition'), text('terrain', 'Terrain'), text('weather', 'Weather'), link('history', 'History', 'page')]);
const placeBoards = (refs) => [['fr-place', 'Places', [card('ph1', 'The harbour', 0.04, 0.08, { file: refs[0] }),
  card('varn', 'Varn\nPort town. Every kitchen keeps a tide table.', 0.3, 0.08, { cardKind: 'studio-place', fields: { alsocalled: 'The Harbour, Old Varn', size: 'town', condition: 'old', terrain: 'river delta', picture: { e: 'fr-place', b: 'ph1' }, history: { e: 'fr-history' } } }),
  META, PLACE]]];

// STORY BIBLE: a script in a Project with a People Board, its second Back tab open
const LINES = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls twice, then once more with her finger on the glass.'], ['character', 'MARA'], ['dialogue', 'Nine in. I was told eight.'], ['character', 'HARBOURMASTER'],
  ['dialogue', 'Then somebody was told wrong.'], ['scene', 'EXT. QUAY - DAWN'], ['action', 'Jory comes along the quay with his hands in his coat.'], ['character', 'JORY'], ['dialogue', 'Count again.'], ['character', 'MARA'], ['dialogue', 'I did.'],
  ['scene', 'EXT. QUAY - NIGHT'], ['character', 'MARA'], ['dialogue', 'Eight.']];
const scriptDoc = () => { const scenes = []; LINES.forEach(([t, text], i) => { const el = { id: `fr-sb-${i}`, t, text }; if (t === 'scene') scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); }); return { v: 1, scenes }; };
const bibleCards = (refs) => [card('ph1', 'Mara', 0.04, 0.5, { file: refs[0] }), card('ph2', 'Maren', 0.3, 0.5, { file: refs[1] }),
  card('mara', 'Mara\nKeeps the tally on the window glass. Has never once been wrong out loud.', 0.04, 0.08, { cardKind: 'person', fields: { portrait: { e: 'fr-sb-people', b: 'ph1' } } }),
  card('maren', 'Maren Oake\nHarbourmaster of Varn. Counts every hull twice.', 0.3, 0.08, { cardKind: 'person', fields: { alsocalled: 'Harbourmaster', portrait: { e: 'fr-sb-people', b: 'ph2' } } }),
  card('jory', 'Jory\nSails the salt barges and is never where he said.', 0.56, 0.08, { cardKind: 'person' }), card('osse', 'Osse\nCoils lines that are already coiled.', 0.76, 0.08, { cardKind: 'person' }),
  card('quay', 'The Quay\nNorth-facing stone, nine berths.', 0.56, 0.5, { cardKind: 'studio-place' }), card('oake', 'Oake\nThe harbour house.', 0.76, 0.5, { cardKind: 'house' }), META,
  def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, link('portrait', 'Portrait')]), HOUSE, def('studio-place', 'Place', [])];
const bible = async (app, ctx, more, jory) => {
  let refs = null;
  await seed(app, ctx, (r) => { refs = r; return [['fr-sb-first', 'Ideas', [card('x', 'A note', 0.1, 0.1), META]]]; });
  await app.evalJs(`(() => { const W = window; const p = W.wrizoCreateProject('The Salt Road');
    W.wrizoCreateJournalPage({ id: 'fr-sb-script', text: ${J(LINES.map((l) => l[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', createdAt: ${J(AT)} });
    W.wrizoPatchEntry('fr-sb-script', { script: ${J(scriptDoc())} });
    W.wrizoCreateJournalPage({ id: 'fr-sb-people', text: 'People', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: ${J(AT)}, boxes: ${J(bibleCards(refs).map((b) => (jory && b.id === 'jory' ? { ...b, text: `${jory}\nSails the salt barges and is never where he said.` } : b)))} });
    W.wrizoFlushNow(); return null; })()`);
  await app.evalJs("location.hash = '#/page/fr-sb-script'; null");
  await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the script', timeout: 20000 });
  await sleep(1200);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-grip')?.dataset.open === 'true'"))) await press(app, '.wz-tutor-grip', 900);
  await press(app, '#wz-tutor-tab-links', 1200);
  await app.waitFor("!!document.querySelector('[data-story-bible] [data-sb-head]')", { label: 'Story Bible', timeout: 15000 });
  if (more) await press(app, '[data-sb-fold="more"] .wz-sb-fold', 500);
  await settle(app);
};

// A STORY'S NAMES: a two-Section story in a Project with People and Places Cards, its Front menu open
const STORY = ['Maren Oake watched the harbour from the Anchor. Jonah came late, and the Harbourmaster did not wait for him.\n\nVarn was quiet. Jory counted the barges twice.', "Jonah's boat was gone by morning. Maren stood on the quay at Varn until Jory found her."];
const storyCards = (also) => [card('maren', 'Maren Oake\nKeeps the harbour.', 0.04, 0.08, { cardKind: 'person', fields: { alsocalled: also } }), card('jonah', 'Jonah\nAlways late.', 0.3, 0.08, { cardKind: 'person' }), card('jory', 'Jory\nSails the salt barges.', 0.56, 0.08, { cardKind: 'person' }),
  card('osse', 'Osse\nNot in the story yet.', 0.76, 0.08, { cardKind: 'person' }), card('varn', 'Varn\nPort town.', 0.04, 0.4, { cardKind: 'studio-place' }), card('anchor', 'The Anchor\nA pub.', 0.3, 0.4, { cardKind: 'studio-place' }), META,
  def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), def('studio-place', 'Place', [])];
const story = async (app, ctx, first) => {
  const words = first ? [STORY[0], `${STORY[1]} Maren waited. Maren left without him.`] : STORY;
  await seed(app, ctx, () => [['fr-sn-first', 'Ideas', [card('x', 'A note', 0.1, 0.1), META]]]);
  await app.evalJs(`(() => { const W = window; const p = W.wrizoCreateProject('The Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'story' } });
    ${J(words)}.forEach((text, i) => { W.wrizoCreateJournalPage({ id: 'fr-sn-' + i, text, projectId: p.id, origin: 'project', source: 'page', orderIndex: i, createdAt: ${J(AT)} }); localStorage.setItem('wrizo-mode-page-fr-sn-' + i, 'drafting'); });
    W.wrizoCreateJournalPage({ id: 'fr-sn-people', text: 'People', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: ${J(AT)}, boxes: ${J(storyCards(first ? 'Harbourmaster' : 'Harbourmaster, Maren'))} });
    W.wrizoFlushNow(); return null; })()`);
  await app.evalJs("location.hash = '#/page/fr-sn-0'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 });
  await sleep(1500);
  if (!(await app.evalJs("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-sliver-grip', 1100);
};
const storyNames = async (app, ctx, row, first) => {
  await story(app, ctx, first);
  await press(app, '#wz-sliver-tab-names', 900);
  await app.waitFor("!!document.querySelector('[data-story-names] [data-name-row]')", { label: 'the names', timeout: 15000 });
  await settle(app);
  if (row) { await app.evalJs(`document.querySelector('[data-story-names] [data-name-row="Jonah"] [data-name]')?.focus(); null`); await sleep(600); }
};

// THE EVENT CARD: a Timeline Board as its preset deals it, one event written with its When
const EVENT = def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]);
const asked = (id, x, extra = {}) => card(id, 'Event\n', x, 0.1, { cardKind: 'event', prompt: 'What happened, when, and who knows about it?', deckStep: { deck: 'timeline', step: 'event' }, ...extra });
const eventBoards = () => [['fr-ev', 'Timeline', [card('flood', 'The flood\nLow Hallow goes under. Varn takes its people in.', 0.04, 0.1, { cardKind: 'event', fields: { when: 'Ledger 398' }, seq: 0 }), asked('q1', 0.3, { seq: 1 }), asked('q2', 0.56, { seq: 2 }), META, EVENT]]];

// THE WORLD ROOM (Dec 23): a Project with a Page and its three Boards; the room is reached by the rail's own door, from the Page
async function world(app, ctx, empty) {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE_SERVER });
  await app.emulateDpr(1, ctx.width, ctx.width >= 2560 ? 1250 : 768);
  await app.evalJs("indexedDB.deleteDatabase('wrizo-files'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoFiles === 'object' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await sleep(1200);
  await app.evalJs(DRAW + 'null');
  const refs = await app.evalJs(`(async () => { const out = []; for (const p of [await __portrait('#c5cbd3'), await __portrait('#d8d2c4'), await __shield('wave')]) { const a = await wrizoFiles.addFile(p, 'w' + out.length + '.png'); out.push(a.ref || a.why); } return out; })()`);
  const pic = (id, file) => ({ id, kind: 'image', x: 0.7, y: 0.02, w: 0.1, h: 0.12, z: 0, file, updatedAt: AT });
  const who = (id, text, seq, f) => card(id, text, 0.04, 0.05 + seq * 0.14, { cardKind: 'person', seq, ...(f ? { fields: f } : {}) });
  const when = (id, text, seq, w) => card(id, text, 0.04, 0.05 + seq * 0.14, { cardKind: 'event', seq, ...(w ? { fields: { when: w } } : {}) });
  const oake = { e: 'w-cast', b: 'oake' };
  const cast = [pic('ph1', refs[0]), pic('ph2', refs[1]), pic('cr1', refs[2]), card('oake', 'Oake', 0.6, 0.6, { cardKind: 'house', fields: { crest: { e: 'w-cast', b: 'cr1' } } }),
    who('maren', 'Maren Oake\nHarbourmaster. Counts every hull twice. #varn', 0, { portrait: { e: 'w-cast', b: 'ph1' }, house: oake }),
    who('jory', 'Jory Oake\nMaren’s brother. Sails the salt barges and is never where he said. #varn', 1, { portrait: { e: 'w-cast', b: 'ph2' }, house: oake }),
    who('dob', 'Dob\nFerryman at Orrin’s Ford. Owes Maren money. #ford', 2), who('hull', 'The Hull-Counter\nA boy Maren pays in bread. #varn', 3), PERSON, HOUSE];
  const time = [when('abbey', 'The Glass Abbey is founded\nThe first ledger is begun. #abbey', 0, 'Ledger 371'), when('flood', 'The flood\nLow Hallow goes under. Varn takes its people in. #varn', 1, 'Ledger 398'),
    when('sluice', 'Hesper shuts the sluice\nNine minutes late, by her own count.', 2, 'Ledger 398'), when('home', 'Jory comes home\nOn a salt barge, in the wrong season.', 3), def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }])];
  const map = [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, card('varn', 'Varn', 0.42, 0.18, { w: 0.16, h: 0.08 }), card('ford', 'Orrin’s Ford', 0.18, 0.42, { w: 0.2, h: 0.08 }), card('light', 'Tern Light', 0.7, 0.35, { w: 0.18, h: 0.08 })];
  const boards = empty ? [['w-map', 'Map', [map[0]]]] : [['w-cast', 'People', cast], ['w-time', 'Timeline', time], ['w-map', 'Map', map]];
  await app.evalJs(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'w-page', text: 'The harbour book, counted twice.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    for (const [id, text, boxes] of ${J(boards)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
    window.wrizoFlushNow(); return true; })()`);
  // Arbor and Flux stand in their own looks, or their World has no door (Fable, Dec 27)
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1${ctx.theme === 'plateau' ? '' : '&arbor2=0'}${ctx.theme === 'flux' ? '' : '&flux3=0'}#/page/w-page'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-world-door]')", { label: 'the door', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await press(app, '[data-world-door]', 2500);
}

export default {
  'world-room': async (app, ctx) => { await world(app, ctx, false); await settle(app); },
  'world-room-card': async (app, ctx) => { await world(app, ctx, false); await press(app, '[data-world-card="maren"]', 1500); await settle(app); },
  'world-first': async (app, ctx) => { await world(app, ctx, true); await settle(app); },
  'event-board': async (app, ctx) => { await seed(app, ctx, eventBoards); await settle(app); },
  'event-card': async (app, ctx) => { await seed(app, ctx, eventBoards); await openCard(app, 'flood'); await settle(app); },
  'story-names': (app, ctx) => storyNames(app, ctx, false),
  'story-names-row': (app, ctx) => storyNames(app, ctx, true),
  'story-names-first': (app, ctx) => storyNames(app, ctx, false, true),
  'story-names-taken': async (app, ctx) => { await storyNames(app, ctx, false, true); await press(app, '[data-name-row="Maren Oake"] [data-offer]', 1200); await settle(app); },
  'story-bible-first': (app, ctx) => bible(app, ctx, false, 'Jory Oake'),
  'story-middle-tab': async (app, ctx) => { await story(app, ctx); await press(app, '#wz-sliver-tab-text', 800); await press(app, '[data-text-fold="pagesetup"]', 900); await app.evalJs("document.querySelector('[data-middle-tab]')?.scrollIntoView({ block: 'center' }); null"); await settle(app); },
  'story-bible': (app, ctx) => bible(app, ctx, false),
  'story-bible-more': (app, ctx) => bible(app, ctx, true),
  'face-place': async (app, ctx) => { await seed(app, ctx, placeBoards); await pages(app); await openCard(app, 'varn'); await settle(app); },
  'face-chart': async (app, ctx) => { await faced(app, ctx); await inChart(app, 'family', '[data-chart-row] [data-chart-card="jory"]'); },
  'face-house': async (app, ctx) => { await faced(app, ctx); await inChart(app, 'houses', '[data-chart-house="oake"] .wz-pc-house-head'); },
  'face-grid': async (app, ctx) => { await faced(app, ctx); await openCard(app, 'jory'); await settle(app); },
  'face-none': async (app, ctx) => { await faced(app, ctx); await openCard(app, 'hull'); await settle(app); },
  'people-family': async (app, ctx) => { await chart(app, ctx, 'family', false); },
  'people-houses': async (app, ctx) => { await chart(app, ctx, 'houses', false); },
  'people-loop': async (app, ctx) => { await chart(app, ctx, 'family', true); await press(app, '[data-chart-row] [data-chart-card="jory"]', 1200); await settle(app); },
  'pick-portrait': async (app, ctx) => { await seed(app, ctx, pickerBoards); await openCard(app, 'ser'); await press(app, '.board-popup [data-card-picture-pick]'); await settle(app); },
  'picked': async (app, ctx) => { await seed(app, ctx, pickerBoards); await openCard(app, 'ser'); await press(app, '.board-popup [data-card-picture-pick]'); await press(app, '.board-popup [data-picture="ph1"]'); await settle(app); },
  'seat-places': async (app, ctx) => { await seed(app, ctx, pickerBoards); await openCard(app, 'oake'); await press(app, '.board-popup [data-card-field="crest"] [data-card-picture-pick]'); await press(app, '.board-popup [data-picture="cr1"]'); await settle(app); },
  'seat-set': async (app, ctx) => { await seed(app, ctx, pickerBoards); await openCard(app, 'oake'); await press(app, '.board-popup [data-card-field="crest"] [data-card-picture-pick]'); await press(app, '.board-popup [data-picture="cr1"]'); await choose(app, '.board-popup [data-card-place-pick]', 'The Quay'); await settle(app); },
};
