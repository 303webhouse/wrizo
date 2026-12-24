// EXPORT: AN E-BOOK (.epub), the pure part (Fable, Dec 24: "To Read on a Phone or Kindle"). No browser.
//   U1  the package: `mimetype` first and stored, every entry stored, the parts where the format wants them
//   U2  the manifest names every file; the spine holds the chapters in What Goes In's order
//   U3  the package's XML is well-formed (the package file, the contents, the old readers' contents, the container)
//   U4  the contents are the Sections' names, each under the one it belongs to; a Section with no name is in the book and not in them; with no name at all, the book's own leads to it
//   U5  the id comes from the Page's own and stays; the title is the one given; an author only from a Title Page going out
//   U6  notes: a number is a note a reader opens; footnotes end their chapter, endnotes the book, numbered on through the Sections, with the way back
//   U7  figures, pictures, portraits and the Map are files of their own with their Descriptions; a table stays a table; a chart with no picture keeps its numbers; a missing picture says so
//   U8  her Contents Section links to the chapters
//   U9  the Title Page is the title page: no name over it, her lines as they stand
//   U10 every link in the book lands: a note her words never point to stands with no arrow back
// Run: node scripts/harness/export-win-epub-unit-dec24.mjs (from apps/desktop)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const NAMES = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'U7', 'U8', 'U9', 'U10'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });
const J = (v) => JSON.stringify(v);

/** A zip's entries in the order they stand, each with its method and extra length. */
function entries(b) {
  const out = [];
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const method = b.readUInt16LE(at + 8), size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out.push({ name: b.slice(at + 30, at + 30 + n).toString(), method, extra: x, data: b.slice(at + 30 + n + x, at + 30 + n + x + size) });
    at += 30 + n + x + size;
  }
  return out;
}
/** XML's own rules for what is used here: every tag closed in order, attributes quoted, no bare ampersand. */
function wellFormed(x) {
  const s = x.replace(/^<\?xml[^>]*\?>\s*/, '').replace(/<!DOCTYPE[^>]*>\s*/, '').trim();
  const re = /<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>|([^<]+)|(<)/g;
  const stack = []; let m, pos = 0;
  const amp = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/;
  while ((m = re.exec(s))) {
    if (m.index !== pos || m[6] || (m[5] && amp.test(m[5])) || (m[3] && amp.test(m[3]))) return false;
    pos = re.lastIndex;
    if (m[1]) { if (stack.pop() !== m[1]) return false; } else if (m[2] && !m[4]) stack.push(m[2]);
  }
  return stack.length === 0 && pos === s.length;
}

