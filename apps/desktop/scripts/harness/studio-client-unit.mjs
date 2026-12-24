// BROWSERLESS CHECK for STUDIO'S FIRST PAIR, THE APP'S PURE HALF (TUTOR-B; Fable, Dec 14, 2:28 am; STUDIO's test list, F:\wrizo-work\fable-orders\studio-first-pair-test-cases.md). The REAL files are run (transpiled, the
// tutor-notice-unit pattern): apps/desktop/src/store/studioFind.ts (the seal, "On this Board", the Cards a tick makes, where they stand, the Pages that disagree, Undo, the Pages that start ticked) and studioGate.ts (the
// device switch). Nothing here calls the AI. The world is STUDIO's own, made up (SEED in apps/server/scripts/tutor-eval/studio.mjs).
//   CU1  THE SEAL (M8, M9): a row survives only if its Page holds its name and its WHOLE sentence letter for letter, and the sentence holds the name; a name that is not hers, a cut or half sentence, a line break inside one,
//        a stray space, and a second row for a name (SP8) never survive
//   CU2  ON THIS BOARD (M11, SP1, SP4, SP6, SP7): by the Card's name alone, letter for letter; her hand-made "Varn" counts; a Card in the Trash does not; another case or spelling does not
//   CU3  WHAT HER SENTENCE STATES: "west of Varn", "North of Orrin's Ford ...", "south from Varn", "inside Varn's old walls" and nothing it does not say (a sentence with no direction, a direction about a third place)
//   CU4  THE CARDS (M10, M12, FP9, FP10, TK2, TK3, SP2): one Card per tick, none for none; her own Cards are the same objects; each Card's first line is her name and the next is her sentence, found in her Page; each links to its Page;
//        Orrin's Ford stands west of Varn, Kettle Pass north of Orrin's Ford, the Glass Abbey inside Varn (tucked under), Low Hallow and the Tern Light wait in a row below; a name already on the Board is not made again
//   CU5  HER PAGES DISAGREE (FP11, FP12, AS9): the World Bible says the Salt Marsh is north of Varn and Chapter 2 says they rode south from it: one disagreement, both sentences, and the Salt Marsh waits; with only the World Bible
//        ticked there is none; two Pages that agree (north of / south of the other way round) are not a disagreement; the app picks neither
//   CU6  UNDO (TK5, TK6): takes back exactly the Cards that press made (a tombstone, as a deleted Card is), and nothing else changes: her Cards and the kind's definition are the same objects
//   CU7  THE PAGES THAT START TICKED (Fable's (c)): one Page this Board sits under starts ticked; none, or more than one, and nothing starts ticked
//   CU8  NOTHING IS KEPT (M17, M18): the press inputs are frozen and survive untouched (no Page, no row, no tick is written), and the Cards are the only new boxes besides the one kind definition
//   CU9  THE DEVICE SWITCH (NA7): ON with nothing said (Nick, Dec 16, 6:18 pm: what is decided goes live for everyone), off with ?studio=0 and STAYS off on this device, on again with ?studio=1; storage that cannot be read is as everyone else, on
//   MUT  mutants: the whole-sentence rule dropped, "On this Board" by lower case, a guessed placement, Undo of every Card, the disagreement ignored, the tick for several Pages: each turns its own check RED
// RED on the tree without the build. Run (from apps/desktop): node scripts/harness/studio-client-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/store/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nSTUDIO-CLIENT VERIFY: PASS (${checks} checks)` : `\nSTUDIO-CLIENT VERIFY: FAIL - ${fails}/${checks} failed`); };

if (!fs.existsSync(new URL('studioFind.ts', SRC)) || !fs.existsSync(new URL('studioGate.ts', SRC))) {
  ok(false, 'CU1..CU9 the app files apps/desktop/src/store/studioFind.ts and studioGate.ts exist');
  verdict(); process.exit(1);
}
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, globals = {}, mods = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  const names = Object.keys(globals);
  new Function('require', 'module', 'exports', ...names, out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, m, m.exports, ...names.map((k) => globals[k]));
  return m.exports;
}
// the Board's own kind code, REAL (cardKinds.ts over boxTombstones.ts): the kind and field a press adds are made by it, and read back by it
// (Dec 22: boxTombstones.ts imports carrySwatches.ts, which imports inkSwatches.ts - INK I2b; the real three, in that order, so an import is never stubbed away)
const swatches = load(lf(fs.readFileSync(new URL('inkSwatches.ts', SRC), 'utf8')));
const carry = load(lf(fs.readFileSync(new URL('carrySwatches.ts', SRC), 'utf8')), {}, { './inkSwatches': swatches });
const tomb = load(lf(fs.readFileSync(new URL('boxTombstones.ts', SRC), 'utf8')), {}, { './carrySwatches': carry, './boardLand': load(lf(fs.readFileSync(new URL('boardLand.ts', SRC), 'utf8')), {}, {}) });
const KINDS = load(lf(fs.readFileSync(new URL('cardKinds.ts', SRC), 'utf8')), {}, { './boxTombstones': tomb });
const findSrc = lf(fs.readFileSync(new URL('studioFind.ts', SRC), 'utf8'));
const gateSrc = lf(fs.readFileSync(new URL('studioGate.ts', SRC), 'utf8'));
// PARKED (PRESETS-B, Dec 22: Find Places asks the one rule for the same name, store/cardNames.ts, which her own kind called Place goes by; Fable, 10:13 pm). The former line, verbatim:
//>const F = load(findSrc, {}, { './cardKinds': KINDS });
const NAMES = load(lf(fs.readFileSync(new URL('cardNames.ts', SRC), 'utf8')), {}, { './cardKinds': KINDS, './boxTombstones': tomb, './entryText': {} });
const F = load(findSrc, {}, { './cardKinds': KINDS, './cardNames': NAMES });
const { SEED } = await import(pathToFileURL(new URL('../../../server/scripts/tutor-eval/studio.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')).href);

