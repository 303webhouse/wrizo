// BROWSERLESS CHECK for THE WORDS OF THE PARTS THAT WAIT (Fable, Jan 1, 2027; scripts/later-words.mjs). Half of the app's labels are said only by rooms that come later; the build keeps them out of the first file and gives them to those rooms.
//   W1  every label of canonical/chrome.ts is in the first file, with the parts that wait, or said only by the other app: in one of them, letter for letter; the desk's first file is a good deal lighter for it, and so is the phone's
//   W2  no module of the first file names a label that comes later; each part that names one brings them along, once, and a part that names none does not
//   W3  the built app (dist-web, when it is there): its first file neither holds those words nor fetches them
//   M*  a module of the first file that said one would be given the import, and the build stops on that; a reader of the first file's words sees one planted
// While the app runs, a label asked for before its words came is an error in the console, and every browser check fails on it (runtime-verify.mjs, WORDS VERIFY). Run (from apps/desktop): node scripts/harness/later-words-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { laterWords, modulesOf } from '../later-words.mjs';
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = path.join(DESKTOP, 'src'), LEX = path.join(SRC, 'store/lexicon'), CHROME = path.join(LEX, 'canonical/chrome.ts');
let n = 0, bad = 0; const WANT = 9, ok = (name, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  [${JSON.stringify(got).slice(0, 600)}]`}`); };
const ts = createRequire(path.join(DESKTOP, 'package.json'))('typescript');
const all = (() => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(CHROME, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(m, m.exports); return m.exports.CANONICAL_CHROME; })();
const made = (entry) => { const p = laterWords({ src: SRC, entry: path.join(SRC, entry) }); p.buildStart.call({}); const one = p.load(CHROME), two = p.load(path.join(SRC, 'store/later-words.js')); return { p, first: JSON.parse(one.slice(one.indexOf('{'), one.lastIndexOf('}') + 1)), later: JSON.parse(two.slice(two.indexOf('laterWordsIn({') + 13, two.lastIndexOf('}') + 1)) }; };
const desk = made('main.tsx'), phone = made('mobile/main.tsx'), keys = Object.keys(all);
const split = (o) => keys.every((k) => !(k in o.first && k in o.later) && (!(k in o.first) || o.first[k] === all[k]) && (!(k in o.later) || o.later[k] === all[k])), size = (o) => JSON.stringify(o).length;
ok('W1 each label stands in one place, letter for letter', split(desk) && split(phone) && Object.keys(desk.first).every((k) => k in all) && Object.keys(desk.later).every((k) => k in all), { first: Object.keys(desk.first).length, later: Object.keys(desk.later).length });
ok('W1 the desk’s first file carries less than two thirds of them, the phone’s less than a tenth', size(desk.first) < size(all) * 0.67 && size(phone.first) < size(all) * 0.1, { all: size(all), desk: size(desk.first), phone: size(phone.first) });
// the names a file says, read with the compiler's own eyes: not the words of a comment
const names = (file, text) => { const out = new Set(), go = (x) => { if (ts.isIdentifier(x) || ts.isStringLiteral(x) || ts.isNoSubstitutionTemplateLiteral(x)) out.add(x.text); ts.forEachChild(x, go); }; go(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)); return out; };
for (const [who, o, entry] of [['desk', desk, 'main.tsx'], ['phone', phone, 'mobile/main.tsx']]) {
  const first = modulesOf(path.join(SRC, entry)), early = [], bare = []; for (const [f, text] of first) if (!f.startsWith(LEX)) for (const k of names(f, text)) if (Object.hasOwn(o.later, k)) early.push(`${path.relative(SRC, f)}: ${k}`);
  for (const [f, text] of modulesOf(path.join(SRC, entry), true)) { if (first.has(f) || f.startsWith(LEX)) continue; const says = [...names(f, text)].some((k) => Object.hasOwn(o.later, k)), out = o.p.transform.call({ error: (e) => { throw new Error(e); } }, text, f), brings = !!out && out.code.startsWith('import "virtual:later-words"'); if (says && !brings) bare.push(path.relative(SRC, f)); }
  ok(`W2 the ${who}: no module of the first file says a word that comes later`, early.length === 0, early.slice(0, 6)); ok(`W2 the ${who}: every part that says one brings them`, bare.length === 0, bare.slice(0, 6));
}
const plain = desk.p.transform.call({}, 'export const two = 1 + 1;', path.join(SRC, 'zz.ts')); ok('W2 a part that says none brings nothing', plain === null, plain);
const DIST = path.join(DESKTOP, 'dist-web'), html = fs.existsSync(path.join(DIST, 'index.html')) ? fs.readFileSync(path.join(DIST, 'index.html'), 'utf8') : '', js = /assets\/(index-[\w-]+\.js)/.exec(html)?.[1], some = Object.entries(desk.later).filter(([, v]) => v.length > 34).slice(0, 40).map(([, v]) => v);
const apart = !!js && fs.readdirSync(path.join(DIST, 'assets')).some((f) => /^later-words-.*\.js$/.test(f));
if (!apart) ok('W3 the built app: its first file does not hold those words (no build of today’s in dist-web: not read)', true); else { const t = fs.readFileSync(path.join(DIST, 'assets', js), 'utf8'), held = some.filter((v) => t.includes(JSON.stringify(v).slice(1, -1))), fetched = /^import[^;]*later-words|;import[^;]*?from"\.\/later-words/.test(t.slice(0, 20000)); ok('W3 the built app: its first file neither holds those words nor fetches them', held.length === 0 && !fetched, { held: held.slice(0, 3), fetched }); }
{ const k = Object.keys(desk.later)[0], f = path.join(SRC, 'App.tsx'), text = `${fs.readFileSync(f, 'utf8')}\nexport const zz = '${k}';`; const out = desk.p.transform.call({ error: () => {} }, text, f); ok('M a module of the first file that said one is seen, by the build and by this check', !!out && out.code.startsWith('import "virtual:later-words"') && names(f, text).has(k), { k }); }
console.log(`\nLATER-WORDS-UNIT VERIFY: ${bad || n !== WANT ? `FAIL - ${n - bad} of ${n}, ${WANT} expected` : `PASS (${n} checks)`}`); process.exit(bad || n !== WANT ? 1 : 0);
