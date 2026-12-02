// TRUST T1 - "SAVED", OPTION B (Fable, Dec 1, 3:40 pm): "Saving…" shows while a save is out; "Saved" shows quietly for about 2 seconds after each save lands, then fades; the existing warnings (offline, too large, rejected,
// storage full) stay as they are; it sits in the corner cluster and never moves the page. BROWSERLESS: the real store/saveWord.ts is transpiled and run on fake timers; the component is read as text.
//   W1  a save out, then landed: saving -> saved -> (2000 ms) fading -> (400 ms more) gone, in that order, nothing earlier
//   W2  a pull with nothing to save (pending, nothing dirty) never shows a word, and neither does the landing after it
//   W3  offline silences it at once and no "saved" arrives later from that save; a fresh save after the network returns shows saving -> saved again
//   W4  signed out: nothing, whatever the sync says
//   W5  a new save during "saved" takes over (saving at once; the old fade never fires; the next "saved" gets its full 2000 ms)
//   W6  the warnings win: the component shows the word only when syncNoticeText has nothing to say, and says it from the lexicon with a live region
//   W7  the word's module is imported by ChromeControls ONLY (never a page, an editor or a board), so it cannot move the page
//   W8  reduced motion: the fade has no transition when she asks for less motion
// Mutants (each asserted to have LANDED and to turn its own check red): MW1 the "saved" lasts 0 ms; MW2 a new save leaves the old fade running; MW3 "saving" shows with nothing to save.
// Run: node scripts/harness/saved-word-unit.mjs   (from apps/desktop)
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
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

// fake timers: time moves only when the test says so
function clock() {
  let now = 0; let id = 0; const q = new Map();
  return {
    set(fn, ms) { id += 1; q.set(id, { at: now + ms, fn }); return id; },
    clear(h) { q.delete(h); },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const next = [...q.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        now = next[1].at; q.delete(next[0]); next[1].fn();
      }
      now = end;
    },
    pending: () => q.size,
  };
}

const NAMES = {
  W1: 'W1 a save out then landed: saving, saved, fading after 2000 ms, gone 400 ms later',
  W2: 'W2 a pull with nothing to save shows no word, nor does its landing',
  W3: 'W3 offline silences it at once; no "saved" later from that save; a fresh save shows again',
  W4: 'W4 signed out shows nothing',
  W5: 'W5 a new save during "saved" takes over and the old fade never fires',
};

function suite(text) {
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const make = () => {
    const M = load(text); const c = clock(); const seen = [];
    const sw = M.createSaveWord((w) => seen.push(w), { set: c.set, clear: c.clear });
    return { M, c, seen, sw };
  };
  const IN = (over) => ({ signedIn: true, status: 'synced', dirty: false, ...over });
  run('W1', () => {
    const { c, seen, sw } = make();
    sw.update(IN({ status: 'pending', dirty: true }));
    const a = sw.word();
    sw.update(IN({ status: 'synced', dirty: false }));
    const b = sw.word(); c.advance(1999); const c1 = sw.word(); c.advance(1); const d = sw.word(); c.advance(399); const e = sw.word(); c.advance(1); const f = sw.word();
    return { pass: a === 'saving' && b === 'saved' && c1 === 'saved' && d === 'fading' && e === 'fading' && f === null && J(seen) === J(['saving', 'saved', 'fading', null]), detail: J({ a, b, c1, d, e, f, seen }) };
  });
  run('W2', () => {
    const { c, seen, sw } = make();
    sw.update(IN({ status: 'pending', dirty: false }));
    sw.update(IN({ status: 'synced', dirty: false })); c.advance(5000);
    return { pass: seen.length === 0 && sw.word() === null, detail: J(seen) };
  });
  run('W3', () => {
    const { c, seen, sw } = make();
    sw.update(IN({ status: 'pending', dirty: true }));
    sw.update(IN({ status: 'offline', dirty: true }));
    const off = sw.word();
    sw.update(IN({ status: 'synced', dirty: true })); c.advance(5000);
    const noLate = !seen.includes('saved');
    sw.update(IN({ status: 'pending', dirty: true })); const again = sw.word();
    sw.update(IN({ status: 'synced', dirty: false })); const saved = sw.word();
    return { pass: off === null && noLate && again === 'saving' && saved === 'saved', detail: J({ off, noLate, again, saved, seen }) };
  });
  run('W4', () => {
    const { c, seen, sw } = make();
    sw.update(IN({ signedIn: false, status: 'pending', dirty: true }));
    sw.update(IN({ signedIn: false, status: 'synced', dirty: false })); c.advance(5000);
    return { pass: seen.length === 0, detail: J(seen) };
  });
  run('W5', () => {
    const { c, seen, sw } = make();
    sw.update(IN({ status: 'pending', dirty: true }));
    sw.update(IN({ status: 'synced' })); c.advance(1000);
    sw.update(IN({ status: 'pending', dirty: true })); const takeover = sw.word();
    c.advance(1500);   // the old fade (at 2000 ms from the first landing) must not have fired
    const stillSaving = sw.word();
    sw.update(IN({ status: 'synced' })); c.advance(1999); const full = sw.word(); c.advance(1); const fade = sw.word();
    return { pass: takeover === 'saving' && stillSaving === 'saving' && full === 'saved' && fade === 'fading', detail: J({ takeover, stillSaving, full, fade, seen }) };
  });
  return R;
}

