// FROM MY NOTES, SIGNED OUT HAS ITS OWN WORD (TRUST; Fable, Dec 24, 8:09 and 8:32 am): the road says she is signed out, and the window says so in words, not "The AI could not answer". The real road with a
// stand-in network. No browser. Run (from apps/desktop): node scripts/harness/notes-road-signedout-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 4;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 400))); };
const load = () => {
  const out = ts.transpileModule(fs.readFileSync(path.join(SRC, 'store', 'notesRoad.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
// SUPERSEDED (TRUST, Dec 24: From My Notes asks by the new number). The old, verbatim:
//   new Function('require', 'module', 'exports', out)((p) => ({ './noAi': { noAiOn: () => false }, './tutorDisclosure': { getTutorDisclosureSeen: () => true } })[p], m, m.exports);
  new Function('require', 'module', 'exports', out)((p) => ({ './noAi': { noAiOn: () => false }, './tutorDisclosure': { getNewDoorsAgreed: () => true } })[p], m, m.exports);
  return m.exports;
};
try {
  const R = load();
  const answer = async (status, body) => { globalThis.fetch = async () => ({ status, ok: status >= 200 && status < 300, json: async () => body }); return R.presetFromNotes('Her notes.'); };
  const out = await answer(401, { error: 'Sign in' });
  ok('S1 signed out is its own reason, not an AI that could not answer', out.ok === false && out.why === 'signedout', out);
  const others = [await answer(429, {}), await answer(502, {}), await answer(200, { configured: false })];
  ok('S2 the other reasons stand', J(others.map((a) => a.why)) === J(['limit', 'error', 'off']), others);
  const window = fs.readFileSync(path.join(SRC, 'reorg', 'backMenu', 'NotesPresetWindow.tsx'), 'utf8');
  ok('S3 the window has a line for it', /signedout: 'notesSignedOut'/.test(window));
  const words = fs.readFileSync(path.join(SRC, 'store', 'lexicon', 'canonical', 'chrome.ts'), 'utf8');
  ok('S4 and the line says what to do', /notesSignedOut: ['"]Sign in to use From My Notes\.['"]/.test(words));
} catch (e) { ok('S0 the road loads', false, String(e.stack || e.message).slice(0, 400)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `NOTES-ROAD-SIGNEDOUT VERIFY: PASS - ${n}/${EXPECTED}` : `NOTES-ROAD-SIGNEDOUT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
