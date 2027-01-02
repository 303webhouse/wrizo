// HOW LONG DOES IT TAKE? THE WAY AND ITS DAYS (MAPS; Fable, Dec 24, how-long-does-it-take-brief-dec24.md). Browserless: the real studio/map/howlong/way.ts bundled with esbuild, on a land of ours (a rolled
// one) and on a land she drew (made here by hand, so every distance is known).
//   H1  open ground: the straight way, its effort its length
//   H2  her road makes it a quarter quicker, and is taken only where it is quicker
//   H3  woods slow a walker and a horse, and stop a cart; steep ground slows more, and stops a cart
//   H4  a river costs a ford, and stops a cart, except where a road crosses it
//   H5  the sea is crossed only by ship: foot, horse and cart go to the shore, a ship takes them over, and they land on the far side
//   H6  a ship goes up a river she drew, and no other way inland
//   H7  the cost of ground and the day's march are the ones sent to Fable
//   H8  her ruler's words: a measure and its number, or her own, said as the ruler says it
//   H9  days are whole or halves; under one, half a day or a few hours
//   H13 going aboard and landing at a place of hers on the shore, on the way or a short way off it, else anywhere
//   H14 her days in two: what she goes by her own manner, and what the ship takes, going aboard and ashore half a day
//   H10 a land of ours: the way keeps off the sea, and stands within 200 ms
//   H12 a Map with no land of its own is all open ground, however tall its sheet; her roads count there too
//   H11 a town's way goes by its streets and roads; among the stars there is the straight line
//   H15 a followed road's legs (studio/map/howlong/legs.ts): each its days from the Map's own scale and ground, one at a time; a unit of her own says nothing
//   H16 the grid's own hand is taken out: over open ground and over open sea the way is straight, and its miles are the straight ones (Fable, Dec 24, 10:41 pm)
//   H17 a place out in open water, no dry ground within reach, is still reached: by ship, there and back, and from one such place to another
// Run (from apps/desktop): node scripts/harness/how-long-unit-dec24.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = process.env.HOWLONG_DESKTOP ?? path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && !pass ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 17;
const done = () => { const failed = checks.filter((c) => !c.pass).length, short = checks.length !== WANT; console.log(failed || short ? `\nHOW-LONG-UNIT VERIFY: FAIL - ${Math.max(failed, 1)}/${checks.length} failed` : `\nHOW-LONG-UNIT VERIFY: PASS (${checks.length} checks)`); process.exit(failed || short ? 1 : 0); };
const WAY = process.env.HOWLONG_WAY ?? path.join(SRC, 'studio', 'map', 'howlong', 'way.ts');
if (!fs.existsSync(WAY)) { ok('H0 src/studio/map/howlong/way.ts exists', false); done(); }
const hasLegs = fs.existsSync(path.join(SRC, 'studio', 'map', 'howlong', 'legs.ts'));
const res = await build({
  stdin: { contents: "export * from 'the-way'; export { roll, hold, read, heightAt, W, H, SEA } from '../../land/land'; export { holdCover, emptyCover, WOODS } from '../../land/cover'; export { rollTown } from '../worlds/roll';" + (hasLegs ? " export { legDays } from '../howlong/legs';" : ''), resolveDir: path.join(SRC, 'studio', 'map', 'worlds'), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
  plugins: [{ name: 'the-way', setup(b) { b.onResolve({ filter: /^the-way$/ }, () => ({ path: WAY, namespace: 'way' })); b.onLoad({ filter: /.*/, namespace: 'way' }, () => ({ contents: fs.readFileSync(WAY, 'utf8'), loader: 'ts', resolveDir: path.join(SRC, 'studio', 'map', 'worlds') })); } }],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

// ---- a land she drew: flat ground from the sheet's cells (5,5) to (90,55), in the sea
const cellX = 1600 / (m.W - 1), cellY = 1000 / (m.H - 1);
const drawnLand = (where) => { const z = new Uint8Array(m.W * m.H).fill(60); for (let j = 0; j < m.H; j += 1) for (let i = 0; i < m.W; i += 1) { const v = where(i, j); if (v) z[j * m.W + i] = v; } return { shape: 'drawn', side: 'west', z }; };
const flat = drawnLand((i, j) => (i >= 5 && i <= 90 && j >= 5 && j <= 55 ? 105 : 0));
const inland = drawnLand(() => 105);   // land to every edge: no sea to go round by
const A = { x: 200, y: 500 }, B = { x: 1400, y: 500 };
const line = (...p) => p.slice(1).flatMap((q, i) => { const a = p[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 12)); return Array.from({ length: n + (i === p.length - 2 ? 1 : 0) }, (_, k) => ({ x: a[0] + ((q[0] - a[0]) * k) / n, y: a[1] + ((q[1] - a[1]) * k) / n })); });
const none = { roads: [], rivers: [] };
const near = (v, want, by = 0.02) => Math.abs(v - want) <= want * by;
const way = (land, hers, mode, from = A, to = B, kept) => m.wayOn(m.countryOf(land, kept, hers), from, to, mode);
const brief = (w) => (w ? { length: Math.round(w.length), effort: Math.round(w.effort), fords: w.fords } : null);

const open = way(flat, none, 'foot');
ok('H1 open ground: the straight way, its effort its length', open && near(open.length, 1200) && near(open.effort, 1200) && open.fords === 0 && open.points.every((p) => Math.abs(p.y - 500) < 9), J(brief(open)));

const straight = way(flat, { roads: [line([200, 500], [1400, 500])], rivers: [] }, 'foot');
const roundabout = way(flat, { roads: [line([200, 500], [200, 150], [1400, 150], [1400, 500])], rivers: [] }, 'foot');
const bent = way(flat, { roads: [line([200, 500], [800, 300], [1400, 500])], rivers: [] }, 'foot');
ok('H2 her road makes it a quarter quicker, and is taken only where it is quicker', straight && near(straight.effort, 960) && roundabout && near(roundabout.effort, 1200) && roundabout.points.every((p) => p.y > 480) && bent && bent.effort < 1100 && bent.points.some((p) => Math.abs(p.y - 300) < 30),
  J({ straight: brief(straight), roundabout: brief(roundabout), bent: brief(bent) }));

const woods = m.emptyCover();
for (let j = 0; j < m.H; j += 1) for (let i = 0; i < m.W; i += 1) if (i * cellX >= 600 && i * cellX <= 1000) woods[j * m.W + i] = m.WOODS;
const kept = m.holdCover(woods);
const inWoods = Object.fromEntries(['foot', 'horse', 'cart'].map((mode) => [mode, way(inland, none, mode, A, B, kept)]));
const ridge = drawnLand((i) => (i >= 45 && i <= 50 ? 230 : 105));
const hill = Object.fromEntries(['foot', 'cart'].map((mode) => [mode, way(ridge, none, mode)]));
ok('H3 woods slow a walker and a horse, and stop a cart; steep ground slows more, and stops a cart', inWoods.foot && inWoods.foot.effort > 1400 && inWoods.foot.effort < 1520 && inWoods.horse && inWoods.horse.effort > 1530 && !inWoods.cart && hill.foot && hill.foot.effort > 1290 && !hill.cart,
  J({ woods: [brief(inWoods.foot), brief(inWoods.horse), brief(inWoods.cart)], hill: [brief(hill.foot), brief(hill.cart)] }));

const river = [line([800, 0], [800, 1000])];
const forded = way(inland, { roads: [], rivers: river }, 'foot'), stuck = way(inland, { roads: [], rivers: river }, 'cart');
const bridged = { roads: [line([600, 500], [1000, 500])], rivers: river };
const over = way(inland, bridged, 'foot'), rolled = way(inland, bridged, 'cart');
ok('H4 a river costs a ford, and stops a cart, except where a road crosses it', forded && forded.fords === 1 && !stuck && over && over.fords === 0 && rolled && rolled.fords === 0, J({ forded: brief(forded), stuck: brief(stuck), over: brief(over), rolled: brief(rolled) }));

const two = drawnLand((i, j) => (j >= 5 && j <= 55 && ((i >= 5 && i <= 40) || (i >= 55 && i <= 90)) ? 105 : 0));
const west = { x: 40 * cellX - 30, y: 500 }, east = { x: 55 * cellX + 30, y: 500 };
const islands = m.countryOf(two, undefined, none), by = Object.fromEntries(m.MODES.map((mode) => [mode, m.wayOn(islands, west, east, mode)]));
const crossing = (w) => !!w && w.boarded === 1 && w.sea > 200 && w.parts.length === 3 && !w.parts[0].water && w.parts[1].water && !w.parts[2].water;
ok('H5 the sea is crossed only by ship: foot, horse and cart go to the shore, a ship takes them over, and they land on the far side', crossing(by.foot) && crossing(by.horse) && crossing(by.cart) && by.ship && by.ship.boarded === 0 && !m.wayOn(islands, A, east, 'ship'),
  J(Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v && { ...brief(v), sea: Math.round(v.sea), boarded: v.boarded, parts: v.parts.map((p) => p.water) }]))));

