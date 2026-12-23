// FIX-BOARD-NOTES-DEC22 - a BOARD's Back menu reads "Notes, Feedback", as a Page's does (Fable, Dec 22: "Since Dec 9 that tab is Notes. On a Board it reads Notes, then Feedback, as on a Page"; it read
// "Feedback · Sources" in every theme: a Board keeps the two-tab row, which still used the theme's old links word).
//
//   B1  Board, each theme (Machina, Flux, Arbor, Nomad): the first two tabs read Notes, Feedback, in that order; no tab reads Sources; the "?" on the row speaks of Notes
//   B2  the Notes tab is still the links pane: pressing each tab chooses it
//   P1  a Page's Back is as it was: Plan, Notes, Feedback
// Run: node scripts/harness/fix-board-notes-dec22.mjs   (from apps/desktop; Actions, or a box turn: it drives a browser)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_MACHINA2 = 'default';
process.env.WS_ARBOR2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_REORG = '1';
process.env.WS_PLACE = '1';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const READ = `(() => {
  const tabs = [...document.querySelectorAll('.wz-drawer-tab[id^="wz-tutor-tab-"]')].filter((t) => t.getBoundingClientRect().width > 0);
  const help = document.querySelector('.wz-tutor-panel .wz-drawer-tabnotes .wz-help');
  return { theme: document.documentElement.getAttribute('data-theme'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'),
    ids: tabs.map((t) => t.id.replace('wz-tutor-tab-', '')), words: tabs.map((t) => (t.textContent || '').trim()), chosen: tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.id.replace('wz-tutor-tab-', '') ?? null,
    help: help ? (help.getAttribute('aria-label') || help.getAttribute('data-tip') || '') : null };
})()`;

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(700);
    return true;
  };
  const open = async (theme, id) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', '${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await app.waitFor('!!window.wrizoCreateJournalPage', { label: 'the seams', timeout: 20000 });
    await app.evalJs(`(() => { const W = window;
      W.wrizoCreateJournalPage({ id: 'bn-b', text: 'Plot board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }] });
      W.wrizoCreateJournalPage({ id: 'bn-p', text: 'A page of words.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
      W.wrizoFlushNow(); return null; })()`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: `${theme} ${id}`, timeout: 20000 });
    await sleep(1500);
    if (await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) { await press('.wz-tutor-grip'); await sleep(800); await app.mouseMove(2, 2); await sleep(300); }
  };

  for (const theme of ['machina', 'flux', 'plateau', 'nomad']) {
    try {
      await open(theme, 'bn-b');
      const r = await app.evalJs(READ);
      ok(`B1 ${theme}: a Board's Back is open on its tab row (the scenario is what it says)`, r.theme === theme && r.open === 'true' && r.ids.length >= 2, r);
      ok(`B1 ${theme}: it reads Notes, then Feedback`, r.words[0] === 'Notes' && r.words[1] === 'Feedback', r);
      ok(`B1 ${theme}: no tab reads Sources`, r.words.length >= 2 && !r.words.includes('Sources'), r);
      ok(`B1 ${theme}: the "?" on the row speaks of Notes`, r.help === null || (/Notes/.test(r.help) && !/Sources/.test(r.help)), r);
      // B2 - each of the two is still its own tab
      await press('#wz-tutor-tab-links'); const a = await app.evalJs(READ);
      await press('#wz-tutor-tab-tutor'); const b = await app.evalJs(READ);
      ok(`B2 ${theme}: pressing Notes chooses the links pane, pressing Feedback the Tutor's`, a.chosen === 'links' && b.chosen === 'tutor', { a: a.chosen, b: b.chosen });
    } catch (e) { ok(`B1 ${theme}: the scenario ran`, false, String(e && e.message || e).slice(0, 300)); }
    try {
      await open(theme, 'bn-p');
      const r = await app.evalJs(READ);
      ok(`P1 ${theme}: a Page's Back still reads Plan, Notes, Feedback`, r.words.slice(0, 3).join(',') === 'Plan,Notes,Feedback', r);
    } catch (e) { ok(`P1 ${theme}: the scenario ran`, false, String(e && e.message || e).slice(0, 300)); }
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
const pass = checks.length > 0 && checks.every((c) => c.pass);
console.log(`BOARD-NOTES VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.filter((c) => c.pass).length}/${checks.length})`);
process.exit(pass ? 0 : 1);
