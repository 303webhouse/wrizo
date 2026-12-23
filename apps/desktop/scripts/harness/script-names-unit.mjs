// SCRIPT (Fable, Dec 22, 12:15 pm: "after the three faults and before S0: the Names lists. Pure, no screen, red first"; Nick's M5: Names in place of Ink on scripts and stories). For the whole script, its
// Sections in their order: each character with their scenes and speeches, and the line of each; each location with its scenes. The real store/scriptNames.ts is transpiled and asked directly; no screen.
//   N1  capitals and (V.O.), (O.S.), (CONT'D), bare or bracketed, curly or straight, never make two of one character
//   N2  each character's scenes once each and in order; each speech with its scene and the first line of what is said; a cue with nothing said yet names them and counts no speech
//   N3  Sections are read in their order: scene numbers run on, characters stand in the order they first appear, and one who is in two Sections is one
//   N4  capitals, INT., EXT., INT./EXT., I/E., EST. and the time of day never make two of one place; a heading's own sub-place is kept
//   N5  each location lists its scenes: number, heading as she wrote it, Section and element
//   N6  nothing to name is nothing listed: an empty script, a heading with no place, a cue with no letters; words before any heading belong to no scene
//   N7  every character the autocomplete offers is in the list (it starts where knownCharacters and knownLocations do)
//   N8  asking changes nothing she wrote
// Run: node scripts/harness/script-names-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const load = (src) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${J(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nSCRIPT-NAMES-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-NAMES-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let M, A;
try {
  M = load(read('../../src/store/scriptNames.ts'));
  A = load(read('../../src/store/scriptAutocomplete.ts'));
  if (typeof M.scriptNames !== 'function') throw new Error('no scriptNames');
} catch (e) {
  for (const n of NAMES) ok(n, false, 'the module is not there: ' + String(e && e.message).slice(0, 200));
  done();
}

// elements by a short spelling: [type, text]
let seq = 0;
const els = (list) => list.map(([t, text]) => ({ id: `e${++seq}`, t, text }));
const run = (...sections) => M.scriptNames(sections.map((elements, i) => ({ id: `s${i + 1}`, elements })));
const names = (list) => list.map((c) => c.name);

