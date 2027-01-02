// THE WORDS OF THE PARTS THAT WAIT TRAVEL WITH THEM (Fable, Jan 1, 2027). Every label of the app lies in one file, store/lexicon/canonical/chrome.ts, and all of it stood in the first file a browser fetches, though half of it is said only
// by rooms that come later (Export, Import, the map, Notes, the profile, the phone). At the build this takes the labels no module of the first file says out of it, and gives them to the parts that do say them: each such part brings them along, once,
// before it says a word. Nothing in src changes, and no list is kept by hand: what is first and what is later is read from the code itself at every build.
//   A label stays in the first file when a module there names it, or could put its name together (`guideWalk${x}`, 'helpA' + x).
//   A label that only the other app says (the desk's, in the phone's build) is not sent at all.
//   The build stops if a module of the first file says a label that is not in it.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const IMPORT = /^[ \t]*(?:import|export)\b(?!\s+type\b)[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]|^[ \t]*import\s*['"]([^'"]+)['"]/gm, NAME = /[A-Za-z_$][\w$]*/g, ID = 'virtual:later-words';
// Vite hands a module's id with forward slashes; on Windows path.join gives backslashes, so both are read the same way (FIX, Jan 1).
const fwd = (p) => p.replace(/\\/g, '/');
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
/** the names a module could put together: what stands before and after the part it fills in */
const made = (s) => { const out = []; for (const m of s.matchAll(/`([A-Za-z]\w*)?\$\{[^`]*?\}(\w*)`/g)) if ((m[1] ?? '').length + m[2].length > 2) out.push([m[1] ?? '', m[2]]); for (const m of s.matchAll(/['"]([A-Za-z]\w{2,})['"]\s*\+/g)) out.push([m[1], '']); for (const m of s.matchAll(/\+\s*['"](\w{3,})['"]/g)) out.push(['', m[1]]); return out; };
const could = (key, pairs) => pairs.some(([a, b]) => key.length > a.length + b.length && key.startsWith(a) && key.endsWith(b));

/** every module the page needs before it can draw, by its static imports; `late`: and every part that waits */
export function modulesOf(entry, late = false) {
  const seen = new Map(), go = (file) => {
    if (seen.has(file)) return; const text = fs.readFileSync(file, 'utf8'); seen.set(file, text);
    for (const m of [...text.matchAll(IMPORT), ...(late ? text.matchAll(/\bimport\(\s*['"]([^'"]+)['"]/g) : [])]) { const to = (m[1] ?? m[2]).replace(/\?.*$/, ''); if (!to.startsWith('.')) continue; const at = path.resolve(path.dirname(file), to); const hit = [at, `${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts'), path.join(at, 'index.tsx')].find((p) => /\.tsx?$/.test(p) && fs.existsSync(p)); if (hit) go(hit); }
  };
  go(entry); return seen;
}