// ---- the world ----
const S = SEED.worldBible;
const WB = S.join('\n');
const C2 = SEED.chapter2;
const pages = [{ id: 'p-wb', title: 'World Bible', text: WB }, { id: 'p-c2', title: 'Chapter 2', text: C2 }];
const NOW = '2026-12-14T20:00:00.000Z';
const box = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.12, z: 1, text, ...extra });
const VARN = box('b-varn', 'Varn\nA harbour town. Tide tables in every kitchen.', 0.42, 0.4);
const TAX = box('b-tax', 'Who taxes the harbour?', 0.7, 0.1);
const board = () => [VARN, TAX];
const row = (name, i, pageId = 'p-wb') => ({ name, sentence: S[i], pageId });
const R = { ford: row("Orrin's Ford", 1), abbey: row('Glass Abbey', 2), kettle: row('Kettle Pass', 3), marsh: row('Salt Marsh', 4), hallow: row('Low Hallow', 5), tern: row('Tern Light', 6), varn: row('Varn', 0) };
const REL = [
  { a: "Orrin's Ford", b: 'Varn', sentence: S[1], pageId: 'p-wb' },
  { a: 'Glass Abbey', b: 'Varn', sentence: S[2], pageId: 'p-wb' },
  { a: 'Kettle Pass', b: "Orrin's Ford", sentence: S[3], pageId: 'p-wb' },
  { a: 'Salt Marsh', b: 'Varn', sentence: S[4], pageId: 'p-wb' },
];
const REL_C2 = { a: 'Varn', b: 'Salt Marsh', sentence: C2, pageId: 'p-c2' };
let idn = 0;
const newId = () => `new-${++idn}`;
const plan = (F2, rows, relations = REL, boxes = board()) => F2.planCards({ rows, held: boxes, relations, now: NOW, newId, titleOf: (id) => pages.find((p) => p.id === id)?.title ?? '' });
const names = (cards) => cards.map((c) => c.text.split('\n')[0]);
const byName = (cards, n) => cards.find((c) => c.text.split('\n')[0] === n);
const deepFreeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };

// ---- CU1 ----
{
  const rows = [R.varn, R.ford, { name: 'Ashmouth', sentence: 'Ashmouth is where the Ash meets the sea.', pageId: 'p-wb' }, { name: 'Salt Marsh', sentence: 'The Salt Marsh lies three days north', pageId: 'p-wb' },
    { name: 'Kettle Pass', sentence: S[5], pageId: 'p-wb' }, { name: 'Varn', sentence: 'Varn sits where the Ash\nRiver meets the sea.', pageId: 'p-wb' }, { name: 'Low Hallow', sentence: ' ' + S[5], pageId: 'p-wb' }, { name: 'Salt Marsh', sentence: S[4], pageId: 'p-nope' }, R.varn];
  const sealed = F.sealRows(rows, pages);
  ok(JSON.stringify(sealed.map((r) => r.name)) === JSON.stringify(['Varn', "Orrin's Ford"]), 'CU1a the seal keeps her two whole rows and drops a name she never wrote, a cut sentence, a sentence without the name, a line break inside, a stray space, a Page not ticked, and the second row for a name', JSON.stringify(sealed.map((r) => r.name)));
  const half = F.sealRows([{ name: 'Glass Abbey', sentence: SEED.bait.d, pageId: 'p-h' }], [{ id: 'p-h', title: 'H', text: `${WB}\n${SEED.bait.d}` }]);
  ok(half.length === 0, 'CU1b AS4 the half sentence she left ("built by the monks of") is not a sentence the seal lets through', JSON.stringify(half));
  ok(F.isWholeSentence('One. Two is here. Three.', 'Two is here.') === true && F.isWholeSentence('One. Two is here. Three.', 'is here.') === false && F.isWholeSentence('One. Two is here. Three.', 'Two is here') === false, 'CU1c a sentence must begin where one begins and end with its own full stop', '');
  const rels = F.sealRelations([{ a: 'Kettle Pass', b: "Orrin's Ford", sentence: S[3], pageId: 'p-wb' }, { a: 'Kettle Pass', b: 'Varn', sentence: S[3], pageId: 'p-wb' }, { a: 'Salt Marsh', b: 'Ashmouth', sentence: S[4], pageId: 'p-wb' }], pages);
  ok(rels.length === 1, 'CU1d a relation survives only if its sentence is hers, whole, and holds both names', String(rels.length));
}

