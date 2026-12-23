// THE PLACE KIND AND "ALSO CALLED", THE BOARD'S OWN LIST (PRESETS-B; Fable, Dec 22; Nick, 8:16 pm: "I say yes to the Place Card and Also Called"; place-card-brief-dec22.md sections 2 and 3).
// Browserless: the real store/peopleKinds.ts, store/studioFind.ts and store/peoplePickers.ts bundled with esbuild.
//   PL1  "Places" on a Board makes one kind, Find Places' own (studio-place): Also Called, Picture, Size, Condition, Terrain, Weather, History, and no Card; pressed again, the same list
//   PL2  Find Places first: "Places" adds only what is missing, From and Where kept, a field she renamed keeps her name (brief case 12)
//   PL3  "Places" first: Find Places adds From and Where and nothing else changes
//   PL4  a kind she made herself and called Place counts as hers: only what is missing is added, a field of hers by the same name is not doubled, and there is no second kind
//   PL5  a field she removed is not put back
//   PL6  Also Called is the Person's first field; a Board that had the kind gets it the next time People and Houses is pressed, and only then; a House has none; removed, it stays removed
//   PL8  Find Places uses a kind she made and called Place, by cardNames' rule for the same name: its Cards wear hers, From and Where join it, no second kind, and waiting and placed Cards are still seen (Fable, Dec 22, 10:13 pm)
//   PL7  a saved Board preset keeps these ids; a House's Seat lists a Place made here, and the Place's Picture is a picture field
// Run:  node apps/desktop/scripts/harness/place-card-unit.mjs
import { createRequire } from 'node:module';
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
const WANT = 8;
const res = await build({
  stdin: { contents: "export * from './store/peopleKinds'; export { withPlaceKind, planCards, waitingCards, holdsPlaced } from './store/studioFind'; export { picturesOn, placesOn, isPictureField } from './store/peoplePickers'; export { kindsOn, withKind, withField, withoutField, renameField } from './store/cardKinds';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const WORDS = { peopleKindPerson: 'Person', peopleKindHouse: 'House', placeKind: 'Place', peopleFieldAlsoCalled: 'Also Called', cardFieldPicture: 'Picture', placeFieldSize: 'Size', placeFieldCondition: 'Condition', placeFieldTerrain: 'Terrain', placeFieldWeather: 'Weather', peopleFieldHistory: 'History' };
const say = (k) => WORDS[k] ?? k;
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: T, ...extra });
const fields = (boxes, kind) => (m.kindsOn(boxes).find((k) => k.id === kind)?.fields ?? []).filter((f) => !f.hidden).map((f) => [f.id, f.name]);
const places = (boxes) => m.kindsOn(boxes).filter((k) => k.id === 'studio-place' || k.name.trim().toLowerCase() === 'place');
const SEVEN = [['alsocalled', 'Also Called'], ['picture', 'Picture'], ['size', 'Size'], ['condition', 'Condition'], ['terrain', 'Terrain'], ['weather', 'Weather'], ['history', 'History']];
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, `threw: ${e && e.message}`); } };

run('PL1: one kind, Find Places’ own, with the seven fields and no Card; pressed again, the same list', () => {
  const start = [card('a', 'Varn')];
  const one = m.withPlaces(start, say, T), two = m.withPlaces(one, say, T);
  const def = m.kindsOn(one).find((k) => k.id === 'studio-place');
  const to = def?.fields.filter((f) => f.type === 'link').map((f) => [f.id, f.to ?? null]);
  return [places(one).length === 1 && def?.name === 'Place' && J(fields(one, 'studio-place')) === J(SEVEN) && one.filter((b) => b.kind === 'text').length === 1 && two === one && J(to) === J([['picture', null], ['history', 'page']]), J({ f: fields(one, 'studio-place'), to })];
});

run('PL2: after Find Places, "Places" adds only what is missing; a renamed field keeps her name', () => {
  let b = m.withPlaceKind([], T);
  b = [...b];
  b = m.renameField(b, 'studio-place', 'studio-from', 'Found In', T);
  const after = m.withPlaces(b, say, T);
  return [places(after).length === 1 && J(fields(after, 'studio-place')) === J([['studio-from', 'Found In'], ['studio-where', 'Where'], ...SEVEN]), J(fields(after, 'studio-place'))];
});

