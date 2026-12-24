// SILHOUETTES: THE SHAPES AND THE THROW, BROWSERLESS (INK, Dec 23; Fable's silhouettes-build-brief-dec23.md, section 2): studio/people/ (shapes, throw.ts, tried.ts), pure; each rule's check goes red first (its mutant is a line of the source made wrong).
//   F  FROZEN    a part's name, once shipped, never means another shape (silhouettes-frozen-dec23.json holds each one's mark; the table only grows); the counts of the parts
//   R1 nobody stands in a line twice                       R2 the pairs in `no` never meet (read from the data, not from the code that checks them)
//   R3 a locked part stays, the other three are thrown      R4 a world pressed lets go of a locked part with no place in it; no world pressed is all three
//   R5 all four locked: Roll Again is quiet                R6 a line of twelve holds a child or an old person, a very large build and a small one (the dice's own line is kept when it does)
//   D  DICE      the same seed the same twelve; `last` does not stand again;   W  WIDTH  a person's room;   T  TIME  a throw under 10 ms (their number is 4)
//   S  SEAM      studio/people/tried.ts: tryOn, useTriedOn (in memory; same four names is no change; null points away)
//   P  PURE      no DOM, no network, no storage in studio/people/; nothing outside it loads throw.ts or the shapes except by import() (a Page loads none of it)
// Run: node scripts/harness/silhouettes-dec23.mjs [--freeze]   (from apps/desktop; browserless: needs no box turn; --freeze adds the new parts to the table, never changes one)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src'), DIR = path.join(SRC, 'studio', 'people');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const THROW = lf(fs.readFileSync(path.join(DIR, 'throw.ts'), 'utf8'));
const TRIED = lf(fs.readFileSync(path.join(DIR, 'tried.ts'), 'utf8'));
const DATA = fs.readFileSync(path.join(DIR, 'people.json'), 'utf8');
const FROZEN_FILE = path.join(here, 'silhouettes-frozen-dec23.json');
let n = 0, total = 0, failed = 0;

const fnv = (s) => { let h = 0x811c9dc5; for (const b of Buffer.from(s, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const sorted = (o) => Array.isArray(o) ? o.map(sorted) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sorted(o[k])])) : o;
const marksOf = (set) => { const t = {}; for (const [kind, key] of [['head', 'heads'], ['hair', 'hair'], ['clothes', 'clothes']]) for (const [name, p] of Object.entries(set[key])) t[`${kind}:${name}`] = fnv(p.d); for (const [name, b] of Object.entries(set.builds)) t[`build:${name}`] = fnv(J(sorted(b))); return t; };
if (process.argv.includes('--freeze')) {
  const old = fs.existsSync(FROZEN_FILE) ? JSON.parse(fs.readFileSync(FROZEN_FILE, 'utf8')) : { parts: {} };
  const now = marksOf(JSON.parse(DATA)); let added = 0;
  for (const [k, v] of Object.entries(now)) if (!(k in old.parts)) { old.parts[k] = v; added += 1; }
  old.note = 'Each part of the Wrizors\' people.json as shipped (Dec 23, 2026): kind:name -> FNV-1a of its path (a build: of its numbers, keys sorted). A name never means another shape: this table only grows. Add a part by running this file with --freeze.';
  fs.writeFileSync(FROZEN_FILE, J(old, null, 1) + '\n'); console.log(`frozen: ${added} new, ${Object.keys(old.parts).length} in all`); process.exit(0);
}
const FROZEN = JSON.parse(fs.readFileSync(FROZEN_FILE, 'utf8')).parts;

