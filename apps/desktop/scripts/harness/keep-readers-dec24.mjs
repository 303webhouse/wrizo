// KEEP: EVERY READER OF A CARD'S VALUES PASSES A KEPT PERSON BY (INK, Dec 24; Fable's order of 12:46 am, item 4: "None of them reads, counts, writes out or sends a word of a kept person"). BROWSERLESS.
// The method: one Board is drawn twice, with a Person whose Portrait is a kept person and with the same Person with no Portrait at all; each reader is asked of both and must answer THE SAME, to the letter.
// The control is the form it must not have: the same person kept as WORDS in the Portrait (a string): the readers must tell them apart (the harness is red there), so that it can see a leak at all.
//   R1 Names (cardNames.namedCards)         R2 the table of Cards (cardTable.tableOf)           R3 what the Continuity Check sends (continuityRead.planRead, sentOf)
//   R4 the World room's People (worldRoom.peopleRows)   R5 the family chart (peopleChart.peopleChart)     R6 Story Bible, its counts and its Names (storyBible.storyBible, kindedCards)
//   R7 the reader of a Card's own picture (the portrait is found only as a link to a picture Card on this Board)   R8 search reads only what is words (searchFind's words)   R9 older copy: the value is kept whole through the Card's own writes
//   K  the saved form: exactly the seven names, the colours and the way she faces; nothing else; read back the same; a value that is not a kept person, an unknown version, or names that are not names, is no person (and is left whole)
// Run: node scripts/harness/keep-readers-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const read = (...p) => lf(fs.readFileSync(path.join(SRC, ...p), 'utf8'));
const FILES = { kept: ['store', 'keptPerson.ts'], table: ['store', 'cardTable.ts'], cont: ['store', 'continuityRead.ts'], names: ['store', 'cardNames.ts'], world: ['store', 'worldRoom.ts'], chart: ['store', 'peopleChart.ts'], bible: ['store', 'storyBible.ts'], find: ['reorg', 'search', 'searchFind.ts'], fields: ['reorg', 'CardFields.tsx'] };
const SRCS = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, read(...f)]));
const J = JSON.stringify;
let n = 0, total = 0, failed = 0;