{ // N1
  const cues = ['John', 'JOHN (V.O.)', 'JOHN (O.S.)', "JOHN (CONT'D)", 'john (on the phone)', 'JOHN V.O.', 'JOHN (CONT’D)', 'John  (O.C.)', 'JOHN CONT\'D', 'JOHN (O.S.) (CONT\'D)'];
  const r = run(els([['scene', 'INT. A - DAY'], ...cues.flatMap((c, i) => [['character', c], ['dialogue', `line ${i}`]])]));
  const two = run(els([['scene', 'INT. A - DAY'], ['character', 'O’BRIEN'], ['dialogue', 'a'], ['character', "O'BRIEN"], ['dialogue', 'b'], ['character', 'Dr. Smith, Jr.'], ['dialogue', 'c'], ['character', 'DR. SMITH, JR'], ['dialogue', 'd'], ['character', 'MARY-JANE'], ['dialogue', 'e']]));
  ok('N1', J(names(r.characters)) === J(['JOHN']) && r.characters[0].speeches.length === cues.length && J(names(two.characters)) === J(["O'BRIEN", 'DR. SMITH, JR', 'MARY-JANE']), { a: r.characters.map((c) => [c.name, c.speeches.length]), b: names(two.characters) });
}
{ // N2
  const r = run(els([['scene', 'INT. A - DAY'], ['character', 'ANNA'], ['paren', '(quietly)'], ['dialogue', 'First thing said.\nand its second line'], ['dialogue', 'More of it.'],
    ['action', 'She waits.'], ['character', "ANNA (CONT'D)"], ['dialogue', 'Second speech.'], ['scene', 'EXT. B - NIGHT'], ['character', 'BEN'], ['paren', '(to himself)'], ['character', 'ANNA'], ['dialogue', 'Third.'], ['character', 'CARL']]));
  const anna = r.characters.find((c) => c.name === 'ANNA'), ben = r.characters.find((c) => c.name === 'BEN'), carl = r.characters.find((c) => c.name === 'CARL');
  ok('N2', !!anna && J(anna.scenes.map((s) => s.no)) === J([1, 2]) && J(anna.speeches.map((s) => [s.scene, s.line])) === J([[1, 'First thing said.'], [1, 'Second speech.'], [2, 'Third.']])
    && !!ben && ben.speeches.length === 0 && J(ben.scenes.map((s) => s.no)) === J([2]) && !!carl && carl.speeches.length === 0 && anna.speeches.every((s) => s.section === 's1' && !!s.id),
    { anna, ben, carl });
}
{ // N3
  const one = els([['scene', 'INT. A - DAY'], ['character', 'ZOE'], ['dialogue', 'one'], ['character', 'ADAM'], ['dialogue', 'two']]);
  const two = els([['scene', 'INT. B - DAY'], ['character', 'MIA'], ['dialogue', 'three'], ['character', 'zoe'], ['dialogue', 'four'], ['scene', 'INT. A - NIGHT'], ['character', 'ADAM'], ['dialogue', 'five']]);
  const r = run(one, two);
  const zoe = r.characters.find((c) => c.name === 'ZOE'), adam = r.characters.find((c) => c.name === 'ADAM'), a = r.locations.find((l) => l.name === 'A');
  ok('N3', J(names(r.characters)) === J(['ZOE', 'ADAM', 'MIA']) && !!zoe && J(zoe.scenes.map((s) => [s.no, s.section])) === J([[1, 's1'], [2, 's2']]) && !!adam && J(adam.scenes.map((s) => s.no)) === J([1, 3])
    && !!a && J(a.scenes.map((s) => [s.no, s.section])) === J([[1, 's1'], [3, 's2']]), { chars: r.characters, a });
}
{ // N4
  const kitchen = ['INT. KITCHEN - DAY', 'int. kitchen - NIGHT', 'EXT. KITCHEN – CONTINUOUS', 'INT./EXT. KITCHEN — LATER', 'I/E. KITCHEN - MOMENTS LATER', 'EST. KITCHEN', 'KITCHEN', 'INT KITCHEN - THE NEXT MORNING', 'INT. KITCHEN - DAY - FLASHBACK', 'INT. KITCHEN. - DAWN', 'EXT./INT. Kitchen -- SAME TIME'];
  const r = run(els(kitchen.map((h) => ['scene', h])));
  const other = run(els([['scene', 'INT. HOUSE - KITCHEN - DAY'], ['scene', 'INT. HOUSE - HALL - NIGHT'], ['scene', 'INT. DAY ROOM - DAY'], ['scene', 'EXT. INTERSTATE 80 - DAY'], ['scene', 'INT. NIGHTCLUB - NIGHT'], ['scene', 'EXT. SAME OLD PLACE']]));
  ok('N4', J(names(r.locations)) === J(['KITCHEN']) && r.locations[0].scenes.length === kitchen.length
    && J(names(other.locations)) === J(['HOUSE - KITCHEN', 'HOUSE - HALL', 'DAY ROOM', 'INTERSTATE 80', 'NIGHTCLUB', 'SAME OLD PLACE']), { a: r.locations.map((l) => [l.name, l.scenes.length]), b: names(other.locations) });
}
{ // N5
  const list = els([['scene', 'int. attic - day'], ['action', 'x'], ['scene', 'INT. CELLAR - DAY'], ['scene', 'INT. ATTIC - NIGHT']]);
  const r = run(list);
  const attic = r.locations.find((l) => l.name === 'ATTIC');
  ok('N5', J(names(r.locations)) === J(['ATTIC', 'CELLAR']) && !!attic && J(attic.scenes) === J([{ section: 's1', id: list[0].id, no: 1, heading: 'int. attic - day' }, { section: 's1', id: list[3].id, no: 3, heading: 'INT. ATTIC - NIGHT' }]), r.locations);
}
{ // N6
  const none = run([]), nothing = M.scriptNames([]);
  const r = run(els([['character', 'EARLY'], ['dialogue', 'before any heading'], ['scene', ''], ['scene', 'INT.'], ['scene', 'EXT. - DAY'], ['character', ''], ['character', '  '], ['character', '(V.O.)'], ['dialogue', 'whose?']]));
  const early = r.characters.find((c) => c.name === 'EARLY');
  ok('N6', none.characters.length === 0 && none.locations.length === 0 && nothing.characters.length === 0 && J(names(r.characters)) === J(['EARLY']) && !!early && early.scenes.length === 0 && early.speeches.length === 1 && early.speeches[0].scene === 0 && r.locations.length === 0, { r });
}
{ // N7
  const list = els([['scene', 'INT. BARN - DAY'], ['character', 'Old Tom (V.O.)'], ['dialogue', 'a'], ['character', "SUE (CONT'D)"], ['dialogue', 'b'], ['scene', 'EXT. BARN - DUSK']]);
  const r = run(list);
  const offered = A.knownCharacters(list), places = A.knownLocations(list);
  ok('N7', offered.length > 0 && offered.every((n) => names(r.characters).includes(M.characterKey(n))) && places.every((p) => names(r.locations).some((l) => l === p || l.startsWith(p + ' - '))), { offered, places, got: [names(r.characters), names(r.locations)] });
}
{ // N8
  const list = els([['scene', 'INT. A - DAY'], ['character', 'a (V.O.)'], ['dialogue', 'x']]);
  const sections = [{ id: 's1', elements: list }];
  const before = J(sections);
  M.scriptNames(sections);
  ok('N8', J(sections) === before, J(sections));
}
done();
