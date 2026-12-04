// nomad-s4c.mjs - BROWSERLESS checks for NOMAD S4c: a finished goal is kept, drawn from the record, and cleared (Fable's S4 rules, Dec 1 9:31 pm; plan accepted Dec 3 1:02 pm). It runs the REAL store and Nomad's
// one writer (nomad/keep.ts), bundled with esbuild against a stand-in localStorage. No browser, no box turn. The half on the screen is nomad-s4c-live.mjs.
//   K1  a finished goal is kept once, in the Page's own settings; her words and her dress as they were
//   K2  a Page with no settings of its own gains the sky on the app's floor: no size, no face, nothing she would see change
//   K3  a Doc's sky is the kept goals of all its Parts, oldest first
//   K4  "Clear the sky" takes every Part's, with its stamp; a Part with none is not written; Undo brings them back
//   K5  "Clear the sky at each goal" is off unless she picks it; on, a finished goal clears the sky and keeps nothing
//   K6  a Page that is gone, or deleted for good: nothing written, nothing thrown
//   M1  a goal she changed is no finished goal; the same goal's number growing is
//   M2  a goal's seed names its Page, its number and its size, and is read back
//   F1  the kept figure is the one drawn again, by its name
//   S1  the sky draws her kept figures and walks from the record, never counted down from the words
//   S2  by day the newest three kept walks stay, fainter than the one she is walking
//   P1  the one keeping is at the goal moment; Nomad's one writer is nomad/keep.ts
//   R1  the two rows in Customize Nomad, greyed under Distraction Free; the panel reaches the sky by its bridge only
//   W1  every new word is canonical, in the id list and in the c13 additions
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/nomad-s4c.mjs  ->  "NOMAD-S4C VERIFY: PASS (n checks)" or "NOMAD-S4C VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const noCR = (s) => s.replace(/\r\n?/g, '\n');
const read = (p) => { try { return noCR(fs.readFileSync(path.join(SRC, p), 'utf8')); } catch { return ''; } };
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

let nonce = 0;
async function load(overrides = {}) {
  nonce += 1;
  const res = await build({
    stdin: { contents: `export const __nonce = ${nonce};\nexport * from './store/persistence';\nexport * from './nomad/keep';\nexport * from './nomad/progressMath';\nexport { figureByName, FIGURES } from './nomad/figures';\nexport { setCustomValue } from './store/themeCustom';`, resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'ov', setup(b) {
      b.onLoad({ filter: /\.ts$/ }, (args) => {
        const rel = path.relative(SRC, args.path).split('\\').join('/');
        const text = noCR(fs.readFileSync(args.path, 'utf8'));
        return { contents: overrides[rel] ? overrides[rel](text) : text, loader: 'ts' };
      });
    } }],
  });
  const map = new Map();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '', hash: '#/' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  globalThis.sessionStorage = globalThis.localStorage;
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const J = JSON.stringify;
const T = (min) => new Date(Date.UTC(2026, 11, 3, 12, 0, 0) + min * 60000).toISOString();
const fin = (seed) => ({ seed, section: 'The orchard', figure: 'tree' });
const sky = (m, id) => m.getJournalEntry(id)?.pageSettings?.nomadSky;
const seeds = (list) => (list ?? []).map((g) => g.seed).join(',');
const page = (m, id, extra = {}) => { m.createJournalPage({ id, text: `${id} words`, origin: null, source: null }); if (Object.keys(extra).length) m.saveJournalEntry({ ...m.getJournalEntry(id), ...extra }); };
const dress = { margins: 'narrow', lineSpacing: 2, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, size: 14 };
// a made Doc of three Parts
function doc(m) {
  const set = m.createProject('The long walk', 'creative');
  for (const id of ['a', 'b', 'c']) page(m, id, { projectId: set.id, source: 'page' });
  return set;
}

