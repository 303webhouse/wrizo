// A THREE-LEVEL LIST, OUT (Fable, Dec 23, 3:16 am: "the three-level list in the web page and the PDF"; the 10:34 pm order named Word with them). PURE and BROWSERLESS: the real store/proseDoc.ts, prosePdf.ts, proseDocx.ts, reorg/publishingHtml.ts, run on a list of numbers and a list of bullets, three levels each.
//   T1  the web page: each level of a numbered item, and of a bullet, stands two ems further in than the one above it, and no item is pushed in on its first line only (a "text-indent" on an item would leave its mark where the level above stands)
//   T2  the PDF: every level is half an inch (36 pt) in, a number's label ends a gutter before its words, a bullet's mark stands in front of its words - at every level, so a mark and its words are never a level apart
//   T3  Word: a bullet is half an inch (720) in for each level and hung; the numbered items are Word's own list at levels 0, 1, 2 at the same half inches
//   T4  a plain line's tabs are still a first line's push (the page, Word, the PDF), and a bullet at the first level is written as it was
// Run: node scripts/harness/three-levels-out-dec23.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, new URL('../../', import.meta.url)), 'utf8'));
const J = JSON.stringify;
const D0 = new URL('../../', import.meta.url);
// A module is run with the imports it is given; one it is not given and that stands beside it in the same folder (a sibling another lane's change may add: proseDocx reads store/pageGeometry) is read from the source as it is, so a new neighbour never turns this check red for the wrong reason.
const run = (src, mods, dir = 'src/store') => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => {
    if (mods && p in mods) return mods[p];
    if (/^\.\/[A-Za-z0-9]+$/.test(p)) return run(lf(fs.readFileSync(new URL(`${dir}/${p.slice(2)}.ts`, D0), 'utf8')), {}, dir);
    throw new Error('unstubbed import ' + p);
  }, module.exports, module);
  return module.exports;
};
const unzip = (bytes) => {
  const b = Buffer.from(bytes);
  const eocd = b.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = b.readUInt16LE(eocd + 10);
  let at = b.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < count; i += 1) {
    const size = b.readUInt32LE(at + 20), nl = b.readUInt16LE(at + 28), el = b.readUInt16LE(at + 30), cl = b.readUInt16LE(at + 32), off = b.readUInt32LE(at + 42);
    const name = b.slice(at + 46, at + 46 + nl).toString('utf8');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
    files[name] = b.slice(start, start + size).toString('utf8');
    at += 46 + nl + el + cl;
  }
  return files;
};

