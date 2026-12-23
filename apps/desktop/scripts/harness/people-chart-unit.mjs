// PEOPLE, HOUSES AND THE FAMILY CHART, THE ARITHMETIC (PRESETS-B; Fable, Dec 22, 12:05 pm; studio-people-brief-dec22.md Part A). Browserless: the real store/peopleChart.ts bundled with esbuild. No screen.
//   H1  parents stand above children; partners stand side by side
//   H2  every line comes from a link she set, and says which Card and field hold it; no link, no line
//   H3  the chart follows links, never names: two people with one name are two, and changing every Card's words changes nothing
//   H4  everyone with no parent link is in "No Parent Yet"; a Card with no link at all is in no row
//   H5  a loop is returned as a loop; its people leave the rows, and a child of one stands where a founder would (Fable, Dec 22, 12:50 pm)
//   H6  a partner set on one Card only still joins the two; set on both it is one line; two who cannot share a row keep their rows and stay joined
//   H7  a Card in the Trash, gone for good or on another Board leaves a gap that says which
//   H8  the preset's fields are read by their ids (renamed or not); a field she made counts by its name; a removed field and typed words draw nothing
//   H9  Houses with their people; an empty House is listed; a House is never a person
//   H10 someone with two partners stands between them; a parent with no parents stands just above their own child
//   H11 reading writes nothing, and reads the same twice
//   H13 everyone with no House is listed for "No House Yet"; a House itself never is (the chart's Houses view; Nick's defaults, Dec 22)
//   H14 a House's people stand by the number in Born, and as the Cards are where it has none
//   H15 along a row: each child stands centred under their parents' line, parents over their children, nobody overlaps, a row shifts only to make room (Fable, Dec 22, 5:32 pm)
//   H12 500 people in under 50 ms (the middle of seven runs)
//
// Run:  node apps/desktop/scripts/harness/people-chart-unit.mjs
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
const WANT = 15;

if (!fs.existsSync(path.join(SRC, 'store', 'peopleChart.ts'))) {
  console.log('FAIL  src/store/peopleChart.ts does not exist yet\n\nPEOPLE-CHART-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({
  stdin: { contents: "export * from './store/peopleChart';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const HERE = 'board-1';
const T = '2026-04-01T00:00:00.000Z';
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const link = (id, name, to, extra = {}) => ({ id, name, type: 'link', to, ...extra });
const PERSON = def('person', 'Person', [link('parent', 'Parent', 'person'), link('parent2', 'Other Parent', 'person'), link('partner', 'Partner', 'person'), link('house', 'House', 'house'), { id: 'born', name: 'Born', type: 'text' }]);
const HOUSE = def('house', 'House', [{ id: 'seat', name: 'Seat', type: 'text' }]);
const to = (id, board = HERE) => ({ e: board, b: id });
const card = (id, kind, fields = {}, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text: `Name of ${id}`, updatedAt: T, ...(kind ? { cardKind: kind } : {}), ...(Object.keys(fields).length ? { fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v])) } : {}), ...extra });
/** a Person: { parent: 'id', parent2: 'id', partner: 'id', house: 'id' } */
const P = (id, links = {}, extra = {}) => card(id, 'person', Object.fromEntries(Object.entries(links).map(([k, v]) => [k, to(v)])), extra);
const chart = (cards, defs = [PERSON, HOUSE]) => m.peopleChart([...cards, ...defs], HERE);
const names = (c) => c.rows.map((row) => row.map((g) => g.map((s) => s.card).join('+')));
const rowOf = (c, id) => c.rows.findIndex((row) => row.some((g) => g.some((s) => s.card === id)));
const seats = (c) => c.rows.flat(2);
const sorted = (a) => [...a].sort();
const lineSet = (c) => sorted(c.lines.map((l) => `${l.kind}:${l.from}>${l.to}`));
const side = (c, a, b) => c.rows.some((row) => row.some((g) => { const i = g.findIndex((s) => s.card === a), k = g.findIndex((s) => s.card === b); return i >= 0 && k >= 0 && Math.abs(i - k) === 1; }));
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, `threw: ${e && e.message}`); } };

