// THE PDF AT HER PAGE'S SIZE, AS THE WORD FILE IS (EXPORT; Fable, Dec 26, 4:52 am: "With the plain face the PDF takes her Page's own size and Word's heading sizes, so that both break their lines and pages
// at the same words, and the count under her Page is theirs too. Courier picked under Font, As a Submission, a style guide's paper and a screenplay keep their 12. The window's Size row says what the file has.")
// The three counts together, in the app: export-word-sizes-live-dec26.mjs.
// A long Report of five named Sections, each Page at 11 pt and 1.6 spacing, with two `##` headings inside one; every paragraph begins with its own mark, so its lines can be told apart.
//   WS1  her words are at 11, her Page's size
//   WS2  the title is at 16 and the Section names and her `##` headings at 14, Word's sizes
//   WS3  lines stand 1.15 x their size x 1.6 apart, as in Word: 20.24 in her words, 25.76 under a heading (and then the paragraph's 12)
//   WS4  never one line of a paragraph alone at a page's foot or head (the Word file has Word's widow and orphan control)
//   WS5  a heading is never a page's last line: at least two lines of what follows stand with it
//   WS6  no line's own height hangs below the bottom margin (the multiple's extra may, as in Word and LibreOffice)
//   WS7  the window's Size row says 11 for the PDF, as for Word, and the Section names 14
//   WS8  the Word file holds her words at 11 and its heading styles at 16 and 14
//   WS9  lines typed one under another stand at 11 in Word too: the file's own size is 11, so no line break, paragraph mark or blank line of hers stands taller (Word makes a line as tall as the largest thing on it)
//   WS10 the count under her Page keeps a heading with the first two lines of what follows it, as Word and the PDF do (its break stands before the heading)
//   WS11 two headings one under the other go on together in the PDF, as in Word: never a page's last line, wherever they fall
// Run: node scripts/harness/export-word-sizes-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { const all = count === 11; console.log(fails || !all ? `\nEXPORT-WORD-SIZES-UNIT-DEC26 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-WORD-SIZES-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || !all ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const near = (a, b, by = 0.05) => Math.abs(a - b) <= by;
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { formatNow } from './reorg/docFormat';",
        "export { paragraphUnits, walkRun } from './store/pageBreaks';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });

  const map = new Map();
  globalThis.localStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; },
  };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: () => null, dataset: {} } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;

  // a long Report: paragraphs of two to seven lines, each beginning with its own mark
  let seed = 7;
  const rnd = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 16) % n; };
  const WORDS = 'the harbour kept its own hours and nobody on the quay could say when the tide would turn again so the carts waited by the gate with their loads of salt while the keeper walked the wet stones and counted boats'.split(' ');
  let mark = 0;
  const para = () => `Q${String((mark += 1)).padStart(3, '0')} ${Array.from({ length: 16 + rnd(70) }, () => WORDS[rnd(WORDS.length)]).join(' ')}.`;
  const paras = (n) => Array.from({ length: n }, para).join('\n\n');
  const NAMES = ['Executive Summary', 'Introduction', 'Findings', 'Recommendations', 'Appendix'];
  const TEXTS = [paras(4), paras(8), `${paras(4)}\n\n## The boats\n\n${paras(5)}\n\n## The weather\n\n${paras(4)}`, paras(9), paras(7)];
  const doc = S.createBinder('Harbour Report');
  const ids = NAMES.map((name, i) => {
    const page = S.createBinderPage(doc.id, 'manuscript');
    const e = S.getJournalEntry(page.id);
    S.saveJournalEntry({ ...e, text: TEXTS[i], orderIndex: i, pageSettings: { ...e.pageSettings, name, size: 11, lineSpacing: 1.6 } });
    return page.id;
  });
  const pub = S.readPublication(ids[0]);
  const pdf = await S.publicationPrint(pub, null);

  // her pages as lines, from the top (a page's number stands under the bottom margin, and is left out)
  const pages = pdf.pages.map((p) => {
    const rows = new Map();
    for (const r of p.runs) { if (r.y < 60) continue; const k = r.y.toFixed(2); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(r); }
    return [...rows.values()].map((rs) => { const by = [...rs].sort((a, b) => a.x - b.x); return { y: by[0].y, size: Math.max(...by.map((r) => r.size ?? 12)), text: by.map((r) => r.text).join('') }; }).sort((a, b) => b.y - a.y);
  });
  const lines = pages.flatMap((p, pg) => p.map((l, i) => Object.assign(l, { pg, i })));   // (the same objects as the pages')
  const HEADS = ['Harbour Report', ...NAMES, 'The boats', 'The weather'];
  const isHead = (l) => HEADS.includes(l.text.trim());
  const body = lines.filter((l) => !isHead(l)), heads = lines.filter(isHead);
  // the paragraph each line of her words belongs to
  let at = null;
  for (const l of lines) { if (isHead(l)) { at = null; continue; } const q = /^Q\d{3}/.exec(l.text.trim()); if (q) at = q[0]; l.para = at; }

  ok('WS1 her words are at 11, her Page\'s size', body.length > 100 && body.every((l) => l.size === 11), { lines: body.length, sizes: [...new Set(body.map((l) => l.size))] });
  ok('WS2 the title is at 16 and the Section names and her `##` headings at 14', heads.length === HEADS.length && heads.every((h) => h.size === (h.text.trim() === 'Harbour Report' ? 16 : 14)), heads.map((h) => [h.text.trim(), h.size]));

  const same = [], under = [];
  for (const p of pages) p.forEach((l, i) => {
    const next = p[i + 1];
    if (!next) return;
    if (l.para && next.para === l.para) same.push(l.y - next.y);
    if (isHead(l) && l.size === 14 && next.para) under.push(l.y - next.y);
  });
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:45 am: above a Section's name one and a half times what is under it: under a 14 pt heading its own single line and 7 pt, her spacing not multiplied into it). The line as it stood:
  //> ok('WS3 lines stand 20.24 apart in her words, and 25.76 under a heading (then the paragraph\'s 12)', same.length > 60 && same.every((d) => near(d, 20.24)) && under.length >= 3 && under.every((d) => near(d, 25.76 + 12)), { same: [...new Set(same.map((d) => d.toFixed(2)))], under: under.map((d) => d.toFixed(2)) });
  ok('WS3 lines stand 20.24 apart in her words, and under a heading its single 16.1 and 7', same.length > 60 && same.every((d) => near(d, 20.24)) && under.length >= 3 && under.every((d) => near(d, 16.1 + 7)), { same: [...new Set(same.map((d) => d.toFixed(2)))], under: under.map((d) => d.toFixed(2)) });

  const byPara = new Map();
  for (const l of body) if (l.para) { if (!byPara.has(l.para)) byPara.set(l.para, []); byPara.get(l.para).push(l.pg); }
  const split = [...byPara].filter(([, pgs]) => new Set(pgs).size > 1).map(([q, pgs]) => [q, [...new Set(pgs)].map((pg) => pgs.filter((x) => x === pg).length)]);
  ok('WS4 never one line of a paragraph alone at a page\'s foot or head', byPara.size === mark && pages.length >= 6 && split.every(([, ns]) => ns.every((n) => n >= 2)), { paragraphs: byPara.size, of: mark, pages: pages.length, split });

  const stranded = heads.filter((h) => { const after = lines.slice(lines.indexOf(lines.find((l) => l.pg === h.pg && l.i === h.i)) + 1); const first = after.find((l) => !isHead(l)); if (!first) return false; const n = byPara.get(first.para)?.length ?? 1; return after.filter((l) => l.pg === h.pg && l.para === first.para).length < Math.min(2, n); });
  ok('WS5 a heading is never a page\'s last line: at least two lines of what follows stand with it', heads.length === HEADS.length && stranded.length === 0, stranded.map((h) => [h.text, h.pg + 1]));

  const low = lines.filter((l) => l.y < 72 + 1.15 * l.size - 9 - 0.01);
  ok('WS6 no line\'s own height hangs below the bottom margin', lines.length > 100 && low.length === 0, low.map((l) => [l.text.slice(0, 20), l.y.toFixed(2), l.size]).slice(0, 5));

  const nowPdf = S.formatNow(pub, null, 'pdf'), nowWord = S.formatNow(pub, null, 'docx');
  ok('WS7 the Size row says 11 for the PDF, as for Word, and the Section names 14', nowPdf.points === 11 && nowWord.points === 11 && nowPdf.name === 14 && nowWord.name === 14, { pdf: [nowPdf.points, nowPdf.name], word: [nowWord.points, nowWord.name] });

  const partOf = (bytes, want) => {
    const b = Buffer.from(bytes);
    for (let a = 0; a + 30 < b.length && b.readUInt32LE(a) === 0x04034b50;) {
      const size = b.readUInt32LE(a + 18), name = b.readUInt16LE(a + 26), extra = b.readUInt16LE(a + 28), from = a + 30 + name + extra;
      if (b.subarray(a + 30, a + 30 + name).toString() === want) return b.subarray(from, from + size).toString('utf8');
      a = from + size;
    }
    return '';
  };
  const bytes = S.proseDocx(pub.title, pub.parts, null), xml = partOf(bytes, 'word/document.xml'), styles = partOf(bytes, 'word/styles.xml');
  const runs = [...xml.matchAll(/<w:r><w:rPr>(.*?)<\/w:rPr><w:t[^>]*>(Q\d{3})/g)].map((x) => x[1]);
  ok('WS8 the Word file holds her words at 11 and its heading styles at 16 and 14', runs.length === mark && runs.every((r) => r.includes('<w:sz w:val="22"/>')) && /w:styleId="Heading1">.*?<w:sz w:val="32"\/>/.test(styles) && /w:styleId="Heading2">.*?<w:sz w:val="28"\/>/.test(styles), { runs: runs.length, of: mark, first: runs[0] });

  const typed = S.createBinder('Field Notes');
  const note = S.createBinderPage(typed.id, 'manuscript');
  const t = S.getJournalEntry(note.id);
  S.saveJournalEntry({ ...t, text: 'First line of a note.\nSecond line, typed under it.\nThird.\n\nA paragraph on its own.', pageSettings: { ...t.pageSettings, size: 11, lineSpacing: 1.6 } });
  const own = S.readPublication(note.id), x = partOf(S.proseDocx(own.title, own.parts, null), 'word/document.xml');
  const ps = [...x.matchAll(/<w:p>.*?<\/w:p>/g)].map((m) => m[0]).filter((p) => /note|own/.test(p));
  const base = /<w:rPrDefault><w:rPr>.*?<w:sz w:val="(\d+)"\/>/.exec(partOf(S.proseDocx(own.title, own.parts, null), 'word/styles.xml'))?.[1];
  ok('WS9 typed lines: the file\'s own size is 11, so no line break or paragraph mark of hers stands taller', ps.length === 2 && base === '22' && ps.every((p) => !p.includes('<w:sz w:val="24"/>')), { base, paragraphs: ps });

  // (rows as the letter page lays them: a paragraph of three lines, a `##` heading, a paragraph of four; 20 a line, the heading 25, 12 between paragraphs)
  const rows = (lines, hs, ns) => { let at = 0; return lines.map((l, i) => { const u = { h: hs[i], n: ns[i], starts: Array.from({ length: ns[i] }, (_, k) => k * 10), base: at }; at += l.length + 1; return u; }); };
  const walk = (lines, hs, ns, H) => S.walkRun(S.paragraphUnits(lines, rows(lines, hs, ns), 12), H).breaks;
  const L = ['Alpha paragraph of three lines', '', '## The weather', '', 'Beta paragraph of four lines'], hs = [60, 20, 25, 20, 80], ns = [3, 1, 1, 1, 4];
  const headAt = L[0].length + 2, betaAt = headAt + L[2].length + 2;
  const C = ['Alpha paragraph of three lines', '', '## A', '### B', '', 'Gamma'], chs = [60, 20, 25, 22, 20, 60], cns = [3, 1, 1, 1, 1, 3];
  const stay = walk(L, hs, ns, 149), move = walk(L, hs, ns, 139), chain = walk(C, chs, cns, 150), top = walk(['## Alone', '', 'Delta'], [25, 20, 400], [1, 1, 20], 60);
  ok('WS10 the count keeps a heading with two lines of what follows: it moves with them, a run of headings together, and at a page\'s head it stays',
    JSON.stringify(stay) === JSON.stringify([betaAt + 20]) && JSON.stringify(move) === JSON.stringify([headAt]) && JSON.stringify(chain) === JSON.stringify([L[0].length + 2]) && top.length > 0 && top[0] !== 0, { stay, move, chain, top, headAt, betaAt });

  // (a `##` with a `###` under it, pushed down the page one short line at a time, so that one of these lays them at its foot)
  const feet = [], moved = [];
  for (let n = 1; n <= 30; n += 1) {
    const d = S.createBinder(`Feet ${n}`), pg = S.createBinderPage(d.id, 'manuscript'), e = S.getJournalEntry(pg.id);
    S.saveJournalEntry({ ...e, text: `${Array.from({ length: n }, (_, i) => `Line ${i + 1}.`).join('\n\n')}\n\n## Findings\n\n### The quay\n\n${para()}`, orderIndex: 0, pageSettings: { ...e.pageSettings, name: 'Notes of the Week', size: 11, lineSpacing: 1.6 } });
    const got = (await S.publicationPrint(S.readPublication(pg.id), null)).pages.map((p) => p.runs.filter((r) => r.y >= 60).sort((a, b) => b.y - a.y || a.x - b.x).map((r) => r.text.trim()).filter(Boolean));
    got.forEach((ls, at) => { if (at < got.length - 1 && /^(Findings|The quay)$/.test(ls.at(-1) ?? '')) feet.push([n, at + 1, ls.at(-1)]); });
    if (got[1]?.[0] === 'Findings') moved.push(n);
  }
  ok('WS11 two headings one under the other are never left at a page\'s foot: they go on together', feet.length === 0 && moved.length > 0, { feet, moved });
} catch (e) { ok('the run ended', false, String(e?.stack ?? e).slice(0, 700)); }
done();