const load = async (mutate) => {
  const src = (rel) => { const t = read(rel); return mutate ? mutate(t, rel) : t; };
  const W = run(read('src/store/pdfWriter.ts'), {});
  const marks = run(read('src/store/markRuns.ts'), {});
  const T = run(read('src/reorg/publishingText.ts'), {});
  const stubs = { './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } };
  const Dm = run(src('src/store/proseDoc.ts'), stubs);
  let rec = null;
  const P = run(src('src/store/prosePdf.ts'), { './proseDoc': Dm, './pdfWriter': { ...W, writePdf: (p, f) => { rec = p; return W.writePdf(p, f); } } });
  const X = run(src('src/store/proseDocx.ts'), { './zipStore': run(read('src/store/zipStore.ts'), {}), './proseDoc': Dm, './markRuns': marks });
  const H = run(src('src/reorg/publishingHtml.ts'), { '../store/markRuns': marks });
  const fonts = [];
  for (const st of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await W.readWoff(new Uint8Array(fs.readFileSync(new URL(`node_modules/@fontsource/courier-prime/files/courier-prime-${set}-${st}.woff`, D0)))));
  const part = (md) => ({ id: 'p1', name: '', level: 0, md, txt: md, html: '', page: undefined });
  return {
    html: (md) => H.markdownToHtml(md),
    pdf: (md) => { rec = null; const r = P.prosePdf(null, [part(md)], null, fonts); return r.bytes ? (rec || []).flat() : null; },
    docx: (md) => { const d = X.proseDocx(null, [part(md)], null); return d ? unzip(d) : null; },
  };
};

const NUM = '#. one\n\t#. two\n\t\t#. three';
const BUL = '-_ dash\n\t-} arrow\n\t\t-% tick';

function checks(T) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('the code loads', false, T.error); return out; }
  // T1
  const hn = T.html(NUM), hb = T.html(BUL);
  const mlN = [...hn.matchAll(/<li style="margin-left:(\d+)em"/g)].map((m) => +m[1]);
  const mlB = [...hb.matchAll(/<ul style="[^"]*?margin-left:(\d+)em/g)].map((m) => +m[1]);
  ok('T1: the web page stands each numbered level two ems further in (0, 2, 4)', J(mlN) === J([0, 2, 4]), { mlN });
  ok('T1: and each bullet level too (0, 2, 4: the first has no margin to write), none pushed in on its first line only', J(mlB) === J([2, 4]) && !/text-indent/.test(hb), hb);
  // T2
  const pn = T.pdf(NUM), pb = T.pdf(BUL);
  const lines = (p) => (p || []).reduce((acc, l) => { const last = acc[acc.length - 1]; if (last && Math.abs(last.y - l.y) < 0.5) last.items.push(l); else acc.push({ y: l.y, items: [l] }); return acc; }, []);
  const ln = lines(pn), lb = lines(pb);
  ok('T2: the PDF puts the words of a numbered item half an inch (36 pt) further in for each level, and its label ends 7.2 pt before them', ln.length === 3 && ln.every((l, k) => l.items.length === 2 && Math.abs(l.items[1].x - (108 + 36 * k)) < 0.1 && Math.abs(l.items[0].x + l.items[0].text.length * 7.2 - (l.items[1].x - 7.2)) < 0.2), ln.map((l) => l.items.map((i) => [i.x, i.text])));
  ok('T2: and the words of a bullet the same, its mark 21.6 pt in front of them - at every level', lb.length === 3 && lb.every((l, k) => l.items.length === 2 && Math.abs(l.items[1].x - (108 + 36 * k)) < 0.1 && Math.abs(l.items[0].x - (l.items[1].x - 21.6)) < 0.1), lb.map((l) => l.items.map((i) => [i.x, i.text])));
  // T3
  const dn = T.docx(NUM), db = T.docx(BUL);
  const inds = (f) => [...f['word/document.xml'].matchAll(/<w:p><w:pPr>([\s\S]*?)<\/w:pPr>/g)].map((m) => ({ ind: (/<w:ind [^>]*>/.exec(m[1]) || [])[0] ?? '', ilvl: (/<w:ilvl w:val="(\d)"/.exec(m[1]) || [])[1] ?? null }));
  const bi = db ? inds(db) : [];
  ok('T3: Word hangs a bullet half an inch (720) in for each level (720, 1440, 2160), the first as it was written (no indent of its own: the numbering gives it)', bi.length === 3 && bi[0].ind === '' && /w:left="1440" w:hanging="360"/.test(bi[1].ind) && /w:left="2160" w:hanging="360"/.test(bi[2].ind), bi);
  const ni = dn ? inds(dn) : [];
  ok('T3: and the numbered items are Word\'s own list at levels 0, 1, 2, hung 720, 1440, 2160', ni.length === 3 && J(ni.map((x) => x.ilvl)) === J(['0', '1', '2']) && ni.every((x, k) => x.ind.includes(`w:left="${(k + 1) * 720}"`)), ni);
  // T4
  const hp = T.html('\tplain with a tab\nnext');
  ok('T4: a plain line\'s tab is still a first line\'s push in the page', /text-indent:2em/.test(hp), hp);
  const dp = T.docx('\tplain with a tab\nnext');
  ok('T4: ...in Word (a first line of half an inch)', !!dp && /w:firstLine="720"/.test(dp['word/document.xml']), dp && dp['word/document.xml'].slice(-400));
  const pp = T.pdf('\tplain with a tab\nnext');
  ok('T4: ...and in the PDF (the first line starts 36 pt in, the next at the margin)', !!pp && pp.length > 0 && Math.abs(pp[0].x - (72 + 36)) < 0.5, pp && pp.slice(0, 2).map((l) => [l.x, l.text]));
  return out;
}

let T0;
try { T0 = await load(null); } catch (e) { T0 = { error: String(e && e.message) }; }
const real = checks(T0.error ? T0 : T0);
const swap = (file, from, to) => (t, rel) => { if (!rel.endsWith(file)) return t; if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 60)); return t.replace(from, to); };
const MUTANTS = [
  ['the web page pushes an inner bullet in on its first line again', swap('publishingHtml.ts', "if (kind === 'li') tabs = 0;", "void 0;"), /^T1/],
  ['the PDF leaves a bullet\'s mark at the first level', swap('prosePdf.ts', "(b.bullet ? 36 * (1 + (b.tabs ?? 0)) : 0)", "(b.bullet ? 36 : 0)"), /^T2/],
  ['the PDF pushes a bullet\'s first line in, away from its mark', swap('prosePdf.ts', "const first = b.bullet ? 0 : (b.tabs ?? 0) * 36;", "const first = (b.tabs ?? 0) * 36;"), /^T2/],
  ['Word writes no indent for an inner bullet', swap('proseDocx.ts', "else if (b.bullet && (b.tabs || b.block)) p.push(", "else if (false) p.push("), /^T3/],
  ['a level is a quarter of an inch in the PDF', swap('prosePdf.ts', "(b.num ? 36 * (b.num.level + 1) : 0)", "(b.num ? 18 * (b.num.level + 1) : 0)"), /^T2/],
];
const results = real.map(([name, pass, detail]) => ({ name, pass, detail }));
for (const [what, mutate, want] of MUTANTS) {
  let T;
  try { T = await load(mutate); } catch (e) { T = { error: String(e && e.message) }; }
  if (T && T.error && /did not land/.test(T.error)) { results.push({ name: `MUTANT did not land: ${what}`, pass: false, detail: T.error }); continue; }
  const red = checks(T).filter(([, pass]) => !pass).map(([name]) => name);
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}: ${red.join(' | ').slice(0, 160)}` });
}
for (const r of results) console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  ' + String(J(r.detail)).slice(0, 600)}`);
const pass = results.every((r) => r.pass);
console.log(pass ? `\nTHREE-LEVELS-OUT-DEC23 VERIFY: PASS (${results.length} checks)` : `\nTHREE-LEVELS-OUT-DEC23 VERIFY: FAIL - ${results.filter((r) => !r.pass).length}/${results.length}`);
process.exit(pass ? 0 : 1);