async function load(over = {}) {
  try {
    const res = await esbuild.build({
      stdin: { contents: "export { startView, tableOf } from './store/cardTable'; export { planRead, sentOf } from './store/continuityRead'; export { namedCards } from './store/cardNames'; export { peopleRows } from './store/worldRoom'; export { peopleChart } from './store/peopleChart'; export { storyBible, kindedCards } from './store/storyBible'; export { keptValue, keptOf, isKept, KEPT_VERSION } from './store/keptPerson'; export { rowsOfCard, withCardValue, kindsOn } from './store/cardKinds'; export { withPeopleKinds } from './store/peopleKinds';", resolveDir: SRC, loader: 'ts' },
      bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', define: { 'import.meta.env': '{}' },
      plugins: [{ name: 'over', setup(b) { for (const [k, f] of [['kept', /store[\\/]keptPerson\.ts$/], ['table', /store[\\/]cardTable\.ts$/], ['cont', /store[\\/]continuityRead\.ts$/], ['names', /store[\\/]cardNames\.ts$/], ['world', /store[\\/]worldRoom\.ts$/], ['chart', /store[\\/]peopleChart\.ts$/], ['bible', /store[\\/]storyBible\.ts$/]]) b.onLoad({ filter: f }, () => ({ contents: over[k] ?? SRCS[k], loader: 'ts' })); } }],
    });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 200) }; }
}
const mut = (k, from, to) => { if (!SRCS[k].includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return SRCS[k].split(from).join(to); };

const PERSON = { face: 'plain', hair: 'short', beard: 'none', hat: 'cap', build: 'broad', clothes: 'coat', item: 'none', flip: true };
const COLOURS = { set: 'Forest Road', skin: '#8A5A3A', hair: '#222222' };
const BOARD = 'board-1';

async function checks(over = {}) {
  const M = await load(over);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (M.error) { ok('R0 the modules load', false, M.error); return out; }
  const say = (id) => id, NOW = '2026-12-24T07:00:00.000Z';
  const base = M.withPeopleKinds([], say, NOW);
  const card = (id, text, fields, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.2, h: 0.1, z: 1, text, cardKind: 'person', ...(fields ? { fields } : {}), updatedAt: NOW });
  const house = { id: 'h1', kind: 'text', x: 0.5, y: 0.05, w: 0.2, h: 0.1, z: 2, text: 'House Vane', cardKind: 'house', updatedAt: NOW };
  const mk = (portrait) => [...base, card('ilse', 'Ilse Vane', { born: '1200', alsocalled: 'Brother Ilse', house: { e: BOARD, b: 'h1' }, ...(portrait === undefined ? {} : { portrait }) }, 0.05), card('tomas', 'Tomas Vane', { parent: { e: BOARD, b: 'ilse' }, born: '1230' }, 0.3), house];
  const kept = M.keptValue(PERSON, COLOURS), words = 'face plain hair short hat cap build broad clothes coat';
  const A = mk(kept), B = mk(undefined), C = mk(words);
  const boards = (bx) => [{ id: BOARD, name: 'People', boxes: bx }];
  const readers = {
    'R1 Names': (bx) => M.namedCards(boards(bx)).map((c) => [c.board, c.card.id, c.name, c.also]),
    'R2 the table of Cards': (bx) => M.tableOf(bx, { ...M.startView(bx), kind: 'person' }, { nameOf: (c) => (c.text ?? '').split('\n')[0], link: (v) => ({ name: v.b ?? '', gone: !v.b }), kindWord: 'Kind' }),
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> 'R3 what the Continuity Check sends': (bx) => { const p = M.planRead(boards(bx), [{ id: 's1', text: 'Ilse Vane walked home.' }], () => 'A Page');   // (a caller that names any link to a Page: the guard is what keeps a kept person out)
    'R3 what the Continuity Check sends': (bx) => { const p = M.planRead(boards(bx), [{ id: 's1', text: 'Ilse Vane walked home.' }], () => 'Page');   // (a caller that names any link to a Page: the guard is what keeps a kept person out)
 return [p, M.sentOf(p)]; },
    'R4 the World room, People': (bx) => M.peopleRows({ id: BOARD, name: 'People', boxes: bx }, boards(bx)),
    'R5 the family chart': (bx) => M.peopleChart(bx, BOARD),
    'R6 Story Bible, its counts and Names': (bx) => [M.storyBible(boards(bx), { characters: [{ name: 'Ilse Vane', scenes: [{ no: 1 }] }], locations: [] }), M.kindedCards(boards(bx)[0]).map((c) => [c.name, c.kind, c.also])],
  };
  const same = {}, ctl = {};
  for (const [name, fn] of Object.entries(readers)) {
    let a, b, c; try { a = J(fn(A)); b = J(fn(B)); c = J(fn(C)); } catch (e) { ok(name + ' (runs)', false, String(e.message).slice(0, 160)); continue; }
    // SUCCESSOR (Fable, Dec 24). Since the faces (PRESETS-B) the World room's People and Story Bible hand the kept person on, under one key, to be drawn beside her name. With that key set aside they answer the same,
    // and what it holds is her kept value, whole. The old two lines, verbatim:
    //> same[name] = a === b; ctl[name] = c !== b;
    //> ok(`${name} answers the same with a kept person and with no Portrait`, a === b, a === b ? undefined : { kept: a.slice(0, 300), none: b.slice(0, 300) });
    const draws = /^R[46]\b/.test(name), drawn = [];
    if (draws) a = JSON.stringify(JSON.parse(a), (k, v) => { if (k !== 'kept') return v; drawn.push(v); return undefined; });
    const whole = !draws || (drawn.length > 0 && drawn.every((v) => J(v) === J(kept)));
    same[name] = a === b && whole; ctl[name] = c !== b;
    ok(`${name} answers the same with a kept person and with no Portrait${draws ? ', but for the person herself, handed on whole to be drawn' : ''}`, same[name], same[name] ? undefined : { whole, kept: a.slice(0, 300), none: b.slice(0, 300) });
  }
  ok('R0 the control (the person kept as words in the Portrait) is told from no Portrait by readers R1 to R6: the harness can see a leak', ['R2 the table of Cards', 'R3 what the Continuity Check sends'].every((k) => ctl[k]) && Object.values(ctl).filter(Boolean).length >= 2, ctl);
  const pic = (bx) => M.rowsOfCard(bx, bx.find((b) => b.id === 'ilse')).find((r) => r.id === 'portrait')?.value;
  const picOf = (v) => (v && typeof v === 'object' && v.e === BOARD && v.b ? 'a picture' : null);
  ok('R7 a kept person is not found as a picture on any Board (a link to a picture Card needs a Board and a Card: e is empty and there is no b)', picOf(pic(A)) === null && picOf({ e: BOARD, b: 'x' }) === 'a picture' && pic(A).e === '' && pic(A).b === undefined);
  const src = (k) => over[k] ?? SRCS[k];
  ok('R10 a Card\'s Portrait row says "Kept" for a kept person and never the dash of a Board that is not there (the Table\'s cell is blank: R2)', /isKept\(row\.value\) \? \{ name: t\('diceSilKept'\), gone: false \} : linkTarget\(boxes, row\.value, boardId\)/.test(src('fields')));
  ok('R8 search reads only what is words: a Card\'s values enter its search as strings and nothing else', /typeof r\.value === 'string'/.test(SRCS.find) && !/sil|keptOf|isKept/.test(SRCS.find));
  // (INK, Dec 25: People in 3D left the app.) A Card may still hold a person once kept in 3D (`p3`): nothing draws her, every reader passes her by as it does no Portrait, and her value stays whole.
  const once = { e: '', p3: { v: 1, n: [3, 1, 4, 1, 5] } }, D = mk(once), odd = [], sansKept = (x) => J(JSON.parse(J(x), (k, v) => (k === 'kept' ? undefined : v)));
  for (const [name, fn] of Object.entries(readers)) {
    try { if (sansKept(fn(D)) !== sansKept(fn(B))) odd.push(name); } catch (e) { odd.push(`${name}: ${String(e.message).slice(0, 80)}`); }
  }
  const after = M.withCardValue(D, 'ilse', 'born', '1201').find((x) => x.id === 'ilse').fields.portrait;
  ok('R11 a person once kept in 3D is still a kept person, with no silhouette to draw: every reader answers as with no Portrait, and her value stays whole', M.isKept(once) && M.keptOf(once) === null && odd.length === 0 && J(after) === J(once), { odd, after });
  // older copy: any write of another field of the Card, a join of two copies, leaves the kept value whole
  const w1 = M.withCardValue(A, 'ilse', 'born', '1201'), v1 = w1.find((b) => b.id === 'ilse').fields.portrait;
  ok('R9 an older copy writing another field of the Card leaves the kept value whole, key for key (it is passed through, never rebuilt)', J(v1) === J(kept) && J(w1.find((b) => b.id === 'ilse').fields.born) === '"1201"');
  // K
  const p2 = M.keptOf(kept), nk = Object.keys(kept.sil).sort().join(), wantKeys = ['beard', 'build', 'clothes', 'colours', 'face', 'flip', 'hair', 'hat', 'item', 'v'].join();
  ok('K1 the saved form is exactly { e: "", sil: { v: 1, the seven names, flip, colours: { set, skin, hair } } }: nothing else (no picture, no seed, no line, no count, no history); e is the empty string', kept.e === '' && Object.keys(kept).sort().join() === 'e,sil' && nk === wantKeys && kept.sil.v === 1 && J(Object.keys(kept.sil.colours).sort()) === J(['hair', 'set', 'skin']), { nk });
  ok('K2 read back it is the same person: the seven names, the way she faces and her three colours (the set\'s name, the skin, the hair)', !!p2 && J(p2) === J({ ...PERSON, colours: COLOURS }), { p2 });
  const black = M.keptValue({ face: 'plain', hair: 'none', beard: 'none', hat: 'none', build: 'slim', clothes: 'body', item: 'none' });
  ok('K3 a person kept in black has no colours and no flip in her value, and none comes back', !('colours' in black.sil) && !('flip' in black.sil) && !!M.keptOf(black) && !('colours' in M.keptOf(black)) && !('flip' in M.keptOf(black)));
  const ugly = [null, undefined, 'a', 3, {}, { e: '' }, { e: '', sil: null }, { e: '', sil: { ...kept.sil, v: 2 } }, { e: '', sil: { ...kept.sil, face: '' } }, { e: '', sil: { ...kept.sil, hair: 7 } }, { e: '', sil: { ...kept.sil, face: 'x'.repeat(41) } }, { e: BOARD, b: 'x' }];
  ok('K4 a value that is not a kept person, a version this copy does not know, or a part that is not a name, is no person; and a link to a picture is not a kept person either', ugly.every((v) => M.keptOf(v) === null) && J(ugly.map((v) => M.keptOf(v) === null)) !== '' && M.isKept({ e: '', sil: { v: 2 } }) === true && M.isKept({ e: BOARD, b: 'x' }) === false && M.isKept('words') === false && M.isKept(null) === false);
  const dirty = M.keptValue({ ...PERSON, picture: 'x', seed: 4, colours: { main: '#112233' } }, { set: 'Forest Road', skin: '#123456', hair: 'javascript:1', main: '#334455' });
  const dirty2 = M.keptValue(PERSON, { set: '', skin: '#123456', hair: '#654321' }), dirty3 = M.keptValue(PERSON, { set: 'x'.repeat(41), skin: '#123456', hair: '#654321' });
  ok('K5 nothing but her seven names, her way and three colours can be saved: an extra key, a seed, the nine colours, a colour that is not one, or a set with no name never goes in (a person with any of these wrong is kept in black)', !('picture' in dirty.sil) && !('seed' in dirty.sil) && !('colours' in dirty.sil) && !('colours' in dirty2.sil) && !('colours' in dirty3.sil) && J(Object.keys(kept.sil.colours)) === J(['set', 'skin', 'hair']), { c: dirty.sil.colours });
  return out;
}

const MUTANTS = [
  ['the Portrait row says the dash for a kept person', { fields: mut('fields', "isKept(row.value) ? { name: t('diceSilKept'), gone: false } : linkTarget", "false ? { name: t('diceSilKept'), gone: false } : linkTarget") }, /^R10\b/],
  ['the table has no guard for a kept person', { table: mut('table', "    if (isKept(value)) return null;", "") }, /^R2\b/],
  ['the Continuity Check has no guard for a kept person', { cont: mut('cont', "    if (isKept(v)) continue;", "") }, /^R3\b/],
  ['a kept person is saved with a Board in its e (a link to somewhere)', { kept: mut('kept', "return { e: '', sil };", "return { e: 'board-1', sil };") }, /^K1\b|^R7\b/],
  ['a kept person is saved with a picture\'s Card in it', { kept: mut('kept', "return { e: '', sil };", "return { e: '', b: 'x', sil };") }, /^K1\b|^R7\b/],
  ['a kept person carries a seed', { kept: mut('kept', "const sil: Record<string, unknown> = { v: KEPT_VERSION };", "const sil: Record<string, unknown> = { v: KEPT_VERSION, seed: 4 };") }, /^K1\b/],
  ['her way is not saved', { kept: mut('kept', "if (p.flip) sil.flip = true;", "") }, /^K1\b|^K2\b/],
  ['her colours are not saved', { kept: mut('kept', "sil.colours = { set: colours.set, skin: colours.skin, hair: colours.hair };", "") }, /^K1\b|^K2\b/],
  ['a person kept in black is given colours', { kept: mut('kept', "if (colours && validSet", "colours ??= { set: 'Forest Road', skin: '#000000', hair: '#000000' }; if (colours && validSet") }, /^K3\b/],
  ['her set is saved as nine colours', { kept: mut('kept', "sil.colours = { set: colours.set, skin: colours.skin, hair: colours.hair };", "sil.colours = { set: colours.set, skin: colours.skin, hair: colours.hair, main: '#000000', second: '#000000', trim: '#000000', leather: '#000000', metal: '#000000', item: '#000000', hat: '#000000' };") }, /^K1\b|^K2\b/],
  ['a colour that is not a colour is saved', { kept: mut('kept', "HEX.test(colours.hair)", "true") }, /^K5\b/],
  ['a set with no name is saved', { kept: mut('kept', "validSet(colours.set) && ", "") }, /^K5\b/],
  ['any version is read', { kept: mut('kept', "if (s.v !== KEPT_VERSION) return null;", "") }, /^K4\b/],
  ['a part that is not a name is read', { kept: mut('kept', "if (typeof x !== 'string' || !x || x.length > 40) return null;", "if (typeof x !== 'string') return null;") }, /^K4\b/],
  // parked (INK, Dec 24, People in 3D: a kept person may be `p3` as well as `sil`):
  // ['a link to a picture is read as a kept person', { kept: mut('kept', "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && typeof (v as { sil?: unknown }).sil === 'object' && (v as { sil?: unknown }).sil !== null;", "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object';") }, /^K4\b/],
  // parked (INK, Dec 27: a kept person may be a `face` as well, Faces), the old line verbatim:
  // ['a link to a picture is read as a kept person', { kept: mut('kept', "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && (held((v as { sil?: unknown }).sil) || held((v as { p3?: unknown }).p3));", "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object';") }, /^K4\b/],
  // SUCCESSOR (Fable, Jan 1, 2027: a picture or a drawing of her own on a person is passed by as a kept person is; store/ownPicture.ts). The old line, verbatim:
  //> ['a link to a picture is read as a kept person', { kept: mut('kept', "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && (held((v as { sil?: unknown }).sil) || held((v as { face?: unknown }).face) || held((v as { p3?: unknown }).p3));", "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object';") }, /^K4\b/],
  ['a link to a picture is read as a kept person', { kept: mut('kept', "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && (held((v as { sil?: unknown }).sil) || held((v as { face?: unknown }).face) || held((v as { p3?: unknown }).p3) || isOwnPicture(v));", "export const isKept = (v: unknown): boolean => !!v && typeof v === 'object';") }, /^K4\b/],
  ['a person once kept in 3D is no longer a kept person', { kept: mut('kept', " || held((v as { p3?: unknown }).p3)", "") }, /^R11\b/],
  ['the table\'s guard lets a kept person through as words',{ table: mut('table', "if (isKept(value)) return null;", "if (isKept(value)) return { text: 'face plain', key: 'face plain' };") }, /^R2\b/],
  ['the Continuity Check sends a kept person\'s names', { cont: mut('cont', "if (isKept(v)) continue;", "if (isKept(v)) { lines.push(`${f.name}: ${Object.values((v as { sil: object }).sil).join(' ')}`); continue; }") }, /^R3\b/],
  ['Names read a kept person\'s names as Also Called', { names: mut('names', "if (typeof v !== 'string') continue;", "if (typeof v === 'object' && v && 'sil' in v) { out.push(String((v as { sil: { face: string } }).sil.face)); continue; }\n    if (typeof v !== 'string') continue;") }, /^R1\b/],
];

const base = await checks();
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, over, re] of MUTANTS) {
  const res = await checks(over).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nKEEP-READERS-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
