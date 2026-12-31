// SCRIPT, Nick's 5 (Dec 19, 12:54 pm: "the export must honour Page Setup"; Fable, 1:32 pm: "literal, go"): THE WORD FILE READS HER PAGE SETUP. The real store/proseDoc.ts and store/proseDocx.ts (with the real
// zipStore, markRuns and publishingText) are transpiled and run; the file is read back by THIS file's own zip reader and XML reader, none taken from the product (the same rule as prose-docx-unit.mjs).
// The five keys are the ones the panel writes: margins, lineSpacing, pageNumbers, headers, footers. A Section that differs from the one before starts a new page with its own; Sections that agree flow on.
//   S1  margins: normal is one inch, narrow 0.684 and wide 1.526 (the screen's own), on all four sides
//   S2  line spacing: Word's "multiple", her number as it stands (1.6 is 384, 2 is 480); the file's first spacing, 1, writes nothing
//   S3  page numbers: bottom-centre and bottom-right in the foot, top-right in the head, none when the switch is off
//   S4  a header and a footer: her line, centred, above the number in the same place; a line that is off goes out empty; her characters are escaped
//   S5  Sections that differ start a new page with their own setup, Sections that agree flow on; the title and the Plan go with the first, the notes and the attachments with the last
//   S6  the parts are wired: every head and foot a Section points to exists, is in the content types and the relationships, and is well-formed; a Section with none says so, so Word does not lend it the one before's
//   S7  (control) a Page with Page Setup as the file used to be (margins normal, spacing 1, number bottom-centre) is written exactly as it was before this
//   S8  a Section whose setup she never wrote takes the app's own default (spacing 1.6, no number), and that default is the one types/page.ts holds
// Run: node scripts/harness/prose-export-settings-unit.mjs   (from apps/desktop; browserless: needs no box turn)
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
const NAMES = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nPROSE-EXPORT-SETTINGS-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPROSE-EXPORT-SETTINGS-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let D, M;
try {
  const marks = run(read('../../src/store/markRuns.ts'), {});
  const zip = run(read('../../src/store/zipStore.ts'), {});
  const T = run(read('../../src/reorg/publishingText.ts'), {});
  M = run(read('../../src/store/proseDoc.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
  D = run(read('../../src/store/proseDocx.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './zipStore': zip, './proseDoc': M, './markRuns': { KIND_LEVELS: { 'decimal-dot': ['decimal', 'lower-alpha', 'lower-roman'], 'decimal-paren': ['decimal', 'lower-alpha', 'lower-roman'], 'lower-alpha': ['lower-alpha', 'lower-roman', 'decimal'], 'upper-alpha': ['upper-alpha', 'decimal', 'lower-alpha'], 'lower-roman': ['lower-roman', 'lower-alpha', 'decimal'], 'upper-roman': ['upper-roman', 'upper-alpha', 'decimal'], outline: ['decimal'] } }, './pageGeometry': run(read('../../src/store/pageGeometry.ts'), {}) });
} catch (e) {
  for (const n of NAMES) ok(`${n}: the module loads`, false, String((e && e.message) || e));
  done();
}

// ---- this check's own readers: a zip (central directory, stored entries), its CRC, and XML
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return (~c) >>> 0; };
const unzip = (bytes) => {
  const b = Buffer.from(bytes);
  const eocd = b.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) return null;
  const n = b.readUInt16LE(eocd + 10);
  let at = b.readUInt32LE(eocd + 16);
  const files = {}, bad = [];
  for (let i = 0; i < n; i += 1) {
    if (b.readUInt32LE(at) !== 0x02014b50) return null;
    const method = b.readUInt16LE(at + 10), sum = b.readUInt32LE(at + 16), size = b.readUInt32LE(at + 20), nl = b.readUInt16LE(at + 28), el = b.readUInt16LE(at + 30), cl = b.readUInt16LE(at + 32), off = b.readUInt32LE(at + 42);
    const name = b.slice(at + 46, at + 46 + nl).toString('utf8');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
    const data = b.slice(start, start + size);
    if (method !== 0 || data.length !== size || crc(data) !== sum) bad.push(name);
    files[name] = new TextDecoder('utf-8', { fatal: true }).decode(data);
    at += 46 + nl + el + cl;
  }
  return { files, bad };
};
const wellFormed = (xml) => {
  const body = xml.replace(/^<\?xml[^?]*\?>/, '');
  const stack = [];
  const re = /<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[A-Za-z_][\w.:-]*="[^"<]*")*)\s*(\/?)>|([^<]+)/g;
  let last = 0, m, roots = 0;
  while ((m = re.exec(body))) {
    if (m.index !== last) return `unreadable at ${last}: ${body.slice(last, last + 60)}`;
    last = re.lastIndex;
    const text = m[5] ?? m[3] ?? '';
    if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(text)) return `bare & in ${text.slice(0, 60)}`;
    if (m[5] !== undefined) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return `close ${m[2]} does not nest`; }
    else { if (!stack.length) roots += 1; if (!m[4]) stack.push(m[2]); }
  }
  if (last !== body.length) return `unreadable tail at ${last}`;
  if (stack.length || roots !== 1) return `open: ${stack.join(',')} roots ${roots}`;
  return '';
};
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const wtext = (xml) => [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => unesc(m[1])).join('');
const attr = (s, name) => (new RegExp(`${name}="([^"]*)"`).exec(s || '') || [])[1];
/** the paragraphs of a part: its words, its line spacing, its alignment, whether it carries the page field, and the section break it ends (if any) */
const paras = (xml) => [...xml.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g)].map(([, p]) => {
  const pPr = (/<w:pPr>([\s\S]*?)<\/w:pPr>/.exec(p) || [])[1] || '';
  return { text: wtext(p), line: attr(/<w:spacing [^>]*>/.exec(pPr)?.[0], 'w:line'), rule: attr(/<w:spacing [^>]*>/.exec(pPr)?.[0], 'w:lineRule'), jc: attr(/<w:jc [^>]*>/.exec(pPr)?.[0], 'w:val'), field: /w:instr=" PAGE "/.test(p),
    sect: (/<w:sectPr>[\s\S]*?<\/w:sectPr>/.exec(pPr) || [])[0] || '' };
});
const sects = (doc) => [...doc.matchAll(/<w:sectPr>[\s\S]*?<\/w:sectPr>/g)].map((m) => m[0]);
const mar = (s) => ['top', 'right', 'bottom', 'left'].map((k) => attr(s, `w:${k}`)).join('/');