// a family: two grandparents, their two children, one married, and that couple's two children
const FAMILY = [
  P('ana', { partner: 'ben' }), P('ben'),
  P('cal', { parent: 'ana', parent2: 'ben', partner: 'eli' }), P('dot', { parent: 'ana', parent2: 'ben' }),
  P('eli'),
  P('fay', { parent: 'cal', parent2: 'eli' }), P('gus', { parent: 'cal', parent2: 'eli' }),
];

run('H1: parents stand above children and partners side by side: three rows, the two couples together', () => {
  const c = chart(FAMILY);
  const want = [['ana+ben'], ['cal+eli', 'dot'], ['fay', 'gus']];
  return [J(names(c)) === J(want), J(names(c))];
});

run('H2: every line comes from a link she set and names the Card and field that hold it; a Card with no link has no line', () => {
  const c = chart([...FAMILY, P('stranger')]);
  const traced = c.lines.every((l) => l.set.length > 0 && l.set.every((s) => {
    const v = FAMILY.find((x) => x.id === s.card)?.fields?.[s.field];
    return !!v && (l.kind === 'parent' ? s.card === l.to && v.b === l.from : [l.from, l.to].includes(s.card) && [l.from, l.to].includes(v.b) && v.b !== s.card);
  }));
  const want = sorted(['partner:ana>ben', 'parent:ana>cal', 'parent:ben>cal', 'parent:ana>dot', 'parent:ben>dot', 'partner:cal>eli', 'parent:cal>fay', 'parent:eli>fay', 'parent:cal>gus', 'parent:eli>gus']);
  return [traced && J(lineSet(c)) === J(want) && !seats(c).some((s) => s.card === 'stranger'), J(lineSet(c))];
});

run('H3: two people with one name are two people, and changing every Card\'s words changes nothing', () => {
  const twins = [P('a', {}, { text: 'Mira' }), P('b', {}, { text: 'Mira' }), P('c', { parent: 'a' }, { text: 'Mira' }), P('d', { parent: 'b' }, { text: 'Mira' })];
  const c = chart(twins);
  const renamed = chart(twins.map((x, i) => ({ ...x, text: `Other ${i}` })));
  return [seats(c).length === 4 && J(lineSet(c)) === J(['parent:a>c', 'parent:b>d']) && J(c) === J(renamed), J(names(c))];
});

run('H4: everyone with no parent link is in No Parent Yet, founders too; a Card with no link at all stands in no row', () => {
  const c = chart([...FAMILY, P('solo'), P('word', {}, { fields: { born: '312' } })]);
  return [J(c.noParent) === J(['ana', 'ben', 'eli', 'solo', 'word']) && rowOf(c, 'solo') === -1 && rowOf(c, 'word') === -1 && rowOf(c, 'ana') === 0, J(c.noParent)];
});

