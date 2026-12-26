// A BOOK SENT OUT IN FULL, BY THIS PROJECT (Fable, Dec 26, for L127: "three Pages of chapters, a map, a Copyright, one Word file, one PDF, one e-book. What a printer or a reader would send back").
// A Project of four Pages: its front matter (a Title Page, Copyright, a Dedication, a Table of Contents, a Map) and three Pages of chapters. It is sent out by the window's own arrows, at Letter and
// at 6 x 9, and as an e-book with a cover and her name. The files are written beside the run's pictures, to be read as a printer and a reader would read them.
//   BO1  the five files are written
//   BO2  no page, paragraph or file of a Page's own name ("Front Matter"): Copyright stands on the back of the Title Page
//   BO3  the title stands about 40% down its page, as her Title Page is drawn: PDF and Word, and the e-book lowers it too
//   BO4  Word's Contents gives each line its page, the page the PDF's Contents gives it
//   BO5  with Page Numbers off a Contents that gives pages is said beside the switch; turned on, the line goes and the chapter carries its number; Title Page, Copyright and Dedication none
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-26T07:00:00.000Z';
const AUTHOR = 'Rosa Vell', TITLE = 'The Salt Road';

// ten paragraphs of hers, each chapter opening on its own and running through them: long ones, short talk, a break between scenes, italics, a dash, curly marks
const PARAS = [
  'They left Varn at dusk and steered for Tern Light, the sail patched twice over and the water the colour of slate. Ilse held the tiller and said nothing for an hour, which was how she said most things.',
  'The road had carried salt for three hundred years before anyone thought to draw it. It ran from the pans at Orsund across the flats and up into the hill towns, and every town along it kept a tally on a stick: one notch for a cart, two for a cart that did not come back.',
  '“You’re certain about the tide?” her brother asked.',
  '“No,” said Ilse. “I’m certain about the harbourmaster, and he was certain about the tide.”',
  'By morning the lamp on *Tern Light* had gone out, which meant either that the keeper had slept or that the keeper had left, and in that country the second was far more common than the first—people left the way weather leaves, without much warning and with a good deal of mess behind them.',
  'She counted the sacks again. There were forty-one, and there should have been forty-two.',
  'Her mother used to say that a tally is only a promise somebody made to a stick. Ilse had thought it a foolish saying until the winter the Orsund carts stopped, and the hill towns found they had nothing but sticks.',
  '“Forty-one,” she said again, louder, and this time her brother came to look.',
  'The harbour at Calder was smaller than she remembered it, and it smelled of tar, fish, and wet rope. A boy sold roasted chestnuts from a tin drum; a woman in a yellow scarf argued with a gull as though the gull owed her money, and perhaps it did.',
  'At the customs shed they were made to wait, and then to wait again, and at the end of the second waiting a clerk with ink on both thumbs told them that the salt could not be landed without a paper that only the harbourmaster at Varn could sign.',
];
const chapter = (n) => {
  const out = [];
  for (let i = 0; i < 34; i += 1) out.push(PARAS[(i * 3 + n) % PARAS.length]);
  out.splice(14, 0, '* * *');
  return [`Chapter ${n} begins on a morning with no wind at all.`, ...out].join('\n\n');
};
const TP = ['>> ', '', `>< ${TITLE}`, '>< by', `>< ${AUTHOR}`].join('\n');
const COPY = `Copyright © 2026 ${AUTHOR}\nAll rights reserved.\n\nNo part of this book may be reproduced without the author’s written permission.\n\nFirst edition`;
const place = (id, name, x, y, z) => ({ id, kind: 'text', x, y, w: 0.08, h: 0.04, z, cardKind: 'studio-place', text: name });
const BOXES = [
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: land.hold(land.roll('coast', 9)), at: '2026-04-01T00:00:00.000Z' } },
  place('varn', 'Varn', 0.62, 0.3, 1), place('tern', 'Tern Light', 0.75, 0.22, 2), place('calder', 'Calder', 0.45, 0.18, 3),
];

