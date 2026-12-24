// THE WORLD PACK IN WORD AND PDF, ITS PAGES (EXPORT; Fable, Dec 24, 8:01 am, "for L116, small"). The real modules, no browser: her Boards as packDoc hands them to the writers, then Word's XML and the PDF's runs.
//   K1  Word: each Board after the first begins a page; the first stands under the title
//   K2  PDF: the same, each Board's name the first line of its page
//   K3  Word: a Card's name keeps with its words; one with no words keeps only its own lines
//   K4  PDF: no Card's name ends a page; the line after it is on the same page
//   K5  PDF: a Board's name stands over a Card's, and the title over a Board's
//   K6  Word: the words under her Map have a paragraph's space
//   K7  a Map Board she never named says her World's name in its strap; a name she gave stays
// Run: node scripts/harness/world-pack-pages-unit-dec24.mjs (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.resolve(HERE, '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const NAMES = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7'];
const checks = [];
const ok = (name, pass, detail) => { checks.push({ name, pass: !!pass }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const done = () => {
  for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, 'not reached');
  const failed = checks.filter((c) => !c.pass).length;
  console.log(failed ? `\nWORLD-PACK-PAGES-UNIT VERIFY: FAIL (${failed}/${checks.length} failed)` : `\nWORLD-PACK-PAGES-UNIT VERIFY: PASS (${checks.length} checks)`);
  process.exit(failed ? 1 : 0);
};

const TERMS = { boardKindMap: 'Map', reorgUntitled: 'Untitled', exportWorldName: '{name} World', figOutPicture: 'Picture', figOutMissing: 'Missing', exportPackConnected: 'Connected To', exportPackChart: 'Family Tree', eventKind: 'Event', eventFieldWhen: 'When', guideProjBoardTimeline: 'Timeline', cardFieldPlain: 'Field' };
const stubs = {
  core: { cache: { journalEntries: [] } }, systemBoards: { getSystemKind: () => null }, deskLexicon: { deskTerm: (k) => TERMS[k] ?? k },
  persistence: { getDrawer: () => null, getJournalEntry: () => null, getPageLinksOf: () => [] }, place: { isDefaultRoot: () => false }, files: { fileUrl: async () => null },
  download: { triggerDownload: () => false }, worldRoomStore: { worldBoardsOf: () => [] },
};
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    const base = p.split('/').pop();
    if (stubs[base]) return stubs[base];
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)));
  }, m, m.exports);
  return m.exports;
}

let WP, F, X, P, W, fonts;
try {
  WP = load(path.join(SRC, 'store', 'worldPack.ts'));
  F = load(path.join(SRC, 'reorg', 'worldPackFiles.ts'));
  X = load(path.join(SRC, 'store', 'proseDocx.ts'));
  P = load(path.join(SRC, 'store', 'prosePdf.ts'));
  W = load(path.join(SRC, 'store', 'pdfWriter.ts'));
  const face = async (name) => W.readWoff(new Uint8Array(fs.readFileSync(path.resolve(HERE, '..', '..', 'node_modules', '@fontsource', 'courier-prime', 'files', `courier-prime-${name}.woff`))));
  fonts = [];
  for (const style of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await face(`${set}-${style}`));
} catch (e) { ok('K1', false, String(e && e.stack || e)); done(); }

// her world: a Map with one place, a Board of rules long enough to run over pages, a Timeline
const words = { event: 'Event', when: 'When', timeline: 'Timeline', field: 'Field', connected: 'Connected To', chart: 'Family Tree' };
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const place = def('studio-place', 'Place', [{ id: 'size', name: 'Size', type: 'text' }]);
const meta = { id: 'mm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: '{"z":""}', at: '2026-01-01' } };
const RULES = Array.from({ length: 40 }, (_, i) => card(`r${i}`, i % 9 === 4 ? `Rule ${i + 1}` : `Rule ${i + 1}\nSalt is owed at midwinter.`));
const boards = [
  { id: 'map', name: 'Map', boxes: [meta, place, card('varn', 'Varn', { cardKind: 'studio-place', fields: { size: 'town' } })] },
  { id: 'rules', name: 'Rules', boxes: RULES },
  { id: 'time', name: 'Timeline', boxes: [card('t1', 'The flood takes the mill', { fields: { when: 'Year 412' } })] },
];
const read = WP.packBoards({ boards, words, pageName: () => null });
const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]);
const drawings = { map: { kind: 'picture', above: [], below: [], head: [], rows: [], right: [], part: 1, alt: 'The Salt Road', words: { picture: 'Picture', missing: 'Missing' }, art: { jpeg, w: 100, h: 60 } } };
const doc = F.packDoc('The Salt Road', read, drawings);
const names = RULES.map((c) => c.text.split('\n')[0]);

