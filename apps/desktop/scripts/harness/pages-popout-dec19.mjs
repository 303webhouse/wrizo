// TRUST (Fable, Dec 19, 12:56 pm; Nick approved, 12:54 pm): THE PAGES POP-OUT. For the Page she is on: Move, Copy To and Trash standing in the pop-out; for any other Page in Recent, on a right-click and on its "...":
// the same three, plus "Add to This Project" when she is in a Project. One menu per row. Each of the four opens a confirm that names the Page and where it goes (Trash keeps its gate). A Page is never lost by a
// failed move. CHECK FIRST, RED ON MAIN (none of this exists there). Four themes, 2560 x 1250. Seeded through the seams (the seeding law); nothing is written raw.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable's brief and his 1:43 am note: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"). In Arbor, Machina and Flux
// the pop-out is the list: "This Page"'s buttons and Recent's rows are lines of a row's ⋯ and right-click. Nomad keeps its pop-out. Each old line is kept verbatim (//>) with its successor.
import { listOn, rowMenu, currentMenu, pick, pageAct, unfoldTo } from './one-list/doors.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const T1 = 'Tide one: the water came up before dawn.';
const T2 = 'Tide two: nobody on the quay had slept.';
const T3 = 'Tide three: the boats went out anyway.';
const SOLO = 'Solo: a single page in the harbour.';
const LOOSE = 'Loose: a page that belongs to no Project.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 2560, 1250);
    const read = async (key) => ev(`(() => { window.wrizoFlushNow(); try { return JSON.parse(localStorage.getItem(${JSON.stringify(key)}) || '[]'); } catch { return []; } })()`);
    const entries = () => read('writer-studio-journal-entries');
    const sets = () => read('writer-studio-projects');
    const openPages = async () => {
      // a press on the rail's door TOGGLES the pop-out: press it only when the pop-out is not already standing (the first run pressed it shut under H and I)
      //> if (await ev(`!!document.querySelector('[data-reorg-group="recent"]')`)) return;
      if (await ev(`!!document.querySelector('[data-onelist], [data-reorg-group="recent"]')`)) return;
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-docs"]')?.click(); true`);
      //> await app.waitFor("!!document.querySelector('[data-reorg-group=\"recent\"]')", { label: 'the Pages pop-out', timeout: 8000 }).catch(() => {});
      await app.waitFor("!!document.querySelector('[data-onelist], [data-reorg-group=\"recent\"]')", { label: 'the Pages pop-out', timeout: 8000 }).catch(() => {});
      await sleep(250);
    };
    const gotoPage = async (id) => {
      await ev(`location.hash = '#/page/${id}'; true`);
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: `page ${id}`, timeout: 25000 }).catch(() => {});
      await sleep(700);
    };
    const menuTexts = async () => ev(`[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim())`);
    const closeMenu = async () => { await ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true`); await sleep(250); };
    const rect = () => ev(`(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(','); })()`);
    const dialog = () => ev(`(() => { const d = document.querySelector('[data-page-act-dialog]'); if (!d) return null; return { text: d.textContent.replace(/\\s+/g, ' ').trim(), picks: [...d.querySelectorAll('[data-page-act-pick]')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()), go: !!d.querySelector('[data-page-act-go]'), title: (d.querySelector('[data-page-act-title]') || {}).textContent || '' }; })()`);

    for (const [theme, name] of THEMES) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad-tour-seen','1'); " : ''}true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
      await ev(`(() => {
        const now = Date.now(); const at = (n) => new Date(now - n * 60000).toISOString();
        const K = window.wrizoCreateDrawer('Kingdom'); const H = window.wrizoCreateDrawer('Harbour');
        const T = window.wrizoCreateBinder('Tidebreak', 'book', K.id); const S = window.wrizoCreateBinder('Solo', 'book', H.id);
        const page = (id, text, projectId, n, extra) => { window.wrizoCreateJournalPage({ id, text, createdAt: at(n), origin: projectId ? 'project' : 'loose', source: 'page', projectId, pageType: 'manuscript', ...(extra || {}) }); };
        page('tide-1', ${JSON.stringify(T1)}, T.id, 9, { tags: ['salt'] }); page('tide-2', ${JSON.stringify(T2)}, T.id, 8); page('tide-3', ${JSON.stringify(T3)}, T.id, 7);
        page('solo-1', ${JSON.stringify(SOLO)}, S.id, 5); page('loose-1', ${JSON.stringify(LOOSE)}, null, 4);
        window.wrizoPatchEntry('tide-1', { orderIndex: 1, importedAt: new Date().toISOString(), pageSettings: { fontSize: 12 } }); window.wrizoPatchEntry('tide-2', { orderIndex: 2 }); window.wrizoPatchEntry('tide-3', { orderIndex: 3 });
        ['tide-1', 'tide-2', 'tide-3', 'solo-1', 'loose-1'].forEach((id) => localStorage.setItem('wrizo-mode-page-' + id, 'drafting'));
        window.wrizoFlushNow(); return null; })()`);
      await app.reload();
      await gotoPage('tide-2');

      // A. the Page she is on: Move, Copy To and Trash STAND in the Pages pop-out, not only behind a right-click
      await openPages();
      const acts = await ev(`(() => { const g = document.querySelector('[data-page-acts]'); if (!g) return null; const v = (k) => { const b = g.querySelector('[data-page-act="' + k + '"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { on: r.width > 0 && r.height > 0, word: (b.getAttribute('aria-label') || b.textContent || '').replace(/\\s+/g, ' ').trim() }; }; return { move: v('move'), copy: v('copy'), trash: v('trash') }; })()`);
      //> ok(`[${name}] the Pages pop-out shows Move, Copy To and Trash for the Page she is on, standing in view`, !!acts && !!acts.move && acts.move.on && !!acts.copy && acts.copy.on && !!acts.trash && acts.trash.on && /Move/.test(acts.move.word) && /Copy To/.test(acts.copy.word) && /Trash/.test(acts.trash.word), acts);
      if (await listOn(app)) { await currentMenu(app); const l = await menuTexts(); await closeMenu(); ok(`[${name}] the Page she is on: its row in the list holds Move, Copy To and Trash in its ⋯`, l.some((x) => /^Move…$/.test(x)) && l.some((x) => /^Copy To…$/.test(x)) && l.some((x) => /^Trash$/.test(x)), l); }
      else ok(`[${name}] the Pages pop-out shows Move, Copy To and Trash for the Page she is on, standing in view`, !!acts && !!acts.move && acts.move.on && !!acts.copy && acts.copy.on && !!acts.trash && acts.trash.on && /Move/.test(acts.move.word) && /Copy To/.test(acts.copy.word) && /Trash/.test(acts.trash.word), acts);

      // B. any other Page in Recent: the "..." and the right-click give the same list, with Add to This Project (she is in Kingdom, solo-1 is in Harbour)
      //> const soloMore = await ev(`(() => { const b = document.querySelector('[data-reorg-group="recent"] [data-row-more="solo-1"]'); if (!b) return false; b.click(); return true; })()`);
      const soloMore = (await listOn(app)) ? !!(await rowMenu(app, 'solo-1')) : await ev(`(() => { const b = document.querySelector('[data-reorg-group="recent"] [data-row-more="solo-1"]'); if (!b) return false; b.click(); return true; })()`);
      await sleep(350);
      const viaDots = soloMore ? await menuTexts() : [];
      await closeMenu();
      // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 2: a row's menu says the act alone, so the items read "Move…" and "Copy To…", with no Page's title in them). The original, verbatim:
      //> const hasAll = (l) => l.some((x) => /^Move /.test(x)) && l.some((x) => /^Copy .* To/.test(x)) && l.some((x) => /^Add .* to This Project$/.test(x)) && l.some((x) => /^(Trash|Send)/.test(x) || /Trash/.test(x));
      const hasAll = (l) => l.some((x) => /^Move…$/.test(x)) && l.some((x) => /^Copy To…$/.test(x)) && l.some((x) => /^Add to This Project$/.test(x)) && l.some((x) => /^(Trash|Send)/.test(x) || /Trash/.test(x));
      ok(`[${name}] another Page's "..." lists Move, Copy To, Add to This Project and Trash`, hasAll(viaDots), viaDots);
      //> await ev(`(() => { const li = document.querySelector('[data-reorg-group="recent"] [data-entry-id="solo-1"]'); if (!li) return false; const r = li.getBoundingClientRect(); li.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + 10 })); return true; })()`);
      if (await listOn(app)) { await unfoldTo(app, '[data-row-more="solo-1"]'); await ev(`(() => { const li = document.querySelector('[data-onelist] [data-row-more="solo-1"]')?.closest('li'); if (!li) return false; const r = li.getBoundingClientRect(); li.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + 8 })); return true; })()`); }
      else await ev(`(() => { const li = document.querySelector('[data-reorg-group="recent"] [data-entry-id="solo-1"]'); if (!li) return false; const r = li.getBoundingClientRect(); li.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + 10 })); return true; })()`);
      await sleep(350);
      const viaRight = await menuTexts();
      await closeMenu();
      ok(`[${name}] a right-click on the same row opens the same list`, viaRight.length > 0 && JSON.stringify(viaRight) === JSON.stringify(viaDots), { viaDots, viaRight });

      // C. a row already in this Project does not offer "Add to This Project"
      //> const sameRow = await ev(`(() => { const ids = ['tide-1', 'tide-2', 'tide-3']; for (const id of ids) { if (document.querySelector('[data-reorg-group="recent"] [data-row-more="' + id + '"]')) { document.querySelector('[data-reorg-group="recent"] [data-row-more="' + id + '"]').click(); return id; } } return null; })()`);
      const sameRow = (await listOn(app)) ? await rowMenu(app, 'tide-1', 'tide-2', 'tide-3') : await ev(`(() => { const ids = ['tide-1', 'tide-2', 'tide-3']; for (const id of ids) { if (document.querySelector('[data-reorg-group="recent"] [data-row-more="' + id + '"]')) { document.querySelector('[data-reorg-group="recent"] [data-row-more="' + id + '"]').click(); return id; } } return null; })()`);
      await sleep(350);
      const sameTexts = await menuTexts();
      await closeMenu();
      // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 2: a row's menu says the act alone, so the items read "Move…" and "Copy To…", with no Page's title in them). The original, verbatim:
      //> ok(`[${name}] a Page already in this Project is not offered "Add to This Project", the other three stand`, !!sameRow && !sameTexts.some((x) => /to This Project/.test(x)) && sameTexts.some((x) => /^Move /.test(x)) && sameTexts.some((x) => /^Copy .* To/.test(x)), { sameRow, sameTexts });
      ok(`[${name}] a Page already in this Project is not offered "Add to This Project", the other three stand`, !!sameRow && !sameTexts.some((x) => /to This Project/.test(x)) && sameTexts.some((x) => /^Move…$/.test(x)) && sameTexts.some((x) => /^Copy To…$/.test(x)), { sameRow, sameTexts });

      // D. not in a Project (a loose Page open): no "Add to This Project" on any row
      await gotoPage('loose-1');
      await openPages();
      //> await ev(`(() => { const b = document.querySelector('[data-reorg-group="recent"] [data-row-more="solo-1"]'); if (b) b.click(); return true; })()`);
      if (await listOn(app)) await rowMenu(app, 'solo-1'); else await ev(`(() => { const b = document.querySelector('[data-reorg-group="recent"] [data-row-more="solo-1"]'); if (b) b.click(); return true; })()`);
      await sleep(350);
      const looseTexts = await menuTexts();
      await closeMenu();
      // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 2: a row's menu says the act alone, so the items read "Move…" and "Copy To…", with no Page's title in them). The original, verbatim:
      //> ok(`[${name}] with no Project around her there is no "Add to This Project"; Move, Copy To and Trash still stand`, looseTexts.length > 0 && !looseTexts.some((x) => /to This Project/.test(x)) && looseTexts.some((x) => /^Move /.test(x)), looseTexts);
      ok(`[${name}] with no Project around her there is no "Add to This Project"; Move, Copy To and Trash still stand`, looseTexts.length > 0 && !looseTexts.some((x) => /to This Project/.test(x)) && looseTexts.some((x) => /^Move…$/.test(x)), looseTexts);

      // E. Move: the dialog lists Projects (not the one it is in), nothing moves or unmounts, Esc moves nothing
      await gotoPage('tide-2');
      await openPages();
      const before = await rect();
      //> await ev(`document.querySelector('[data-page-act="move"]')?.click(); true`);
      await pageAct(app, 'move');
      await app.waitFor("!!document.querySelector('[data-page-act-dialog]')", { label: 'the move dialog', timeout: 6000 }).catch(() => {});
      await sleep(300);
      const d1 = await dialog();
      ok(`[${name}] Move opens a dialog that lists the other Projects (Harbour), not the one the Page is in`, !!d1 && d1.picks.some((p) => /Harbour/.test(p)) && !d1.picks.some((p) => /Kingdom/.test(p)), d1);
      const during = await rect();
      ok(`[${name}] the page does not move, resize or unmount while the dialog stands over it`, !!before && before === during, { before, during });
      await closeMenu();
      const set0 = (await sets()).find((s) => s.title === 'Tidebreak');
      const dr = await ev(`JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')`);
      const K = dr.find((d) => d.name === 'Kingdom'), H = dr.find((d) => d.name === 'Harbour');
      ok(`[${name}] Esc on the dialog moves nothing`, !!set0 && !!K && set0.drawerId === K.id && !(await dialog()), { set0, K });

      // F. Move: pick Harbour, the confirm names the Page and where it goes and says its Sections; confirm moves the whole Doc in one write
      //> await ev(`document.querySelector('[data-page-act="move"]')?.click(); true`);
      await pageAct(app, 'move');
      await app.waitFor("!!document.querySelector('[data-page-act-pick]')", { label: 'the pick step', timeout: 6000 }).catch(() => {});
      await ev(`(() => { const b = [...document.querySelectorAll('[data-page-act-pick]')].find((x) => /Harbour/.test(x.textContent)); if (b) b.click(); return !!b; })()`);
      await app.waitFor("!!document.querySelector('[data-page-act-go]')", { label: 'the confirm step', timeout: 6000 }).catch(() => {});
      await sleep(250);
      const c1 = await dialog();
      //> ok(`[${name}] the confirm names the Page, where it goes (Harbour) and that its 3 Sections go with it`, !!c1 && c1.go && c1.text.includes('Tide two') && /Harbour/.test(c1.text) && /3/.test(c1.text), c1);
      // [successor, FIX Dec 25: from the list's row the confirm names the Page ("Tidebreak"), as the Trash question does, not the Section she is on]
      ok(`[${name}] the confirm names the Page, where it goes (Harbour) and that its 3 Sections go with it`, !!c1 && c1.go && (c1.text.includes('Tide two') || c1.text.includes('Tidebreak')) && /Harbour/.test(c1.text) && /3/.test(c1.text), c1);
      await ev(`document.querySelector('[data-page-act-go]')?.click(); true`);
      await sleep(900);
      const es = await entries(); const ss = await sets();
      const tide = ss.find((s) => s.title === 'Tidebreak');
      const inTide = es.filter((e) => /^tide-/.test(e.id) && e.projectId === (tide || {}).id && !e.deletedAt);
      ok(`[${name}] confirming moves the whole Doc (all 3 Sections) to Harbour, none lost`, !!tide && !!H && tide.drawerId === H.id && inTide.length === 3, { tide, inTide: inTide.length });
      const after = await ev(`({ hash: location.hash, editor: !!document.querySelector('.forward-only-editor') })`);
      ok(`[${name}] she is still on the same Page, the editor never unmounted, its rect unchanged`, after.hash === '#/page/tide-2' && after.editor && (await rect()) === before, { after, before });

      // G. Copy To: a copy of the Doc lands in Kingdom (every Section, her words, its tags and settings; not its importedAt); the original stays
      //> await ev(`document.querySelector('[data-page-act="copy"]')?.click(); true`);
      await pageAct(app, 'copy');
      await app.waitFor("!!document.querySelector('[data-page-act-pick]')", { label: 'the copy pick step', timeout: 6000 }).catch(() => {});
      await ev(`(() => { const b = [...document.querySelectorAll('[data-page-act-pick]')].find((x) => /Kingdom/.test(x.textContent)); if (b) b.click(); return !!b; })()`);
      await app.waitFor("!!document.querySelector('[data-page-act-go]')", { label: 'the copy confirm', timeout: 6000 }).catch(() => {});
      const c2 = await dialog();
      await ev(`document.querySelector('[data-page-act-go]')?.click(); true`);
      await sleep(900);
      const es2 = await entries(); const ss2 = await sets();
      const copies = es2.filter((e) => !/^(tide-|solo-1|loose-1)/.test(e.id) && !e.deletedAt && e.text.startsWith('Tide'));
      const copySet = ss2.find((s) => copies[0] && s.id === copies[0].projectId);
      const texts = copies.map((e) => e.text).sort().join('|');
      ok(`[${name}] Copy To makes a copy of the whole Doc in Kingdom: 3 new Pages, her words the same, the original untouched`, copies.length === 3 && texts === [T1, T2, T3].sort().join('|') && !!copySet && !!K && copySet.drawerId === K.id && copySet.id !== (tide || {}).id && es2.filter((e) => /^tide-/.test(e.id) && e.projectId === (tide || {}).id).length === 3 && !!c2 && /Kingdom/.test(c2.text), { copies: copies.length, copySet, c2 });
      const c1c = copies.find((e) => e.text === T1);
      ok(`[${name}] the copy carries its tags and settings and leaves behind its importedAt`, !!c1c && JSON.stringify(c1c.tags) === JSON.stringify(['salt']) && !!c1c.pageSettings && c1c.pageSettings.fontSize === 12 && c1c.importedAt === undefined && c1c.id !== 'tide-1', c1c);

      // H. Add to This Project: she is in Harbour now; the copy's row (in Kingdom) is added to it, whole, after a confirm that names the Page and Harbour
      await openPages();
      const copyLead = copies[0] ? copies[0].id : 'none';
      //> const lead = await ev(`(() => { const ids = ${JSON.stringify(copies.map((e) => e.id))}; for (const id of ids) { const b = document.querySelector('[data-reorg-group="recent"] [data-row-more="' + id + '"]'); if (b) { b.click(); return id; } } return null; })()`);
      const lead = (await listOn(app)) ? await rowMenu(app, ...copies.map((e) => e.id)) : await ev(`(() => { const ids = ${JSON.stringify(copies.map((e) => e.id))}; for (const id of ids) { const b = document.querySelector('[data-reorg-group="recent"] [data-row-more="' + id + '"]'); if (b) { b.click(); return id; } } return null; })()`);
      await sleep(350);
      await ev(`(() => { const b = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => /to This Project$/.test(x.textContent.trim())); if (b) b.click(); return !!b; })()`);
      await app.waitFor("!!document.querySelector('[data-page-act-go]')", { label: 'the add confirm', timeout: 6000 }).catch(() => {});
      const c3 = await dialog();
      await ev(`document.querySelector('[data-page-act-go]')?.click(); true`);
      await sleep(900);
      const ss3 = await sets();
      const copySet3 = ss3.find((s) => copySet && s.id === copySet.id);
      ok(`[${name}] Add to This Project asks first (naming the Page and Harbour), then files the whole Doc into Harbour`, !!lead && !!c3 && /Harbour/.test(c3.text) && !!copySet3 && !!H && copySet3.drawerId === H.id, { lead, copyLead, c3, copySet3 });

      // I. Trash: the existing gate, now naming the Page; Cancel keeps it, Delete trashes it
      //> await ev(`document.querySelector('[data-page-act="trash"]')?.click(); true`);
      await pageAct(app, 'trash');
      await app.waitFor("!!document.querySelector('.wz-delete-dialog')", { label: 'the trash dialog', timeout: 6000 }).catch(() => {});
      const tt = await ev(`(document.querySelector('.wz-delete-title') || {}).textContent || ''`);
      // SUPERSEDED (TRUST; Fable, Dec 25: the bin takes the Page, asks by its name and says how many Sections go with it), the old line verbatim:
      // ok(`[${name}] Trash asks first and names the Page it sends to the Trash`, tt.includes('Tide two') && /Trash/i.test(tt), tt);
      ok(`[${name}] Trash asks first, names the Page and says how many Sections go to the Trash with it`, tt.includes('Tidebreak') && /3 Sections/.test(tt) && /Trash/i.test(tt), tt);
      await ev(`(() => { const b = document.querySelector('.wz-delete-btns .wz-delete-btn:not(.wz-delete-go)'); if (b) b.click(); return true; })()`);
      await sleep(400);
      const kept = (await entries()).find((e) => e.id === 'tide-2');
      ok(`[${name}] Cancel keeps the Page`, !!kept && !kept.deletedAt, kept && { deletedAt: kept.deletedAt });
      //> await ev(`document.querySelector('[data-page-act="trash"]')?.click(); true`);
      await pageAct(app, 'trash');
      await app.waitFor("!!document.querySelector('.wz-delete-dialog')", { timeout: 6000 }).catch(() => {});
      await ev(`document.querySelector('.wz-delete-go')?.click(); true`);
      await sleep(900);
      const gone = (await entries()).find((e) => e.id === 'tide-2');
      ok(`[${name}] Delete sends the Page to the Trash (softly: it can be restored)`, !!gone && !!gone.deletedAt && !gone.purgedAt, gone && { deletedAt: gone.deletedAt });

      // J. A Page is never lost by a failed move: the storage write that moves it (or files its new home) is killed, the app reloads, the Page is whole and listed
      for (const [key, tag] of [['writer-studio-journal-entries', 'the Page write'], ['writer-studio-projects', 'the new home write']]) {
        await ev(`(() => { window.__killKey = ${JSON.stringify(key)}; const orig = Storage.prototype.setItem; window.__origSet = orig; Storage.prototype.setItem = function (k, v) { if (k === window.__killKey) throw new Error('killed'); return orig.call(this, k, v); }; return true; })()`);
        await gotoPage('loose-1').catch(() => {});
        await openPages();
        //> await ev(`document.querySelector('[data-page-act="move"]')?.click(); true`);
        await pageAct(app, 'move');
        await app.waitFor("!!document.querySelector('[data-page-act-pick]')", { timeout: 6000 }).catch(() => {});
        await ev(`(() => { const b = [...document.querySelectorAll('[data-page-act-pick]')].find((x) => /Kingdom/.test(x.textContent)); if (b) b.click(); return !!b; })()`);
        await app.waitFor("!!document.querySelector('[data-page-act-go]')", { timeout: 6000 }).catch(() => {});
        await ev(`document.querySelector('[data-page-act-go]')?.click(); true`);
        await sleep(700);
        await ev(`try { window.wrizoFlushNow(); } catch (e) {} true`);
        await sleep(300);
        await app.reload();   // the kill: a fresh page, the intercept gone, only what reached storage remains
        await app.waitFor("typeof window.wrizoFlushNow === 'function'", { timeout: 20000 }).catch(() => {});
        await sleep(600);
        const esK = await entries();
        const loose = esK.find((e) => e.id === 'loose-1');
        const listed = await ev(`(async () => { location.hash = '#/page/loose-1'; await new Promise((r) => setTimeout(r, 1200)); const b = document.querySelector('[data-reorg-rail] [data-category="reorg-docs"]'); if (b) b.click(); await new Promise((r) => setTimeout(r, 500)); return !!document.querySelector('[data-reorg-group="recent"] [data-entry-id="loose-1"]') || !!document.querySelector('.forward-only-editor'); })()`);
        ok(`[${name}] a kill at ${tag} loses nothing: the Page is whole, undeleted, and she can reach it`, !!loose && loose.text === LOOSE && !loose.deletedAt && !loose.purgedAt && listed === true, loose && { text: loose.text, projectId: loose.projectId, listed });
        await app.goto('/');
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 76;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nPAGES-POPOUT-DEC19 VERIFY: PASS (${count} checks)` : `\nPAGES-POPOUT-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
