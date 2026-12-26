// EXPORT: THE FAMILY TREE SECTION'S PURE PARTS (Fable, Dec 24: "the Family Tree goes out by the same road"). No browser.
//   T1  the files draw TreeBody's own drawing: every line, box and name where her Page has them
//   T2  Markdown and plain text write nothing of it, its name either; the web page keeps its name over the drawing, and the contents there does not list it
//   T3  it is its own size on the page, never wider than her words, and never taller than a page can hold under its name
//   T4  its figure and its size are made only with somebody in it; in a file it is drawn in ink, on the screen in the page's colour
//   T5  Before You Export counts its people with the people, and a Places Section's places with the Map's, each once
//   T6  in Word it stands in the middle, with a paragraph's space under it
//   T7  Before You Export never calls a tree with somebody in it a Section with no words; one with nobody in it is one
//   T8  TRUST's mends go out too: a long name on two lines, a wide family Turned (on the page and in the page count), and a row of seven still prints its names at 8 pt or more
// Run: node scripts/harness/export-win-tree-unit-dec24.mjs (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const NAMES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });

const link = (b) => ({ e: 'ppl', b });
const card = (id, i, cardKind, text, fields) => ({ id, kind: 'text', x: 40 + i * 30, y: 40 + i * 110, w: 240, h: 90, z: i + 1, cardKind, text, ...(fields ? { fields } : {}) });
const PEOPLE = [card('hesper', 0, 'person', 'Hesper', { house: link('oake') }), card('maren', 1, 'person', 'Maren', { parent: link('hesper'), house: link('oake') }),
  card('jory', 2, 'person', 'Jory', { parent: link('hesper'), house: link('oake') }), card('ivo', 3, 'person', 'Ivo Longname-Ashworth of the Far Shore'), card('oake', 4, 'house', 'Oake')];
const AT = '2026-12-24T01:00:00.000Z';
const inside = (ids) => Object.fromEntries(ids.map((id) => [id, { who: { in: true, at: AT } }]));
const TREE = { kind: 'tree', board: { id: 'ppl', at: AT }, cards: inside(['hesper', 'maren', 'jory', 'ivo']) };
const row = (id, name, extra = {}) => ({ id, text: '', pageType: 'manuscript', source: 'page', createdAt: AT, updatedAt: AT, pageSettings: { name, ...extra } });

