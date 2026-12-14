// TRUST, S7a, "LEAVE ME OUT OF THE TOTALS" (Q12), THE APP'S HALF (Fable, Dec 14, 3:39 pm: "build S7a ... each OFF", and "send me a frame of each from the real build"; notice sentence 4 as mended). BROWSERLESS: the real store/totalsOut.ts is transpiled and run; fetch is a stand-in server.
//   U1  the switch is not there until the server says it is: no answer, a 404 (the shipped state: the routes are off) or a refusal leaves it hidden, never "off"
//   U2  with the routes on, a signed-in writer's state is read once from GET /api/totals-out and kept; nothing is written to the device
//   U3  her yes or no is posted as exactly {out}; what she sees is what the server answers; a failure says so and changes nothing
//   U4  signing out, or another account signing in, forgets it; a late answer for the one before is ignored
//   U5  the Settings row shows only when the switch is available; it is a switch with the accepted words; the words exist for every theme; nothing else of the app reads the store
// Mutants (each asserted to have LANDED and to turn its own check red): MU1 a 404 shown as available; MU2 the post carries another body; MU3 a late answer kept; MU4 a failed answer kept.
// Run: node scripts/harness/totals-out-unit.mjs   (from apps/desktop)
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

const storeSrc = srcD('store/totalsOut.ts');
const react = { useSyncExternalStore: () => null };

function rig({ routesOn = true, out = false, failPost = false, hold = false, answers = [] } = {}) {
  const sent = []; let server = { out }; const waiting = [];
  const reply = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  const deps = {
    fetch: async (url, init = {}) => {
      sent.push({ url, method: init.method ?? 'GET', body: init.body ? JSON.parse(init.body) : null });
      if (!routesOn) return reply({}, 404);
      if (url === '/api/totals-out' && (init.method ?? 'GET') === 'GET') { const mine = answers.length ? answers.shift() : { ...server }; if (hold) await new Promise((r) => { waiting.push(r); }); return reply(mine); }
      if (url === '/api/totals-out' && init.method === 'POST') { if (failPost) return reply({}, 500); server = { out: JSON.parse(init.body).out }; return reply({ ...server }); }
      return reply({}, 404);
    },
  };
  return { deps, sent, release: () => waiting.splice(0).reverse().forEach((r) => r()) };
}
const start = (src, opts) => { const M = load(src, { react }); const r = rig(opts); const s = M.createTotalsOutStore(r.deps); return { s, r, M }; };

async function run(src) {
  const out = [];
  const T = (name, fn) => out.push(Promise.resolve().then(fn).then((x) => ({ name, ...x }), (e) => ({ name, pass: false, detail: 'THREW ' + String(e && e.message).slice(0, 200) })));

  T('U1 hidden until the server says it is there: a 404 (routes off, the shipped state), a refusal and no answer all leave it hidden, never "off"', async () => {
    const a = start(src, { routesOn: false }); a.s.signIn('u1'); await tick();
    const b = start(src, {}); b.r.deps.fetch = async () => { throw new Error('offline'); }; b.s.signIn('u1'); await tick();
    const c = start(src, {}); const before = c.s.get();
    return { pass: !a.s.get().available && !b.s.get().available && !before.available && a.s.get().out === false, detail: J({ a: a.s.get(), b: b.s.get(), before }) };
  });
  T('U2 routes on: one read, and it is kept; nothing of it is stored on the device', async () => {
    const a = start(src, { out: true }); a.s.signIn('u1'); await tick();
    const gets = a.r.sent.filter((x) => x.method === 'GET');
    return { pass: a.s.get().available && a.s.get().out === true && gets.length === 1 && gets[0].url === '/api/totals-out' && !/localStorage|sessionStorage|indexedDB/.test(src), detail: J({ st: a.s.get(), gets: gets.length }) };
  });
  T('U3 her answer is posted as exactly {out}; what she sees is what the server says; a failure says so and changes nothing', async () => {
    const a = start(src, { out: false }); a.s.signIn('u1'); await tick();
    const y = await a.s.answer(true);
    const post = a.r.sent.find((x) => x.method === 'POST');
    const on = a.s.get().out;
    const f = start(src, { out: false, failPost: true }); f.s.signIn('u1'); await tick(); const bad = await f.s.answer(true);
    return { pass: y === 'ok' && J(post.body) === J({ out: true }) && on === true && bad === 'failed' && f.s.get().out === false && f.s.get().available, detail: J({ y, post: post && post.body, on, bad, kept: f.s.get() }) };
  });
  T('U4 signing out forgets it; another account is read afresh; a late answer for the one before is ignored', async () => {
    const a = start(src, { hold: true, answers: [{ out: true }, { out: false }] }); a.s.signIn('u1'); a.s.signIn('u2'); await tick(); a.r.release(); await tick(); await tick();
    const b = start(src, { out: true }); b.s.signIn('u1'); await tick(); b.s.signIn(null);
    return { pass: b.s.get().available === false && b.s.get().out === false && a.s.get().available === true && a.s.get().out === false && a.r.sent.filter((x) => x.method === 'GET').length === 2, detail: J({ a: a.s.get(), b: b.s.get() }) };
  });
  return Promise.all(out);
}

