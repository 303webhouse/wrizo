// WHOSE ARE THE WORDS ON THIS DEVICE, BROWSERLESS (TRUST, piece D; Fable, Dec 5, 6:36 pm; Nick's yes, Dec 5, 5:56 pm). The real src/store/deviceClaim.ts is transpiled and run alone: it holds the decisions only, no storage.
//   U1  the device is hers already: nothing moves
//   U2  the device is another account's: what is on it is set aside for THAT account, never sent under hers
//   U3  a start with a live session and no note (a device from before this mend): the account in use is the owner, nothing moves
//   U4  no owner, signed-out writing, Sign in: it is set aside for the one question
//   U5  no owner, Create Account on the page that wrote it all: it goes into the new account, no question (rule 3's one exception)
//   U6  no owner, Create Account after a reload: set aside for the question
//   U7  no owner, nothing written, never synced: nothing moves
//   U8  no owner but this device has synced (an account's copies, whose is not known): everything moves aside, on every road
//   U9  the intake's kept words go straight in only on the intake's own account step, on the page that took her first word
//   U10 what counts as her writing: a page with words, ink or Cards, a draft, a named Project; not a deleted, blank or built-in page
// Mutants (each asserted to have LANDED and to turn its own check red): MC1 Create Account ignores the reload; MC2 another account's device is kept.
// Run: node scripts/harness/device-claim-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
const readSrc = (rel) => (fs.existsSync(new URL(`../../src/${rel}`, import.meta.url)) ? lf(fs.readFileSync(new URL(`../../src/${rel}`, import.meta.url), 'utf8')) : null);
function load(text) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const J = (v) => JSON.stringify(v);

const NAMES = {
  U1: 'U1 a device that is hers already: nothing moves',
  U2: 'U2 another account\'s device: its words are set aside for that account',
  U3: 'U3 a signed-in start with no note adopts the account in use',
  U4: 'U4 signed-out writing and Sign in: set aside for the question',
  U5: 'U5 Create Account on the page that wrote it: no question',
  U6: 'U6 Create Account after a reload: set aside for the question',
  U7: 'U7 nothing written and never synced: nothing moves',
  U8: 'U8 synced before and owner unknown: set aside on every road',
  U9: 'U9 the intake words go straight in only on the intake\'s own step, same page',
  U10: 'U10 what counts as her writing',
};

function suite(text) {
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const M = () => load(text);
  const base = { owner: null, user: 'b', road: 'signin', syncedBefore: false, writing: true, writingAllFromThisPage: false };
  const claim = (over) => M().decideClaim({ ...base, ...over });
  const is = (got, want) => ({ pass: J(got) === J(want), detail: J(got) });
  const KEEP = { move: false };

  run('U1', () => is(claim({ owner: 'b' }), KEEP));
  run('U2', () => {
    const got = ['signin', 'register', 'intake', 'boot'].map((road) => claim({ owner: 'a', road, writingAllFromThisPage: true }));
    return { pass: got.every((g) => J(g) === J({ move: true, owner: 'a' })), detail: J(got) };
  });
  run('U3', () => is(claim({ road: 'boot', syncedBefore: true }), KEEP));
  run('U4', () => is(claim({ road: 'signin', writingAllFromThisPage: true }), { move: true, owner: null }));
  run('U5', () => is(claim({ road: 'register', writingAllFromThisPage: true }), KEEP));
  run('U6', () => is(claim({ road: 'register' }), { move: true, owner: null }));
  run('U7', () => {
    const got = ['signin', 'register', 'intake'].map((road) => claim({ road, writing: false }));
    return { pass: got.every((g) => J(g) === J(KEEP)), detail: J(got) };
  });
  run('U8', () => {
    const got = ['signin', 'register', 'intake'].map((road) => claim({ road, syncedBefore: true, writing: false, writingAllFromThisPage: true }));
    return { pass: got.every((g) => J(g) === J({ move: true, owner: null })), detail: J(got) };
  });
  run('U9', () => {
    const f = M().intakeGoesStraightIn;
    const got = [f('intake', true), f('intake', false), f('signin', true), f('register', true), f('boot', true)];
    return { pass: J(got) === J([true, false, false, false, false]), detail: J(got) };
  });
  run('U10', () => {
    const w = M().isWriting;
    const yes = [
      ['journalEntries', { text: 'a line' }], ['journalEntries', { text: '', strokes: [{}] }], ['journalEntries', { text: '', boxes: [{ id: 'c' }] }],
      ['drafts', { text: 'half a line' }], ['projects', { title: 'My book' }], ['drawers', { name: 'Poems' }],
    ].map(([c, r]) => w(c, r));
    const no = [
      ['journalEntries', { text: '   ' }], ['journalEntries', { text: 'gone', deletedAt: 'x' }], ['journalEntries', { text: 'gone', purgedAt: 'x' }],
      ['journalEntries', { text: '', systemKind: 'journal' }], ['journalEntries', { text: '', boxes: [] }], ['journalEntries', { text: '', boxes: [{ id: 'c', deletedAt: 'x' }, { id: 'd', purgedAt: 'x' }, { id: 'k', kind: 'connection' }] }], ['drafts', { text: '' }], ['sessions', { wordCount: 5 }],
    ].map(([c, r]) => w(c, r));
    return { pass: yes.every((x) => x === true) && no.every((x) => x === false), detail: J({ yes, no }) };
  });
  return R;
}