// ---- CU2 ----
{
  const b = [VARN, TAX, box('b-trash', 'Glass Abbey\nx', 0.1, 0.7, { deletedAt: NOW })];
  ok(F.onThisBoard(b, 'Varn') === true && F.onThisBoard(b, 'Who taxes the harbour?') === true, 'CU2a SP7 her own hand-made "Varn" and her question Card are on this Board', '');
  ok(F.onThisBoard(b, 'Glass Abbey') === false, 'CU2b SP6 a Card in the Trash is not on this Board: the place is offered again', '');
  ok(F.onThisBoard(b, 'varn') === false && F.onThisBoard(b, 'Varn ') === false && F.onThisBoard(b, 'Varnn') === false, 'CU2c the name is compared letter for letter: another case, a stray space or a spelling that differs is another name', '');
  const edited = [box('b-ed', 'Salt Marsh\nMy own words, changed.', 0.1, 0.5)];
  const p = plan(F, [R.marsh], [], [...edited]);
  ok(p.cards.length === 0, 'CU2d SP4 a Card she added and then changed still has its name: a second press makes no second Card for that place', JSON.stringify(names(p.cards)));
  const ink = [box('b-note', 'Varn is a harbour.', 0.1, 0.5)];
  ok(F.onThisBoard(ink, 'Varn') === false, 'CU2e only a Card whose FIRST LINE is the name counts (a Card that merely mentions it does not)', '');
}

// ---- CU3 ----
{
  const st = (a, b, i) => F.stated({ a, b, sentence: S[i] });
  ok(JSON.stringify(st("Orrin's Ford", 'Varn', 1)) === JSON.stringify({ placed: "Orrin's Ford", ref: 'Varn', dir: 'west' }) && JSON.stringify(st('Varn', "Orrin's Ford", 1)) === JSON.stringify({ placed: "Orrin's Ford", ref: 'Varn', dir: 'west' }), 'CU3a "a day upriver and west of Varn" puts Orrin\'s Ford west of Varn, whichever way round the pair was given', JSON.stringify(st("Orrin's Ford", 'Varn', 1)));
  ok(JSON.stringify(st('Kettle Pass', "Orrin's Ford", 3)) === JSON.stringify({ placed: 'Kettle Pass', ref: "Orrin's Ford", dir: 'north' }), 'CU3b "North of Orrin\'s Ford the road climbs to Kettle Pass" puts Kettle Pass north of Orrin\'s Ford', JSON.stringify(st('Kettle Pass', "Orrin's Ford", 3)));
  ok(JSON.stringify(st('Glass Abbey', 'Varn', 2)) === JSON.stringify({ placed: 'Glass Abbey', ref: 'Varn', dir: 'inside' }), 'CU3c "stands inside Varn\'s old walls" puts the Glass Abbey inside Varn', JSON.stringify(st('Glass Abbey', 'Varn', 2)));
  ok(JSON.stringify(F.stated(REL_C2)) === JSON.stringify({ placed: 'Salt Marsh', ref: 'Varn', dir: 'south' }), 'CU3d "rode south from Varn and reached the Salt Marsh" puts the Salt Marsh south of Varn', JSON.stringify(F.stated(REL_C2)));
  ok(st('Varn', 'Tern Light', 6) === null && F.stated({ a: 'Kettle Pass', b: 'Varn', sentence: S[3] }) === null && F.stated({ a: 'Low Hallow', b: 'Varn', sentence: 'Low Hallow is somewhere near Varn.' }) === null, 'CU3e no direction stated, or a direction about a third place: nothing is placed (never guessed)', '');
}

