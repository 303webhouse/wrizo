// THE NOTES, THE SHELF AND THE TRASH SAY THEIR OWN NAMES ALONE (Fable, Dec 26, 5:00 and 6:54 pm: "The Tide Table / Shelf" read as if the Shelf were in it). A Board of hers in a Project still names the Project.
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/system-boards-alone-dec26.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 500)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    const page = await ev(`(() => { const d = window.wrizoCreateDrawer('The Tide Table').id; const set = window.wrizoCreateBinder('Ebb', 'book', d).id; const p = window.wrizoParts.newPart(set); window.wrizoPatchEntry(p, { text: 'low water again' }); window.wrizoCreateJournalPage({ id: 'sb-board', text: 'Harbour Map', origin: 'loose', source: 'page' }); window.wrizoPatchEntry('sb-board', { pageType: 'board', boxes: [], projectId: set }); window.wrizoFlushNow(); return p; })()`);
    const at = async (route) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${route}')`);
      await app.reload();
      await app.waitFor("!!document.querySelector('[data-reorg-top]') && !document.querySelector('.wz-splash')", { label: route, timeout: 30000 }).catch(() => {});
      await sleep(900);
      return ev("(() => ({ kind: document.querySelector('[data-reorg-top]')?.getAttribute('data-reorg-top') ?? null, project: document.querySelector('[data-reorg-top] [data-top-name=\"project\"]')?.textContent ?? null, board: document.querySelector('[data-reorg-top] :is([data-top-name=\"board\"], [data-top-name=\"view\"])')?.textContent ?? null, seps: document.querySelectorAll('[data-reorg-top] .reorg-top-sep').length }))()");
    };
    await at(`/page/${page}`);   // she has been in the Project: the system Boards must not take its name
    for (const [route, word] of [['/journal', 'Notes'], ['/shelf-board', 'Shelf'], ['/trash', 'Trash']]) {
      const got = await at(route);
      ok(`the ${word} Board says ${word}, alone`, got.kind === (word === 'Notes' ? 'notes' : 'board') && got.project === null && got.board === word && got.seps === 0, got);
    }
    const hers = await at('/page/sb-board');
    ok('a Board of hers still names its Project', hers.kind === 'board' && hers.project === 'The Tide Table' && /Harbour Map/.test(hers.board || ''), hers);
  }, { room: 'day' });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }

const EXPECTED = 4;
const bad = checks.filter((c) => !c).length;
console.log(!bad && checks.length === EXPECTED ? `\nSYSTEM-BOARDS-ALONE VERIFY: PASS (${checks.length} checks)` : `\nSYSTEM-BOARDS-ALONE VERIFY: FAIL - ${bad}/${checks.length} failed (of ${EXPECTED})`);
process.exit(!bad && checks.length === EXPECTED ? 0 : 1);
