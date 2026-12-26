// CURLY QUOTES, THE PURE PART, BROWSERLESS (Fable, Dec 26, 9:21). The real store/curly.ts, transpiled. Each line is typed one character at a time, as she types, and read after.
//   CQ1  double and single open and close by what stands before them, format marks looked past
//   CQ2  apostrophes: don't, '90s, 'em, 'tis, 'til, rock 'n' roll
//   CQ3  code, an address and a tag keep what she typed
//   CQ4  nothing changes but the marks: the same length, and no other character
//   CQ6  a name is one name, curled or not (Cards, Also Called, the index)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const src = fs.readFileSync(new URL('../../src/store/curly.ts', import.meta.url), 'utf8').split('\r\n').join('\n');
const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const m = { exports: {} }; new Function('require', 'module', 'exports', out)(require, m, m.exports);
const { curlTyped, dashBefore } = m.exports;
// typed one character at a time, as her keys do it: the curl, then the dash before a closing mark
const typed = (s) => { let t = ''; for (const c of s) { t += c; t = curlTyped(t, t.length - 1) ?? t; if (c === '"' || c === "'") t = dashBefore(t, t.length - 1)?.text ?? t; } return t; };
const checks = [];
const ok = (name, pairs) => { const bad = pairs.map(([a, want]) => [a, want, typed(a)]).filter(([, want, got]) => want !== got); checks.push(bad.length === 0); console.log(`${bad.length ? 'FAIL' : 'PASS'}  ${name}${bad.length ? `  -- ${JSON.stringify(bad).slice(0, 900)}` : ''}`); };
ok('CQ1: opening and closing, format marks looked past', [
  ['"Go," she said.', '“Go,” she said.'], ["He said 'no' to me.", 'He said ‘no’ to me.'], ['("yes")', '(“yes”)'], ['one—"two"', 'one—“two”'], ['"\'Stay,\' he said."', '“‘Stay,’ he said.”'],
  ['**"Bold"** and _"slant"_', '**“Bold”** and _“slant”_'], ['~~"gone"~~ "here"', '~~“gone”~~ “here”'], ['a line\n"next"', 'a line\n“next”'], ['She asked, "Why?"', 'She asked, “Why?”'],
  ['["a"]{.font-arial}', '[“a”]{.font-arial}'], ['2\\*"', '2\\*”'],
]);
ok('CQ2: apostrophes', [
  ["don't", 'don’t'], ["Maren's boat", 'Maren’s boat'], ["the '90s", 'the ’90s'], ["get 'em, ", 'get ’em, '], ["'tis the season", '’tis the season'], ["'twas night", '’twas night'],
  ["'til dawn", '’til dawn'], ["'cause I can", '’cause I can'], ["rock 'n' roll", 'rock ’n’ roll'], ["'emma' stood", '‘emma’ stood'], ["'nine' lives", '‘nine’ lives'],
]);
ok('CQ3: code, an address and a tag', [
  ['`say "hi"`', '`say "hi"`'], ['```\nx = "y"\n```\n"after"', '```\nx = "y"\n```\n“after”'], ['see http://a.b/"x" now', 'see http://a.b/"x" now'], ['mail o\'neil@x.org', "mail o'neil@x.org"], ["#sea's edge", "#sea's edge"], ['# "A Heading"', '# “A Heading”'],
]);
{
  const s = 'She said "it\'s fine" and \'left\' — \'90s "style" \'n\' all.';
  const t = typed(s), same = t.length === s.length && [...t].every((c, i) => c === s[i] || (s[i] === '"' && '“”'.includes(c)) || (s[i] === "'" && '‘’'.includes(c)));
  checks.push(same); console.log(`${same ? 'PASS' : 'FAIL'}  CQ4: only the marks change${same ? '' : `  -- ${JSON.stringify([s, t])}`}`);
}
// CQ5: what compares her words does not see a mark that only curled (the real store/track.ts), and the script and Title Page editors are untouched
{
  const load = (rel, stubs) => { const code = ts.transpileModule(fs.readFileSync(new URL(`../../src/${rel}`, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const mm = { exports: {} }; new Function('require', 'module', 'exports', code)((p) => stubs[p] ?? {}, mm, mm.exports); return mm.exports; };
  const runs = load('store/markRuns.ts', { './fontRoster': load('store/fontRoster.ts', {}) });
  const T = load('store/track.ts', { './markRuns': runs, './curly': m.exports });
  const same = T.changesOf('She said "no" and didn\'t go.', 'She said “no” and didn’t go.'), real = T.changesOf('She said "no".', 'She said “yes”.');
  const src2 = (p) => fs.readFileSync(new URL(`../../src/${p}`, import.meta.url), 'utf8');
  const apart = !/curlTyped/.test(src2('components/ScriptEditor.tsx'));   // (it does unfold a Card's name: what it must never do is curl what she types)
  const pass = same.length === 0 && real.length === 1 && real[0].text === 'no' && apart;
  checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  CQ5: Track Changes sees no change where only a mark curled, and a script is left alone${pass ? '' : `  -- ${JSON.stringify({ same, real, apart })}`}`);
}
// (Fable, Dec 26, 12:09) after a dash it looks back; more of the clipped words
ok('CQ7: after a dash a mark closes where one is open, and the dashes before it become one', [
  ['"But I--"', '“But I—”'], ['"But I—"', '“But I—”'], ['"But I-"', '“But I-”'], ["'But I---'", '‘But I—’'], ['one—"two"', 'one—“two”'], ['He said—"Go"—and went.', 'He said—“Go”—and went.'],
  ["'Don't—'", '‘Don’t—’'], ['"a" b—"c"', '“a” b—“c”'],
]);
ok('CQ8: the clipped words of speech, whole words only', [
  ["'cos I said, ", '’cos I said, '], ["'twas, 'twere, 'twould. ", '’twas, ’twere, ’twould. '], ["'tisn't and 'twasn't so ", '’tisn’t and ’twasn’t so '], ["'bout 'ello 'ead 'ouse ", '’bout ’ello ’ead ’ouse '],
  ["'e can 'ave 'im ", '’e can ’ave ’im '], ["'and so' ", '‘and so’ '], ["the letter 'e' is ", 'the letter ‘e’ is '], ["'emma' ", '‘emma’ '],
]);
// CQ6: the name key, and the index's finder (the real store/cardNames.ts and store/bookIndex.ts)
{
  const load = (rel, stubs) => { const code = ts.transpileModule(fs.readFileSync(new URL(`../../src/${rel}`, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const mm = { exports: {} }; new Function('require', 'module', 'exports', code)((p) => stubs[p] ?? {}, mm, mm.exports); return mm.exports; };
  const N = load('store/cardNames.ts', {}), I = load('store/bookIndex.ts', { './curly': m.exports });
  const keys = [N.nameKey('O’Brien') === N.nameKey("O'Brien"), N.nameKey('Jo “the Gull” Ames') === N.nameKey('Jo "the Gull" Ames'), N.nameKey('The Harbormaster’s Daughter') === N.nameKey("harbormaster's daughter")];
  const found = I.mentionsOf(["O'Brien"], [{ id: 's', text: 'Then O’Brien came.' }], true).length, known = I.fingerprint(['didn’t', 'go']) === I.fingerprint(["didn't", 'go']);
  const pass = keys.every(Boolean) && found === 1 && known;
  checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  CQ6: a name is one name, curled or not${pass ? '' : `  -- ${JSON.stringify({ keys, found, known })}`}`);
}
const fails = checks.filter((c) => !c).length;
console.log(fails ? `\nCURLY-QUOTES-UNIT VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nCURLY-QUOTES-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
