// NO CAPITALS IN ARBOR'S MENUS, THE SHEET (Nick, Dec 31: "I don't like the all-caps font in Arbor for menus/headings. Let's go with a sans serif that will compliment the serif text on the page and for title case menu/settings options"). No browser.
//   C1  styles/arbor-case.css is what scripts/arbor-case.mjs writes today: a label newly set in capitals, in any sheet that speaks to Arbor, turns this red until the script is run again
//   C2  every rule it writes takes the capitals off and is scoped to Arbor; none touches what is capitals by its own form (a scene heading, a dateline, the other looks' names on their tiles)
//   C3  a selector with no look of its own is given Arbor's; one of another look's is left alone
//   C4  the check can fail: with one label's rule gone from the sheet, C1's comparison is not equal
// Run: node apps/desktop/scripts/harness/arbor-case-unit-dec31.mjs
import fs from 'node:fs';
import { generate, mine } from '../arbor-case.mjs';
let n = 0, bad = 0; const ok = (what, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 700)}`}`); };
const src = (p) => fs.readFileSync(new URL(`../../src/${p}`, import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const sheet = src('styles/arbor-case.css'), made = generate(), lines = (s) => s.split('\n').filter((l) => l.includes('{') && !l.startsWith('@'));
const a = new Set(lines(sheet)), b = new Set(lines(made));
ok('C1 the committed sheet is what the script writes today (run: node apps/desktop/scripts/arbor-case.mjs --write)', sheet === made, { missing: [...b].filter((l) => !a.has(l)).slice(0, 4), extra: [...a].filter((l) => !b.has(l)).slice(0, 4) });
const rules = lines(sheet);
// SUCCESSOR (Fable, Jan 1, 2027; Nick, 1:32 pm: "let's try the sans serif headings in all caps. It was mostly just the serif font that I didn't like in all caps", and 1:48 pm: "Let's make the writing mode labels all caps, too"). The old line, verbatim:
//> ok('C2 every rule is Arbor\'s alone and takes the capitals off; a scene heading, a dateline and the other looks\' names keep theirs', rules.length > 120 && rules.every((l) => /text-transform:none/.test(l) && l.split('{')[0].split(/, (?=:root)/).every((s) => s.includes("[data-theme='plateau']"))) && !/data-script|dateline|masthead|wz-theme-wm-/.test(rules.join('\n')), rules.length);
ok('C2 every rule is Arbor\'s alone: a menu\'s line is in Title Case, a heading and a mode in the sans\'s capitals; a scene heading, a dateline and the other looks\' names keep theirs', rules.length > 120 && rules.filter((l) => /text-transform:none/.test(l)).length > 110 && rules.filter((l) => /text-transform:uppercase/.test(l)).length >= 6 && /\.desk-mode-tab[^{]*\{[^}]*uppercase/.test(sheet) && /\.wz-pgedge-word[^{]*\{[^}]*uppercase/.test(sheet) && rules.every((l) => /text-transform:(none|uppercase)/.test(l) && l.split('{')[0].split(/, (?=:root)/).every((s) => s.includes("[data-theme='plateau']"))) && !/data-script|dateline|masthead|wz-theme-wm-/.test(rules.join('\n')), rules.length);
ok('C3 a selector without a scope is given Arbor\'s; one of another look\'s is left alone', mine('.wz-x') !== null && mine('.wz-x').endsWith("[data-theme='plateau'] .wz-x") && mine("[data-theme='flux'] .wz-x") === null && mine(":root[data-theme='nomad'] .wz-x") === null, [mine('.wz-x'), mine("[data-theme='flux'] .wz-x")]);
const cut = sheet.replace(rules[10], ''); ok('C4 (the check can fail) with one label\'s rule gone the two are not the same', cut !== sheet && cut !== made);
console.log(`ARBOR-CASE-UNIT VERIFY: ${bad || n !== 4 ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, 4 expected`); process.exit(bad || n !== 4 ? 1 : 0);