const LINES = {
  K1: (m) => {
    page(m, 'p', { pageSettings: { ...dress } });
    m.keepFinished('p', fin('p|0|100words'), T(1));
    const once = J(m.getJournalEntry('p'));
    m.keepFinished('p', fin('p|0|100words'), T(9));
    const e = m.getJournalEntry('p');
    const { nomadSky, ...rest } = e.pageSettings;
    if (J(e) !== once) return 'the second keeping wrote again';
    if (!(nomadSky.goals.length === 1 && nomadSky.goals[0].at === T(1) && nomadSky.goals[0].figure === 'tree' && nomadSky.goals[0].section === 'The orchard')) return J(nomadSky);
    return e.text === 'p words' && J(rest) === J(dress) ? '' : `words or dress ${J(e)}`;
  },
  K2: (m) => {
    page(m, 'p');
    m.keepFinished('p', fin('p|0|100words'), T(1));
    const s = m.getJournalEntry('p').pageSettings;
    return s && !('size' in s) && !('face' in s) && s.margins === 'normal' && s.lineSpacing === 1.6 && s.nomadSky.goals.length === 1 ? '' : J(s);
  },
  K3: (m) => {
    doc(m);
    m.keepFinished('c', fin('c|0|100words'), T(1));
    m.keepFinished('a', fin('a|0|100words'), T(2));
    const ids = m.docPageIds('b');
    return ids.join() === 'a,b,c' && seeds(m.skyOf(ids)) === 'c|0|100words,a|0|100words' ? '' : J([ids, m.skyOf(ids)]);
  },
  K4: (m) => {
    doc(m);
    m.keepFinished('a', fin('a|0|100words'), T(1));
    m.keepFinished('c', fin('c|0|100words'), T(2));
    const untouched = J(m.getJournalEntry('b'));
    const taken = m.clearDocSky('b', T(5));
    if (seeds(m.skyOf(['a', 'b', 'c'])) !== '' || !sky(m, 'a').clearedAt || !sky(m, 'c').clearedAt) return `not cleared ${J([sky(m, 'a'), sky(m, 'c')])}`;
    if (J(m.getJournalEntry('b')) !== untouched) return 'the Part with no goals was written';
    if (taken.map((t) => t.id).join() !== 'a,c') return `taken ${J(taken)}`;
    m.undoDocSky(taken, T(6));
    if (seeds(m.skyOf(['a', 'b', 'c'])) !== 'a|0|100words,c|0|100words') return `undo ${J(m.skyOf(['a', 'b', 'c']))}`;
    return m.clearDocSky('b', T(7)).length === 2 ? '' : 'a restored goal could not be cleared again';
  },
  K5: (m) => {
    if (m.clearsEachGoal()) return 'on before she picked it';
    doc(m);
    m.keepFinished('a', fin('a|0|100words'), T(1));
    m.setCustomValue('nomad', 'clearEachGoal', 'on');
    if (!m.clearsEachGoal()) return 'her pick is not read';
    m.keepFinished('c', fin('c|0|100words'), T(2));
    const after = seeds(m.skyOf(['a', 'b', 'c']));
    m.setCustomValue('nomad', 'clearEachGoal', undefined);
    return after === '' && !!sky(m, 'a').clearedAt && !sky(m, 'c') && !m.clearsEachGoal() ? '' : J([after, sky(m, 'a'), sky(m, 'c')]);
  },
  K6: (m) => {
    m.keepFinished('nowhere', fin('x|0|0'), T(1));
    page(m, 'p', { purgedAt: T(0) });
    const was = J(m.getJournalEntry('p'));
    m.keepFinished('p', fin('p|0|0'), T(1));
    return J(m.getJournalEntry('p')) === was && m.clearDocSky('nowhere', T(2)).length === 0 && m.docPageIds('nowhere').length === 0 ? '' : 'something was written';
  },
  M1: (m) => {
    const at = (number, goalKey) => ({ pageId: 'a', number, goalKey });
    return m.reached(at(0, '1000words'), at(5, '100words')) === null && m.reached(at(0, '0'), at(2, '200words')) === null && m.reached(at(1, '100words'), at(2, '100words')) === 1 && m.reached(null, at(2, '100words')) === null ? '' : 'a changed goal counted';
  },
  M2: (m) => {
    const s = m.goalSeed('top-1|x', 3, '100words');
    const p = m.seedParts(s);
    return s === 'top-1|x|3|100words' && p.pageId === 'top-1|x' && p.k === 3 && m.goalSeed('a', 0, '100words') !== m.goalSeed('a', 0, '200words') ? '' : J([s, p]);
  },
  F1: (m) => {
    const named = m.FIGURES[2];
    if (J(m.figureByName(named.name, 'a')) !== J(named)) return 'the named figure';
    const one = m.figureByName('abstract', 'a');
    return one.name === 'abstract' && one.stars.length === 9 && J(one) === J(m.figureByName('abstract', 'a')) && J(one) !== J(m.figureByName('abstract', 'b')) ? '' : J(one);
  },
};
const NAMES = {
  K1: 'a finished goal is kept once, in the Page\'s own settings; her words and her dress as they were',
  K2: 'a Page with no settings of its own gains the sky on the app\'s floor: no size, no face',
  K3: 'a Doc\'s sky is the kept goals of all its Parts, oldest first',
  K4: '"Clear the sky" takes every Part\'s, with its stamp; a Part with none is not written; Undo brings them back',
  K5: '"Clear the sky at each goal" is off unless she picks it; on, a finished goal clears the sky and keeps nothing',
  K6: 'a Page that is gone, or deleted for good: nothing written, nothing thrown',
  M1: 'a goal she changed is no finished goal; the same goal\'s number growing is',
  M2: 'a goal\'s seed names its Page, its number and its size, and is read back',
  F1: 'the kept figure is the one drawn again, by its name',
};