const real = readSrc('store/saveWord.ts');
if (!real) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'store/saveWord.ts missing');
  for (const n of ['W6 the warnings win; the word is said from the lexicon in a live region', 'W7 only ChromeControls imports the word module', 'W8 no fade transition under reduced motion', 'MW1 (mutant) "saved" lasting 0 ms is flagged (LANDED)', 'MW2 (mutant) a new save leaving the old fade running is flagged (LANDED)', 'MW3 (mutant) "saving" with nothing to save is flagged (LANDED)']) ok(n, false, 'store/saveWord.ts missing');
} else {
  const R = suite(real);
  for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);
  const cc = readSrc('components/ChromeControls.tsx') || '';
  const lexOk = /t\('syncSaving'\)/.test(cc) && /t\('syncSaved'\)/.test(cc) && /aria-live="polite"/.test(cc) && /data-save-word/.test(cc);
  const winsOk = /if \(text === null\)[\s\S]{0,600}data-save-word|text === null[\s\S]{0,200}saveWord/.test(cc) && /createSaveWord\(/.test(cc);
  ok('W6 the warnings win; the word is said from the lexicon in a live region', lexOk && winsOk, J({ lexOk, winsOk }));
  // W7 - who imports the module
  const dir = new URL('../../src/', import.meta.url);
  const importers = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = new URL(e.name + (e.isDirectory() ? '/' : ''), d); if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p); } else if (/\.(ts|tsx)$/.test(e.name) && e.name !== 'saveWord.ts' && /store\/saveWord'|\.\/saveWord'/.test(fs.readFileSync(p, 'utf8'))) importers.push(e.name); } };
  walk(dir);
  ok('W7 only ChromeControls imports the word module', J(importers) === J(['ChromeControls.tsx']), J(importers));
  ok('W8 no fade transition under reduced motion', /prefers-reduced-motion/.test(cc) && /transition/.test(cc), '');

  const mut = (name, from, to, key) => {
    if (!real.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
    const RM = suite(real.replace(from, to));
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  mut('MW1 (mutant) "saved" lasting 0 ms: W1 turns red (LANDED)', 'SAVED_SHOW_MS = 2000', 'SAVED_SHOW_MS = 0', 'W1');
  mut('MW2 (mutant) a new save leaves the old fade running: W5 turns red (LANDED)', "if (status === 'pending' && dirty) { clear();", "if (status === 'pending' && dirty) {", 'W5');
  mut('MW3 (mutant) "saving" with nothing to save: W2 turns red (LANDED)', "status === 'pending' && dirty", "status === 'pending'", 'W2');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nSAVED-WORD VERIFY: PASS (${checks.length} checks)` : `\nSAVED-WORD VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
