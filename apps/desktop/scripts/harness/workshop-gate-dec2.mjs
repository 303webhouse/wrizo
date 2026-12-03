// THE WORKSHOP GATE (POLISH; PANEL D12, Nick's yes Dec 1, 2:10 pm and 10:19 pm: "Workshop's 'soon' side is hidden unless this device has opened ?workshop=1 once (remembered on the device; nothing saved on the
// account). Nick and the lanes still see it"; "hide the Workshop tab with its side"). Read live in each theme on the redesign as it ships (?reorg=1) at 1366 x 768, on a Page and on a screenplay.
//
//   G1  a device that never asked: no Workshop tab (the other four stand, in order), no Workshop side, nothing kept
//   G2  opened with ?workshop=1: the tab is there, and pressing it opens the side with its one line
//   G3  remembered on the device: a later load without the query still has the tab; the account's preferences hold nothing of it
//   G4  ?workshop=0 (test only): gone again, and the memory with it
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/workshop-gate-dec2.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const FOUR = ['freewrite', 'draft', 'revise', 'publish'];
const FIVE = ['freewrite', 'draft', 'revise', 'workshop', 'publish'];

const READ = `(() => ({ tabs: [...document.querySelectorAll('.reorg-top .desk-mode-tab[data-mode-key]')].map((b) => b.getAttribute('data-mode-key')),
  side: !!document.querySelector('[data-workshop-side]'), soon: (document.querySelector('[data-workshop-soon]')?.textContent || '').trim(),
  kept: localStorage.getItem('wrizo-workshop'),
  account: (() => { for (let i = 0; i < localStorage.length; i += 1) { const raw = localStorage.getItem(localStorage.key(i)) || ''; if (/"workshop[A-Za-z]*":\\{/.test(raw)) return localStorage.key(i); } return null; })() }))()`;

async function open(app, theme, query, id) {
  await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1${query}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-tab[data-mode-key]')", { label: 'the top row', timeout: 20000 }).catch(() => {});
  await sleep(1100);
}
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const p = W.wrizoCreateProject('Budget');
    W.wrizoCreateJournalPage({ id: 'wg-a', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    const s = W.wrizoCreateProject('A film');
    W.wrizoCreateJournalPage({ id: 'wg-s', text: 'INT. MILL - DAY', pageType: 'script', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: s.id, orderIndex: 0 });
    W.wrizoPatchEntry('wg-s', { script: { v: 1, scenes: [{ heading: { id: 'h1', t: 'scene', text: 'INT. MILL - DAY' }, body: [] }] } });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    for (const [id, kind] of [['wg-a', 'Page'], ['wg-s', 'screenplay']]) {
      const tag = `[${name} ${kind}]`;
      await open(app, theme, '&workshop=0', id);
      await open(app, theme, '', id);
      const never = await app.evalJs(READ);
      ok(`G1 ${tag}: a device that never asked has no Workshop tab and no side, and keeps nothing`,
        JSON.stringify(never.tabs) === JSON.stringify(FOUR) && !never.side && never.kept === null, never);

      await open(app, theme, '&workshop=1', id);
      const asked = await app.evalJs(READ);
      await press(app, '.reorg-top [data-mode-key="workshop"]'); await sleep(900);
      const side = await app.evalJs(READ);
      ok(`G2 ${tag}: opened with ?workshop=1, the tab stands after Revise and opens its side with the one line`,
        JSON.stringify(asked.tabs) === JSON.stringify(FIVE) && side.side && side.soon === 'Readers open here soon', { asked, side });

      await open(app, theme, '', id);
      const later = await app.evalJs(READ);
      ok(`G3 ${tag}: remembered on this device without the query, and the account's preferences hold nothing of it`,
        JSON.stringify(later.tabs) === JSON.stringify(FIVE) && later.kept === '1' && later.account === null, later);

      await open(app, theme, '&workshop=0', id);
      const off = await app.evalJs(READ);
      ok(`G4 ${tag}: ?workshop=0 takes it away, and the memory with it`, JSON.stringify(off.tabs) === JSON.stringify(FOUR) && !off.side && off.kept === null, off);
    }
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nWORKSHOP-GATE-DEC2 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWORKSHOP-GATE-DEC2 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
