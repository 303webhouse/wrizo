// THE COUNT KEEPS A FIGURE WHERE THE FILES DO (EXPORT, Dec 26). A picture or a table that fits at a page's foot stays there, whatever follows it: neither the Word file nor the PDF keeps a figure with the next
// paragraph. 454fb2f1b made the count do so: a figure stands in the count as one line `# figure` (store/pageFigures.ts), which that tip's heading rule read as a heading of hers. And both files leave a
// paragraph's room under a figure (7578bcc65 gave Word's its room), where the count left none.
//   FK1  a figure that fits at a page's foot stays, and the page breaks in what follows it
//   FK2  a figure that does not fit starts the next page, whole
//   FK3  a heading of hers over a figure still goes with it
//   FK4  a paragraph after a figure keeps the room a paragraph leaves
// Run: node scripts/harness/export-figure-keep-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const done = () => { console.log(fails || count !== 4 ? `\nEXPORT-FIGURE-KEEP-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (4 expected)` : `\nEXPORT-FIGURE-KEEP-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 4 ? 1 : 0); };

try {
  const res = await build({
    stdin: { contents: "export { withFigures } from './store/pageFigures';\nexport { paragraphUnits, walkRun } from './store/pageBreaks';\nexport { framed } from './components/usePageBreaks';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(a.path)};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getContext: () => null });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: el(), documentElement: el() };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const { withFigures, paragraphUnits, walkRun, framed } = m.exports;

  // one row of the count's copy for each line of hers: a row of n screen lines, 20 high each; a blank one stands at one line and the walk gives it no room
  const laid = (rows) => {
    const lines = rows.map(([line]) => line);
    let base = 0;
    const units = rows.map(([line, n = 1]) => { const u = { h: 20 * n, n, starts: Array.from({ length: n }, (_, k) => k * 3), base }; base += line.length + 1; return u; });
    return { lines, units, text: lines.join('\n') };
  };
  const TABLE = [['```figure:table Boats'], ['| a |'], ['|---|'], ['| 1 |'], ['```']];
  // the Section as the count pages it: the figure one unit 60 high, on a page 200 high (store/pageFigures.ts, store/pageBreaks.ts)
  const paged = (rows, from) => {
    const l = laid(rows), fig = withFigures(l, [{ from, to: from + TABLE.length - 1, h: 60 }], 200);
    return { l, units: paragraphUnits(fig.laid.lines, fig.laid.units, 0), breaks: walkRun(paragraphUnits(fig.laid.lines, fig.laid.units, 0), 200).breaks };
  };
  const at = (l, i) => l.units[i].base;

  {   // six lines of hers, the table (three lines high), then four lines: the table fits, the paragraph does not
    const r = paged([['Her first words.', 6], [''], ...TABLE, [''], ['What follows the table.', 4]], 2);
    ok('FK1 a figure that fits at a page\'s foot stays, and the page breaks in what follows it', r.breaks.length === 1 && r.breaks[0] === at(r.l, 8), { breaks: r.breaks, figure: at(r.l, 2), after: at(r.l, 8) });
  }
  {   // eight lines of hers: the table does not fit
    const r = paged([['Her first words.', 8], [''], ...TABLE, [''], ['What follows the table.', 4]], 2);
    ok('FK2 a figure that does not fit starts the next page, whole', r.breaks[0] === at(r.l, 2), { breaks: r.breaks, figure: at(r.l, 2) });
  }
  {   // seven lines, her heading, the table: the heading does not stay alone at the foot
    const r = paged([['Her first words.', 7], [''], ['## The boats'], [''], ...TABLE], 4);
    ok('FK3 a heading of hers over a figure still goes with it', r.breaks[0] === at(r.l, 2), { breaks: r.breaks, heading: at(r.l, 2), figure: at(r.l, 4) });
  }
  {   // the Section framed as the count frames it (components/usePageBreaks.ts)
    const l = laid([['Her first words.', 2], [''], ...TABLE, [''], ['What follows the table.', 2]]);
    const out = framed(l, { H: 400, newPage: false, flowGap: false, lead: 0, spacing: 1 }, [{ from: 2, to: 6, h: 60 }]);
    const after = out.find((u) => u.base === at(l, 8));
    ok('FK4 a paragraph after a figure keeps the room a paragraph leaves', !!after && after.before > 0, { after, out });
  }
} catch (e) {
  ok('crash', false, String(e && e.stack).slice(0, 600));
}
done();
