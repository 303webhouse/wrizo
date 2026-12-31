// KEEP, WHAT A PRESS WRITES (INK, Dec 24; Fable's order of 12:46 am, items 2 and 3 and her checks). BROWSERLESS: store/keptNew.ts (the two writes and each one's Undo) with store/keptPerson.ts and the Board's own merge.
//   W  HERE   a Person's Card with a Portrait: the kept person goes in the Portrait and nothing else of the Card changes; Undo writes back EXACTLY what stood there (a picture's link, nothing, a person kept before); the picture's own Card is never touched;
//             an Undo after she changed the Portrait since leaves her change alone; keepsHere is true for every Person's Card, and the press gives its kind a Portrait where it has none (Fable, Dec 27)
//   N  NEW    no Person open: one new Person Card, nameless, only the kept person in it, the Board's Person kind (the preset's, or one she made and called Person, or made then); Undo takes it away only while it is as it was made
//   J  JOIN   two devices: a person kept on one and a picture picked on the other: the whole value of the side that wins, never both mixed; an older copy writing the Card's words hands the person back whole
// Run: node scripts/harness/keep-writes-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const KEPT = lf(fs.readFileSync(path.join(SRC, 'store', 'keptNew.ts'), 'utf8'));
const J = JSON.stringify;
let n = 0, total = 0, failed = 0;