try {
  // every name the store exports, answering nothing, under the few this check needs
  const names = Array.from(fs.readFileSync(path.join(DESKTOP, 'src/store/persistence.ts'), 'utf8').matchAll(/export (?:(?:async )?(?:function|const|let) (\w+)|\{([^}]*)\})/g), (m) => (m[1] ? [m[1]] : m[2].split(',').map((n) => n.trim()).filter((n) => n && !n.startsWith('type ')))).flat();
  const persistence = [`const api = { ${names.map((n) => `${n}: () => null`).join(', ')} };`,
    'const rows = () => globalThis.__rows, doc = { id: "doc", title: "Salt Road", type: "book" };',
  //> (FIX, Dec 26: a Doc's Sections are found by a look that copies nothing, so the stand-in answers that look too. As it stood:) 'Object.assign(api, { getJournalEntry: (id) => rows()[id] ?? null, getProject: (id) => (id === "doc" ? doc : null), getJournalEntries: () => Object.values(rows()), getDeletedEntries: () => [], getDrawers: () => [], getProjects: () => [doc], isAutoSet: () => false, getSystemKind: () => undefined, inJournalView: () => false, belongsOnShelf: () => false });',
    'Object.assign(api, { getJournalEntry: (id) => rows()[id] ?? null, getProject: (id) => (id === "doc" ? doc : null), getJournalEntries: () => Object.values(rows()), peekJournalEntries: () => Object.values(rows()), getDeletedEntries: () => [], getDrawers: () => [], getProjects: () => [doc], isAutoSet: () => false, getSystemKind: () => undefined, inJournalView: () => false, belongsOnShelf: () => false });',
    'module.exports = api;'].join('\n');
  const res = await build({
    stdin: {
      contents: [
        "export { treeFigure, treeShare, treeStands, treeSvg, treeSize, isTreeSection } from './store/worldTreeOut';",
        "export { treeCast } from './store/familyTree'; export { figureMd, figureTxt, putFigures, figureMarker } from './store/figureOut';",
        "export { publicationText, chosenParts } from './reorg/publishingText'; export { fromWorld } from './reorg/exportWorld'; export { proseDocx } from './store/proseDocx';",
        "export { TreeBody } from './components/TreeBody'; export { renderToStaticMarkup } from 'react-dom/server'; export { createElement } from 'react'; export { publicationFacts } from './reorg/publishing';",
      ].join('\n'),
      resolveDir: path.join(DESKTOP, 'src'), loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/server'], loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
    plugins: [{ name: 'store', setup(b) {
      b.onResolve({ filter: /(^|\/)persistence$/ }, () => ({ path: 'persistence', namespace: 'stub' })); b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: persistence, loader: 'js' }));
      b.onResolve({ filter: /\?(worker|url)/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = function () {};', loader: 'js' })); } }],
  });
  globalThis.__rows = { ppl: { id: 'ppl', pageType: 'board', text: 'People', boxes: PEOPLE }, fam: row('fam', 'Family Tree', { builds: TREE }), bare: row('bare', 'Nobody Yet', { builds: { ...TREE, cards: {} } }) };
  const store = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const el = () => ({ style: {}, setAttribute() {}, getAttribute: () => null, hasAttribute: () => false, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, dataset: {} });
  globalThis.window ??= { localStorage: store, sessionStorage: store, addEventListener: () => {}, removeEventListener: () => {}, matchMedia: () => ({ matches: false, addEventListener: () => {} }), location: { hash: '' }, setTimeout, clearTimeout };
  globalThis.document ??= { documentElement: el(), body: el(), head: el(), createElement: el, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], fonts: { add() {} } };
  globalThis.localStorage ??= store; globalThis.sessionStorage ??= store;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const M = m.exports;

  const cast = M.treeCast(globalThis.__rows.fam);
  // T1 - TreeBody's markup and the files' drawing, element by element
  const attrsOf = (attrs) => Object.fromEntries(Array.from(attrs.matchAll(/([\w-]+)="([^"]*)"/g), (x) => [x[1], x[2]]));
  const elements = (markup) => [
    ...Array.from(markup.matchAll(/<(path|rect)\b([^>]*)/g), ([, tag, attrs]) => { const a = attrsOf(attrs); return tag === 'path' ? `path ${a.d}` : `rect ${a.x} ${a.y} ${a.width} ${a.height} ${a.rx}`; }),
    ...Array.from(markup.matchAll(/<tspan\b([^>]*)>([^<]*)<\/tspan>/g), ([, attrs, words]) => { const a = attrsOf(attrs); return `tspan ${a.x} ${a.y} ${a.textLength ?? ''} ${words}`; }),
    ...Array.from(markup.matchAll(/<text\b([^>]*)>/g), ([, attrs]) => { const a = attrsOf(attrs); return `text ${a['font-size']} ${a['text-anchor']} ${a['dominant-baseline']}`; }),
    ...Array.from(markup.matchAll(/\b(viewBox|transform)="([^"]*)"/g), ([, name, value]) => `${name} ${value}`),
  ].sort();
  const page = elements(M.renderToStaticMarkup(M.createElement(M.TreeBody, { tree: cast })));
  const file = elements(M.treeSvg(cast, 500, '#222'));
  ok('T1', page.length >= 6 && JSON.stringify(page) === JSON.stringify(file) && page.some((e) => e.startsWith('path ')) && page.some((e) => e.startsWith('tspan ') && e.includes('Longname')) && page.some((e) => e.startsWith('viewBox ')), { page, file });

  const fig = M.treeFigure(globalThis.__rows.fam, { picture: 'Picture', missing: 'Missing' });
  // T2 - the words-only files, and the web page
  const mk = M.figureMarker(0);
  const chapter = { id: 'ch', name: 'One', level: 0, n: 1, md: 'Maren waited.', txt: 'Maren waited.', src: 'Maren waited.', html: '<p>Maren waited.</p>' };
  const part = { id: 'fam', name: 'Family Tree', level: 0, n: 2, md: M.putFigures(mk, [fig], 'md', (s) => s), txt: M.putFigures(mk, [fig], 'txt', (s) => s), src: mk, html: M.putFigures(`<p>${mk}</p>`, [fig], 'html', (s) => s), figures: [fig], pictured: true };
  const contents = { id: 'toc', name: 'Contents', level: 0, n: 0, md: '', txt: '', src: '', html: '', contents: true };
  const said = (format) => M.publicationText('Salt Road', [contents, chapter, part], format, null).content;
  const md = said('md'), txt = said('txt'), html = said('html');
  const out = (s) => !s.includes('Family Tree') && !s.includes('Hesper') && !s.includes('Jory') && s.includes('Maren waited.') && s.includes('One');
  ok('T2', fig && M.figureMd(fig) === '' && M.figureTxt(fig) === '' && out(md) && out(txt) && /<h2>Family Tree<\/h2>[\s\S]*<figure class="wz-fig wz-tree">[\s\S]*<svg/.test(html) && /<li[^>]*>Family Tree</.test(html), { md, txt, html: html.slice(0, 200) });

  // T3
  const size = M.treeSize(cast), words = 6.5;
  const small = M.treeShare({ w: 300, h: 200 }, 'normal'), wide = M.treeShare({ w: 2000, h: 200 }, 'normal'), tall = M.treeShare({ w: 600, h: 1600 }, 'normal');
  ok('T3', Math.abs(small - 300 / 624) < 1e-9 && wide === 1 && Math.abs(tall * words * 96 * (1600 / 600) - (11 - 2 - 0.9) * 96) < 1e-6 && !cast.turned && size.w === cast.width + 4 && size.h === cast.height + 4, { small, wide, tall, size });

  // T4
  const none = M.treeFigure(globalThis.__rows.bare, { picture: '', missing: '' }), stands = M.treeStands(globalThis.__rows.bare);
  ok('T4', fig.kind === 'tree' && fig.alt === cast.seats.map((s) => s.name).join(', ') && fig.svg.includes('stroke="#222"') && !fig.svg.includes('currentColor') && fig.screen.svg.includes('stroke="currentColor"') && none === null && stands === null
    && M.treeStands(globalThis.__rows.fam).w === size.w && M.isTreeSection(globalThis.__rows.bare), { alt: fig.alt, none, stands });

  // T5 - a Places Section and a Map naming one place between them, beside the tree
  const placeBoard = { id: 'plc', projectId: 'doc', pageType: 'board', text: 'Places', boxes: [card('varn', 0, 'studio-place', 'Varn')] };
  Object.assign(globalThis.__rows, { plc: placeBoard,
    ch: { id: 'ch', projectId: 'doc', orderIndex: 1, text: 'They left Varn at dawn.', pageType: 'manuscript', pageSettings: {} },
    places: { ...row('places', 'Places', { builds: { kind: 'places', board: { id: 'plc', at: AT }, cards: {} } }), projectId: 'doc' } });
  const world = M.fromWorld(['ch', 'fam', 'places']);
  ok('T5', !!world && world.people === 4 && world.places === 1 && world.at.people === 'fam' && world.at.places === 'places', world);

  // T6 - Word
  const art = { jpeg: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), w: 1200, h: 600 };
  const bytes = M.proseDocx('Salt Road', [{ ...part, figures: [{ ...fig, art }] }], null);
  const xml = bytes ? Buffer.from(bytes).toString('latin1') : '';
  const para = (xml.match(/<w:p>(?:(?!<\/w:p>)[\s\S])*<pic:pic[\s\S]*?<\/w:p>/) || [''])[0];
  ok('T6', para.includes('<w:jc w:val="center"/>') && !para.includes('w:after="0"') && xml.includes('Family Tree'), { para: para.slice(0, 220) });

  // T7
  globalThis.__rows = { ppl: globalThis.__rows.ppl, ch: globalThis.__rows.ch, fam: { ...row('fam', 'Family Tree', { builds: TREE }), projectId: 'doc', orderIndex: 2 }, bare: { ...row('bare', 'Nobody Yet', { builds: { ...TREE, cards: {} } }), projectId: 'doc', orderIndex: 3 } };
  const empty = Object.fromEntries(M.publicationFacts('ch').map((f) => [f.id, f.empty]));
  ok('T7', empty.fam === false && empty.bare === true && empty.ch === false, empty);

  // T8 - one parent and seven children side by side: wider than her words can print upright at 8 pt
  const kids = Array.from({ length: 7 }, (_, i) => card(`k${i}`, i + 1, 'person', i ? `Child ${i + 1}` : 'Ivo Longname-Ashworth of the Far Shore', { parent: link('root') }));
  const many = { id: 'ppl', pageType: 'board', text: 'People', boxes: [card('root', 0, 'person', 'Old Hesper'), ...kids] };
  globalThis.__rows = { ppl: many, fam: row('fam', 'Family Tree', { builds: { ...TREE, cards: inside(['root', ...kids.map((k) => k.id)]) } }) };
  const big = M.treeCast(globalThis.__rows.fam), bsize = M.treeSize(big), bfig = M.treeFigure(globalThis.__rows.fam, { picture: '', missing: '' });
  const bpage = elements(M.renderToStaticMarkup(M.createElement(M.TreeBody, { tree: big }))), bfile = elements(M.treeSvg(big, 500, '#222'));
  const inches = M.treeShare(bsize, 'normal') * 6.5 / bsize.w, pt = 15 * inches * 72;   // one unit of the drawing on paper, and the names' size there
  ok('T8', big.turned && JSON.stringify(bpage) === JSON.stringify(bfile) && bpage.some((e) => e.startsWith('transform ') && e.includes('rotate(-90)')) && bsize.w === big.height + 4 && bsize.h === big.width + 4
    && bpage.filter((e) => e.startsWith('tspan ')).length === 9 && M.treeStands(globalThis.__rows.fam).h === bsize.h && pt >= 8 && bfig.svg.includes('rotate(-90)') && bfig.screen.svg.includes('rotate(-90)'),
    { turned: big.turned, size: bsize, pt, tspans: bpage.filter((e) => e.startsWith('tspan ')) });
} catch (e) { for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, String((e && e.stack) || e).slice(0, 700)); }
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 900)}`}`);
const failed = checks.filter((c) => !c.pass).length + NAMES.filter((n) => !checks.some((c) => c.name === n)).length;
console.log(failed ? `\nEXPORT-WIN-TREE-UNIT VERIFY: FAIL (${failed}/${NAMES.length} failed)` : `\nEXPORT-WIN-TREE-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