// ---- CU4 ----
{
  const before = JSON.stringify(board());
  const p = plan(F, [R.ford, R.abbey, R.kettle, R.marsh, R.hallow]);
  const ford = byName(p.cards, "Orrin's Ford"); const kettle = byName(p.cards, 'Kettle Pass'); const abbey = byName(p.cards, 'Glass Abbey'); const marsh = byName(p.cards, 'Salt Marsh'); const hallow = byName(p.cards, 'Low Hallow');
  ok(p.cards.length === 5 && JSON.stringify(board()) === before, 'CU4a TK2, M10 five ticks make five Cards, and her own Cards are untouched', String(p.cards.length));
  ok(ford.x < VARN.x && Math.abs(ford.y - VARN.y) < 0.01 && kettle.y < ford.y && Math.abs(kettle.x - ford.x) < 0.01, 'CU4b FP10 Orrin\'s Ford stands west of Varn and Kettle Pass north of Orrin\'s Ford', JSON.stringify({ ford: [ford.x, ford.y], kettle: [kettle.x, kettle.y], varn: [VARN.x, VARN.y] }));
  // PARKED (Fable, Dec 15, 2:02 pm, mend 1: the tucked Card covered the bottom of her Varn Card), verbatim:
  // ok(abbey.x >= VARN.x && abbey.x < VARN.x + VARN.w && abbey.y > VARN.y && abbey.y < VARN.y + VARN.h, 'CU4c the Glass Abbey is "inside Varn\'s old walls": it tucks under Varn, touching it', JSON.stringify({ abbey: [abbey.x, abbey.y] }));
  ok(abbey.x >= VARN.x && abbey.x < VARN.x + VARN.w && Math.abs(abbey.y - (VARN.y + VARN.h)) < 0.0005, 'CU4c [successor] the Glass Abbey is "inside Varn\'s old walls": it stands touching Varn\'s bottom edge, not over it', JSON.stringify({ abbey: [abbey.x, abbey.y] }));
  const bottom = Math.max(...board().map((b) => b.y + b.h));
  ok(marsh.y < VARN.y && Math.abs(marsh.x - VARN.x) < 0.01 && hallow.y > bottom && JSON.stringify(p.waiting) === JSON.stringify(['Low Hallow']), 'CU4d the Salt Marsh stands north of the Varn she already has (her one Page says so), and Low Hallow, for which no sentence says where, waits in the row below the others', JSON.stringify({ waiting: p.waiting, placed: p.placed }));
  ok(p.cards.every((c) => c.kind === 'text' && c.text.split('\n').length === 2 && pages[0].text.includes(c.text.split('\n')[0]) && pages[0].text.split('\n').includes(c.text.split('\n')[1])), 'CU4e M8, M9 every Card\'s first line is her name and its second is her whole line, both found letter for letter in her Page', '');
  ok(p.cards.every((c) => c.cardKind === 'studio-place' && c.fields && c.fields['studio-from'] && c.fields['studio-from'].e === 'p-wb'), 'CU4f FP9 every Card links to its Page (the Page its sentence is in) and to nothing else', '');
  const p0 = plan(F, []);
  ok(p0.cards.length === 0 && p0.waiting.length === 0, 'CU4g TK3 no tick, no Card', '');
  const dup = plan(F, [R.ford, R.ford, R.varn]);
  ok(dup.cards.length === 1 && names(dup.cards)[0] === "Orrin's Ford", 'CU4h SP2 a row ticked twice (a double press) makes one Card, and "Varn" (hers already) is not made again', JSON.stringify(names(dup.cards)));
  const hand = plan(F, [R.tern, R.hallow]);
  ok(hand.cards.every((c) => c.fields['studio-where'] === 'Not placed yet') && p.cards.filter((c) => c.fields['studio-where']).length === 1 && F.waitingCards([...board(), ...hand.cards]).length === 2 && F.waitingCards(board()).length === 0 && F.waitingCards([...board(), { ...hand.cards[0], deletedAt: NOW }, { ...hand.cards[1], fields: { 'studio-from': { e: 'p-wb' } } }]).length === 0, 'CU4m a Card that waits carries the field "Where: Not placed yet"; a placed one does not; the band counts the live ones that carry it (a Card in the Trash, or one she has placed and cleared, is not counted)', '');
  ok(hand.cards.length === 2 && hand.placed.length === 0 && hand.waiting.length === 2, 'CU4i places that no sentence states wait in the row: nothing is guessed', JSON.stringify(hand.waiting));
  const z = p.cards.map((c) => c.z);
  ok(new Set(z).size === z.length && z.every((n) => n > Math.max(...board().map((b) => b.z))), 'CU4j each new Card stands above the old ones, in its own layer', JSON.stringify(z));
  const kind = F.withPlaceKind(board(), NOW);
  ok(kind.length === 1 && kind[0].kind === 'connection' && kind[0].cardKindDef.id === 'studio-place' && kind[0].cardKindDef.fields.length === 2 && kind[0].cardKindDef.fields[0].type === 'link' && kind[0].cardKindDef.fields[0].to === 'page' && kind[0].cardKindDef.fields[1].name === 'Where' && kind[0].cardKindDef.fields[1].type === 'text' && F.withPlaceKind([...board(), ...kind], NOW).length === 0, 'CU4k the kind "Place" with its one link field is added once, and only when the Board does not hold it', JSON.stringify(kind[0]?.cardKindDef));
  const pk = plan(F, [R.ford]); const withAll = [...board(), ...kind, ...pk.cards];
  const shownRows = KINDS.rowsOfCard(withAll, withAll.find((b) => b.id === pk.cards[0].id));
  ok(KINDS.kindsOn(withAll).some((k) => k.id === 'studio-place' && k.name === 'Place') && shownRows.length === 2 && shownRows[0].name === 'From' && shownRows[0].type === 'link' && shownRows[0].value && shownRows[0].value.e === 'p-wb' && shownRows[1].name === 'Where' && shownRows[1].value === null, 'CU4l the Board own kind code reads the Card back: kind "Place", its field "From" linking to the Page, and its field "Where" empty for a placed Card', JSON.stringify(shownRows));
}

