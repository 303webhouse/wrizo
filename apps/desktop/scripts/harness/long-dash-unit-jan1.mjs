// THE LONG DASH, THE RULE (Nick, Jan 1, 2027: "Two hyphens + a space or letter should turn the hyphens into an em dash. Three hyphens should also just autoturn into an em dash"). store/emDash.ts, no browser: each line is typed one character at a time, as she would.
//   D1  two hyphens and a space, two and a letter, three: one long dash, and her spaces stay as she typed them
//   D2  a line of nothing but hyphens stays (a scene break), until a space or a letter follows it
//   D3  two before a figure, code, a web address, a tag, one hyphen: as typed; a fourth hyphen stands after the dash the first three made
//   D4  at a line's start the unseen \ that keeps a first hyphen from being a list goes too
//   D5  her caret stands where it stood in her words; the character after it is untouched
//   D6  once she has taken the swap back, what she types next does not bring it again
// Run: node apps/desktop/scripts/harness/long-dash-unit-jan1.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(require.resolve('vite'))('esbuild');
const load = async (f) => { const m = await build({ entryPoints: [path.join(DESKTOP, f)], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' }); return import(`data:text/javascript;base64,${Buffer.from(m.outputFiles[0].text).toString('base64')}`); };
const { dashTyped } = await load('src/store/emDash.ts'), { escapeTyped } = await load('src/store/hiddenMarks.ts');
let n = 0, bad = 0; const ok = (what, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 700)}`}`); };
/** a line as the Page takes it: each character escaped as the editor escapes it, then given its say */
const type = (s, from = '') => { let t = from; for (const c of s) { t += escapeTyped(c, t, t.length); const d = dashTyped(t, t.length - 1); if (d) t = d.text; } return t; };
const table = (rows, from) => rows.map(([typed, want]) => [typed, type(typed, from), want]).filter(([, got, want]) => got !== want);
const d1 = table([['it is -- they', 'it is \u2014 they'], ['word--word', 'word\u2014word'], ['it is --- they', 'it is \u2014 they'], ['word---word', 'word\u2014word'], ['a --b', 'a \u2014b'], ['wait-- ', 'wait\u2014 '], ['na\u00efve--\u00e9t\u00e9', 'na\u00efve\u2014\u00e9t\u00e9'], ['one -- two --- three--four', 'one \u2014 two \u2014 three\u2014four']]);
ok('D1 two and a space, two and a letter, or three: one long dash, and her spaces stay', d1.length === 0, d1);
const d2 = [type('before\n---'), type('before\n---\nafter'), type('---'), type('before\n--- and'), type('before\n-- and')];
ok('D2 a line of hyphens alone stays, until something follows it', /\n\\?---$/.test(d2[0]) && /\n\\?---\nafter$/.test(d2[1]) && /^\\?---$/.test(d2[2]) && d2[3] === 'before\n\u2014 and' && d2[4] === 'before\n\u2014 and', d2);
const d3 = table([['1990--95', '1990--95'], ['see https://a.b/x--y', 'see https://a.b/x--y'], ['#in--out', '\\#in--out'], ['well-known', 'well-known'], ['a - b', 'a - b'], ['run `git log --o`', 'run `git log --o`'], ['a ----b', 'a \u2014-b']]);
ok('D3 a figure after two, an address, a tag, one hyphen and code: as typed', d3.length === 0, d3);
ok('D4 at a line\u2019s start the unseen mark before the first hyphen goes too', type('--and she') === '\u2014and she' && type('one\n--and she') === 'one\n\u2014and she', [type('--and she'), type('one\n--and she')]);
const mid = dashTyped('she ran --b home', 10), third = dashTyped('she ran---home', 9);
ok('D5 her caret is after what she typed, and the words after it are untouched', mid?.text === 'she ran \u2014b home' && mid.caret === 10 && third?.text === 'she ran\u2014home' && third.caret === 8, { mid, third });
ok('D6 taken back, it stays taken back', type('ord and', 'she ran --w') === 'she ran --word and' && type(' and', 'she ran---') === 'she ran--- and', [type('ord and', 'she ran --w'), type(' and', 'she ran---')]);
console.log(`LONG-DASH-UNIT VERIFY: ${bad || n !== 6 ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, 6 expected`); process.exit(bad || n !== 6 ? 1 : 0);
