// SCRIPT, THE EXPORT WINDOW'S S0, what of it shows before the window does (Fable, Dec 21, 1:46 pm, item 6): ONE NAME, "Before You Export", for the Back menu's tab; and SOURCES GOING OUT is a line she
// can press, as the other lines are: it opens the Sources, where each is ticked.
//   NAME     (Machina, where it is its own tab) the tab reads "Before You Export"
//   SOURCES  (Machina, Arbor, Flux) with a Source ticked to go out, the line is a button; a press opens the Sources tab and changes nothing she wrote
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/export-win-s0-live.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PS = "{ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } }";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const click = async (sel, wait = 600) => { const did = await ev(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return did; };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window; const brief = W.wrizoCreateProject('Brief');
    W.wrizoCreateJournalPage({ id: 's0-note', text: 'Field notes\\nThe rain came late.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 's0-1', text: 'Opening words.', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: brief.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 's0-2', text: 'Closing words.', createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'project', projectId: brief.id, orderIndex: 1 });
    W.wrizoPatchEntry('s0-1', { pageSettings: ${PS} }); W.wrizoPatchEntry('s0-2', { pageSettings: ${PS} });
    W.wrizoFlushNow(); return true; })()`);
  const open = async (theme) => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-s0-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/s0-1'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: theme, timeout: 25000 });
    await sleep(1200);
    await ev("window.wrizoDocSettings.addAsset('s0-1', { entryId: 's0-note' }); window.wrizoDocSettings.set('s0-1', { export: { attach: ['s0-note|'] } }); window.wrizoFlushNow(); true");
    await sleep(400);
    await click('.reorg-top .desk-mode-tab[data-mode-key="publish"]', 900);
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 900);
    return ev("document.documentElement.getAttribute('data-theme')");
  };

  for (const theme of ['machina', 'plateau', 'flux']) {
    const worn = await open(theme);
    if (theme === 'machina') {
      const word = await ev("(document.querySelector('#wz-tutor-tab-export')?.textContent || '').trim()");
      ok('NAME machina: the Back menu\'s tab reads "Before You Export"', worn === theme && word === 'Before You Export', { worn, word });
      await click('#wz-tutor-tab-export', 600);
    } else {
      await click('#wz-tutor-tab-tutor', 600);
    }
    const before = await ev("JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => [e.id, e.text]))");
    const line = await ev("(() => { const b = document.querySelector('[data-bx-attached]'); return b ? { tag: b.tagName, text: (b.textContent || '').trim(), seen: b.getClientRects().length > 0 } : null; })()");
    await click('[data-bx-attached]', 900);
    const after = await ev("({ on: document.querySelector('#wz-tutor-tab-links')?.getAttribute('aria-selected') === 'true', list: !!document.querySelector('[data-attach-list]') })");
    const kept = await ev("(window.wrizoFlushNow(), JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => [e.id, e.text])))");
    ok(`SOURCES ${theme}: "Sources going out" is a line she can press, and it opens the Sources`, worn === theme && !!line && line.tag === 'BUTTON' && line.seen && /1/.test(line.text) && after.on && after.list && before === kept, { worn, line, after });
  }
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 4;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nEXPORT-WIN-S0-LIVE VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-S0-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
