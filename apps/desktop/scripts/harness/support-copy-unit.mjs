// TRUST, S7d, "SEND THIS PAGE TO WRIZO" (Q15; notice sentence 7), THE APP'S HALF (Fable, Dec 14, 3:39 pm: "build ... each OFF", and "send me a frame of each from the real build"). BROWSERLESS: the real store/supportCopy.ts is transpiled and run; fetch is a stand-in server.
//   U1  the control is not there until the server says it is: no answer, a 404 (the shipped state: the route is off) or a refusal leaves it hidden, never "none left"
//   U2  with the route on, what she may still send today is read once, as a number and nothing else; nothing is stored on the device and nothing is sent but that one read
//   U3  sending posts exactly {kind, record}: the one Page or Board she chose, as it is, to the one route, once; the answer is 'sent' (and she has one fewer), 'limit' on a 429, 'too_big' on a 400, 'failed' otherwise, and a failure keeps nothing and changes nothing she sees
//   U4  it only ever sends a Page or a Board: any other kind, or a record that is not an object, is refused here and sends nothing
//   U5  signing out, or another account signing in, forgets it; a late answer for the one before is ignored
//   U6  the Settings row shows only when available, is a button (never a link away), takes the open Page or Board from the address, says what was sent and for how long, and its words are in the lexicon
// Mutants (each asserted to have LANDED and to turn its own check red): MU1 a 404 shown as "none left"; MU2 extra fields sent; MU3 a failure counted as sent.
// Run: node scripts/harness/support-copy-unit.mjs   (from apps/desktop)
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

const storeSrc = srcD('store/supportCopy.ts');
const react = { useSyncExternalStore: () => null };
const PAGE = { id: 'p1', text: 'The harbour was quiet.', pageType: 'page' };

function rig({ routeOn = true, left = 5, post = 204, hold = false, answers = [] } = {}) {
  const sent = []; const waiting = [];
  const reply = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  const deps = {
    fetch: async (url, init = {}) => {
      sent.push({ url, method: init.method ?? 'GET', body: init.body ?? null });
      if (!routeOn || url !== '/api/support-copy') return reply({}, 404);
      if ((init.method ?? 'GET') === 'POST') return reply(null, post);
      const mine = answers.length ? answers.shift() : { left };
      if (hold) await new Promise((r) => { waiting.push(r); });
      return reply(mine);
    },
  };
  return { deps, sent, release: () => waiting.splice(0).reverse().forEach((r) => r()) };
}
const start = (src, opts) => { const M = load(src, { react }); const r = rig(opts); const s = M.createSupportCopyStore(r.deps); return { s, r, M }; };

async function run(src) {
  const out = [];
  const T = (name, fn) => out.push(Promise.resolve().then(fn).then((x) => ({ name, ...x }), (e) => ({ name, pass: false, detail: 'THREW ' + String(e && e.message).slice(0, 200) })));

  T('U1 hidden until the server says it is there: a 404 (route off, the shipped state), a refusal and no answer all leave it hidden, never "none left"', async () => {
    const a = start(src, { routeOn: false }); a.s.signIn('u1'); await tick();
    const b = start(src, {}); b.r.deps.fetch = async () => { throw new Error('offline'); }; b.s.signIn('u1'); await tick();
    return { pass: !a.s.get().available && !b.s.get().available && a.s.get().left === 0, detail: J({ a: a.s.get(), b: b.s.get() }) };
  });
  T('U2 route on: what is left today is read once as a number and nothing else is sent; nothing stored on the device', async () => {
    const a = start(src, { left: 3 }); a.s.signIn('u1'); await tick();
    const bad = start(src, { answers: [{ left: 'many', secret: 1 }] }); bad.s.signIn('u1'); await tick();
    return { pass: a.s.get().available && a.s.get().left === 3 && a.r.sent.length === 1 && a.r.sent[0].method === 'GET' && bad.s.get().left === 0 && !/localStorage|sessionStorage|indexedDB/.test(src), detail: J({ a: a.s.get(), n: a.r.sent.length, bad: bad.s.get() }) };
  });
  T('U3 sending posts exactly {kind, record} once; sent takes one off; 429 is limit, 400 is too_big, anything else is failed, and a failure changes nothing she sees', async () => {
    const a = start(src, { left: 3 }); a.s.signIn('u1'); await tick();
    const r1 = await a.s.send('page', PAGE);
    const posted = a.r.sent.filter((x) => x.method === 'POST');
    const outs = [];
    for (const [code, want] of [[429, 'limit'], [400, 'too_big'], [500, 'failed']]) { const c = start(src, { left: 3, post: code }); c.s.signIn('u1'); await tick(); outs.push([await c.s.send('board', PAGE), c.s.get().left, want]); }
    return { pass: r1 === 'sent' && a.s.get().left === 2 && posted.length === 1 && posted[0].url === '/api/support-copy' && posted[0].body === J({ kind: 'page', record: PAGE }) && outs.every(([got, left, want]) => got === want && left === 3), detail: J({ r1, left: a.s.get().left, posted, outs }) };
  });
  T('U4 only a Page or a Board, and one record: anything else sends nothing', async () => {
    const a = start(src, { left: 3 }); a.s.signIn('u1'); await tick();
    const got = [await a.s.send('journal', PAGE), await a.s.send('page', null), await a.s.send('page', [1]), await a.s.send('page', 'text')];
    return { pass: got.every((x) => x === 'failed') && a.r.sent.filter((x) => x.method === 'POST').length === 0, detail: J({ got, sent: a.r.sent.length }) };
  });
  T('U5 signing out forgets it; another account is read afresh; a late answer for the one before is ignored', async () => {
    const a = start(src, { hold: true, answers: [{ left: 1 }, { left: 4 }] }); a.s.signIn('u1'); a.s.signIn('u2'); await tick(); a.r.release(); await tick(); await tick();
    const b = start(src, {}); b.s.signIn('u1'); await tick(); b.s.signIn(null);
    return { pass: !b.s.get().available && b.s.get().left === 0 && a.s.get().available && a.s.get().left === 4, detail: J({ a: a.s.get(), b: b.s.get() }) };
  });
  return Promise.all(out);
}