/** A stored zip's files, by name, as bytes. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
/** Each page of the app's own PDF (store/pdfWriter.ts: uncompressed, one Td and Tj a run): its height and its lines from the top, as words. */
function pdfPages(b) {
  const s = b.toString('latin1'), objs = new Map();
  for (const m of s.matchAll(/(\d+) 0 obj\n/g)) {
    const at = m.index + m[0].length, h = s.slice(at, at + 4000).match(/^<<([\s\S]*?)>>\nstream\n/);
    if (h) objs.set(Number(m[1]), { d: h[1], st: b.subarray(at + h[0].length, at + h[0].length + Number(h[1].match(/\/Length (\d+)/)[1])) });
    else objs.set(Number(m[1]), { d: s.slice(at, s.indexOf('\nendobj', at)) });
  }
  const of = (d, key) => objs.get(Number(d.match(new RegExp(`/${key} (\\d+) 0 R`))[1]));
  const tree = [...objs.values()].find((o) => /\/Type \/Pages\b/.test(o.d));
  const kids = [...tree.d.match(/\/Kids \[([^\]]*)\]/)[1].matchAll(/(\d+) 0 R/g)].map((m) => objs.get(Number(m[1])));
  const maps = new Map();
  const mapOf = (n) => { if (!maps.has(n)) maps.set(n, new Map([...of(objs.get(n).d, 'ToUnicode').st.toString('latin1').matchAll(/<([0-9A-Fa-f]{4})> <([0-9A-Fa-f]+)>/g)].map((p) => [p[1].toUpperCase(), String.fromCharCode(...p[2].match(/.{4}/g).map((h) => parseInt(h, 16)))]))); return maps.get(n); };
  return kids.map((page) => {
    const fonts = new Map([...(page.d.match(/\/Font << ([\s\S]*?) >>/)?.[1] ?? '').matchAll(/\/F(\d+) (\d+) 0 R/g)].map((m) => [m[1], Number(m[2])]));
    const rows = new Map();
    for (const m of of(page.d, 'Contents').st.toString('latin1').matchAll(/BT \/F(\d+) [\d.]+ Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-Fa-f]*)> Tj ET/g)) {
      const map = mapOf(fonts.get(m[1])), y = Number(m[3]);
      if (!rows.has(y)) rows.set(y, []);
      rows.get(y).push([Number(m[2]), (m[4].match(/.{4}/g) ?? []).map((g) => map.get(g.toUpperCase()) ?? '?').join('')]);
    }
    return { h: Number(page.d.match(/\/MediaBox \[0 0 [\d.]+ ([\d.]+)\]/)[1]), lines: [...rows].sort((a, c) => c[0] - a[0]).map(([y, r]) => ({ y, text: r.sort((a, c) => a[0] - c[0]).map((x) => x[1]).join('') })) };
  });
}
/** The PDF's Contents: each line's name and page. */
const pdfContents = (pages) => Object.fromEntries((pages.find((p) => p.lines.some((l) => l.text === 'Table of Contents'))?.lines ?? []).map((l) => l.text.match(/^(.*?)\s*\.{3,}\s*(\d+)$/)).filter(Boolean).map((m) => [m[1].trim(), Number(m[2])]));
/** Word's paragraphs, each with its words, its space above (twips) and whether its section ends there. */
const paragraphs = (xml) => Array.from(xml.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g), (m) => ({ words: Array.from(m[1].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (t) => t[1]), before: Number(m[1].match(/<w:spacing [^>]*w:before="(\d+)"/)?.[1] ?? 0), ends: m[1].includes('<w:sectPr') }));
const wordContents = (ps) => Object.fromEntries(ps.filter((p) => p.words.length === 2 && /^\d+$/.test(p.words[1])).map((p) => [p.words[0], Number(p.words[1])]));

