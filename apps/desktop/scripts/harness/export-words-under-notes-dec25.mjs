// HER WORDS WRITTEN UNDER A NOTE GO ABOVE THE NOTES IN WHAT GOES OUT (Fable, Dec 25, 8:03 pm: "Yes: what she writes under a note goes above the notes. INK does it, it is the editor's; you hold the file's side").
// A note is a note only at the end of a Page, so a line written under one (the editor let her, before INK's mend) turned it into words: Word and PDF printed "[^1]: ..." on the page.
// Browserless: the real store, publishing, writers, bundled.
//   WU1  Word: her words under the note are words, the note is a footnote, and no "[^1]" is printed
//   WU2  PDF: the same
//   WU3  plain text and Markdown: the same words, the note listed as a note
//   WU4  a line shaped like a note that nothing cites stays where she wrote it
//   WU5  a Page with its notes at the end goes out as it did
// Run: node scripts/harness/export-words-under-notes-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const done = () => { console.log(fails ? `\nEXPORT-WORDS-UNDER-NOTES-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-WORDS-UNDER-NOTES-DEC25 VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { publicationText } from './reorg/publishingText';",
        "export { proseDocx } from './store/proseDocx';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
        "export { makeFile } from './store/importFile/make';",
              ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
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
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;
  const { parseXml } = await import('../mini-xml.mjs');

  const ENTRY = (id, text) => ({ id, text, pageType: 'page', origin: 'loose', source: 'page', createdAt: '2026-12-25T00:00:00.000Z', updatedAt: '2026-12-25T00:00:00.000Z' });
  const LAMP = 'The keeper lit the lamp.[^1]', NOTE = '[^1]: Harbor Log, p. 3.', AFTER = 'She wrote this after the note was made.';
  S.saveJournalEntry(ENTRY('under', `${LAMP}\n\n${NOTE}\n\n${AFTER}`));
  S.saveJournalEntry(ENTRY('uncited', `A line about marks.\n\n[^x]: this is only how I write it\n\nAnd more.`));
  S.saveJournalEntry(ENTRY('plain', `${LAMP}\n\nMore words.\n\n${NOTE}`));
  const fileOf = (bytes, want) => {
    const b = Buffer.from(bytes);
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      if (b.toString('utf8', at + 30, at + 30 + name) === want) return b.toString('utf8', from, from + size);
      at = from + size;
    }
    return '';
  };
  const textOf = (xml) => (xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>/gs) ?? []).map((x) => x.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
  const out = async (id) => {
    const pub = S.readPublication(id);
    const bytes = S.proseDocx(pub.title, pub.parts, null);
    const printed = await S.publicationPrint(pub, null);
    return { pub, doc: textOf(fileOf(bytes, 'word/document.xml')), notes: fileOf(bytes, 'word/footnotes.xml').replace(/<[^>]+>/g, ' '), xml: fileOf(bytes, 'word/document.xml'),
      pdf: (printed?.pages ?? []).map((pg) => pg.runs.map((r) => r.text).join(' ')).join(' | ').replace(/\s+/g, ' '),
      txt: S.publicationText(pub.title, pub.parts, 'txt', null).content, md: S.publicationText(pub.title, pub.parts, 'md', null).content };
  };

  const u = await out('under');
  ok('WU1 Word: her words under the note are words, the note a footnote, and no "[^1]" printed', u.doc.includes(AFTER) && !u.doc.some((t) => t.includes('[^')) && /<w:footnoteReference /.test(u.xml) && u.notes.includes('Harbor Log, p. 3.') && !u.doc.some((t) => t.includes('Harbor Log')), { doc: u.doc, notes: u.notes.slice(-120) });
  ok('WU2 PDF: the same', u.pdf.includes(AFTER) && !u.pdf.includes('[^') && u.pdf.includes('Harbor Log, p. 3.') && u.pdf.indexOf(AFTER) < u.pdf.indexOf('Harbor Log'), u.pdf);
  ok('WU3 plain text and Markdown: her words, then the note listed as a note', u.txt.includes(AFTER) && !u.txt.includes('[^') && u.txt.indexOf(AFTER) < u.txt.indexOf('[1] Harbor Log') && u.md.indexOf(AFTER) < u.md.indexOf('[^1]: Harbor Log'), { txt: u.txt, md: u.md });
  const x = await out('uncited');
  ok('WU4 a line shaped like a note that nothing cites stays where she wrote it', x.doc.join('\n').includes('A line about marks.\n[^x]: this is only how I write it\nAnd more.'), x.doc);
  const q = await out('plain');
  ok('WU5 a Page with its notes at the end goes out as it did', q.doc.join('\n').includes('The keeper lit the lamp.\nMore words.') && q.md === 'The keeper lit the lamp.[^1]\n\nMore words.\n\n[^1]: Harbor Log, p. 3.\n', { doc: q.doc, md: q.md });
} catch (e) {
  ok('the modules load and run', false, String((e && e.stack) || e).slice(0, 900));
}
done();
