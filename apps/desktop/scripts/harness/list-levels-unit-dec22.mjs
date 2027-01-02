// LIST LEVELS: AN INNER ITEM STANDS ONE STEP IN (Fable, Dec 22, 10:34 pm: "an inner item stands at the margin, with an empty line above it ... bullets one level in have it live today"). PURE and BROWSERLESS.
// The cause: `.md-line` is an inline-block as wide as the page and the tab marks stand in front of it, so the box could not share the tab's line and fell under it. A list line one level in is now a box of the
// width that is left after its tabs (class md-in, --lv = the number of tabs), in the page's CSS. This file reads the decoration (the markup the page draws) and the stylesheet's rule; the drawing itself is
// read on a hosted browser by numbered-n1-live-dec22.mjs (every item's left edge at three levels, and one line of height).
//   V1  a list line with tabs in front wears md-in and its level (--lv = the number of tabs), for every bullet kind and the numbered line; the markup keeps the tabs where they were
//   V2  a line with no tab, a plain line with a tab (a first-line indent), a quote, a heading and an alignment are written exactly as before (no class, no style)
//   V3  the level is the tabs right before THIS wrapper (a bullet after a quote is its own); the stored text and the character count are unchanged
//   V4  the stylesheet gives md-in the width that is left (100% less the level in steps of 2em) and the tab span that stands before it (class md-tab-in, written by the decoration: no look at the neighbour) the 2em step
// Run: node scripts/harness/list-levels-unit-dec22.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
let n = 0;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const bundle = async (mutate) => {
  const res = await esbuild.build({
    stdin: { contents: "export { decorateLineForCard, decorateMarkdownForCard } from './store/draftDecoration';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.woff': 'empty', '.woff2': 'empty', '.css': 'empty', '.png': 'empty', '.svg': 'empty' },
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /store[\\/]draftDecoration\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t) : t, loader: 'ts', resolveDir: path.dirname(a.path) }; }); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
const load = async (mutate) => { try { return await bundle(mutate); } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 200) }; } };
const css = lf(fs.readFileSync(path.join(SRC, 'styles', '15-boards-connected.css'), 'utf8'));
const strip = (html) => html.replace(/<[^>]*>/g, '');

function checks(T, sheet = css) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('the code loads', false, T.error); return out; }
  const line = (t, label = null) => T.decorateLineForCard(t, null, label);
  const KINDS = [['- ', 'md-bullet'], ['-+ ', 'md-bullet-circle'], ['-= ', 'md-bullet-square'], ['-_ ', 'md-bullet-dash'], ['-} ', 'md-bullet-arrow'], ['-% ', 'md-bullet-tick']];
  const bad = [];
  for (const [mark, cls] of KINDS) {
    for (const lv of [1, 2, 3]) {
      const h = line('\t'.repeat(lv) + mark + 'tarred');
      if (!(h.includes(`class="md-line ${cls === 'md-bullet' ? 'md-bullet' : 'md-bullet ' + cls} md-in" style="--lv:${lv}"`) || (h.includes(cls) && h.includes(' md-in"') && h.includes(`style="--lv:${lv}"`)))) bad.push([mark, lv, h]);
      if (!h.startsWith(`<span class="md-mark md-tab-in">${'\t'.repeat(lv)}</span><span class="md-line`)) bad.push(['tabs first', mark, lv, h]);
    }
  }
  const nl = line('\t\t#. tarred', '1.');
  ok('V1: every bullet kind, one to three levels in, is a box that knows its level (md-in, --lv = its tabs), and the tabs stand in front of it as they did', bad.length === 0, bad.slice(0, 3));
  ok('V1: the numbered line too (and it keeps its counted number)', /class="md-line md-number md-in" data-n="1\." style="--lv:2"/.test(nl) && nl.startsWith('<span class="md-mark md-tab-in">\t\t</span>'), nl);

  // V2
  const flat = [['- one', 'md-in'], ['#. one', 'md-in'], ['\tplain first-line indent', 'md-in'], ['\t> quoted', 'md-in'], ['\t>< centre', 'md-in'], ['\t# Heading', 'md-in'], ['plain', 'md-in']];
  ok('V2: a line with no tab, a plain line with a tab, a quote, an alignment and a heading carry no md-in and no style (written as before)', flat.every(([t]) => !/md-in|md-tab-in|style=|--lv/.test(line(t, t.startsWith('#.') ? '1.' : null))), flat.map(([t]) => [t, line(t)]).filter(([, h]) => /md-in|md-tab-in|style=/.test(h)));

  // V3
  const stack = line('\t> - tarred');
  ok('V3: the level is the tabs right before the list wrapper ("\\t> - x": the quote is a wrapper with the tab before it, the bullet after it has none)', /md-quote/.test(stack) && !/md-bullet[^"]* md-in/.test(stack), stack);
  const stack2 = line('> \t- tarred');
  ok('V3: ...and tabs between the quote and the bullet are the bullet\'s own level', /md-bullet md-in" style="--lv:1"/.test(stack2), stack2);
  const same = ['\t- a', '\t\t#. b', '\t\t\t-_ c'].every((t) => strip(line(t, '1.')) === t);
  ok('V3: the text is what was written (every character still there, tabs and marker included: the count is 1:1)', same, ['\t- a', '\t\t#. b', '\t\t\t-_ c'].map((t) => strip(line(t, '1.'))));
  const page = T.decorateMarkdownForCard('#. a\n\t#. b\n\t\t#. c\n- d\n\t- e', null);
  ok('V3: a whole page: the levels come out line by line (none, 1, 2; none, 1)', (page.match(/--lv:\d/g) || []).join(',') === '--lv:1,--lv:2,--lv:1', page);

  // V4
  ok('V4: the stylesheet gives a box one level in the width that is left after its tabs (100% less --lv steps of 2em, and a pixel of room)', /\.md-line\.md-in\s*\{\s*width:\s*calc\(100% - var\(--lv, 0\) \* 2em - 1px\);?\s*\}/.test(sheet), sheet.match(/\.md-line\.md-in[^}]*\}/)?.[0]);
  ok('V4: the tab span that stands before such a box takes the 2em step itself (the box and the tab agree wherever the page is drawn)', /\.md-tab-in\s*\{\s*tab-size:\s*2em;?\s*\}/.test(sheet) && !/:has\(/.test(sheet.match(/\.md-line\.md-in[^}]*\}/)?.[0] ?? '') && !/\.md-mark:has\(\+ \.md-line/.test(sheet), sheet.match(/\.md-tab-in[^}]*\}/)?.[0]);
  return out;
}