const save = (name, buf) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), buf); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); save(`${name}.png`, Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer(${J(TITLE)});
      const doc = (title) => { const p = W.wrizoCreateBinder(title, 'book', d.id); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'story' } }); return p.id; };
      let n = 0; const mk = (pid, id, name, text, extra) => { n += 1; W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:' + String(n).padStart(2, '0') + '.000Z', origin: 'project', source: 'page', projectId: pid, orderIndex: n, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name, ...(extra || {}) } }); };
      const front = doc('Front Matter');
      mk(front, 'fm-title', 'Title Page', ${J(TP)}, { template: 'title' });
      mk(front, 'fm-copy', 'Copyright', ${J(COPY)});
      mk(front, 'fm-ded', 'Dedication', 'For Maren, who kept the tally.');
      mk(front, 'fm-toc', 'Table of Contents', '');
      mk(front, 'fm-map', 'Map', '', { builds: { kind: 'map', board: { id: 'chart', at: ${J(AT)} } } });
      W.wrizoCreateJournalPage({ id: 'chart', pageType: 'board', text: 'Map', boxes: ${J(BOXES)}, createdAt: '2026-12-26T00:00:59.000Z', origin: 'project', source: 'page', projectId: front, orderIndex: 59 });
      mk(doc('Chapter One'), 'c1', 'Chapter One', ${J(chapter(1))});
      mk(doc('Chapter Two'), 'c2', 'Chapter Two', ${J(chapter(2))});
      mk(doc('Chapter Three'), 'c3', 'Chapter Three', ${J(chapter(3))});
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    await ev("localStorage.setItem('wrizo-mode-page-c1', 'drafting'); location.hash = '#/page/c1'; null");
    await until("location.hash.includes('/page/c1') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(2000);
    await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);

    const W = '[data-export-window]';
    await app.keyCombo('e', { shift: true }); await sleep(900);
    await until(`!!document.querySelector('${W} [data-export-scope-pick="project"]')`, 'This Project', 15000);
    await press(`${W} [data-export-scope-pick="project"]`, 1800);
    const way = async (w) => { await press(`${W} [data-export-way="${w}"] .wz-export-pick`, 800); return until(`!!document.querySelector('${W} [data-export-go]')`, w, 15000); };
    const said = () => ev(`(() => { const w = document.querySelector('${W}'); return w ? { head: w.querySelector('header')?.textContent.replace(/\\s+/g, ' ').trim().slice(0, 200) ?? null, pager: w.querySelector('[data-export-pager] span')?.textContent ?? null, before: [...w.querySelectorAll('[data-bx-line]')].map((l) => l.textContent.replace(/\\s+/g, ' ').trim()), pages: [...w.querySelectorAll('[data-export-page]')].map((l) => l.textContent.replace(/\\s+/g, ' ').trim()) } : null; })()`);
    const out = async (w, type, name) => {
      await ev('window.__blobs.length = 0; null');
      await press(`${W} [data-export-go]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.size > 2000 && b.type.includes(${J(type)}))`, `${name} written`, 60000))) return 0;
      const got = await ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((b) => b.type.includes(${J(type)})).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
      const buf = Buffer.from(got || '', 'base64'); save(name, buf); files[name] = buf; return buf.length;
    };
    const files = {};
    const pick = async (s) => { await press(`${W} [data-format-paper]`, 600); await press(`${W} [data-format-papers] [data-format-pick="${s}"]`, 1500); };

    const made = {};
    await way('pdf'); await sleep(2500);
    made.said = await said(); await frame('out-window-pdf-letter');
    made.letterPdf = await out('pdf', 'pdf', 'book-letter.pdf');
    await way('docx'); made.letterDocx = await out('docx', 'wordprocessingml', 'book-letter.docx');
    await way('pdf'); await pick('6x9'); await sleep(3000);
    made.said69 = await said(); await frame('out-window-pdf-6x9');
    made.pdf69 = await out('pdf', 'pdf', 'book-6x9.pdf');
    await way('docx'); await sleep(1500); await frame('out-window-docx-6x9');
    made.docx69 = await out('docx', 'wordprocessingml', 'book-6x9.docx');
    await way('epub'); await sleep(1200);
    // her cover, chosen as a file is chosen
    await ev(`(async () => { const c = document.createElement('canvas'); c.width = 1600; c.height = 2560; const g = c.getContext('2d'); g.fillStyle = '#1F3A45'; g.fillRect(0, 0, 1600, 2560); g.fillStyle = '#E8E0CC'; g.font = '150px serif'; g.textAlign = 'center'; g.fillText(${J(TITLE)}, 800, 900); g.fillText(${J(AUTHOR)}, 800, 2200);
      const b = await new Promise((r) => c.toBlob(r, 'image/png')); const i = document.querySelector('${W} [data-export-cover-file]'); if (!i) return false; const dt = new DataTransfer(); dt.items.add(new File([b], 'cover.png', { type: 'image/png' })); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await sleep(2500);
    made.author = await ev(`document.querySelector('${W} [data-export-author]')?.value ?? null`);
    made.saidEpub = await said(); await frame('out-window-epub');
    made.epub = await out('epub', 'epub', 'book.epub');
    console.log(`WHAT THE WINDOW SAID: ${J(made)}`);
    ok('BO1 the five files are written by This Project: PDF and Word at Letter and at 6 x 9, and an e-book with a cover', made.letterPdf > 2000 && made.letterDocx > 2000 && made.pdf69 > 2000 && made.docx69 > 2000 && made.epub > 2000, made);
    const pdfs = { letter: pdfPages(files['book-letter.pdf']), six: pdfPages(files['book-6x9.pdf']) };
    const docs = { letter: unzip(files['book-letter.docx']), six: unzip(files['book-6x9.docx']) };
    const paras = { letter: paragraphs(docs.letter['word/document.xml'].toString('utf8')), six: paragraphs(docs.six['word/document.xml'].toString('utf8')) };
    const epub = Object.fromEntries(Object.entries(unzip(files['book.epub'])).map(([k, v]) => [k, v.toString('utf8')]));
    const own = {
      pdf: Object.values(pdfs).flatMap((pages) => pages.map((p) => p.lines.map((l) => l.text).join('|')).filter((t) => t === 'Front Matter')),
      second: Object.values(pdfs).map((pages) => pages[1]?.lines[0]?.text ?? null),
      word: Object.values(paras).flatMap((ps) => ps.filter((p) => p.words.join('') === 'Front Matter')).length,
      epub: Object.entries(epub).filter(([k, v]) => k.endsWith('.xhtml') && v.includes('>Front Matter<')).map(([k]) => k),
    };
    ok('BO2 no page, paragraph or e-book file of a Page\'s own name, and Copyright on the back of the Title Page', !own.pdf.length && own.second.every((t) => t?.startsWith('Copyright')) && own.word === 0 && !own.epub.length, own);
    const down = (pages) => { const p = pages[0], l = p.lines.find((x) => x.text === TITLE); return l ? Math.round(1000 * (p.h - l.y) / p.h) / 10 : null; };
    const wordDown = (ps, doc) => { const at = ps.findIndex((p) => p.words.includes(TITLE)); const sz = doc['word/document.xml'].toString('utf8').match(/<w:pgSz [^>]*w:h="(\d+)"/); const top = doc['word/document.xml'].toString('utf8').match(/<w:pgMar [^>]*w:top="(\d+)"/); return at < 0 || !sz || !top ? null : Math.round(1000 * (Number(top[1]) + ps[at].before + at * 440) / Number(sz[1])) / 10; };
    const low = { pdfLetter: down(pdfs.letter), pdfSix: down(pdfs.six), wordLetter: wordDown(paras.letter, docs.letter), wordSix: wordDown(paras.six, docs.six), epub: /h1\.tp-mid\{[^}]*margin-top:\d+%/.test(epub['EPUB/style.css'] ?? '') };
    const about = (v) => v !== null && v > 34 && v < 46;
    ok('BO3 the title stands about 40% down its page in the PDF and Word, at both papers, and the e-book lowers it', about(low.pdfLetter) && about(low.pdfSix) && about(low.wordLetter) && about(low.wordSix) && low.epub, low);
    const toc = { pdfLetter: pdfContents(pdfs.letter), wordLetter: wordContents(paras.letter), pdfSix: pdfContents(pdfs.six), wordSix: wordContents(paras.six) };
    const same = (a, b) => ['Map', 'Chapter One', 'Chapter Two', 'Chapter Three'].every((k) => Number.isInteger(a[k]) && a[k] === b[k]);
    ok('BO4 Word\'s Contents gives every line its page, the PDF\'s own, at Letter and at 6 x 9', same(toc.pdfLetter, toc.wordLetter) && same(toc.pdfSix, toc.wordSix), toc);

    await way('pdf'); await sleep(1500);
    const line = () => ev(`document.querySelector('${W} [data-format-contents]')?.textContent ?? null`);
    const off = await line();
    await press(`${W} [data-switch="formatNumbers"]`, 1500);
    await sleep(1500);
    const on = await line();
    await frame('out-window-numbers-on');
    await out('pdf', 'pdf', 'book-6x9-numbered.pdf');
    const num = files['book-6x9-numbered.pdf'] ? pdfPages(files['book-6x9-numbered.pdf']) : [];
    const folio = (p) => p?.lines.filter((l) => /^\d+$/.test(l.text)).map((l) => l.text) ?? [];
    const inner = num[0] && !num[0].lines.length ? num.slice(1) : num;   // (her cover, picked for the e-book, is this file's first sheet and counted in none)
    const one = pdfContents(inner)['Chapter One'];
    const seen = { off, on, one, head: inner[(one ?? 0) - 1]?.lines[0]?.text ?? null, chapter: folio(inner[(one ?? 0) - 1]), front: inner.slice(0, 3).flatMap(folio) };
    ok('BO5 numbers off: the line says the Contents gives pages; on: the line goes, the chapter carries its number; Title Page, Copyright and Dedication none', !!off && on === null && !!one && seen.head === 'Chapter One' && J(seen.chapter) === J([String(one)]) && !seen.front.length, seen);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-BOOK-OUT-LIVE-DEC26 VERIFY: ${fails || count !== 5 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
