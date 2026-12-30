// THE FOOT'S COUNT FOLLOWS A PAPER GUIDE (EXPORT, Dec 25; Nick, Nov 20; Fable, Dec 25, 8:03 pm). The rules of the files, without a browser: export-guides-dec25.mjs.
// As she does it: a Page of 44 short paragraphs. Under MLA there is no room between paragraphs (the file is double-spaced), so it is two pages; without a guide, three.
//   GL1  premise: without a guide the foot says 3 pages
//   GL2  under MLA the foot says 2 pages
//   GL3  Export PDF has 2 pages, set in Tinos (Times' widths), the number after her surname
//   GL4  she goes to the Desk and comes back, no reload: the same again (the export's parts are loaded late)
//   GL5  her endnotes under MLA have a page of their own, in the count and in the PDF
//   GL6  and the reading view (Publish) sets them under "Notes" before her Works Cited
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const WORDS = Array.from({ length: 44 }, (_, i) => `Keeper's note ${i + 1}: the lamp was trimmed and lit before dusk.`).join('\n\n');
const TEXT = `Jordan Reyes\nProfessor Ash\nHIST 210\n25 December 2026\n\n${WORDS}`;
// thirty of them with two endnotes: two pages of words, and under MLA a third for "Notes"
const NOTED = `Jordan Reyes\nProfessor Ash\nHIST 210\n25 December 2026\n\n${WORDS.split('\n\n').slice(0, 30).join('\n\n')}[^e1][^e2]\n\n[^e1]: Board minutes, 1881.\n[^e2]: Another minute of the same board.`;