run('PL3: after "Places", Find Places adds From and Where and changes nothing else', () => {
  const b = m.withPlaces([card('a', 'Varn')], say, T);
  const added = m.withPlaceKind(b, T);
  const after = [...b.filter((x) => !added.some((y) => y.id === x.id)), ...added];
  return [places(after).length === 1 && J(fields(after, 'studio-place')) === J([...SEVEN, ['studio-from', 'From'], ['studio-where', 'Where']]), J(fields(after, 'studio-place'))];
});

run('PL4: her own kind called Place counts as hers: only the missing fields, her Size not doubled, no second kind', () => {
  let b = m.withKind([], { id: 'k-hers', name: 'place' }, T);
  b = m.withField(b, 'k-hers', { id: 'f-size', name: 'Size', type: 'text' }, T);
  const after = m.withPlaces(b, say, T);
  return [places(after).length === 1 && places(after)[0].id === 'k-hers' && J(fields(after, 'k-hers')) === J([['f-size', 'Size'], ...SEVEN.filter((f) => f[0] !== 'size')]), J(fields(after, 'k-hers'))];
});

run('PL5: a field she removed is not put back', () => {
  const b = m.withoutField(m.withPlaces([], say, T), 'studio-place', 'weather', T);
  const after = m.withPlaces(b, say, T);
  return [J(fields(after, 'studio-place')) === J(SEVEN.filter((f) => f[0] !== 'weather')), J(fields(after, 'studio-place'))];
});

run('PL6: Also Called first on a Person; an older Board gets it at the next press; a House has none; removed stays removed', () => {
  const fresh = m.withPeopleKinds([], say, T);
  // a Board that got the kind before Also Called: the same, without the field
  const older = m.kindsOn(fresh).length ? fresh.map((x) => (x.cardKindDef?.id === 'person' ? { ...x, cardKindDef: { ...x.cardKindDef, fields: x.cardKindDef.fields.filter((f) => f.id !== 'alsocalled') } } : x)) : fresh;
  const next = m.withPeopleKinds(older, say, T), again = m.withPeopleKinds(next, say, T);
  const removed = m.withPeopleKinds(m.withoutField(next, 'person', 'alsocalled', T), say, T);
  return [fields(fresh, 'person')[0]?.[0] === 'alsocalled' && fields(older, 'person')[0]?.[0] !== 'alsocalled' && fields(next, 'person')[0]?.[0] === 'alsocalled' && fields(next, 'person').length === fields(fresh, 'person').length
    && again === next && !fields(next, 'house').some((f) => f[0] === 'alsocalled') && !fields(removed, 'person').some((f) => f[0] === 'alsocalled'), J({ fresh: fields(fresh, 'person'), next: fields(next, 'person') })];
});

run('PL7: a saved preset keeps these ids; a Seat lists this Place; its Picture is a picture field', () => {
  const b = [card('v', 'Varn', { cardKind: 'studio-place' }), ...m.withPlaces([], say, T)];
  const ids = ['alsocalled', 'picture', 'size', 'condition', 'terrain', 'weather', 'history'].every((f) => m.PEOPLE_FIELD_IDS.has(f)) && m.PEOPLE_KIND_IDS.has('studio-place');
  return [ids && J(m.placesOn(b, '').map((x) => x.id)) === J(['v']) && m.isPictureField('picture'), J({ ids, seat: m.placesOn(b, '').map((x) => x.id) })];
});

run('PL8: Find Places uses the kind she called Place: its Cards wear it, From and Where join it, no second kind', () => {
  const hers = m.withField(m.withKind([], { id: 'k-hers', name: 'The Place' }, T), 'k-hers', { id: 'f-mood', name: 'Mood', type: 'text' }, T);
  const added = m.withPlaceKind(hers, T);
  const board = [...hers.filter((x) => !added.some((y) => y.id === x.id)), ...added];
  let n = 0;
  const got = m.planCards({ rows: [{ name: 'Varn', sentence: 'Varn is old.', pageId: 'p1' }], held: board, relations: [], now: T, newId: () => `n${(n += 1)}`, titleOf: (i) => i });
  const after = [...board, ...got.cards];
  return [places(board).length === 1 && places(board)[0].id === 'k-hers' && J(fields(board, 'k-hers')) === J([['f-mood', 'Mood'], ['studio-from', 'From'], ['studio-where', 'Where']]) && got.cards.length === 1 && got.cards[0].cardKind === 'k-hers'
    && (m.waitingCards(after).length + (m.holdsPlaced(after) ? 1 : 0)) === 1, J({ kinds: places(board).map((k) => k.id), card: got.cards[0]?.cardKind, fields: fields(board, 'k-hers') })];
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPLACE-CARD-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPLACE-CARD-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
