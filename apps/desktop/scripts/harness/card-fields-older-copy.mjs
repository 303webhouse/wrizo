// CARD FIELDS, CHANGE 1 (PRESETS-B; Fable, Dec 9, 7:10 pm: "before any product line, a red-first check that loads a Board carrying a `cardKindDef` entry in today's live code (L64): it draws no extra Card, the Board's own settings
// still read, and the entry is still there after that copy saves the Board"). No product line of Card fields exists: this reads how the code ON MAIN treats the shape the plan proposes.
//
// Three Boards with the same two Cards and the same settings entry:
//   plain    nothing else (the control)
//   fields   plus one hidden `board-meta` entry per kind carrying `cardKindDef`, and `cardKind` / `fields` on a Card: THE PLAN'S SHAPE
//   mutant   the same definition written as a TEXT box instead: an extra Card, which proves the comparison can see one (this is the check's red)
//
// V1  [each view] the fields Board draws exactly what the plain Board draws
// M1  the mutant does NOT (so V1 is able to fail)
// S1  the Board's own settings read: it opens in the view its settings entry names, with its canvas size
// W1  after this copy saves the Board (a Card opened and its words added to) the definition is there byte for byte, once, and the Card keeps its kind and values
// R1  and after a reload the Board still draws what the plain one draws
//
// ARRIVING ON AN OPEN BOARD (the account's pull, or another surface): the Board is open, the entry lands in storage through the app's own write, then she edits a Card and the Board saves.
//   two shapes: META (the plan's: `board-meta`) and LINE (a `connection` entry with no ends, an alternative to put to Fable)
// AM0/AL0  control: a Card arriving the same way is drawn and survives her save
// AM1/AL1  the definition arriving with it survives her save
// VL, SL   the LINE shape on load: draws what the plain Board draws, in every view, and survives her save
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/card-fields-older-copy.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const VIEWS = ['open', 'storyboard', 'outline'];
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'outline', canvasW: 2200, canvasH: 1600, updatedAt: AT };
const DEF = { id: 'kind-person', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'k1', name: 'Person', fields: [{ id: 'f1', name: 'Role', type: 'text' }, { id: 'f2', name: 'Home', type: 'link', to: 'k2' }] } };
const VALUES = { cardKind: 'k1', fields: { f1: 'Guild captain', f2: { e: 'elsewhere', b: 'corrow' } } };
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.08, y, w: 0.28, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const LINE = { ...DEF, kind: 'connection' };
const BOARDS = {
  'cf-line': [card('a', 'Ser Odren', 0.08, VALUES), card('b', 'Ilse Varro', 0.3), META, LINE],
  'cf-arrive-meta': [card('a', 'Ser Odren', 0.08), card('b', 'Ilse Varro', 0.3), META],
  'cf-arrive-line': [card('a', 'Ser Odren', 0.08), card('b', 'Ilse Varro', 0.3), META],
  'cf-plain': [card('a', 'Ser Odren', 0.08), card('b', 'Ilse Varro', 0.3), META],
  'cf-fields': [card('a', 'Ser Odren', 0.08, VALUES), card('b', 'Ilse Varro', 0.3), META, DEF],
  'cf-mutant': [card('a', 'Ser Odren', 0.08), card('b', 'Ilse Varro', 0.3), META, { ...DEF, kind: 'text', x: 0.5, y: 0.5, w: 0.2, h: 0.1, text: 'Person' }],
};

function stored(id) { return `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}) || {}).boxes || []; })()`; }
const CURRENT = "(document.querySelector('[data-board-mode-tab][aria-pressed=\"true\"]')?.getAttribute('data-view') || null)";
// what the Board draws: every box id it puts on screen, how many elements there are, and the words (a row's words may be a field's value)
const DRAWN = "(() => ({ ids: [...new Set([...document.querySelectorAll('[data-box-id]')].map((e) => e.getAttribute('data-box-id')))].sort(), boxes: document.querySelectorAll('[data-box-id]').length, nodes: document.querySelectorAll('body *').length, words: (document.body.innerText + ' ' + [...document.querySelectorAll('input, textarea')].map((e) => e.value).join(' ')).replace(/\\s+/g, ' ').trim() }))()";

async function open(app, id) {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-board-mode-tab]')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await sleep(1200);
}
const show = async (app, view) => { await app.evalJs(`document.querySelector('[data-board-mode-tab="${view}"]')?.click(); null`); await sleep(1200); };

// she opens the first Card, adds to its words and closes it: the Board saves
async function editCard(app) {
  const at = await app.evalJs("(() => { const e = document.querySelector('.board-canvas [data-box-id=\\\"a\\\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (at) {
    await app.doubleClick(at.x, at.y); await sleep(900);
    for (const ch of ' of the Guild') { await app.typeKeys(ch); await sleep(25); }
    await sleep(500); await app.key('Escape'); await sleep(1500);
  }
}