if (!storeSrc) { ok('U0 the store exists (apps/desktop/src/store/totalsOut.ts)', false, 'no such file yet'); }
else {
  for (const r of await run(storeSrc)) ok(r.name, r.pass, r.detail);

  const panel = srcD('components/cascade/SettingsPanel.tsx') || '';
  const terms = srcD('store/lexicon/terms.ts') || '';
  const chrome = srcD('store/lexicon/canonical/chrome.ts') || '';
  const alphaCard = srcD('components/AlphaCard.tsx') || '';
  const KEYS = ['settingsTotalsOut', 'settingsTotalsOutNote'];
  ok('U5 the Settings row shows only when the switch is available, is a switch with the accepted words, and the words are in the lexicon', /totalsOut\.available\s*&&/.test(panel) && /role="switch"[^>]*data-totals-out|data-totals-out[^>]*role="switch"/.test(panel) && KEYS.every((k) => panel.includes(`t('${k}')`) && terms.includes(`'${k}'`) && new RegExp(`\\b${k}:`).test(chrome)) && /totalsOutStore\.signIn/.test(alphaCard), { panel: /totalsOut\.available/.test(panel), terms: KEYS.map((k) => terms.includes(`'${k}'`)), chrome: KEYS.map((k) => chrome.includes(`${k}:`)), card: /totalsOutStore\.signIn/.test(alphaCard) });

  // ---- mutants ----
  const mutate = async (name, anchor, to, pick) => {
    if (!storeSrc.includes(anchor)) { ok(name + ' (LANDED)', false, 'mutation point not found: ' + anchor.slice(0, 70)); return; }
    const res = await run(storeSrc.replace(anchor, to));
    ok(name + ' (LANDED)', res.some((r) => !r.pass && pick.test(r.name)), res.filter((r) => !r.pass).map((r) => r.name.slice(0, 3)));
  };
  await mutate('MU1 (mutant) a 404 shown as available: U1 turns red', 'if (!res.ok) return;', 'if (false) return;', /^U1/);
  await mutate('MU2 (mutant) the post carries another body: U3 turns red', 'JSON.stringify({ out })', 'JSON.stringify({ yes: out })', /^U3/);
  await mutate('MU3 (mutant) a late answer kept: U4 turns red', 'if (mine === turn) set(', 'if (true) set(', /^U4/);
  await mutate('MU4 (mutant) a failed answer kept: U3 turns red', 'if (mine === turn) set(before);', 'if (mine === turn) set({ ...before, out });', /^U3/);
}

const bad = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + c.detail}`);
console.log(`\nTOTALS-OUT-UNIT VERIFY: ${bad.length ? `FAIL - ${bad.length}/${checks.length}` : `PASS (${checks.length} checks)`}`);
process.exit(bad.length ? 1 : 0);
