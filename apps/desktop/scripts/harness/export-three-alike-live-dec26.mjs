// THREE DOCUMENTS, EACH THE SAME PAGES IN EVERY FILE (EXPORT; Fable, Dec 26, 8:23 am: "the same comparison for a poem collection, a paper in MLA with a list of sources and footnotes, and a Report with a table
// and a picture that falls at a page's foot; if they are alike too, write the three into one hosted file, so that no later change parts them again"). The run leaves each document's Word file, its PDF and a sheet
// of the PDF's pages (the first and last line of each) beside its frames: three-<name>.docx, .pdf, .txt, so the Word file can be laid out in LibreOffice beside them. Checked here: her count against the PDF.
//   TA1  a Poetry Collection, two poems longer than a page: the count under each Page says the PDF's pages, and each of its breaks begins a PDF page
//   TA2  a paper in MLA with a heading block, footnotes and a list of sources: the same
//   TA3  a Report with two tables and a picture that does not fit at the foot of its page: the same, and the picture stands at the head of the next
// Run: node scripts/harness/export-three-alike-live-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1400)}`}`); };

// words from one seed, so every run makes the same three documents
let seed = 11;
const rnd = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 16) % n; };
const WORDS = 'the harbour kept its own hours and nobody on the quay could say when the tide would turn again so the carts waited by the gate with their loads of salt while the keeper walked the wet stones and counted boats'.split(' ');
const words = (n) => Array.from({ length: n }, () => WORDS[rnd(WORDS.length)]).join(' ');
let mark = 0;
const tag = () => `Q${String((mark += 1)).padStart(3, '0')}`;
const para = () => `${tag()} ${words(16 + rnd(60))}.`;
const paras = (n) => Array.from({ length: n }, para).join('\n\n');
const verse = (stanzas, lines, long = 0) => Array.from({ length: stanzas }, () => Array.from({ length: lines }, () => `${tag()} ${words(long || 3 + rnd(5))}`).join('\n')).join('\n\n');
const table = (title, rows) => ['```figure:table ' + title, '| Port | Boats | Tons |', '| --- | --- | --- |', ...Array.from({ length: rows }, (_, i) => `| Berth ${i + 1} | ${3 + rnd(40)} | ${100 + rnd(900)} |`), '```'].join('\n');

