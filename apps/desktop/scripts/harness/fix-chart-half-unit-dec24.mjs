// HALF A CHART ROW IS KEPT (FIX; Fable, Dec 24, 12:55 am item 5: "she typed it, so it is kept"). A row with only a name or only a number is saved in the chart's own { } line under `half`, with its place among her
// rows. It is never drawn, numbered, counted, sent or written into a file; when its other half is typed it is a row in its place. Browserless: the real store/chartDraft.ts, figures.ts, pageExport.ts.
//   H1  the two half rows are on the chart's own line with their places; the rows that draw are the whole ones only
//   H2  opened again, each stands in its place
//   H3  the other half typed: a row in its place, and the line's `half` is gone
//   H4  the engine keeps the key through a change it makes to the chart (an older copy does the same)
//   H5  a key the tab does not hold (a chart's `alt`) is not dropped by the tab's write
//   H6  never counted, sent or in a file: not in the words counted, not in what the AI is sent, not in her Page's .md or .txt
//
// Run:  node apps/desktop/scripts/harness/fix-chart-half-unit-dec24.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 700)}]`}`); };
const J = (v) => JSON.stringify(v);
const WANT = 6;
const map = new Map();
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: false }, configurable: true, writable: true });
globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
globalThis.fetch = async () => { throw new TypeError('offline'); };
const res = await build({ stdin: { contents: "export * from './store/chartDraft';\nexport { readFigures, setFigureAttrs, stripFigures, forEgressText } from './store/figures';\nexport { exportPageFiles } from './store/pageExport';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const draft = { ...m.emptyDraft(), name: 'Month', number: 'Boats', rows: [['Jan', '41'], ['Skiffs', ''], ['Feb', '52'], ['', '777'], ['', '']] };
const block = m.chartBlock(draft);
const text = `The harbour.\n\n${block}\n\nThree books.`;
const fig = m.readFigures(text)[0];
const half = (fig?.attrs.find(([k]) => k === 'half') || [])[1];
ok('H1 the half rows are on the chart\'s own line with their places; the rows that draw are the whole ones', !!fig && J(fig.rows.map((r) => [r.label, r.text])) === J([['Jan', '41'], ['Feb', '52']]) && !!half && J(JSON.parse(half)) === J([[1, 'Skiffs', ''], [3, '', '777']]), J([block, half]));
const back = m.draftOf(fig);
ok('H2 opened again, each stands in its place', J(back.rows.slice(0, 4)) === J([['Jan', '41'], ['Skiffs', ''], ['Feb', '52'], ['', '777']]), J(back.rows));
const whole = m.readFigures(m.chartBlock({ ...back, rows: back.rows.map((r, i) => (i === 1 ? ['Skiffs', '9'] : i === 3 ? ['Barges', '777'] : r)) }))[0];
ok('H3 the other half typed: rows in their places, and `half` is gone', J(whole.rows.map((r) => r.label)) === J(['Jan', 'Skiffs', 'Feb', 'Barges']) && !whole.attrs.some(([k]) => k === 'half'), J([whole.rows, whole.attrs]));
const noted = m.setFigureAttrs(text, fig.start, { note: 'From the office ledger' });
ok('H4 the engine keeps the key through a change it makes', !!noted && (m.readFigures(noted)[0].attrs.find(([k]) => k === 'half') || [])[1] === half, noted);
const withAlt = m.setFigureAttrs(text, fig.start, { alt: 'Boats by month' });
const rewritten = m.chartBlock({ ...m.draftOf(m.readFigures(withAlt)[0]), caption: 'Boats Landed' });
ok('H5 a key the tab does not hold is not dropped by the tab\'s write', /alt=Boats%20by%20month/.test(rewritten) && /half=/.test(rewritten), rewritten);
const files = m.exportPageFiles({ id: 'p', text, createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z' });
const sent = m.forEgressText(text);
const counted = m.stripFigures(text);
ok('H6 never counted, sent or in a file', !/Skiffs|777|half=/.test(counted + sent) && !/Skiffs|777|half=/.test(files.md + files.txt) && /Jan/.test(files.md), J([sent, files.md]));
const failed = checks.filter((c) => !c).length;
console.log(`\nCHART-HALF-UNIT VERIFY: ${!failed && checks.length === WANT ? `PASS (${WANT} checks)` : `FAIL - ${failed}/${checks.length} failed, ${WANT} wanted`}`);
if (failed || checks.length !== WANT) process.exitCode = 1;
