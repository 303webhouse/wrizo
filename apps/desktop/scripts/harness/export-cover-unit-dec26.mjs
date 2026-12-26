// AN E-BOOK'S COVER AND ITS AUTHOR (EXPORT, L123; Fable, Dec 26: "her JPEG or PNG ... made smaller where it is larger than a store takes (2560 on its long side), and written the way every reader knows (the picture named
// as the cover, a cover page first, the old meta name=\"cover\" beside it); Author, filled from a Title Page Section when one names her, or from what she typed for a Submission, and hers to type over. Nothing is kept").
//   CV1  the package: the picture marked cover-image, the cover page first in the book (an SVG the manifest declares), the old meta beside it; her bytes as they are
//   CV2  no cover: not one word of one in the package
//   CV3  the author: what the window holds goes in; emptied, none; nothing held, her Title Page's
//   CV4  who the window fills: a Title Page going out, else her Submission's name
//   CV5  no side longer than 2560, her shape kept; a smaller picture left at its size
//   CV6  her picture is redrawn as a JPEG on white at that size, so nothing a camera wrote goes with it; a file that is no JPEG or PNG is refused
// Run: node scripts/harness/export-cover-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 6 ? `\nEXPORT-COVER-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (6 expected)` : `\nEXPORT-COVER-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 6 ? 1 : 0); };
const J = (v) => JSON.stringify(v);

/** A zip's entries, stored: name and bytes. */
function entries(b) {
  const out = [];
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out.push({ name: b.slice(at + 30, at + 30 + n).toString(), data: b.slice(at + 30 + n + x, at + 30 + n + x + size) });
    at += 30 + n + x + size;
  }
  return out;
}
const unzip = (bytes) => { const zip = entries(Buffer.from(bytes)); return { names: zip.map((e) => e.name), file: (name) => zip.find((e) => e.name === name)?.data.toString('utf8') ?? '', raw: (name) => zip.find((e) => e.name === name)?.data ?? Buffer.alloc(0) }; };

