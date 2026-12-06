// THE TOP ROW'S CRUMBS WHEN THE ROW IS TIGHT (POLISH, Dec 5; Fable, 7:11 pm: "when the top row is tight, the Section's crumb goes first, whole, then the Project's; no crumb is ever
// cut to fewer than four letters"). Observed at 1100 px with long names: the Shelf crumb read "S...", and Machina showed one letter of the Section's title.
// Read live on the redesign, in all three looks, with real layout at 1366, 1240 and 1100 px.
//
//   K1  roomy (1366, short names): every crumb stands and none is cut
//   K2  tight (long names; 1366, 1240, 1100): no crumb that stands shows fewer than four letters
//   K3  tight: the Section's title and the Project's name are each whole or gone, never cut; the Section's count always stands whole
//   K4  tight: the Project's name is gone only when the Section's title is gone
//   K5  the Shelf at 1100: no crumb that stands shows fewer than four letters
//   M1  (mutant, asserted landed) every crumb forced back on: K3 reads red
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/crumb-fit-dec5.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { withHarness } from '../runtime-verify.mjs';

const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'crumb-fit');
fs.mkdirSync(FRAMES, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const WIDTHS = [[1366, 768], [1240, 760], [1100, 720]];

// every crumb the nav shows: whether it stands, what it reads, and how many of its first letters can be seen
const READ = `(() => { const nav = document.querySelector('.reorg-top-names'); if (!nav) return null;
  const sel = { project: "[data-top-name='project']", doc: "[data-top-name='doc']", board: "[data-top-name='board']", part: "[data-top-name='part']", place: '[data-top-place]', count: '[data-top-part-count]' };
  const out = {};
  for (const [k, s] of Object.entries(sel)) { const e = nav.querySelector(s); if (!e) { out[k] = null; continue; }
    const cs = getComputedStyle(e), r = e.getBoundingClientRect(); const stands = cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0.5;
    const inner = e.querySelector('.reorg-top-name-btn') || e; const text = (e.textContent || '').trim();
    const node = (function f(n) { for (const c of n.childNodes) { if (c.nodeType === 3 && c.textContent.trim()) return c; if (c.nodeType === 1) { const g = f(c); if (g) return g; } } return null; })(inner);
    let four = true, whole = true;
    if (stands && node) { const rg = document.createRange(); rg.setStart(node, 0); rg.setEnd(node, Math.min(4, node.textContent.length)); const w4 = rg.getBoundingClientRect().width;
      const cap = parseFloat(cs.maxWidth); const atCap = Number.isFinite(cap) && r.width >= cap - 1;
      four = node.textContent.trim().length < 4 || inner.clientWidth >= w4 - 0.5; whole = atCap || inner.scrollWidth <= inner.clientWidth + 1; }
    out[k] = { stands, text: text.slice(0, 40), w: Math.round(r.width), four, whole }; }
  return { navW: Math.round(nav.getBoundingClientRect().width), fit: nav.getAttribute('data-fit'), ...out }; })()`;

async function open(app, theme, route) {
  await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/${route}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top-names')", { label: 'the crumbs', timeout: 20000 }).catch(() => {});
  await sleep(1100);
}
const shown = (m) => Object.entries(m || {}).filter(([k, v]) => v && typeof v === 'object' && v.stands);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  // seeded through the app's seams, off any surface with a flush handler
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Fiction');
    const s = W.wrizoCreateProject('Novel'); W.wrizoSetProjectDrawer(s.id, d.id);
    W.wrizoCreateJournalPage({ id: 'cf-s', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: s.id, orderIndex: 0 });
    W.wrizoPatchEntry('cf-s', { pageSettings: { name: 'Chapter one' } });
    const D = W.wrizoCreateDrawer('The Extraordinarily Long Archive of the Salt Marsh Families');
    const l = W.wrizoCreateProject('The Chronicle of Herons and of the Ferrymen Who Counted Them'); W.wrizoSetProjectDrawer(l.id, D.id);
    W.wrizoCreateJournalPage({ id: 'cf-l', text: 'In which the ferryman counts every heron twice.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'project', projectId: l.id, orderIndex: 0 });
    W.wrizoPatchEntry('cf-l', { pageSettings: { name: 'In which the ferryman counts every one of the herons twice before breakfast' } });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    const tag = `[${name}]`;
    await app.emulateDpr(1, 1366, 768);
    await open(app, theme, 'page/cf-s');
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    const roomy = await app.evalJs(READ);
    ok(`K1 ${tag}: roomy, short names: the Project, the Doc, the Section's count and its title all stand, none cut (worn: ${worn})`,
      worn === theme && !!roomy && ['project', 'doc', 'part', 'count'].every((k) => roomy[k] && roomy[k].stands && roomy[k].whole && roomy[k].four), roomy);

    await open(app, theme, 'page/cf-l');
    const sweep = {};
    for (const [w, h] of WIDTHS) {
      await app.emulateDpr(1, w, h); await sleep(900);
      sweep[w] = await app.evalJs(READ);
      if (w === 1100) fs.writeFileSync(path.join(FRAMES, `${theme}-1100-long.png`), Buffer.from(await app.screenshot(), 'base64'));
    }
    ok(`K2 ${tag}: long names at 1366, 1240 and 1100: no crumb that stands shows fewer than four letters`,
      WIDTHS.every(([w]) => !!sweep[w] && shown(sweep[w]).every(([, v]) => v.four)), sweep);
    ok(`K3 ${tag}: long names: the Section's title and the Project's name are each whole or gone, and the count always stands whole`,
      WIDTHS.every(([w]) => !!sweep[w] && ['part', 'project'].every((k) => !sweep[w][k] || !sweep[w][k].stands || sweep[w][k].whole) && !!sweep[w].count && sweep[w].count.stands && sweep[w].count.whole), sweep);
    ok(`K4 ${tag}: long names: the Project's name is gone only when the Section's title is gone`,
      WIDTHS.every(([w]) => !!sweep[w] && (!sweep[w].project || sweep[w].project.stands || !sweep[w].part || !sweep[w].part.stands)), sweep);

    await app.emulateDpr(1, 1100, 720);
    await open(app, theme, 'shelf-board');
    const shelf = await app.evalJs(READ);
    fs.writeFileSync(path.join(FRAMES, `${theme}-1100-shelf.png`), Buffer.from(await app.screenshot(), 'base64'));
    ok(`K5 ${tag}: the Shelf at 1100: no crumb that stands shows fewer than four letters`, !!shelf && shown(shelf).length > 0 && shown(shelf).every(([, v]) => v.four), shelf);

    if (theme === 'plateau') {
      await open(app, theme, 'page/cf-l');
      // the mutant: the fit frozen at "everything stands", as the row was before it (the attribute is set to 0 and can no longer be written), then the window narrowed
      await app.evalJs("(() => { const n = document.querySelector('.reorg-top-names'); n.setAttribute('data-fit', '0'); n.setAttribute = () => {}; return true; })()");
      await app.emulateDpr(1, 1100, 720); await sleep(1200);
      const forced = await app.evalJs(READ);
      const cutNow = !!forced && !(['part', 'project', 'count'].every((k) => !forced[k] || !forced[k].stands || forced[k].whole));
      ok('M1 (mutant, LANDED if the fit stays 0 at 1100) the fit frozen at "everything stands": K3\'s read goes RED',
        !!forced && forced.fit === '0' && cutNow, forced);
    }
  }
}, { label: 'crumb-fit' });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`);
if (process.env.HARNESS_PARKED === '1') console.log('\nCRUMB-FIT-DEC5 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
const EXPECTED = 16;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nCRUMB-FIT-DEC5 VERIFY: PASS (${checks.length} checks)` : `\nCRUMB-FIT-DEC5 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
