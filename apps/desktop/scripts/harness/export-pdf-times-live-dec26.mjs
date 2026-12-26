// THE PDF'S PLAIN FACE, IN THE APP (EXPORT; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"). Courier stays for whoever picks it under Font. The rules of the files,
// without a browser: export-whole-document-dec25.mjs.
// A document of two long Sections and her Index, US Letter, nothing picked.
//   PT1  her Index on the page says the page the file has her word on (the count is made in the file's face)
//   PT2  This Page as PDF: the Font row says Times New Roman and the window draws it in Tinos, which has its widths
//   PT3  Export PDF holds Tinos and no Courier
//   PT4  Courier Prime picked under Font: the window and the file are in Courier, and no Times
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
// sixty paragraphs of two Times lines (three Courier ones) before her word, so the two faces put it on different pages
const fill = (from, n) => Array.from({ length: n }, (_, i) => `The tide came up the quay a little further, and the carts waited in a line for the gate to open again, as they had each morning that week (${from + i}).`).join('\n\n');
const CH1 = fill(1, 60);
const CH2 = `At Gdansk the herring went into brine before noon.\n\n${fill(61, 3)}`;
const AT = '2026-12-26T00:00:00.000Z';
const INDEX = { v: 1, entries: { herring: { term: 'herring', at: AT } } };
const W = '[data-export-window]';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 45000 });
    await ev(`(() => { const Wn = window; const p = Wn.wrizoCreateProject('Salt Book'); const pid = p.id ?? p;
      const mk = (row, i) => Wn.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
      mk({ id: 'ch-1', text: ${J(CH1)}, pageType: 'manuscript' }, 0);
      mk({ id: 'ch-2', text: ${J(CH2)}, pageType: 'manuscript' }, 1);
      mk({ id: 'ix', text: '', pageType: 'manuscript' }, 2);
      Wn.wrizoPatchEntry('ch-1', { orderIndex: 0, pageSettings: { name: 'The Quay' } }); Wn.wrizoPatchEntry('ch-2', { orderIndex: 1, pageSettings: { name: 'The Lids' } }); Wn.wrizoPatchEntry('ix', { orderIndex: 2, pageSettings: { name: 'Index' } });
      Wn.wrizoPatchProject(pid, { docSettings: { index: ${J(INDEX)} } }); return Wn.wrizoFlushNow(); })()`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 45000 });
    const go = async (id, sel) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); return until(`location.hash.includes('/page/${id}') && !!document.querySelector('${sel}') && !document.querySelector('.wz-splash')`, id, 60000); };

    // her Index, on its page
    await go('ix', '[data-index-sheet] .wz-index-printed'); await sleep(2500);
    const appRow = await ev("[...document.querySelectorAll('[data-index-sheet] .wz-index-printed')].map((e) => e.textContent).join(' | ')");

    // the file's own pages, turned one by one in the window: where her word stands, and what the printed Index says
    const openPdf = async () => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'the window', 15000);
      return press(`${W} [data-export-way="pdf"] .wz-export-pick`, 900);
    };
    const page = () => ev(`(async () => { await document.fonts.ready; const s = document.querySelector('${W} [data-export-sheet="pdf"]'); if (!s) return null;
      const texts = [...s.querySelectorAll('text')];
      return { words: texts.map((t) => t.textContent).join(' '), families: [...new Set(texts.map((t) => getComputedStyle(t).fontFamily.replace(/["']/g, '').split(',')[0]))], pager: document.querySelector('${W} [data-export-pager] span')?.textContent ?? null }; })()`);
    await openPdf();
    if (await ev(`!!document.querySelector('${W} [data-export-scope-pick="project"]')`)) await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await openPdf();
    await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`, 'the pages', 30000); await sleep(1200);
    let at = null, said = null;
    const seen = [];
    for (let i = 0; i < 30; i += 1) {
      const p = await page(); if (!p) break;
      seen.push(p.pager);
      if (at === null && /At Gdansk/.test(p.words)) at = Number(/(\d+)/.exec(p.pager ?? '')?.[1] ?? 0);
      const m = /herring,\s*(\d+)/.exec(p.words.replace(/\s+/g, ' '));
      if (m) said = Number(m[1]);
      const n = /(\d+)\D+(\d+)/.exec(p.pager ?? ''); if (!n || Number(n[1]) >= Number(n[2])) break;
      await press(`${W} [data-export-pager] button:last-of-type`, 500);
    }
    const appSays = Number(/herring,\s*(\d+)/.exec(appRow ?? '')?.[1] ?? NaN);
    ok('PT1 her Index on the page says the page the file has her word on', at !== null && said === at && appSays === at, { appRow, appSays, said, at, seen: seen.slice(-3) });
    await frame('pdf-times-index-2560');
    for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await until(`!document.querySelector('${W}')`, 'closed', 8000);

    // one Page, nothing picked
    await go('ch-2', '.forward-only-editor'); await sleep(1500);
    await openPdf();
    if (await ev(`!!document.querySelector('${W} [data-export-scope-pick="page"]')`)) await press(`${W} [data-export-scope-pick="page"]`, 1500);
    await openPdf(); await sleep(1500);
    const p2 = await page(), font = await ev(`document.querySelector('${W} [data-format-face] span')?.textContent ?? null`);
    ok('PT2 This Page as PDF: the Font row says Times New Roman, and the window draws it in Tinos', font === 'Times New Roman' && !!p2 && p2.families.length === 1 && p2.families[0] === 'Tinos', { font, p2 });
    await frame('pdf-times-page-2560');
    const file = async () => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until("window.__blobs.some((b) => b.type === 'application/pdf')", 'the PDF'))) return '';
      return ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.type === 'application/pdf').pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return [...s.matchAll(/BaseFont \\/(\\S+)/g)].map((m) => m[1]).join(' '); })()");
    };
    const names = await file();
    ok('PT3 Export PDF holds Tinos and no Courier', /\+Tinos\b/.test(names) && !/CourierPrime/.test(names), names);
    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('pdf-times-page-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(600);

    // Courier picked under Font
    await press(`${W} [data-format-face]`, 700); await press(`${W} [data-format-faces] [data-format-pick="Courier Prime"]`, 1500);
    const p4 = await page(), names4 = await file();
    ok('PT4 Courier Prime picked under Font: the window and the file are in Courier, and no Times', !!p4 && p4.families.every((f) => /courier|wz-pdf-courier/i.test(f)) && /CourierPrime/.test(names4) && !/Tinos/.test(names4), { p4, names4 });
    await frame('pdf-times-courier-2560');
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-PDF-TIMES-LIVE-DEC26 VERIFY: ${fails || count !== 4 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 4 ? 1 : 0;