run('H5: a loop is returned as a loop and its people leave the rows; a child of one stands where a founder would; the lines that touch them are marked; one who is their own parent, and three in a ring, too', () => {
  const two = chart([P('a', { parent: 'b' }), P('b', { parent: 'a' }), P('kid', { parent: 'b' }), P('g'), P('p', { parent: 'g' }), P('gkid', { parent: 'p', parent2: 'a' }), P('only', { parent: 'a' }), P('under', { parent: 'only' })]);
  const self = chart([P('s', { parent: 's' })]);
  const ring = chart([P('x', { parent: 'y' }), P('y', { parent: 'z' }), P('z', { parent: 'x', partner: 'w' }), P('w')]);
  // a loop member's lost other parent holds no place of its own
  const lost = chart([P('a', { parent: 'b', parent2: 'never-was' }), P('b', { parent: 'a' })]);
  const touching = (c, ids) => c.lines.filter((l) => ids.includes(l.from) || ids.includes(l.to));
  const pass = J(two.loops.map(sorted)) === J([['a', 'b']]) && rowOf(two, 'a') === -1 && rowOf(two, 'b') === -1
    && rowOf(two, 'kid') === 0 && rowOf(two, 'only') === 0 && rowOf(two, 'under') === 1 && rowOf(two, 'g') === 0 && rowOf(two, 'p') === 1 && rowOf(two, 'gkid') === 2
    && touching(two, ['a', 'b']).length === 5 && touching(two, ['a', 'b']).every((l) => l.loop) && two.lines.filter((l) => l.loop).length === 5 && J(two.noParent) === J(['g'])
    && J(self.loops) === J([['s']]) && self.rows.length === 0 && self.noParent.length === 0
    && J(ring.loops.map(sorted)) === J([['x', 'y', 'z']]) && J(names(ring)) === J([['w']]) && ring.lines.every((l) => l.loop)
    && J(lost.loops.map(sorted)) === J([['a', 'b']]) && lost.rows.length === 0;
  return [pass, J({ two: names(two), marked: two.lines.filter((l) => l.loop).length, ring: names(ring), lost: names(lost) })];
});

run('H6: a partner set on one Card only joins the two; set on both it is one line with two sources; an ancestor as partner keeps both rows and the line', () => {
  const one = chart([P('a'), P('b', { partner: 'a' })]);
  const both = chart([P('a', { partner: 'b' }), P('b', { partner: 'a' })]);
  const across = chart([P('old', { partner: 'young' }), P('mid', { parent: 'old' }), P('young', { parent: 'mid' })]);
  const al = across.lines.find((l) => l.kind === 'partner');
  const pass = side(one, 'a', 'b') && one.lines.length === 1 && both.lines.length === 1 && both.lines[0].set.length === 2 && side(both, 'a', 'b')
    && rowOf(across, 'old') === 0 && rowOf(across, 'mid') === 1 && rowOf(across, 'young') === 2 && al?.across === true && across.loops.length === 0;
  return [pass, J({ one: names(one), across: names(across), al })];
});

run('H7: a parent or partner in the Trash, gone for good, or on another Board leaves a gap that says which; siblings share it; the chart still stands', () => {
  const cards = [
    P('trashed', { parent: 'root' }, { deletedAt: T }), { id: 'purged', kind: 'text', x: 0, y: 0, w: 0, h: 0, z: 0, purgedAt: T }, P('root'),
    P('k1', { parent: 'trashed', parent2: 'purged' }), P('k2', { parent: 'trashed' }), P('k3', { partner: 'never-was' }),
    card('k4', 'person', { parent: to('k1', 'board-2') }),
  ];
  const c = chart(cards);
  const gap = (id) => seats(c).filter((s) => s.card === id).map((s) => s.gap);
  const pass = J(gap('trashed')) === J(['trash']) && J(gap('purged')) === J(['gone']) && J(gap('never-was')) === J(['gone']) && J(gap('k1').map(String).sort()) === J(['elsewhere', 'undefined'])
    && rowOf(c, 'trashed') === 0 && rowOf(c, 'purged') === 0 && rowOf(c, 'k2') === 1 && rowOf(c, 'k4') === 1 && side(c, 'k3', 'never-was') && c.lines.filter((l) => l.kind === 'parent').length === 4
    && !seats(c).some((s) => s.card === 'root') && J(c.noParent) === J(['root', 'k3']);
  return [pass, J({ rows: c.rows, noParent: c.noParent })];
});

