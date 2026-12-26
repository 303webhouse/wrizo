// A LIST OF SOURCES HANGS IN HER FILES AS IT DOES ON HER PAGE (EXPORT's student walk, Dec 25). MLA 9, APA 7 and Chicago all set it: each entry's later lines half an inch in.
// The screen hangs it (styles: .forward-only-editor[data-template='bibliography'] .wz-row); the Word file and the PDF set it flush. Browserless: the real store, publishing and writers, bundled.
//   HG1  publishing marks the list of sources, and no other Section
//   HG2  Word: each entry is a paragraph hung half an inch; its heading and the other Sections' paragraphs are not
//   HG3  PDF: an entry's later lines stand 36 pt right of its first; a paragraph of the Page's own does not move
// Run: node scripts/harness/export-hang-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const res = await build({
  stdin: {
    contents: [
      "export * from './store/persistence';",
      "export { readPublication, publicationPrint } from './reorg/publishing';",
      "export { proseDocx } from './store/proseDocx';",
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
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
const m = { exports: {} };
new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
const S = m.exports;

const BODY = 'Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many of them stayed for decades, and this paper asks what it was that held them there.';
const ENTRY_A = 'Bell, Ada. *The Keeper at Night: A Long Account of the Lives Lived at the Lights of the Northern Coast*. Harbor Press, 1998.';
const ENTRY_B = 'Okafor, Ben. "Oil and Silence." *Maritime Studies*, vol. 7, no. 1, 2015, pp. 5-19, https://doi.org/10.1000/oil.2015.7.';
const doc = S.createBinder('Keeping the Light');
const body = S.createBinderPage(doc.id, 'manuscript'), list = S.createBinderPage(doc.id, 'manuscript');
S.saveJournalEntry({ ...S.getJournalEntry(body.id), text: BODY, orderIndex: 0 });
S.saveJournalEntry({ ...S.getJournalEntry(list.id), text: `${ENTRY_A}\n${ENTRY_B}`, orderIndex: 1, pageSettings: { ...S.getJournalEntry(list.id).pageSettings, name: 'Works Cited', template: 'bibliography' } });

const pub = S.readPublication(body.id);
const hung = (pub?.parts ?? []).map((p) => p.hang === true);
ok('HG1 publishing marks the list of sources, and no other Section', hung.length === 2 && !hung[0] && hung[1], { parts: (pub?.parts ?? []).map((p) => ({ name: p.name, hang: p.hang })) });

// Word: a stored (not compressed) zip, as store/zipStore.ts writes it
const bytes = Buffer.from(S.proseDocx(pub.title, pub.parts, null));
let xml = '';
for (let at = 0; at + 30 < bytes.length && bytes.readUInt32LE(at) === 0x04034b50;) {
  const size = bytes.readUInt32LE(at + 18), name = bytes.readUInt16LE(at + 26), extra = bytes.readUInt16LE(at + 28), from = at + 30 + name + extra;
  if (bytes.toString('utf8', at + 30, at + 30 + name) === 'word/document.xml') xml = bytes.toString('utf8', from, from + size);
  at = from + size;
}
const paras = xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>/gs) ?? [];
const has = (p) => /<w:ind w:left="720" w:hanging="720"\/>/.test(p);
const para = (words) => paras.find((p) => p.replace(/<[^>]+>/g, '').includes(words)) ?? '';
const a = para('Bell, Ada.'), b = para('Okafor, Ben.'), head = para('Works Cited'), own = para('Lighthouse keepers');
ok('HG2 Word: each entry hung half an inch; the heading and the Page\'s paragraph not', !!a && !!b && has(a) && has(b) && !!head && !has(head) && !!own && !has(own), { a: a.slice(0, 200), head: head.slice(0, 120), own: own.slice(0, 120) });

const printed = await S.publicationPrint(pub, null);
const lines = [];
for (const [k, page] of (printed?.pages ?? []).entries()) {
  const at = new Map();
  for (const r of page.runs) { const key = `${k}:${Math.round(r.y * 10)}`; const l = at.get(key) ?? { page: k, y: r.y, x: Infinity, text: '' }; l.x = Math.min(l.x, r.x); l.text += r.text; at.set(key, l); }
  lines.push(...[...at.values()].sort((p, q) => q.y - p.y || 0));
}
const step = (words) => { const i = lines.findIndex((l) => l.text.includes(words)); return i < 0 || !lines[i + 1] ? null : Math.round((lines[i + 1].x - lines[i].x) * 10) / 10; };
const sa = step('Bell, Ada.'), sb = step('Okafor, Ben.'), so = step('Lighthouse keepers');
ok('HG3 PDF: an entry\'s later lines 36 pt right of its first; the Page\'s own paragraph flush', sa === 36 && sb === 36 && so === 0, { entryA: sa, entryB: sb, own: so, first: lines.slice(0, 8).map((l) => [l.x, l.text.slice(0, 30)]) });

console.log(`EXPORT-HANG-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails ? 1 : 0);