async function drawnIn(app, id) {
  await open(app, id);
  const out = { opened: await app.evalJs(CURRENT) };
  for (const v of VIEWS) { await show(app, v); out[v] = await app.evalJs(DRAWN); }
  await show(app, 'outline');   // leave the settings entry as it was seeded
  return out;
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina'); null");
  await app.evalJs(`(() => { const B = ${J(BOARDS)}; for (const id of Object.keys(B)) window.wrizoCreateJournalPage({ id, text: 'People of Corrow', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: B[id] }); window.wrizoFlushNow(); return null; })()`);

  const plain = await drawnIn(app, 'cf-plain');
  const fields = await drawnIn(app, 'cf-fields');
  const mutant = await drawnIn(app, 'cf-mutant');
  const same = (a, b) => J(a.ids) === J(b.ids) && a.boxes === b.boxes && a.nodes === b.nodes && a.words === b.words;
  const differ = (a, b) => { if (a === b) return null; let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return [a.slice(Math.max(0, i - 40), i + 60), b.slice(Math.max(0, i - 40), i + 60)]; };
  for (const v of VIEWS) {
    ok(`V1 [${v}]: a Board carrying a definition draws exactly what the same Board without one draws`, plain[v].words.includes('Ser Odren') && same(plain[v], fields[v]) && !fields[v].ids.includes(DEF.id),
      J({ differ: differ(plain[v].words, fields[v].words), plain: [plain[v].ids, plain[v].boxes, plain[v].nodes], fields: [fields[v].ids, fields[v].boxes, fields[v].nodes] }));
  }
  ok('M1: in EVERY view the same definition written as a text box IS seen as something extra, so each V1 can fail', VIEWS.every((v) => !same(plain[v], mutant[v])) && VIEWS.some((v) => mutant[v].ids.includes(DEF.id)), J(VIEWS.map((v) => [v, mutant[v].ids])));

  await open(app, 'cf-fields');
  const view = await app.evalJs(CURRENT);
  await show(app, 'open');
  const size = await app.evalJs("(() => { const c = document.querySelector('.board-canvas'); return c ? [c.scrollWidth, c.scrollHeight] : null; })()");
  await open(app, 'cf-plain'); await show(app, 'open');
  const plainSize = await app.evalJs("(() => { const c = document.querySelector('.board-canvas'); return c ? [c.scrollWidth, c.scrollHeight] : null; })()");
  await show(app, 'outline');
  ok('S1: its own settings read: it opens in the view its settings entry names, with its canvas size', view === 'outline' && fields.opened === 'outline' && !!size && J(size) === J(plainSize), J({ view, size, plainSize }));

  await open(app, 'cf-fields');
  await show(app, 'open');
  const was = await app.evalJs(stored('cf-fields'));
  await editCard(app);
  const now = await app.evalJs(stored('cf-fields'));
  const a0 = was.find((b) => b.id === 'a'), a1 = now.find((b) => b.id === 'a'), meta = now.find((b) => b.id === 'meta');
  const defs = now.filter((b) => b.cardKindDef);
  ok('W1: after this copy saves the Board (she opens a Card and adds to its words) the definition is there byte for byte, once, and the Card keeps its kind and values',
    !!a0 && !!a1 && String(a1.text).includes('of the Guild') && !!meta && meta.canvasW === META.canvasW && defs.length === 1 && J(defs[0]) === J(DEF) && a1.cardKind === VALUES.cardKind && J(a1.fields) === J(VALUES.fields),
    J({ text: a1?.text, meta, defs: defs.length, card: a1 }));

  await open(app, 'cf-fields');
  const again = await app.evalJs(DRAWN);
  ok('R1: after a reload it draws its two Cards and nothing of the definition', J(again.ids) === J(['a', 'b']) && !again.words.includes('Guild captain'), J(again.ids));
  const line = await drawnIn(app, 'cf-line');
  for (const v of VIEWS) ok(`VL [${v}]: the LINE shape draws what the plain Board draws`, same(plain[v], line[v]) && !line[v].ids.includes(LINE.id), J({ differ: differ(plain[v].words, line[v].words), plain: [plain[v].ids, plain[v].nodes], line: [line[v].ids, line[v].nodes] }));
  await open(app, 'cf-line'); await show(app, 'open'); await editCard(app);
  const kept = await app.evalJs(stored('cf-line'));
  const keptA = kept.find((x) => x.id === 'a');
  ok('SL: and survives her save byte for byte, the Card keeping its values', String(keptA?.text).includes('of the Guild') && J(kept.filter((x) => x.cardKindDef)) === J([LINE]) && J(keptA?.fields) === J(VALUES.fields), J({ defs: kept.filter((x) => x.cardKindDef), text: keptA?.text }));

  for (const [mark, id, def, shape] of [['AM', 'cf-arrive-meta', DEF, 'the plan\'s shape'], ['AL', 'cf-arrive-line', LINE, 'the LINE shape']]) {
    await open(app, id); await show(app, 'open');
    await app.evalJs(`(() => { window.wrizoPatchEntry(${J(id)}, { boxes: [...${stored(id)}, ${J(def)}, ${J(card('c', 'Arrived Card', 0.55))}] }); return null; })()`);
    await sleep(1500);
    const drawn = await app.evalJs(DRAWN);
    await editCard(app);
    const after = await app.evalJs(stored(id));
    const text = after.find((x) => x.id === 'a')?.text;
    ok(`${mark}0 (control): a Card arriving on the open Board is drawn and survives her save`, drawn.ids.includes('c') && after.some((x) => x.id === 'c') && String(text).includes('of the Guild'), J({ drawn: drawn.ids, stored: after.map((x) => x.id), text }));
    ok(`${mark}1: the definition arriving with it (${shape}) is still there after her save, and draws no Card`, J(after.filter((x) => x.cardKindDef)) === J([def]) && !drawn.ids.includes(def.id), J({ drawn: drawn.ids, stored: after.map((x) => x.id) }));
  }
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nCARD-FIELDS-OLDER-COPY VERIFY: PASS (${checks.length} checks)` : `\nCARD-FIELDS-OLDER-COPY VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
