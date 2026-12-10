// CARD FIELDS, PROOF 1, THE SCREENS (PRESETS-B; Fable, Dec 9, 7:53 pm: "the readers not yet run draw and lose nothing: the Connections drawer, the Trash, the Web, and export", on today's live code, no product line).
// Shape A: a definition is a `connection` entry with no ends, carrying `cardKindDef`. THERE IS NO WEB SCREEN IN THE LIVE CODE (a later build step); the one live screen that draws a Board's links as a web is
// Flux's Schema, run here in its place. Export and the Trash's store steps are card-fields-export-unit.mjs.
//
// Two Boards alike but for the definition and one Card's kind and values: `plain` and `def`. Each has two Cards, a line between them, a link to a Page and its own settings entry.
//   N0  premise: the Connections drawer lists the Card's link and its line
//   N1  the drawer reads the same on both Boards, with the Board and then a Card as its subject
//   N2  and nothing stored changes
//   T1  a Card with values is deleted: the Trash lists that Card and nothing of the definition
//   T2  Restore brings the Card back with its kind and values, the definition untouched
//   F1  Flux's Schema counts the same nodes and connections on both Boards, and draws the same
//   M1, M2  THE RED: the same entry given two ends (a line to a third Card) IS listed by the drawer and counted by the Schema, so N1 and F1 can fail
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/card-fields-readers.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1200, updatedAt: AT };
const LINE = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'k1', name: 'Person', fields: [{ id: 'f1', name: 'Role', type: 'text' }] } };
const VALUES = { cardKind: 'k1', fields: { f1: 'Guild captain' } };
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.08, y, w: 0.28, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const TIE = { id: 'ab', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 2, connA: 'a', connB: 'b', updatedAt: AT };
const PLAIN = [card('a', 'Ser Odren', 0.08), card('b', 'Ilse Varro', 0.4), TIE, META];
const DEF = [card('a', 'Ser Odren', 0.08, VALUES), card('b', 'Ilse Varro', 0.4), TIE, META, LINE];
const MUTANT = [...PLAIN, card('c', 'The third Card', 0.7), { ...LINE, connA: 'a', connB: 'c' }];

function stored(id) { return `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}) || {}).boxes || []; })()`; }
const READ = "(() => ({ nodes: document.querySelectorAll('body *').length, words: (document.body.innerText + ' ' + [...document.querySelectorAll('input, textarea')].map((e) => e.value).join(' ')).replace(/\\s+/g, ' ').trim() }))()";
const differ = (a, b) => { if (a === b) return null; let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return [a.slice(Math.max(0, i - 40), i + 80), b.slice(Math.max(0, i - 40), i + 80)]; };

const rect = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
const press = async (app, p) => {
  await app.mouseMove(p.x, p.y);
  await app.mouseDown(p.x, p.y);
  await app.mouseUp(p.x, p.y);
  await sleep(500);
};

