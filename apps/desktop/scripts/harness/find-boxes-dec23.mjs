// TRUST: FIND REACHES A CARD'S BOXES (Fable, Dec 23, 8:15 am: a source by its author, every other kind by its boxes too; a press opens the Card; Replace leaves the boxes alone).
// Run (from apps/desktop): node scripts/harness/find-boxes-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import { OPEN_PANEL } from './find-panel-door.mjs';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 5;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const def = (id, kind, name, fields) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: kind, name, fields }, updatedAt: '2026-04-01T00:00:00.000Z' });
const card = (id, text, cardKind, fields, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 110, z: 1, text, cardKind, fields });
const BOXES = [def('k-s', 'source', 'Source', [{ id: 'src-authors', name: 'Authors (Last, First)', type: 'text' }, { id: 'src-publisher', name: 'Publisher', type: 'text' }]),
  def('k-p', 'person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'gone', name: 'Removed', type: 'text', hidden: true }]),
  card('c-src', 'Two Clocks', 'source', { 'src-authors': 'Marsh, Ada', 'src-publisher': 'Quay Press' }, 40), card('c-per', 'Aldo', 'person', { alsocalled: 'The Ferryman', gone: 'Harbormaster' }, 180)];
const HITS = "(() => [...document.querySelectorAll('[data-search-menu] [data-search-hit]')].map((h) => [h.getAttribute('data-hit-entry'), (h.textContent || '').trim()]))()";
const typeQ = (v) => `(() => { const i = document.querySelector('[data-search-menu] [data-search-q]'); if (!i) return false; i.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${J(v)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1366, 900);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateProject('Harbour'); window.wrizoSetProjectDrawer(p.id, d.id); const page = (id, text, extra) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, ...extra });
      page('fb-1', 'The harbour keeps two calendars.', { orderIndex: 0 }); page('fb-b', 'References', { pageType: 'board', boxes: ${J(BOXES)} }); window.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); null");
    // PARKED (TRUST, Dec 25; piece J: the top row opens Find or Do), the old line verbatim:
    //> const open = async () => { await js("history.replaceState(null, '', '/#/page/fb-1'); null"); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-top-search]')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1100); await js("document.querySelector('[data-top-search]')?.click(); null"); await sleep(700); await js("document.querySelector('[data-search-menu] [data-search-reach=\"project\"]')?.click(); null"); await sleep(400); };
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const open = async () => { await js("history.replaceState(null, '', '/#/page/fb-1'); null"); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-top-search]')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1100); await js(OPEN_PANEL); await sleep(700); await js("document.querySelector('[data-search-menu] [data-search-reach=\"project\"]')?.click(); null"); await sleep(400); };
    const open = async () => { await js("history.replaceState(null, '', '/#/page/fb-1'); null"); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-rail-more')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1100); await js(OPEN_PANEL); await sleep(700); await js("document.querySelector('[data-search-menu] [data-search-reach=\"project\"]')?.click(); null"); await sleep(400); };
    const find = async (w) => { await js(typeQ(w)); await sleep(700); return js(HITS); };
    await open();
    const marsh = await find('Marsh'), quay = await find('Quay Press'), ferry = await find('Ferryman');
    ok('F1 a source is found by its author and publisher, and a person by Also Called', marsh.length === 1 && marsh[0][0] === 'fb-b' && quay.length === 1 && ferry.length === 1, { marsh, quay, ferry });
    const gone = await find('Harbormaster');
    ok('F2 a box she removed is not searched', gone.length === 0, gone);
    await find('Marsh');
    await js("document.querySelector('[data-search-menu] [data-search-hit]')?.click(); null");
    await app.waitFor("location.hash.startsWith('#/page/fb-b')", { label: 'the Board', timeout: 8000 }).catch(() => {}); await sleep(1800);
    const face = await js("(() => { const d = document.querySelector('.board-popup'); return d ? [(d.textContent || '').includes('Quay Press') || [...d.querySelectorAll('input')].some((i) => i.value === 'Quay Press'), (d.textContent || '').includes('Two Clocks')] : null; })()");
    ok('F3 a press on a Card found by its box opens that Card', !!face && face[0] && face[1], face);
    const before = await js("(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'fb-b') || {}).boxes");
    await open(); await find('Marsh');
    const offered = await js("(() => { document.querySelector('[data-search-menu] [data-replace-toggle]')?.click(); return true; })()"); await sleep(500);
    await js("(() => { const i = document.querySelector('[data-search-menu] [data-replace-with]'); if (i) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'Xx'); i.dispatchEvent(new Event('input', { bubbles: true })); } document.querySelector('[data-search-menu] [data-replace-all]')?.click(); return null; })()"); await sleep(900);
    const after = await js("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'fb-b') || {}).boxes; })()");
    ok('F4 Replace leaves the boxes alone', !!before && J(before) === J(after), after);
    await open();
    const words = await find('Two Clocks');
    ok('F5 a Card is still found by its words', words.length === 1 && words[0][0] === 'fb-b', words);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nFIND-BOXES-DEC23 VERIFY: PASS (${checks.length} checks)` : `\nFIND-BOXES-DEC23 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
