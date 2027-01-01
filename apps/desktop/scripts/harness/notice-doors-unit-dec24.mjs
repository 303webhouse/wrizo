// THE NOTICE FOR TWO NEW DOORS (TRUST; Nick's "Yes to all", Dec 24, 1:54 pm; Fable, 1:59 pm): From My Notes has a paragraph of its own and File It takes the Studio paragraph's place, each shown only with
// its door; the notice's number moves once, and whoever agreed before is asked again before either button works (the older doors, whose words are as they were, do not ask again). The words are Nick's, word
// for word. The real modules. No browser. Run (from apps/desktop): node scripts/harness/notice-doors-unit-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const rd = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
// PARKED (TUTOR-B, Dec 24: N7, the askers' door), verbatim: const EXPECTED = 6;
const EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
function load(file, stubs = {}) {
  const out = ts.transpileModule(rd(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; if (!p.startsWith('.')) return require(p); throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const NOTES = 'From My Notes. When you press Ask, the notes in that window go to DeepSeek, a company in China, which reads them and answers with AI. Nothing else goes with them. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the preset you save.';
// SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
//> const FILE_IT = "Studio. When you press File It or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. File It picks out the places, people and dates your words name. What's Missing? sends the Cards on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Cards you add.";
const FILE_IT = "Studio. When you press File It or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. File It picks out the places, people and dates your words name. What's Missing? sends the Notes on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Notes you add.";
// SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
//> const STUDIO = "Studio. When you press Find Places or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. What's Missing? sends the Cards on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Cards you add.";
const STUDIO = "Studio. When you press Find Places or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. What's Missing? sends the Notes on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Notes you add.";
try {
  const F = load('store/legalFacts.ts');
  // the askers' door is shut in N1 to N6 (they are about the other two); N7 opens it
  const shutAsk = { './questionsDoor': { QUESTIONS_ON: false } }, openAsk = { './questionsDoor': { QUESTIONS_ON: true } };
  const notice = (notes, fileIt, askers = shutAsk) => load('store/legalText.ts', { './legalFacts': F, '../reorg/backMenu/notesDoor': { NOTES_DOOR_ON: notes }, './fileItDoor': { FILE_IT_ON: fileIt }, ...askers })
    .PRIVACY.sections.find((s) => s.heading === 'Who else gets to see it').body;
  const before = (body, line) => { const at = body.indexOf(line), none = body.findIndex((x) => x.includes('If you use none of these, nothing is sent to DeepSeek.')); return at >= 0 && none > at; };
  const shut = notice(false, false), open = notice(true, true);
  ok('N1 From My Notes\' paragraph is there with its door and only with it, his words, before "If you use none of these"', !shut.some((x) => x.startsWith('From My Notes.')) && before(open, NOTES) && before(notice(true, false), NOTES), open.filter((x) => x.startsWith('From My Notes')));
  ok('N2 File It\'s paragraph takes Studio\'s place with its door and only with it', before(shut, STUDIO) && !shut.includes(FILE_IT) && before(open, FILE_IT) && !open.includes(STUDIO), open.filter((x) => x.startsWith('Studio')));
  const store = new Map([['wrizo-tutor-disclosure-seen-version', '5']]);
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
  const D = load('store/tutorDisclosure.ts', { './fileItDoor': { FILE_IT_ON: false }, ...shutAsk });
  const was = [D.CURRENT_DISCLOSURE_VERSION, D.getTutorDisclosureSeen(), D.getNewDoorsAgreed?.()];
  const R = load('store/notesRoad.ts', { './noAi': { noAiOn: () => false }, './tutorDisclosure': D });
  let sent = 0;
  globalThis.fetch = async () => { sent += 1; return { status: 200, ok: true, json: async () => ({ configured: true, rows: [] }) }; };
  const early = await R.presetFromNotes('Her notes.');
  ok('N3 she agreed before: the older doors stay open to her, the new ones are not, and From My Notes sends nothing', J(was) === J([6, true, false]) && early.why === 'off' && sent === 0, [was, early, sent]);
  D.setTutorDisclosureSeen(true);
  const late = await R.presetFromNotes('Her notes.');
  ok('N4 after "I Agree" the number kept is 6 and her notes go', store.get('wrizo-tutor-disclosure-seen-version') === '6' && D.getNewDoorsAgreed() && late.ok === true && sent === 1, [store.get('wrizo-tutor-disclosure-seen-version'), late, sent]);
  const win = rd('reorg/backMenu/NotesPresetWindow.tsx'), ask = rd('components/TutorAgree.tsx');
  ok('N5 the window asks by the new number, and the agreement shows to a writer who agreed before', /useNewDoorsAgreed\(\)/.test(win) && /<TutorAgree newDoor /.test(win) && /newDoor\s*\?/.test(ask));
  // File It's words name it for the first time, so the number moves once more with its door (Fable, Dec 24, 2:22 pm)
  store.set('wrizo-tutor-disclosure-seen-version', '6');
  const E = load('store/tutorDisclosure.ts', { './fileItDoor': { FILE_IT_ON: true }, ...shutAsk });
  const then = [E.CURRENT_DISCLOSURE_VERSION, E.getTutorDisclosureSeen(), E.getNewDoorsAgreed?.()];
  E.setTutorDisclosureSeen(true);
  ok('N6 with File It\'s door open the number is 7: whoever agreed at 6 is asked again for the new buttons, and the older doors stay open', J(then) === J([7, true, false]) && store.get('wrizo-tutor-disclosure-seen-version') === '7', then);
  // THE THREE THAT ONLY ASK (TUTOR-B; Nick's words, letter for letter)
  // SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
  //> const ASKERS = "When you press Who's Missing?, What Will a Reader Ask? or Interview, the Cards you are asking about go to DeepSeek, a company in China, with their words and their fields, and it sends back questions. Who's Missing? also sends the Pages you tick. Interview also sends the answers you have typed in that sitting. This happens only at your press, only after you have agreed, and never with No AI on. Nothing is kept from it.";
  const ASKERS = "When you press Who's Missing?, What Will a Reader Ask? or Interview, the Notes you are asking about go to DeepSeek, a company in China, with their words and their fields, and it sends back questions. Who's Missing? also sends the Pages you tick. Interview also sends the answers you have typed in that sitting. This happens only at your press, only after you have agreed, and never with No AI on. Nothing is kept from it.";
  store.set('wrizo-tutor-disclosure-seen-version', '7');
  const G = load('store/tutorDisclosure.ts', { './fileItDoor': { FILE_IT_ON: true }, ...openAsk });
  const at7 = [G.CURRENT_DISCLOSURE_VERSION, G.getTutorDisclosureSeen(), G.getNewDoorsAgreed?.()];
  ok('N7 the askers\' paragraph is there with their door and only with it, before "If you use none of these", and with it the number is 8: she is asked again', before(notice(true, true, openAsk), ASKERS) && !open.includes(ASKERS) && J(at7) === J([8, true, false]), at7);
} catch (e) { ok('N0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `NOTICE-DOORS VERIFY: PASS - ${n}/${EXPECTED}` : `NOTICE-DOORS VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