run('H8: the preset\'s fields are read by id even renamed; a field she made counts by its name in any case; a removed field and typed words draw nothing', () => {
  const renamed = def('person', 'Folk', [link('parent', 'Sire', 'person'), link('partner', 'Sworn To', 'person'), link('gone', 'Parent', 'person', { hidden: true })]);
  const own = def('k9', 'Character', [link('f1', '  other PARENT ', 'k9'), link('f2', 'Partner', 'k9'), link('f3', 'Mentor', 'k9'), { id: 'f4', name: 'Parent', type: 'text' }]);
  const c = chart([
    card('a', 'person'), card('b', 'person', { parent: to('a') }), card('c', 'person', { gone: to('a') }),
    card('d', 'k9'), card('e', 'k9', { f1: to('d') }), card('f', 'k9', { f3: to('d'), f4: 'd' }), card('g', 'k9', { f2: to('e') }),
  ], [renamed, own]);
  // her own names that a plain lookup would trip on
  const odd = def('k8', 'Thing', [link('constructor', 'Constructor', 'k8'), link('f9', 'toString', 'k8')]);
  const none = chart([card('t', 'k8'), card('u', 'k8', { constructor: to('t'), f9: to('t') })], [odd]);
  return [J(lineSet(c)) === J(sorted(['parent:a>b', 'parent:d>e', 'partner:e>g'])) && none.lines.length === 0 && none.rows.length === 0 && none.noParent.length === 0, J({ lines: lineSet(c), none: none.lines })];
});

run('H9: Houses with their people, an empty House listed, a lost one marked; a House is never a person, even with a Parent field of its own', () => {
  const branch = def('house', 'House', [link('h-parent', 'Parent', 'house')]);
  const c = chart([
    card('stone', 'house'), card('reed', 'house', { 'h-parent': to('stone') }), card('ash', 'house', {}, { deletedAt: T }),
    P('a', { house: 'stone' }), P('b', { house: 'stone', parent: 'a' }), P('c', { house: 'ash' }), P('d'),
  ], [PERSON, branch]);
  const h = c.houses.map((x) => `${x.card}${x.gap ? `(${x.gap})` : ''}:${x.people.join(',')}`);
  // one trashed Card named both as a parent and as a House keeps its gap in the row
  const mixed = chart([card('old', 'house', {}, { deletedAt: T }), P('a', { parent: 'old' }), P('b', { house: 'old' })]);
  const kept = seats(mixed).find((s) => s.card === 'old');
  return [J(h) === J(['stone:a,b', 'reed:', 'ash(trash):c']) && J(lineSet(c)) === J(['parent:a>b']) && !c.noParent.includes('stone') && !c.noParent.includes('reed')
    && kept?.gap === 'trash' && rowOf(mixed, 'old') === 0 && rowOf(mixed, 'a') === 1, J({ h, mixed: mixed.rows })];
});

run('H10: someone with two partners stands between them; a parent with no parents of their own stands just above their child', () => {
  const two = chart([P('p1', { partner: 'x' }), P('p2', { partner: 'x' }), P('x')]);
  const deep = chart([P('g'), P('f', { parent: 'g' }), P('s', { parent: 'f' }), P('lone'), P('t', { parent: 's', parent2: 'lone' })]);
  return [side(two, 'p1', 'x') && side(two, 'x', 'p2') && rowOf(deep, 'lone') === rowOf(deep, 't') - 1 && rowOf(deep, 'g') === 0 && deep.rows.every((r) => r.length > 0), J({ two: names(two), deep: names(deep) })];
});

run('H11: reading writes nothing, and reads the same twice', () => {
  const all = [...FAMILY, PERSON, HOUSE];
  const before = J(all);
  Object.freeze(all); for (const b of all) { Object.freeze(b); if (b.fields) Object.freeze(b.fields); }
  const first = J(m.peopleChart(all, HERE));
  return [J(all) === before && first === J(m.peopleChart(all, HERE)), ''];
});

