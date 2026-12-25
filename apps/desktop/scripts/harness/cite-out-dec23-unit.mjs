// CITE, STEP 5, THE PURE HALF (TRUST; Fable, Dec 22: every reader of her words gets the printed form or nothing, never the token). The count and the names drop a cite; the words that leave take its
// printed form, or, for a Chicago cite, a note merged with hers. Pure; no browser. Run (from apps/desktop): node scripts/harness/cite-out-dec23-unit.mjs (a box turn, or Actions)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const J = (v) => JSON.stringify(v);
const EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 400))); };
const rd = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8').split('\r\n').join('\n');
function load(path, stubs = {}) {
  const out = ts.transpileModule(rd(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const TEXT = 'The ledgers say so [@c-a|p. 41]. Two agree.[^1] As [@c-b||sentence] put it [@c-a].\n\n[^1]: They gave one date.';
try {
  const notes = load('src/reorg/footnotes.ts');
  const C = load('src/store/citeMarks.ts', { '../reorg/footnotes': notes });
  ok('U1 her words are counted without the cites (nothing), as without her note marks', notes.wordsOnly(TEXT) === 'The ledgers say so. Two agree. As put it.', notes.wordsOnly(TEXT));
  const server = load('../server/src/wordCount.ts');
  //> const mine = load('src/store/wordCount.ts', { '../reorg/footnotes': notes, './markRuns': load('src/store/markRuns.ts') });   (the counter reads the figure engine since Dec 24: a figure's marks are not words)
  const mine = load('src/store/wordCount.ts', { '../reorg/footnotes': notes, './markRuns': load('src/store/markRuns.ts'), './figures': load('src/store/figures.ts') });
  ok('U2 the server counts them the same as the page', server.wordCount(TEXT) === mine.wordCount(TEXT) && mine.wordCount(TEXT) === 9, [server.wordCount(TEXT), mine.wordCount(TEXT)]);
  const inline = C.citesAsWords(TEXT, (c) => (c.id === 'c-a' ? (c.page ? `(Alder, 2019, p. ${c.page})` : '(Alder, 2019)') : ''));
  ok('U3 a cite leaves as its printed words; one with nothing to print leaves no gap', inline === 'The ledgers say so (Alder, 2019, p. 41). Two agree.[^1] As put it (Alder, 2019).\n\n[^1]: They gave one date.', inline);
  // PARKED (Fable, Dec 23, 10:24 am: her name stays in the sentence, and the number stands after the punctuation). The old lines, verbatim:
  // const chi = C.citesAsNotes(TEXT, (c) => `note for ${c.id}`);
  // ok('U4 in Chicago a cite leaves as a note of its own, every note line in the order its mark stands', chi === 'The ledgers say so[^cite-1]. Two agree.[^1] As[^cite-2] put it[^cite-3].\n\n[^cite-1]: note for c-a\n[^1]: They gave one date.\n[^cite-2]: note for c-b\n[^cite-3]: note for c-a', chi);
  const chi = C.citesAsNotes(TEXT, (c) => `note for ${c.id}`, (c) => (c.sentence ? 'Brandt' : ''));
  ok('U4 in Chicago a cite leaves as a note: a name in her sentence stays, the number follows the punctuation', chi === 'The ledgers say so.[^cite-1] Two agree.[^1] As Brandt[^cite-2] put it.[^cite-3]\n\n[^cite-1]: note for c-a\n[^1]: They gave one date.\n[^cite-2]: note for c-b\n[^cite-3]: note for c-a', chi);
  const dash = C.citesAsNotes('one [@c-a], two [@c-a]; three [@c-a]) four [@c-a]\u2014five "six [@c-a]"', () => 'n').split('\n')[0];
  ok('U7 a comma, semicolon, bracket or closing quote comes before the number; a dash after it', dash === 'one,[^cite-1] two;[^cite-2] three)[^cite-3] four[^cite-4]\u2014five "six"[^cite-5]', dash);
  const at = TEXT.indexOf('c-b');
  ok('U5 a find inside a cite is no find; her own words are', C.inCite(TEXT, at, 3) === true && C.inCite(TEXT, TEXT.indexOf('ledgers'), 7) === false, at);
  ok('U6 a name made from her first line carries no cite', C.stripCites('A title [@c-a] of hers') === 'A title of hers', C.stripCites('A title [@c-a] of hers'));
} catch (e) { ok('the unit ran', false, e && e.message); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-OUT-DEC23-UNIT VERIFY: PASS (${checks.length} checks)` : `\nCITE-OUT-DEC23-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