export function laterWords({ src, entry }) {
  const LEX = path.join(src, 'store/lexicon'), CHROME = path.join(LEX, 'canonical/chrome.ts'), DESK = path.join(src, 'store/deskLexicon.ts'), REAL = path.join(src, 'store/later-words.js');   // (no such file: the build makes it)
  let first = {}, later = {}, names = new Set(), ends = [];
  const says = (text) => { const t = bare(text); for (const m of t.matchAll(NAME)) if (names.has(m[0])) return true; const pairs = made(t); return pairs.length > 0 && ends.length > 0 && Object.keys(later).some((k) => could(k, pairs)); };
  return {
    name: 'later-words', enforce: 'pre', apply: 'build',
    buildStart() {
      const es = createRequire(createRequire(path.join(src, '..', 'package.json')).resolve('vite'))('esbuild');
      const js = es.transformSync(fs.readFileSync(CHROME, 'utf8'), { loader: 'ts', format: 'cjs' }).code, mod = { exports: {} }; new Function('module', 'exports', js)(mod, mod.exports);
      const all = mod.exports.CANONICAL_CHROME, said = new Set(), pairs = [];
      for (const [file, text] of modulesOf(entry)) { if (file.startsWith(LEX)) continue; const t = bare(text); for (const m of t.matchAll(NAME)) said.add(m[0]); pairs.push(...made(t)); }
      // what nobody names at all is put together somewhere: it stays
      const anywhere = new Set(), walk = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, n.name); if (n.isDirectory()) { if (p !== LEX) walk(p); } else if (/\.tsx?$/.test(n.name)) for (const m of bare(fs.readFileSync(p, 'utf8')).matchAll(NAME)) anywhere.add(m[0]); } }; walk(src);
      const here = new Set(), put = []; for (const [file, text] of modulesOf(entry, true)) { if (file.startsWith(LEX)) continue; const t = bare(text); for (const m of t.matchAll(NAME)) here.add(m[0]); put.push(...made(t)); }
      first = {}; later = {}; let none = 0; for (const [k, v] of Object.entries(all)) if (said.has(k) || !anywhere.has(k) || could(k, pairs)) first[k] = v; else if (here.has(k) || could(k, put)) later[k] = v; else none += 1;
      names = new Set(Object.keys(later)); ends = pairs;
      this.info?.(`${Object.keys(first).length} words in the first file, ${names.size} with the parts that wait, ${none} said only by the other app`);
    },
    resolveId(id) { return id === ID ? REAL : null; },
    load(id) {
      const file = fwd(id.replace(/\?.*$/, ''));
      if (file === fwd(CHROME)) return `export const CANONICAL_CHROME = ${JSON.stringify(first)};`;
      if (fwd(id) === fwd(REAL)) return `import { laterWordsIn } from ${JSON.stringify(DESK)};\nlaterWordsIn(${JSON.stringify(later)});`;
      return null;
    },
    transform(code, id) {
      const file = fwd(id.replace(/\?.*$/, '')); if (!file.startsWith(fwd(src)) || !/\.tsx?$/.test(file) || file.startsWith(fwd(LEX))) return null;
      const ask = '?.[term] ?? CANONICAL[term];';
      if (file === fwd(DESK) && code.split(ask).length !== 2) this.error('later-words: deskLexicon.ts no longer reads a word as it did; this file follows it');
      // a word asked for before it came says so in the console, and the checks fail on it (runtime-verify.mjs)
      if (file === fwd(DESK)) return { code: `${code.replace('return OVERRIDES[resolved]?.[term] ?? CANONICAL[term];', "const word = OVERRIDES[resolved]?.[term] ?? CANONICAL[term]; if (word === undefined) { console.error('WZ-WORD-MISSING ' + term); return ''; } return word;")}\nexport function laterWordsIn(words: Record<string, string>): void { Object.assign(CANONICAL, words); const seam = typeof window === 'undefined' ? undefined : (window as unknown as { wrizoDeskLexicon?: { CANONICAL_TERMS: string[] } }).wrizoDeskLexicon; if (seam) seam.CANONICAL_TERMS = Object.keys(CANONICAL); }\nif (typeof window !== 'undefined') (window as unknown as { wrizoDeskLexicon: { whole?: () => Promise<unknown> } }).wrizoDeskLexicon.whole = () => import(${JSON.stringify(ID)});\n`, map: null };   // (`whole`: a check that reads the whole lexicon through its seam asks for it, WS_ALL_WORDS=1)
      if (/[?&]worker/.test(id) || !says(code)) return null;
      return { code: `import ${JSON.stringify(ID)};\n${code}`, map: null };
    },
    generateBundle(_o, bundle) {
      for (const c of Object.values(bundle)) if (c.type === 'chunk' && c.isEntry) { const all = new Set([c.fileName]), go = (n) => { for (const i of bundle[n]?.imports ?? []) if (!all.has(i)) { all.add(i); go(i); } }; go(c.fileName);
        for (const n of all) if (bundle[n]?.modules && Object.keys(bundle[n].modules).some((m) => fwd(m) === fwd(REAL))) { const who = Object.keys(bundle[n].modules).filter((m) => fwd(m).startsWith(fwd(src))).slice(0, 5); this.error(`later-words: the first file would fetch the words of the parts that wait (${n}, with ${who.join(', ') || 'nothing else'})`); } }
    },
  };
}
