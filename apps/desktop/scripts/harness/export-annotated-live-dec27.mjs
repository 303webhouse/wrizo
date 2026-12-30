// ANNOTATED BIBLIOGRAPHY, IN THE WINDOW (EXPORT, L131; Fable, Dec 27, 5:30: "the source hanging, its note set in under it"). The files themselves: export-annotated-unit-dec27.mjs.
//   AL1  PDF: on the sheet, a citation's next line stands half an inch in from its first, and its note an inch in
//   AL2  Word: the window's sheet hangs the citation and sets the note in under it
//   AL3  the count: Word's sheets, counted as her Page is, are as many as the PDF's
// Run: node scripts/harness/export-annotated-live-dec27.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const CITE = (n) => `Ortega${n}, Lucia, and Benjamin Ashworth. "Towns That Came Back: A Decade of Rebuilding After the River Floods." Journal of Civic Recovery, vol. ${n}, 2024, pp. 201-229.`;
const NOTE = `This study follows six towns for ten years. ${'It weighs what the neighbors did first and what the agencies did later, with care for each street it names. '.repeat(11)}`.trim();

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const W = '[data-export-window]';
    const press = async (sel, wait = 800) => { const there = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return there; };
    const way = (w) => press(`${W} [data-export-way="${w}"] .wz-export-pick`, 3000);
    const pages = () => ev(`(() => { const m = /(\\d+) Pages?/.exec(document.querySelector('${W} .wz-export-sum')?.textContent ?? ''); return m ? Number(m[1]) : null; })()`);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `annotated-${name}.png`), Buffer.from(data, 'base64')); };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The River'), b = W.wrizoCreateBinder('Towns After the Flood', 'essay', d.id, 'academic');
      ${J([0, 1, 2, 3, 4, 5])}.forEach((i) => { W.wrizoCreateJournalPage({ id: 's' + i, createdAt: '2026-12-27T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: b.id, orderIndex: i, pageType: 'manuscript', text: ${J([1, 2, 3, 4, 5, 6].map((n) => `${CITE(n)}\n\n${NOTE}`))}[i] }); W.wrizoPatchEntry('s' + i, { pageSettings: { name: 'Source ' + (i + 1) } }); });
      W.wrizoDocSettings.set('s0', { styleGuide: 'mla' }); return W.wrizoFlushNow(); })()`);
    await ev(`location.hash = '#/page/s0'; null`);
    await until("location.hash.includes('/page/s0') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000);
    await sleep(1500);
    await app.keyCombo('e', { shift: true }); await sleep(900);
    const up = await until(`!!document.querySelector('${W} [data-export-way]')`, 'the window', 15000);

    await way('pdf');
    await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`, 'the PDF pages', 30000);
    await sleep(1000);
    // the sheet's lines, top down, each by its leftmost x
    const lines = await ev(`(() => { const t = [...document.querySelectorAll('${W} [data-export-sheet="pdf"] text')], by = new Map(); for (const e of t) { const y = Math.round(Number(e.getAttribute('y'))), x = Number(e.getAttribute('x')); const o = by.get(y) ?? { y, x: Infinity, s: '' }; o.x = Math.min(o.x, x); o.s += e.textContent + ' '; by.set(y, o); } return [...by.values()].sort((a, b) => a.y - b.y).map((o) => [Math.round(o.x), o.s.replace(/\\s+/g, ' ').slice(0, 40)]); })()`);
    const at = (w) => lines.findIndex((l) => l[1].includes(w));
    const c = at('Ortega1'), n = at('This study'), x0 = lines[c]?.[0];
    const pdfCount = await pages();
    await frame('pdf-2560');
    ok('AL1  PDF: the citation\'s next line half an inch in, its note an inch in', up && c >= 0 && n > c + 1 && lines[c + 1][0] - x0 === 36 && lines[n][0] - x0 === 72 && lines[n + 1][0] - x0 === 72, { c, n, x: lines.slice(Math.max(0, c), n + 3) });

    await way('docx');
    await until(`!!document.querySelector('${W} [data-export-sheet="docx"]')`, 'the Word sheet', 30000);
    await sleep(2500);
    const sheet = await ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="docx"]'); if (!s) return null; const p = [...s.querySelectorAll('p')]; const of = (w) => { const e = p.find((x) => x.textContent.includes(w)); if (!e) return null; const cs = getComputedStyle(e); return { ml: parseFloat(cs.marginLeft), ti: parseFloat(cs.textIndent) }; }; return { cite: of('Ortega1'), note: of('This study') }; })()`);
    const wordCount = await pages();
    await frame('word-2560');
    ok('AL2  Word: the sheet hangs the citation and sets the note in under it', !!sheet?.cite && !!sheet?.note && sheet.cite.ti < 0 && Math.abs(sheet.cite.ml + sheet.cite.ti) < 0.5 && sheet.note.ml > sheet.cite.ml * 1.5, sheet);
    ok('AL3  Word\'s sheets, counted as her Page is, are as many as the PDF\'s', pdfCount !== null && pdfCount >= 4 && wordCount === pdfCount, { pdfCount, wordCount });
    await app.emulateDpr(1, 1366, 768); await sleep(1500);
    await frame('word-1366');
    await way('pdf');
    await sleep(1500);
    await frame('pdf-1366');
  });
} catch (e) {
  console.log(`FAIL  ${e && e.stack ? e.stack : e}`);
  fails += 1;
}
console.log(fails || count !== 3 ? `\nEXPORT-ANNOTATED-LIVE-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (3 expected)` : `\nEXPORT-ANNOTATED-LIVE-DEC27 VERIFY: PASS ${count}/3`);
process.exit(fails || count !== 3 ? 1 : 0);