const up = way(flat, { roads: [], rivers: [line([200, 500], [200, 40])] }, 'ship', A, { x: 1400, y: 100 }), dry = way(flat, none, 'ship', A, { x: 1400, y: 100 });
ok('H6 a ship goes up a river she drew, and no other way inland', up && !dry && up.points.some((p) => Math.abs(p.x - 200) < 10 && p.y < 200) && up.effort > up.length * 1.05, J({ up: brief(up), dry: brief(dry) }));

const bare = m.countryOf(null, undefined, { roads: [line([200, 1500], [1400, 1500])], rivers: [] }, 1800);
const low = m.wayOn(bare, { x: 200, y: 1500 }, { x: 1400, y: 1500 }, 'foot'), slant = m.wayOn(bare, { x: 200, y: 200 }, { x: 1000, y: 800 }, 'horse');
ok('H12 a Map with no land of its own is all open ground, however tall its sheet; her roads count there too', low && near(low.effort, 960) && slant && near(slant.length, 1000, 0.03) && near(slant.effort, 1000, 0.03), J({ low: brief(low), slant: brief(slant) }));

ok('H7 the cost of ground and the day’s march are the ones sent to Fable',
  J(m.SHARE) === J({ foot: { road: 1.25, open: 1, woods: 0.6, marsh: 0.4, steep: 0.5 }, horse: { road: 1.25, open: 1, woods: 0.5, marsh: 1 / 3, steep: 0.4 }, cart: { road: 1.25, open: 0.75, woods: 0, marsh: 0, steep: 0 } }) && m.FORD_DAYS === 0.25 && m.UPRIVER === 2 / 3
  && J(m.MARCH) === J({ mile: { foot: 20, horse: 30, cart: 15, ship: 100 }, km: { foot: 32, horse: 48, cart: 24, ship: 160 }, league: { foot: 7, horse: 10, cart: 5, ship: 33 } }), J({ SHARE: m.SHARE, MARCH: m.MARCH }));

