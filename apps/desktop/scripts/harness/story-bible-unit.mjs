// STORY BIBLE, THE LIST (PRESETS-B; Fable, Dec 22; place-card-brief-dec22.md section 4, with STUDIO's cases). Browserless: the real store/storyBible.ts bundled with esbuild. The names come in the shape
// SCRIPT's store/scriptNames.ts gives ({ characters: [{ name, scenes }], locations: [...] }). No screen reads this yet.
//   B1  her Person Cards: those in this script first, by their scenes, with the count; the rest after, with no number (case 1)
//   B2  "The Quay" counts QUAY; HARBOURMASTER counts for the Card that lists it under Also Called; MAREN is not Maren Oake and VARNE is not Varn (cases 3 to 6)
//   B3  a Card counts each scene once, however many of its names are in it
//   B4  two Cards with one name are two rows, each with its Board, and marked as twins (case 7)
//   B5  by kind: Places are the locations, Houses stand only when she has one, a Card with no kind or another kind is not listed; a Card in the Trash is not listed
//   B6  a row carries her words under the name and the picture the Card holds; reading writes nothing
//   B7  400 Cards and a long script are worked out quickly (the middle of seven runs under 50 ms)
//   B8  + makes its Card on the first Board that holds that kind, this script's own first; none, and there is no Board yet (cases 9 and 10)
//   B9  the new Card is her name and nothing else, on a Board given the kind's fields, below what stands there; a Board that is a map keeps a place waiting under Not Placed Yet
//   B10 a cue that is one word of a Card's name (JORY, and Jory Oake) is offered, "+ JORY", with no count of its own (Fable, Dec 23, 8:24 am); the screen brings the row up into the list
//   B11 no offer where another Card holds the word (two Oakes, a House called Oake), for a title, or where the word is already Also Called
//
// Run:  node apps/desktop/scripts/harness/story-bible-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 11;
if (!fs.existsSync(path.join(SRC, 'store', 'storyBible.ts'))) {
  console.log('FAIL  src/store/storyBible.ts does not exist yet\n\nSTORY-BIBLE-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/storyBible'; export { waitingCards } from './store/studioFind';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: T, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const KINDS = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'portrait', name: 'Portrait', type: 'link' }]), def('house', 'House'), def('studio-place', 'Place'), def('sh', 'Ship')];
const board = (id, name, ...boxes) => ({ id, name, boxes: [...boxes, ...KINDS] });
const scenes = (...n) => n.map((no) => ({ no }));
const names = (characters, locations = []) => ({ characters: characters.map(([name, ...n]) => ({ name, scenes: scenes(...n) })), locations: locations.map(([name, ...n]) => ({ name, scenes: scenes(...n) })) });
const P = (id, name, extra = {}) => card(id, name, { cardKind: 'person', ...extra });
const rows = (list) => list.map((r) => [r.card, r.scenes]);
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };

run('B1: those in this script first, by scenes, with the count; the rest after, with no number', () => {
  const b = m.storyBible([board('a', 'People', P('o', 'Osse'), P('x', 'Ansel'), P('mara', 'Mara'), P('j', 'Jory'), P('z', 'Zed'))], names([['MARA', 1, 2, 3], ['JORY', 2, 3], ['OSSE', 4]]));
  return [J(rows(b.characters)) === J([['mara', 3], ['j', 2], ['o', 1]]) && J(rows(b.otherCharacters)) === J([['x', null], ['z', null]]), J({ in: rows(b.characters), rest: rows(b.otherCharacters) })];
});

run('B2: "The Quay" counts QUAY; Also Called counts; MAREN is not Maren Oake, VARNE not Varn', () => {
  const boards = [board('a', 'People', P('maren', 'Maren Oake'), P('harb', 'Ser Odren', { fields: { alsocalled: 'Harbourmaster' } }), card('quay', 'The Quay', { cardKind: 'studio-place' }), card('varn', 'Varn', { cardKind: 'studio-place' }))];
  const b = m.storyBible(boards, names([['HARBOURMASTER', 1], ['MAREN', 2]], [['QUAY', 3], ['VARNE', 4]]));
  return [J(rows(b.characters)) === J([['harb', 1]]) && J(rows(b.otherCharacters)) === J([['maren', null]]) && J(rows(b.locations)) === J([['quay', 1]]) && J(rows(b.otherLocations)) === J([['varn', null]])
    && J(b.characters[0].as) === J(['HARBOURMASTER']) && b.locations[0].as.length === 0, J([rows(b.characters), rows(b.locations), rows(b.otherLocations)])];
});

run('B3: a scene counts once for a Card, however many of its names are in it', () => {
  const b = m.storyBible([board('a', 'People', P('m', 'Maren', { fields: { alsocalled: 'Harbourmaster' } }))], names([['MAREN', 1, 2], ['HARBOURMASTER', 2, 3]]));
  return [J(rows(b.characters)) === J([['m', 3]]), J(rows(b.characters))];
});

run('B4: two Cards with one name are two rows, each with its Board, marked twins', () => {
  const b = m.storyBible([board('a', 'People', P('t1', 'Tam Oake')), board('b', 'The Ford', P('t2', 'Tam Oake'))], names([['TAM OAKE', 1]]));
  return [J(b.characters.map((r) => [r.card, r.boardName, r.twin, r.scenes])) === J([['t1', 'People', true, 1], ['t2', 'The Ford', true, 1]]), J(b.characters)];
});

