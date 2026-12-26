// A SECTION WITH NOTHING IN IT STAYS HOME, THE RULE, BROWSERLESS (EXPORT; Fable, Dec 26, 10:28 am, number 1). No browser, no box: the real reorg/beforeExportRules.ts is transpiled and run; each law has a mutant (a
// text rewrite of the source) that must LAND and turn its own check red.
//   HOME   in a Doc of two or more Sections, those with nothing in them stay home until she ticks them; a Doc of one Section always goes
//   HEAD   a Section with nothing of its own that stands over a written one (a level deeper) goes, as its heading; over only empty ones it stays home; a bare one (a Title Page prints no name) stays home
//   COUNT  Before You Export counts every Section with no words, ticked or not, in the Doc's order; none while nothing at all is ticked
//   SHEET  a book's Title Page stays in where the first written Section after it is one of its book pages (copyright, dedication, epigraph); else, with nothing on it, it stays home
// Run: node scripts/harness/export-empty-home-unit-dec26.mjs (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
let SRC = '';
try { SRC = lf(fs.readFileSync(new URL('../../src/reorg/beforeExportRules.ts', import.meta.url), 'utf8')); } catch { SRC = ''; }

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
function load(src) {
  const out = ts.transpileModule(src, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
// a Section: id, level, has nothing, bare (prints no name)
const S = (id, empty = false, level = 0, bare = false) => ({ id, n: 0, heading: id, level, empty, ...(bare ? { bare: true } : {}) });

function suite(src) {
  const R = {};
  const BX = load(src);
  const home = (parts) => { try { return BX.stayHome(parts); } catch (e) { return { threw: String(e.message) }; } };
  {
    const mixed = home([S('a'), S('b', true), S('c'), S('d', true)]), one = home([S('a', true)]), none = home([]), all = home([S('a', true), S('b', true)]), full = home([S('a'), S('b')]);
    R.HOME = { pass: J(mixed) === J(['b', 'd']) && J(one) === J([]) && J(none) === J([]) && J(all) === J(['a', 'b']) && J(full) === J([]), detail: J({ mixed, one, none, all, full }) };
  }
  {
    const over = home([S('part', true, 0), S('ch', false, 1)]), deep = home([S('part', true, 0), S('mid', true, 1), S('sec', false, 2), S('next', true, 0)]);
    const empties = home([S('part', true, 0), S('ch', true, 1), S('after', false, 0)]), sibling = home([S('a', true, 1), S('b', false, 1)]), upward = home([S('a', true, 1), S('b', false, 0)]);
    const titled = home([S('title', true, 0, true), S('ch', false, 1)]);
    R.HEAD = { pass: J(over) === J([]) && J(deep) === J(['next']) && J(empties) === J(['part', 'ch']) && J(sibling) === J(['a']) && J(upward) === J(['a']) && J(titled) === J(['title']), detail: J({ over, deep, empties, sibling, upward, titled }) };
  }
  {
    const three = [S('p1'), S('p2', true), S('p3', true)];
    const note = (off) => { const r = BX.beforeExport(three, new Set(off)); return (r.notes || []).find((x) => x.kind === 'emptyParts') ?? null; };
    const ticked = note([]), out = note(['p2']), outBoth = note(['p2', 'p3']), nothing = note(['p1', 'p2', 'p3']), solo = BX.beforeExport([S('p', true)], new Set()).notes;
    R.COUNT = { pass: !!ticked && ticked.count === 2 && !!out && out.count === 2 && J(out.partIds) === J(['p2', 'p3']) && !!outBoth && outBoth.count === 2 && nothing === null && solo.length === 1 && solo[0].count === 1,
      detail: J({ ticked, out, outBoth, nothing, solo }) };
  }
  {
    const T = S('title', true, 0, true), B = (id, empty = false) => ({ ...S(id, empty), matter: true });
    const book = home([T, B('copy'), S('ch')]), past = home([T, B('copy', true), B('ded'), S('ch')]), plain = home([T, S('ch'), B('about')]), later = home([T, B('copy', true), S('ch')]);
    R.SHEET = { pass: J(book) === J([]) && J(past) === J(['copy']) && J(plain) === J(['title']) && J(later) === J(['title', 'copy']), detail: J({ book, past, plain, later }) };
  }
  return R;
}

let base = null, baseErr = null;
try { base = suite(SRC); } catch (e) { baseErr = e; }
for (const k of ['HOME', 'HEAD', 'COUNT', 'SHEET']) ok(`${k} on the real beforeExportRules.ts`, !!base && base[k] && base[k].pass, base ? base[k].detail : 'beforeExportRules.ts: ' + (baseErr ? String(baseErr.message).slice(0, 160) : 'missing'));

// the mutants: [name, the check it must turn red, the rewrite]
const MUT = [
  ['a Doc of one Section keeps it home', 'HOME', (t) => t.replace('if (parts.length < 2) return [];', () => '')],
  ['nothing stays home', 'HOME', (t) => t.replace('if (parts.length < 2) return [];', () => 'return [];')],
  ['a heading over written Sections stays home too', 'HEAD', (t) => t.replace('!p.empty || sheet || (!p.bare && written)', () => '!p.empty || sheet')],
  ['a Title Page is kept as a heading', 'HEAD', (t) => t.replace('!p.empty || sheet || (!p.bare && written)', () => '!p.empty || sheet || written')],
  ['the Sections under it are not looked through', 'HEAD', (t) => t.replace('(parts[j]!.level ?? 0) > (p.level ?? 0)', () => 'j === i + 1 && (parts[j]!.level ?? 0) > (p.level ?? 0)')],
  ['only the Sections ticked in are counted', 'COUNT', (t) => t.replace('const empties = blocks.length > 0 ? [] : parts.filter', () => 'const empties = going.filter')],
  ['a count stands while nothing is ticked', 'COUNT', (t) => t.replace('const empties = blocks.length > 0 ? [] : parts.filter', () => 'const empties = parts.filter')],
  ['a book keeps no sheet for its title', 'SHEET', (t) => t.replace('!p.empty || sheet ||', () => '!p.empty ||')],
  ['any book page later on keeps the sheet', 'SHEET', (t) => t.replace('!!parts.slice(i + 1).find((q) => !q.empty)?.matter', () => 'parts.slice(i + 1).some((q) => !!q.matter)')],
];
for (const [name, key, fn] of MUT) {
  const after = SRC ? fn(SRC) : SRC;
  const landed = !!SRC && after !== SRC;
  let res = null, err = null;
  try { res = landed ? suite(after) : null; } catch (e) { err = e; }
  const red = !!res && res[key] && res[key].pass === false;
  ok(`MUT ${name}: it LANDED and ${key} goes RED`, landed && !err && red, J({ landed, err: err && String(err.message).slice(0, 120), key, pass: res && res[key] && res[key].pass }));
}

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + String(c.detail).slice(0, 700)}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nEXPORT-EMPTY-HOME-UNIT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nEXPORT-EMPTY-HOME-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