const load = async (contents, stubs = {}) => {
  const res = await build({
    stdin: { contents, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /(^|\/)figureArt$/ }, (a) => ({ path: a.path, namespace: 'art' })); b.onLoad({ filter: /.*/, namespace: 'art' }, () => ({ contents: 'export const readyArt = async () => {};', loader: 'js' }));
      b.onResolve({ filter: /\?(worker|url)/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = "";', loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', ...Object.keys(stubs), res.outputFiles[0].text)(require, m, m.exports, ...Object.values(stubs));
  return m.exports;
};

try {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); }, clear: () => store.clear(), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: () => ({ style: {} }), documentElement: { getAttribute: () => null } };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0', onLine: true }, configurable: true, writable: true });
  // (the browser's own reader and writer of the chapters' markup: here the words go through as they are)
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };

  const E = await load("export { epubFile } from './store/epubFile';");
  const picture = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 7, 7, 7, 0xff, 0xd9]);
  const book = { seed: 'doc-1', title: 'The "Late" Ferry & <Friends>', author: 'Ada Marsh', images: [], chapters: [{ body: '<h1>One</h1><p>a</p>', toc: 'One', level: 0 }] };
  const at = new Date(Date.UTC(2026, 11, 26, 7, 0, 0));
  const withIt = unzip(E.epubFile({ ...book, cover: { data: picture, w: 1600, h: 2560 } }, at));
  const opf = withIt.file('EPUB/package.opf'), page = withIt.file('EPUB/cover.xhtml');
  const spine = [...opf.matchAll(/<itemref idref="([^"]+)"/g)].map((m) => m[1]);
  ok('CV1', opf.includes('<item id="cover-image" href="images/cover.jpg" media-type="image/jpeg" properties="cover-image"/>')
    && opf.includes('<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml" properties="svg"/>') && opf.includes('<meta name="cover" content="cover-image"/>')
    && J(spine) === J(['cover', 's1']) && withIt.names.includes('EPUB/images/cover.jpg') && Buffer.compare(withIt.raw('EPUB/images/cover.jpg'), Buffer.from(picture)) === 0
    && page.includes('<body epub:type="cover">') && page.includes('viewBox="0 0 1600 2560"') && page.includes('preserveAspectRatio="xMidYMid meet"') && page.includes('<image width="1600" height="2560" xlink:href="images/cover.jpg"/>')
    && page.includes('aria-label="The &quot;Late&quot; Ferry &amp; &lt;Friends&gt;"') && !withIt.file('EPUB/nav.xhtml').includes('cover.xhtml'), { spine, names: withIt.names, page: page.slice(0, 600) });

  const without = unzip(E.epubFile(book, at));
  ok('CV2', !without.file('EPUB/package.opf').includes('cover') && !without.names.some((n) => n.includes('cover')), { names: without.names });

  const P = await load("export { epubBytes } from './reorg/publishEpub';");
  const sheet = { contact: [], words: '', title: 'The Late Ferry', author: 'Ada Marsh' };
  const part = (o) => ({ name: '', level: 0, md: '', txt: '', src: '', html: '', n: 1, heading: '', words: 1, view: '', empty: false, cites: [], ...o });
  const doc = { docId: 'd', name: 'The Late Ferry', title: 'The Late Ferry', parts: [part({ id: 'tp', name: 'Title Page', sheet, html: '' }), part({ id: 'one', name: 'One', html: '<p>He had not slept.</p>' })] };
  const made = async (hers) => unzip(await P.epubBytes(doc, null, null, null, 'The Late Ferry', hers)).file('EPUB/package.opf');
  const typed = await made({ author: 'Zed Quill', cover: { jpeg: picture, pw: 800, ph: 1280 } }), emptied = await made({ author: '' }), nothing = await made(undefined);
  ok('CV3', typed.includes('<dc:creator>Zed Quill</dc:creator>') && typed.includes('properties="cover-image"') && !emptied.includes('dc:creator') && nothing.includes('<dc:creator>Ada Marsh</dc:creator>') && !nothing.includes('cover'),
    { typed: typed.match(/<dc:creator>[^<]*/)?.[0], emptied: emptied.includes('dc:creator'), nothing: nothing.match(/<dc:creator>[^<]*/)?.[0] });

  const C = await load("export { authorOf, coverSize, readCover, COVER_SIDE } from './reorg/bookCover';");
  const named = [part({ id: 'x', sheet: { ...sheet, author: '  ' } }), part({ id: 'tp', sheet: { ...sheet, author: ' Ada Marsh ' } }), part({ id: 'tp2', sheet: { ...sheet, author: 'Another' } })];
  ok('CV4', C.authorOf(named, 'Zed') === 'Ada Marsh' && C.authorOf([part({ id: 'one' })], '  Zed Quill ') === 'Zed Quill' && C.authorOf([part({ id: 'one' })], '  ') === '', [C.authorOf(named, 'Zed'), C.authorOf([part({ id: 'one' })], '  Zed Quill ')]);

  const sizes = [[4000, 6400], [1600, 2560], [800, 600], [6000, 3000], [1, 9000]].map(([w, h]) => { const s = C.coverSize(w, h); return `${s.w}x${s.h}`; });
  ok('CV5', C.COVER_SIDE === 2560 && J(sizes) === J(['1600x2560', '1600x2560', '800x600', '2560x1280', '1x2560']), sizes);

  const drawn = [];
  let made2 = 0;
  globalThis.createImageBitmap = async (file, how) => { made2 += 1; if (file.broken) throw new Error('not a picture'); return { width: 4000, height: 6400, how, close: () => drawn.push('closed') }; };
  globalThis.document.createElement = () => {
    const canvas = { width: 0, height: 0 };
    canvas.getContext = () => ({ set fillStyle(v) { drawn.push(`fill ${v}`); }, set imageSmoothingQuality(v) {}, fillRect: (...a) => drawn.push(`rect ${a.join(',')}`), drawImage: (_b, ...a) => drawn.push(`draw ${a.join(',')}`) });
    canvas.toBlob = (cb, type, q) => { drawn.push(`to ${type} ${q} at ${canvas.width}x${canvas.height}`); cb({ arrayBuffer: async () => new Uint8Array([9, 9]).buffer }); };
    return canvas;
  };
  const got = await C.readCover({ type: 'image/png' });
  const gif = await C.readCover({ type: 'image/gif' }), calls = made2, broken = await C.readCover({ type: 'image/jpeg', broken: true });
  ok('CV6', !!got && got.pw === 1600 && got.ph === 2560 && J([...got.jpeg]) === J([9, 9]) && J(drawn) === J(['fill #fff', 'rect 0,0,1600,2560', 'draw 0,0,1600,2560', 'to image/jpeg 0.92 at 1600x2560', 'closed'])
    && gif === null && calls === 1 && broken === null, { drawn, gif, calls, broken, got: got && [got.pw, got.ph] });
} catch (e) { console.log(`THREW ${String((e && e.stack) || e).slice(0, 1600)}`); fails += 1; }
done();
