// BROWSERLESS CHECK for the "?" beside the Ask box (TUTOR-B; Fable, Dec 25, 12:28 am, menu mend). It says what travels with an ask; her notes on file go with every ask (server tutor.ts), so it names them, in every
// theme's words that have their own. No build, no box, no AI: the files are read as they stand.
// Run (from apps/desktop): node scripts/harness/ask-travels-unit.mjs
import fs from 'node:fs';
const rd = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let checks = 0, fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 400)}]` : ''}`); };

const server = rd('../server/src/tutor.ts');
ok(/const noteLines = walk \? \[\] : await readNotesForAsk\(/.test(server) && /messages\.splice\([^\n]*wrapNotes\(noteLines\)/.test(server), 'AT1 her notes on file still go with every ask that is not the walk\'s');
const said = (file) => /\n\s*tutorDisclosureBodyV4: "([^"]*)"/.exec(rd(file))?.[1] ?? '';
const files = ['src/store/lexicon/canonical/chrome.ts', ...fs.readdirSync(new URL('../../src/store/lexicon/overrides/', import.meta.url)).map((f) => `src/store/lexicon/overrides/${f}`).filter((f) => said(f))];
ok(files.length >= 2 && files.every((f) => /\bnotes on file\b/.test(said(f))), 'AT2 the "?" names the notes on file, in the plain words and in every theme\'s own', JSON.stringify(files.map((f) => [f, said(f)])));
// PARKED (Dec 25, 10:16 pm: Fable's plain sentence says what sends nothing first), verbatim:
//> ok(files.every((f) => /recent changes/.test(said(f)) && /only when pressed/.test(said(f))), 'AT3 and still says what it said: the Page\'s recent changes, and that more is sent only when pressed');
ok(files.every((f) => /recent changes/.test(said(f)) && /unless you press for it/.test(said(f))), 'AT3 [successor] and still says the Page\'s recent changes travel, and that nothing goes unless she presses');
console.log(fails === 0 ? `\nASK-TRAVELS VERIFY: PASS (${checks} checks)` : `\nASK-TRAVELS VERIFY: FAIL - ${fails}/${checks} failed`);
process.exit(fails === 0 ? 0 : 1);
