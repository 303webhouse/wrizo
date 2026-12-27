// THE WALK (PRESETS-B; Fable, Dec 25, 1:38 pm). Two names, both found by going on from an empty account.
// 1. Import a Draft asks "Which project?". A document made on its own with Sections is a set called "Untitled", so after an afternoon of presets the writer was offered the word "Untitled" five times and
//    could not tell which was which. Choices under one name now carry her own first words; a name that stands alone carries nothing more.
// 2. The first place is "My Project" in every list, but New's "Goes in" and Import called it "Top Drawer". CHECK FIRST.
// Seeded through the seams; nothing is written raw.
// (EXPORT, Dec 27; Fable, 12:16 am: Import is one window, and its head offers a Project or none, as New does. No Doc is offered, so the five "Untitled" cannot happen: I1 to I7 have successors.)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    for (const [theme, name] of [['plateau', 'arbor'], ['machina', 'machina']]) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateProject === 'function'", { label: 'seams', timeout: 20000 });
      await ev(`(() => {
        const page = (project, text) => { const p = window.wrizoCreateJournalPage({ text, source: 'page', origin: null }); window.wrizoPatchEntry(p.id, { projectId: project }); };
        const a = window.wrizoCreateProject('Untitled'), b = window.wrizoCreateProject('Untitled'), c = window.wrizoCreateProject('Tidebreak');
        page(a.id, ''); page(a.id, 'The ferry left without me and I walked home along the whole length of the harbour wall in the dark.');
        page(b.id, 'Why ferries matter to small towns.');
        page(c.id, 'Salt on his coat.');
        window.wrizoFlushNow();
      })()`);
      await app.reload();
      // SUPERSEDED (EXPORT, Dec 27: Import is one window; the picker of Docs is gone). As it stood:
      //> await ev(`location.hash = '#/import'; true`);
      //> await app.waitFor("document.querySelectorAll('.import-binder').length >= 3", { label: 'the pick step', timeout: 15000 }).catch(() => {});
      //> await sleep(600);
      //> const rows = await ev(`[...document.querySelectorAll('.import-binder')].map((b) => ({ all: b.textContent.trim(), words: (b.querySelector('.import-binder-words') || {}).textContent || '' }))`);
      //> console.log(`VERIFY rows [${name}] ${rows.map((r) => r.all).join(' | ')}`);
      //> ok(`[${name}] I1 no two choices read the same`, rows.length >= 3 && new Set(rows.map((r) => r.all)).size === rows.length, rows);
      //> ok(`[${name}] I2 a choice under a shared name carries her first words (the first Section with any)`,
      //>   rows.filter((r) => r.all.startsWith('Untitled')).length === 2 && rows.some((r) => r.words.startsWith('The ferry left without me')) && rows.some((r) => r.words === 'Why ferries matter to small towns.'), rows);
      //> ok(`[${name}] I3 the words are cut short, at a whole word`, rows.every((r) => r.words.length <= 61) && rows.some((r) => /the whole…$/.test(r.words)), rows.map((r) => r.words));
      //> ok(`[${name}] I4 a name that stands alone carries nothing more`, rows.some((r) => r.all === 'Tidebreak' && r.words === ''), rows);
      //> // pressing one still goes to the paste step for it
      //> await ev(`[...document.querySelectorAll('.import-binder')].find((b) => b.textContent.includes('Why ferries'))?.click(); true`);
      //> await app.waitFor("!!document.querySelector('.import-textarea')", { label: 'the paste step', timeout: 8000 }).catch(() => {});
      //> ok(`[${name}] I5 pressing one goes on to the paste step`, await ev("!!document.querySelector('.import-textarea')"));
      //> ok(`[${name}] I6 the first place goes by the lists' name, never "Top Drawer"`, rows.some((r) => r.all === 'My Project') && !rows.some((r) => /Top Drawer/.test(r.all)), rows.map((r) => r.all));
      //> await ev("location.hash = '#/'; true"); await sleep(500);
      //> await ev(`location.hash = '#/import'; true`);
      //> await app.waitFor("document.querySelectorAll('.import-binder').length >= 3", { label: 'the pick step again', timeout: 15000 }).catch(() => {});
      //> await ev(`[...document.querySelectorAll('.import-binder')].find((b) => /^(My Project|Top Drawer)$/.test(b.textContent.trim()))?.click(); true`);
      //> await app.waitFor("!!document.querySelector('.import-textarea')", { label: 'the paste step for it', timeout: 8000 }).catch(() => {});
      //> const brow = await ev("(document.querySelector('.import-eyebrow') || {}).textContent || ''");
      //> ok(`[${name}] I7 and on the paste step`, /My Project/.test(brow) && !/Top Drawer/.test(brow), brow);
      await ev(`location.hash = '#/import'; true`);
      await app.waitFor("!!document.querySelector('[data-import-window] [data-import-place]')", { label: 'the window', timeout: 15000 }).catch(() => {});
      await sleep(600);
      await ev("document.querySelector('[data-import-window] [data-import-place]')?.click(); true"); await sleep(300);
      const rows = await ev("[...document.querySelectorAll('[data-import-places] button')].map((b) => ({ all: b.textContent.trim() }))");
      console.log(`VERIFY rows [${name}] ${rows.map((r) => r.all).join(' | ')}`);
      ok(`[${name}] I1 [one window] no two choices read the same`, rows.length >= 2 && new Set(rows.map((r) => r.all)).size === rows.length, rows);
      ok(`[${name}] I2-I4 [one window] the list is her Projects and On Its Own: no Doc stands in it under any name`, rows.some((r) => r.all === 'On Its Own') && !rows.some((r) => /^(Untitled|Tidebreak)/.test(r.all)), rows);
      ok(`[${name}] I6 [one window] the first place goes by the lists' name, never "Top Drawer"`, rows.some((r) => r.all === 'My Project') && !rows.some((r) => /Top Drawer/.test(r.all)), rows.map((r) => r.all));
      await ev("[...document.querySelectorAll('[data-import-places] button')].find((b) => /^(My Project|Top Drawer)$/.test(b.textContent.trim()))?.click(); true"); await sleep(400);
      ok(`[${name}] I5 [one window] chosen, the paste field stands with it`, await ev("!!document.querySelector('[data-import-window] .import-textarea')"));
      const brow = await ev("(document.querySelector('[data-import-window] [data-import-place] b') || {}).textContent || ''");
      ok(`[${name}] I7 [one window] and the head says it`, brow.trim() === 'Into My Project', brow);
      await ev("document.querySelector('[data-import-window] [data-file-close]')?.click(); true"); await sleep(300);

      // New's "Goes in"
      const id = await ev(`(() => { const p = window.wrizoCreateJournalPage({ text: 'Salt on his coat.', origin: 'loose' }); window.wrizoFlushNow(); return p.id; })()`);
      await ev(`location.hash = '#/page/${id}'; true`);
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'a page', timeout: 25000 }).catch(() => {});
      await sleep(800);
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-docs"]')?.click(); true`);
      await app.waitFor("!!document.querySelector('[data-onelist] [data-new=\"window\"]')", { label: 'the list', timeout: 10000 }).catch(() => {});
      await ev(`document.querySelector('[data-onelist] [data-new="window"]')?.click(); true`);
      await app.waitFor("!!document.querySelector('[data-new-window] [data-new-place]')", { label: 'New', timeout: 10000 }).catch(() => {});
      await ev("document.querySelector('[data-new-window] [data-new-place]')?.click(); true"); await sleep(400);
      const places = await ev("[...document.querySelectorAll('[data-new-places] button')].map((b) => b.textContent.trim())");
      ok(`[${name}] N1 New's "Goes in" offers My Project by that name`, places.includes('My Project') && !places.includes('Top Drawer'), places);
      await ev("[...document.querySelectorAll('[data-new-places] button')].find((b) => /^(My Project|Top Drawer)$/.test(b.textContent.trim()))?.click(); true"); await sleep(400);
      const chosen = await ev("(document.querySelector('[data-new-window] [data-new-place]') || {}).textContent || ''");
      ok(`[${name}] N2 and says it once chosen`, /My Project/.test(chosen) && !/Top Drawer/.test(chosen), chosen);
    }
  }, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
} catch (e) { fails += 1; console.log('FAIL  the run: ' + (e?.stack || e)); }
console.log(`VERIFY: ${fails || !count ? 'FAIL' : 'PASS'} (${count - fails}/${count})`);
process.exitCode = fails || !count ? 1 : 0;