async function open(app, id, flux = false) {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`localStorage.setItem('wrizo-theme', ${J(flux ? 'flux' : 'machina')}); null`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=${flux ? 1 : 0}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.board-canvas [data-box-id=\"b\"]')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await sleep(1500);
}

async function drawer(app, id) {
  await open(app, id);
  const grip = await rect(app, '.wz-tutor-grip'); if (grip) { await press(app, grip); await sleep(500); }
  const tab = await rect(app, '#wz-tutor-tab-links'); if (tab) { await press(app, tab); await sleep(700); }
  const board = await app.evalJs(READ);
  const a = await rect(app, '.board-canvas [data-box-id="a"]'); if (a) { await press(app, a); await sleep(900); }
  const onCard = await app.evalJs(READ);
  const rows = await app.evalJs("({ tab: !!document.querySelector('#wz-tutor-tab-links[aria-selected=\"true\"]'), rows: [...document.querySelectorAll('.wz-graft-row, [data-connection-id], [data-connect-row]')].map((e) => e.textContent.replace(/\\s+/g, ' ').trim()) })");
  return { board, onCard, rows };
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => {
    const W = window;
    W.wrizoCreateJournalPage({ id: 'rd-source', text: 'The harbour ledger', createdAt: ${J(AT)}, source: 'page', origin: 'loose' });
    for (const [id, boxes] of [['rd-plain', ${J(PLAIN)}], ['rd-def', ${J(DEF)}], ['rd-mutant', ${J(MUTANT)}]]) {
      W.wrizoCreateJournalPage({ id, text: 'People of Corrow', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes });
      W.wrizoAddPageLink(id, { aBoxId: 'a', bEntryId: 'rd-source' });
    }
    W.wrizoFlushNow(); return null;
  })()`);

  const p = await drawer(app, 'rd-plain');
  const d = await drawer(app, 'rd-def');
  ok('N0 (premise): the Connections drawer is open and lists what the Card is connected to', p.rows.tab && p.rows.rows.some((r) => /Ilse Varro|harbour ledger/.test(r)), J(p.rows));
  ok('N1: the drawer reads the same on the Board with a definition, with the Board and then the Card as its subject', p.board.words === d.board.words && p.onCard.words === d.onCard.words && p.board.nodes === d.board.nodes && p.onCard.nodes === d.onCard.nodes && J(p.rows) === J(d.rows),
    J({ board: differ(p.board.words, d.board.words), card: differ(p.onCard.words, d.onCard.words), nodes: [p.board.nodes, d.board.nodes, p.onCard.nodes, d.onCard.nodes], rows: [p.rows.rows, d.rows.rows] }));
  const after = await app.evalJs(stored('rd-def'));
  ok('N2: and what is stored is unchanged: the definition byte for byte, the Card with its values', J(after.filter((x) => x.cardKindDef)) === J([LINE]) && J(after.find((x) => x.id === 'a')?.fields) === J(VALUES.fields), J(after.map((x) => x.id)));

  const x = await drawer(app, 'rd-mutant');
  ok('M1 (the red): given two ends, the same entry IS listed by the drawer, so N1 can fail', x.rows.rows.some((r) => /The third Card/.test(r)), J(x.rows.rows));

  // the Trash
  await open(app, 'rd-def');
  await app.evalJs('window.wrizoAskBeforeDelete.set(false); null');
  const a = await rect(app, '.board-canvas [data-box-id="a"]'); if (a) await press(app, a);
  await app.key('Delete'); await sleep(900);
  const gone = await app.evalJs(stored('rd-def'));
  await app.evalJs("location.hash = '#/trash'; null");
  await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]')", { label: 'the Trash', timeout: 12000 }).catch(() => {});
  await sleep(900);
  const trash = await app.evalJs("(() => (window.wrizoBoard() || []).filter((x) => x.kind !== 'board-meta').map((x) => ({ kind: x.kind, from: x.trashedFrom ? x.trashedFrom.boxId || x.trashedFrom.entryId || null : null, def: !!x.cardKindDef, id: x.id })))()");
  const words = (await app.evalJs(READ)).words;
  ok('T1: the Trash lists the deleted Card and nothing of the definition', !!gone.find((x) => x.id === 'a')?.deletedAt && trash.length === 1 && !trash[0].def && words.includes('Ser Odren') && !words.includes('Person') && !words.includes('Guild captain'), J({ trash, words: words.slice(0, 200) }));
  const row = trash[0] ? await rect(app, `[data-box-id="${trash[0].id}"]`) : null;
  if (row) {
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: row.x, y: row.y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: row.x, y: row.y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(400);
    await app.evalJs("[...document.querySelectorAll('.wz-ctx-item')].find((x) => x.textContent.trim() === 'Restore')?.click(); null");
    await sleep(900);
  }
  const back = await app.evalJs(stored('rd-def'));
  const card2 = back.find((x) => x.id === 'a');
  ok('T2: Restore brings the Card back with its kind and values, the definition untouched', !!card2 && !card2.deletedAt && card2.cardKind === VALUES.cardKind && J(card2.fields) === J(VALUES.fields) && J(back.filter((x) => x.cardKindDef)) === J([LINE]), J({ card: card2, defs: back.filter((x) => x.cardKindDef).length }));

  // Flux's Schema: the live screen that draws a Board's links
  const schema = async (id) => {
    await open(app, id, true);
    await app.waitFor("!!document.querySelector('[data-flux3-layer]')", { label: 'the Schema', timeout: 12000 }).catch(() => {});
    await sleep(1500);
    return { layer: await app.evalJs("!!document.querySelector('[data-flux3-layer]')"), ...(await app.evalJs(READ)) };
  };
  // the Card was deleted and restored on `def` only, so the Schema is compared on a fresh pair
  await app.evalJs(`(() => { const W = window; for (const [id, boxes] of [['rd-plain2', ${J(PLAIN)}], ['rd-def2', ${J(DEF)}], ['rd-mutant2', ${J(MUTANT)}]]) W.wrizoCreateJournalPage({ id, text: 'People of Corrow', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes }); W.wrizoFlushNow(); return null; })()`);
  const f1 = await schema('rd-plain2');
  const f2 = await schema('rd-def2');
  ok('F1: Flux\'s Schema is up, and counts and draws the same with a definition as without', f1.layer && f2.layer && /connections\s*1\b/i.test(f1.words) && f1.words === f2.words && f1.nodes === f2.nodes, J({ layer: [f1.layer, f2.layer], readout: f1.words.match(/.{0,30}connections.{0,30}/i)?.[0] ?? f1.words.slice(0, 200), differ: differ(f1.words, f2.words), nodes: [f1.nodes, f2.nodes] }));
  const f3 = await schema('rd-mutant2');
  ok('M2 (the red): given two ends, the same entry IS counted, so F1 can fail', f3.layer && /connections\s*2\b/i.test(f3.words), J(f3.words.match(/.{0,30}connections.{0,30}/i)?.[0] ?? null));
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nCARD-FIELDS-READERS VERIFY: PASS (${checks.length} checks)` : `\nCARD-FIELDS-READERS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
