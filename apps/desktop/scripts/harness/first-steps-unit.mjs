// TRUST S5 FIRST STEPS, THE APP'S HALF (Fable, Dec 14, 5:40 am: "Count per page load, nothing stored on the device ... The route and the app's call stay OFF behind a constant until the turn-on ... nothing sent from a signed-in account"). BROWSERLESS: the real store/firstSteps.ts is transpiled and run; fetch is a stand-in.
//   U1  as shipped the call is OFF (FIRST_STEP_CALL_ON = false): nothing is ever sent
//   U2  on: one POST /api/first-step whose body is exactly {"step": <word>}, credentials omitted, nothing else on it (no cookie, no id)
//   U3  one send per step per page load (a second press of the same step sends nothing); a new load (a new store) sends again
//   U4  nothing is sent from a signed-in account
//   U5  only the three words go; any other word sends nothing
//   U6  nothing is kept on the device: no localStorage, sessionStorage, cookie or IndexedDB in the module
//   U7  a failed send, or a fetch that throws, never reaches her
//   U8  wired in the intake (pages/Intake.tsx): "started" on the first word taken, "reached" at the 100th, "theme" at the pick; and no other file calls it
// Mutants (each asserted to have LANDED and to turn its own check red): MU1 the signed-in guard removed; MU2 cookies sent along; MU3 the once-a-load guard removed; MU4 a flag kept in localStorage; MU5 the pick no longer noted; MU6 any word sent.
// Run: node scripts/harness/first-steps-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (url) => (fs.existsSync(url) ? lf(fs.readFileSync(url, 'utf8')) : null);
const src = (rel) => rd(new URL(`../../src/${rel}`, import.meta.url));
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

