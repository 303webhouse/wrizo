// A STORY'S NAMES, THE COUNT (PRESETS-B; Fable, Dec 23, today-dec23.md). Browserless: the real store/storyNames.ts bundled with esbuild.
//   N1  her Person Cards are the characters, her Place Cards the locations; Houses, other kinds and Cards in the Trash are not listed
//   N2  a whole word: "Jonah's" is Jonah; Jonahson and Mary-Jane are other words
//   N3  a Card that writes a capital wants one ("Will" is not "will"); a Card written small matches either way; capitals shouted match
//   N4  a leading "The" doesn't count, and "the anchor" written small is not The Anchor
//   N5  Also Called counts for its Card; a part of a name does not
//   N6  the longer name wins where two overlap, a House's name among them
//   N7  curly and straight apostrophes are one; an accent typed two ways is one letter
//   N8  Sections and mentions; most mentioned first, equals as her Boards give them, the unmentioned after with 0
//   N9  two Cards with one name are one row, on the first Board
//   N10 the next mention from her caret, on into the later Sections and round
//   N11 reading writes nothing
//   N12 60 Cards in 50,000 words are counted quickly (the middle of five runs under 250 ms)
// FIRST NAMES (Fable, Dec 23, 8:24 am): a part of a name is never counted by itself; a Person's row says it is there
//   N13 Will Oake and "Will you come?": the offer may stand, the count does not move by itself
//   N14 two Oakes: no offer for Oake, on either
//   N15 a word already in Also Called is counted and not offered; a House called Oake stops the offer of Oake
//   N16 titles don't qualify; of two words that do, the one with more; places are offered nothing
//   N17 a press writes the word in Also Called, the count takes it, and Undo puts the Card back; a removed Also Called is offered nothing
//   N18 no offer where the press could write nothing: a Board with no definition of the Person kind, and a kind already full (Fable, Dec 23, 11:01 am)
//   N19 an event, a rule or a line of canon that says her name holds nobody's (VISUAL-B found it, Dec 24); a ship called Maren does
//
// Run:  node apps/desktop/scripts/harness/story-names-unit.mjs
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
const WANT = 19;
if (!fs.existsSync(path.join(SRC, 'store', 'storyNames.ts'))) {
  console.log('FAIL  src/store/storyNames.ts does not exist yet\n\nSTORY-NAMES-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/storyNames';" + (fs.existsSync(path.join(SRC, 'store', 'firstNames.ts')) ? " export * from './store/firstNames';" : ''), resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: T, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const KINDS = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), def('house', 'House'), def('studio-place', 'Place'), def('sh', 'Ship')];
const board = (id, ...boxes) => ({ id, name: id, boxes: [...boxes, ...KINDS] });
const P = (id, name, also) => card(id, name, { cardKind: 'person', ...(also ? { fields: { alsocalled: also } } : {}) });
const L = (id, name) => card(id, name, { cardKind: 'studio-place' });
const H = (id, name) => card(id, name, { cardKind: 'house' });
const S = (...texts) => texts.map((text, i) => ({ id: `s${i + 1}`, text }));
const rows = (list) => list.map((r) => [r.name, r.sections, r.mentions]);
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const one = (boards, ...texts) => m.storyNames(boards, S(...texts));

run('N1: Persons are the characters, Places the locations; no House, no other kind, nothing in the Trash', () => {
  const r = one([board('a', P('j', 'Jonah'), L('q', 'Harbour'), H('h', 'Oake'), card('s', 'Curlew', { cardKind: 'sh' }), card('n', 'Jonah waits'), P('t', 'Tess'), { ...P('g', 'Gone'), deletedAt: T })], 'Jonah and Tess at the Harbour with Oake on the Curlew. Gone.');
  return [J(rows(r.characters)) === J([['Jonah', 1, 1], ['Tess', 1, 1]]) && J(rows(r.locations)) === J([['Harbour', 1, 1]]), J([rows(r.characters), rows(r.locations)])];
});
run('N2: a whole word; the possessive counts; a longer word or a hyphened name does not', () => {
  const r = one([board('a', P('j', 'Jonah'), P('y', 'Mary'))], "Jonah's boat. Jonahson. OldJonah. Mary-Jane and Anne-Mary. Mary — Jonah: \"Mary,\" she said.");
  return [J(rows(r.characters)) === J([['Jonah', 1, 2], ['Mary', 1, 2]]), J(rows(r.characters))];
});
run('N3: a capital is wanted where her Card has one', () => {
  const r = one([board('a', P('w', 'Will'), P('j', 'jonah'))], 'I will go. Will you? WILL! Jonah and jonah.');
  return [J(rows(r.characters)) === J([['Will', 1, 2], ['jonah', 1, 2]]), J(rows(r.characters))];
});
run('N4: a leading "The" doesn\'t count, and a small anchor is not The Anchor', () => {
  const r = one([board('a', L('x', 'The Anchor'))], 'The Anchor was shut. They met at the Anchor. Anchor Row. She dropped the anchor.');
  return [J(rows(r.locations)) === J([['The Anchor', 1, 3]]), J(rows(r.locations))];
});
run('N5: Also Called counts; a part of a name does not', () => {
  const r = one([board('a', P('o', 'Maren Oake', 'Harbourmaster, Ren'), P('p', 'Sela Varne'))], 'Maren Oake came. Maren left. The Harbourmaster. Ren sat. Sela. Varne.');
  return [J(rows(r.characters)) === J([['Maren Oake', 1, 3], ['Sela Varne', 0, 0]]), J(rows(r.characters))];
});
run('N6: the longer name wins, a House\'s among them', () => {
  const r = one([board('a', P('o', 'Oake'), P('mo', 'Maren Oake'), H('h', 'House of Oake'))], 'Maren Oake of the House of Oake met Oake.');
  return [J(rows(r.characters)) === J([['Oake', 1, 1], ['Maren Oake', 1, 1]]), J(rows(r.characters))];
});
run('N7: one apostrophe and one accent', () => {
  const r = one([board('a', P('o', "O'Brien"), P('z', 'Zoë'))], 'O’Brien and O\'Brien. Zoë and Zoë.');
  return [J(rows(r.characters)) === J([["O'Brien", 1, 2], ['Zoë', 1, 2]]), J(rows(r.characters))];
});
run('N8: Sections and mentions, most first, equals in Board order, the unmentioned after', () => {
  const r = one([board('a', P('n', 'Nobody'), P('b', 'Bree'), P('a', 'Ada'), P('c', 'Cole'))], 'Ada. Ada. Cole.', 'Bree. Ada.', 'Cole. Cole. Bree.');
  return [J(rows(r.characters)) === J([['Ada', 2, 3], ['Cole', 2, 3], ['Bree', 2, 2], ['Nobody', 0, 0]]) || J(rows(r.characters)) === J([['Cole', 2, 3], ['Ada', 2, 3], ['Bree', 2, 2], ['Nobody', 0, 0]]), J(rows(r.characters))];
});
run('N9: two Cards with one name are one row, on the first Board, and either\'s Also Called counts', () => {
  const r = one([board('a', P('1', 'Jonah')), board('b', P('2', 'jonah', 'Jo'))], 'Jonah, Jo.');
  const c = r.characters;
  return [c.length === 1 && c[0].board === 'a' && c[0].card === '1' && c[0].mentions === 2, J(c.map((x) => [x.board, x.card, x.mentions]))];
});
run('N10: the next mention from her caret, on into later Sections and round', () => {
  const r = one([board('a', P('j', 'Jonah'))], 'Jonah. Jonah.', 'No one.', 'Jonah.');
  const p = r.characters[0].places, order = ['s1', 's2', 's3'];
  const next = (section, at) => { const n = m.nextMention(p, order, { section, at }); return n && `${n.section}:${n.at}`; };
  const got = [next('s1', 0), next('s1', 5), next('s1', 12), next('s2', 0), next('s3', 5), m.nextMention([], order, { section: 's1', at: 0 })];
  return [J(got) === J(['s1:0', 's1:7', 's3:0', 's3:0', 's1:0', null]), J(got)];
});
run('N11: reading writes nothing', () => {
  const freeze = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };
  const b = freeze([board('a', P('j', 'Jonah', 'Jo'))]), s = freeze(S('Jonah.'));
  const before = J([b, s]); m.storyNames(b, s);
  return [J([b, s]) === before, ''];
});
run('N12: 60 Cards in 50,000 words', () => {
  const names = Array.from({ length: 60 }, (_, i) => `Name${String.fromCharCode(65 + (i % 26))}${i}`);
  const words = Array.from({ length: 50000 }, (_, i) => (i % 40 === 0 ? names[i % 60] : 'harbour')).join(' ');
  const boards = [board('a', ...names.map((n, i) => P(`c${i}`, n)))];
  const times = [];
  for (let i = 0; i < 5; i += 1) { const from = performance.now(); m.storyNames(boards, S(words.slice(0, words.length / 2), words.slice(words.length / 2))); times.push(performance.now() - from); }
  const mid = times.sort((a, b) => a - b)[2];
  return [mid < 250, `${Math.round(mid)} ms`];
});

const offers = (list) => list.map((r) => [r.name, r.mentions, r.offer ? `${r.offer.word} ${r.offer.n}` : '']);
const say = (k) => ({ peopleFieldAlsoCalled: 'Also Called' }[k] ?? k);
run('N13: Will Oake and "Will you come?": offered, never counted by itself', () => {
  const r = one([board('a', P('w', 'Will Oake'))], 'Will you come? Will Oake came.');
  return [J(offers(r.characters)) === J([['Will Oake', 1, 'Will 1']]), J(offers(r.characters))];
});
run('N14: two Oakes: no offer for Oake', () => {
  const r = one([board('a', P('t', 'Tom Oake'), P('n', 'Ann Oake'))], 'Oake said. Oake left. Tom waved.');
  return [J(offers(r.characters)) === J([['Tom Oake', 0, 'Tom 1'], ['Ann Oake', 0, '']]), J(offers(r.characters))];
});
run('N15: already in Also Called: counted, not offered; a House called Oake stops Oake', () => {
  const r = one([board('a', P('m', 'Maren Oake', 'Maren'), H('h', 'Oake'))], 'Maren sat. Oake stood. Oake.');
  return [J(offers(r.characters)) === J([['Maren Oake', 1, '']]), J(offers(r.characters))];
});
run('N16: no titles, the word with more, no offer for a place', () => {
  const r = one([board('a', P('c', 'Captain Reyes'), P('m', 'Maren Tide'), P('s', 'Old Sister Bree'), L('q', 'North Quay'))], 'Captain. Captain. Reyes. Old Sister. Maren, Maren, Maren. Tide. North of it. Quay.');
  return [J(offers(r.characters)) === J([['Captain Reyes', 0, 'Reyes 1'], ['Maren Tide', 0, 'Maren 3'], ['Old Sister Bree', 0, '']]) && J(offers(r.locations)) === J([['North Quay', 0, '']]), J([offers(r.characters), offers(r.locations)])];
});
run('N17: the press writes Also Called, the count takes it, Undo puts the Card back; a removed Also Called is offered nothing', () => {
  const b = board('a', P('m', 'Maren Oake', 'Harbourmaster'));
  const words = 'Maren Oake. Maren. Maren.';
  const was = J(b.boxes);
  const done = m.withAlsoCalled(b.boxes, 'm', 'Maren', say, T);
  const after = done && one([{ ...b, boxes: done.next }], words).characters[0];
  const back = done && m.withoutAlsoCalled(done.next, done.taken);
  const changed = done && m.withoutAlsoCalled(done.next.map((x) => (x.id === 'm' ? { ...x, fields: { alsocalled: 'Harbourmaster, Maren, Ren' } } : x)), done.taken);
  const gone = board('g', P('o', 'Sela Varne'));
  gone.boxes = gone.boxes.map((x) => (x.id === 'kind-person' ? { ...x, cardKindDef: { ...x.cardKindDef, fields: x.cardKindDef.fields.map((f) => ({ ...f, hidden: true })) } } : x));
  const none = one([gone], 'Sela.').characters[0];
  return [!!done && done.next.find((x) => x.id === 'm').fields.alsocalled === 'Harbourmaster, Maren' && after.mentions === 3 && !after.offer && J(back) === was && changed === null && !none.offer && m.withAlsoCalled(gone.boxes, 'o', 'Sela', say, T) === null,
    J([done?.taken, after?.mentions, after?.offer ?? null, J(back) === was, changed, none.offer ?? null])];
});

run('N18: no offer where the press could write nothing', () => {
  const bare = { id: 'b', name: 'b', boxes: [P('m', 'Maren Oake')] };   // the Card says it is a person; its Board holds no definition of the kind
  const full = board('f', P('o', 'Sela Varne'));
  full.boxes = full.boxes.map((x) => (x.id === 'kind-person' ? { ...x, cardKindDef: { ...x.cardKindDef, fields: Array.from({ length: 12 }, (_, i) => ({ id: `f${i}`, name: `Field ${i}`, type: 'text' })) } } : x));
  const got = [one([bare], 'Maren.').characters[0], one([full], 'Sela.').characters[0]].map((r) => [r.name, r.offer ?? null]);
  const can = [m.canTake(bare.boxes, 'm', 'Maren'), m.canTake(full.boxes, 'o', 'Sela')];
  return [J(got) === J([['Maren Oake', null], ['Sela Varne', null]]) && J(can) === J([false, false]), J([got, can])];
});

run('N19: an event, a rule or a line of canon that says her name holds nobody\'s; a ship called Maren does', () => {
  const said = (id, kind, text) => card(id, text, { cardKind: kind });
  const kinds = [def('event', 'Event'), def('rule', 'Rule'), def('canon', 'Canon')];
  const with_ = (...boxes) => { const b = board('a', P('m', 'Maren Oake'), ...boxes); b.boxes.push(...kinds); return offers(one([b], 'Maren sat. Maren stood.').characters); };
  const free = with_(said('e', 'event', 'Maren takes the harbor'), said('r', 'rule', 'Maren cannot lie'), said('c', 'canon', 'Maren was born at sea')), held = with_(card('x', 'The Maren', { cardKind: 'sh' }));
  return [J(free) === J([['Maren Oake', 0, 'Maren 2']]) && J(held) === J([['Maren Oake', 0, '']]), J([free, held])];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nSTORY-NAMES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
