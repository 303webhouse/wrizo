// THE LIVE WORDS, IN NODE: the real word tables (store/deskLexicon.ts and store/themeLexicon.ts) transpiled and run as a theme shows them today (the live defaults: the reorg on, the redesigns on,
// the one set of words laid over). Used by gen-wrizo-guide.mjs and its check, so no feature name is ever typed by hand. `override(path, text)` lets a check feed a changed table (its mutants).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
export const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');

/** Load deskLexicon and themeLexicon fresh. `changes` maps a path under src (forward slashes) to the text to use instead of the file's. */
export function liveWords(changes = {}) {
  const cache = new Map();
  const noop = () => {};
  const g = globalThis;
  const had = { window: g.window, location: g.location, document: g.document, localStorage: g.localStorage };
  const store = new Map();
  const location = { search: '', hash: '', hostname: 'wrizo.app', origin: 'https://wrizo.app', pathname: '/' };
  g.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  g.location = location;
  g.window = { location, localStorage: g.localStorage, addEventListener: noop, removeEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop, addListener: noop }) };
  g.document = { documentElement: { getAttribute: () => null, setAttribute: noop, dataset: {} }, addEventListener: noop, head: { appendChild: noop }, createElement: () => ({ setAttribute: noop, style: {} }), querySelector: () => null };
  const resolve = (from, spec) => {
    const base = path.resolve(path.dirname(from), spec);
    for (const c of [base, base + '.ts', base + '.tsx', path.join(base, 'index.ts')]) { if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; }
    throw new Error(`lexicon-live: cannot resolve ${spec} from ${from}`);
  };
  const load = (file) => {
    if (cache.has(file)) return cache.get(file).exports;
    const m = { exports: {} };
    cache.set(file, m);
    const key = path.relative(SRC, file).split(path.sep).join('/');
    const source = key in changes ? changes[key] : fs.readFileSync(file, 'utf8');
    const out = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React }, fileName: file }).outputText
      .split('import.meta.env').join('({})');
    const need = (spec) => {
      if (!spec.startsWith('.')) return { useEffect: noop, useState: (v) => [v, noop], useSyncExternalStore: () => undefined, createElement: noop };
      if (/\.(css|svg|png|woff2?)(\?.*)?$/.test(spec)) return {};
      return load(resolve(file, spec));
    };
    new Function('require', 'module', 'exports', out)(need, m, m.exports);
    return m.exports;
  };
  try {
    const desk = load(path.join(SRC, 'store', 'deskLexicon.ts'));
    // the menus' tab words by a Page's type are the app's own table, not the lexicon's (reorg/pageTypes.ts)
    return { term: (id, theme) => desk.deskTerm(id, theme), tabWords: load(path.join(SRC, 'reorg', 'pageTypes.ts')).TAB_WORDS, specialName: load(path.join(SRC, 'reorg', 'docKinds.ts')).specialName };
  } finally {
    Object.assign(g, had);
  }
}