run('B5: Places are the locations; Houses only when she has one; other kinds, no kind and the Trash are not listed', () => {
  const b = m.storyBible([board('a', 'All', P('p', 'Ilse'), card('h', 'Oake', { cardKind: 'house' }), card('pl', 'Varn', { cardKind: 'studio-place' }), card('s', 'The Gull', { cardKind: 'sh' }), card('n', 'A note'), P('gone', 'Old', { deletedAt: T }))], names([]));
  const none = m.storyBible([board('a', 'All', P('p', 'Ilse'))], names([]));
  return [J(rows(b.otherCharacters)) === J([['p', null]]) && J(rows(b.otherLocations)) === J([['pl', null]]) && J(rows(b.houses)) === J([['h', null]]) && none.houses.length === 0 && b.characters.length === 0, J(b)];
});

run('B6: her words under the name, the picture the Card holds, and nothing written', () => {
  const boards = [board('a', 'People', P('m', 'Mara\nCounts every hull twice.\nHas never once been wrong.', { fields: { portrait: { e: 'a', b: 'ph' } } }), card('ph', 'At the harbour', { file: 'file:abc' }))];
  const before = J(boards);
  const b = m.storyBible(boards, names([['MARA', 1]]));
  const r = b.characters[0];
  return [r.name === 'Mara' && r.words === 'Counts every hull twice. Has never once been wrong.' && r.picture === 'file:abc' && J(boards) === before, J(r)];
});

run('B7: 400 Cards and a long script, quickly', () => {
  const cards = Array.from({ length: 400 }, (_, i) => P(`p${i}`, `Person ${i}`));
  const who = Array.from({ length: 120 }, (_, i) => [`PERSON ${i * 2}`, ...Array.from({ length: 8 }, (_, k) => k * 7 + i)]);
  const boards = [board('a', 'People', ...cards)];
  const times = Array.from({ length: 7 }, () => { const t = performance.now(); m.storyBible(boards, names(who)); return performance.now() - t; }).sort((a, b) => a - b);
  return [times[3] < 50, `middle ${times[3].toFixed(1)} ms`];
});

run('B8: the Board for a new Card: one that holds the kind, the script\'s own first; none, and there is none', () => {
  const bare = { id: 'bare', name: 'Ideas', boxes: [card('n', 'A note')] };
  const kindOnly = { id: 'k', name: 'People', boxes: [def('person', 'Person')] };
  const withOne = { id: 'w', name: 'Cast', boxes: [P('p', 'Ada')] };
  const hers = { id: 'h', name: 'Where', boxes: [def('mine', 'Place'), card('q', 'Quay', { cardKind: 'mine' })] };
  const got = [m.boardFor('person', [bare, withOne]), m.boardFor('person', [kindOnly, withOne]), m.boardFor('place', [bare, hers]), m.boardFor('place', [bare, withOne]), m.boardFor('person', [])];
  return [J(got) === J(['w', 'k', 'h', null, null]), J(got)];
});

run('B9: the new Card is her name only, with the kind\'s fields on its Board; on a map a place waits', () => {
  const say = (k) => ({ placeKind: 'Place' }[k] ?? k);
  const empty = m.withNewCard([], { kind: 'place', name: 'Varn', say, now: T, id: 'new1', waits: false });
  const had = [card('a', 'Ada', { cardKind: 'person', y: 0.4, h: 0.2 }), ...KINDS];
  const next = m.withNewCard(had, { kind: 'person', name: 'Osse', say, now: T, id: 'new2', waits: false });
  const waiting = m.withNewCard([], { kind: 'place', name: 'Varn', say, now: T, id: 'new3', waits: true });
  const cards = (list) => list.filter((b) => b.kind === 'text');
  const one = cards(empty)[0]; const made = cards(next).find((c) => c.id === 'new2'); const w = cards(waiting)[0];
  return [cards(empty).length === 1 && one.text === 'Varn' && one.cardKind === 'studio-place' && !one.fields
    && made.text === 'Osse' && made.cardKind === 'person' && made.y > 0.6 && !made.fields && had.filter((b) => b.kind === 'text').every((b) => next.includes(b))
    && w.fields?.['studio-where'] === 'Not placed yet' && m.waitingCards(waiting).length === 1 && m.waitingCards(empty).length === 0, J([one, made, w])];
});

const offered = (list) => list.map((r) => [r.card, r.scenes, r.offer ? `${r.offer.cue} ${r.offer.word} ${r.offer.n}` : '']);
run('B10: a cue that is one word of her name is offered, and nothing is counted by it', () => {
  const b = m.storyBible([board('a', 'People', P('mara', 'Mara'), P('j', 'Jory Oake'), P('z', 'Zed'))], names([['MARA', 1], ['JORY', 2, 3]]));
  return [J(offered(b.characters)) === J([['mara', 1, '']]) && J(offered(b.otherCharacters)) === J([['j', null, 'JORY Jory 2'], ['z', null, '']]), J([offered(b.characters), offered(b.otherCharacters)])];
});
run('B11: no offer where another Card holds the word, for a title, or where it is already Also Called', () => {
  const b = m.storyBible([board('a', 'People', P('t', 'Tom Oake'), P('n', 'Ann Oake'), card('h', 'Reyes', { cardKind: 'house' }), P('c', 'Captain Reyes'), P('j', 'Jory Vane', { fields: { alsocalled: 'Jory' } }))], names([['OAKE', 1], ['CAPTAIN', 2], ['REYES', 3], ['JORY', 4]]));
  const all = [...b.characters, ...b.otherCharacters];
  return [all.every((r) => !r.offer) && b.characters.some((r) => r.card === 'j' && r.scenes === 1), J(offered(all))];
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nSTORY-BIBLE-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSTORY-BIBLE-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