run('H12: 500 people, five generations in couples, ten Houses, are worked out in under 50 ms (the middle of seven runs); a line 500 generations long does not fail', () => {
  const many = [];
  for (let i = 0; i < 10; i += 1) many.push(card(`h${i}`, 'house'));
  for (let g = 0; g < 5; g += 1) for (let i = 0; i < 100; i += 1) {
    const links = { house: `h${i % 10}` };
    if (g > 0) { links.parent = `p${g - 1}-${i - (i % 2)}`; links.parent2 = `p${g - 1}-${i - (i % 2) + 1}`; }
    if (i % 2 === 0) links.partner = `p${g}-${i + 1}`;
    many.push(P(`p${g}-${i}`, links));
  }
  const all = [...many, PERSON, HOUSE];
  const times = [];
  let c;
  for (let k = 0; k < 7; k += 1) { const t = performance.now(); c = m.peopleChart(all, HERE); times.push(performance.now() - t); }
  const mid = [...times].sort((a, b) => a - b)[3];
  const line = chart(Array.from({ length: 500 }, (_, i) => P(`n${i}`, i ? { parent: `n${i - 1}` } : {})));
  const pass = seats(c).length === 500 && c.rows.length === 5 && c.houses.length === 10 && line.rows.length === 500 && mid < 50;
  return [pass, `middle ${mid.toFixed(1)} ms of ${times.map((t) => t.toFixed(0)).join(' ')}; rows ${c.rows.length}, seats ${seats(c).length}`];
});

run('H13: everyone with no House is listed for "No House Yet", in Card order; a lost House still counts as one; a House never', () => {
  const c = chart([card('oake', 'house'), card('ash', 'house', {}, { deletedAt: T }), P('a', { house: 'oake' }), P('b'), P('c', { house: 'ash' }), P('d', { parent: 'b' })]);
  return [J(c.noHouse) === J(['b', 'd']), J(c.noHouse)];
});

run('H14: a House\'s people stand by the number in Born; where it has none, as the Cards are', () => {
  const born = { a: 'Ledger 391', b: 'the flood year', c: '358', d: undefined, e: 'Ledger 361' };
  const got = m.byBorn(['a', 'b', 'c', 'd', 'e'], (id) => born[id]);
  return [J(got) === J(['c', 'e', 'a', 'b', 'd']), J(got)];
});

run('H15: children centred under their parents\u2019 line, parents over their children, no overlap, a row shifts only to make room', () => {
  const c = chart([P('ansel'), P('hesper', { partner: 'tam' }), P('tam'), P('dob', { parent: 'ansel', partner: 'sela' }), P('sela', { parent: 'hesper', parent2: 'tam' }),
    P('maren', { parent: 'hesper', parent2: 'tam' }), P('jory', { parent: 'hesper', parent2: 'tam' }), P('pip', { parent: 'dob', parent2: 'sela' }),
    P('lone', { partner: 'mate' }), P('mate'), P('kid', { parent: 'lone' })]);
  const size = { box: 300, mate: 176, gap: 200 };
  const at = m.placeRows(c.rows, c.lines, size);
  const mid = (k) => at.x.get(k) + size.box / 2;
  const mean = (...ks) => ks.reduce((n, k) => n + mid(k), 0) / ks.length;
  const off = { pip: Math.abs(mid('pip') - mean('dob', 'sela')), oake: Math.abs(mean('hesper', 'tam') - mean('sela', 'maren', 'jory')), ansel: Math.abs(mid('ansel') - mid('dob')), kid: Math.abs(mid('kid') - mid('lone')) };
  const clear = c.rows.every((row) => { const spans = row.map((g) => [Math.min(...g.map((q) => at.x.get(q.key))), Math.max(...g.map((q) => at.x.get(q.key))) + size.box]); return spans.every((s2, i) => !i || s2[0] >= spans[i - 1][1] + size.gap - 0.5); });
  const lefts = [...at.x.values()];
  const good = off.pip <= 1 && off.oake <= 1 && off.ansel <= 1 && off.kid <= 1 && clear && Math.abs(Math.min(...lefts)) < 0.5 && Math.abs(at.width - (Math.max(...lefts) + size.box)) < 0.5 && at.width <= 3600;
  return [good, J({ off, clear, width: at.width, x: [...at.x] })];
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPEOPLE-CHART-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPEOPLE-CHART-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
