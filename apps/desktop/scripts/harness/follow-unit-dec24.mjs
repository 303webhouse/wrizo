// FOLLOW A PERSON ACROSS THE MAP: what counts as a stop (MAPS; Fable, Dec 24, follow-a-person-brief-dec24.md). Browserless: the real store/followRoad.ts bundled with esbuild.
//   F1  a stop by a field that holds the person or the place, either way round, and by a line she drew
//   F2  by the name in the event's own words; a longer name keeps its own words
//   F3  by Also Called
//   F4  two places in one event are two stops in the order her words name them; the same place twice running is one stop with both events
//   F5  her order is kept against the Whens
//   F6  an event with the person and no place on the Map is counted apart; a person with one stop has no road
//   F7  two people meet where one event speaks of both; passing through one place in two events is no meeting
//   F8  reading writes nothing
//   F9  300 events and 60 people: the road stands within 100 ms
//   F10 where a ring stands a name moves straight out of it, one already clear stays, and one the numbers would cover goes below the sign (map/follow/stepAside.ts)
// Run (from apps/desktop): node scripts/harness/follow-unit-dec24.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && !pass ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 10;
const done = () => { const failed = checks.filter((c) => !c.pass).length, short = checks.length !== WANT; console.log(failed || short ? `\nFOLLOW-UNIT VERIFY: FAIL - ${Math.max(failed, 1)}/${checks.length} failed` : `\nFOLLOW-UNIT VERIFY: PASS (${checks.length} checks)`); process.exit(failed || short ? 1 : 0); };
if (!fs.existsSync(path.join(SRC, 'store', 'followRoad.ts'))) { ok('F0 src/store/followRoad.ts exists', false); done(); }
const res = await build({ stdin: { contents: "export * from './store/followRoad';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, kind, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.12, h: 0.05, z: 1, text, ...(kind ? { cardKind: kind } : {}), ...extra });
const line = (id, a, b) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, connA: a, connB: b });
const LINKS = [{ id: 'when', name: 'When', type: 'text' }, { id: 'who', name: 'Who', type: 'link' }, { id: 'where', name: 'Where', type: 'link' }];
const PEOPLE = { id: 'pp', name: 'People', boxes: [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]),
  card('maren', 'Maren', 'person', { fields: { alsocalled: 'Lark' } }), card('jory', 'Jory', 'person'), card('nan', 'Nan', 'person')] };
const MAP = { id: 'mm', name: 'Map', boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: 'x' } },
  card('hollin', 'Hollin', 'studio-place', { x: 0.62, y: 0.42 }), card('quay', 'Saltmarsh Quay', 'studio-place', { x: 0.4, y: 0.2 }), card('varn', 'Varn', 'studio-place', { x: 0.7, y: 0.45 }),
  card('ford', 'Hollin Ford', 'studio-place', { x: 0.5, y: 0.3 }), card('note', 'burn this letter', undefined)] };
const ev = (id, words, when, extra = {}) => card(id, words, 'event', { fields: { ...(when ? { when } : {}), ...extra } });
const TIMELINE = { id: 'tt', name: 'Timeline', boxes: [def('event', 'Event', LINKS),
  ev('e1', 'Leaving\nMaren leaves Saltmarsh Quay.', 'spring, year 3'),
  ev('e2', 'Night\nThe Lark sleeps at Hollin.', 'year 1'),
  ev('e3', 'Road\nFrom Varn to Hollin, Maren walks.', 'year 2'),
  ev('e4', 'Letter\nJory writes.', 'year 1', { who: { e: 'pp', b: 'maren' }, where: { e: 'mm', b: 'hollin' } }),
  ev('e5', 'Quiet\nMaren thinks.'),
  ev('e6', 'Meet\nMaren and Jory at Varn.'),
  ev('e7', 'Pass\nJory goes to Saltmarsh Quay.'),
  ev('e8', 'Ferry\nNothing is said here.'),
  ev('e9', 'Bread\nNan at Varn.'),
  card('tp', 'Maren', 'person'), card('th', 'Hollin', 'studio-place'),
  line('l1', 'e8', 'tp'), line('l2', 'th', 'e8'),
] };
const boards = [PEOPLE, MAP, TIMELINE];
const before = J(boards);
const words = { event: 'Event', when: 'When' };
const f = m.followingOf({ boards, timeline: 'tt', map: 'mm', words });
const key = (board, id) => f.cards.get(`${board} ${id}`);
const maren = m.roadOf(f, key('pp', 'maren')), jory = m.roadOf(f, key('pp', 'jory')), nan = m.roadOf(f, key('pp', 'nan'));
const of = (r) => r.stops.map((s) => `${s.place}[${s.events.join(',')}]`).join(' ');
const ev1 = (id) => f.events.find((e) => e.card === id);

ok('F1 a stop by a field that holds them, either way round, and by a line she drew',
  ev1('e4').who.includes(key('pp', 'maren')) && ev1('e4').where.join() === 'hollin' && ev1('e8').who.includes(key('pp', 'maren')) && ev1('e8').where.join() === 'hollin', J([ev1('e4'), ev1('e8')]));