if (!storeSrc) { ok('U0 the store exists (apps/desktop/src/store/supportCopy.ts)', false, 'no such file yet'); }
else {
  for (const r of await run(storeSrc)) ok(r.name, r.pass, r.detail);

  const panel = srcD('components/cascade/SettingsPanel.tsx') || '';
  const terms = srcD('store/lexicon/terms.ts') || '';
  const chrome = srcD('store/lexicon/canonical/chrome.ts') || '';
  const card = srcD('components/AlphaCard.tsx') || '';
  const KEYS = ['settingsSendCopy', 'settingsSendCopyNote', 'supportCopySent', 'supportCopyLimit', 'supportCopyTooBig', 'supportCopyFailed'];
  const inLex = KEYS.every((k) => terms.includes(`'${k}'`) && new RegExp(`\\b${k}:`).test(chrome));
  const region = (panel.match(/data-support-copy[\s\S]{0,900}/) || [''])[0];
  ok('U6 the Settings row shows only when available, is a button (no link away), takes the open Page or Board from the address, says what was sent and for how long, and its words are in the lexicon',
    /supportCopy\.available\s*&&/.test(panel) && /<button[^>]*data-support-copy/.test(panel) && !/<a\s[^>]*data-support-copy/.test(panel) && /openEntryFromAddress\(/.test(panel) && /supportCopyStore\.send\(/.test(panel) && /30 days/.test(chrome) && inLex && /supportCopyStore\.signIn/.test(card) && region.length > 0,
    { panel: /supportCopy\.available/.test(panel), lex: inLex, card: /supportCopyStore\.signIn/.test(card) });

  // Fable, Dec 14, 8:44 pm, mend 3: the button breaks over four lines in a row beside its sentence, so it has its own row with the sentence under it; and the house writes Page and Board
  const at = panel.indexOf('data-support-copy');
  const before = at < 0 ? '' : panel.slice(Math.max(0, at - 260), at);
  const note = (chrome.split('\n').find((l) => l.startsWith('  settingsSendCopyNote:')) || '');
  ok('U7 "Send this to Wrizo" has its own row with the sentence under it (not beside it), and the sentence writes Page and Board as the house does',
    at > 0 && !/wz-cascade-download"/.test(before) && /data-support-copy[\s\S]*?<\/button>\s*<\/div>\s*<div className="wz-cascade-row"><span[^>]*role="status">/.test(panel) && /Page or Board/.test(note) && !/page or board/.test(note),
    { own: !/wz-cascade-download"/.test(before), note: note.slice(0, 120) });

  const mutate = async (name, anchor, to, pick) => {
    if (!storeSrc.includes(anchor)) { ok(name + ' (LANDED)', false, 'mutation point not found: ' + anchor.slice(0, 70)); return; }
    const res = await run(storeSrc.replace(anchor, to));
    ok(name + ' (LANDED)', res.some((r) => !r.pass && pick.test(r.name)), res.filter((r) => !r.pass).map((r) => r.name.slice(0, 3)));
  };
  await mutate('MU1 (mutant) a 404 shown as "none left": U1 turns red', 'if (!res.ok) return;', 'if (false) return;', /^U1/);
  await mutate('MU2 (mutant) extra fields sent: U3 turns red', 'JSON.stringify({ kind, record })', 'JSON.stringify({ kind, record, at: 1 })', /^U3/);
  await mutate('MU3 (mutant) a failure counted as sent: U3 turns red', "if (!res.ok) return res.status === 429 ? 'limit' : res.status === 400 ? 'too_big' : 'failed';", "if (!res.ok) { set({ ...state, left: state.left - 1 }); return 'sent'; }", /^U3/);
}

const bad = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + c.detail}`);
console.log(`\nSUPPORT-COPY-UNIT VERIFY: ${bad.length ? `FAIL - ${bad.length}/${checks.length}` : `PASS (${checks.length} checks)`}`);
process.exit(bad.length ? 1 : 0);
