// A PRESET GIVES ITS PAGE A TYPE, THE BROWSERLESS PART (PRESETS-B; Fable, Dec 22, 8:10 pm). The real store/pageDefaults.ts bundled with esbuild.
//   D1  "Set as my default" never carries a Page's type into her defaults, or into a Page born later
// Run:  node apps/desktop/scripts/harness/preset-type-unit.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), clear: () => store.clear() };

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const res = await build({ stdin: { contents: "export * from './store/pageDefaults';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

m.setUserPageDefaults({ margins: 'normal', lineSpacing: 2, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, menuType: 'paper' });
const kept = m.getUserPageDefaults(), born = m.bornPageSettings();
ok('D1: "Set as my default" keeps the dress and never the type, and a Page born after has none', !!kept && kept.lineSpacing === 2 && !('menuType' in kept) && born.lineSpacing === 2 && !('menuType' in born), JSON.stringify({ kept, born }));

const WANT = 1;
const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPRESET-TYPE-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPRESET-TYPE-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