const units = ['10 miles', 'a league', '10km', "one day's ride", '3 varsts', 'Miles.'].map((w) => m.unitOf(w));
ok('H8 her ruler’s words: a measure and its number, or her own, said as the ruler says it',
  J(units) === J([{ per: 10, name: 'miles', of: 'mile' }, { per: 1, name: 'league', of: 'league' }, { per: 10, name: 'km', of: 'km' }, { per: 1, name: "× one day's ride", of: null }, { per: 3, name: 'varsts', of: null }, { per: 1, name: 'Miles', of: 'mile' }])
  && m.farSaid(41.2, units[0]) === '41 miles' && m.farSaid(1, units[0]) === '1 mile' && m.farSaid(2.7, units[3]) === "2.7 × one day's ride" && m.farSaid(8, units[2]) === '8 km', J(units));

const days = [0.1, 0.4, 0.9, 1, 1.4, 2.05, 9.6, 12.4].map((d) => m.daysSaid(d));
const whole = (n, one = false) => ({ kind: 'days', n, one });
ok('H9 days are whole or halves; under one, half a day or a few hours', J(days) === J([{ kind: 'few' }, { kind: 'half' }, whole('1', true), whole('1', true), whole('1½'), whole('2'), whole('9½'), whole('12')]), J(days));