// ---- Word
const zipped = X.proseDocx(doc.title, doc.parts, null);
const unzip = (b) => { const buf = Buffer.from(b), out = {}; for (let at = 0; at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50;) { const size = buf.readUInt32LE(at + 18), n = buf.readUInt16LE(at + 26), x = buf.readUInt16LE(at + 28); out[buf.slice(at + 30, at + 30 + n).toString()] = buf.slice(at + 30 + n + x, at + 30 + n + x + size); at += 30 + n + x + size; } return out; };
const xml = unzip(zipped)['word/document.xml'].toString('utf8');
const ps = Array.from(xml.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g), (m) => ({ pPr: (m[1].match(/^<w:pPr>([\s\S]*?)<\/w:pPr>/) || [''])[0], words: Array.from(m[1].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (t) => t[1]).join(''), drawing: m[1].includes('<w:drawing>') }));
const heading = (s) => ps.find((p) => p.words === s && p.pPr.includes('Heading2'));
ok('K1', !!heading('Map') && !heading('Map').pPr.includes('pageBreakBefore') && !!heading('Rules')?.pPr.includes('<w:pageBreakBefore/>') && !!heading('Timeline')?.pPr.includes('<w:pageBreakBefore/>') && !ps[0].pPr.includes('pageBreakBefore'), [ps[0], heading('Map'), heading('Rules'), heading('Timeline')]);
const nameP = (s) => ps.find((p) => p.words.startsWith(s) && !p.pPr.includes('Heading'));
const worded = nameP('Rule 1'), plain = nameP('Rule 5');
ok('K3', !!worded?.pPr.includes('<w:keepNext/>') && worded.pPr.includes('<w:keepLines/>') && !!plain?.pPr.includes('<w:keepLines/>') && !plain.pPr.includes('<w:keepNext/>'), [worded, plain]);
const pic = ps.find((p) => p.drawing);
ok('K6', !!pic && !pic.pPr.includes('w:after="0"'), pic?.pPr);

// ---- PDF
const out = P.prosePdf(doc.title, doc.parts, null, fonts);
const pages = out.pages ?? [];
const linesOf = (p) => { const by = new Map(); for (const r of p.runs) by.set(r.y, [...(by.get(r.y) ?? []), r]); return [...by].sort((a, b) => b[0] - a[0]).map(([y, rs]) => ({ y, text: rs.map((r) => r.text).join(''), size: rs[0].size ?? 12 })); };
const sheets = pages.map(linesOf);
const where = (s) => sheets.findIndex((ls) => ls.some((l) => l.text === s && l.size > 12));
ok('K2', sheets.length >= 4 && where('Map') === 0 && where('Timeline') === 1 && sheets[1][0].text === 'Timeline' && where('Rules') === 2 && sheets[2][0].text === 'Rules', sheets.map((ls) => ls.slice(0, 2).map((l) => l.text)));
// a name with words under it never ends a page
const found = names.every((n) => sheets.flat().some((l) => l.text === n));
const split = names.filter((n, i) => RULES[i].text !== n && sheets.some((ls) => ls[ls.length - 1]?.text === n));
ok('K4', sheets.length >= 4 && found && split.length === 0, { found, split, ends: sheets.map((ls) => ls[ls.length - 1]?.text) });
const size = (s) => sheets.flat().find((l) => l.text === s)?.size;
ok('K5', size('Rules') > size('Rule 1') && size('The Salt Road') > size('Rules') && size('Rule 1') === 12, [size('The Salt Road'), size('Rules'), size('Rule 1')]);

ok('K7', typeof WP.mapTitle === 'function' && WP.mapTitle('Map', ['Map', 'Untitled'], 'The Salt Road') === 'The Salt Road' && WP.mapTitle('', ['Map'], 'The Salt Road') === 'The Salt Road' && WP.mapTitle('The Cold Coast', ['Map', 'Untitled'], 'The Salt Road') === 'The Cold Coast', typeof WP.mapTitle);
done();
