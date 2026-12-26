// SCRIPT, A STAGE PLAY: the page's numbers, keys and what a line becomes when she leaves it (Fable, Dec 24, 2:40 pm: the ten lines as written; brackets as the Parenthetical
// has them; "At Rise" only when she picks it). One fact on a Page: pageSettings.scriptForm: 'stage'. The real store files are transpiled and run.
//   P1  the fact is read from the Page; anything else, or nothing, is a screenplay
//   P2  the stage page: speech the full 60; a name over it, centered; directions and parentheticals indented 20, in italic; a screenplay's numbers unmoved
//   P3  the pager counts the stage page: a speech of 180 letters is 3 lines (6 on a screenplay); a scene's head takes its own "SCENE n" line
//   P4  leaving a line: a stage direction and a parenthetical get brackets; At Rise gets "AT RISE:" once and keeps her capitals; a screenplay's action gets none
//   P5  Enter after a speech gives a name in a play, a direction on a screenplay; nothing else moves
//   P6  the fact is never dress: "Set as my default" on a play does not make the next Page a play
//   P9  the three presets, as the brief lists them
//   P10 their questions, word for word, on structures of their own
// Run: node scripts/harness/script-stage-unit-dec24.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8').split('\r\n').join('\n');
const load = (rel, mods = {}) => {
  const out = ts.transpileModule(read(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const NAMES = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10'];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });
const step = (name, fn) => { try { fn(); } catch (e) { ok(name, false, String(e && e.message ? e.message : e)); } };

const M = load('../../src/store/scriptMetrics.ts');
const S = load('../../src/store/scriptSmartText.ts', { './scriptMetrics': M });
const L = load('../../src/store/scriptLedger.ts', { './scriptMetrics': M, './scriptSmartText': S });
const K = load('../../src/store/scriptKeys.ts');
const el = (id, t, text) => ({ id, t, text });

step('P1 the fact', () => {
  const got = [M.scriptFormOf({ pageSettings: { scriptForm: 'stage' } }), M.scriptFormOf({ pageSettings: {} }), M.scriptFormOf({}), M.scriptFormOf(null), M.scriptFormOf({ pageSettings: { scriptForm: 'radio' } })];
  ok('P1 the fact is read from the Page; anything else is a screenplay', got[0] === 'stage' && got.slice(1).every((x) => x === undefined), got);
});
step('P2 the stage page', () => {
  const of = (t, f) => [M.indentChFor(t, f), M.widthChFor(t, f), M.alignFor(t, f), M.italicFor(t, f)];
  const stage = ['character', 'dialogue', 'action', 'paren', 'shot', 'scene'].map((t) => of(t, 'stage'));
  const screen = ['character', 'dialogue', 'action', 'paren'].map((t) => of(t));
  ok('P2 speech the full 60; the name centered over it; directions, parentheticals and At Rise indented 20 in italic; the screenplay as it was',
    J(stage) === J([[0, 60, 'center', false], [0, 60, 'left', false], [20, 40, 'left', true], [20, 40, 'left', true], [20, 40, 'left', true], [0, 60, 'left', false]])
      && J(screen) === J([[22, 38, 'left', false], [10, 35, 'left', false], [0, 60, 'left', false], [16, 19, 'left', false]]), { stage, screen });
});
step('P3 the pager', () => {
  const speech = 'word '.repeat(36).trim();
  const lines = (f) => L.lineLedger([el('s', 'scene', 'A KITCHEN'), el('c', 'character', 'MAREN'), el('d', 'dialogue', speech)], f).map((e) => e.lines);
  const stage = lines('stage'), screen = lines();
  ok('P3 a 180-letter speech is 3 lines on the stage page and 6 on a screenplay; a play\'s scene head takes its SCENE line', J(stage) === J([2, 1, 3]) && J(screen) === J([1, 1, 6]), { stage, screen });
});
step('P4 leaving a line', () => {
  const c = (t, text, f) => S.commitText(t, text, f);
  const got = [c('action', 'She sits.', 'stage'), c('action', '(She sits.)', 'stage'), c('action', 'She sits.'), c('paren', 'quietly', 'stage'), c('paren', 'quietly'),
    c('shot', 'A kitchen before light.', 'stage'), c('shot', 'AT RISE: A kitchen.', 'stage'), c('shot', 'angle on the door'), c('character', 'maren', 'stage'), c('action', '', 'stage'), c('shot', '', 'stage')];
  ok('P4 brackets on a stage direction and a parenthetical; AT RISE: once, her capitals kept; a screenplay as it was',
    J(got) === J(['(She sits.)', '(She sits.)', 'She sits.', '(quietly)', '(quietly)', 'AT RISE: A kitchen before light.', 'AT RISE: A kitchen.', 'ANGLE ON THE DOOR', 'MAREN', '', '']), got);
});
step('P5 Enter', () => {
  const types = ['scene', 'action', 'character', 'paren', 'dialogue', 'transition', 'shot', 'general'];
  const stage = types.map((t) => K.enterAfter(t, 'stage')), screen = types.map((t) => K.enterAfter(t));
  ok('P5 Enter after a speech gives a name in a play and a direction on a screenplay; nothing else moves',
    J(screen) === J(types.map((t) => K.ENTER_MAP[t])) && stage[4] === 'character' && J(stage.filter((_, i) => i !== 4)) === J(screen.filter((_, i) => i !== 4)), { stage, screen });
});
step('P6 never dress', () => {
  globalThis.fetch = () => Promise.resolve({});
  const D = load('../../src/store/pageDefaults.ts', {
    './track': { withoutTrack: (v) => v }, './wholePageSettings': { wholePageSettings: (v) => ({ ...(v || {}) }) }, './carryMarks': { withoutMarks: (v) => v }, '../flux3/flag': { FLUX3: false }, '../reorg/flag': { REORG: false },
  });
  D.setUserPageDefaults({ margins: 'wide', lineSpacing: 1.6, scriptForm: 'stage' });
  const kept = D.getUserPageDefaults();
  ok('P6 "Set as my default" on a play keeps the margins and not the form', kept?.margins === 'wide' && !('scriptForm' in kept), kept);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 700)}]`}`);
step('P7 Fountain and Final Draft keep her capitals in At Rise, and FDX calls it Action; a screenplay\'s Shot is as it was', () => {
  const X = load('../../src/store/scriptExport.ts', { './sceneNumbers': load('../../src/store/sceneNumbers.ts', {}), './scriptMetrics': M, './docName': { docCalled: (set) => set.title }, './titlePage': load('../../src/store/titlePage.ts'), './scriptWhole': {}, './pageExport': {}, './place': {}, './persistence': {} });
  const rise = [[el('r', 'shot', 'AT RISE: Ada mends a net.')]];
  const play = [X.fountainText(rise, null, ['stage']), X.fdxText(rise, null, ['stage'])], film = [X.fountainText(rise, null), X.fdxText(rise, null)];
  ok('P7 Fountain and Final Draft keep her capitals in At Rise, and FDX calls it Action; a screenplay\'s Shot is as it was',
    play[0].includes('AT RISE: Ada mends a net.') && play[1].includes('Type="Action"') && play[1].includes('AT RISE: Ada mends a net.')
    && film[0].includes('AT RISE: ADA MENDS A NET.') && film[1].includes('Type="Shot"') && film[1].includes('AT RISE: ADA MENDS A NET.'), { play, film });
});
step('P8 Replace keeps her case in At Rise', () => {
  const T = load('../../src/store/scriptText.ts');
  const F = { findAll: (text, q) => { const out = []; for (let at = text.toLowerCase().indexOf(q.toLowerCase()); at >= 0; at = text.toLowerCase().indexOf(q.toLowerCase(), at + q.length)) out.push(at); return out; } };
  const R = load('../../src/reorg/search/replaceScript.ts', { '../../store/scriptMetrics': M, '../../store/scriptText': T, './searchFind': F, '../../store/plainQuotes': load('../../src/store/plainQuotes.ts') });
  const doc = { v: 1, scenes: [{ id: 'h', heading: el('h', 'scene', 'the quay'), body: [el('r', 'shot', 'AT RISE: Ada mends a net.')] }] };
  const at = [T.serializeScriptDoc(doc).toLowerCase().indexOf('net')];
  const play = R.replaceInScript(doc, at, 'net', 'sail', (f, p) => p, 'stage').doc.scenes[0].body[0].text;
  const film = R.replaceInScript(doc, at, 'net', 'sail', (f, p) => p).doc.scenes[0].body[0].text;
  ok('P8 Replace keeps her case in At Rise', play === 'AT RISE: Ada mends a sail.' && film === 'AT RISE: Ada mends a SAIL.', { play, film });
});

step('P9 the three presets', () => {
  const K2 = load('../../src/reorg/docKinds.ts');
  const got = K2.PRESETS.filter((p) => p.group === 'stage').map((p) => [p.label, p.kind, p.parts, p.play?.plain, p.play?.scenes ?? 1]);
  const plain = ['Title Page', 'Characters', 'Setting'];
  ok('P9 the three presets as the brief lists them: Title Page, Characters and Setting are ordinary Sections; a one-act opens with three scenes',
    J(got) === J([['Stage Play', 'screenplay', ['Title Page', 'Characters', 'Setting', 'Act One', 'Act Two'], plain, 1],
      ['One-Act Play', 'screenplay', ['Title Page', 'Characters', 'Setting', 'The Play'], plain, 3], ['Ten-Minute Play', 'screenplay', ['Title Page', 'Characters', 'The Play'], plain, 1]]), got);
});
step('P10 their questions, word for word', () => {
  const P = load('../../src/reorg/backMenu/planPresets.ts');
  const chrome = read('../../src/store/lexicon/canonical/chrome.ts');
  const say = (key) => (chrome.match(new RegExp('^  ' + key + ": '(.*)',$", 'm')) || [])[1] ?? null;
  const got = (P.STAGE_PLANS || []).map((p) => [say(p.name), p.rows.filter((r) => r.prompt).map((r) => [say(r.title), say(r.prompt)])]);
  const who = ['Characters', 'Who are they to each other before the play begins?'], where = ['Setting', 'What does the audience see before anyone speaks?'];
  const sc = (n) => ['Scene ' + n, 'What changes between these people before the scene ends?'];
  ok('P10 each preset has a structure of its own with the brief\'s questions under its names, and none of them is offered among the others',
    J(got) === J([['Stage Play', [who, where, sc(1), sc(1)]], ['One-Act Play', [who, where, sc(1), sc(2), sc(3)]],
      ['Ten-Minute Play', [who, ['The Play', 'Who is on stage when the lights come up, and what do they want from each other?']]]])
    && !P.PLAN_PRESETS.some((p) => P.STAGE_PLANS.includes(p)), got);
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === NAMES.length ? `\nSCRIPT-STAGE-UNIT-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-STAGE-UNIT-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && checks.length === NAMES.length ? 0 : 1);