const src = readSrc('store/deviceClaim.ts');
const results = src === null ? Object.fromEntries(Object.keys(NAMES).map((k) => [k, { pass: false, detail: 'src/store/deviceClaim.ts is not there' }])) : suite(src);
const checks = Object.keys(NAMES).map((k) => ({ name: NAMES[k], pass: !!results[k]?.pass, detail: results[k]?.detail || '' }));

if (src !== null) {
  const mutants = [
    ['MC1 Create Account ignores the reload (reds U6)', "road === 'register' && writingAllFromThisPage", "road === 'register'", 'U6'],
    ['MC2 another account\'s device is kept (reds U2)', 'return { move: true, owner };', 'return { move: false };', 'U2'],
  ];
  for (const [name, from, to, red] of mutants) {
    const landed = src.split(from).length === 2;
    const r = landed ? suite(src.replace(from, to)) : null;
    checks.push({ name, pass: landed && r[red] && r[red].pass === false, detail: landed ? '' : 'the mutant did not land' });
  }
}

// U11 an ended session that answers again is hers again: the lock lifts for '2' (the session ended on its own) and never for '1' (she signed out)
{
  const text = readSrc('store/signedOutHere.ts');
  let pass = false, detail = 'src/store/signedOutHere.ts is not there';
  if (text !== null) {
    const mem = new Map();
    globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
    try {
      const m = load(text);
      const lifts = typeof m.liftSessionEndedLock === 'function';
      let r = { lifts };
      if (lifts) {
        m.markSessionEnded(); r.endedLocked = m.isSignedOutHere(); m.liftSessionEndedLock(); r.endedLifted = !m.isSignedOutHere();
        m.markSignedOutHere(); m.liftSessionEndedLock(); r.signedOutKept = m.isSignedOutHere();
      }
      pass = lifts && r.endedLocked === true && r.endedLifted === true && r.signedOutKept === true; detail = J(r);
    } finally { delete globalThis.localStorage; }
  }
  checks.push({ name: 'U11 an ended session that answers again lifts its own lock, never a sign-out', pass, detail });
}

// U12 the test seam window.wrizoIntake is open only where the app's other test seams open (dev, or this machine), never on the live site (Fable, Dec 5, 10:19 pm, ask b)
{
  let pass = false, detail = 'src/store/deviceClaim.ts is not there';
  if (src !== null) {
    const m = load(src);
    const f = m.seamOpenFor;
    const words = readSrc('store/deviceWords.ts') || '';
    const live = typeof f === 'function' ? [f(false, 'www.example-live.test'), f(false, 'app.wrizo.example'), f(false, '')] : null;
    const local = typeof f === 'function' ? [f(false, '127.0.0.1'), f(false, 'localhost'), f(false, '::1'), f(true, 'anything')] : null;
    const gi = words.indexOf('seamOpenFor('), gj = words.indexOf(').wrizoIntake = ');
    const between = words.slice(gi, gj).replace('{ wrizoIntake?: unknown }', '');   // the assignment sits in the seamOpenFor block: no block closes between the test and the assignment
    const gated = gi > 0 && gj > gi && !words.slice(0, gi).includes('wrizoIntake = ') && between.includes('{') && !between.includes('}');
    pass = !!live && live.every((x) => x === false) && local.every((x) => x === true) && gated;
    detail = J({ live, local, gated });
  }
  checks.push({ name: 'U12 the intake test seam opens only where the other test seams open, never on a live host', pass, detail });
}

// U13 the account form's promise ends where the truth ends (Fable, Dec 5, 10:19 pm, ask c)
{
  const text = readSrc('store/lexicon/canonical/settings.ts') || '';
  const line = (text.match(/authCreateSub: (["'])(.*?)\1,/) || [])[2] || '';
  checks.push({ name: 'U13 authCreateSub ends at "follows you to any device." and promises nothing about what was written before', pass: /follows you to any device\.$/.test(line) && !/already written/.test(line), detail: line });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass || !c.detail ? '' : '  ' + String(c.detail).slice(0, 400)}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`\nDEVICE-CLAIM-UNIT VERIFY: ${failed ? 'FAIL' : 'PASS'} (${checks.length - failed}/${checks.length})`);
process.exit(failed ? 1 : 0);