const POEMS = { 'Poem 1': verse(14, 4), 'Poem 2': verse(3, 4), 'Poem 3': verse(2, 6, 17), 'Poem 4': verse(9, 6), 'Poem 5': verse(1, 5), Notes: paras(2), Acknowledgments: paras(1) };
const note = (n, words_) => `[^${n}]: ${words_}`;
const HEADING = ['Mira Aldous', 'Professor Quill', 'English 204', '26 December 2026'].join('\n');
const INTRO = `${para()}[^1]\n\n${paras(3)}\n\n${para()}[^2]\n\n${paras(2)}\n\n${note(1, 'Harbour board minutes, 4 May 1881.')}\n${note(2, `The second clerk's copy reads otherwise, and ${words(30)}.`)}`;
const BODY = `${paras(4)}\n\n${para()}[^1]\n\n${paras(4)}\n\n${note(1, 'Tide tables for the year, printed at the quay.')}`;
const SOURCES = [
  'Aldous, Mira. The Keeper’s Stones: A Short History of the Harbour Wall and of the Men and Women Who Mended It Each Spring. Quay Press, 1911.',
  'Bell, Rowan. “Salt and the Gate.” Northern Coast Review, vol. 12, no. 3, 1964, pp. 201–219.',
  'Crane, Ivo. Boats Counted. Lantern House, 1987.',
  'Harbour Board. Minutes of the Meetings, 1878–1884. County Record Office, box 7, folder 2, pages kept in the order the clerk wrote them and not renumbered since.',
  'Quill, Ada. “When the Tide Turns.” Journal of Coastal Trades, vol. 4, 1999, pp. 44–61.',
].join('\n');
const PAPER = [['Heading Block', HEADING], ['Introduction', INTRO], ['The Tide Tables', BODY], ['Works Cited', SOURCES]];
// what choosing MLA sets on each Page (reorg/docKinds.ts, SETUP.mla); its list of sources is the Bibliography template, as New makes it (reorg/docKindActs.ts)
const MLA = { margins: 'normal', lineSpacing: 2, size: 12, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
// the Report is the preset's own, made by New (reorg/docKinds.ts, 'report')
const REPORT_NAMES = ['Executive Summary', 'Introduction', 'Findings', 'Recommendations', 'Appendix'];
const SUMMARY = `${paras(3)}\n\n${table('Boats landed by berth', 6)}\n\n${paras(2)}`;
const INTRODUCTION = paras(5);
const FIND_PARAS = Array.from({ length: 14 }, para), FIND_AFTER = paras(3);
const RECS = `${paras(4)}\n\n- ${para()}\n- ${para()}\n- ${para()}\n\n${paras(4)}`;
const APPENDIX = `${paras(4)}\n\n${table('What each berth costs', 12)}\n\n${paras(3)}`;

// her words from a break to the end of that line of hers, and what kind of thing stands there
const fold = (s) => s.replace(/\[\^[^\]]*\]/g, '').replace(/^\s*(?:##+|#\.|[-*•◦▪]|\d+[.)])\s*/, '').replace(/\s+/g, ' ').trim();
const fromBreak = (text, o) => fold(text.slice(o).split('\n')[0]);
const kindAt = (text, o) => { const l = text.slice(o).split('\n')[0]; return l.startsWith('![') ? 'picture' : l.startsWith('```figure:table') ? 'table' : 'words'; };
const begins = (shown, want) => (want.length <= 16 ? shown === want || shown.startsWith(want) : shown.startsWith(want.slice(0, 16)));

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const tap = async (sel, wait = 800) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return hit; };
    // (a press as a hand makes it, for the menus her New button opens)
    const wake = async () => { for (const [x, y] of [[1330, 30], [1280, 14], [1230, 8]]) { await app.mouseMove(x, y); await sleep(60); } await sleep(700); };
    const press = async (q, wait = 900) => { await wake(); const p = await ev(`(() => { for (const e of document.querySelectorAll(${J(q)})) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), h = r.width > 3 ? document.elementFromPoint(x, y) : null; if (h && e.contains(h)) return { x, y }; } return null; })()`); if (!p) return false; await app.mouseMove(p.x - 20, p.y + 8); await sleep(50); await app.mouseMove(p.x, p.y); await sleep(90); await app.mouseDown(p.x, p.y); await sleep(90); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const entries = () => ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => ({ id: e.id, name: e.pageSettings?.name ?? '', projectId: e.projectId ?? null }))");

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 45000 });
    await ev("window.wrizoCreateJournalPage({ id: 'one', text: 'It was the first night.', createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-one', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/one'); null");
    await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-reorg-rail')", { label: 'her desk', timeout: 45000 }); await sleep(2500);

    // a document made by New, as a writer makes it: its Sections' ids by their names
    const madeBy = async (steps) => {
      const before = new Set((await entries()).map((e) => e.id));
      const done = [];
      for (const step of steps) done.push(await step());
      await sleep(1000);
      return { ok: done.every(Boolean), ids: Object.fromEntries((await entries()).filter((e) => !before.has(e.id)).map((e) => [e.name, e.id])) };
    };
    const docs = () => press('[data-category="reorg-docs"]'), fresh = () => press('.wz-one-new', 1200);

    // A: a Poetry Collection
    const poems = await madeBy([docs, fresh, () => press('[data-new-more="poem"]', 700), () => press('[data-new-list="poem"] [data-new-preset="poetry-collection"]', 2500)]);
    await ev("location.hash = '#/page/one'; null"); await sleep(1500);
    // C: a Report, found by its name among every kind
    const report = await madeBy([docs, fresh, () => press('[data-new-every]', 900), async () => { await ev("document.querySelector('[data-new-search]')?.focus(); null"); await app.typeKeys('Report'); await sleep(900); return true; }, () => press('[data-new-found] [data-new-preset="report"]', 2500)]);
    await ev("location.hash = '#/page/one'; null"); await sleep(1500);
    const poemIds = poems.ids, reportIds = report.ids;

    // their words; and B, a paper in MLA, with what choosing MLA sets
    const filled = [...Object.entries(POEMS).map(([n, text]) => [poemIds[n], text]), ...Object.entries({ 'Executive Summary': SUMMARY, Introduction: INTRODUCTION, Findings: FIND_PARAS.slice(0, 8).join('\n\n'), Recommendations: RECS, Appendix: APPENDIX }).map(([n, text]) => [reportIds[n], text])].filter(([id]) => id);
    await ev(`(() => { const W = window;
      ${J(filled)}.forEach(([id, text]) => { W.wrizoPatchEntry(id, { text }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
      const p = W.wrizoCreateProject('The Harbour Wall'), pid = p.id ?? p; W.wrizoPatchProject(pid, { docSettings: { menuType: 'paper', styleGuide: 'mla' } });
      ${J(PAPER.map(([n, text], i) => [`mla-${i}`, n, text]))}.forEach(([id, name, text], i) => { W.wrizoCreateJournalPage({ id, createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, text, pageType: 'manuscript' });
        W.wrizoPatchEntry(id, { orderIndex: i, pageSettings: { name, ...${J(MLA)}, ...(name === 'Works Cited' ? { template: 'bibliography' } : {}) } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
      return W.wrizoFlushNow(); })()`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry && !!window.wrizoFiles", { label: 'the three documents', timeout: 45000 });
    await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);

    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); return until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')`, id, 60000); };
    // the count under her Page, once it holds still
    const countOf = async (id) => {
      await go(id);
      await until(`!!window.wrizoPageBreaks && window.wrizoPageBreaks().id === ${J(id)}`, `the count of ${id}`, 60000);
      let last = null, now = null;
      for (let k = 0; k < 20; k += 1) { await sleep(900); now = await ev('(() => { const s = window.wrizoPageBreaks(); return { total: s.total, breaks: s.breaks }; })()'); if (last && J(last) === J(now)) break; last = now; }
      return now;
    };

    const W = '.wz-export';
    const openWindow = async () => { if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); } return until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'the window', 20000); };
    const closeWindow = async () => { for (let k = 0; k < 3 && await ev(`!!document.querySelector('${W}')`); k += 1) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(700); } };
    // a page of the window's PDF picture: her lines, top to bottom (the head and the foot left out; a raised note mark goes with its line), and its pictures
    const sheet = () => ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="pdf"]'); if (!s) return null;
      const tall = Number(s.getAttribute('viewBox').split(' ')[3]);
      const runs = [...s.querySelectorAll('text')].map((t) => ({ x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')), s: t.textContent })).filter((r) => r.y >= 60 && r.y <= tall - 60).sort((a, b) => a.y - b.y || a.x - b.x);
      const rows = []; for (const r of runs) { const row = rows[rows.length - 1]; if (row && r.y - row.y < 7) { row.runs.push(r); row.y = r.y; } else rows.push({ y: r.y, runs: [r] }); }
      return { lines: rows.map((row) => row.runs.sort((a, b) => a.x - b.x).map((r) => r.s).join('')), pictures: s.querySelectorAll('image').length, pager: document.querySelector('${W} [data-export-pager] span')?.textContent ?? null }; })()`);
    const save = async (kind, file) => {
      const has = `window.__blobs.some((b) => ${kind === 'pdf' ? "b.type === 'application/pdf'" : '/wordprocessingml/.test(b.type)'})`;
      await tap(`${W} [data-export-go]`, 400);
      if (!(await until(has, file, 45000)) || !FRAMES) return false;
      const b64 = await ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((b) => ${kind === 'pdf' ? "b.type === 'application/pdf'" : '/wordprocessingml/.test(b.type)'}).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); })()`);
      fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, file), Buffer.from(b64, 'base64')); return true;
    };
    // the window on This Project: the PDF page by page, then both files saved
    const filesOf = async (name) => {
      await openWindow();
      await tap(`${W} [data-export-way="pdf"] .wz-export-pick`, 900);
      if (await ev(`!!document.querySelector('${W} [data-export-scope-pick="project"]')`)) await tap(`${W} [data-export-scope-pick="project"]`, 1500);
      await openWindow();
      await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`, 'the pages', 45000); await sleep(1500);
      const pdf = [];
      for (let i = 0; i < 80; i += 1) {
        const p = await sheet(); if (!p) break;
        pdf.push(p);
        if (i === 0) await frame(`three-${name}-window`);
        const n = /(\d+)\D+(\d+)/.exec(p.pager ?? ''); if (!n || Number(n[1]) >= Number(n[2])) break;
        await tap(`${W} [data-export-pager] button:last-of-type`, 500);
      }
      await ev('window.__blobs = []; null');
      const gotPdf = await save('pdf', `three-${name}.pdf`);
      await openWindow();
      await tap(`${W} [data-export-way="docx"] .wz-export-pick`, 900);
      await openWindow();
      const gotWord = await save('docx', `three-${name}.docx`);
      await closeWindow();
      return { pdf, gotPdf, gotWord };
    };

    // her count against the PDF, and the sheet of pages beside the files
    const judge = (name, counts, texts, pdf, names) => {
      const total = counts[0]?.c?.total ?? null;
      const same = counts.length > 0 && counts.every((x) => x.c && x.c.total === total);
      const starts = counts.flatMap((x) => (x.c?.breaks ?? []).map((o) => ({ section: x.name, words: fromBreak(texts[x.name], o), kind: kindAt(texts[x.name], o) })));
      const tops = pdf.map((p) => fold(p.lines.find((l) => !names.includes(l.trim())) ?? ''));
      const fits = (p, i, s) => (s.kind === 'picture' ? p.pictures > 0 : s.kind === 'table' ? p.lines.slice(0, 3).join(' ').includes(s.words.replace(/^```figure:table\s*/, '').slice(0, 12)) : begins(tops[i], s.words));
      let at = 0; const missed = [], on = [];
      for (const s of starts) {
        let hit = -1;
        for (let k = at + 1; k < pdf.length; k += 1) if (fits(pdf[k], k, s)) { hit = k; break; }
        if (hit < 0) missed.push({ section: s.section, kind: s.kind, words: s.words.slice(0, 30) }); else { at = hit; on.push({ ...s, page: hit + 1 }); }
      }
      if (FRAMES) {
        fs.mkdirSync(FRAMES, { recursive: true });
        fs.writeFileSync(path.join(FRAMES, `three-${name}.txt`), [`the count under her Page: ${total}`, `the PDF's pages: ${pdf.length}`, ...pdf.map((p, i) => `page ${i + 1}: first "${(p.lines[0] ?? '').slice(0, 60)}" | last "${(p.lines[p.lines.length - 1] ?? '').slice(0, 60)}"${p.pictures ? ` | pictures ${p.pictures}` : ''}`)].join('\n'));
      }
      return { pass: same && total === pdf.length && total >= 3 && starts.length > 0 && missed.length === 0, got: { total, counts: counts.map((x) => x.c?.total ?? null), pdf: pdf.length, breaks: starts.length, missed: missed.slice(0, 4) }, on };
    };

    // TA1
    {
      const names = Object.keys(POEMS);
      const counts = [];
      for (const n of names) if (poemIds[n]) counts.push({ name: n, c: await countOf(poemIds[n]) });
      await go(poemIds['Poem 1']);
      // SUPERSEDED (Fable, Dec 26, 12:17 pm: her count counts what goes out, so the blank Title Page of a Doc with no name is on no page; the files are taken as the window opens). The old lines verbatim:
      //> await openWindow();
      //> for (let k = 0; k < 12; k += 1) { const box = `${W} [data-export-part] input:not(:checked)`; if (!(await ev(`!!document.querySelector(${J(box)})`))) break; await tap(box, 900); }
      const { pdf, gotPdf, gotWord } = await filesOf('poems');
      const v = judge('poems', counts, POEMS, pdf, [...names, 'Title Page', 'Table of Contents', 'Contents']);
      ok('TA1 a Poetry Collection: the count says the PDF\'s pages, and each of its breaks begins one', poems.ok && counts.length === names.length && gotPdf && gotWord && v.pass, { made: [poems.ok, Object.keys(poemIds)], files: [gotPdf, gotWord], ...v.got });
    }

    // TA2
    {
      const texts = Object.fromEntries(PAPER);
      const counts = [];
      for (let i = 1; i < PAPER.length; i += 1) counts.push({ name: PAPER[i][0], c: await countOf(`mla-${i}`) });
      await go('mla-1');
      const { pdf, gotPdf, gotWord } = await filesOf('paper');
      const v = judge('paper', counts, texts, pdf, PAPER.map(([n]) => n));
      ok('TA2 a paper in MLA with notes and a list of sources: the same', gotPdf && gotWord && v.pass, { files: [gotPdf, gotWord], ...v.got });
    }

    // TA3: a real picture, held on this device by the app's own file store (nothing reloads after this); paragraphs before it until it does not fit at the foot of its page
    {
      await ev("const realFetch = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : realFetch(u, o)); null");
      const added = await ev(`(async () => { const k = document.createElement('canvas'); k.width = 640; k.height = 400; const g = k.getContext('2d'); g.fillStyle = '#2C6E8F'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#E8C547'; g.fillRect(60, 250, 520, 90);
        const blob = await new Promise((r) => k.toBlob(r, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'harbour.png', { type: 'image/png' })); })()`);
      const fid = added && added.ok ? added.ref.replace(/^file:/, '') : '';
      const PICTURE = `![The harbour at dawn](file:${fid}){w=640 h=400 alt=A%20harbour%20at%20dawn}`;
      let findings = '', at = null, tried = [];
      const sid = reportIds['Executive Summary'], fnd = reportIds.Findings;
      for (let n = 3; n <= FIND_PARAS.length && at === null && sid && fnd; n += 1) {
        const text = [...FIND_PARAS.slice(0, n), PICTURE, FIND_AFTER].join('\n\n');
        await go(sid);
        await ev(`window.wrizoPatchEntry(${J(fnd)}, { text: ${J(text)} }); window.wrizoFlushNow(); null`);
        const c = await countOf(fnd);
        const o = text.indexOf(PICTURE);
        tried.push([n, c?.total, (c?.breaks ?? []).includes(o)]);
        if (fid && (c?.breaks ?? []).includes(o)) { findings = text; at = o; }
      }
      const texts = { 'Executive Summary': SUMMARY, Introduction: INTRODUCTION, Findings: findings, Recommendations: RECS, Appendix: APPENDIX };
      const counts = [];
      for (const n of REPORT_NAMES) if (reportIds[n]) counts.push({ name: n, c: await countOf(reportIds[n]) });
      await go(fnd);
      const { pdf, gotPdf, gotWord } = await filesOf('report');
      const v = judge('report', counts, texts, pdf, REPORT_NAMES);
      const picture = v.on.find((s) => s.kind === 'picture');
      ok('TA3 a Report with two tables and a picture at a page\'s foot: the same, and the picture heads the next page', report.ok && counts.length === REPORT_NAMES.length && at !== null && gotPdf && gotWord && v.pass && !!picture, { made: [report.ok, Object.keys(reportIds)], tried, files: [gotPdf, gotWord], picture: picture?.page ?? null, ...v.got });
    }
  });
} catch (e) { ok('the run ended', false, String(e?.stack ?? e).slice(0, 500)); }
console.log(`EXPORT-THREE-ALIKE-LIVE-DEC26 VERIFY: ${fails || count !== 3 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 3 ? 1 : 0;
