// SCRIPT, Nick's 5 (Dec 19: "the export must honour Page Setup"; Fable, 1:32 pm: "literal, go"): THE PROSE PDF READS HER PAGE SETUP. The real store/proseDoc.ts, prosePdf.ts and pdfWriter.ts are transpiled and run with the app's own
// Courier Prime files; the PDF is read back by THIS file's own reader (objects, each font's ToUnicode map, text operators), none of it the product's. The rule is the one written to POLISH (reports/SCRIPT.md, Dec 20):
// US Letter, margin M (72, 49.248, 109.872 pt) on all four sides, the first baseline 783 - M from the foot of the paper, a line every 12 x her spacing, a blank 12 pt between paragraphs, a line stays while its baseline is at
// or above M (more when a head or foot stands taller than the margin leaves), a Section that differs from the one before starts a new page, the page number counts straight on.
//   P1  margins: the text stays inside them, a line holds 65, 71 or 54 characters, the first baseline is 783 - M
//   P2  line spacing: a line every 12 x her number, a blank 12 pt between paragraphs
//   P3  lines to a page: floor((783 - 2M) / pitch) + 1 for one long paragraph, and a heading never ends a page at any spacing
//   P4  the page number: foot centre, foot right or head right, 0.5 in from the edge (a narrow margin: its own edge), from 1 on every page; none when the switch is off
//   P5  a header and a footer: her line, centred, small, above the number in the same place; a footer taller than the margin moves the body in
//   P6  Sections that differ start a new page with their own margins, head and foot; Sections that agree flow on; the number counts straight on
//   P7  the title and the Plan go with the first Section's setup, the attachments with the last's
//   P8  (control) a Page set the way the file used to be is written exactly as it was
//   P9  a letter the face lacks in her header: no file, and the letter is named; a Section she never set takes the app's default (spacing 1.6, no number)
// Run: node scripts/harness/prose-pdf-settings-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (mods && p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nPROSE-PDF-SETTINGS-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPROSE-PDF-SETTINGS-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let P, fonts;
try {
  const W = run(read('../../src/store/pdfWriter.ts'), {});
  const marks = run(read('../../src/store/markRuns.ts'), {});
  const T = run(read('../../src/reorg/publishingText.ts'), {});
  const D = run(read('../../src/store/proseDoc.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
  P = run(read('../../src/store/prosePdf.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './proseDoc': D, './pdfWriter': W });
  const face = async (name) => W.readWoff(new Uint8Array(fs.readFileSync(new URL(`../../node_modules/@fontsource/courier-prime/files/courier-prime-${name}.woff`, import.meta.url))));
  fonts = [];
  for (const style of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await face(`${set}-${style}`));
} catch (e) {
  for (const n of NAMES) ok(`${n}: the modules load`, false, String((e && e.message) || e));
  done();
}

// ---- this check's own PDF reader
const readPdf = (bytes) => {
  const s = Buffer.from(bytes).toString('latin1');
  const obj = {};
  for (const m of s.matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) obj[m[1]] = m[2];
  const stream = (n) => { const b = obj[n] || ''; const at = b.indexOf('stream\n'); return at < 0 ? '' : b.slice(at + 7, b.lastIndexOf('\nendstream')); };
  const pagesTree = Object.values(obj).find((o) => /\/Type \/Pages/.test(o));
  const kids = [...(/\/Kids \[([^\]]*)\]/.exec(pagesTree) || ['', ''])[1].matchAll(/(\d+) 0 R/g)].map((m) => m[1]);
  const cmap = (fontId) => {
    const t = (obj[fontId] || '').match(/\/ToUnicode (\d+) 0 R/);
    const map = new Map();
    for (const block of stream(t ? t[1] : '').matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const p of block[1].matchAll(/<([0-9A-F]{4})> <([0-9A-F]+)>/g)) map.set(p[1], String.fromCharCode(...p[2].match(/.{4}/g).map((h) => parseInt(h, 16))));
    return map;
  };
  return {
    raw: s,
    pages: kids.map((k) => {
      const page = obj[k];
      const fontRefs = [...(/\/Font << ([^>]*)>>/.exec(page) || ['', ''])[1].matchAll(/\/(F\d) (\d+) 0 R/g)];
      const maps = Object.fromEntries(fontRefs.map((m) => [m[1], cmap(m[2])]));
      const ops = stream((page.match(/\/Contents (\d+) 0 R/) || [])[1]);
      const texts = [...ops.matchAll(/BT \/(F\d) ([\d.]+) Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)].map((m) => ({ font: m[1], size: +m[2], x: +m[3], y: +m[4], text: (m[5].match(/.{4}/g) || []).map((g) => maps[m[1]]?.get(g) ?? '?').join('') }));
      return { texts };
    }),
  };
};
const CH = 7.2;
const right = (t) => t.x + [...t.text].length * CH * t.size / 12;
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;
const M = { normal: 72, narrow: 49.248, wide: 109.872 };
const TODAY = { margins: 'normal', lineSpacing: 1, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const set = (o) => ({ ...TODAY, ...o });
const sec = (id, name, md, page) => ({ id, name, level: 0, md, txt: md, html: '', ...(page ? { page } : {}) });
const make = (title, parts, ids = null, plan = null, attach = null) => {
  const out = P.prosePdf(title, parts, ids, fonts, plan, attach);
  if (!out) return null;
  if (out.missing) return out;
  return readPdf(out.bytes);
};
const one = (page, md) => make(null, [sec('a', '', md, page)]);
/** one page's runs, the body ones (a baseline at or above the margin) and the rest (the head, foot and number) */
const split = (page, m) => ({ body: page.texts.filter((t) => t.y >= m - 0.01 && t.y < 792 - m), edge: page.texts.filter((t) => t.y < m - 0.01 || t.y >= 792 - m) });
const bodyOf = (pdf, m) => pdf.pages.flatMap((p) => split(p, m).body);
const long = 'word '.repeat(2400).trim();
const xs = 'x'.repeat(6000);

try {
  // P1
  const got = Object.fromEntries(Object.keys(M).map((k) => [k, one(set({ margins: k }), xs)]));
  const p1 = Object.keys(M).map((k) => {
    const b = bodyOf(got[k], M[k]);
    return { k, inside: b.every((t) => t.x >= M[k] - 0.01 && right(t) <= 612 - M[k] + 0.01), most: Math.max(...b.map((t) => [...t.text].length)), first: split(got[k].pages[0], M[k]).body[0]?.y };
  });
  ok('P1: the text stays inside the margins, a line holds 65, 71 or 54 characters, the first baseline is 783 - M',
    p1.every((r) => r.inside && near(r.first, 783 - M[r.k])) && p1[0].most === 65 && p1[1].most === 71 && p1[2].most === 54, p1);

  // P2
  const two = (n) => one(set({ lineSpacing: n }), 'one\n\ntwo');
  const ys = (n) => two(n).pages[0].texts.filter((t) => t.y > 100).map((t) => t.y);
  const wrapped = (n) => split(one(set({ lineSpacing: n }), long).pages[0], 72).body.map((t) => t.y);
  const gaps = (a) => a.slice(1).map((y, i) => Math.round((a[i] - y) * 100) / 100);
  ok('P2: a line every 12 x her spacing, a blank 12 pt between paragraphs',
    near(ys(2)[0] - ys(2)[1], 36) && near(ys(1.6)[0] - ys(1.6)[1], 31.2) && near(ys(1)[0] - ys(1)[1], 24)
      && gaps(wrapped(2)).every((g) => near(g, 24)) && gaps(wrapped(1.6)).every((g) => near(g, 19.2)) && gaps(wrapped(1.2)).every((g) => near(g, 14.4)),
    { two: ys(2), onesix: ys(1.6), wrapped: gaps(wrapped(1.6)).slice(0, 4) });

  // P3
  const lines = (k, n) => split(one(set({ margins: k, lineSpacing: n }), long).pages[0], M[k]).body.length;
  const heads = Array.from({ length: 24 }, (_, i) => `# Part ${i}\n\n${'text '.repeat(40)}`).join('\n\n');
  const lone = (n) => make(null, [sec('h', '', heads, set({ lineSpacing: n }))]).pages.map((p) => split(p, 72).body.sort((a, b) => b.y - a.y).at(-1)).filter((t) => t && /^Part \d+$/.test(t.text.trim()));
  const want = (k, n) => Math.floor((783 - 2 * M[k]) / (12 * n)) + 1;
  ok('P3: lines to a page are floor((783 - 2M) / pitch) + 1 for one long paragraph, and a heading never ends a page at any spacing',
    lines('normal', 1.6) === 34 && lines('narrow', 1.6) === 36 && lines('wide', 1.6) === 30 && lines('normal', 2) === 27 && lines('normal', 1.2) === 45
      && [['normal', 1.6], ['narrow', 1.6], ['wide', 1.6], ['normal', 2]].every(([k, n]) => lines(k, n) === want(k, n)) && [1, 1.2, 1.6, 2, 2.2].every((n) => lone(n).length === 0),
    { n: [lines('normal', 1.6), lines('narrow', 1.6), lines('wide', 1.6), lines('normal', 2), lines('normal', 1.2)], alone: [1, 1.6, 2].map((n) => lone(n).length) });

  // P4
  const pages3 = 'word '.repeat(2000).trim();
  const numsOf = (page, k = 'normal') => make(null, [sec('n', '', pages3, page)]).pages.map((p) => split(p, M[k]).edge.filter((t) => /^\d+$/.test(t.text)));
  const bc = numsOf(set({})), br = numsOf(set({ pageNumbers: { on: true, placement: 'bottom-right' } })), tr = numsOf(set({ pageNumbers: { on: true, placement: 'top-right' } })), off = numsOf(set({ pageNumbers: { on: false, placement: 'top-right' } }));
  const nbc = numsOf(set({ margins: 'narrow' }), 'narrow'), ntr = numsOf(set({ margins: 'narrow', pageNumbers: { on: true, placement: 'top-right' } }), 'narrow');
  ok('P4: the page number is at the foot (centre or right) or the head (right), 0.5 in from the edge, from 1 on every page, and none when the switch is off',
    bc.length >= 3 && bc.every((r, i) => r.length === 1 && r[0].text === String(i + 1) && near(r[0].y, 36) && near(r[0].x + String(i + 1).length * CH / 2, 306))
      && br.every((r, i) => r.length === 1 && r[0].text === String(i + 1) && near(r[0].y, 36) && near(right(r[0]), 540))
      && tr.every((r, i) => r.length === 1 && r[0].text === String(i + 1) && near(r[0].y, 747) && near(right(r[0]), 540))
      && off.every((r) => r.length === 0) && nbc.every((r) => r.length === 1 && near(r[0].y, 27.248)) && ntr.every((r) => r.length === 1 && near(r[0].y, 792 - 27.248 - 9) && near(right(r[0]), 612 - M.narrow)),
    { bc: bc.map((r) => r.map((t) => [t.text, t.x, t.y])), tr: tr.map((r) => r.map((t) => [t.text, t.y])), nbc: nbc.map((r) => r.map((t) => t.y)) });

  // P5
  const both = one(set({ headers: { on: true, text: 'The Long Day' }, footers: { on: true, text: 'Draft for Nick' } }), 'Words here.');
  const e5 = split(both.pages[0], 72).edge;
  const headT = e5.find((t) => t.text === 'The Long Day'), footT = e5.find((t) => t.text === 'Draft for Nick'), num = e5.find((t) => t.text === '1');
  const topBoth = one(set({ headers: { on: true, text: 'Head' }, pageNumbers: { on: true, placement: 'top-right' } }), 'Words here.');
  const e5b = split(topBoth.pages[0], 72).edge, body5 = split(topBoth.pages[0], 72).body;
  const tall = one(set({ footers: { on: true, text: 'a long foot line '.repeat(14).trim() } }), long);
  const tallAll = tall.pages.flatMap((p) => p.texts);
  const bodyT = tallAll.filter((t) => t.size === 12 && !/^\d+$/.test(t.text));
  const footN = tall.pages.map((p) => new Set(p.texts.filter((t) => t.size === 10).map((t) => t.y)).size);
  const footAt = Math.max(72, 36 + 12 * footN[0] + 17);   // the foot's lines (her text wrapped) and the number: n lines stand 12 pt apart from 36
  ok('P5: her header and footer are centred small lines above the number in their place, and a footer taller than the margin moves the body in',
    headT && near(headT.size, 10) && near(headT.y, 747) && near(headT.x + [...headT.text].length * CH * 10 / 12 / 2, 306) && footT && near(footT.size, 10) && near(footT.y, 48) && near(footT.x + [...footT.text].length * CH * 10 / 12 / 2, 306) && num && near(num.y, 36)
      && e5b.some((t) => t.text === 'Head' && near(t.y, 747)) && e5b.some((t) => t.text === '1' && near(t.y, 735) && near(right(t), 540)) && body5.length === 1 && near(body5[0].y, 711)
      && footN.every((n) => n >= 3) && footAt > 72 && bodyT.every((t) => t.y >= footAt - 0.01) && Math.min(...bodyT.map((t) => t.y)) < footAt + 24,
    { headT, footT, num, e5b: e5b.map((t) => [t.text, t.y]), footN, footAt, minBody: Math.min(...bodyT.map((t) => t.y)) });

  // P6
  const A = set({ margins: 'narrow', lineSpacing: 2, headers: { on: true, text: 'Running head' } });
  const B = set({ margins: 'wide', lineSpacing: 1.2 });
  const sixes = make('The Long Day', [sec('a', 'Morning', 'First words.', A), sec('a2', 'Noon', 'Same as Morning.', { ...A }), sec('b', 'Evening', 'Last words.', B)]);
  const pg = (i) => sixes.pages[i]?.texts ?? [];
  const find = (i, t) => pg(i).find((x) => x.text.trim() === t);
  const agree = make(null, [sec('a', 'One', 'x', A), sec('b', 'Two', 'y', { ...A, headers: { on: true, text: ' Running  head ' } })]);
  const differ = make(null, [sec('a', 'One', 'x', A), sec('b', 'Two', 'y', { ...A, lineSpacing: 1.8 })]);
  ok('P6: Sections that differ start a new page with their own margins, head and foot; Sections that agree flow on; the number counts straight on',
    sixes.pages.length === 2 && !!find(0, 'Morning') && !!find(0, 'Same as Morning.') && !find(0, 'Evening') && !!find(1, 'Evening') && !!find(1, 'Last words.')
      && near(find(0, 'First words.').x, M.narrow) && near(find(1, 'Last words.').x, M.wide) && !!find(0, 'Running head') && !find(1, 'Running head') && !!find(0, '1') && !!find(1, '2')
      && agree.pages.length === 1 && differ.pages.length === 2,
    { pages: sixes.pages.length, p0: pg(0).map((t) => t.text), p1: pg(1).map((t) => t.text), agree: agree.pages.length, differ: differ.pages.length });

  // P7
  const plan = { label: 'The Plan', rows: [{ number: '1', depth: 0, title: 'The wait' }] };
  const attach = { label: 'Assets', items: [{ title: 'Ferry notes', md: 'Salt and rope.', txt: 'Salt and rope.', html: '' }] };
  const seven = make('The Long Day', [sec('a', 'Morning', 'First words.', A), sec('b', 'Evening', 'Last words.', B)], null, plan, attach);
  const lastPage = seven.pages.length - 1;
  const at7 = (t) => { for (let i = 0; i < seven.pages.length; i += 1) { const x = seven.pages[i].texts.find((r) => r.text.trim() === t); if (x) return { i, x: x.x }; } return null; };
  ok('P7: the title and the Plan are the first Section\'s setup, the attachments the last\'s',
    at7('The Long Day')?.i === 0 && near(at7('The Long Day').x, M.narrow) && at7('The Plan')?.i === 0 && at7('Assets')?.i === lastPage && near(at7('Assets').x, M.wide) && at7('Morning')?.i === 0 && at7('Evening')?.i === 1,
    { title: at7('The Long Day'), plan: at7('The Plan'), assets: at7('Assets'), lastPage });

  // P8
  const longMd = Array.from({ length: 30 }, (_, k) => `Paragraph ${k}: ` + 'the ferry is late and the rope is wet '.repeat(5)).join('\n\n');
  const parts8 = [sec('a', 'Morning', `**Late** again.\n\n- rope\n- salt\n\n> said\n\n${longMd}`, TODAY), sec('b', 'Evening', 'Nobody comes.', TODAY)];
  parts8[1].level = 1;
  const out8 = P.prosePdf('The Long Day', parts8, null, fonts, null, null);
  const sum = crypto.createHash('sha256').update(out8.bytes).digest('hex');
  // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head has its own room over and under. The old sum comes out of the tree just before that rule (8c82f67ab~1); this one out of the tree just after it (cd9b0605f) and out of today's). The old line, verbatim:
  //> ok('P8 (control): a Page set the way the file used to be is written exactly as it was', sum === '2f4818fd1251e01d085352a7450f2600a05643c2f152bb96d240a8a7c4733116', { sum, bytes: out8.bytes.length });
  ok('P8 (control): a Page set the way the file used to be is written exactly as it was, but for a head\'s own room', sum === '47b80e124ee798d519a33bb481252caaafd541636b3bc2445e6815e4f1c37e82', { sum, bytes: out8.bytes.length });

  // P9
  const lacks = make(null, [sec('z', '', 'Plain words.', set({ headers: { on: true, text: 'Chapter 一' } }))]);
  const untouched = make(null, [sec('u', '', 'one\n\ntwo')]);
  const uy = untouched.pages[0].texts.map((t) => t.y);
  ok('P9: a letter the face lacks in her header: no file, and the letter is named; a Section she never set takes the default (spacing 1.6, no number)',
    !!lacks?.missing && lacks.missing.includes('一') && !lacks.pages && untouched.pages.length === 1 && untouched.pages[0].texts.length === 2 && near(uy[0] - uy[1], 19.2 + 12),
    { missing: lacks?.missing, texts: untouched.pages[0].texts.map((t) => [t.text, t.y]) });
} catch (e) {
  for (const name of NAMES) if (!checks.some((c) => c.name.startsWith(name + ':') || c.name.startsWith(name + ' '))) ok(`${name}: it ran`, false, String((e && e.stack) || e).slice(0, 600));
}
done();