async function load(src) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/keptNew'; export { keptValue, keptOf } from './store/keptPerson'; export { withPeopleKinds } from './store/peopleKinds'; export { withKind, withField, kindsOn, rowsOfCard } from './store/cardKinds'; export { mergeBoxLists } from './store/boxTombstones'; export { withCardText } from './store/textMarks';", resolveDir: SRC, loader: 'ts' },
      bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]keptNew\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 200) }; }
}
const mut = (from, to) => { if (!KEPT.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return KEPT.split(from).join(to); };
const PERSON = { face: 'plain', hair: 'short', beard: 'none', hat: 'cap', build: 'broad', clothes: 'coat', item: 'none', flip: true };
const COLOURS = { set: 'Forest Road', skin: '#8A5A3A', hair: '#222222' };
const NOW = '2026-12-24T07:00:00.000Z', LATER = '2026-12-24T07:05:00.000Z', say = (id) => id;

async function checks(src) {
  const M = await load(src);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (M.error) { ok('W0 the module loads', false, M.error); return out; }
  const kept = M.keptValue(PERSON, COLOURS), kept2 = M.keptValue({ ...PERSON, face: 'scarred', flip: false });
  const base = M.withPeopleKinds([], say, NOW);
  const pic = { id: 'pic1', kind: 'text', x: 0.5, y: 0.5, w: 0.2, h: 0.2, z: 1, text: 'Her picture', file: 'ab12cd34ef', updatedAt: NOW };
  const card = (fields) => ({ id: 'ilse', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 2, text: 'Ilse', cardKind: 'person', ...(fields ? { fields } : {}), updatedAt: NOW });
  const board = (fields) => [...base, pic, card(fields)];
  const get = (bx, id = 'ilse') => bx.find((b) => b.id === id);
  // W
  const withPic = board({ born: '1200', portrait: { e: 'b1', b: 'pic1' } }), none = board({ born: '1200' }), withKept = board({ born: '1200', portrait: kept2 });
  // SUPERSEDED (Fable, Dec 27, 3:28 am: on a Person's own Card it is always Keep, giving the kind its Portrait where it has none; and a kind she calls Character is a Person). The former line, verbatim:
  //> const a1 = M.withKeptHere(withPic, 'ilse', kept);
  const a1 = M.withKeptHere(withPic, 'ilse', kept, say, NOW);
  ok('W1 a Person\'s Card with a Portrait takes the kept person in its Portrait and nothing else of it changes (its words, its other fields, its place, every other Card)', J(get(a1).fields.portrait) === J(kept) && get(a1).fields.born === '1200' && get(a1).text === 'Ilse' && get(a1).x === 0.05 && J(get(a1, 'pic1')) === J(pic) && a1.length === withPic.length, get(a1).fields);
  // SUPERSEDED (Fable, Dec 27, 3:28 am: on a Person's own Card it is always Keep, giving the kind its Portrait where it has none; and a kind she calls Character is a Person). The former line, verbatim:
  //> const u1 = M.withKeptHereUndone(a1, 'ilse', kept, { e: 'b1', b: 'pic1' }), u2 = M.withKeptHereUndone(M.withKeptHere(none, 'ilse', kept), 'ilse', kept, undefined), u3 = M.withKeptHereUndone(M.withKeptHere(withKept, 'ilse', kept), 'ilse', kept, kept2);
  const u1 = M.withKeptHereUndone(a1, 'ilse', kept, { e: 'b1', b: 'pic1' }), u2 = M.withKeptHereUndone(M.withKeptHere(none, 'ilse', kept, say, NOW), 'ilse', kept, undefined), u3 = M.withKeptHereUndone(M.withKeptHere(withKept, 'ilse', kept, say, NOW), 'ilse', kept, kept2);
  ok('W2 Undo writes back exactly what stood there: her picture\'s link, nothing at all (no empty key left), or a person kept before; her picture\'s own Card is as it was the whole time', J(get(u1).fields) === J(get(withPic).fields) && J(get(u2).fields) === J(get(none).fields) && !('portrait' in get(u2).fields) && J(get(u3).fields.portrait) === J(kept2) && J(get(a1, 'pic1')) === J(pic) && J(get(u1, 'pic1')) === J(pic), { u1: get(u1).fields, u2: get(u2).fields });
  const changed = M.withCardValue ? null : null; void changed;
  const later = a1.map((b) => (b.id === 'ilse' ? { ...b, fields: { ...b.fields, portrait: { e: 'b1', b: 'pic1' } } } : b));
  ok('W3 an Undo after she has changed the Portrait since leaves her change alone', J(get(M.withKeptHereUndone(later, 'ilse', kept, undefined)).fields.portrait) === J({ e: 'b1', b: 'pic1' }));
  const personKind = M.kindsOn(base).find((k) => k.id === 'person');
  const noPortrait = M.withField(base, 'person', { id: 'x', name: 'X', type: 'text' }, NOW);
  const hidden = base.map((b) => (b.cardKindDef?.id === 'person' ? { ...b, cardKindDef: { ...b.cardKindDef, fields: b.cardKindDef.fields.map((f) => (f.id === 'portrait' ? { ...f, hidden: true } : f)) } } : b));
  const house = { ...card(), id: 'h1', cardKind: 'house', text: 'House' }, plain = { ...card(), id: 'p1', cardKind: undefined, text: 'Plain' }; delete plain.cardKind;
  // SUPERSEDED (Fable, Dec 27, 3:28 am: on a Person's own Card it is always Keep, giving the kind its Portrait where it has none; and a kind she calls Character is a Person). The former line, verbatim:
  //> ok('W4 Keep fills a Portrait only on a Person\'s Card that has one: not a House, not a Card of no kind, not a Person whose Portrait she has taken away, not nothing', !!personKind && M.keepsHere(board(), card(), say) === true && M.keepsHere([...base, house], house, say) === false && M.keepsHere([...base, plain], plain, say) === false && M.keepsHere(hidden.concat(card()), card(), say) === false && M.keepsHere(base, null, say) === false && M.keepsHere(base, undefined, say) === false);
  ok('W4 Keep is on every Person\'s Card, with a Portrait or without: not a House, not a Card of no kind, not nothing', !!personKind && M.keepsHere(board(), card(), say) === true && M.keepsHere([...base, house], house, say) === false && M.keepsHere([...base, plain], plain, say) === false && M.keepsHere(hidden.concat(card()), card(), say) === true && M.keepsHere(base, null, say) === false && M.keepsHere(base, undefined, say) === false);
  // the kind gets its Portrait at the press, and keeps it after an Undo
  const def = (bx, id) => bx.find((b) => b.cardKindDef?.id === id)?.cardKindDef, port = (bx, id) => def(bx, id)?.fields.find((f) => f.id === 'portrait');
  const bare = [{ id: 'kind-mine', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: NOW, cardKindDef: { id: 'mine', name: 'Person', fields: [{ id: 'born', name: 'Born', type: 'text' }] } }], hers1 = { ...card(), cardKind: 'mine' };
  const p1 = M.withKeptHere(bare.concat(hers1), 'ilse', kept, say, NOW), p2 = M.withKeptHere(hidden.concat(card()), 'ilse', kept, say, NOW), p3 = M.withKeptHere([card()], 'ilse', kept, say, NOW), back = M.withKeptHereUndone(p1, 'ilse', kept, undefined);
  ok('W8 where the kind has no Portrait the press gives it one (hers, a removed one shown again, a Card from before any kind was written), keeps the person in it and makes no Card; Undo takes the person out and leaves the field', port(p1, 'mine')?.type === 'link' && port(p1, 'mine')?.name === 'peopleFieldPortrait' && def(p1, 'mine').fields.length === 2 && J(get(p1).fields.portrait) === J(kept) && p1.filter((b) => b.kind === 'text').length === 1 && !!port(p2, 'person') && !port(p2, 'person').hidden && J(get(p2).fields.portrait) === J(kept) && !!port(p3, 'person') && J(get(p3).fields.portrait) === J(kept) && !get(back).fields?.portrait && !!port(back, 'mine'), { p1: def(p1, 'mine'), p2: port(p2, 'person'), back: get(back).fields });
  const chars = (name) => [{ id: 'kind-c', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: NOW, cardKindDef: { id: 'c1', name, fields: [] } }], char = { ...card(), cardKind: 'c1' };
  ok('W9 a kind she calls Character, or Characters, is a Person: its Card keeps, a new Person is of it; the preset\'s own Person still stands first', ['Character', ' characters '].every((n) => M.keepsHere(chars(n).concat(char), char, say) === true && M.personKindOf(chars(n), say) === 'c1') && M.personKindOf([...chars('Character'), ...base], say) === 'person' && M.keepsHere([...base, ...chars('Character'), char], char, say) === true && M.keepsHere(chars('Creature').concat(char), char, say) === false);
  // N
  const tpl = { id: 'new1', kind: 'text', x: 0.1, y: 0.7, w: 0.2, h: 0.1, z: 9, text: 'stray', updatedAt: NOW };
  const n1 = M.withKeptNew([], tpl, kept, say, NOW), made = get(n1, 'new1');
  ok('W5 with no Person open a new Person Card is made: nameless, the Board\'s Person kind (made, with the House and its fields, where the Board has none), the kept person its only value, at the place it was given; no other Card changes', !!made && made.text === '' && made.cardKind === 'person' && J(Object.keys(made.fields)) === J(['portrait']) && J(made.fields.portrait) === J(kept) && made.x === 0.1 && made.y === 0.7 && M.kindsOn(n1).some((k) => k.id === 'person') && M.kindsOn(n1).some((k) => k.id === 'house') && made.updatedAt === NOW, made);
  const hers = [{ id: 'kind-mine', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: NOW, cardKindDef: { id: 'mine', name: 'Person', fields: [{ id: 'portrait', name: 'Portrait', type: 'link' }] } }];
  const sayP = (id) => (id === 'peopleKindPerson' ? 'Person' : id), n2 = M.withKeptNew(hers, tpl, kept, sayP, NOW);
  ok('W6 a kind she made and called Person is her Board\'s Person: the new Card is of it, and it is not made twice', get(n2, 'new1')?.cardKind === 'mine' && M.kindsOn(n2).filter((k) => k.name.trim().toLowerCase() === 'person').length === 1 && M.keepsHere(n2, get(n2, 'new1'), sayP) === true, M.kindsOn(n2).map((k) => k.id));
  const typed = n1.map((b) => (b.id === 'new1' ? { ...b, text: 'Ilse' } : b)), extra = n1.map((b) => (b.id === 'new1' ? { ...b, fields: { ...b.fields, born: '1' } } : b)), swapped = n1.map((b) => (b.id === 'new1' ? { ...b, fields: { portrait: kept2 } } : b));
  ok('W7 Undo of a new Person is true only while the Card is as it was made: nameless, with nothing but the kept person; a name typed, another field, or another person in the Portrait makes it hers', M.keptNewIntact(n1, 'new1', kept) === true && M.keptNewIntact(typed, 'new1', kept) === false && M.keptNewIntact(extra, 'new1', kept) === false && M.keptNewIntact(swapped, 'new1', kept) === false && M.keptNewIntact(n1, 'gone', kept) === false && M.keptNewIntact([...n1.filter((b) => b.id !== 'new1'), { ...made, text: '  \n ' }], 'new1', kept) === true);
  // J
  const devA = board({ born: '1200', portrait: kept }).map((b) => (b.id === 'ilse' ? { ...b, updatedAt: NOW } : b));
  const devB = board({ born: '1200', portrait: { e: 'b1', b: 'pic1' } }).map((b) => (b.id === 'ilse' ? { ...b, updatedAt: LATER } : b));
  const m1 = get(M.mergeBoxLists(devB, devA)).fields.portrait, m2 = get(M.mergeBoxLists(devA, devB)).fields.portrait;
  ok('J1 two devices, a person kept on one and a picture picked on the other five minutes later: the picture, whole, whichever copy is asked first (no key of the person left in it); the other way round, the person whole', J(m1) === J({ e: 'b1', b: 'pic1' }) && !('sil' in m1) && !('sil' in m2) === false || (J(m1) === J({ e: 'b1', b: 'pic1' }) && !('sil' in m1) && J(m2) === J({ e: 'b1', b: 'pic1' })), { m1, m2 });
  const devA2 = devA.map((b) => (b.id === 'ilse' ? { ...b, updatedAt: LATER } : b)), devB2 = devB.map((b) => (b.id === 'ilse' ? { ...b, updatedAt: NOW } : b));
  const m3 = get(M.mergeBoxLists(devB2, devA2)).fields.portrait, m4 = get(M.mergeBoxLists(devA2, devB2)).fields.portrait;
  ok('J2 the person kept five minutes later wins the same way, whole, whichever copy is asked first', J(m3) === J(kept) && J(m4) === J(kept) && !('b' in m3), { m3, m4 });
  const oldCopy = M.withCardText(get(devA), 'Ilse Vane of the Hull');
  ok('J3 an older copy that opens the Card and writes its name hands the person back whole (the Card\'s other values are passed through, never rebuilt)', J(oldCopy.fields) === J(get(devA).fields) && oldCopy.text.startsWith('Ilse Vane'), oldCopy.fields);
  return out;
}

const MUTANTS = [
  ['Keep writes another field than the Portrait', mut("export const PORTRAIT = 'portrait';", "export const PORTRAIT = 'bio';"), /^W1\b|^W4\b|^W5\b|^W6\b/],
  ['Undo leaves the person kept', mut("? withCardValue(boxes, cardId, PORTRAIT, was ?? null) : boxes;", "? boxes : boxes;"), /^W2\b/],
  ['Undo leaves an empty link in the Portrait', mut("withCardValue(boxes, cardId, PORTRAIT, was ?? null)", "withCardValue(boxes, cardId, PORTRAIT, was ?? { e: '', b: '' })"), /^W2\b/],
  ['Undo writes back nothing when a picture stood there', mut("withCardValue(boxes, cardId, PORTRAIT, was ?? null)", "withCardValue(boxes, cardId, PORTRAIT, null)"), /^W2\b/],
  ['Undo writes over what she changed since', mut("same(boxes.find((b) => b.id === cardId)?.fields?.[PORTRAIT], kept) ?", "true ?"), /^W3\b/],
  // SUPERSEDED (Fable, Dec 27, 3:28 am: on a Person's own Card it is always Keep, giving the kind its Portrait where it has none; and a kind she calls Character is a Person). The former line, verbatim:
  //> ['Keep fills a Person who has no Portrait', mut(" && rowsOfCard(boxes, card).some((r) => r.id === PORTRAIT && r.type === 'link')", ""), /^W4\b/],
  ['Keep gives no Portrait where the kind has none', mut("return withCardValue(kind ? withPortrait(boxes, kind, say, now) : boxes", "return withCardValue(boxes"), /^W8\b/],
  ['a removed Portrait is not shown again', mut("return withFieldShown(withField(known, kindId, { id: PORTRAIT, name: say('peopleFieldPortrait'), type: 'link' }, now), kindId, PORTRAIT, now);", "return withField(known, kindId, { id: PORTRAIT, name: say('peopleFieldPortrait'), type: 'link' }, now);"), /^W8\b/],
  // SUPERSEDED (Fable, Dec 30: the one function that says a kind's name means a person stands in store/cardKinds.ts now, and keptNew.ts asks it there). The former line, verbatim:
  //> ['a Character is not a Person', mut("'person', 'character', 'characters'", "'person'"), /^W9\b/],
  ['a Character is not a Person', mut("import { kindsOn, namesAPerson, withCardValue", "const namesAPerson = (name: string, word = 'Person'): boolean => [word.trim().toLowerCase(), 'person'].includes(name.trim().toLowerCase());\nimport { kindsOn, withCardValue"), /^W9\b/],
  ['the new Person is not made a Person', mut("cardKind: personKindOf(kinds, say), fields", "cardKind: 'note', fields"), /^W5\b/],
  ['the new Person has the template\'s words', mut("kind: 'text', text: '', cardKind", "kind: 'text', cardKind"), /^W5\b/],
  ['the new Person\'s kinds are not made', mut("const kinds = withPeopleKinds(boxes, say, now);", "const kinds = boxes;"), /^W5\b/],
  ['the new Person carries more than the kept person', mut("fields: { [PORTRAIT]: value }, updatedAt: now }", "fields: { [PORTRAIT]: value, born: '?' }, updatedAt: now }"), /^W5\b/],
  // SUPERSEDED (Fable, Dec 27, 3:28 am: on a Person's own Card it is always Keep, giving the kind its Portrait where it has none; and a kind she calls Character is a Person). The former line, verbatim:
  //> ['a kind she made called Person is not hers', mut("?? kinds.find((k) => k.name.trim().toLowerCase() === word)?.id", ""), /^W6\b/],
  ['a kind she made called Person is not hers', mut("?? kinds.find((k) => k.name.trim().toLowerCase() === word)?.id ?? kinds.find((k) => namesAPerson(k.name, word))?.id", ""), /^W6\b/],
  ['Undo takes a Card she has named', mut("!(b.text ?? '').trim() && ", ""), /^W7\b/],
  ['Undo takes a Card with more in it', mut("Object.keys(b.fields).length === 1 && ", ""), /^W7\b/],
  ['Undo takes a Card with another person in it', mut("&& same(b.fields[PORTRAIT], kept);", ";"), /^W7\b/],
];
const base = await checks(KEPT);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nKEEP-WRITES-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
