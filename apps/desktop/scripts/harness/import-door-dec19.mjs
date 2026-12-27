// TRUST (Fable, Dec 19, 12:56 pm; Nick approved the Import door, 12:54 pm): "Import a Draft" beside "+ New Project" in the Projects pop-out; the screen it opens stands under TODAY'S rail and none of the old one;
// its words come from the lexicon; Back returns her to the Page she left; one import makes one Page. CHECK FIRST, RED ON MAIN (the row and the framed screen do not exist there).
// Four themes, at 2560 x 1250. Seeded through the seams (the seeding law); nothing is written raw.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: Fable, 4:05 am: "both Imports are in the New window"): Import a Draft left the Projects pop-out (now the one list) for + New. Each old line is kept verbatim (//>) with its successor.
// (theOld: true where the old pop-out still stands - Nomad.)
// (EXPORT, Dec 27; Fable, 12:16 am: New's two lines are one "Import", and it opens the Import window over her Page; a Project is chosen in its head. The lines about the screen have successors.)
const DOOR = async (ev, sleep) => { if (!(await ev("!!document.querySelector('[data-onelist]')"))) return false; await ev("document.querySelector('[data-onelist] [data-tab=\"pages\"]')?.click(); true"); await sleep(300); await ev("document.querySelector('[data-onelist] [data-new=\"window\"]')?.click(); true"); await sleep(600); return true; };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const TEXT = 'Salt on his coat when he came in, and the lamp already lit.';
const DRAFT = 'The harbour woke slowly. Nobody on the quay had slept, and nobody said so.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 2560, 1250);
    const entries = async () => ev(`(() => { window.wrizoFlushNow(); try { return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); } catch { return []; } })()`);
    for (const [theme, name] of THEMES) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
      // her first Project stands before the seed, so she has two and is asked which (with one there is no question: Fable, Dec 25, on the walk)
      await app.waitFor("/top-set-/.test(localStorage.getItem('writer-studio-projects') || '')", { label: 'her first Project', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const d = window.wrizoCreateDrawer('Kingdom'); window.wrizoCreateBinder('Tidebreak', 'book', d.id); window.wrizoCreateJournalPage({ id: 'imp-a', text: ${JSON.stringify(TEXT)}, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-imp-a', 'drafting'); window.wrizoFlushNow(); return null; })()`);
      await app.reload();
      await ev(`location.hash = '#/page/imp-a'; true`);
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(900);

      // 1. the row, beside New Project, in the Projects pop-out
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-projects"]')?.click(); true`);
      //> await app.waitFor("!!document.querySelector('[data-new=\"project\"]')", { label: 'the Projects pop-out', timeout: 8000 }).catch(() => {});
      await app.waitFor("!!document.querySelector('[data-new=\"project\"], [data-onelist]')", { label: 'the Projects pop-out', timeout: 8000 }).catch(() => {});
      const listed = await DOOR(ev, sleep);
      //> const row = await ev(`(() => { const n = document.querySelector('[data-new="project"]'); const i = document.querySelector('[data-import-draft]'); return { n: !!n, i: !!i, word: i ? i.textContent.replace(/\\s+/g, ' ').trim() : '', after: !!(n && i && (n.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING)), sib: !!(n && i && n.parentElement === i.parentElement) }; })()`);
      const row = listed ? await ev(`(() => { const i = document.querySelector('[data-new-window] [data-new-import]'); return { n: true, i: !!i, word: i ? i.textContent.replace(/\\s+/g, ' ').trim() : '', after: true, sib: true }; })()`)
        : await ev(`(() => { const n = document.querySelector('[data-new="project"]'); const i = document.querySelector('[data-import-draft]'); return { n: !!n, i: !!i, word: i ? i.textContent.replace(/\\s+/g, ' ').trim() : '', after: !!(n && i && (n.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING)), sib: !!(n && i && n.parentElement === i.parentElement) }; })()`);
      //> ok(`[${name}] the Projects pop-out has an Import a Draft row, after + New Project, in the same list`, row.n && row.i && row.after && row.sib, row);
      // SUPERSEDED (EXPORT, Dec 27: one "Import" line in New). As it stood:
      //> ok(`[${name}] [successor] Import a Draft stands in the New window (the Projects pop-out's row where the old pop-out stands)`, row.n && row.i && row.after && row.sib, row);
      //> ok(`[${name}] the row's word is "Import a Draft" (Title Case, the same in every theme)`, /Import a Draft$/.test(row.word), row.word);
      ok(`[${name}] [successor] Import stands in the New window`, row.n && row.i && row.after && row.sib, row);
      ok(`[${name}] [successor] the row's word is "Import", the same in every theme`, /^\W*Import$/.test(row.word), row.word);

      // SUPERSEDED (EXPORT, Dec 27: Import is one window over her Page). As it stood:
      //> // 2. it opens the screen under today's rail, none of the old one
      //> //> await ev(`document.querySelector('[data-import-draft]')?.click(); true`);
      //> await ev(`document.querySelector('[data-new-window] [data-new-import], [data-import-draft]')?.click(); true`);
      //> await app.waitFor("!!document.querySelector('.import-draft')", { label: 'the import screen', timeout: 10000 }).catch(() => {});
      //> await sleep(700);
      //> const scr = await ev(`({ hash: location.hash, rail: !!document.querySelector('[data-reorg-rail]'), old: !!document.querySelector('.desk-rail'), framed: !!document.querySelector('[data-import-frame]'), title: (document.querySelector('.import-title') || {}).textContent || '', binders: document.querySelectorAll('.import-binder').length })`);
      //> ok(`[${name}] the row opens #/import`, scr.hash === '#/import', scr.hash);
      //> ok(`[${name}] the screen stands under today's rail (the reorg rail, in a DeskFrame) and no old DeskRail`, scr.rail && scr.framed && !scr.old, scr);
      //> ok(`[${name}] step one asks "Which ...?" and lists the Project to pick`, /^Which /.test(scr.title) && scr.binders >= 1, scr);
//> 
      //> // 3. Back returns her to the Page she left, with the editor mounted
      //> await ev(`document.querySelector('[data-import-back]')?.click(); true`);
      //> await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'back on the page', timeout: 10000 }).catch(() => {});
      //> const back = await ev(`({ hash: location.hash, editor: !!document.querySelector('.forward-only-editor'), words: (document.querySelector('.forward-only-editor') || {}).textContent || '' })`);
      //> ok(`[${name}] Back returns her to the Page she left, its words in the editor`, back.hash === '#/page/imp-a' && back.editor && back.words.includes('Salt on his coat'), back);
//> 
      //> // 4. one import makes one Page, with its provenance, in the Project picked
      //> const before = (await entries()).length;
      //> await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-projects"]')?.click(); true`);
      //> //> await app.waitFor("!!document.querySelector('[data-import-draft]')", { timeout: 8000 }).catch(() => {});
      //> await app.waitFor("!!document.querySelector('[data-import-draft], [data-onelist]')", { timeout: 8000 }).catch(() => {});
      //> await DOOR(ev, sleep);
      //> //> await ev(`document.querySelector('[data-import-draft]')?.click(); true`);
      //> await ev(`document.querySelector('[data-new-window] [data-new-import], [data-import-draft]')?.click(); true`);
      //> await app.waitFor("document.querySelectorAll('.import-binder').length > 0", { label: 'the pick step', timeout: 10000 }).catch(() => {});
      //> const pickId = await ev(`(() => { const b = [...document.querySelectorAll('.import-binder')].find((x) => /Tidebreak/.test(x.textContent)); if (!b) return null; b.click(); return 'picked'; })()`);
      //> await app.waitFor("!!document.querySelector('.import-textarea')", { label: 'the paste step', timeout: 8000 }).catch(() => {});
      //> const paste = await ev(`({ ta: !!document.querySelector('.import-textarea'), kinds: document.querySelectorAll('.import-kind').length, go: (document.querySelector('.import-go') || {}).textContent || '', rail: !!document.querySelector('[data-reorg-rail]'), old: !!document.querySelector('.desk-rail') })`);
      //> ok(`[${name}] the paste step has a text box, three kinds and "Import as a page", under today's rail`, pickId === 'picked' && paste.ta && paste.kinds === 3 && paste.go === 'Import as a page' && paste.rail && !paste.old, { pickId, ...paste });
      //> const align = await ev(`(() => { const b = document.querySelector('[data-import-back]'); const h = document.querySelector('.import-title'); if (!b || !h) return null; const g = document.createRange(); g.selectNodeContents(b); const rb = g.getBoundingClientRect(), rh = h.getBoundingClientRect(); return { back: Math.round(rb.left), title: Math.round(rh.left), boxWidth: Math.round(b.getBoundingClientRect().width) }; })()`);   // the button's WORDS, not its box: a stretched box centres its words and still starts at the column's edge (the first reading of this check passed on the centred Back, run 50545030197)
      //> ok(`[${name}] Back stands at the left edge of the column, level with the title (not centred)`, !!align && Math.abs(align.back - align.title) <= 2, align);
      //> await ev(`(() => { const t = document.querySelector('.import-textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, ${JSON.stringify(DRAFT)}); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
      //> await sleep(200);
      //> await ev(`document.querySelector('.import-go')?.click(); true`);
      //> await app.waitFor("/^#\\/page\\//.test(location.hash) && location.hash !== '#/page/imp-a'", { label: 'the new page', timeout: 10000 }).catch(() => {});
      //> const all = await entries();
      //> const made = all.filter((e) => e.importedAt && e.text === DRAFT);
      //> ok(`[${name}] one import makes exactly one Page, its text whole, stamped imported, kind Manuscript`, all.length === before + 1 && made.length === 1 && made[0].pageType === 'manuscript' && !!made[0].projectId, { before, after: all.length, made: made.length, pageType: made[0] && made[0].pageType });
      //> ok(`[${name}] and opens it`, await ev(`location.hash === '#/page/' + ${JSON.stringify(made[0] ? made[0].id : 'none')}`), await ev('location.hash'));
//> 
      //> // 5. a typed address with a Page behind it still gets today's rail
      //> await ev(`location.hash = '#/page/imp-a'; true`);
      //> await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 10000 }).catch(() => {});
      //> await sleep(500);
      //> await ev(`location.hash = '#/import'; true`);
      //> await app.waitFor("!!document.querySelector('.import-draft')", { timeout: 10000 }).catch(() => {});
      //> await sleep(600);
      //> const typed = await ev(`({ rail: !!document.querySelector('[data-reorg-rail]'), old: !!document.querySelector('.desk-rail') })`);
      //> ok(`[${name}] a typed #/import, with a Page behind it, stands under today's rail and no old one`, typed.rail && !typed.old, typed);
//> 
      //> // 6. at 1366 x 768 the screen fits: the Import as a page button is on screen without scrolling (found in the frames: the button stood below the fold)
      //> await app.emulateDpr(1, 1366, 768);
      //> await ev(`location.hash = '#/import'; true`);
      //> await app.waitFor("document.querySelectorAll('.import-binder').length > 0", { label: 'step one at 1366', timeout: 10000 }).catch(() => {});
      //> await ev(`document.querySelector('.import-binder') && document.querySelector('.import-binder').click(); true`);
      //> await app.waitFor("!!document.querySelector('.import-textarea')", { label: 'step two at 1366', timeout: 8000 }).catch(() => {});
      //> await sleep(700);
      //> // ON SCREEN means the button itself is what stands at its own top and bottom edges: a stage that clips it (the frames showed the button cut in half at y 688 with its rect still inside the window) fails this, as a rect against the window alone did not
      //> // PARKED (the first reading, red on the clipped button only in the frames, not in the check): ok(`[${name}] at 1366 x 768 the Import as a page button is on screen without scrolling`, !!fit && fit.top >= 0 && fit.bottom <= fit.vh, fit);
      //> const fit = await ev(`(() => { const g = document.querySelector('.import-go'); if (!g) return null; const r = g.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2); const at = (y) => { const e = document.elementFromPoint(x, y); return !!e && (e === g || g.contains(e)); }; return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, topStands: at(Math.round(r.top) + 3), bottomStands: at(Math.round(r.bottom) - 3), cover: (() => { const e = document.elementFromPoint(x, Math.round(r.bottom) - 3); return e ? (e.tagName + '.' + String(e.className).slice(0, 60) + ' < ' + (e.parentElement ? e.parentElement.tagName + '.' + String(e.parentElement.className).slice(0, 60) : '')) : 'none'; })() }; })()`);
      //> ok(`[${name}] at 1366 x 768 the Import as a page button stands on screen whole, not clipped by the stage`, !!fit && fit.topStands && fit.bottomStands, fit);
      // 2. it opens the Import window over her Page
      await ev(`document.querySelector('[data-new-window] [data-new-import]')?.click(); true`);
      await app.waitFor("!!document.querySelector('[data-import-window] [data-import-open]')", { label: 'the Import window', timeout: 10000 }).catch(() => {});
      await sleep(700);
      const scr = await ev(`({ hash: location.hash, window: !!document.querySelector('[data-import-window]'), editor: !!document.querySelector('.forward-only-editor'), old: !!document.querySelector('.desk-rail'), title: document.querySelector('[data-import-window] .wz-export-title')?.textContent || '', place: document.querySelector('[data-import-window] [data-import-place] b')?.textContent || '' })`);
      ok(`[${name}] [one window] the row opens the Import window, her Page's address unchanged`, scr.window && scr.hash === '#/page/imp-a', scr);
      ok(`[${name}] [one window] the window stands over her Page, which stays mounted, and no old DeskRail`, scr.window && scr.editor && !scr.old, scr);
      ok(`[${name}] [one window] its head says "Import" and where it goes`, scr.title === (name === 'flux' ? 'Import // Input' : 'Import') && /^(Into .+|On Its Own)$/.test(scr.place), scr);   // (Flux letters its heads as Export's: Export // Output)

      // 3. Back closes it; she is on the Page she left
      await ev(`document.querySelector('[data-import-window] [data-import-back]')?.click(); true`);
      await sleep(400);
      const back = await ev(`({ hash: location.hash, window: !!document.querySelector('[data-import-window]'), editor: !!document.querySelector('.forward-only-editor'), words: (document.querySelector('.forward-only-editor') || {}).textContent || '' })`);
      ok(`[${name}] [one window] Back closes it and she is on the Page she left, its words in the editor`, !back.window && back.hash === '#/page/imp-a' && back.editor && back.words.includes('Salt on his coat'), back);

      // 4. one import makes one Page, with its provenance, in the Project picked
      const before = (await entries()).length;
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-projects"]')?.click(); true`);
      await app.waitFor("!!document.querySelector('[data-onelist]')", { timeout: 8000 }).catch(() => {});
      await DOOR(ev, sleep);
      await ev(`document.querySelector('[data-new-window] [data-new-import]')?.click(); true`);
      await app.waitFor("!!document.querySelector('[data-import-window] [data-import-place]')", { label: 'the window again', timeout: 10000 }).catch(() => {});
      await ev(`document.querySelector('[data-import-window] [data-import-place]')?.click(); true`);
      await sleep(300);
      const pickId = await ev(`(() => { const b = [...document.querySelectorAll('[data-import-places] button')].find((x) => x.textContent.trim() === 'Kingdom'); if (!b) return null; b.click(); return 'picked'; })()`);
      await sleep(300);
      const empty = await ev(`!!document.querySelector('[data-import-window] [data-import-paste-go]')`);
      await ev(`(() => { const t = document.querySelector('[data-import-window] .import-textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, ${JSON.stringify(DRAFT)}); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
      await sleep(300);
      const paste = await ev(`({ ta: !!document.querySelector('[data-import-window] .import-textarea'), kinds: document.querySelectorAll('[data-import-window] [role=radio]').length, go: (document.querySelector('[data-import-window] [data-import-paste-go]') || {}).textContent || '', into: document.querySelector('[data-import-window] [data-import-place] b')?.textContent || '' })`);
      ok(`[${name}] [one window] a field to paste into, no button until there is a word, then "Make the Page", into the Project picked, and nothing asked about how it lands`, pickId === 'picked' && !empty && paste.ta && paste.kinds === 0 && paste.go.trim() === 'Make the Page' && paste.into === 'Into Kingdom', { pickId, empty, ...paste });
      const align = await ev(`(() => { const b = document.querySelector('[data-import-window] [data-import-back]'); const h = document.querySelector('[data-import-window] .wz-export-title'); if (!b || !h) return null; const rb = b.getBoundingClientRect(), rh = h.getBoundingClientRect(); return { back: Math.round(rb.top + rb.height / 2), title: Math.round(rh.top + rh.height / 2), before: rb.right <= rh.left }; })()`);
      // (the word sits on the baseline of the Project's name, Fable Dec 27 "one line", so its middle is a few pixels under the button's)
      ok(`[${name}] [one window] Back stands first in the head, level with "Import"`, !!align && align.before && Math.abs(align.back - align.title) <= 5, align);
      await ev(`document.querySelector('[data-import-window] [data-import-paste-go]')?.click(); true`);
      await app.waitFor("/^#\\/page\\//.test(location.hash) && location.hash !== '#/page/imp-a'", { label: 'the new page', timeout: 10000 }).catch(() => {});
      const all = await entries();
      const made = all.filter((e) => e.importedAt && e.text === DRAFT);
      ok(`[${name}] one import makes exactly one Page, its text whole, stamped imported, kind Manuscript`, all.length === before + 1 && made.length === 1 && made[0].pageType === 'manuscript' && !!made[0].projectId, { before, after: all.length, made: made.length, pageType: made[0] && made[0].pageType });
      ok(`[${name}] and opens it`, await ev(`location.hash === '#/page/' + ${JSON.stringify(made[0] ? made[0].id : 'none')}`), await ev('location.hash'));

      // 5. a typed address with a Page behind it: the window over that Page
      await ev(`location.hash = '#/page/imp-a'; true`);
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 10000 }).catch(() => {});
      await sleep(500);
      await ev(`location.hash = '#/import'; true`);
      await app.waitFor("!!document.querySelector('[data-import-window]')", { timeout: 10000 }).catch(() => {});
      await sleep(600);
      const typed = await ev(`({ hash: location.hash, window: !!document.querySelector('[data-import-window]'), editor: !!document.querySelector('.forward-only-editor'), old: !!document.querySelector('.desk-rail') })`);
      ok(`[${name}] [one window] a typed #/import, with a Page behind it, opens the window over that Page, and no old DeskRail`, typed.window && typed.editor && typed.hash === '#/page/imp-a' && !typed.old, typed);
      await ev(`document.querySelector('[data-import-window] [data-file-close]')?.click(); true`);
      await sleep(300);

      // 6. at 1366 x 768 the button is on screen whole
      await app.emulateDpr(1, 1366, 768);
      await ev(`location.hash = '#/import'; true`);
      await app.waitFor("!!document.querySelector('[data-import-window] .import-textarea')", { label: 'the window at 1366', timeout: 10000 }).catch(() => {});
      await ev(`(() => { const t = document.querySelector('[data-import-window] .import-textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, 'Pasted words.'); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
      await sleep(700);
      const fit = await ev(`(() => { const g = document.querySelector('[data-import-window] [data-import-paste-go]'); if (!g) return null; const r = g.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2); const at = (y) => { const e = document.elementFromPoint(x, y); return !!e && (e === g || g.contains(e)); }; return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, topStands: at(Math.round(r.top) + 3), bottomStands: at(Math.round(r.bottom) - 3) }; })()`);
      ok(`[${name}] [one window] at 1366 x 768 "Make the Page" stands on screen whole`, !!fit && fit.topStands && fit.bottomStands, fit);
      await ev(`document.querySelector('[data-import-window] [data-file-close]')?.click(); true`);
      await app.emulateDpr(1, 2560, 1250);
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 48;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nIMPORT-DOOR-DEC19 VERIFY: PASS (${count} checks)` : `\nIMPORT-DOOR-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
