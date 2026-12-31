// SCRIPT, D7: WORD (.docx) FOR PROSE, FROM WHAT PUBLISH ALREADY READS (Fable, Dec 2, 3:00 am: "No package: yes. zipStore.ts and hand-written, escaped XML. Your unit check must read the file with a reader
// written apart from the writer"). The real store/proseDocx.ts (with the real zipStore, markRuns and publishingText) is transpiled and run; the file it makes is read back by THIS file's own zip reader,
// CRC and XML reader, none of them taken from the product.
//   D1  the file is a zip whose parts are the ones Word needs, each with its right CRC and size
//   D2  every XML part is well-formed: tags nest, attributes are quoted, no bare < or &, no character XML forbids
//   D3  her words, in the order the plain-text export gives them: title, Plan, each Section under its own name, endnotes, attachments
//   D4  her marks are runs (bold, italic, underline, strike, superscript, subscript, a font and size), and what is not a mark stays text ("2 * 3 * 4", a typed \*)
//   D5  headings, bullets, quotes, alignment and indents are Word's own (styles, numbering, alignment, indents), a blank line ends a paragraph
//   D6  markup characters, control characters and half a surrogate pair cannot break the file; her words stay words
//   D7  her footnotes and endnotes are Word's own: a reference where she cited them, the note in Word's footnotes and endnotes parts, endnotes numbered i, ii, iii
//   D8  US Letter, one-inch margins, a page number in the foot; nothing she did not write: no author, no comments, no tracked changes, no date field
//   D9  the Sections she ticked, in the Page's order; none ticked makes no file; a screenplay or board part keeps its marks as characters
//   D10 a note's own marks are runs; one note cited twice is one Word note; a note cited nowhere still goes out; the count runs across Sections and starts again for the ticked ones
//   D11 (control) a Page with no notes is written exactly as it was before Word took footnotes
// Run: node scripts/harness/prose-docx-unit.mjs   (from apps/desktop; browserless: needs no box turn)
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
const NAMES = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nPROSE-DOCX-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPROSE-DOCX-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let D, T;
try {
  const marks = run(read('../../src/store/markRuns.ts'), {});
  const zip = run(read('../../src/store/zipStore.ts'), {});
  T = run(read('../../src/reorg/publishingText.ts'), {});
  // the walk lives in store/proseDoc.ts since the PDF (the same words, the same order); proseDocx writes it as Word. Every check below is unchanged.
  const model = run(read('../../src/store/proseDoc.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s === 'ebgaramond' ? 'EB Garamond' : s }) } });
  D = run(read('../../src/store/proseDocx.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './zipStore': zip, './proseDoc': model, './markRuns': { KIND_LEVELS: { 'decimal-dot': ['decimal', 'lower-alpha', 'lower-roman'], 'decimal-paren': ['decimal', 'lower-alpha', 'lower-roman'], 'lower-alpha': ['lower-alpha', 'lower-roman', 'decimal'], 'upper-alpha': ['upper-alpha', 'decimal', 'lower-alpha'], 'lower-roman': ['lower-roman', 'lower-alpha', 'decimal'], 'upper-roman': ['upper-roman', 'upper-alpha', 'decimal'], outline: ['decimal'] } }, './pageGeometry': run(read('../../src/store/pageGeometry.ts'), {}) });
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
  const files = {};
  const bad = [];
  for (let i = 0; i < n; i += 1) {
    if (b.readUInt32LE(at) !== 0x02014b50) return null;
    const method = b.readUInt16LE(at + 10), sum = b.readUInt32LE(at + 16), size = b.readUInt32LE(at + 20), nl = b.readUInt16LE(at + 28), el = b.readUInt16LE(at + 30), cl = b.readUInt16LE(at + 32), off = b.readUInt32LE(at + 42);
    const name = b.slice(at + 46, at + 46 + nl).toString('utf8');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
    const data = b.slice(start, start + size);
    if (method !== 0 || data.length !== size || crc(data) !== sum || b.readUInt32LE(off) !== 0x04034b50) bad.push(name);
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
  for (const ch of body) { const c = ch.codePointAt(0); if (!(c === 9 || c === 10 || c === 13 || (c >= 0x20 && c <= 0xd7ff) || (c >= 0xe000 && c <= 0xfffd) || c >= 0x10000)) return `forbidden character U+${c.toString(16)}`; }
  return '';
};
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const texts = (xml) => [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => unesc(m[1])).join('');
const attr = (s, name) => (new RegExp(`${name}="([^"]*)"`).exec(s || '') || [])[1];
const paragraphs = (doc) => [...doc.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g)].map(([, p]) => {
  const pPr = (/<w:pPr>([\s\S]*?)<\/w:pPr>/.exec(p) || [])[1] || '';
  const runs = [...p.matchAll(/<w:r>([\s\S]*?)<\/w:r>/g)].map(([, r]) => {
    const rPr = (/<w:rPr>([\s\S]*?)<\/w:rPr>/.exec(r) || [])[1] || '';
    const text = [...r.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g)].map((m) => (m[0] === '<w:tab/>' ? '\t' : m[0] === '<w:br/>' ? '\n' : unesc(m[1]))).join('');
    const on = [];
    if (/<w:b\/>/.test(rPr)) on.push('b'); if (/<w:i\/>/.test(rPr)) on.push('i'); if (/<w:u /.test(rPr)) on.push('u'); if (/<w:strike\/>/.test(rPr)) on.push('s');
    const v = attr(/<w:vertAlign [^>]*>/.exec(rPr)?.[0], 'w:val'); if (v) on.push(v === 'superscript' ? 'sup' : 'sub');
    return { text, on: on.join(' '), font: attr(/<w:rFonts [^>]*>/.exec(rPr)?.[0], 'w:ascii'), size: attr(/<w:sz [^>]*>/.exec(rPr)?.[0], 'w:val') };
  });
  return { text: runs.map((r) => r.text).join(''), runs, style: attr(/<w:pStyle [^>]*>/.exec(pPr)?.[0], 'w:val'), jc: attr(/<w:jc [^>]*>/.exec(pPr)?.[0], 'w:val'),
    left: attr(/<w:ind [^>]*>/.exec(pPr)?.[0], 'w:left'), first: attr(/<w:ind [^>]*>/.exec(pPr)?.[0], 'w:firstLine'), num: attr(/<w:numId [^>]*>/.exec(pPr)?.[0], 'w:val') };
});
const make = (title, parts, ids = null, plan = null, attach = null) => {
  const bytes = D.proseDocx(title, parts, ids, plan, attach);
  if (!bytes) return null;
  const z = unzip(bytes);
  return { z, doc: z?.files['word/document.xml'] ?? '', ps: paragraphs(z?.files['word/document.xml'] ?? '') };
};
// PARKED (SUPERSEDED, Dec 20, the export honours Page Setup): a Section with no setup of its own now takes the app's default (spacing 1.6, no number), so the file these checks read is no longer the file they were written about. The old line, verbatim:
// const part = (id, name, md, more = {}) => ({ id, name, level: 0, md, txt: more.txt ?? md, html: '', ...more });
// The successor gives every Section Page Setup the way the file always was (margins normal, spacing 1, a number at the foot's centre); prose-export-settings-unit.mjs reads what each setting does.
const TODAY = { margins: 'normal', lineSpacing: 1, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const part = (id, name, md, more = {}) => ({ id, name, level: 0, md, txt: more.txt ?? md, html: '', page: TODAY, ...more });
const find = (ps, t) => ps.find((p) => p.text === t);

try {
  const note = (label, endnote, md) => ({ label, endnote, md, txt: md, html: md });
  const mark = (l) => T.noteMarker(l);
  const parts = [
    part('a', 'Morning', `The ferry is late.${mark('1')} She waits.${mark('e')}`, { txt: `The ferry is late.${mark('1')} She waits.${mark('e')}`, notes: [note('1', false, 'Again.'), note('e', true, 'The last note.')] }),
    part('b', 'Evening', 'Nobody comes.', { level: 1 }),
  ];
  const plan = { label: 'The Plan', rows: [{ number: '1', depth: 0, title: 'The wait' }, { number: '1.1', depth: 1, title: 'The boat' }] };
  const attach = { label: 'Assets', items: [{ title: 'Ferry notes', md: 'Salt and rope.', txt: 'Salt and rope.', html: '' }] };
  const all = make('The Long Day', parts, null, plan, attach);

  const names = Object.keys(all?.z?.files ?? {}).sort();
  const need = ['[Content_Types].xml', '_rels/.rels', 'word/_rels/document.xml.rels', 'word/document.xml', 'word/footer1.xml', 'word/numbering.xml', 'word/styles.xml'];
  ok('D1: a zip of the parts Word needs, each with its right CRC and size', !!all?.z && all.z.bad.length === 0 && need.every((n) => names.includes(n)), { names, bad: all?.z?.bad });

  const faults = Object.entries(all?.z?.files ?? {}).map(([n, x]) => [n, wellFormed(x)]).filter(([, f]) => f);
  ok('D2: every XML part is well-formed', names.length > 0 && faults.length === 0, faults);

  const got = (all?.ps ?? []).map((p) => p.text).filter((t) => t !== '');
  // PARKED (SUPERSEDED, Dec 16, Word's own footnotes): the notes and their numbers are no longer words of the document. The old line, verbatim:
  // const want = ['The Long Day', 'The Plan', '1 The wait', '1.1 The boat', 'Morning', 'The ferry is late.1 She waits.i', '1 Again.', 'Evening', 'Nobody comes.', 'i The last note.', 'Assets', 'Ferry notes', 'Salt and rope.'];
  const want = ['The Long Day', 'The Plan', '1 The wait', '1.1 The boat', 'Morning', 'The ferry is late. She waits.', 'Evening', 'Nobody comes.', 'Assets', 'Ferry notes', 'Salt and rope.'];
  const heads = ['The Long Day', 'The Plan', 'Morning', 'Evening', 'Assets', 'Ferry notes'].map((t) => find(all.ps, t)?.style);
  ok('D3: her words in the export\'s order, under her own headings', JSON.stringify(got) === JSON.stringify(want) && JSON.stringify(heads) === JSON.stringify(['Heading1', 'Heading2', 'Heading2', 'Heading3', 'Heading2', 'Heading3']), { got, heads });

  const m = make(null, [part('m', '', '**bold** *italic* __under__ ~~gone~~ x^2^ H~2~O\n\n2 * 3 * 4 and \\*not\\* ***both***\n\n[this]{.font-ebgaramond .size-18} here', { face: 'Lora', size: 13 })]);
  const first = m.ps.filter((p) => p.text)[0]?.runs.filter((r) => r.text.trim()).map((r) => [r.text.trim(), r.on]);
  const second = m.ps.filter((p) => p.text)[1];
  const third = m.ps.filter((p) => p.text)[2];
  ok('D4: her marks are runs, and what is not a mark stays text',
    JSON.stringify(first) === JSON.stringify([['bold', 'b'], ['italic', 'i'], ['under', 'u'], ['gone', 's'], ['x', ''], ['2', 'sup'], ['H', ''], ['2', 'sub'], ['O', '']])
      && second?.text === '2 * 3 * 4 and *not* both' && second.runs.some((r) => r.text === 'both' && r.on === 'b i')
      && third?.runs.some((r) => r.text === 'this' && r.font === 'EB Garamond' && r.size === '36') && third?.runs.some((r) => r.text === ' here' && r.font === 'Lora' && r.size === '26'),
    { first, second: second?.runs, third: third?.runs });

  const s = make(null, [part('s', '', '## A heading\n- one\n- two\n\n> said\n\n>< middle\n\n>> right\n\n>| set in\n\n\tfirst line\n\njoined one\njoined two\n\nanother')]);
  const sp = s.ps.filter((p) => p.text);
  ok('D5: headings, bullets, quotes, alignment and indents are Word\'s own, and a blank line ends a paragraph',
    sp[0]?.style === 'Heading2' && sp[0].text === 'A heading' && sp[1]?.num === '1' && sp[2]?.num === '1' && sp[3]?.style === 'Quote' && sp[3].text === 'said' && sp[4]?.jc === 'center' && sp[4].text === 'middle' && sp[5]?.jc === 'right'
      && sp[6]?.left === '720' && sp[6].text === 'set in' && sp[7]?.first === '720' && sp[7].text === 'first line' && sp[8]?.text === 'joined one\njoined two' && sp[9]?.text === 'another' && sp.length === 10,
    sp.map((p) => ({ t: p.text, s: p.style, n: p.num, j: p.jc, l: p.left, f: p.first })));

  const nasty = 'a < b && "c" > d </w:t></w:r></w:p> \u0007bell \ud800 half 𝄞 whole\ttab';
  const n = make('T<&>"', [part('n', 'N<&>', nasty)]);
  const bad = Object.values(n.z.files).map(wellFormed).filter(Boolean);
  ok('D6: markup, control characters and half a surrogate pair cannot break the file; her words stay words',
    bad.length === 0 && !!find(n.ps, 'T<&>"') && !!find(n.ps, 'N<&>') && n.ps.some((p) => p.text === 'a < b && "c" > d </w:t></w:r></w:p> bell � half 𝄞 whole\ttab'),
    { bad, texts: n.ps.map((p) => p.text) });

  // PARKED (SUPERSEDED, Dec 16, Word's own footnotes; Fable, Dec 3, 3:18 am: "a paper's footnotes should be real ones"). The old lines, verbatim:
  // const cited = find(all.ps, 'The ferry is late.1 She waits.i');
  // const raised = cited?.runs.filter((r) => r.on === 'sup').map((r) => r.text);
  // ok('D7: footnotes 1, 2, 3 and endnotes i, ii, iii, raised where she cited them', JSON.stringify(raised) === JSON.stringify(['1', 'i']) && find(all.ps, '1 Again.')?.runs[0]?.on === 'sup' && find(all.ps, 'i The last note.')?.runs[0]?.on === 'sup', { raised });
  const fnXml = all.z.files['word/footnotes.xml'] ?? '', enXml = all.z.files['word/endnotes.xml'] ?? '';
  const noteText = (xml, kind, id) => { const m = new RegExp(`<w:${kind} w:id="${id}">([\\s\\S]*?)</w:${kind}>`).exec(xml); return m ? texts(m[1]) : null; };
  const relsXml = all.z.files['word/_rels/document.xml.rels'], typesXml = all.z.files['[Content_Types].xml'];
  ok('D7: her footnote and her endnote are Word\'s own, referenced where she cited them, endnotes numbered i, ii, iii',
    /The ferry is late\.<\/w:t><\/w:r>(<w:r>(<w:rPr>[^]*?<\/w:rPr>)?)<w:footnoteReference w:id="1"\/>/.test(all.doc) && /She waits\.<\/w:t><\/w:r>(<w:r>(<w:rPr>[^]*?<\/w:rPr>)?)<w:endnoteReference w:id="1"\/>/.test(all.doc)
      && noteText(fnXml, 'footnote', 1) === ' Again.' && noteText(enXml, 'endnote', 1) === ' The last note.' && /<w:footnoteRef\/>/.test(fnXml) && /<w:endnoteRef\/>/.test(enXml)
      && /w:type="separator"/.test(fnXml) && /w:type="continuationSeparator"/.test(fnXml) && /w:type="separator"/.test(enXml)
      && /<w:endnotePr><w:numFmt w:val="lowerRoman"\/><\/w:endnotePr>/.test(all.doc)
      && /Target="footnotes\.xml"/.test(relsXml) && /Target="endnotes\.xml"/.test(relsXml) && /\/word\/footnotes\.xml/.test(typesXml) && /\/word\/endnotes\.xml/.test(typesXml),
    { names, fn: fnXml.slice(-400), en: enXml.slice(-300), doc: all.doc.slice(0, 900) });
  const sect = (/<w:sectPr>[\s\S]*<\/w:sectPr>/.exec(all.doc) || [''])[0];
  const everything = Object.values(all.z.files).join('\n');
  ok('D8: US Letter, one-inch margins, a page number in the foot, and nothing she did not write',
    /<w:pgSz w:w="12240" w:h="15840"\/>/.test(sect) && /w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/.test(sect) && /footerReference/.test(sect) && /w:instr=" PAGE "/.test(all.z.files['word/footer1.xml'])
      && !names.some((x) => /docProps|comments/.test(x)) && !/<w:(ins|del|comment|author)\b|w:author=|DATE|CREATEDATE|SAVEDATE|dc:creator/.test(everything),
    { sect, names });

  const some = make('The Long Day', parts, ['b']);
  const none = D.proseDocx('The Long Day', parts, [], null, null);
  const board = make(null, [part('k', '', 'x', { txt: '**stars** # not a heading\n- not a list', plain: true })]);
  ok('D9: the ticked Sections only; none ticked makes no file; a part that is not prose keeps its characters',
    JSON.stringify(some.ps.map((p) => p.text).filter(Boolean)) === JSON.stringify(['The Long Day', 'Evening', 'Nobody comes.']) && none === null
      && board.ps.map((p) => p.text).join('\n').includes('**stars** # not a heading') && board.ps.every((p) => !p.style && !p.num),
    { some: some.ps.map((p) => p.text), none: none === null, board: board.ps.map((p) => [p.text, p.style, p.num]) });

  const two = [
    part('x', '', `One.${mark('1')} Again, the same.${mark('1')}`, { notes: [note('1', false, 'With *care*.'), note('9', false, 'Cited nowhere.')] }),
    part('y', '', `Two.${mark('1')}`, { notes: [note('1', false, 'The second Section\'s own.')] }),
  ];
  const both = make(null, two), alone = make(null, two, ['y']);
  const bf = both.z.files['word/footnotes.xml'] ?? '', af = alone.z.files['word/footnotes.xml'] ?? '';
  const one1 = find(both.ps, 'One. Again, the same.1');
  ok('D10: a note\'s marks are runs, one note cited twice is one Word note, a note cited nowhere still goes out, and the count runs across Sections and starts again for the ticked ones',
    (both.doc.match(/<w:footnoteReference /g) || []).length === 2 && /<w:footnoteReference w:id="2"\/>/.test(both.doc) && one1?.runs.some((r) => r.text === '1' && r.on === 'sup')
      && /<w:i\/><\/w:rPr><w:t xml:space="preserve">care<\/w:t>/.test(bf) && !bf.includes('Cited nowhere') && !!find(both.ps, 'Cited nowhere.') && noteText(bf, 'footnote', 2) === ' The second Section\'s own.'
      && (alone.doc.match(/<w:footnoteReference /g) || []).length === 1 && noteText(af, 'footnote', 1) === ' The second Section\'s own.' && !('word/endnotes.xml' in both.z.files)
      && Object.values(both.z.files).every((x) => wellFormed(x) === ''),
    { texts: both.ps.map((p) => p.text), bf: bf.slice(-500), af: af.slice(-300) });

  const bare = make('The Long Day', [part('a', 'Morning', '**Late** again.\n\n- rope\n- salt\n\n> said', { txt: '' })]);
  const sum = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${bare.z.files[n]}`).join('\n')).digest('hex');
  // SUPERSEDED (EXPORT, Dec 24: a Word file now marks her Sections with hidden bookmarks, so it comes back as the same ones; nothing of them shows in Word). The line as it stood:
  //> ok('D11 (control): a Page with no notes is written exactly as it was', sum === 'e56952da797b8d5cd1cf2595b6e2674206ffd2e127b0e854a9f95cfae19a6c42', { sum, names: Object.keys(bare.z.files) });
  const unmarked = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${bare.z.files[n].replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n')).digest('hex');
  // SUPERSEDED (EXPORT, Dec 26; Fable, 4:08 am: the last line of a list leaves the room any paragraph leaves). The style sheet's list line is Word's own contextualSpacing now: the one difference in the
  // Word parts, put back here before the sum. The line as it stood:
  //> ok('D11 (control): a Page with no notes is written exactly as it was, but for the hidden marks of its Sections', unmarked === 'e56952da797b8d5cd1cf2595b6e2674206ffd2e127b0e854a9f95cfae19a6c42' && sum !== unmarked, { sum, unmarked, names: Object.keys(bare.z.files) });
  const LIST = '<w:pPr><w:contextualSpacing/></w:pPr></w:style>', styled = bare.z.files['word/styles.xml'] ?? '';
  // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head under another has its own room over and under it, single, in the Word file). The old line, verbatim:
  //> const asWas = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${(n === 'word/styles.xml' ? styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') : bare.z.files[n]).replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n')).digest('hex');
  const HEADROOM = /(<w:pStyle w:val="Heading\d"\/>(?:<w:[a-zA-Z]+\/>)*)<w:spacing w:before="\d+" w:after="\d+" w:line="240" w:lineRule="auto"\/>/g;
  const asWas = crypto.createHash('sha256').update(Object.keys(bare.z.files).sort().map((n) => `${n}\n${(n === 'word/styles.xml' ? styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') : bare.z.files[n]).replace(HEADROOM, '$1').replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n')).digest('hex');
  ok('D11 (control): a Page with no notes is written exactly as it was, but for the hidden marks of its Sections and the list style\'s own line', asWas === 'e56952da797b8d5cd1cf2595b6e2674206ffd2e127b0e854a9f95cfae19a6c42' && styled.split(LIST).length === 2 && sum !== unmarked, { sum, unmarked, asWas, names: Object.keys(bare.z.files) });
} catch (e) {
  for (const name of NAMES) if (!checks.some((c) => c.name.startsWith(name + ':'))) ok(`${name}: it ran`, false, String((e && e.stack) || e).slice(0, 600));
}
done();
