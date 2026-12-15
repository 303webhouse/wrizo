// TRUST, S7c, "WHAT STAFF DID ON MY ACCOUNT" (Q14), THE APP'S HALF (Fable, Dec 14, 3:39 pm: "build ... each OFF", and "send me a frame of each from the real build"; notice sentence 6 as mended). BROWSERLESS: the real store/staffActions.ts is transpiled and run; fetch is a stand-in server.
//   V1  the list is not there until the server says it is: no answer, a 404 (the shipped state: the route is off) or a refusal leaves it hidden, never "empty"
//   V2  with the route on, her list is read once and kept as exactly {day, what, why} text; anything else the server might add is dropped; at most 100; nothing is written to the device and nothing is sent but the one read
//   V3  signing out, or another account signing in, forgets it; a late answer for the one before is ignored
//   V5  a day is written the way the app writes days elsewhere ("Dec 9", with the year only when it is not this year), never as 2026-12-09; a day the app cannot read is shown as it came
//   V4  the Settings list shows only when it is available; "nothing yet" when it is empty; each word is a plain name from the lexicon, and a word the app does not know is shown as it came, never dropped; the words are in the lexicon
// Mutants (each asserted to have LANDED and to turn its own check red): MV1 a 404 shown as an empty list; MV2 extra fields kept; MV3 a late answer kept.
// Run: node scripts/harness/staff-actions-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (url) => (fs.existsSync(url) ? lf(fs.readFileSync(url, 'utf8')) : null);
const srcD = (rel) => rd(new URL(`../../src/${rel}`, import.meta.url));
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const tick = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

const storeSrc = srcD('store/staffActions.ts');
const react = { useSyncExternalStore: () => null };
const ITEMS = [{ day: '2026-12-09', what: 'account_restored', why: 'restored at your request' }, { day: '2026-12-01', what: 'password_set', why: 'password set at your request' }];

function rig({ routesOn = true, hold = false, answers = [], items = ITEMS } = {}) {
  const sent = []; const waiting = [];
  const reply = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  const deps = {
    fetch: async (url, init = {}) => {
      sent.push({ url, method: init.method ?? 'GET', body: init.body ?? null });
      if (!routesOn || url !== '/api/staff-actions') return reply({}, 404);
      const mine = answers.length ? answers.shift() : { items };
      if (hold) await new Promise((r) => { waiting.push(r); });
      return reply(mine);
    },
  };
  return { deps, sent, release: () => waiting.splice(0).reverse().forEach((r) => r()) };
}
const start = (src, opts) => { const M = load(src, { react }); const r = rig(opts); const s = M.createStaffStore(r.deps); return { s, r, M }; };

async function run(src) {
  const out = [];
  const T = (name, fn) => out.push(Promise.resolve().then(fn).then((x) => ({ name, ...x }), (e) => ({ name, pass: false, detail: 'THREW ' + String(e && e.message).slice(0, 200) })));

  T('V1 hidden until the server says it is there: a 404 (route off, the shipped state), a refusal and no answer all leave it hidden, never an empty list', async () => {
    const a = start(src, { routesOn: false }); a.s.signIn('u1'); await tick();
    const b = start(src, {}); b.r.deps.fetch = async () => { throw new Error('offline'); }; b.s.signIn('u1'); await tick();
    return { pass: !a.s.get().available && !b.s.get().available && J(a.s.get().items) === '[]', detail: J({ a: a.s.get(), b: b.s.get() }) };
  });
  T('V2 route on: one read, kept as exactly {day, what, why}; extra fields dropped; at most 100; nothing stored and nothing else sent', async () => {
    const many = Array.from({ length: 150 }, (_, i) => ({ day: '2026-12-01', what: 'password_set', why: 'n' + i, user_id: 'secret', id: i }));
    const a = start(src, { items: many }); a.s.signIn('u1'); await tick();
    const b = start(src, {}); b.s.signIn('u1'); await tick();
    const st = a.s.get();
    return { pass: st.available && st.items.length === 100 && J(Object.keys(st.items[0])) === J(['day', 'what', 'why']) && J(b.s.get().items) === J(ITEMS) && a.r.sent.length === 1 && a.r.sent[0].method === 'GET' && !/localStorage|sessionStorage|indexedDB/.test(src), detail: J({ n: st.items.length, keys: st.items[0] && Object.keys(st.items[0]), sent: a.r.sent.length }) };
  });
  T('V3 signing out forgets it; another account is read afresh; a late answer for the one before is ignored', async () => {
    const A = [{ items: [{ day: '2026-12-01', what: 'password_set', why: 'for u1' }] }, { items: [{ day: '2026-12-02', what: 'alpha_invited', why: 'for u2' }] }];
    const a = start(src, { hold: true, answers: A }); a.s.signIn('u1'); a.s.signIn('u2'); await tick(); a.r.release(); await tick(); await tick();
    const b = start(src, {}); b.s.signIn('u1'); await tick(); b.s.signIn(null);
    return { pass: b.s.get().available === false && b.s.get().items.length === 0 && a.s.get().available && a.s.get().items.length === 1 && a.s.get().items[0].why === 'for u2', detail: J({ a: a.s.get(), b: b.s.get() }) };
  });
  T('V5 a day reads "Dec 9" (the house way), with the year only when it is not this year; one that cannot be read is shown as it came', async () => {
    const M = load(src, { react });
    const now = new Date('2026-12-14T12:00:00Z');
    const got = typeof M.staffDay === 'function' ? [M.staffDay('2026-12-09', now), M.staffDay('2025-01-03', now), M.staffDay('2026-01-01', now), M.staffDay('soon', now)] : null;
    return { pass: !!got && J(got) === J(['Dec 9', 'Jan 3, 2025', 'Jan 1', 'soon']), detail: J(got) };
  });
  return Promise.all(out);
}