// going aboard: at a place of hers on the shore, a short way off the straight way; one far off is not used
const shore = { x: 40 * cellX - 14, y: 620 }, far = { x: 40 * cellX - 14, y: 900 }, landed = (places) => m.wayOn(islands, west, east, 'foot', { places });
const ports = { none: landed([]), near: landed([shore]), off: landed([far]) };
const aboardAt = (w) => (w ? Math.round(w.parts.find((p) => p.water).points[0].y) : -1);
ok('H13 going aboard and landing at a place of hers on the shore, on the way or a short way off it, else anywhere', Math.abs(aboardAt(ports.none) - 500) < 40 && Math.abs(aboardAt(ports.near) - 620) < 45 && Math.abs(aboardAt(ports.off) - 500) < 40,
  J({ none: aboardAt(ports.none), near: aboardAt(ports.near), off: aboardAt(ports.off) }));

const trip = m.wayOn(islands, west, east, 'foot'), split = trip && m.daysOf([trip], 0.1, 20, 100);
ok('H14 her days in two: what she goes by her own manner, and what the ship takes, going aboard and ashore half a day', split && near(split.own, (trip.effort * 0.1) / 20, 0.001) && near(split.water, (trip.sea * 0.1) / 100 + 0.5, 0.001) && split.water > 0.7,
  J({ split, sea: trip && Math.round(trip.sea), effort: trip && Math.round(trip.effort) }));

// a land of ours: rolled, its two places the driest ground near each side
let ours = null;
const land = m.roll('coast', 3);
const dryAt = (x0, x1) => { for (let y = 500; y < 900; y += 20) for (let x = x0; x < x1; x += 20) if (m.heightAt(land, x / 1600, y / 1000) > 0.02 && m.heightAt(land, x / 1600, y / 1000) < 0.3) return { x, y }; return null; };
const P = dryAt(150, 500) ?? dryAt(0, 800), Q = dryAt(1100, 1500) ?? dryAt(800, 1600);
m.wayOn(m.countryOf(flat, undefined, none), A, B, 'foot');   // once to warm the machine, as the app has run a while before she presses
const t0 = performance.now();
const country = m.countryOf(land, undefined, none);
ours = P && Q ? m.wayOn(country, P, Q, 'foot') : null;
const ms = performance.now() - t0;
const sea = ours ? line(...ours.points.map((p) => [p.x, p.y])).filter((p) => m.heightAt(land, p.x / 1600, p.y / 1000) < -0.04).length : -1;
console.log(`      a rolled land: ${Math.round(ms)} ms, ${J(brief(ours))}`);
ok('H10 a land of ours: the way keeps off the sea, and stands within 200 ms', ours && sea === 0 && ms < 200 && ours.length >= Math.hypot(Q.x - P.x, Q.y - P.y) * 0.98, J({ ms: Math.round(ms), sea, P, Q, way: brief(ours) }));