const TEXT = src('store/firstSteps.ts');
const INTAKE = src('pages/Intake.tsx') || '';
if (!TEXT) {
  ok('U0 the app half exists (apps/desktop/src/store/firstSteps.ts)', false, 'no such file yet');
} else {
  let user = null;
  const user0 = () => user;
  const mkLoad = (text) => load(text, { './currentUser': { getCurrentUser: () => user0() } });
  // a stand-in fetch that records what is sent
  const rig = () => { const sent = []; const g = globalThis; g.fetch = (url, init) => { sent.push({ url, init }); return Promise.resolve({ ok: true }); }; return sent; };
  const ON = (text) => text.replace('export const FIRST_STEP_CALL_ON = false', 'export const FIRST_STEP_CALL_ON = true');   // on since Dec 30: nothing left to replace, and the mutant is the shipped code

  // U1
  { const sent = rig(); user = null; const m = mkLoad(TEXT); m.noteFirstStep('started'); m.noteFirstStep('reached'); m.noteFirstStep('theme');
    // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
    //   ok('U1 as shipped the call is OFF: three steps pressed, nothing sent', /export const FIRST_STEP_CALL_ON = false\b/.test(TEXT) && sent.length === 0, { sent: sent.length }); }
    ok('U1 as shipped the call is ON: three steps pressed, three words sent and nothing else', /export const FIRST_STEP_CALL_ON = true\b/.test(TEXT) && J(sent.map((s) => s.init.body)) === J(['{"step":"started"}', '{"step":"reached"}', '{"step":"theme"}']), { sent: sent.length }); }

  const sample = (text, fn) => { const sent = rig(); user = null; const m = mkLoad(ON(text)); fn(m); return sent; };
  // U2
  { const sent = sample(TEXT, (m) => m.noteFirstStep('started'));
    const s = sent[0] || {}; const init = s.init || {};
    ok('U2 on: one POST /api/first-step, body exactly {"step":"started"}, credentials omitted, only a content type for a header',
      sent.length === 1 && s.url === '/api/first-step' && init.method === 'POST' && init.body === '{"step":"started"}' && init.credentials === 'omit' && J(Object.keys(init.headers || {})) === J(['Content-Type']), { sent: sent.length, url: s.url, init }); }
  // U3
  { const sent = sample(TEXT, (m) => { m.noteFirstStep('started'); m.noteFirstStep('started'); m.noteFirstStep('reached'); m.noteFirstStep('theme'); m.noteFirstStep('theme'); });
    const again = rig(); user = null; const m2 = mkLoad(ON(TEXT)); m2.noteFirstStep('started');
    ok('U3 one send per step per page load: started twice, reached, theme twice sends 3; a new load sends again', sent.length === 3 && again.length === 1, { first: sent.length, again: again.length }); }
  // U4
  { const sent = rig(); user = { id: 'someone' }; const m = mkLoad(ON(TEXT)); m.noteFirstStep('started'); m.noteFirstStep('theme'); user = null;
    ok('U4 signed in: nothing is sent', sent.length === 0, { sent: sent.length }); }
  // U5
  { const sent = sample(TEXT, (m) => { m.noteFirstStep('fourth'); m.noteFirstStep(''); m.noteFirstStep(7); m.noteFirstStep(undefined); });
    ok('U5 a word that is not one of the three sends nothing', sent.length === 0, { sent: sent.length }); }
  // U6
  { const bare = TEXT.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok('U6 nothing kept on the device: no localStorage, sessionStorage, cookie or IndexedDB in the module', !/localStorage|sessionStorage|document\.cookie|indexedDB|caches\b/.test(bare), bare.length); }
  // U7
  { let threw = null;
    try {
      rig(); globalThis.fetch = () => Promise.reject(new Error('offline')); user = null; const a = mkLoad(ON(TEXT)); a.noteFirstStep('started');
      globalThis.fetch = () => { throw new Error('no network'); }; const b = mkLoad(ON(TEXT)); b.noteFirstStep('reached');
    } catch (e) { threw = String(e && e.message); }
    ok('U7 a rejected or throwing fetch never reaches her', threw === null, threw); }
  // U8
  { const take = /take: \(before, data\) => \{[\s\S]*?\n    \},/.exec(INTAKE)?.[0] || '';
    const choose = /const choose = [^\n]*/.exec(INTAKE)?.[0] || '';
    const callers = ['pages', 'components', 'store', 'hooks'].flatMap((d) => { try { return fs.readdirSync(new URL(`../../src/${d}/`, import.meta.url), { recursive: true }).filter((f) => /\.tsx?$/.test(String(f))).map((f) => `${d}/${f}`); } catch { return []; } })
      .filter((f) => f !== 'store/firstSteps.ts' && /noteFirstStep/.test(src(f) || ''));
    ok('U8 wired in the intake: "started" when a word is taken, "reached" at the 100th, "theme" at the pick; no other file calls it',
      /import \{ noteFirstStep \} from '..\/store\/firstSteps'/.test(INTAKE) && /if \(r\.take\)[^\n]*noteFirstStep\('started'\)/.test(take) && /if \(r\.full\)[^\n]*noteFirstStep\('reached'\)/.test(take) && /noteFirstStep\('theme'\)/.test(choose) && J(callers) === J(['pages/Intake.tsx']), { take: take.length, choose: choose.length, callers }); }

  // ---- mutants ----
  const mut = (name, anchor, to, check) => {
    if (!TEXT.includes(anchor)) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 60)); return; }
    const t = TEXT.replace(anchor, to);
    let red = false;
    if (check === 'U4') { const sent = rig(); user = { id: 'someone' }; mkLoad(ON(t)).noteFirstStep('started'); user = null; red = sent.length !== 0; }
    if (check === 'U2') { const sent = rig(); user = null; mkLoad(ON(t)).noteFirstStep('started'); red = (sent[0]?.init?.credentials) !== 'omit'; }
    if (check === 'U3') { const sent = rig(); user = null; const m = mkLoad(ON(t)); m.noteFirstStep('started'); m.noteFirstStep('started'); red = sent.length !== 1; }
    if (check === 'U6') { const bare = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); red = /localStorage/.test(bare); }
    if (check === 'U5') { const sent = rig(); user = null; mkLoad(ON(t)).noteFirstStep('fourth'); red = sent.length !== 0; }
    ok(name, red, 'the mutant was not caught');
  };
  mut('MU1 (mutant) the signed-in guard removed: U4 turns red', 'if (deps.signedIn()) return;', '', 'U4');
  mut('MU2 (mutant) cookies sent along: U2 turns red', "credentials: 'omit'", "credentials: 'include'", 'U2');
  mut('MU3 (mutant) the once-a-load guard removed: U3 turns red', 'if (sent.has(step)) return;', '', 'U3');
  mut('MU4 (mutant) a flag kept in localStorage: U6 turns red', 'sent.add(step);', "sent.add(step); localStorage.setItem('fs-' + step, '1');", 'U6');
  { const t = INTAKE.replace("noteFirstStep('theme');", ''); ok('MU5 (mutant) the pick no longer noted: U8 turns red', INTAKE.length > 0 && t !== INTAKE && !/noteFirstStep\('theme'\)/.test(/const choose = [^\n]*/.exec(t)?.[0] || ''), 'the anchor was not found in Intake.tsx'); }
  mut('MU6 (mutant) any word sent: U5 turns red', '!STEPS.includes(step)', 'false', 'U5');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && !c.pass ? `  [${J(c.detail).slice(0, 320)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nFIRST-STEPS-UNIT VERIFY: PASS (${checks.length} checks)` : `\nFIRST-STEPS-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
