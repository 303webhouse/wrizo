// ONE REPORT, ONE COUNT (EXPORT; Fable, Dec 26, 4:52 am: "a long Report whose pages are counted three times, in the app, in the Word file and in the PDF, and are the same number").
// A Report of five named Sections, each Page at 11 pt and 1.6 spacing, two `##` headings inside one, nothing picked. The app's count is the one under her Page (calibrated to LibreOffice's counts of
// the Word file: page-numbers-compare-dec22.mjs). The Word file of this run, and the two counts, are left beside the run's frames for LibreOffice to count. The rules of the PDF's sizes, without a
// browser: export-word-sizes-unit-dec26.mjs.
//   WL1  the count under each Section's Page says one number
//   WL2  the PDF has that many pages
//   WL3  each PDF page begins with the words the count under her Page breaks at
//   WL4  the window's Size row says 11 for the PDF, as for Word
//   WL5  a Page of many short headings breaks at the same words in the count and the PDF (the count sets her headings at the file's sizes)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const W = '[data-export-window]';

let seed = 7;
const rnd = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 16) % n; };
const WORDS = 'the harbour kept its own hours and nobody on the quay could say when the tide would turn again so the carts waited by the gate with their loads of salt while the keeper walked the wet stones and counted boats'.split(' ');
let mark = 0;
const para = () => `Q${String((mark += 1)).padStart(3, '0')} ${Array.from({ length: 16 + rnd(70) }, () => WORDS[rnd(WORDS.length)]).join(' ')}.`;
const paras = (n) => Array.from({ length: n }, para).join('\n\n');
const NAMES = ['Executive Summary', 'Introduction', 'Findings', 'Recommendations', 'Appendix'];
// SUPERSEDED (Fable, Dec 26, 7:54 am: one such file with lists goes through the three counts): a list before a paragraph, one before a heading, one at a Section's end and one at the document's
// const TEXTS = [paras(4), paras(8), `${paras(4)}\n\n## The boats\n\n${paras(5)}\n\n## The weather\n\n${paras(4)}`, paras(9), paras(7)];
// const fold = (s) => s.replace(/^##+\s*/, '').replace(/\s+/g, ' ').trim();
const list = (n, mark_) => Array.from({ length: n }, () => `${mark_} ${para()}`).join('\n');
const TEXTS = [`${paras(3)}\n\n${list(3, '-')}\n\n${paras(1)}`, `${paras(4)}\n\n${list(4, '#.')}\n\n## The tides\n\n${paras(3)}`, `${paras(4)}\n\n## The boats\n\n${paras(3)}\n\n${list(2, '-')}\n\n## The weather\n\n${paras(4)}`, paras(9), `${paras(5)}\n\n${list(3, '-')}`];
// (a list's mark is drawn beside its words in the PDF and typed before them in her text)
const fold = (s) => s.replace(/^\s*(?:##+|#\.|[-*\u2022\u25E6\u25AA]|\d+[.)])\s*/, '').replace(/\s+/g, ' ').trim();
// her words from a break to the end of that line of hers, and whether a page of the PDF begins with them (a heading is the whole of a short line)
const fromBreak = (text, o) => fold(text.slice(o).split('\n')[0]);
const begins = (shown, words) => (words.length <= 16 ? shown === words : shown.startsWith(words.slice(0, 16)));

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 45000 });
    await ev(`(() => { const Wn = window; const p = Wn.wrizoCreateProject('Harbour Report'); const pid = p.id ?? p;
      ${J(TEXTS)}.forEach((text, i) => { const id = 'rp-' + i; Wn.wrizoCreateJournalPage({ id, createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, text, pageType: 'manuscript' });
        Wn.wrizoPatchEntry(id, { orderIndex: i, pageSettings: { name: ${J(NAMES)}[i], size: 11, lineSpacing: 1.6 } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
      return Wn.wrizoFlushNow(); })()`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 45000 });
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); return until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')`, id, 60000); };

    // the count under her Page, Section by Section
    const counts = [];
    for (let i = 0; i < NAMES.length; i += 1) {
      await go(`rp-${i}`);
      await until(`!!window.wrizoPageBreaks && window.wrizoPageBreaks().id === 'rp-${i}'`, `the count of rp-${i}`, 60000);
      let last = null, now = null;
      for (let k = 0; k < 20; k += 1) {
        await sleep(900);
        now = await ev('(() => { const s = window.wrizoPageBreaks(); return { total: s.total, breaks: s.breaks }; })()');
        if (last && J(last) === J(now)) break;
        last = now;
      }
      counts.push(now);
    }
    const total = counts[0]?.total;
    ok('WL1 the count under each Section\'s Page says one number', Number.isInteger(total) && total >= 6 && counts.every((c) => c.total === total), counts.map((c) => c.total));
    const starts = counts.flatMap((c, i) => c.breaks.map((o) => ({ section: i, at: o, words: fromBreak(TEXTS[i], o) })));
    await frame('word-sizes-page-2560');

    // the PDF, turned page by page in the window
    const openWindow = async () => { if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); } return until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'the window', 15000); };
    await openWindow();
    await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 900);
    if (await ev(`!!document.querySelector('${W} [data-export-scope-pick="project"]')`)) await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await openWindow();
    await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`, 'the pages', 30000); await sleep(1500);
    const sheet = () => ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="pdf"]'); if (!s) return null;
      const rows = new Map(); for (const t of s.querySelectorAll('text')) { const y = t.getAttribute('y'); if (!rows.has(y)) rows.set(y, []); rows.get(y).push(t); }
      const lines = [...rows.entries()].sort((a, b) => Number(a[0]) - Number(b[0])).map(([, ts]) => ts.sort((a, b) => Number(a.getAttribute('x')) - Number(b.getAttribute('x'))).map((t) => t.textContent).join(''));
      return { lines, pager: document.querySelector('${W} [data-export-pager] span')?.textContent ?? null }; })()`);
    const size = await ev(`document.querySelector('${W} #wz-export-size')?.value ?? null`);
    const pdf = [];
    for (let i = 0; i < 40; i += 1) {
      const p = await sheet(); if (!p) break;
      pdf.push(p);
      const n = /(\d+)\D+(\d+)/.exec(p.pager ?? ''); if (!n || Number(n[1]) >= Number(n[2])) break;
      await press(`${W} [data-export-pager] button:last-of-type`, 500);
    }
    await frame('word-sizes-pdf-2560');
    ok('WL2 the PDF has that many pages', pdf.length === total, { pdf: pdf.length, app: total, pagers: pdf.slice(-2).map((p) => p.pager) });
    // each page's first line of her words (a Section's name over it is the file's, not hers)
    const firsts = pdf.slice(1).map((p) => fold(p.lines.find((l) => !NAMES.includes(l.trim())) ?? ''));
    const differ = starts.map((s, k) => ({ page: k + 2, app: s.words.slice(0, 24), pdf: (firsts[k] ?? '').slice(0, 40) })).filter((d, k) => !begins(firsts[k] ?? '', starts[k].words));
    ok('WL3 each PDF page begins with the words the count under her Page breaks at', starts.length === total - 1 && firsts.length === total - 1 && differ.length === 0, { breaks: starts.length, pages: firsts.length, differ: differ.slice(0, 4) });
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 900);
    const wordSize = await ev(`document.querySelector('${W} #wz-export-size')?.value ?? null`);
    ok('WL4 the Size row says 11 for the PDF, as for Word', size === '11' && wordSize === '11', { pdf: size, word: wordSize });

    // the Word file, for LibreOffice to count
    await ev(`(() => { window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
    await press(`${W} [data-export-go]`, 400);
    const got = await until("window.__blobs.some((b) => /wordprocessingml/.test(b.type))", 'the Word file');
    if (got && FRAMES) {
      const b64 = await ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((b) => /wordprocessingml/.test(b.type)).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); })()");
      fs.mkdirSync(FRAMES, { recursive: true });
      fs.writeFileSync(path.join(FRAMES, 'word-sizes-report.docx'), Buffer.from(b64, 'base64'));
      fs.writeFileSync(path.join(FRAMES, 'word-sizes-report-counts.txt'), [`the count under her Page: ${total}`, `the PDF's pages: ${pdf.length}`, ...starts.map((s, k) => `page ${k + 2} begins: ${s.words.slice(0, 40)}`)].join('\n'));
    }

    // a Page of thirty-six short headings, a line under each, her words at 18: the file's headings stay at 14, the page's own are 1.4 em, and counting by those parts the two within a page
    const HEADED = Array.from({ length: 36 }, (_, i) => `## Watch ${i + 1}\n\nLow water, boat ${i + 1}.`).join('\n\n');
    await ev(`(() => { const Wn = window; const p = Wn.wrizoCreateProject('Tide Watches'); const pid = p.id ?? p;
      Wn.wrizoCreateJournalPage({ id: 'tw', createdAt: '2026-04-02T00:00:00.000Z', origin: 'project', source: 'page', projectId: pid, text: ${J(HEADED)}, pageType: 'manuscript' });
      Wn.wrizoPatchEntry('tw', { orderIndex: 0, pageSettings: { name: 'Watches', size: 18, lineSpacing: 1.6 } }); localStorage.setItem('wrizo-mode-page-tw', 'drafting');
      return Wn.wrizoFlushNow(); })()`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the watches', timeout: 45000 });
    await go('tw'); await until("!!window.wrizoPageBreaks && window.wrizoPageBreaks().id === 'tw'", 'the count of tw', 60000);
    let was = null, watch = null;
    for (let k = 0; k < 20; k += 1) { await sleep(900); watch = await ev('(() => { const s = window.wrizoPageBreaks(); return { total: s.total, breaks: s.breaks }; })()'); if (was && J(was) === J(watch)) break; was = watch; }
    await openWindow(); await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 900); await openWindow();
    if (await ev(`!!document.querySelector('${W} [data-export-scope-pick="page"]')`)) { await press(`${W} [data-export-scope-pick="page"]`, 1500); await openWindow(); }
    await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`, 'the watches in the window', 30000); await sleep(1500);
    const tide = [];
    for (let i = 0; i < 40; i += 1) {
      const p = await sheet(); if (!p) break;
      tide.push(p);
      const n = /(\d+)\D+(\d+)/.exec(p.pager ?? ''); if (!n || Number(n[1]) >= Number(n[2])) break;
      await press(`${W} [data-export-pager] button:last-of-type`, 500);
    }
    await frame('word-sizes-headings-2560');
    const began = (watch?.breaks ?? []).map((o) => fromBreak(HEADED, o)), shown = tide.slice(1).map((p) => fold(p.lines.find((l) => l.trim() !== 'Watches') ?? ''));
    const apart = began.map((w, k) => ({ page: k + 2, app: w.slice(0, 20), pdf: (shown[k] ?? '').slice(0, 30) })).filter((d, k) => !begins(shown[k] ?? '', began[k]));
    ok('WL5 a page of many headings breaks at the same words in the count and the PDF', watch?.total >= 3 && tide.length === watch.total && began.length === watch.total - 1 && apart.length === 0, { app: watch?.total, pdf: tide.length, apart: apart.slice(0, 4) });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-WORD-SIZES-LIVE-DEC26 VERIFY: ${fails || count !== 5 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 5 ? 1 : 0;
