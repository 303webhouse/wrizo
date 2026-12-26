// A POEM IN HER FILES (NOMAD; Fable, Dec 26, 10:34 am: a poet's evening, "the line breaks that must hold"). BROWSERLESS. A line set in is a paragraph of its own in a file, and each stood a blank line from the next: one stanza went out as five.
//   F1  Word: the lines of a stepped stanza stand together, and only its last leaves room under it
//   F2  the PDF: they stand one line apart, and the next stanza further
//   F3  her white space: three blank lines between two poems are three in Word, in the PDF and in the count, not one
//   F4  the web page: the same stanza has no room inside it, and the white space is kept
//   F5  a Contents lists a poem with no name by its first line, in the list and in the files; a story's Section with no name is left out, as before
//   F6  the Word file comes back with the stanza's lines together (its steps are not read back from Word, here or in prose: as before)
//   F7  control: running prose is laid as it was
//   F8  a line that turns over goes on half an inch farther in than it began, in Word (a hanging indent), in the PDF and on the web page; a line set to the middle does not (Fable, 11:52 am)
//   F9  "Poem 1" is no title: out of the files' names and out of the Contents, which lists that poem by its first line; a name of hers stands; a story's Section named "Poem 1" is hers
//   F11 a poem in a submission: each line at its half inch or its own step, her white space under the last line of a stanza alone, a blank line between two stanzas, in Word and the PDF (EXPORT, 12:16 pm)
//   F12 the app's own web page of a poem comes back whole, its stanzas and its steps
//   F13 a step stops at nine, in Word and the PDF, as on her page
//   F10 a stanza taller than a page runs on from where it stands; one that fits a page is not broken
// Run: node scripts/harness/poem-files-unit-dec26.mjs   (from apps/desktop)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (entry, mutate) => {
  const plugins = mutate ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: mutate.file }, (a) => { const t = readFileSync(a.path, 'utf8'); if (!t.includes(mutate.find)) throw new Error('mutant text not found: ' + mutate.find); return { contents: t.replace(mutate.find, mutate.to), loader: 'ts' }; }); } }] : [];
  const r = await build({ stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty' }, plugins });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
const J = JSON.stringify, EXPECTED = 14;
let failed = 0, total = 0;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined || pass ? '' : '  ' + J(detail).slice(0, 900)}`); };
const STAIRS = 'down\n\tand down\n\t\tand down\nto the wet door\n\t(it was never locked)', AFTER = 'You rang it for the living;\nthe living went to bed.', MD = `${STAIRS}\n\n${AFTER}\n\n\n\nTide`;
const part = (md, poem) => ({ id: 'a', name: '', level: 0, md, src: md, txt: md, html: '', ...(poem ? { poem: true } : {}) });
const xmlOf = (bytes) => { const s = Buffer.from(bytes).toString('utf8'), a = s.indexOf('<w:document '); return s.slice(a, s.indexOf('</w:document>', a)); };
const paras = (xml) => (xml.match(/<w:p>(?:(?!<\/w:p>).)*<\/w:p>/gs) || []).map((p) => ({ words: (p.match(/<w:t[^>]*>[^<]*/g) || []).map((t) => t.replace(/<[^>]*>/, '')).join('/'), after: /w:after="(\d+)"/.exec(p)?.[1] ?? null }));
try {
  const V = await load("export { proseDocx } from './store/proseDocx'; export { prosePdf } from './store/prosePdf'; export { readWoff } from './store/pdfWriter'; export { paragraphUnits } from './store/pageBreaks'; export { markdownToHtml } from './reorg/publishingHtml'; export { publicationText } from './reorg/publishingText';");
  const fonts = []; for (const style of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await V.readWoff(new Uint8Array(readFileSync(join(DESKTOP, 'node_modules/@fontsource/courier-prime/files', `courier-prime-${set}-${style}.woff`)))));
  const word = paras(xmlOf(V.proseDocx(null, [part(MD, true)], null))), at = (w) => word.find((p) => p.words.startsWith(w));
  const five = word.slice(0, 5); ok('F1 Word: the four lines before the last leave no room, and the last leaves a paragraph\'s', five.length === 5 && five.slice(0, 4).every((p) => p.after === '0') && five[4].after === null && /never locked/.test(five[4].words), five);
  const runs = V.prosePdf(null, [part(MD, true)], null, fonts).pages.flatMap((p) => p.runs), y = (w) => runs.find((r) => r.text.includes(w))?.y ?? NaN, steps = ['down', 'to the wet', '(it was', 'You rang', 'the living went', 'Tide'].map(y), ys = [...new Set(runs.map((r) => r.y))], gaps = ys.slice(1).map((v, i) => Math.round((ys[i] - v) * 100) / 100), pitch = gaps[0];
  ok('F2 the PDF: the five lines one line apart, then the room of a stanza', gaps.length === 7 && gaps.slice(0, 4).every((g) => g === pitch) && gaps[4] > pitch && gaps[5] === pitch, { gaps, steps });
  const room = gaps[4] - pitch, units = V.paragraphUnits(MD.split('\n'), MD.split('\n').map((_, i) => ({ h: 10, n: 1, starts: [0], base: i * 100 })), 6, false, true), pt = +(at('the living went')?.after ?? 0) / 20;
  ok('F3 three blank lines between two poems are kept in the PDF, in Word and in the count', Math.abs(gaps[6] - (pitch * 3 + room)) < 0.05 && pt > 12 + 2 * 12 && units.length === 3 && units[1].before === 6 && units[2].before === 26, { last: gaps[6], want: pitch * 3 + room, pt, units: units.map((u) => [u.n, u.before ?? 0]) });
  const web = V.markdownToHtml(MD, { verse: true }), ps = web.match(/<p[^>]*>/g) ?? [];
  ok('F4 the web page: no room inside the stanza, her white space kept, and her words the same', ps.length === 8 && ps.slice(0, 4).every((p) => /margin-bottom:0/.test(p)) && ps.slice(1, 5).every((p) => /margin-top:0/.test(p)) && !/margin-bottom/.test(ps[4]) && /margin-bottom:0/.test(ps[5]) && /margin-top:4em/.test(ps[7]) && web.replace(/<br>|<\/p>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() === MD.replace(/\s+/g, ' ').trim(), web);
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
  const B = await load("export { contentsRows } from './store/builtSources';");
  const secs = (poem) => [{ id: 't', name: 'Table of Contents', level: 0 }, { id: 'a', name: 'Low Water', level: 0, poem, text: 'At low water' }, { id: 'b', name: '', level: 0, poem, text: '\n\n## **Salt**\n\nSalt is what they called it then,' }, { id: 'c', name: '', level: 0, poem, text: '  ' }, { id: 'd', name: 'Notes', level: 0, poem, text: '' }], list = (poem) => B.contentsRows('t', secs(poem)).map((r) => r.name);
  ok('F5 a poem with no name is listed by its first line; an empty one is not; a story\'s Section with no name is left out', J(list(true)) === J(['Low Water', 'Salt', 'Notes']) && J(list(false)) === J(['Low Water', 'Notes']), [list(true), list(false)]);
  const doc = (poem) => secs(poem).map((s) => ({ id: s.id, name: s.name, level: 0, md: s.text ?? '', src: s.text ?? '', txt: s.text ?? '', html: '<p>x</p>', ...(s.id === 't' ? { contents: true } : poem ? { poem: true, ...(s.name ? {} : { listed: (s.text ?? '').trim() ? 'Salt' : '' }) } : {}) })), text = (poem) => V.publicationText(null, doc(poem), 'md', null).content;
  ok('F5b and so in the files', /- Low Water\n- Salt\n- Notes/.test(text(true)) && /- Low Water\n- Notes/.test(text(false)), [text(true).slice(0, 200), text(false).slice(0, 200)]);
  const { parseXml } = await import('../mini-xml.mjs'), I = await load("export { readDocx } from './store/importFile/docx'; export { planImport } from './store/importFile/plan';");
  const back = I.planImport(await I.readDocx(V.proseDocx(null, [part(MD, true)], null), { parse: parseXml }), 'Stairs.docx').sections.map((x) => x.text ?? '').join('\n\n').trim();
  ok('F6 the Word file comes back with the stanza\'s lines together', back.startsWith(STAIRS.replace(/\t/g, '')), back.slice(0, 200));
  const TURN = 'One net, and in the net one hole, and in the hole the whole of the harbor with its lamps lit and its boats turned over for the winter and the wall', LM = `${TURN}\n\t${TURN}\n>< ${TURN}`, xml = xmlOf(V.proseDocx(null, [part(LM, true)], null)), inds = (xml.match(/<w:p>(?:(?!<\/w:p>).)*<\/w:p>/gs) || []).map((p) => /<w:ind [^>]*>/.exec(p)?.[0] ?? null);
  const rowsOf = (md) => { const by = new Map(); for (const r of V.prosePdf(null, [part(md, true)], null, fonts).pages[0].runs) if (!by.has(r.y) || r.x < by.get(r.y)) by.set(r.y, r.x); return [...by.values()].map(Math.round); };
  const rows = rowsOf(`${TURN}\n\t${TURN}`), third = Math.floor(rows.length / 2), lefts = [rows[0], rows[1], rows[third], rows[third + 1]], hung = V.markdownToHtml(LM, { verse: true }).match(/<p[^>]*>/g);
  ok('F8 the rest of a long line half an inch farther in than it began, in Word, the PDF and the web page; not a line set to the middle', J(inds) === J(['<w:ind w:left="720" w:hanging="720"/>', '<w:ind w:left="1440" w:hanging="720"/>', null]) && J(lefts) === J([72, 108, 108, 144]) && /margin-left:3em;text-indent:-3em/.test(hung[0]) && /margin-left:5em;text-indent:-3em/.test(hung[1]) && !/text-indent/.test(hung[2]), { inds, rows, hung });
  const S = await load("export { herNames } from './reorg/sectionAsks';"), hers = ['Title Page', 'Poem 1', 'Low Water', 'Poem 3', 'Notes'], out = [...S.herNames(hers, 'poem')], listed = B.contentsRows('t', [{ id: 't', name: 'Table of Contents', level: 0 }, { id: 'a', name: 'Poem 1', level: 0, poem: true, unsaid: true, bare: true, text: 'Stairs\n\ndown' }, { id: 'b', name: 'Low Water', level: 0, poem: true, text: 'At low water' }, { id: 'c', name: 'Poem 3', level: 0, poem: true, unsaid: true, bare: true, text: '' }, { id: 'd', name: 'Notes', level: 0, poem: true, text: '' }]).map((r) => r.name);
  const printed = V.publicationText(null, [{ id: 't', name: 'Table of Contents', level: 0, md: '', src: '', txt: '', html: '<p>x</p>', contents: true }, { id: 'a', name: 'Poem 1', level: 0, md: 'Stairs', src: 'Stairs', txt: 'Stairs', html: '<p>x</p>', poem: true, unsaid: true, bare: true, listed: 'Stairs' }], 'md', null).content;
  ok('F9 "Poem 1" is no title: out of the files and the Contents, which has the poem by its first line', J(out) === J(['poem 1', 'poem 3']) && S.herNames(['Poem 1', 'Low Water'], 'story').size === 0 && J(listed) === J(['Stairs', 'Low Water', 'Notes']) && /- Stairs/.test(printed) && !/Poem 1/.test(printed), { out, listed, printed });
  const V2 = (n) => Array.from({ length: n }, (_, i) => `line ${i + 1} of it`).join('\n'), tops = (md) => V.prosePdf(null, [part(md, true)], null, fonts).pages.map((p) => p.runs.length), whole = tops(`${V2(20)}\n\n${V2(20)}`), tall = tops(`${V2(12)}\n\n${V2(40)}`);
  ok('F10 a stanza that fits a page is not broken; one taller than a page runs on from where it stands', J(whole) === J([20, 20]) && tall[0] > 14 && tall.reduce((a, b) => a + b, 0) === 52, { whole, tall });
  const M = await load("export { manuscript } from './store/submission'; export { submissionDocx, submissionPdf } from './store/submissionFiles';"), three = 'one line\n\t\ttwo line\nthree line\n\n\n\nfour line\n\nfive line';
  const front = { face: 'courier', author: 'Ida Holm', contact: ['Ida Holm'], words: '10 words', title: 'Three', book: false }, ms = M.manuscript([{ id: 'a', name: 'Three', level: 0, md: three, src: three, txt: three, html: '', poem: true }], null, front), raw = Buffer.from(M.submissionDocx(ms)).toString('utf8'), mp = (raw.slice(raw.indexOf('<w:body>'), raw.indexOf('</w:body>')).match(/<w:p>(?:(?!<\/w:p>).)*<\/w:p>/gs) || []).filter((p) => / line</.test(p)).map((p) => [/w:after="(\d+)"/.exec(p)?.[1], /w:firstLine="(\d+)"/.exec(p)?.[1] ?? null]);
  const mr = M.submissionPdf(ms, fonts).pages.flatMap((p, k) => p.runs.filter((r) => /^(one|two|three|four|five) line/.test(r.text)).map((r) => [k, Math.round(r.x), Math.round(r.y)])), drop = mr.slice(1).map((r, i) => (r[0] === mr[i][0] ? mr[i][2] - r[2] : 'page'));
  ok('F11 a poem in a submission keeps its half inch, its steps and its white space, in Word and the PDF', J(mp) === J([['0', '720'], ['0', '1440'], ['1440', '720'], ['480', '720'], ['0', '720']]) && J(mr.map((r) => r[1])) === J([108, 144, 108, 108, 108]) && J(drop.filter((d) => d !== 'page')) === J([24, 24, 96, 48].filter((_, i) => drop[i] !== 'page')), { mp, mr, drop });
  const { parseHtml } = await import('../mini-html.mjs'), O = await load("export { readDraft } from './store/importFile/open'; export { planImport } from './store/importFile/plan';");
  const page = V.publicationText(null, [{ ...part(MD, true), name: 'Stairs', html: V.markdownToHtml(MD, { verse: true }) }], 'html', null).content, home = O.planImport(await O.readDraft('stairs.html', new TextEncoder().encode(page), { parse: parseXml, parseHtml }), 'stairs.html').sections.map((x) => x.text ?? '').join('\n\n').trim();
  ok('F12 the app\'s own web page of a poem comes back whole, its stanzas and its steps', home.includes(`${STAIRS}\n\n${AFTER}\n\nTide`), home.slice(0, 300));
  const deep = `${'\t'.repeat(14)}far in`, dx = /<w:ind w:left="(\d+)"/.exec(xmlOf(V.proseDocx(null, [part(deep, true)], null)))?.[1], px = Math.round(V.prosePdf(null, [part(deep, true)], null, fonts).pages[0].runs[0].x);
  ok('F13 a step stops at nine, in Word and the PDF', dx === String(10 * 720) && px === 72 + 9 * 36, { dx, px });
  const prose = paras(xmlOf(V.proseDocx(null, [part(MD, false)], null)));
  ok('F7 control: the same lines in prose are laid as they were', prose.length === 7 && prose.every((p) => p.after === null), prose);
} catch (e) { ok('the modules load and run', false, String(e?.stack || e).slice(0, 700)); }
console.log(`POEM-FILES-UNIT-DEC26 VERIFY: ${failed || total !== EXPECTED ? 'FAIL' : 'PASS'} - ${total - failed} of ${total}, ${EXPECTED} expected`);
process.exit(failed || total !== EXPECTED ? 1 : 0);