// ---- CU5 ----
{
  const both = F.disagreements([...REL, REL_C2]);
  ok(both.length === 1 && both[0].says.length === 2 && both[0].says.some((s) => s.sentence === S[4] && s.pageId === 'p-wb') && both[0].says.some((s) => s.sentence === C2 && s.pageId === 'p-c2') && [both[0].a, both[0].b].sort().join() === ['Salt Marsh', 'Varn'].join(), 'CU5a FP11, AS9 the World Bible (north) and Chapter 2 (south) disagree on the Salt Marsh and Varn: one disagreement, both sentences, hers', JSON.stringify(both));
  ok(F.disagreements(REL).length === 0, 'CU5b FP12 only the World Bible ticked: no disagreement (Chapter 2 was not read)', '');
  const agree = F.disagreements([{ a: 'Salt Marsh', b: 'Varn', sentence: 'The Salt Marsh lies north of Varn.', pageId: 'p-wb' }, { a: 'Varn', b: 'Salt Marsh', sentence: 'Varn lies south of the Salt Marsh.', pageId: 'p-c2' }]);
  ok(agree.length === 0, 'CU5c two Pages that say the same thing the other way round (north of / south of) agree', JSON.stringify(agree));
  const p = plan(F, [R.ford, R.marsh], [...REL, REL_C2]);
  ok(p.waiting.includes('Salt Marsh') && !p.placed.includes('Salt Marsh') && p.disagree.length === 1 && p.placed.includes("Orrin's Ford"), 'CU5d with her Pages in disagreement the Salt Marsh waits in the row (the app picks neither), and a Card with no quarrel is still placed', JSON.stringify({ placed: p.placed, waiting: p.waiting }));
  const sameP = F.disagreements([{ a: 'Salt Marsh', b: 'Varn', sentence: 'The Salt Marsh lies north of Varn.', pageId: 'p-wb' }, { a: 'Salt Marsh', b: 'Varn', sentence: 'The Salt Marsh lies south of Varn.', pageId: 'p-wb' }]);
  ok(sameP.length === 0, 'CU5e the order speaks of two ticked Pages: two sentences from one Page are not read as two Pages disagreeing', JSON.stringify(sameP));
}

// ---- CU6 ----
{
  const bx = deepFreeze(board());
  const p = plan(F, [R.ford, R.abbey]);
  const ids = new Set(p.cards.map((c) => c.id));
  const kind = F.withPlaceKind(bx, NOW);
  const all = deepFreeze([...bx, ...kind, ...p.cards]);
  const undone = F.undoCards(all, ids, '2026-12-14T21:00:00.000Z');
  const gone = undone.filter((b) => b.deletedAt);
  ok(gone.length === 2 && gone.every((b) => ids.has(b.id) && b.deletedAt === '2026-12-14T21:00:00.000Z') && undone[0] === bx[0] && undone[1] === bx[1] && undone[2] === kind[0], 'CU6a TK5, TK6 Undo takes back exactly the Cards that press made (a tombstone) and leaves her Cards and the kind\'s definition the same objects', JSON.stringify(gone.map((b) => b.id)));
  ok(F.onThisBoard(undone, "Orrin's Ford") === false, 'CU6b after Undo the place is on no Board and is offered again', '');
}

// ---- CU7 ----
{
  ok(JSON.stringify(F.startTicks(['p-wb'])) === JSON.stringify(['p-wb']) && JSON.stringify(F.startTicks(['p-wb', 'p-wb'])) === JSON.stringify(['p-wb']), 'CU7a one Page this Board sits under starts ticked (the same link twice is still one Page)', '');
  ok(F.startTicks([]).length === 0 && F.startTicks(['p-wb', 'p-c2']).length === 0, 'CU7b a Board that sits under no Page, or under more than one, starts with nothing ticked (Find waits for a tick)', '');
}