try {
  const res = await build({
    stdin: { contents: "export { layBook } from './reorg/publishEpub'; export { epubFile, chapterFile, bookId } from './store/epubFile'; export { noteMarker } from './reorg/publishingText';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      // the loader of pictures is the browser's part: here the figures come with their pictures, or without
      b.onResolve({ filter: /(^|\/)figureArt$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const readyArt = async () => {};', loader: 'js' }));
      b.onResolve({ filter: /\?(worker|url)/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = "";', loader: 'js' })); } }],
  });
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, mod, mod.exports);
  const M = mod.exports, n = M.noteMarker;

  const words = { picture: 'Picture', missing: 'This picture is not on this device.' };
  const fig = (o) => ({ kind: 'picture', above: [], below: [], head: [], rows: [], right: [], part: 1, alt: '', words, ...o });
  const art = (k) => ({ jpeg: new Uint8Array([0xff, 0xd8, k, 0xff, 0xd9]), w: 4, h: 3 });
  const held = (i) => `<p>\u0003${i}\u0004</p>`;
  const part = (o) => ({ name: '', level: 0, md: '', txt: '', src: '', html: '', n: 1, heading: '', words: 1, view: '', empty: false, cites: [], ...o });
  const figures = [fig({ kind: 'table', above: [[{ t: 'Table 1', b: true }], [{ t: 'The tides', i: true }]], head: ['Day', 'Feet'], rows: [['Monday', '**3**']], right: [false, true] }),
    fig({ kind: 'chart', head: ['Day', 'Crossings'], rows: [['Monday', '3']], right: [false, true], art: null }),
    fig({ id: 'a', alt: 'The harbor at dusk', art: art(1), part: 0.5 }), fig({ id: 'b', alt: 'A lost picture', art: null })];
  const parts = [
    part({ id: 'toc', name: 'Contents', contents: true, toc: [{ id: 'one', name: 'One', level: 0 }, { id: 'two', name: 'Two', level: 1 }, { id: 'ghost', name: 'Gone', level: 0 }], html: '<ul>ignored</ul>' }),
    part({ id: 'tp', name: 'Title Page', sheet: { contact: ['Ada Marsh', '14 Quay Street'], words: 'About 62,000 words', title: 'The Late Ferry', author: 'Ada Marsh' }, html: '<p>&gt;&gt; raw</p>' }),
    part({ id: 'one', name: 'One', html: `<p>He had <strong>not</strong> slept.${n('1')}</p>\n<p>The end of the road.${n('e1')}</p>`,
      notes: [{ label: '1', endnote: false, md: '', txt: '', html: 'A <strong>night</strong> note.' }, { label: 'e1', endnote: true, md: '', txt: '', html: 'At the very end.' }] }),
    part({ id: 'two', name: 'Two', level: 1, webHeld: `<p>Morning.${n('1')}</p>\n${held(0)}\n${held(1)}\n${held(2)}\n${held(3)}`, html: '<p>not this one</p>', figures,
      notes: [{ label: '1', endnote: false, md: '', txt: '', html: 'Second Section.' }] }),
    part({ id: 'cast', name: 'Cast', webHeld: held(0), figures: [fig({ kind: 'portrait', said: 'Hesper\nShe keeps the *ferry*.', alt: 'Hesper', art: art(2) })] }),
    part({ id: 'map', name: 'Map', bare: true, webHeld: held(0), figures: [fig({ kind: 'map', alt: 'The Salt Road', art: art(3) })] }),
    part({ id: 'u', html: '<p>No name here.</p>' }),
  ];
  const laid = M.layBook(parts, null, null);
  const at = new Date(Date.UTC(2026, 11, 24, 19, 30, 5));
  const bytes = Buffer.from(M.epubFile({ seed: 'doc-1', title: 'The Late Ferry & <Friends>', author: laid.author, images: laid.images, chapters: laid.chapters.map((c) => ({ body: c.html, toc: c.toc, level: c.level })) }, at));
  const zip = entries(bytes), names = zip.map((e) => e.name), file = (name) => zip.find((e) => e.name === name)?.data.toString('utf8') ?? '';
  const opf = file('EPUB/package.opf'), nav = file('EPUB/nav.xhtml'), ncx = file('EPUB/toc.ncx');

  ok('U1', names[0] === 'mimetype' && zip[0].method === 0 && zip[0].extra === 0 && file('mimetype') === 'application/epub+zip' && zip.every((e) => e.method === 0)
    && file('META-INF/container.xml').includes('full-path="EPUB/package.opf"') && ['EPUB/package.opf', 'EPUB/nav.xhtml', 'EPUB/toc.ncx', 'EPUB/style.css'].every((f) => names.includes(f)), names);

  const listed = [...opf.matchAll(/<item id="[^"]+" href="([^"]+)"/g)].map((m) => `EPUB/${m[1]}`);
  const inside = names.filter((f) => f.startsWith('EPUB/') && f !== 'EPUB/package.opf');
  const spine = [...opf.matchAll(/<itemref idref="([^"]+)"/g)].map((m) => m[1]);
  const ids = laid.chapters.map((c) => c.id);
  ok('U2', J([...listed].sort()) === J([...inside].sort()) && J(ids) === J(['toc', 'tp', 'one', 'two', 'cast', 'map', 'u']) && J(spine) === J(ids.map((_, i) => `s${i + 1}`)) && opf.includes('properties="nav"') && opf.includes('<spine toc="ncx">'), { listed, inside, ids, spine });

  ok('U3', [opf, nav, ncx, file('META-INF/container.xml')].every(wellFormed), [opf, nav, ncx].map((x) => [wellFormed(x), x.slice(0, 80)]));

  const shape = (s) => [...s.matchAll(/<(\/?)ol>|<a href="([^"]+)">([^<]*)<\/a>/g)].map((m) => (m[2] ? m[3] : m[1] ? ']' : '[')).join(' ');
  const points = [...ncx.matchAll(/<navPoint id="[^"]+" playOrder="(\d+)"><navLabel><text>([^<]*)<\/text><\/navLabel><content src="([^"]+)"\/>/g)].map((m) => `${m[1]} ${m[2]} ${m[3]}`);
  const bare = Buffer.from(M.epubFile({ seed: 'x', title: 'Loose Page', author: '', images: [], chapters: [{ body: '<p>a</p>', toc: '', level: 0 }] }, at));
  const bareNav = entries(bare).find((e) => e.name === 'EPUB/nav.xhtml').data.toString();
  ok('U4', shape(nav) === '[ Contents Title Page One [ Two ] Cast Map ]' && !nav.includes('No name') && points.length === 6 && points[2] === '3 One s003.xhtml' && points[5] === '6 Map s006.xhtml'
    && /<navPoint[^>]*><navLabel><text>One<\/text><\/navLabel><content src="s003.xhtml"\/><navPoint/.test(ncx) && shape(bareNav) === '[ Loose Page ]' && bareNav.includes('href="s001.xhtml"'), { nav: shape(nav), points, bare: shape(bareNav) });

  const uid = (o) => (o.match(/<dc:identifier id="book-id">([^<]+)</) || [])[1];
  const again = entries(Buffer.from(M.epubFile({ seed: 'doc-1', title: 'Other', author: '', images: [], chapters: [{ body: '<p/>', toc: 'a', level: 0 }] }, new Date()))).find((e) => e.name === 'EPUB/package.opf').data.toString();
  ok('U5', /^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(uid(opf)) && uid(again) === uid(opf) && M.bookId('doc-2') !== uid(opf) && ncx.includes(`content="${uid(opf)}"`)
    && opf.includes('<dc:title>The Late Ferry &amp; &lt;Friends&gt;</dc:title>') && opf.includes('<dc:creator>Ada Marsh</dc:creator>') && !again.includes('dc:creator')
    && opf.includes('<meta property="dcterms:modified">2026-12-24T19:30:05Z</meta>') && opf.includes('<dc:language>en</dc:language>'), { id: uid(opf), again: uid(again) });

  const [tocC, tpC, oneC, twoC, castC, mapC, uC] = laid.chapters.map((c) => c.html);
  const last = M.chapterFile(6);
  ok('U6', oneC.includes('<sup id="fnref-1"><a data-ep="noteref" href="#fn-1">1</a></sup>') && oneC.includes('<aside data-ep="footnote" id="fn-1"><p><sup>1</sup> A <strong>night</strong> note. <a href="#fnref-1">↩</a></p></aside>')
    && oneC.includes(`<sup id="enref-i"><a data-ep="noteref" href="${last}#en-i">i</a></sup>`) && twoC.includes('href="#fn-2">2</a>') && twoC.includes('id="fn-2"')
    && uC.includes(`<section class="ends" data-ep="endnotes"><div data-ep="footnote" id="en-i"><p><sup>i</sup> At the very end. <a href="${M.chapterFile(2)}#enref-i">↩</a></p></div></section>`), { oneC, two: twoC.slice(0, 200), uC });

  const imgs = laid.images.map((i) => i.name);
  ok('U7', J(imgs) === J(['images/i001.jpg', 'images/i002.jpg', 'images/i003.jpg']) && twoC.includes('<img src="images/i001.jpg" alt="The harbor at dusk" style="width:50%">')
    && twoC.includes('<em>This picture is not on this device.</em>') && /<table><thead><tr><th>Day<\/th><th class="num">Feet<\/th>.*<td class="num"><strong>3<\/strong><\/td>/s.test(twoC) && twoC.includes('<p class="figcap"><strong>Table 1</strong></p>')
    && /<th class="num">Crossings<\/th>/.test(twoC) && !twoC.includes('\u0003') && castC.includes('<img class="face" src="images/i002.jpg" alt="Hesper">') && castC.includes('<div>She keeps the <em>ferry</em>.</div>')
    && mapC.includes('<figure><img src="images/i003.jpg" alt="The Salt Road"></figure>') && !mapC.includes('<h') && castC.startsWith('<h1>Cast</h1>') && twoC.startsWith('<h2>Two</h2>') && file(`EPUB/images/i003.jpg`).length > 0, { imgs, twoC, castC, mapC });

  ok('U8', tocC.includes(`<a href="${M.chapterFile(2)}">One</a>`) && tocC.includes(`<a href="${M.chapterFile(3)}">Two</a>`) && tocC.includes('>Gone</li>') && !tocC.includes('data-toc') && !tocC.includes('ignored'), tocC);

  /** Every link inside the book, and whether the place it names is there. */
  const dead = (chapters) => { const ids = new Map(chapters.map((c, i) => [M.chapterFile(i), new Set([...c.html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))])); return chapters.flatMap((c, i) => [...c.html.matchAll(/ href="([^"#]*)#?([^"]*)"/g)].filter(([, f, h]) => !ids.has(f || M.chapterFile(i)) || (h && !ids.get(f || M.chapterFile(i)).has(h))).map((m) => m[0].trim())); };
  const adrift = M.layBook([part({ id: 'a', name: 'A', html: `<p>Here.${n('1')}${n('e1')}</p>`, notes: [{ label: '1', endnote: false, md: '', txt: '', html: 'Said.' }, { label: '2', endnote: false, md: '', txt: '', html: 'Never pointed to.' }, { label: 'e1', endnote: true, md: '', txt: '', html: 'Far.' }, { label: 'e2', endnote: true, md: '', txt: '', html: 'Far and unsaid.' }] }),
    part({ id: 'b', name: 'B', html: '<p>After.</p>' })], null, null);
  ok('U10', dead(laid.chapters).length === 0 && dead(adrift.chapters).length === 0 && adrift.chapters[0].html.includes('<sup>2</sup> Never pointed to.</p>') && adrift.chapters[1].html.includes('<sup>ii</sup> Far and unsaid.</p>')
    && adrift.chapters[0].html.includes('href="#fnref-1"') && adrift.chapters[1].html.includes(`href="${M.chapterFile(0)}#enref-i"`), { dead: dead(laid.chapters), adrift: adrift.chapters.map((c) => c.html), left: dead(adrift.chapters) });

  const lone = M.layBook([part({ id: 'tp', name: '', sheet: { contact: [], words: '', title: 'Untitled Draft', author: '' }, html: '' })], null, null);
  ok('U9', tpC.startsWith('<section data-ep="titlepage"><p class="tp-contact">Ada Marsh<br>14 Quay Street</p><p class="tp-words">About 62,000 words</p><h1 class="tp-mid">The Late Ferry</h1><p class="tp-mid">by</p><p class="tp-mid">Ada Marsh</p></section>')
    && !tpC.includes('Title Page') && !tpC.includes('raw') && lone.chapters[0].html === '<section data-ep="titlepage"><h1 class="tp-mid">Untitled Draft</h1></section>' && lone.author === '', { tpC, lone: lone.chapters });
} catch (e) {
  console.log(String(e?.stack || e).slice(0, 1600));
}

for (const nm of NAMES) if (!checks.some((c) => c.name === nm)) ok(nm, false, 'not reached');
for (const nm of NAMES) { const c = checks.find((x) => x.name === nm); console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 1200)}`}`); }
const failed = NAMES.filter((nm) => checks.some((c) => c.name === nm && !c.pass));
console.log(failed.length ? `\nEXPORT-WIN-EPUB-UNIT VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-EPUB-UNIT VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
