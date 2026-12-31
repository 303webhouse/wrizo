// TRUST - THE LINE THAT SAYS THE NOTICE CHANGED (Fable, Dec 15, 6:45 pm: "build it. The notice promises it. It shows once, at the desk, after the notice's date moves"). The Privacy notice says: "If we change this in a way that matters,
// we will tell you inside Wrizo, and the date at the top will change." BROWSERLESS: store/noticeLine.ts is transpiled and run; the rest is read. The line itself, pressed, is notice-line-live.mjs.
//   N1  the day the line speaks of is the notice's own date: move one without the other and this is red
//   N2  owed by a writer whose account is as old as the change or older, and who has not put the line away for that change
//   N3  not owed by a writer who joined after it, by one whose joining day is not known, or by nobody
//   N4  put away for one writer on one device, it is still owed by another; a device that will not store anything does not throw
//   N5  the server says the day she joined, as a day and no finer, to her own session only (/auth/me); nothing new is saved
//   N6  it is mounted beside the routes, waits while she free-writes and while the Alpha card is up, takes no focus, and its words are the ones declared
//   N7  (Dec 16, Fable 4:14 am) the date is written once, in legalFacts.ts, and the notice and the line both read it; a writer who closed the line for December 15 is told once more for December 16, and then not again
// Run: node scripts/harness/notice-line-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const doorValue = (f, k) => new RegExp(`export const ${k}(?:: boolean)? = true`).test(fs.readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8'));
const DOORS = { '../reorg/backMenu/notesDoor': { NOTES_DOOR_ON: doorValue('reorg/backMenu/notesDoor.ts', 'NOTES_DOOR_ON') }, './fileItDoor': { FILE_IT_ON: doorValue('store/fileItDoor.ts', 'FILE_IT_ON') }, './questionsDoor': { QUESTIONS_ON: doorValue('store/questionsDoor.ts', 'QUESTIONS_ON') } };   // TRUST, Dec 24: the notice reads its two doors
const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (url) => (fs.existsSync(url) ? lf(fs.readFileSync(url, 'utf8')) : null);
const srcD = (rel) => rd(new URL(`../../src/${rel}`, import.meta.url));
const srcR = (rel) => rd(new URL(`../../../../${rel}`, import.meta.url));
let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 500)}]`}`); };
const done = () => { console.log(fails ? `\nNOTICE-LINE VERIFY: FAIL - ${fails}/${count} failed` : `\nNOTICE-LINE VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

const storeSrc = srcD('store/noticeLine.ts');
ok('N0 the code exists (store/noticeLine.ts)', !!storeSrc, 'no such file yet');
if (!storeSrc) done();
const kept = new Map();
let refuse = false;
globalThis.localStorage = {
  getItem: (k) => { if (refuse) throw new Error('refused'); return kept.has(k) ? kept.get(k) : null; },
  setItem: (k, v) => { if (refuse) throw new Error('refused'); kept.set(k, String(v)); },
};
const load = (src, mods = {}) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in mods) return mods[p]; throw new Error('unexpected import ' + p); }, m, m.exports);
  return m.exports;
};
const F = load(srcD('store/legalFacts.ts') || '');
const N = load(storeSrc, { './legalFacts': F, ...DOORS });

const legal = srcD('store/legalText.ts') || '';
// PARKED (Dec 16: the date is no longer a literal in legalText.ts), the old line verbatim:
//   const said = /const PRIVACY_UPDATED = 'Last changed: ([A-Z][a-z]+) (\d+), (\d{4})';/.exec(legal);
// SUCCESSOR, read from the notice as she is shown it:
const T = load(legal, { './legalFacts': F, ...DOORS });
const said = /^Last changed: ([A-Z][a-z]+) (\d+), (\d{4})$/.exec(T.PRIVACY.updated);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const iso = said ? `${said[3]}-${String(MONTHS.indexOf(said[1]) + 1).padStart(2, '0')}-${said[2].padStart(2, '0')}` : null;
ok('N1 the day the line speaks of is the Privacy notice\'s own date', !!iso && N.NOTICE_CHANGED_ON === iso && N.noticeDay() === `${said[1]} ${said[2]}`, { iso, on: N.NOTICE_CHANGED_ON, day: N.noticeDay?.() });

const day = /['"`]\d{4}-\d{2}-\d{2}['"`]/;
const once = { facts: F.LEGAL_FACTS.privacyChangedOn, notInLine: !day.test(storeSrc), notInText: !/PRIVACY_UPDATED = 'Last changed/.test(legal) };
kept.set('wrizo-notice-told:w15', '2026-12-15');
const again = N.owesNoticeLine({ id: 'w15', joined: '2026-11-01' });
N.noticeTold('w15');
const then = N.owesNoticeLine({ id: 'w15', joined: '2026-11-01' });
  // SUPERSEDED (TRUST, Dec 23: the Continuity Check turns on; the notice is dated December 24). The original, verbatim:
  //>ok('N7 the date is written once, in legalFacts.ts; closed for December 15, the line is owed once more for December 16 and then not again', once.facts === '2026-12-16' && N.NOTICE_CHANGED_ON === once.facts && once.notInLine && once.notInText && again && !then, { ...once, on: N.NOTICE_CHANGED_ON, again, then });
// PARKED (Dec 30: her profile page is on the notice, and its day moved; the day is asked of legalFacts.ts from now on), the old line verbatim:
//   ok('N7 the date is written once, in legalFacts.ts; closed for December 15, the line is owed once more for December 24 and then not again', once.facts === '2026-12-24' && N.NOTICE_CHANGED_ON === once.facts && once.notInLine && once.notInText && again && !then, { ...once, on: N.NOTICE_CHANGED_ON, again, then });
ok('N7 the date is written once, in legalFacts.ts; closed for December 15, the line is owed once more for the day written there and then not again', once.facts >= '2026-12-24' && N.NOTICE_CHANGED_ON === once.facts && once.notInLine && once.notInText && again && !then, { ...once, on: N.NOTICE_CHANGED_ON, again, then });
kept.clear();

const on = N.NOTICE_CHANGED_ON;
const u = (joined, id = 'w1') => ({ id, email: '', joined });
ok('N2 owed by a writer as old as the change or older, until she puts it away for that change', N.owesNoticeLine(u('2026-11-01')) && N.owesNoticeLine(u(on)) && (kept.set('wrizo-notice-told:w1', '2026-12-04'), N.owesNoticeLine(u('2026-11-01'))) && (N.noticeTold('w1'), !N.owesNoticeLine(u('2026-11-01'))), [...kept]);
kept.clear();
ok('N3 not owed by one who joined after it, by one whose joining day is not known or is not a day, or by nobody', !N.owesNoticeLine(u('2999-01-01')) && !N.owesNoticeLine(u(undefined)) && !N.owesNoticeLine(u('soon')) && !N.owesNoticeLine(null));
N.noticeTold('w1');
const others = N.owesNoticeLine(u('2026-11-01', 'w2')) && !N.owesNoticeLine(u('2026-11-01', 'w1'));
refuse = true;
let threw = false;
try { N.noticeTold('w3'); N.owesNoticeLine(u('2026-11-01', 'w3')); } catch { threw = true; }
refuse = false;
ok('N4 put away for one writer it is still owed by another, and a device that stores nothing does not throw', others && !threw, { others, threw });

const auth = srcR('apps/server/src/auth.ts') || '';
const me = auth.slice(auth.indexOf("authRouter.get('/me'"));
const meBody = me.slice(0, me.indexOf('\n}));'));
ok('N5 /auth/me says the day she joined, as a day and no finer, for the session\'s own account only', meBody.includes("to_char(created_at at time zone 'UTC', 'YYYY-MM-DD') as joined") && meBody.includes('where id = $1 and account_deleted_at is null') && meBody.includes('[req.session.userId]') && /res\.json\(\{[^}]*joined/.test(meBody) && !/insert|update /i.test(meBody));

const ui = srcD('components/NoticeLine.tsx') || '';
const app = srcD('App.tsx') || '';
const declared = rd(new URL('../../../../docs/cleanup/c13-10c-new.txt', import.meta.url)) || '';
const words = ['noticeChangedLine=We changed our Privacy notice on {day}.', 'noticeChangedRead=Read it', 'noticeChangedClose=Close'];
const parts = {
  mounted: app.indexOf('<NoticeLine />') > 0 && app.indexOf('<NoticeLine />') < app.indexOf('<AppMain>'),
  quiet: ui.includes('useWriteQuiet()'),
  alphaFirst: ui.includes('showAlphaCard('),
  noFocus: ui.includes('onMouseDown={(e) => e.preventDefault()}') && !/autoFocus|\.focus\(/.test(ui),
  link: ui.includes('href="#/privacy"') && ui.includes('target="_blank"'),
  declared: words.every((w) => declared.split('\n').includes(w)),
};
ok('N6 mounted beside the routes; it waits for free writing and for the Alpha card, takes no focus, links the notice, and its words are declared', Object.values(parts).every(Boolean), parts);
done();