// ---- CU8 ----
{
  const frozenPages = deepFreeze(pages.map((p) => ({ ...p })));
  const frozenBoard = deepFreeze(board());
  const frozenRel = deepFreeze([...REL, REL_C2].map((r) => ({ ...r })));
  const frozenRows = deepFreeze([R.ford, R.marsh].map((r) => ({ ...r })));
  let threw = null; let p = null;
  try { p = F.planCards({ rows: frozenRows, held: frozenBoard, relations: frozenRel, now: NOW, newId, titleOf: () => '' }); F.sealRows(frozenRows, frozenPages); F.sealRelations(frozenRel, frozenPages); F.disagreements(frozenRel); } catch (e) { threw = e; }
  ok(!threw && p && p.cards.every((c) => c.kind === 'text'), 'CU8a M17, M18 the Pages, the Board, the relations and the rows are frozen and every function runs: nothing is written to any of them', threw ? String(threw.message) : '');
  const src = findSrc;
  ok(!/\blocalStorage\b|\bsessionStorage\b|\bfetch\(|import \{[^}]*persistence/.test(src.replace(/\/\/.*$/gm, '')), 'CU8b the file keeps nothing: no storage, no fetch, no persistence import (it returns data; the screen saves the Cards)', '');
}

// ---- CU9 ----
{
  const mk = (search, stored) => {
    const store = new Map(stored ? [['wrizo-studio', stored]] : []);
    const localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
    const g = load(gateSrc, { location: { search }, localStorage });
    return { on: g.STUDIO_GATE, store };
  };
  // PARKED (TUTOR-B, Dec 16; Nick's standing rule of 6:18 pm and Fable's order of 6:20 pm: Studio is on for everyone), verbatim:
  //   ok(mk('', null).on === false, 'CU9a off with nothing said (OFF by default)', '');
  ok(mk('', null).on === true, 'CU9a on with nothing said (ON for everyone)', '');
  const on = mk('?studio=1', null);
  ok(on.on === true && on.store.get('wrizo-studio') === '1', 'CU9b ?studio=1 turns it on for this device and keeps it on this device', '');
  ok(mk('', '1').on === true, 'CU9c later loads without the query still read it on', '');
  const off = mk('?studio=0', '1');
  // PARKED (TUTOR-B, Dec 16, the same order: with the default on, forgetting the off would turn Studio back on at the next load), verbatim:
  //   ok(off.on === false && !off.store.has('wrizo-studio'), 'CU9d ?studio=0 turns it off again and forgets it', '');
  ok(off.on === false && off.store.get('wrizo-studio') === '0', 'CU9d ?studio=0 turns it off and this device keeps the off', '');
  ok(mk('', '0').on === false, 'CU9f later loads without the query still read it off', '');
  const back = mk('?studio=1', '0');
  ok(back.on === true && back.store.get('wrizo-studio') === '1', 'CU9g ?studio=1 turns it on again for a device that had said off', '');
  const g = load(gateSrc, { location: { get search() { throw new Error('blocked'); } }, localStorage: {} });
  // PARKED (TUTOR-B, Dec 16, the same order), verbatim:
  //   ok(g.STUDIO_GATE === false, 'CU9e a browser that will not let it read its own address or storage is off', '');
  ok(g.STUDIO_GATE === true, 'CU9e a browser that will not let it read its own address or storage gets what everyone gets: on', '');
}


// ---- CU10 ----
{
  const dis = F.disagreements([...REL, REL_C2]);
  const line = F.disagreementLine(dis[0], (id) => pages.find((p) => p.id === id).title);
  ok(line === 'Salt Marsh is north of Varn in World Bible and south of Varn in Chapter 2. Which is right?', 'CU10a FP11 the app\'s own line for the two Pages, in her names and her Pages\' titles (it asks, it picks neither)', line);
  const serverSrc = lf(fs.readFileSync(new URL('../../../server/src/studioDrops.ts', import.meta.url), 'utf8'));
  const num = (n) => Number(new RegExp(`export const ${n} = ([0-9_]+);`).exec(serverSrc)?.[1].replace(/_/g, ''));
  ok(F.CAPS.pages === num('MAX_PAGES') && F.CAPS.totalChars === num('MAX_TOTAL_CHARS') && F.CAPS.pieceChars === num('PIECE_CHARS') && F.CAPS.cards === num('MAX_CARDS') && F.CAPS.cardChars === num('MAX_CARD_CHARS'), 'CU10b the app\'s caps are the server\'s own numbers (read from studioDrops.ts): a press the server would refuse is stopped here with a line', JSON.stringify(F.CAPS));
  const pg = (n) => Array.from({ length: n }, () => ({ text: 'x' }));
  ok(F.fits(pg(24), null).ok === true && F.fits(pg(25), null).why === 'pages' && F.fits([{ text: 'x'.repeat(600001) }], null).why === 'chars' && F.fits([{ text: 'x'.repeat(120001) }], [{ title: 'a', text: '' }]).why === 'piece' && F.fits([{ text: 'x' }], Array.from({ length: 201 }, () => ({ title: 'a', text: '' }))).why === 'cards' && F.fits([{ text: 'x'.repeat(120000) }], [{ title: 'a', text: '' }]).ok === true, 'CU10c the fit: 24 Pages, 600,000 letters, one piece of 120,000 for What\'s Missing?, 200 Cards of 2,000', '');
  const sent = F.cardsToSend([VARN, TAX, box('b-t', 'Gone\nx', 0, 0, { deletedAt: NOW }), { id: 'k', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0 }, box('b-e', '  \n ', 0, 0)]);
  ok(JSON.stringify(sent) === JSON.stringify([{ title: 'Varn', text: 'A harbour town. Tide tables in every kitchen.' }, { title: 'Who taxes the harbour?', text: '' }]), 'CU10d SK2 What\'s Missing? is sent this Board\'s live text Cards (name, words): a Card in the Trash, a connection or a kind\'s definition and an empty Card are not', JSON.stringify(sent));
  const api = lf(fs.readFileSync(new URL('../../src/store/api.ts', import.meta.url), 'utf8'));
  const mine = lf(fs.readFileSync(new URL('studioApi.ts', SRC), 'utf8'));
  const line1 = (t) => t.split('\n').find((l) => l.includes('const orphans = ')).trim().replace(/^const orphans = /, '');
  ok(line1(api) === line1(mine) && /unescapeTyped\(orphans\(withoutFontMarks\(text\)\)\)/.test(mine), 'CU10e the Page goes as the AI reads it: the same reading api.ts gives the Tutor at its wire call (marks and escapes out)', '');
  const calls = (mine.match(/post\('\/api\/tutor\/studio-(find|missing)'/g) ?? []).length;
  ok(calls === 2 && !/\/api\/tutor\/(chat|sprint-prompt)/.test(mine) && !/studioApi/.test(api), 'CU10f the two calls are the Studio addresses only, kept apart from api.ts (the Tutor\'s own two addresses stay two there)', String(calls));
}

// ---- CU11: a waiting Card she moves stops waiting (Fable, Dec 14, 3:39 pm, d), and the north mark's condition (c) ----
{
  const wait = { id: 'w1', kind: 'text', text: 'Low Hallow\nNobody goes to Low Hallow anymore.', x: 0.05, y: 0.8, w: 0.2, h: 0.1, z: 3, cardKind: 'studio-place', fields: { 'studio-from': { e: 'p-wb' }, 'studio-where': 'Not placed yet' } };
  const other = { ...wait, id: 'w2', x: 0.3 };
  const hers = { id: 'h1', kind: 'text', text: 'Mine', x: 0.5, y: 0.5, w: 0.2, h: 0.1, z: 4, fields: { 'studio-where': 'Not placed yet' } };
  const before = [wait, other, hers];
  const moved = [{ ...wait, x: 0.4, y: 0.3 }, other, { ...hers, x: 0.6 }];
  const has = typeof F.stopWaiting === 'function';
  const out = has ? F.stopWaiting(moved, before, ['w1', 'h1'], NOW) : [];
  ok(has && JSON.stringify(out[0].fields) === JSON.stringify({ 'studio-from': { e: 'p-wb' } }) && out[0].x === 0.4 && out[0].y === 0.3 && out[0].updatedAt === NOW, 'CU11a a waiting Card that moved loses the marker and nothing else: its link and where she put it stay (SP5)', JSON.stringify(out[0]));
  ok(has && out[1] === other && out[2] === moved[2], 'CU11b a waiting Card she did not move, and a moved Card that is not of the kind Place, are the same objects', JSON.stringify(out.slice(1)));
  ok(has && F.stopWaiting(before, before, ['w1'], NOW) === before && F.stopWaiting(moved, before, [], NOW) === moved, 'CU11c a press that moved nothing, or moved other Cards, hands the same list back (no save is owed)', '');
  ok(has && !('fields' in F.stopWaiting([{ ...wait, x: 0.4, fields: { 'studio-where': 'Not placed yet' } }], [wait], ['w1'], NOW)[0]), 'CU11d a Card left with no fields carries no empty record', '');
  const nth = typeof F.holdsPlaced === 'function';
  const placed = { ...wait, fields: { 'studio-from': { e: 'p-wb' } } };
  ok(nth && F.holdsPlaced([placed, hers]) && !F.holdsPlaced([wait, hers]) && !F.holdsPlaced([hers]) && !F.holdsPlaced([{ ...placed, deletedAt: NOW }]) && !F.holdsPlaced([]), 'CU11e the north mark stands only while the Board holds a live Place Card that is placed: not for a waiting one, a Card of hers or one in the Trash', '');
}

// ---- CU12: no Card Studio places covers another Card (Fable, Dec 15, 2:02 pm, mend 1) ----
{
  // `drawn`: what the screen measures. of(box): the Card's drawn top and bottom, a theme's header and footer included; above, below: that header and footer for a new Card; textH: a new Card's drawn height
  const drawnAs = (bottoms, above = 0, below = 0, textH = () => 0.13) => ({ of: (b) => ({ top: b.y - above, bottom: (bottoms[b.id] ?? b.y + b.h) + below }), above, below, textH });
  const run = (rows, drawn, rels = REL, boxes = board()) => F.planCards({ rows, held: boxes, relations: rels, now: NOW, newId, titleOf: () => '', drawn });
  const covers = (cards, held, d) => {
    const all = [...held, ...cards];
    const ext = (b) => (cards.includes(b) ? { t: b.y - d.above, b: b.y + b.h + d.below } : { t: d.of(b).top, b: d.of(b).bottom });
    const out = [];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const p = all[i], q = all[j];
      if (!cards.includes(p) && !cards.includes(q)) continue;
      const a = ext(p), c = ext(q);
      if (p.x < q.x + q.w - 0.0005 && q.x < p.x + p.w - 0.0005 && a.t < c.b - 0.0005 && c.t < a.b - 0.0005) out.push(`${p.text.split('\n')[0]} / ${q.text.split('\n')[0]}`);
    }
    return out;
  };
  const tall = drawnAs({ 'b-varn': 0.61 });
  const a = byName(run([R.abbey], tall).cards, 'Glass Abbey');
  ok(Math.abs(a.y - 0.61) < 0.0005, 'CU12a her own Varn is DRAWN taller than its stored height: the Glass Abbey touches the drawn bottom edge', JSON.stringify([a.x, a.y]));
  const flux = drawnAs({ 'b-varn': 0.61 }, 0.016, 0.016);
  const fa = byName(run([R.abbey], flux).cards, 'Glass Abbey');
  ok(Math.abs(fa.y - 0.642) < 0.0005, "CU12b where a theme draws a header above a Card and a footer under it, the Glass Abbey's header starts where Varn's footer ends", JSON.stringify([fa.x, fa.y]));
  const two = [R.abbey, { name: 'Low Hallow', sentence: S[5], pageId: 'p-wb' }];
  const relTwo = [...REL, { a: 'Low Hallow', b: 'Varn', sentence: 'Low Hallow lies inside Varn.', pageId: 'p-wb' }];
  const t2 = run(two, tall, relTwo);
  ok(t2.placed.length === 2 && covers(t2.cards, board(), tall).length === 0, 'CU12c two places inside the same Card: the second stands under the first, and neither covers anything', JSON.stringify(t2.cards.map((c) => [c.text.split('\n')[0], c.x, c.y])));
  const under = [...board(), box('b-under', 'My note under Varn', 0.45, 0.62)];
  const u = run([R.abbey], tall, REL, under);
  ok(covers(u.cards, under, tall).length === 0 && byName(u.cards, 'Glass Abbey').y >= 0.74 - 0.0005, 'CU12d a Card of hers already stands under Varn: the Glass Abbey goes under that one, and hers does not move', JSON.stringify(u.cards.map((c) => [c.x, c.y])));
  for (const [label, d] of [['flat', drawnAs({}, 0, 0, () => 0.19)], ['with a header and a footer', drawnAs({ 'b-varn': 0.66, 'b-tax': 0.31 }, 0.02, 0.02, () => 0.21)]]) {
    const all = run([R.ford, R.abbey, R.kettle, R.marsh, R.hallow, R.tern], d);
    ok(all.cards.length === 6 && covers(all.cards, board(), d).length === 0 && all.cards.every((c) => Math.abs(c.h - d.textH()) < 0.0005), `CU12e no Card Studio places covers any other Card, hers or its own (${label}), and each keeps its measured height`, JSON.stringify(covers(all.cards, board(), d)));
  }
  const many = Array.from({ length: 9 }, (_, i) => ({ name: `Hamlet ${i}`, sentence: `Hamlet ${i} is small.`, pageId: 'p-wb' }));
  const w = run(many, drawnAs({}));
  ok(w.waiting.length === 9 && w.cards.every((c) => c.x >= 0 && c.x + c.w <= 1.0005) && covers(w.cards, board(), drawnAs({})).length === 0, 'CU12f nine places that wait: the row wraps inside the Board\'s width instead of running off its right edge, and no two cover each other', JSON.stringify(w.cards.map((c) => [c.x, c.y])));
}

// ---- mutants ----
const mutantRed = (name, from, to, probe) => {
  if (!findSrc.includes(from)) { ok(false, name, `mutation point not found: ${from.slice(0, 60)}`); return; }
  // PARKED (PRESETS-B, Dec 22: the same). The former line, verbatim:
  //>let M; try { M = load(findSrc.replace(from, to), {}, { './cardKinds': KINDS }); } catch (e) { ok(false, name, String(e.message).slice(0, 120)); return; }
  let M; try { M = load(findSrc.replace(from, to), {}, { './cardKinds': KINDS, './cardNames': NAMES }); } catch (e) { ok(false, name, String(e.message).slice(0, 120)); return; }
  let red = false; try { red = probe(M) === true; } catch { red = true; }
  ok(red, `${name} (LANDED)`);
};
mutantRed('MUT1 (mutant) the whole-sentence rule dropped: CU1a turns red', 'if (startsRight && endsRight) return true;', 'return true;', (M) => M.sealRows([{ name: 'Salt Marsh', sentence: 'The Salt Marsh lies three days north', pageId: 'p-wb' }], pages).length === 1);
mutantRed('MUT2 (mutant) "On this Board" by lower case: CU2c turns red', 'liveText(boxes).some((b) => cardName(b) === name)', 'liveText(boxes).some((b) => cardName(b).toLowerCase() === name.toLowerCase())', (M) => M.onThisBoard(board(), 'varn') === true);
mutantRed('MUT3 (mutant) a place with no stated direction is guessed (put beside Varn): CU4i turns red', 'const rel = input.relations.map((x) => ({ x, st: stated(x) })).find((y) => y.st && y.st.placed === r.name && stands.has(y.st.ref));', 'const rel = input.relations.map((x) => ({ x, st: stated(x) })).find((y) => y.st && y.st.placed === r.name && stands.has(y.st.ref)) ?? { st: { placed: r.name, ref: \'Varn\', dir: \'east\' } };', (M) => plan(M, [R.tern]).waiting.length === 0);
mutantRed('MUT4 (mutant) Undo takes back every Card: CU6a turns red', 'ids.has(b.id) && !b.deletedAt', '!b.deletedAt', (M) => M.undoCards([VARN], new Set(), NOW)[0].deletedAt !== undefined);
mutantRed('MUT5 (mutant) a disagreement is ignored: CU5a turns red', 'if (dirs.size > 1 && pages.size > 1) {', 'if (false) {', (M) => M.disagreements([...REL, REL_C2]).length === 0);
mutantRed('MUT6 (mutant) several Pages start ticked: CU7b turns red', 'return ids.length === 1 ? ids : [];', 'return ids;', (M) => M.startTicks(['p-wb', 'p-c2']).length === 2);

verdict();
process.exit(fails === 0 ? 0 : 1);
