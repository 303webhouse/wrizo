// HER QUOTATION MARKS NEVER MAKE A GUARD MISS (Fable, Dec 26, 12:09 pm): the model sends straight marks back for curly ones. Her Page with curly marks, the reply with straight ones, at each of the doors:
// what comes through is HERS, letter for letter, cut from her own text. The server's own files, no model, no browser.
// Run:  node apps/desktop/scripts/harness/curly-guards-unit-dec26.mjs
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.join(HERE, '..', '..', '..', 'server');
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 400)}]` : ''}`); };
const L = await import(pathToFileURL(path.join(SERVER, 'scripts', 'tutor-eval', 'load-server.mjs')).href);
const srv = L.loadServer({ files: ['studioDrops.ts', 'studioWords.ts', 'continuityDrops.ts', 'notesPresetDrops.ts', 'questionDrops.ts'] });
const S = srv.load('studioDrops.ts'), C = srv.load('continuityDrops.ts'), N = srv.load('notesPresetDrops.ts'), Q = srv.load('questionDrops.ts');
const J = JSON.stringify;

// her Page, as Word or curling quotes leave it
const PAGE = 'Ilse left the Warden’s Rest before dawn. “Nobody owes the river,” said Maren O’Brien at the gate. The winter after the flood the Keeper’s Hall burned.';
const straightOf = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

const pairs = C.readPairs(J({ pairs: [{ kind: 'place', lines: [straightOf('Ilse left the Warden’s Rest before dawn.'), 'Ilse sleeps at the Tern Light'] }] }), { page: [{ id: 'p', text: PAGE }], cards: ['Ilse sleeps at the Tern Light'] });
ok(pairs?.length === 1 && pairs[0].lines[0] === 'Ilse left the Warden’s Rest before dawn.', 'CG1 Continuity: a straight-marked line of her Page is kept, and it is her line with her own marks', J(pairs));

const found = S.verifyFind([{ id: 'p', title: 'One', text: PAGE }], S.parseFind(J({ places: [{ name: "Warden's Rest", sentence: straightOf('Ilse left the Warden’s Rest before dawn.') }], people: [{ name: "Maren O'Brien", sentence: straightOf('“Nobody owes the river,” said Maren O’Brien at the gate.') }], events: [{ when: 'The winter after the flood', sentence: straightOf('The winter after the flood the Keeper’s Hall burned.') }], relations: [] })));
ok(found.places.map((x) => x.name).join() === 'Warden’s Rest' && found.places[0].sentence === 'Ilse left the Warden’s Rest before dawn.', 'CG2 File It: a place and its sentence come through, in her marks', J(found.places));
ok(found.people.map((x) => x.name).join() === 'Maren O’Brien' && /^“Nobody owes the river,” said Maren O’Brien at the gate\.$/.test(found.people[0]?.sentence ?? '') && found.events.length === 1 && found.dropped === 0, 'CG3 File It: a person in quotes and a dated event too, and nothing is dropped', J(found));

const asked = S.verifyMissing("Who is at the gate with Maren O'Brien?", [{ id: 'p', title: 'One', text: PAGE }], []);
ok(asked.questions.length === 1, "CG4 What's Missing?: a question naming her Maren O'Brien with a straight mark is not thrown away as a new name", J(asked));
ok(Q.verifyAsked("Who keeps the Warden's Rest?", PAGE, 'who').questions.length === 1, "CG5 Who's Missing?: the same for a place with an apostrophe");

const rows = N.readRows(J({ rows: [{ name: "the Keeper's Hall", level: 1 }] }), 'First the Keeper’s Hall, then the river.');
ok(rows?.length === 1 && rows[0].name === 'the Keeper’s Hall', 'CG6 From My Notes: a row named with a straight mark is kept, in her letters', J(rows));

ok(S.asHers('Ilse sleeps here', [PAGE]) === 'Ilse sleeps here' && S.verifyFind([{ id: 'p', title: 'One', text: PAGE }], S.parseFind(J({ places: [{ name: 'Glass Abbey', sentence: 'Ilse left the Glass Abbey.' }], relations: [] }))).places.length === 0, 'CG7 what is not hers is still not hers');

console.log(fails === 0 ? `\nCURLY-GUARDS VERIFY: PASS (${checks} checks)` : `\nCURLY-GUARDS VERIFY: FAIL - ${fails}/${checks} failed`);
process.exitCode = fails === 0 ? 0 : 1;