async function load(over = {}) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './studio/people/throw'; export * from './studio/people/tried'; export { SHAPES } from './studio/people/shapes';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node',
      plugins: [{ name: 'src', setup(b) {
        b.onLoad({ filter: /people[\\/]throw\.ts$/ }, () => ({ contents: over.throw ?? THROW, loader: 'ts' }));
        b.onLoad({ filter: /people[\\/]tried\.ts$/ }, () => ({ contents: over.tried ?? TRIED, loader: 'ts' }));
        b.onLoad({ filter: /people[\\/]people\.json$/ }, () => ({ contents: over.json ?? DATA, loader: 'json' }));
      } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mutT = (from, to) => { if (!THROW.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return { throw: THROW.replace(from, to) }; };
const mutU = (from, to) => { if (!TRIED.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return { tried: TRIED.replace(from, to) }; };
const mutJ = (fn) => { const d = JSON.parse(DATA); fn(d); return { json: J(d) }; };

const SHAPES0 = JSON.parse(DATA);
const NO = SHAPES0.no;                                      // read from the data: the pairs that never meet
const clashes = (p) => { const ids = [p.head, p.hair, p.build, p.clothes]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j && Array.isArray(NO[ids[i]]) && NO[ids[i]].includes(ids[j])) return [ids[i], ids[j]]; return null; };
const sameP = (a, b) => a.head === b.head && a.hair === b.hair && a.build === b.build && a.clothes === b.clothes;
const SEEDS = Array.from({ length: 60 }, (_, i) => 1000 + i * 7919);
const WORLDS = [null, 'f', 't', 's'];
const wlds = (S, p) => ({ head: S.heads[p.head].world, hair: p.hair === 'none' ? 'fts' : S.hair[p.hair].world, clothes: S.clothes[p.clothes].world });

async function checks(over) {
  const T = await load(over);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('F: the module loads', false, T.error); return out; }
  const S = T.SHAPES;
  // F
  const marks = marksOf(S), bad = Object.entries(FROZEN).filter(([k, v]) => marks[k] !== v).map(([k]) => k);
  ok('F1 every part of the frozen table is still there and still the same shape (a name never means another)', bad.length === 0, bad.slice(0, 5));
  ok('F2 the parts: 12 heads, 17 hair, 17 clothes, 12 builds (46 parts and 12 builds), the table holds them all', Object.keys(S.heads).length === 12 && Object.keys(S.hair).length === 17 && Object.keys(S.clothes).length === 17 && Object.keys(S.builds).length === 12 && Object.keys(FROZEN).length >= 58, [Object.keys(S.heads).length, Object.keys(S.hair).length, Object.keys(S.clothes).length, Object.keys(S.builds).length, Object.keys(FROZEN).length]);

  // R1
  const dup = []; for (const w of WORLDS) for (const seed of SEEDS) { const line = T.throwTwelve({ world: w, locks: {}, seed }); line.forEach((p, i) => { if (line.some((q, j) => j < i && sameP(p, q))) dup.push([w, seed]); }); if (line.length !== 12) dup.push(['n', w, seed, line.length]); }
  const lockedLine = T.throwTwelve({ world: null, locks: { head: 'plain', hair: 'loose' }, seed: 5 }); const dup2 = lockedLine.some((p, i) => lockedLine.some((q, j) => j < i && sameP(p, q)));
  const three = { head: 'plain', hair: 'loose', clothes: 'suit' }, tl = T.throwTwelve({ world: null, locks: three, seed: 4 });
  const fitting = Object.keys(S.builds).filter((b) => T.fits({ ...three, build: b })).length;
  const dup3 = tl.some((p, i) => tl.some((q, j) => j < i && sameP(p, q)));
  ok('R1 nobody stands in a line twice (240 lines in the three worlds and none, twelve each; with two parts locked; and with three locked there are only as many people as the parts can make, each once)', dup.length === 0 && !dup2 && !dup3 && tl.length === fitting && fitting < 12, { dup: dup.slice(0, 3), tl: tl.length, fitting });

  // R2
  const met = []; for (const w of WORLDS) for (const seed of SEEDS) for (const p of T.throwTwelve({ world: w, locks: {}, seed })) { const c = clashes(p); if (c) met.push([w, seed, c]); if ((NO[p.head] === 'bare') !== (p.hair === 'none')) met.push(['bare', w, seed, p.head, p.hair]); }
  ok('R2 the pairs in `no` never meet, and a head with no room for hair goes bare (read from the data, in 240 lines)', met.length === 0, met.slice(0, 3));

  // R3
  const l1 = T.throwTwelve({ world: null, locks: { head: 'plain' }, seed: 11 }), l2 = T.throwTwelve({ world: null, locks: { build: 'tall', clothes: 'suit' }, seed: 12 }), l3 = T.throwTwelve({ world: null, locks: { hair: 'none' }, seed: 13 });
  const spread = (line, k) => new Set(line.map((p) => p[k])).size;
  ok('R3 a locked part stays in all twelve and the other three are thrown (head; build and clothes; no hair)', l1.length === 12 && l1.every((p) => p.head === 'plain') && spread(l1, 'build') >= 6 && spread(l1, 'clothes') >= 6 && spread(l1, 'hair') >= 5
    && l2.length > 0 && l2.every((p) => p.build === 'tall' && p.clothes === 'suit') && spread(l2, 'head') >= 4 && l3.every((p) => p.hair === 'none'), { l1: [l1.length, spread(l1, 'build'), spread(l1, 'clothes'), spread(l1, 'hair')], l2: [l2.length, spread(l2, 'head')] });

  // R4
  const only = (w) => (S2) => true;
  const inWorld = (w) => SEEDS.slice(0, 20).every((seed) => T.throwTwelve({ world: w, locks: {}, seed }).every((p) => { const x = wlds(S, p); return Object.values(x).every((s) => s.includes(w)); }));
  const seen = new Set(); for (const seed of SEEDS) for (const p of T.throwTwelve({ world: null, locks: {}, seed })) { const x = wlds(S, p); for (const w of 'fts') if (!Object.values(x).every((s) => s.includes(w))) seen.add(w); }      // somebody who is not of Fantasy, somebody not of Today, somebody not of Science Fiction
  const lock = { clothes: 'hoodie', head: 'plain', build: 'tall' };       // a hoodie is Today's only
  const fl = T.throwTwelve({ world: 'f', locks: lock, seed: 21 });
  ok('R4a a world pressed: every person is of it (Fantasy, Today, Science Fiction, 20 lines each)', inWorld('f') && inWorld('t') && inWorld('s'));
  ok('R4b no world pressed is all three: there are people who are not of Fantasy, not of Today and not of Science Fiction in the throws', seen.size === 3, [...seen]);
  ok('R4c a world pressed lets go of a locked part that has no place in it (a hoodie in Fantasy), and keeps one that has; a build is in every world; no hair is too', J(T.letGo('f', lock)) === J(['clothes']) && J(T.locksFor('f', lock)) === J({ head: 'plain', build: 'tall' }) && T.letGo('t', lock).length === 0 && T.letGo(null, lock).length === 0 && T.letGo('s', { hair: 'none', build: 'giant' }).length === 0
    && fl.length === 12 && fl.every((p) => p.head === 'plain' && p.build === 'tall' && p.clothes !== 'hoodie'), { fl: fl.slice(0, 2) });

  // R5
  const four = { head: 'plain', hair: 'loose', build: 'tall', clothes: 'cloak' };
  const q = T.throwTwelve({ world: null, locks: four, seed: 3 });
  ok('R5 all four locked: Roll Again is quiet, and one person stands; three locked is not quiet; a world that lets one go makes it not quiet', T.isQuiet(null, four) === true && T.isQuiet(null, { ...four, clothes: undefined }) === false && T.isQuiet('t', four) === false && T.isQuiet('f', four) === true && q.length === 1 && sameP(q[0], four), { q });

  // R6
  const needs = (line) => [line.some((p) => p.build === 'child' || p.head === 'old'), line.some((p) => p.build === 'giant'), line.some((p) => p.build === 'child' || p.build === 'short')];
  const lacking = []; for (const w of WORLDS) for (const seed of SEEDS) { const line = T.throwTwelve({ world: w, locks: {}, seed }); const k = needs(line); if (!k.every(Boolean)) lacking.push([w, seed, k]); }
  const evenLine = T.throwTwelve({ world: null, locks: { build: 'even' }, seed: 9 });
  ok('R6a a line of twelve always holds a child or an old person, a very large build and a small one (240 lines)', lacking.length === 0, lacking.slice(0, 3));
  ok('R6b where the locks forbid it the line is still twelve and still not twice (all builds Even: no child, no giant)', evenLine.length === 12 && evenLine.every((p) => p.build === 'even') && !evenLine.some((p, i) => evenLine.some((r, j) => j < i && sameP(p, r))));
  return Object.assign(out, { T });
}

// the dice's own line, to compare with: the real source with the evening-out pass turned off
async function r6keep(real) {
  const off = await load(mutT('for (const need of NEEDS) {', 'for (const need of []) {'));
  const same = [], diff = [];
  for (const w of WORLDS) for (const seed of SEEDS) {
    const a = real.throwTwelve({ world: w, locks: {}, seed }), b = off.throwTwelve({ world: w, locks: {}, seed });
    const done = needs3(b); (done ? same : diff).push(J(a) === J(b) ? 0 : 1);
  }
  return { kept: same.length, changed: same.reduce((x, y) => x + y, 0), mended: diff.length };
}
const needs3 = (line) => line.some((p) => p.build === 'child' || p.head === 'old') && line.some((p) => p.build === 'giant') && line.some((p) => p.build === 'child' || p.build === 'short');

async function rest(over) {
  const T = await load(over);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('D: the module loads', false, T.error); return out; }
  const S = T.SHAPES;
  // R6c keep theirs
  const k = await r6keep(T);
  ok('R6c where the dice have already done it the line is theirs, not touched; and some lines needed mending', k.changed === 0 && k.kept > 0 && k.mended > 0, k);
  // D
  const a = T.throwTwelve({ world: 't', locks: {}, seed: 77 }), b = T.throwTwelve({ world: 't', locks: {}, seed: 77 }), c = T.throwTwelve({ world: 't', locks: {}, seed: 78 });
  const after = T.throwTwelve({ world: 't', locks: {}, seed: 79, last: a });
  const aKeys = a.map((p) => [p.head, p.hair, p.build, p.clothes].join('/')), repeat = after.filter((p) => aKeys.includes([p.head, p.hair, p.build, p.clothes].join('/')));
  ok('D1 the same seed gives the same twelve (faces too), another seed another', J(a) === J(b) && J(a) !== J(c));
  const lk = { head: 'plain', clothes: 'suit' }, universe = []; for (const b of Object.keys(S.builds)) for (const h of [...Object.keys(S.hair), 'none']) { const p = { ...lk, build: b, hair: h }; if (T.fits(p)) universe.push(p); }
  const isU = (p) => p.build === 'giant' || p.build === 'child', unlisted = universe.filter(isU), lastBig = universe.filter((p) => !isU(p)), nxt = T.throwTwelve({ world: null, locks: lk, seed: 80, last: lastBig });
  ok('D2 the line that stood before does not stand again: none of `last` in the next while the parts make others (everyone but the giants and the children was just seen: the twelve are of them, and the line still has its giant and its child)', repeat.length === 0 && after.length === 12 && unlisted.length >= 12 && nxt.length === 12 && nxt.every((p) => unlisted.some((u) => sameP(u, p))), { repeat: repeat.length, universe: universe.length, unlisted: unlisted.length, nxt: nxt.length });
  // W
  const widths = []; for (const seed of SEEDS.slice(0, 10)) for (const p of T.throwTwelve({ world: null, locks: {}, seed })) widths.push([p, T.roomOf(p)]);
  const wide = (b2) => T.roomOf({ head: 'plain', hair: 'loose', build: b2, clothes: 'suit' });
  ok('W1 a person takes room: every width is a real width on the 540 canvas, a giant takes more than a child, and the wheelchair more than its person standing', widths.every(([, w]) => w > 40 && w < 700) && wide('giant') > wide('child') && T.roomOf({ head: 'plain', hair: 'loose', build: 'seated', clothes: 'suit' }) > wide('slight') * 0.8, widths.slice(0, 3).map(([, w]) => w));
  const dr = T.drawPerson({ head: 'plain', hair: 'loose', build: 'tall', clothes: 'cloak' }), dr2 = T.drawPerson({ head: 'plain', hair: 'loose', build: 'child', clothes: 'cloak' }), dr3 = T.drawPerson({ head: 'plain', hair: 'loose', build: 'tall', clothes: 'cloak', flip: true });
  ok('W2 a person is drawn: the clothes bent to the build (a child is not a tall one), the head set on the neck, a flip is a flip; the same person the same drawing', dr.clothes.startsWith('M') && dr.clothes !== dr2.clothes && dr.neck[1] > dr2.neck[1] && dr.headMove.includes('translate') && dr3.flip === true && dr.flip === false && J(dr) === J(T.drawPerson({ head: 'plain', hair: 'loose', build: 'tall', clothes: 'cloak' })), { neck: [dr.neck, dr2.neck] });
  // T
  const ms = []; for (let i = 0; i < 25; i++) { const t0 = performance.now(); T.throwTwelve({ world: null, locks: {}, seed: 500 + i }); ms.push(performance.now() - t0); }
  ms.sort((x, y) => x - y); const med = ms[12];
  ok('T1 a throw is under 10 ms (their number is 4); the median of 25 here', med < 10, Math.round(med * 10) / 10);
  // S
  let ticks = 0; const off = T.subscribeTriedOn(() => { ticks += 1; });
  const p1 = { head: 'plain', hair: 'loose', build: 'tall', clothes: 'cloak', flip: true };
  const first = T.getTriedOn();
  T.tryOn(p1); const got = T.getTriedOn(); p1.head = 'long';
  T.tryOn({ head: 'plain', hair: 'loose', build: 'tall', clothes: 'cloak', flip: true });
  const afterSame = ticks, kept = T.getTriedOn();
  T.tryOn({ head: 'plain', hair: 'loose', build: 'tall', clothes: 'cloak' });
  const afterFlip = ticks;
  T.tryOn(null); const gone = T.getTriedOn(), afterNull = ticks; T.tryOn(null); off();
  ok('S1 tried.ts: nothing at first; a person tried on is held (a copy); the same four names and way is no change; a flip is; null points away, once', first === null && got && got.head === 'plain' && afterSame === 1 && kept.head === 'plain' && afterFlip === 2 && gone === null && afterNull === 3 && ticks === 3, { first, ticks });
  ok('S2 tried.ts offers a hook for a Card (useTriedOn) and imports nothing of the shapes', typeof T.useTriedOn === 'function' && !/from '\.\/(shapes|throw)'/.test(over.tried ?? TRIED));
  // P
  const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  const mine = files(DIR).filter((f) => /\.tsx?$/.test(f)), banned = /\b(document|window|localStorage|sessionStorage|fetch|XMLHttpRequest|navigator)\b/;
  const dirty = mine.filter((f) => banned.test(fs.readFileSync(f, 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).map((l) => l.replace(/\/\/.*$/, '')).join('\n'))).map((f) => path.basename(f));
  ok('P1 studio/people/ has no DOM, network or storage in it', dirty.length === 0, dirty);
  const loaders = (list) => list.filter(({ file, text }) => !file.includes(`${path.sep}studio${path.sep}people${path.sep}`) && /^\s*(import|export)\b[^;\n]*from\s+['"][^'"]*studio\/people\/(throw|shapes|people\.json)['"]/m.test(text)).map(({ file }) => path.basename(file));
  const everyone = files(SRC).filter((f) => /\.tsx?$/.test(f)).map((file) => ({ file, text: fs.readFileSync(file, 'utf8') }));
  const fake = [{ file: path.join(SRC, 'pages', 'PageEditor.tsx'), text: "import { throwTwelve } from '../studio/people/throw';\n" }];
  ok('P2 nothing outside studio/people/ loads throw.ts or the shapes by import (the tray uses import(); a Page loads none of it); and the scan sees a bad one', loaders(everyone).length === 0 && loaders(fake).length === 1, loaders(everyone));
  return out;
}

const MUTANTS = [
  ['a part is changed (the plain head is another shape)', mutJ((d) => { d.heads.plain.d = d.heads.long.d; }), 'F', /^F1\b/],
  ['a part is taken away (the cloak)', mutJ((d) => { delete d.clothes.cloak; }), 'F', /^F1\b|^F2\b/],
  ['a build is changed (tall is a hair taller)', mutJ((d) => { d.builds.tall.head = 1.07; }), 'F', /^F1\b/],
  ['nobody-twice is not asked', mutT('|| out.some((o) => same(o, p)) ||', '||'), 'F', /^R1\b/],
  ['the pairs that never meet meet', mutT("return (Array.isArray(x) && x.includes(b)) || (Array.isArray(y) && y.includes(a));", "return (Array.isArray(x) && x.includes(b));"), 'F', /^R2\b/],
  ['a head with no room for hair is given hair', mutT("if ((s.no[p.head] === 'bare') !== (p.hair === 'none')) return false;", ""), 'F', /^R2\b/],
  ['a lock is not kept', mutT("const pick = (k: Kind) => locks[k] ?? all[k]", "const pick = (k: Kind) => all[k]"), 'F', /^R3\b/],
  ['the other parts are never thrown (always the first of each)', mutT("const pick = (k: Kind) => locks[k] ?? all[k][Math.floor(rnd() * all[k].length)];", "const pick = (k: Kind) => locks[k] ?? all[k][0];"), 'F', /^R3\b/],
  ['a world is not asked of the people', mutT("if (![...only].some((w) => (['head', 'hair', 'clothes'] as Kind[]).every((k) => worldOf(s, k, p[k]).includes(w)))) return false;", ""), 'F', /^R4a\b/],
  ['no world is one world (Fantasy)', mutT("const onlyOf = (world: World | null | undefined): string => world ?? 'fts';", "const onlyOf = (world: World | null | undefined): string => world ?? 'f';"), 'F', /^R4b\b/],
  ['a world does not let go of a lock', mutT("k === 'build' || id === 'none' || [...onlyOf(world)]", "true || [...onlyOf(world)]"), 'F', /^R4c\b/],
  ['Roll Again is never quiet', mutT("KINDS.every((k) => keep[k] !== undefined)", "false"), 'F', /^R5\b/],
  ['the line is not evened out', mutT('for (const need of NEEDS) {', 'for (const need of []) {'), 'F', /^R6a\b/],
  ['a line is evened out even where it was already enough', mutT('if (people.some(need)) continue;', ''), 'rest', /^R6c\b/],
  ['the seed is not the seed', mutT("const keep = locksFor(world, locks, s), rnd = dice(seed)", "const keep = locksFor(world, locks, s), rnd = dice(Date.now() + Math.random())"), 'rest', /^D1\b/],
  ['the last line may stand again', mutT("const p = deal(s, rnd, world, keep, people, used, last) ?? deal", "const p = deal(s, rnd, world, keep, people, used, []) ?? deal"), 'rest', /^D2\b/],
  ['a person takes no room', mutT("export const roomOf = (p: Person, s: ShapeSet = SHAPES): number => { const [l, , r] = roomBox(p, s); return r1(r - l); };", "export const roomOf = (p: Person, s: ShapeSet = SHAPES): number => 0;"), 'rest', /^W1\b/],
  ['a build does not bend the clothes', mutT("fy(v) + over * k", "v + over * k"), 'rest', /^W2\b/],
  ['a throw is slow', mutT("for (let t = 0; t < 400; t++) {", "for (let t = 0; t < 40000; t++) {"), 'rest', /^T1\b|^R6/],
  ['the same person again is a change', mutU("const same = cur === person || (", "const same = cur === person && (!!"), 'rest', /^S1\b/],
  ['a person tried on is held, not copied', mutU("cur = person ? { ...person } : null;", "cur = person;"), 'rest', /^S1\b/],
  ['tried.ts pulls the shapes in', mutU("import type { Person } from './types';", "import type { Person } from './types';\nimport { SHAPES } from './shapes';"), 'rest', /^S2\b/],
];
const base1 = await checks({}), base2 = await rest({});
const base = [...base1, ...base2];
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, over, which, re] of MUTANTS) {
  const res = await (which === 'F' ? checks(over) : rest(over)).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nSILHOUETTES-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
