// READ ALOUD, WHAT IS SAID (TRUST; Fable, Dec 24: read-aloud-brief-dec24.md). What shows is read and not what is stored: no marks of hers, no cite, no note number, no list mark; a table its caption, a picture
// its Description; "Dr." and "J. R." kept whole; only her selection, or from her caret's paragraph; in a script the narrator reads headings and action and each character their own lines; and only a voice
// that lives on this computer is ever chosen. The real modules. No browser. Run (from apps/desktop): node scripts/harness/read-aloud-unit-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 11;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    const real = [`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f));
    return load(real);
  }, m, m.exports);
  return m.exports;
}
try {
  const S = load(path.join(SRC, 'reorg', 'readAloud', 'spoken.ts'));
  const V = load(path.join(SRC, 'reorg', 'readVoices.ts'));
  const said = (plain, sel = null) => S.proseSentences(plain, sel).list.map((s) => s.text);
  const marked = '**Maren** took *the* __harbour__ [@c1|p. 41].[^2] Then she ~~left~~ waited.\n[^2]: a note of hers';
  ok('U1 a cite, a note\'s number, her marks and the note\'s own line are not spoken', J(said(marked)) === J(['Maren took the harbour.', 'Then she left waited.']), said(marked));
  const led = '# The Ninth Berth\n- a rope\n#. a gaff\n> "Low water," she said.\n* * *';
  const rows = S.proseSentences(led, null).list;
  ok('U2 a heading is read and marked for its rest; a list mark, a quote mark and a row of stars are not read', J(rows.map((s) => [s.text, !!s.heading])) === J([['The Ninth Berth', true], ['a rope', false], ['a gaff', false], ['"Low water," she said.', false]]), rows);
  const short = 'Dr. Hale met J. R. Moss at St. Ebbe\'s. It was late.';
  ok('U3 "Dr.", "J. R." and "St." stay whole', J(said(short)) === J(['Dr. Hale met J. R. Moss at St. Ebbe\'s.', 'It was late.']), said(short));
  const figs = 'Before.\n![The quay](file:abcdef123){w=10 h=10 alt=A%20quay%20at%20low%20water}\n![No words said](file:abcdef124){w=10 h=10}\n```figure:table Tides this week\n| day | low |\n| --- | --- |\n| Mon | 4 |\n```\nAfter.';
  ok('U4 a picture is its Description if she wrote one; a table its caption and no cell', J(said(figs)) === J(['Before.', 'A quay at low water', 'Tides this week', 'After.']), said(figs));
  const two = 'One stood. Two sat.\n\n**Three** ran. Four hid.';
  const all = S.proseSentences(two, null).list;
  const words = all.map((s) => two.slice(s.from, s.to));
  ok('U5 each sentence knows where it stands in her words', J(words) === J(['One stood.', 'Two sat.', 'Three** ran.', 'Four hid.']), words);
  const caret = S.proseSentences(two, { start: two.indexOf('Four'), end: two.indexOf('Four') });
  const chosen = said(two, { start: two.indexOf('Two'), end: two.indexOf('ran') });
  ok('U6 a caret reads from its paragraph; a selection only what is selected', caret.list[caret.start].text === 'Three ran.' && J(chosen) === J(['Two sat.', 'Three']), [caret.start, chosen]);
  const script = [
    { index: 0, type: 'scene', text: 'INT. NET LOFT - NIGHT' }, { index: 1, type: 'action', text: 'Rope everywhere. A lamp.' }, { index: 2, type: 'character', text: 'MAREN (CONT\'D)' },
    { index: 3, type: 'paren', text: '(low)' }, { index: 4, type: 'dialogue', text: 'Not tonight. Go.' }, { index: 5, type: 'character', text: 'Hesper (V.O.)' }, { index: 6, type: 'dialogue', text: 'Why?' },
    { index: 7, type: 'transition', text: 'CUT TO:' }, { index: 8, type: 'scene', text: 'EXT. QUAY - DAWN' }, { index: 9, type: 'character', text: 'OUDE' }, { index: 10, type: 'dialogue', text: 'Morning.' },
  ];
  const lines = S.scriptSentences(script);
  ok('U7 the narrator reads headings and action; a name, a parenthetical, (CONT\'D) and a transition are not spoken; each line knows its speaker and scene', J(lines.map((l) => [l.text, l.speaker, l.scene])) === J([['INT. NET LOFT - NIGHT', null, 1], ['Rope everywhere.', null, 1], ['A lamp.', null, 1], ['Not tonight.', 'MAREN', 1], ['Go.', 'MAREN', 1], ['Why?', 'HESPER', 1], ['EXT. QUAY - DAWN', null, 2], ['Morning.', 'OUDE', 2]]), lines.map((l) => [l.text, l.speaker, l.scene]));
  const voice = (voiceURI, localService, extra = {}) => ({ voiceURI, name: voiceURI, lang: 'en-US', localService, default: false, ...extra });
  const mixed = [voice('away', false, { default: true }), voice('a', true), voice('b', true), voice('c', true), voice('unsaid', undefined)];
  const here = V.localVoices(mixed);
  ok('U8 only a voice that says it lives here is ever offered, the default too', J(here.map((v) => v.voiceURI)) === J(['a', 'b', 'c']) && V.narratorOf(here, 'en-GB', null).voiceURI === 'a' && V.localVoices([mixed[0]]).length === 0, here.map((v) => v.voiceURI));
  const three = V.castVoices(['MAREN', 'HESPER'], here, here[0], {}), one = V.castVoices(['MAREN', 'HESPER'], [here[0]], here[0], {}), picked = V.castVoices(['MAREN'], here, here[0], { MAREN: 'c' });
  ok('U9 two characters, two voices, the narrator a third; with one voice each comes back higher or lower; her own pick holds', J([...three.values()].map((c) => [c.voice.voiceURI, c.pitch])) === J([['b', 1], ['c', 1]]) && J([...one.values()].map((c) => [c.voice.voiceURI, c.pitch])) === J([['a', 1.2], ['a', 0.85]]) && picked.get('MAREN').voice.voiceURI === 'c', [[...three.values()].map((c) => [c.voice.voiceURI, c.pitch]), [...one.values()].map((c) => [c.voice.voiceURI, c.pitch])]);
  // Fable, Dec 24, 3:08 pm: a character speaks the script's language, and a Mac's joke voices are hers to pick and nobody else's
  const many = [voice('en1', true), voice('it', true, { lang: 'it-IT' }), voice('en2', true, { lang: 'en-GB' }), voice('de', true, { lang: 'de-DE' })];
  const tongue = V.castVoices(['MAREN', 'HESPER'], many, many[0], {}), lone = V.castVoices(['MAREN'], [many[0], many[1]], many[0], {});
  ok('U10 a character speaks the narrator\'s language: another language\'s voice is never given out, and with no other of hers it is the narrator at another pitch; her own pick holds', J([...tongue.values()].map((x) => [x.voice.voiceURI, x.pitch])) === J([['en2', 1], ['en2', 1.2]]) && J([...lone.values()].map((x) => [x.voice.voiceURI, x.pitch])) === J([['en1', 1.2]]) && V.castVoices(['MAREN'], many, many[0], { MAREN: 'it' }).get('MAREN').voice.voiceURI === 'it', [[...tongue.values()].map((x) => [x.voice.voiceURI, x.pitch]), [...lone.values()].map((x) => [x.voice.voiceURI, x.pitch])]);
  const jest = ['Albert', 'Bad News', 'Bahh', 'Bells', 'Boing', 'Bubbles', 'Cellos', 'Good News', 'Jester', 'Organ', 'Superstar', 'Trinoids', 'Whisper', 'Wobble', 'Zarvox'].map((name) => voice(name, true));
  const mac = [jest[0], voice('Samantha', true), ...jest.slice(1), voice('Daniel', true)];
  const jokes = V.castVoices(['MAREN', 'HESPER', 'OUDE'], mac, mac[1], {});
  ok('U11 the Mac\'s joke voices are never given out and never the default; she may still pick one', [...jokes.values()].every((x) => x.voice.voiceURI === 'Daniel') && V.narratorOf(mac, 'en-US', null).voiceURI === 'Samantha' && V.narratorOf([...jest, voice('Daniel', true)], 'en-US', null).voiceURI === 'Daniel' && V.narratorOf(mac, 'en-US', 'Zarvox').voiceURI === 'Zarvox', [[...jokes.values()].map((x) => x.voice.voiceURI), V.narratorOf(mac, 'en-US', null)?.voiceURI]);
} catch (e) { ok('U0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `READ-ALOUD-UNIT VERIFY: PASS - ${n}/${EXPECTED}` : `READ-ALOUD-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