const T0 = await load(null);
const real = checks(T0);
const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 60)); return t.replace(from, to); };
const MUTANTS = [
  ['the level is not written', swap("${inner ? ` style=\"--lv:${levels}\"` : ''}", "''"), /^V1/],
  ['a list line gets no md-in class', swap("${inner ? ' md-in' : ''}", "''"), /^V1/],
  ['a plain line with a tab gets the box too', swap("const inner = levels > 0 && LIST_KINDS.has(t.kind);", "const inner = levels > 0;"), /^V2/],
  ['the tab span before a list line wears no class', swap("${beforeList ? ' md-tab-in' : ''}", "''"), /^V1/],
  ['every tab run wears the class (a plain line\'s indent too)', swap("  flushTabs();\n  const at = caret", "  flushTabs(true);\n  const at = caret"), /^V2|^V1/],
  ['the tabs are not counted', swap("levels += tabRun.length;", "levels += 0;"), /^V1/],
  ['the level is not reset after a wrapper', swap("      head = '';\n      levels = 0;", "      head = '';"), /^V3/],
];
const results = real.map(([name, pass, detail]) => ({ name, pass, detail }));
for (const [what, mutate, want] of MUTANTS) {
  let T;
  try { T = await load(mutate); } catch (e) { T = { error: String(e.message) }; }
  if (T && T.error && /did not land/.test(T.error)) { results.push({ name: `MUTANT did not land: ${what}`, pass: false, detail: T.error }); continue; }
  const red = checks(T).filter(([, pass]) => !pass).map(([name]) => name);
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}` });
}
// the stylesheet's own mutants: the rule taken out, and the rule with the wrong width
// SUCCESSOR (FIX, Jan 2: L139B gave the count's hidden copy its own rules for both names, above the page's; the two mutants took those out and turned nothing red. They take the page's own rule, at the head of a line). The old line:
//> for (const [what, bad] of [['the width rule is gone', css.replace(/\.md-line\.md-in\s*\{[^}]*\}/, '')], ['the width ignores the level', css.replace('var(--lv, 0) * 2em', '0em')], ['the tab step is gone', css.replace(/\.md-tab-in\s*\{[^}]*\}\n?/, '')], ['the neighbour look is back', css.replace('.md-tab-in{ tab-size:2em; }', '.md-mark:has(+ .md-line.md-in){ tab-size:2em; }')]]) {
for (const [what, bad] of [['the width rule is gone', css.replace(/^\.md-line\.md-in\s*\{[^}]*\}/m, '')], ['the width ignores the level', css.replace('var(--lv, 0) * 2em', '0em')], ['the tab step is gone', css.replace(/^\.md-tab-in\s*\{[^}]*\}\n?/m, '')], ['the neighbour look is back', css.replace('.md-tab-in{ tab-size:2em; }', '.md-mark:has(+ .md-line.md-in){ tab-size:2em; }')]]) {
  const red = checks(T0, bad).filter(([, pass]) => !pass).map(([name]) => name);
  results.push({ name: `MUTANT turns V4 red (the sheet): ${what}`, pass: red.some((x) => /^V4/.test(x)) && bad !== css, detail: `red=${red.length}` });
}
for (const r of results) console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  ' + J(r.detail).slice(0, 500)}`);
const pass = results.every((r) => r.pass);
console.log(pass ? `\nLIST-LEVELS-UNIT-DEC22 VERIFY: PASS (${results.length} checks)` : `\nLIST-LEVELS-UNIT-DEC22 VERIFY: FAIL - ${results.filter((r) => !r.pass).length}/${results.length}`);
process.exit(pass ? 0 : 1);