const town = m.rollTown('crossroads', 5), lines = [...town.streets, ...town.roads];
const ends = [lines[0].line[0], town.roads[town.roads.length - 1].line.at(-1)].map(([x, y]) => ({ x, y }));
const walk = m.townWay(town, ends[0], ends[1]);
const off = walk ? line(...walk.points.map((p) => [p.x, p.y])).filter((p) => !lines.some((w) => w.line.some(([x, y], i) => { const [bx, by2] = w.line[i + 1] ?? [x, y], dx = bx - x, dy = by2 - y, q = Math.max(0, Math.min(1, ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - x - q * dx, p.y - y - q * dy) <= w.width / 2 + 8; }))).length : -1;
const star = m.starWay({ x: 100, y: 100 }, { x: 400, y: 500 });
ok('H11 a town’s way goes by its streets and roads; among the stars there is the straight line', walk && off === 0 && walk.length > Math.hypot(ends[1].x - ends[0].x, ends[1].y - ends[0].y) * 0.99 && star.length === 500 && star.points.length === 2, J({ walk: brief(walk), off, ends }));

// a followed road's legs: the Map's own Cards and strokes, her scale "10 miles" over 160 of the sheet
const at = '2026-04-01T00:00:00.000Z', scaled = (words) => ({ id: 's', kind: 'text', text: `${words} #scale`, x: 0.07, y: 0.512, w: 0.16, h: 0.04, z: 1, updatedAt: at });
const held = m.hold(two), boardOf = (words) => [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at, land: { held, at } }, scaled(words)];
const stroke = [{ points: Array.from({ length: 9 }, (_, i) => ({ x: 0.1 + (0.1 * i) / 8, y: 0.5 })) }];
const share = (p) => ({ x: p.x / 1600, y: p.y / 1600 }), legs = [{ key: 'open', a: share({ x: 200, y: 500 }), b: share({ x: 600, y: 500 }) }, { key: 'strait', a: share(west), b: share(east) }];
// SUCCESSOR (FIX, Jan 2: a leg is told as its way and its days now (the new map draws the ways); a leg with no days says nothing, as before). The old line:
//> const timed = (words) => new Promise((done) => { const got = []; if (!m.legDays) return done(got); m.legDays(boardOf(words), stroke, 1000, legs, (k, d) => got.push([k, d]), () => true); setTimeout(() => done(got), 1500); });
const timed = (words) => new Promise((done) => { const got = []; if (!m.legDays) return done(got); m.legDays(boardOf(words), stroke, 1000, legs, (k, d) => { if (d.days !== undefined) got.push([k, d.days]); }, () => true); setTimeout(() => done(got), 1500); });
const miles = await timed('10 miles'), mine = await timed('3 varsts'), stopped = await new Promise((done) => { const got = []; if (!m.legDays) return done(got); m.legDays(boardOf('10 miles'), stroke, 1000, legs, (k, d) => got.push([k, d]), () => false); setTimeout(() => done(got), 300); });
const legDaysGot = Object.fromEntries(miles);
ok('H15 a followed road’s legs: each its days from the Map’s own scale and ground, one at a time; a unit of her own says nothing', miles.length === 2 && near(legDaysGot.open, 1.25, 0.05) && legDaysGot.strait === 0.5 && mine.length === 0 && stopped.length === 0, J({ miles, mine, stopped }));
// a walker across open ground on a slant, and a ship across open sea past an island: straight, within half of one in a hundred
const isle = drawnLand((i, j) => (i >= 40 && i <= 45 && j >= 25 && j <= 30 ? 105 : 0)), from = { x: 300, y: 300 }, to = { x: 1300, y: 650 }, out = { x: 100, y: 100 }, home = { x: 1500, y: 600 };
const offLine = (w, a, b) => Math.max(...w.points.map((p) => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y)));
const walked = way(flat, none, 'foot', from, to), sailed = way(isle, none, 'ship', out, home), dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
ok('H16 over open ground and over open sea the way is straight, and its miles are the straight ones', walked && near(walked.length, dist(from, to), 0.005) && near(walked.effort, walked.length, 0.005) && offLine(walked, from, to) < 4 && sailed && near(sailed.length, dist(out, home), 0.005) && near(sailed.effort, sailed.length, 0.005) && offLine(sailed, out, home) < 4, J({ walked: brief(walked), by: walked && Math.round(offLine(walked, from, to)), sailed: brief(sailed), off: sailed && Math.round(offLine(sailed, out, home)) }));
// a place in the middle of the strait, a day's sail from any dry ground: she sails to it, and from it
const rock = { x: 47.5 * cellX, y: 500 }, buoy = { x: 47.5 * cellX, y: 820 };
const there = m.wayOn(islands, west, rock, 'foot'), back = m.wayOn(islands, rock, east, 'horse'), between = m.wayOn(islands, rock, buoy, 'cart');
const daysIn = (w) => w && m.daysOf([w], 0.1, 20, 100);   // (it was `days`, a name H9 has already: two lanes' checks joined, Fable, Dec 25)
ok('H17 a place out in open water is reached by ship, there and back, and from one such place to another', there && there.parts.length === 2 && !there.parts[0].water && there.parts[1].water && there.boarded === 1
  && back && back.parts.length === 2 && back.parts[0].water && !back.parts[1].water && daysIn(back).water > 0
  && between && between.parts.length === 1 && between.parts[0].water && between.effort === 0 && daysIn(between).own === 0 && near(daysIn(between).water, (between.sea * 0.1) / 100, 0.001),
  J({ there: brief(there), back: brief(back), between: brief(between), d: between && daysIn(between) }));
done();
