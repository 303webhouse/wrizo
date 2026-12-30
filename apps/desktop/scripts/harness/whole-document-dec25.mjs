// THE WHOLE DOCUMENT, SET AS SHE WANTS IT, IN THE EXPORT WINDOW (Fable, Dec 25; Nick, 10:12 pm; reorg/ExportFormat.tsx, reorg/docFormat.ts). What she picks is laid over the whole file; her Pages are not touched and nothing is kept.
//   W1  the group stands in the Page's window for Word, the PDF, a web page and an e-book, not for Markdown nor as a Submission, and its rows say what the document has: a book's chapters on, an essay's off
//   W2  a font and a size: every Section of the Word file has them, two Sections that had their own among them
//   W3  a new page for each Section, off in a book and on in an essay: the breaks in the Word file, and the pages said at the window's head
//   W4  centred names, and the file's title with them; no names: none is printed
//   W5  put back: the file is the one it was, part for part
//   W6  This Project: the same group with the paper's own rows; each Page begins on fresh paper until she says not (a book's chapters keep theirs); a font and narrow margins reach the file
//   W8  the PDF: its row says the face it has, its list only the faces a PDF can hold, one picked draws it; a font from her own computer is said to stay behind
//   W9  a web page and an e-book: before she picks, Georgia and the reader's own; her font and its letters go in both files
//   W10 the list of fonts by keys: a letter goes to the next name that begins with it, the arrows move, Escape shuts the list alone and the keyboard is back on its button
//   W7  nothing is kept: her Pages' records are the same to the letter, and the window opened again shows what the document has
// (justified lines, first lines and centred names in the files are the writers': export-whole-document's own checks)
// Run: node scripts/harness/whole-document-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
// a part of a zip, read from its own header
const partOf = (buf, name) => { for (let at = buf.indexOf('PK\u0003\u0004', 0, 'latin1'); at >= 0; at = buf.indexOf('PK\u0003\u0004', at + 4, 'latin1')) { const n = buf.readUInt16LE(at + 26), x = buf.readUInt16LE(at + 28); if (buf.toString('utf8', at + 30, at + 30 + n) !== name) continue; const size = buf.readUInt32LE(at + 18), data = buf.subarray(at + 30 + n + x, at + 30 + n + x + size); return (buf.readUInt16LE(at + 8) === 8 ? zlib.inflateRawSync(data) : data).toString('utf8'); } return ''; };
const PARA = 'The tide came in under the door and Maren counted the hulls again, nine in and one out, and wrote the number down in the book.';
const TEXT = (k) => Array.from({ length: 4 }, (_, i) => `(${k}.${i}) ${PARA}`).join('\\n\\n');
try {
// SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it): Export is asked by its own key, Ctrl + Shift + E, where the top row's button was pressed
const byExportKey = async (app, wait = 1500) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'E', code: 'KeyE', windowsVirtualKeyCode: 69, nativeVirtualKeyCode: 69, modifiers: 10 }); await new Promise((r) => setTimeout(r, wait)); return app.evalJs("!!document.querySelector('[data-export-window]')"); };

  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1920, 970); await ev("location.hash = '#/'; true"); await sleep(200);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', 'machina'); true");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    // a novel of three chapters (the second in a face of its own), an essay of two Sections, both in one Project
    await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', shelf = W.wrizoCreateDrawer('The Salt Road');
      const set = (key, title, names) => { const pr = W.wrizoCreateProject(title); W.wrizoSetProjectDrawer?.(pr.id, shelf?.id ?? shelf); names.forEach((n, i) => { const id = key + i; W.wrizoCreateJournalPage({ id, text: '${TEXT('T')}'.replaceAll('(T.', '(' + n.slice(0, 9) + '.'), createdAt: now, source: 'page', origin: 'project', projectId: pr.id, orderIndex: i, pageType: 'manuscript' }); const e = W.wrizoPatchEntry(id, {}); W.wrizoPatchEntry(id, { pageSettings: { ...(e.pageSettings || {}), name: n, ...(key === 'nov' && i === 1 ? { face: { name: 'Lora', source: 'bundled', generic: 'serif', fallback: 'serif' }, size: 14 } : {}) } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }); return pr.id; };
      set('nov', 'Low Water', ['Chapter 1', 'Chapter 2', 'Chapter 3']); set('ess', 'On Tides', ['The Question', 'What It Asks']); W.wrizoFlushNow(); return true; })()`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'whole-')); await app.enableDownloads(dir);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
    //> const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000); await sleep(1500); await ev("document.querySelector('.reorg-top-export')?.click(); true"); await soft("!!document.querySelector('[data-export-window]')"); await sleep(900); };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000); await sleep(1500); await byExportKey(app, 200); await soft("!!document.querySelector('[data-export-window]')"); await sleep(900); };
    const shut = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(600); };
    const press = async (q, wait = 350) => { const did = await ev(`(() => { const e = document.querySelector(${J(q)}); e?.scrollIntoView({ block: 'nearest' }); e?.click(); return !!e; })()`); await sleep(wait); return did; };
    const row = (name, pick) => press(`[data-format-row="${name}"] [data-format-pick="${pick}"]`);
    const face = async (name) => (await press('[data-format-face]')) && press(`[data-format-faces] [data-format-pick="${name}"]`);
    const now = () => ev("(() => { const g = document.querySelector('[data-export-format]'); if (!g) return null; const on = (n) => g.querySelector(`[data-format-row=\"${n}\"] [aria-checked=\"true\"]`)?.dataset.formatPick; return { face: g.querySelector('[data-format-face] span').textContent, size: g.querySelector('#wz-export-size').value, align: on('align'), paras: on('paras'), names: on('names'), fresh: g.querySelector('[data-switch=\"formatFresh\"]')?.getAttribute('aria-checked') === 'true', back: !!g.querySelector('[data-format-back]') }; })()");
    const pages = async (want) => { const f = () => ev("+(document.querySelector('.wz-export-sum')?.innerText.match(/(\\d+) PAGES?/i)?.[1] ?? 0)"); let got = await f(); for (let i = 0; i < 16 && got !== want; i += 1) { await sleep(250); got = await f(); } return got; };
    const word = async () => { const before = new Set(fs.readdirSync(dir)); await press('[data-export-go]', 400); let made; for (let i = 0; i < 40 && !made; i += 1) { made = fs.readdirSync(dir).find((n) => !before.has(n) && /\.docx$/.test(n)); await sleep(150); } if (!made) return null; await sleep(300); const f = path.join(dir, made), x = partOf(fs.readFileSync(f), 'word/document.xml'); fs.renameSync(f, path.join(dir, `read-${before.size}`)); return x; };
    // (a heading keeps a size of its own, never smaller than her words: store/proseDocx.ts)
    const HEAD = /<w:pStyle w:val="(Heading|Title)/, paras = (x) => x.split('</w:p>');
    const read = (x) => x && { faces: [...new Set([...x.matchAll(/w:ascii="([^"]+)"/g)].map((m) => m[1]))].sort(), sizes: [...new Set(paras(x).filter((q) => !HEAD.test(q)).flatMap((q) => [...q.matchAll(/<w:sz w:val="(\d+)"/g)].map((m) => m[1])))].sort(), centred: paras(x).filter((q) => HEAD.test(q) && /<w:jc w:val="center"/.test(q)).length, breaks: (x.match(/<w:pageBreakBefore\/>/g) || []).length, chapters: (x.match(/>Chapter \d</g) || []).length, margins: [...new Set([...x.matchAll(/<w:pgMar[^>]*w:left="(\d+)"/g)].map((m) => m[1]))] };
    const records = () => ev("JSON.stringify(['nov0', 'nov1', 'nov2', 'ess0', 'ess1'].map((id) => { const e = window.wrizoPatchEntry(id, {}); return [e.id, e.text, e.pageSettings]; }))");

    const kept = await records();
    await open('nov0'); const novel = await now(), first = await word(), was = read(first), pg = await pages(3);
    await press('[data-switch="exportSubmission"]'); const ms = await now(); await press('[data-switch="exportSubmission"]');
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: '5', code: 'Digit5', windowsVirtualKeyCode: 53, text: type === 'rawKeyDown' ? '5' : undefined }); await sleep(500); const md = await now(); await press('.wz-export-pick', 500);
    await shut(); await open('ess0'); const essay = await now(); await shut();
    ok('W1 the group stands for Word, not for Markdown nor a Submission; a book says its chapters begin pages, an essay not, and two faces read as mixed', !!novel && novel.fresh && novel.face !== 'Lora' && !novel.back && ms === null && md === null && !!essay && !essay.fresh && essay.align === 'left' && essay.paras === 'space' && essay.names === 'left', { novel, ms, md, essay });

    await open('nov0'); const picked = [await face('EB Garamond'), await press('[data-format-size="up"]')]; await ev("(() => { const i = document.querySelector('#wz-export-size'); i.focus(); i.select(); return true; })()"); await app.typeKeys('13'); await ev("document.querySelector('#wz-export-size').blur(); true"); await sleep(300);
    const set2 = await now(), w2 = read(await word());
    ok('W2 the font and the size are on every Section, the one with its own among them', picked.every(Boolean) && set2.face === 'EB Garamond' && set2.size === '13' && J(w2.faces) === '["EB Garamond"]' && J(w2.sizes) === '["26"]' && was.faces.includes('Lora'), { picked, set2, w2, was });
    await press('[data-switch="formatFresh"]'); const run = await pages(2), w3 = read(await word());
    await row('names', 'center'); const mid = read(await word()); await row('names', 'none'); const w4 = read(await word());
    await press('[data-format-back]'); const again = await word(), nowBack = await now(); await shut();
    await open('ess0'); const e0 = read(await word()), p0 = await pages(1); await press('[data-switch="formatFresh"]'); const e1 = read(await word()), p1 = await pages(2); await shut();
    ok('W3 new pages: off in the book its chapters run on, on in the essay each Section begins one, and the pages said follow', was.breaks === 2 && pg === 3 && w3.breaks === 0 && run < 3 && e0.breaks === 0 && p0 === 1 && e1.breaks === 1 && p1 === 2, { was, pg, w3, run, e0, p0, e1, p1 });
    ok('W4 the names centred, the file\'s title with them; no names: none is printed', was.chapters === 3 && w3.chapters === 3 && was.centred === 0 && mid.chapters === 3 && mid.centred === 4 && w4.chapters === 0, { was: [was.chapters, was.centred], mid: [mid.chapters, mid.centred], w4: w4.chapters });
    ok('W5 put back, the file is the one it was, to the letter', !!first && again === first && !nowBack.back && nowBack.fresh, { same: again === first, nowBack });

    await open('nov0'); const inside = await press('[data-export-scope="project"], [data-scope-pick="project"]', 1200) || await ev("(() => { const b = [...document.querySelectorAll('.wz-export-scope button')].find((x) => /project/i.test(x.textContent)); b?.click(); return !!b; })()"); await sleep(1000);
    const proj = await now(), j0 = read(await word()); const did = [await face('Lora'), await row('margins', 'narrow'), await press('[data-switch="formatFresh"]')]; const j1 = read(await word()); await shut();
    ok('W6 This Project has the group with the paper\'s own rows: its Pages begin on fresh paper, and run on where she says so; a font and narrow margins reach the one file', inside && !!proj && did.every(Boolean) && J(j1.faces) === '["Lora"]' && J(j1.margins) === '["985"]' && !j0.margins.includes('985') && proj.fresh && j0.breaks === 4 && j1.breaks === 3, { inside, proj, did, j0, j1 });
    await open('nov0'); const after = await now(); await shut();
    await open('ess0'); await press('[data-export-way="pdf"] .wz-export-pick', 1200); const pd = await now(), pick = async (n) => { await press('[data-format-face]'); const l = await ev("[...document.querySelectorAll('[data-format-faces] button')].map((b) => b.textContent)"); await press(`[data-format-faces] [data-format-pick="${n}"]`); return l; };
    const list = await pick('EB Garamond'); const drawn = await app.waitFor("[...document.querySelectorAll('[data-export-sheet=\"pdf\"] text')].some((t) => /eb-garamond/.test(getComputedStyle(t).fontFamily))", { label: 'the picture in EB Garamond', timeout: 15000 }).then(() => true, () => false); await shut();
    await ev("(() => { window.wrizoCreateJournalPage({ id: 'own', text: 'The tide had gone out.', createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoPatchEntry('own', { pageSettings: { name: 'Own', face: { name: 'Papyrus', generic: 'serif', source: 'device' } } }); return true; })()");
    await open('own'); const doc1 = await now(), said = () => ev("document.querySelector('[data-format-lacks]')?.textContent ?? null"), s1 = await said(); await press('[data-export-way="pdf"] .wz-export-pick', 1200); const pdf1 = await now(), s2 = await said(); await shut();
    // SUCCESSOR (Dec 26, EXPORT in L124: with nothing picked a PDF is in Times New Roman, her plain face). As it stood, verbatim:
    //> ok('W8 the PDF says the face it has and lists only what a PDF can hold; one picked draws it; a font from her own computer is said to stay behind', pd?.face === 'Courier Prime' && pd.size === '12' && list.length >= 11 && list.includes('Courier Prime') && drawn && doc1?.face === 'Papyrus' && s1 === null && pdf1?.face === 'Times New Roman' && /Papyrus/.test(s2 ?? ''), { pd, list, drawn, doc1, s1, pdf1, s2 });
    ok('W8 the PDF says the face it has and lists only what a PDF can hold; one picked draws it; a font from her own computer is said to stay behind', pd?.face === 'Times New Roman' && pd.size === '12' && list.length >= 11 && list.includes('Courier Prime') && drawn && doc1?.face === 'Papyrus' && s1 === null && pdf1?.face === 'Times New Roman' && /Papyrus/.test(s2 ?? ''), { pd, list, drawn, doc1, s1, pdf1, s2 });
    const fileOf = async (ext) => { const before = new Set(fs.readdirSync(dir)); await press('[data-export-go]', 400); let made; for (let i = 0; i < 60 && !made; i += 1) { made = fs.readdirSync(dir).find((n) => !before.has(n) && n.endsWith(ext)); await sleep(150); } if (!made) return null; await sleep(300); const f = path.join(dir, made), b = fs.readFileSync(f); fs.renameSync(f, path.join(dir, `read-${before.size}`)); return b; };
    await open('nov0'); await press('[data-export-way="html"] .wz-export-pick', 900); const h0 = await now(); const plain = (await fileOf('.html'))?.toString('utf8') ?? ''; await pick('EB Garamond'); const h1 = (await fileOf('.html'))?.toString('utf8') ?? '';
    await press('[data-export-way="epub"] .wz-export-pick', 900); const b1 = await now(), epub = await fileOf('.epub'), css = epub ? partOf(epub, 'EPUB/style.css') : ''; await press('[data-format-back]'); const b0 = await now(); await shut();
    ok('W9 a web page is in Georgia and an e-book as its reader has it until she picks; then her font and its letters go in both files', h0?.face === 'Georgia' && plain.includes('Chapter 1') && !/EB Garamond/.test(plain) && /@font-face\{font-family:'EB Garamond'/.test(h1) && /<div style="font-family:'EB Garamond'/.test(h1) && b1?.face === 'EB Garamond' && /@font-face\{font-family:'EB Garamond'/.test(css) && /body\{font-family:'EB Garamond'/.test(css) && b0?.face !== 'EB Garamond' && !b0.back, { h0, plain: plain.length, h1: h1.length, b1, css: css.slice(-200), b0 });
    const typed = async (k) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code: k.length === 1 ? `Key${k.toUpperCase()}` : k, windowsVirtualKeyCode: k.length === 1 ? k.toUpperCase().charCodeAt(0) : { ArrowDown: 40, Escape: 27 }[k] }); await sleep(160); return ev("document.activeElement?.textContent ?? null"); };
    await open('ess0'); await press('[data-format-face]'); const walk = [await typed('l'), await typed('t'), await typed('t'), await typed('ArrowDown')]; await typed('Escape');
    const home = await ev("({ list: !!document.querySelector('[data-format-faces]'), window: !!document.querySelector('[data-export-window]'), on: !!document.activeElement?.matches?.('[data-format-face]') })"); await shut();
    ok('W10 a letter goes to the next name that begins with it, the arrows move, Escape shuts the list alone', J(walk) === J(['Lora', 'Times New Roman', 'Titillium Web', 'Atkinson Hyperlegible']) && !home.list && home.window && home.on, { walk, home });
    const end = await records();
    ok('W7 nothing is kept: her Pages are the same to the letter, and the window opened again shows what the document has', end === kept && J(after) === J(novel), { same: end === kept, after, novel });
  });
} catch (e) { fails += 1; console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`); }
const EXPECTED = 10, pass = !fails && count === EXPECTED;
console.log(pass ? `\nWHOLE-DOCUMENT-DEC25 VERIFY: PASS (${count} checks)` : `\nWHOLE-DOCUMENT-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