try {
// SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it): Export is asked by its own key, Ctrl + Shift + E, where the top row's button was pressed
const byExportKey = async (app, wait = 1500) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'E', code: 'KeyE', windowsVirtualKeyCode: 69, nativeVirtualKeyCode: 69, modifiers: 10 }); await new Promise((r) => setTimeout(r, wait)); return app.evalJs("!!document.querySelector('[data-export-window]')"); };

  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','nomad'); Storage.prototype.setItem = () => {}; null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'plain', text: ${J(TEXT)}, createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'mla', text: ${J(TEXT)}, createdAt: '2026-12-25T00:00:01.000Z', source: 'page', origin: 'loose' }); window.wrizoDocSettings.set('mla', { styleGuide: 'mla' }); localStorage.setItem('wrizo-mode-page-plain', 'drafting'); localStorage.setItem('wrizo-mode-page-mla', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/plain'); })(); null`);
    const there = () => app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-pagecount')?.dataset.pageM", { label: 'the page and its count', timeout: 30000 });
    const foot = () => ev("(() => { const e = document.querySelector('.wz-pagecount'); return e && [+e.dataset.pageN, +e.dataset.pageM]; })()");
    await app.reload(); await there(); await sleep(2500);
    const f0 = await foot();
    ok('GL1 premise: without a guide the foot says 3 pages', f0?.[1] === 3, f0);
    await ev("location.hash = '#/page/mla'; null"); await sleep(1500); await there(); await sleep(2500);
    const f1 = await foot();
    ok('GL2 under MLA the foot says 2 pages', f1?.[1] === 2, f1);

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guides-')); await app.enableDownloads(dir);
    const wake = async () => { for (const [x, y] of [[1330, 30], [1280, 14], [1230, 8]]) { await app.mouseMove(x, y); await sleep(60); } await sleep(700); };
    const press = async (q, wait = 900) => { await wake(); const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), h = r.width > 3 ? document.elementFromPoint(x, y) : null; if (h && (e === h || e.contains(h))) return { x, y }; } return null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(100); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const pdf = async (n) => {
      const before = new Set(fs.readdirSync(dir));
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
      //> const out = await press('.reorg-top-export', 2500);
      const out = await byExportKey(app, 2500);
      const saved = await press("[...document.querySelectorAll('.wz-export button')].filter((e) => /^Export PDF Now$/.test(e.getAttribute('aria-label') || e.innerText.trim()))", 6500);
      const file = fs.readdirSync(dir).find((x) => /\.pdf$/.test(x) && !before.has(x)) ?? fs.readdirSync(dir).filter((x) => /\.pdf$/.test(x)).pop();
      const bytes = file ? fs.readFileSync(path.join(dir, file)).toString('latin1') : '';
      const leaves = +(bytes.match(/\/Type ?\/Pages\b[^>]*\/Count (\d+)|\/Count (\d+)[^>]*\/Type ?\/Pages\b/)?.slice(1).find(Boolean) ?? 0);
      for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(900);
      return { out, saved, file, leaves, tinos: /\/BaseFont ?\/[A-Z]{0,7}\+?Tinos/.test(bytes), n };
    };
    const a = await pdf(1);
    ok('GL3 Export PDF has 2 pages, set in Tinos', a.saved && a.leaves === 2 && a.tinos, a);
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await ev("location.hash = '#/page/mla'; null"); await sleep(1500); await there(); await sleep(2500);
    const f2 = await foot(), b = await pdf(2);
    ok('GL4 to the Desk and back, no reload: 2 pages on the foot and in the PDF', f2?.[1] === 2 && b.saved && b.leaves === 2, { f2, b });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'noted', text: ${J(NOTED)}, createdAt: '2026-12-25T00:00:02.000Z', source: 'page', origin: 'loose' }); window.wrizoDocSettings.set('noted', { styleGuide: 'mla' }); localStorage.setItem('wrizo-mode-page-noted', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/noted'; })(); null`);
    await sleep(1500); await there(); await sleep(2500);
    for (const x of fs.readdirSync(dir)) fs.rmSync(path.join(dir, x));   // (this check's own downloads: the new one is the only file)
    const f3 = await foot(), c = await pdf(3);
    ok('GL5 with endnotes under MLA the notes have a page of their own: 3 on the foot and in the PDF', f3?.[1] === 3 && c.saved && c.leaves === 3, { f3, c });

    // her Works Cited a Section of its own: the reading view sets the notes where the file does
    await ev(`(() => { const b = window.wrizoCreateBinder('Keeping the Light'); const sec = (id, n, text, name, more = {}) => { window.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-25T00:00:0' + (3 + n) + '.000Z', source: 'page', origin: 'project' }); window.wrizoPatchEntry(id, { projectId: b.id, pageType: 'manuscript', orderIndex: n, pageSettings: { name, ...more } }); }; sec('intro', 0, ${J(NOTED)}, 'Introduction'); sec('cited', 1, 'Bell, Ada. The Keeper at Night. Harbor Press, 1998.', 'Works Cited', { template: 'bibliography' }); window.wrizoDocSettings.set('intro', { styleGuide: 'mla' }); localStorage.setItem('wrizo-mode-page-intro', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/intro'; })(); null`);
    await sleep(1500); await there(); await sleep(2500);
    const f4 = await foot(), opened = await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
    for (let k = 0; k < 40 && !(await ev("!!document.querySelector('[data-reorg-pub] .wz-pub-ends')")); k += 1) await sleep(250);
    await sleep(1500);
    const view = await ev(`(() => { const v = document.querySelector('[data-reorg-pub]'); if (!v) return null; const ends = v.querySelector('.wz-pub-ends'), cited = v.querySelector('[data-pub-part="cited"]'); return { head: ends ? ends.getAttribute('data-head') : null, cited: !!cited, before: !!(ends && cited && !cited.contains(ends) && (ends.compareDocumentPosition(cited) & Node.DOCUMENT_POSITION_FOLLOWING)) }; })()`);
    // SUPERSEDED (EXPORT, Dec 25): the Works Cited Section adds a page to the two of words and the one of Notes, so the foot says 4, never 3; this line never passed.
    // ok('GL6 in the reading view the notes stand under "Notes" before her Works Cited; the foot said 3 pages', f4?.[1] === 3 && opened && view?.before === true && view.head === 'Notes', { f4, opened, view });
    ok('GL6b in the reading view the notes stand under "Notes" before her Works Cited; the foot said 4 pages (two of words, the notes, the list)', f4?.[1] === 4 && opened && view?.before === true && view.head === 'Notes', { f4, opened, view });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-GUIDES-LIVE-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
