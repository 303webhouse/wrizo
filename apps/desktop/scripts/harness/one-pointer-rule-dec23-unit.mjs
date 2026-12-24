// one-pointer-rule-dec23-unit.mjs - WHAT WAKES UNDER A POINTER HAS ONE RULE (Fable, Dec 23, 2:28 pm: "'hidden unless it is a touch screen' is the better rule ... two rules about one row must agree"). Browser-free.
//   P1  no sheet asks for (hover:hover): a machine that reports no mouse says no to it, and shows every quiet mark at once
//   P2  no sheet asks for (hover:none) without (pointer:coarse): that same machine says yes to it
//   P3  the rule is used: at least nine places say "not a touch screen" or "a touch screen", in the same words
//   MUT the old wording put back in one sheet turns P1 red, and a bare (hover:none) turns P2 red
// Not read here, because they ask something else: (pointer:coarse) alone for the size of a finger's target (14-ink-tab.css), and (any-hover:none) for a device with no mouse at all (store/themeCustom.ts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const sheets = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sheets(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.join(dir, e.name)] : []));
const bare = (css) => css.replace(/\/\*[\s\S]*?\*\//g, ''), asks = (css) => [...bare(css).matchAll(/@media([^{]+)\{/g)].map((m) => m[1].replace(/\s+/g, ' ').trim());
const all = sheets(SRC).map((f) => [path.relative(SRC, f).replace(/\\/g, '/'), fs.readFileSync(f, 'utf8')]);
const p1 = (list) => list.flatMap(([f, css]) => asks(css).filter((q) => /\(\s*hover\s*:\s*hover\s*\)/.test(q)).map((q) => f + ': ' + q));
const p2 = (list) => list.flatMap(([f, css]) => asks(css).filter((q) => /\(\s*hover\s*:\s*none\s*\)/.test(q) && !/\(\s*pointer\s*:\s*coarse\s*\)/.test(q)).map((q) => f + ': ' + q));
const one = all.flatMap(([f, css]) => asks(css).filter((q) => /^(not all and )?\(hover: ?none\) and \(pointer: ?coarse\)$/.test(q)).map(() => f));
const checks = []; const ok = (name, pass, detail = '') => checks.push([name, !!pass, detail]);
ok('P0 premise: the sheets are read', all.length > 40, String(all.length));
ok('P1 no sheet asks for (hover:hover)', p1(all).length === 0, p1(all).join(' | '));
ok('P2 no sheet asks for (hover:none) without (pointer:coarse)', p2(all).length === 0, p2(all).join(' | '));
ok('P3 the one rule is in use, in the same words', one.length >= 9, one.length + ' places in ' + [...new Set(one)].join(', '));
ok('MUT1 the old wording in one sheet turns P1 red', p1([...all, ['x.css', '@media (hover:hover){ .a{ opacity:0; } }']]).length === 1);
ok('MUT2 a bare (hover:none) turns P2 red', p2([...all, ['x.css', '@media (hover: none){ .a{ opacity:1; } }']]).length === 1);
for (const [n, p, d] of checks) console.log(`${p ? 'ok  ' : 'FAIL'} ${n}${d ? '  ' + d : ''}`);
const failed = checks.filter((c) => !c[1]).length;
console.log(failed ? `ONE-POINTER-RULE VERIFY: FAIL (${failed} of ${checks.length})` : `ONE-POINTER-RULE VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
