// A BUTTON IS IN TITLE CASE IN EVERY THEME (Fable, Dec 5, 5:36 am): the Project pop-out's "+ New Page" and "+ New Board", and the Projects pop-out's "+ New Project". Read live in the redesign, real pointer,
// 1366 x 768, in each theme (Arbor in its day room).
//   N1  the where-she-is box's list reads "+ New Page" and "+ New Board"
//   N2  the Projects pop-out reads "+ New Project"
//   N3  (Fable, Dec 5, 1:27 pm) Machina's Page Setup heads its kinds "Page Kind", not "Pages Kind"
//   N4  (Fable, Dec 5, 1:27 pm) the Sources sort reads "By Project"
//   N5  (Fable, Dec 5, 1:27 pm) Search's reach reads "This Project"
// Run (from apps/desktop): node scripts/harness/title-case-new-dec5.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import { findAndReplace } from './find-box/doors.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

for (const theme of ['machina', 'plateau', 'flux']) {
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (sel) => {
      const p = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(900);
      return true;
    };
    // what is drawn: the button's own text, its spaces made one
    const said = (sel) => ev(`[...document.querySelectorAll(${J(sel)})].filter((b) => b.getClientRects().length).map((b) => b.textContent.replace(/\\s+/g, ' ').trim())`);

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const d = window.wrizoCreateDrawer('Fiction'); const p = window.wrizoCreateProject('Novel'); window.wrizoSetProjectDrawer(p.id, d.id);
      window.wrizoCreateJournalPage({ id: 'tc-1', text: 'Alpha.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
      window.wrizoCreateJournalPage({ id: 'tc-2', text: 'Beta.', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1 });
      window.wrizoAddPageLink('tc-1', { bEntryId: 'tc-2' });
      window.wrizoFlushNow(); return null; })()`);
    await ev("localStorage.setItem('wrizo-mode-page-tc-1', 'drafting'); localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); null");
    await ev("location.hash = '#/page/tc-1'");
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
    await sleep(1500);
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");

    const list = await press('[data-reorg-rail] [data-reorg-where]');
    const news = await said('.wz-reorg-list [data-new]');
    ok(`N1 [${theme}] the Project's list reads "+ New Page" and "+ New Board"`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day') && list && J(news) === J(['+ New Page', '+ New Board']), { worn, list, news });

    const projects = await press('[data-reorg-rail] [data-category="reorg-projects"]');
    const one = await said('[data-new="project"]');
    //> ok(`N2 [${theme}] the Projects pop-out reads "+ New Project"`, projects && J(one) === J(['+ New Project']), { projects, one });
    // SUPERSEDED (FIX, Dec 25: the menu review's piece E - the list's one door reads "+ New"; on the Projects tab it makes a Project)
    ok(`N2 [successor] [${theme}] the Projects tab's door reads "+ New"`, projects && J(one) === J(['+ New']), { projects, one });

    // a fresh page for each of the three menus, so none stands over the next one's door
    const again = async () => {
      await ev("location.hash = '#/'"); await sleep(300); await ev("location.hash = '#/page/tc-1'");
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page again', timeout: 20000 }).catch(() => {});
      if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
      await sleep(1200);
    };
    if (theme === 'machina') {
      await again();
      if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
      // PARKED (EXPORT, Dec 25: the Text tab is the Text menu; "Page Kind's Normal and Research go (Type in Page Settings is the one place)" (menu-review brief, piece B)). As the lines stood, verbatim:
      //   const kind = await said('#wz-page-kind-label');
      //   ok(`N3 [${theme}] the kinds are headed "Page Kind"`, J(kind) === J(['Page Kind']), { kind });
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). Page Settings stands under Settings: it is opened first, as she would. As it stood, verbatim:
      //> await press('.wz-sliver [data-text-fold="pagesetup"][aria-expanded="false"]');
      await press('.wz-sliver [data-text-fold="settings"][aria-expanded="false"]');
      await press('.wz-sliver [data-text-fold="pagesetup"][aria-expanded="false"]');
      const type = await said('label[for="wz-page-type"]');
      const old = await ev("[...document.querySelectorAll('.wz-sliver-panel *')].filter((e) => !e.children.length && /^pages? kind$/i.test((e.textContent || '').trim())).length");
      ok(`N3 [successor] [${theme}] Page Settings holds the one "Type" row; no "Page Kind" or "Pages Kind" heads anything`, J(type) === J(['Type']) && old === 0, { type, old });
    }
    await again();
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip');
    await press('#wz-tutor-tab-links');
    const sort = await said('[data-assets-sort] [data-sort="project"]');
    ok(`N4 [${theme}] the Sources sort reads "By Project"`, J(sort) === J(['By Project']), { sort });
    await again();
    // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"; the Search panel opens now only from the box's "Find and Replace"). As the lines stood, verbatim:
    //   const door = await press('[data-top-search]');
    const door = await findAndReplace(app, { replace: false, press });
    const reach = await said('[data-search-menu] .reorg-search-scopes button');
    ok(`N5 [${theme}] Search's reach reads "This Project"`, door && reach.includes('This Project'), { door, reach });
  }); } catch (e) { ok(`HARNESS [${theme}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`\nTITLE-CASE-NEW-DEC5 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