ok('F2 by the name in the event\'s own words; a longer name keeps its own words ("Hollin Ford" is not Hollin)',
  ev1('e1').who.join() === key('pp', 'maren') && ev1('e1').where.join() === 'quay' && !f.events.some((e) => e.where.includes('ford')), J(ev1('e1')));
ok('F3 by Also Called', ev1('e2').who.includes(key('pp', 'maren')) && ev1('e2').where.join() === 'hollin', J(ev1('e2')));
ok('F4 two places in one event are two stops in the order her words name them; the same place twice running is one stop with both events',
  ev1('e3').where.join() === 'varn,hollin' && of(maren) === 'quay[e1] hollin[e2] varn[e3] hollin[e3,e4] varn[e6] hollin[e8]', of(maren));
ok('F5 her order is kept against the Whens (the Timeline\'s order, not the years)', maren.stops[0]?.place === 'quay' && maren.stops[1]?.place === 'hollin' && f.events.map((e) => e.card).join() === 'e1,e2,e3,e4,e5,e6,e7,e8,e9' && ev1('e1').when === 'spring, year 3', J(f.events.map((e) => e.card)));
ok('F6 an event with the person and no place on the Map is counted apart; a person with one stop has no road',
  maren.off.join() === 'e5' && m.canFollow(maren) && !m.canFollow(nan) && of(nan) === 'varn[e9]', J([maren.off, of(nan)]));
const meet = m.meetingsOf(f, [key('pp', 'maren'), key('pp', 'jory')]).map((x) => `${x.event}@${x.place}`).join(' ');
ok('F7 two people meet where one event speaks of both; passing through one place in two events is no meeting', meet === 'e4@hollin e6@varn' && of(jory) === 'hollin[e4] varn[e6] quay[e7]', J([meet, of(jory)]));
ok('F8 reading writes nothing', J(boards) === before);

const many = [
  { id: 'pp', name: 'People', boxes: [def('person', 'Person'), ...Array.from({ length: 60 }, (_, i) => card(`p${i}`, `Person${String.fromCharCode(65 + (i % 26))}${i}`, 'person'))] },
  { id: 'mm', name: 'Map', boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, land: { held: 'x' } }, ...Array.from({ length: 40 }, (_, i) => card(`s${i}`, `Stead ${i}`, 'studio-place'))] },
  { id: 'tt', name: 'Timeline', boxes: [def('event', 'Event', LINKS), ...Array.from({ length: 300 }, (_, i) => ev(`x${i}`, `Day ${i}\nPerson${String.fromCharCode(65 + ((i % 60) % 26))}${i % 60} rides from Stead ${i % 40} to Stead ${(i * 7) % 40} and waits there a while, thinking of home.`, `year ${i}`))] },
];
m.followingOf({ boards: many, timeline: 'tt', map: 'mm', words });   // once to warm the machine, as the app has run a while before she presses
const t0 = performance.now();
const big = m.followingOf({ boards: many, timeline: 'tt', map: 'mm', words });
const road = m.roadOf(big, big.cards.get('pp p3'));
const ms = performance.now() - t0;
console.log(`      300 events, 60 people, 40 places: ${Math.round(ms)} ms, ${road.stops.length} stops`);
ok('F9 300 events and 60 people: the road stands within 100 ms', ms < 100 && road.stops.length >= 2, `${Math.round(ms)} ms, ${road.stops.length} stops`);

// F10: the name steps aside. Boxes are told from the sign's own middle; the letters sit 12% inside their line's box
let step = null;
if (fs.existsSync(path.join(SRC, 'studio', 'map', 'follow', 'stepAside.ts'))) {
  const two = await build({ stdin: { contents: "export { clearOf } from './studio/map/follow/stepAside';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
  step = (await import('data:text/javascript;base64,' + Buffer.from(two.outputFiles[0].text).toString('base64'))).clearOf;
}
const near = (got, want) => Array.isArray(got) && Math.abs(got[0] - want[0]) < 0.05 && Math.abs(got[1] - want[1]) < 0.05;
const numbers = { x: 9, y: -26, w: 20, h: 17 };
const moved = step && { right: step({ x: 10, y: -10, w: 60, h: 20 }, 16, numbers), left: step({ x: -70, y: -10, w: 60, h: 20 }, 16, numbers), clear: step({ x: 30, y: -10, w: 60, h: 20 }, 12, numbers),
  above: step({ x: -30, y: -28, w: 60, h: 20 }, 12, numbers), over: step({ x: -5, y: -10, w: 60, h: 20 }, 12, null) };
ok('F10 where a ring stands a name moves straight out of it, one already clear stays, and one the numbers would cover goes below the sign',
  moved && near(moved.right, [6, 0]) && near(moved.left, [-6, 0]) && near(moved.clear, [0, 0]) && near(moved.above, [0, 37.6]) && near(moved.over, [17, 0]), J(moved));
done();