const run = async (line, overrides) => { try { return LINES[line](await load(overrides)); } catch (e) { return String(e && e.message || e).split('\n')[0]; } };
ok('K0 premise: nomad/keep.ts exists', read('nomad/keep.ts') !== '');
for (const line of Object.keys(NAMES)) { const why = await run(line); ok(`${line} ${NAMES[line]}`, why === '', why); }

// ================= S, P, R, W: THE SOURCE =================
const skySrc = strip(read('nomad/SkyLayer.tsx'));
ok('S1 the sky draws her kept figures and walks from the record, never counted down from the words', /snap\.kept|kept=\{|\bkept\b[^;\n]*\.(map|filter|slice)\(/.test(skySrc) && /figureByName\(/.test(skySrc) && !/state\.number - 2/.test(skySrc));
const css = read('styles/nomad-v1.css');
const faint = /\.nomad-dent-kept\{[^}]*opacity:\s*\.([0-9]+)/.exec(css);
ok('S2 by day the newest three kept walks stay, fainter than the one she is walking', /KEPT_WALKS = 3/.test(skySrc) && /slice\(-KEPT_WALKS\)/.test(skySrc) && /nomad-dent-kept/.test(skySrc) && !!faint);
const prog = strip(read('nomad/progress.ts'));
const writers = fs.readdirSync(path.join(SRC, 'nomad')).filter((f) => /saveJournalEntry|saveProject|saveStoryPlan|setPref\(|localStorage\.setItem/.test(strip(read(`nomad/${f}`))));
ok('P1 the one keeping is at the goal moment; Nomad\'s one writer of her Pages is nomad/keep.ts', /if \(done !== null\) \{[\s\S]{0,260}?keepFinished\(/.test(prog) && (prog.match(/keepFinished\(/g) ?? []).length === 1 && writers.includes('keep.ts') && !writers.some((f) => /^(SkyLayer\.tsx|progress\.ts|calm\.ts|progressMath\.ts|walk\.ts|figures\.ts|lookUp\.ts)$/.test(f)), writers.join(' '));
const panel = read('components/settings/ThemeCustomize.tsx');
const rows = /function NomadRows[\s\S]*?\n}\n/.exec(panel)?.[0] ?? '';
ok('R1 the two rows in Customize Nomad, greyed under Distraction Free; the panel reaches the sky by its bridge only', /<Switch id="clearEach"[^>]*off=\{quiet\}/.test(rows) && /data-tc-row="clear"/.test(rows) && /disabled=\{quiet/.test(rows) && /askClearSky\(\)/.test(rows) && /askUndoClear\(\)/.test(rows) && /setCustomValue\('nomad', 'clearEachGoal', [^)]*'on'/.test(rows) && !/from '\.\.\/\.\.\/nomad\/keep'/.test(panel));
const WORDS = ['themesClearEach', 'themesClearEachHint', 'themesClearSky', 'themesClearSkyHint', 'themesClearSkyDo', 'themesClearSkyUndo'];
const canon = read('store/lexicon/canonical/settings.ts'), terms = read('store/lexicon/terms.ts');
let added = ''; try { added = fs.readFileSync(path.resolve(DESKTOP, '..', '..', 'docs', 'cleanup', 'c13-10c-new.txt'), 'utf8'); } catch { /* no list: W1 is red */ }
const missing = WORDS.filter((w) => !new RegExp(`\\b${w}: '`).test(canon) || !terms.includes(`'${w}'`) || !new RegExp(`\\b${w}\\b`).test(added));
ok('W1 every new word is canonical, in the id list and in the c13 additions', missing.length === 0, missing.join(' '));

// ================= MUTANTS =================
const MUTANTS = [
  ['MUT1 only the open Page\'s sky: K3 goes red', 'K3', 'nomad/keep.ts', 'partsOfDoc(here).parts.map((p) => p.id)', '[here.id]'],
  ['MUT2 kept even when she clears at each goal: K5 goes red', 'K5', 'nomad/keep.ts', 'if (clearsEachGoal()) {', 'if (false) {'],
  ['MUT3 a changed goal counts: M1 goes red', 'M1', 'nomad/progressMath.ts', 'was.goalKey !== next.goalKey', 'false'],
];
for (const [name, line, file, from, to] of MUTANTS) {
  if (!read(file).includes(from)) { ok(name, false, 'the mutant\'s text is not in the source'); continue; }
  const why = await run(line, { [file]: (t) => t.replace(from, to) });
  ok(name, why !== '', why ? '' : 'the line stayed green');
}

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S4C VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S4C VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