const TODAY = { margins: 'normal', lineSpacing: 1, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const set = (o) => ({ ...TODAY, ...o });
const sec = (id, name, md, page) => ({ id, name, level: 0, md, txt: md, html: '', ...(page ? { page } : {}) });
const make = (title, parts, ids = null, plan = null, attach = null) => {
  const bytes = D.proseDocx(title, parts, ids, plan, attach);
  if (!bytes) return null;
  const z = unzip(bytes);
  const doc = z?.files['word/document.xml'] ?? '';
  return { z, doc, ps: paras(doc), sects: sects(doc) };
};
const one = (page, md = 'Words.') => make(null, [sec('a', '', md, page)]);
const partOf = (r, name) => r?.z?.files[`word/${name}.xml`] ?? '';

try {
  // S1
  const sizes = { normal: '1440/1440/1440/1440', narrow: '985/985/985/985', wide: '2197/2197/2197/2197' };
  const m = Object.fromEntries(Object.keys(sizes).map((k) => [k, one(set({ margins: k }))]));
  ok('S1: margins are one inch, 0.684 and 1.526 on all four sides',
    Object.keys(sizes).every((k) => m[k]?.sects.length === 1 && mar(m[k].sects[0]) === sizes[k] && /w:pgSz w:w="12240" w:h="15840"/.test(m[k].sects[0]) && /w:header="720" w:footer="720"/.test(m[k].sects[0])),
    Object.fromEntries(Object.keys(sizes).map((k) => [k, m[k]?.sects.map(mar)])));

  // S2
  const ls = (n, md) => one(set({ lineSpacing: n }), md);
  const list = '# Head\n\n- one\n- two\n\nplain and *plain*';
  const body = (r) => r.ps.filter((p) => p.text);
  const at2 = ls(2, list), at16 = ls(1.6, list), at1 = ls(1, list);
  // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head is single and has its own room, whatever her line spacing). The old line, verbatim:
  //> ok('S2: line spacing is Word\'s multiple, her number as it stands; spacing 1 writes nothing',
  const headed = (r) => body(r).filter((p) => p.text === 'Head'), rest = (r) => body(r).filter((p) => p.text !== 'Head');
  ok('S2: line spacing is Word\'s multiple, her number as it stands; spacing 1 writes nothing; a head is single always',
    // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head is single and has its own room, whatever her line spacing). The old line, verbatim:
    //> body(at2).length >= 4 && body(at2).every((p) => p.line === '480' && p.rule === 'auto') && body(at16).every((p) => p.line === '384' && p.rule === 'auto') && body(at1).every((p) => p.line === undefined),
    body(at2).length >= 4 && [at2, at16, at1].every((r) => headed(r).length === 1 && headed(r)[0].line === '240') && rest(at2).every((p) => p.line === '480' && p.rule === 'auto') && rest(at16).every((p) => p.line === '384' && p.rule === 'auto') && rest(at1).every((p) => p.line === undefined),
    { two: body(at2).map((p) => [p.text, p.line]), sixteen: body(at16).map((p) => [p.text, p.line]), one: body(at1).map((p) => [p.text, p.line]) });

  // S3
  const bc = one(set({ pageNumbers: { on: true, placement: 'bottom-center' } })), br = one(set({ pageNumbers: { on: true, placement: 'bottom-right' } })), tr = one(set({ pageNumbers: { on: true, placement: 'top-right' } })), off = one(set({ pageNumbers: { on: false, placement: 'top-right' } }));
  const jcOf = (r, p) => paras(partOf(r, p)).map((x) => [x.field, x.jc]);
  ok('S3: the number is in the foot (centre or right) or the head (right), and none when the switch is off',
    JSON.stringify(jcOf(bc, 'footer1')) === JSON.stringify([[true, 'center']]) && !partOf(bc, 'header1') && /footerReference/.test(bc.sects[0]) && !/headerReference/.test(bc.sects[0])
      && JSON.stringify(jcOf(br, 'footer1')) === JSON.stringify([[true, 'right']]) && !partOf(br, 'header1')
      && JSON.stringify(jcOf(tr, 'header1')) === JSON.stringify([[true, 'right']]) && !partOf(tr, 'footer1') && /headerReference/.test(tr.sects[0]) && !/footerReference/.test(tr.sects[0])
      && !Object.keys(off.z.files).some((n) => /header|footer/.test(n)) && !/PAGE/.test(off.doc) && !/Reference/.test(off.sects[0]),
    { bc: Object.keys(bc?.z?.files ?? {}), tr: Object.keys(tr?.z?.files ?? {}), off: Object.keys(off?.z?.files ?? {}) });

  // S4
  const both = one(set({ headers: { on: true, text: 'The  Long   Day & "more" <1>' }, footers: { on: true, text: 'Draft for Nick' }, pageNumbers: { on: true, placement: 'bottom-center' } }));
  const hd = paras(partOf(both, 'header1')), ft = paras(partOf(both, 'footer1'));
  const hidden = one(set({ headers: { on: false, text: 'never shown' }, footers: { on: false, text: 'nor this' }, pageNumbers: { on: false, placement: 'bottom-center' } }));
  const topBoth = one(set({ headers: { on: true, text: 'Head' }, pageNumbers: { on: true, placement: 'top-right' } }));
  const th = paras(partOf(topBoth, 'header1'));
  ok('S4: her header and footer are centred lines above the number in their place; one that is off goes out empty; her characters are escaped',
    hd.length === 1 && hd[0].text === 'The Long Day & "more" <1>' && hd[0].jc === 'center' && !hd[0].field
      && ft.length === 2 && ft[0].text === 'Draft for Nick' && ft[0].jc === 'center' && ft[1].field && ft[1].jc === 'center'
      && !Object.keys(hidden.z.files).some((n) => /header|footer/.test(n)) && !/never shown|nor this/.test(Object.values(hidden.z.files).join(''))
      && th.length === 2 && th[0].text === 'Head' && th[1].field && th[1].jc === 'right'
      && partOf(both, 'header1').includes('The Long Day &amp; &quot;more&quot; &lt;1&gt;'),
    { hd, ft, th, files: Object.keys(hidden?.z?.files ?? {}) });

  // S5
  const A = set({ margins: 'narrow', lineSpacing: 2, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: true, text: 'Running head' }, footers: { on: true, text: 'Foot A' } });
  const B = set({ margins: 'wide', lineSpacing: 1.2, pageNumbers: { on: true, placement: 'bottom-right' } });
  const plan = { label: 'The Plan', rows: [{ number: '1', depth: 0, title: 'The wait' }] };
  const attach = { label: 'Assets', items: [{ title: 'Ferry notes', md: 'Salt and rope.', txt: 'Salt and rope.', html: '' }] };
  const note = (label, endnote, md) => ({ label, endnote, md, txt: md, html: md });
  const mark = (l) => `\u0001${l}\u0002`;
  const diff = make('The Long Day', [sec('a', 'Morning', 'First words.', A), sec('a2', 'Noon', 'Same setup as Morning.', { ...A }), sec('b', 'Evening', `Last words.${mark('e')}`, B)].map((p, i) => (i === 2 ? { ...p, notes: [note('e', true, 'The end note.')] } : p)), null, plan, attach);
  const idx = (t) => diff.ps.findIndex((p) => p.text === t);
  const brk = diff.ps.map((p, i) => (p.sect ? i : -1)).filter((i) => i >= 0);
  const agree = make(null, [sec('a', 'One', 'x', A), sec('b', 'Two', 'y', { ...A, headers: { on: true, text: ' Running   head ' } })]);
  const different = make(null, [sec('a', 'One', 'x', A), sec('b', 'Two', 'y', { ...A, footers: { on: true, text: 'Foot B' } })]);
  ok('S5: Sections that differ start a new page with their own setup; Sections that agree flow on; the title and Plan are the first\'s, the notes and attachments the last\'s',
    diff.sects.length === 2 && brk.length === 1 && brk[0] === idx('Same setup as Morning.') && diff.ps[idx('The Long Day')] && idx('The Long Day') < brk[0] && idx('The Plan') < brk[0]
      && idx('Last words.') > brk[0] && idx('Assets') > brk[0]
      // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head is single and has its own room, whatever her line spacing). The old line, verbatim:
      //> && mar(diff.sects[0]) === '985/985/985/985' && mar(diff.sects[1]) === '2197/2197/2197/2197' && diff.ps[idx('Morning')].line === '480' && diff.ps[idx('Evening')].line === '288' && diff.ps[idx('Assets')].line === '288'
      && mar(diff.sects[0]) === '985/985/985/985' && mar(diff.sects[1]) === '2197/2197/2197/2197' && diff.ps[idx('First words.')].line === '480' && diff.ps[idx('Last words.')].line === '288' && ['Morning', 'Evening', 'Assets'].every((t) => diff.ps[idx(t)].line === '240')
      && agree.sects.length === 1 && different.sects.length === 2,
    { brk, sects: diff.sects.map(mar), agree: agree.sects.length, different: different.sects.length, at: ['The Long Day', 'The Plan', 'Same setup as Morning.', 'Assets'].map(idx) });

  // S6
  const rels = diff.z.files['word/_rels/document.xml.rels'] ?? '', types = diff.z.files['[Content_Types].xml'] ?? '';
  const target = (id) => attr(new RegExp(`<Relationship Id="${id}"[^>]*>`).exec(rels)?.[0], 'Target');
  const refs = diff.sects.map((s) => [...s.matchAll(/<w:(header|footer)Reference w:type="default" r:id="(rId\d+)"\/>/g)].map((x) => [x[1], target(x[2])]));
  const faults = Object.entries(diff.z.files).map(([n, x]) => [n, wellFormed(x)]).filter(([, f]) => f);
  const wired = refs.flat().every(([kind, t]) => !!t && `word/${t}` in diff.z.files && types.includes(`PartName="/word/${t}"`) && types.includes(`${kind}+xml`));
  const section2 = refs[1].map(([k, t]) => [k, wtext(diff.z.files[`word/${t}`])]);
  ok('S6: every head and foot a Section points to exists, is typed and related and well-formed; a Section with none says so',
    diff.z.bad.length === 0 && faults.length === 0 && wired && refs.length === 2 && refs.every((r) => r.some(([k]) => k === 'header') && r.some(([k]) => k === 'footer'))
      && section2.find(([k]) => k === 'header')?.[1] === '' && section2.find(([k]) => k === 'footer')?.[1] === '1',
    { refs, faults, bad: diff.z.bad, section2 });

  // S7
  const bare = make('The Long Day', [sec('a', 'Morning', '**Late** again.\n\n- rope\n- salt\n\n> said', TODAY)]);
  const sum = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${bare.z.files[n]}`).join('\n')).digest('hex');
  // SUPERSEDED (EXPORT, Dec 24: a Word file now marks her Sections with hidden bookmarks, so it comes back as the same ones; nothing of them shows in Word). The line as it stood:
  //> ok('S7 (control): a Page set the way the file used to be is written exactly as it was', sum === 'e56952da797b8d5cd1cf2595b6e2674206ffd2e127b0e854a9f95cfae19a6c42', { sum, names: Object.keys(bare?.z?.files ?? {}) });
  const unmarked = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${bare.z.files[n].replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n')).digest('hex');
  // SUPERSEDED (EXPORT, Dec 26; Fable, 4:08 am: the last line of a list leaves the room any paragraph leaves). The style sheet's list line is Word's own contextualSpacing now: the one difference in the
  // Word parts, put back here before the sum. The line as it stood:
  //> ok('S7 (control): a Page set the way the file used to be is written exactly as it was, but for the hidden marks of its Sections', unmarked === 'e56952da797b8d5cd1cf2595b6e2674206ffd2e127b0e854a9f95cfae19a6c42' && sum !== unmarked, { sum, unmarked, names: Object.keys(bare?.z?.files ?? {}) });
  const LIST = '<w:pPr><w:contextualSpacing/></w:pPr></w:style>', styled = bare.z.files['word/styles.xml'] ?? '';
  // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head is single and has its own room, whatever her line spacing). The old line, verbatim:
  //> const asWas = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${(n === 'word/styles.xml' ? styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') : bare.z.files[n]).replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n')).digest('hex');
  const HEADROOM = /(<w:pStyle w:val="Heading\d"\/>(?:<w:[a-zA-Z]+\/>)*)<w:spacing w:before="\d+" w:after="\d+" w:line="240" w:lineRule="auto"\/>/g;
  const asWas = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${(n === 'word/styles.xml' ? styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') : bare.z.files[n]).replace(HEADROOM, '$1').replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n')).digest('hex');
  ok('S7 (control): a Page set the way the file used to be is written exactly as it was, but for the hidden marks of its Sections and the list style\'s own line', asWas === 'e56952da797b8d5cd1cf2595b6e2674206ffd2e127b0e854a9f95cfae19a6c42' && styled.split(LIST).length === 2 && sum !== unmarked, { sum, unmarked, asWas, names: Object.keys(bare?.z?.files ?? {}) });

  // S8
  const untouched = make(null, [sec('a', 'Morning', 'Words.\n\nMore.')]);
  const types1 = fs.readFileSync(new URL('../../src/types/page.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const src = (/export const PAGE_SETTINGS_FALLBACK: PageSettings = \{([\s\S]*?)\n\};/.exec(types1) || [])[1] || '';
  const fallback = src.replace(/\s+/g, ' ').trim();
  const mine = M.PAGE_DEFAULT ? `margins: '${M.PAGE_DEFAULT.margins}', lineSpacing: ${M.PAGE_DEFAULT.lineSpacing}, pageNumbers: { on: ${M.PAGE_DEFAULT.pageNumbers.on}, placement: '${M.PAGE_DEFAULT.pageNumbers.placement}' }, headers: { on: ${M.PAGE_DEFAULT.headers.on}, text: '${M.PAGE_DEFAULT.headers.text}' }, footers: { on: ${M.PAGE_DEFAULT.footers.on}, text: '${M.PAGE_DEFAULT.footers.text}' },` : '';
  ok('S8: a Section whose setup she never wrote takes the app\'s default (spacing 1.6, no number), the one types/page.ts holds',
    // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head is single and has its own room, whatever her line spacing). The old line, verbatim:
    //> !!mine && fallback === mine && body(untouched).every((p) => p.line === '384') && !/PAGE/.test(untouched.doc) && !Object.keys(untouched.z.files).some((n) => /header|footer/.test(n)) && mar(untouched.sects[0]) === '1440/1440/1440/1440',
    !!mine && fallback === mine && body(untouched).every((p) => p.line === (p.text === 'Morning' ? '240' : '384')) && !/PAGE/.test(untouched.doc) && !Object.keys(untouched.z.files).some((n) => /header|footer/.test(n)) && mar(untouched.sects[0]) === '1440/1440/1440/1440',
    { fallback, mine, files: Object.keys(untouched?.z?.files ?? {}), lines: body(untouched).map((p) => p.line) });
} catch (e) {
  for (const name of NAMES) if (!checks.some((c) => c.name.startsWith(name + ':') || c.name.startsWith(name + ' '))) ok(`${name}: it ran`, false, String((e && e.stack) || e).slice(0, 600));
}
done();
