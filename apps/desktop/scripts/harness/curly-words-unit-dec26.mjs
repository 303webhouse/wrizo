// THE APP'S OWN WORDS ARE CURLY (Nick, Dec 26, 11:56; Fable, 3:11 pm). PURE and BROWSERLESS.
//   CW1  no word the app says (src/store/lexicon) holds a straight quote or apostrophe, but the AI notices, left letter for letter
//   CW4  the words written outside the lexicon (the deck questions, the Sections' questions, the walk's step names, page and server) hold none either; a Section's NAME, looked up by its letters, is left
//   CW5  the two Studio notices that name a button (What’s Missing?, Who’s Missing?) write it as the button does
//   CW2  a list of the app's names finds "The Hero’s Journey" for "heros journey" and "hero's", with either mark, and "freytags"
//   CW3  Find or Do does too
// Run: node scripts/harness/curly-words-unit-dec26.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src').replace(/\\/g, '/');
const need = createRequire(path.join(DESKTOP, 'package.json'));
const ts = need('typescript');
const esbuild = createRequire(need.resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;

const out = [];
const ok = (name, pass, detail) => out.push([name, !!pass, detail]);

// ---- CW1: every string the lexicon holds
const LEFT = /^(tutorDisclosureBody|guideWalkAskTravels$)/;
const files = [];
const walk = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.ts')) files.push(p); } };
walk(path.join(DESKTOP, 'src', 'store', 'lexicon'));
const straight = (sources) => {
  const bad = [];
  for (const [f, text] of sources) {
    const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true);
    const visit = (n) => {
      const is = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || n.kind === ts.SyntaxKind.TemplateHead || n.kind === ts.SyntaxKind.TemplateMiddle || n.kind === ts.SyntaxKind.TemplateTail;
      if (is && /["']/.test(n.text)) {
        const p = n.parent;
        if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || (ts.isPropertyAssignment(p) && p.name === n)) return;
        const keys = []; for (let q = n; q; q = q.parent) if ((ts.isPropertyAssignment(q) || ts.isVariableDeclaration(q)) && q.name) keys.push(q.name.getText(sf).replace(/^['"]|['"]$/g, ''));
        if (!keys.some((k) => LEFT.test(k))) bad.push(`${path.basename(f)} ${keys[0]}: ${n.text.slice(0, 60)}`);
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return bad;
};
const sources = files.map((f) => [f, fs.readFileSync(f, 'utf8')]);
const bad = straight(sources);
ok('CW1: no word the app says holds a straight quote or apostrophe (the AI notices apart)', bad.length === 0, [bad.length, ...bad.slice(0, 4)]);
ok('CW1 reads them: one straight mark put back is seen', straight([['x.ts', "export const W = { reorgPreHero: \"The Hero's Journey\" };"]]).length === 1, null);

// ---- CW4: the words written outside the lexicon
const inForms = (n) => { const a = n.parent; if (!a || !ts.isArrayLiteralExpression(a)) return false; const pair = a.parent; return !!pair && ts.isArrayLiteralExpression(pair) && pair.elements[1] === a; };
const OUTSIDE = [
  ['src/decks/content.ts', () => true],
  ['src/reorg/sectionAsks.ts', (n) => n.text.endsWith('?')],
  ['src/reorg/walk/walkAsk.ts', inForms],
  ['../server/src/tutorPrompts.ts', inForms],
];
const loose = (file, text, want) => {
  const found = []; let read = 0;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const visit = (n) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const p = n.parent;
      if (!(ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || (ts.isPropertyAssignment(p) && p.name === n)) && want(n)) { read += 1; if (/["']/.test(n.text)) found.push(`${path.basename(file)}: ${n.text.slice(0, 60)}`); }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return { found, read };
};
const outsideRead = OUTSIDE.map(([f, want]) => loose(f, fs.readFileSync(path.join(DESKTOP, f), 'utf8'), want));
const outsideBad = outsideRead.flatMap((r) => r.found);
ok('CW4: the deck questions, the Sections’ questions and the walk’s step names hold no straight mark', outsideBad.length === 0 && outsideRead.every((r) => r.read > 20), [outsideBad.length, outsideRead.map((r) => r.read), ...outsideBad.slice(0, 4)]);
ok('CW4 reads them: one straight mark put back is seen', loose('x.ts', 'export const Q = { a: "What isn\'t here?" };', () => true).found.length === 1, null);

// ---- CW5: a notice that names a button writes it as the button does (Fable, Dec 26, 8:57 pm)
const studio = (text) => {
  const got = {};
  const visit = (n) => { if (ts.isPropertyAssignment(n) && ts.isStringLiteral(n.initializer)) got[n.name.getText()] ??= n.initializer.text; ts.forEachChild(n, visit); };
  visit(ts.createSourceFile('s.tsx', text, ts.ScriptTarget.Latest, true));
  return [['travelsMissing', 'missing'], ['travelsWho', 'who']].filter(([line, button]) => !got[line] || !got[button] || /["']/.test(got[line]) || !got[line].includes(got[button])).map(([line]) => line);
};
const feedback = fs.readFileSync(path.join(DESKTOP, 'src/reorg/backMenu/StudioFeedback.tsx'), 'utf8');
ok('CW5: the two Studio notices that name a button write it as the button does, with no straight mark', studio(feedback).length === 0, studio(feedback));
// SUCCESSOR (FIX, Jan 1: the notice says Notes where it said Cards (Nick, Jan 1)). The old line:
//> ok('CW5 reads them: one straight mark put back is seen', studio(feedback.split('this Board’s Cards').join("this Board's Cards")).includes('travelsMissing'), null);
ok('CW5 reads them: one straight mark put back is seen', studio(feedback.split('this Board’s Notes').join("this Board's Notes")).includes('travelsMissing'), null);

// ---- CW2, CW3: the two searches, on the app's own list of presets and structures
let n = 0;
const bundle = async (mutate) => {
  const res = await esbuild.build({
    stdin: { contents: `export { libraryItems, searchLibrary } from '${SRC}/reorg/doors/doorData'; export { presetFinds } from '${SRC}/reorg/find/findPresets'; export { CANONICAL_CHROME as words } from '${SRC}/store/lexicon/canonical/chrome';`, resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', jsx: 'automatic', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.css': 'empty' },
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /store[\\/]plainQuotes\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t) : t, loader: 'ts' }; }); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
const ASKED = [['heros journey', 'hero'], ["hero's", 'hero'], ['hero’s', 'hero'], ["Hero's Journey", 'hero'], ['freytags', 'freytag'], ["freytag's", 'freytag']];
const searches = async (mutate) => {
  const T = await bundle(mutate);
  const items = T.libraryItems((k) => T.words[k] ?? k, []).map((x) => (x.kind === 'structure' ? { ...x, words: [], asks: [] } : x));   // by its NAME alone: the typed search words would hide a name that is not found
  const miss = (find) => ASKED.filter(([q, id]) => !find(items, q).some((x) => x.kind === 'structure' && x.id === id)).map(([q]) => q);
  return { named: items.find((x) => x.id === 'hero' && x.kind === 'structure')?.name, library: miss(T.searchLibrary), find: miss(T.presetFinds) };
};
let real = null;
try { real = await searches(null); } catch (e) { ok('the searches load', false, String(e.message).split('\n')[0].slice(0, 200)); }
if (real) {
  ok('CW2: the lists find "The Hero’s Journey" for "heros journey" and "hero\'s" with either mark', real.named === 'The Hero’s Journey' && real.library.length === 0, real);
  ok('CW3: Find or Do finds it too', real.find.length === 0, real);
  const was = 'replace(/[\'’‘]/g, \'\')';
  const blunt = await searches((t) => { if (!t.includes(was)) throw new Error('mutant did not land'); return t.replace(was, "replace(/~~/g, '')"); }).catch((e) => ({ error: String(e.message) }));
  ok('CW2 and CW3 turn red when the searches read the apostrophe', !blunt.error && blunt.library.length > 0, blunt);
}

for (const [name, pass, detail] of out) console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${pass ? '' : '  ' + String(J(detail)).slice(0, 600)}`);
const pass = out.every(([, p]) => p);
console.log(pass ? `\nCURLY-WORDS-UNIT-DEC26 VERIFY: PASS (${out.length} checks)` : `\nCURLY-WORDS-UNIT-DEC26 VERIFY: FAIL - ${out.filter(([, p]) => !p).length}/${out.length}`);
process.exit(pass ? 0 : 1);