if (!storeSrc) { ok('V0 the store exists (apps/desktop/src/store/staffActions.ts)', false, 'no such file yet'); }
else {
  for (const r of await run(storeSrc)) ok(r.name, r.pass, r.detail);

  const panel = srcD('components/cascade/SettingsPanel.tsx') || '';
  const terms = srcD('store/lexicon/terms.ts') || '';
  const chrome = srcD('store/lexicon/canonical/chrome.ts') || '';
  const card = srcD('components/AlphaCard.tsx') || '';
  const KEYS = ['settingsStaffList', 'settingsStaffNone', 'staffWhatAccountRestored', 'staffWhatPasswordSet', 'staffWhatAlphaInvited'];
  const inLex = KEYS.every((k) => terms.includes(`'${k}'`) && new RegExp(`\\b${k}:`).test(chrome));
  ok('V4 the Settings list shows only when available, says "nothing yet" when empty, names each word from the lexicon (an unknown word shown as it came), and its words are in the lexicon',
    /staffList\.available\s*&&/.test(panel) && /data-staff-actions/.test(panel) && panel.includes("t('settingsStaffNone')") && panel.includes("t('settingsStaffList')") && /staffWhatWord\(/.test(panel) && /staffDay\(x\.day\)/.test(panel) && !/\{x\.day\}/.test(panel) && inLex && /staffActionsStore\.signIn/.test(card),
    { panel: /staffList\.available/.test(panel), lex: inLex, card: /staffActionsStore\.signIn/.test(card) });

  const mutate = async (name, anchor, to, pick) => {
    if (!storeSrc.includes(anchor)) { ok(name + ' (LANDED)', false, 'mutation point not found: ' + anchor.slice(0, 70)); return; }
    const res = await run(storeSrc.replace(anchor, to));
    ok(name + ' (LANDED)', res.some((r) => !r.pass && pick.test(r.name)), res.filter((r) => !r.pass).map((r) => r.name.slice(0, 3)));
  };
  await mutate('MV1 (mutant) a 404 shown as an empty list: V1 turns red', 'if (!res.ok) return;', 'if (false) return;', /^V1/);
  await mutate('MV2 (mutant) extra fields kept: V2 turns red', '.map((x) => ({ day: String(x.day), what: String(x.what), why: String(x.why) }))', '.map((x) => x)', /^V2/);
  await mutate('MV3 (mutant) a late answer kept: V3 turns red', 'if (mine === turn) set(', 'if (true) set(', /^V3/);
}

const bad = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + c.detail}`);
console.log(`\nSTAFF-ACTIONS-UNIT VERIFY: ${bad.length ? `FAIL - ${bad.length}/${checks.length}` : `PASS (${checks.length} checks)`}`);
process.exit(bad.length ? 1 : 0);
