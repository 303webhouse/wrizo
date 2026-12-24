// SILHOUETTES: THE SHAPES, THE DRAWING AND THE THROW, BROWSERLESS (INK, Dec 23; Fable's silhouettes-build-brief-dec23.md, section 2 and the box of 9:05 pm): studio/people/ (shapes, draw.ts, throw.ts, tried.ts), pure; a person is seven parts and may have colours; each rule's check goes red first (its mutant is a line of the source made wrong).
//   F  FROZEN    a part's name, once shipped, never means another shape (silhouettes-frozen-dec23.json holds each one's mark; the table only grows); the counts of the parts
//   R1 nobody stands in a line twice                       R2 the pairs in `no` never meet, and a part that is bare of hair, beard or hat is (read from the data, not from the code that checks them)
//   R3 a locked part stays, the other parts are thrown      R4 a world pressed lets go of a locked part with no place in it; no world pressed is all thirteen
//   R5 all seven locked: Roll Again is quiet               R6 a line of twelve holds a child or an old person, a very large build and a small one (the dice's own line is kept when it does)
//   D  DICE      the same seed the same twelve; `last` does not stand again;   W  WIDTH  a person's room, and her drawing   C  COLOUR  black is one ink, colour is her colours over an ink edge   L  LINE  a line set like type: each one's own width, one gap
//   T  TIME  a throw under 10 ms (their number is 4)    S  SEAM  studio/people/tried.ts: tryOn, useTriedOn (in memory; same names, way and colours is no change; null points away)
//   P  PURE      no DOM, no network, no storage in studio/people/; nothing outside it loads draw.ts, throw.ts or the shapes except by import() (a Page loads none of it)
// Run: node scripts/harness/silhouettes-dec23.mjs [--freeze]   (from apps/desktop; browserless: needs no box turn; --freeze adds the new parts to the table, never changes one. Before the first deploy nothing is shipped: delete the table and --freeze to take the set as it then stands)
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
const DRAW = lf(fs.readFileSync(path.join(DIR, 'draw.ts'), 'utf8'));
const TRIED = lf(fs.readFileSync(path.join(DIR, 'tried.ts'), 'utf8'));
const DATA = fs.readFileSync(path.join(DIR, 'people.json'), 'utf8');
const FROZEN_FILE = path.join(here, 'silhouettes-frozen-dec23.json');
let n = 0, total = 0, failed = 0;

const fnv = (s) => { let h = 0x811c9dc5; for (const b of Buffer.from(s, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const sorted = (o) => Array.isArray(o) ? o.map(sorted) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sorted(o[k])])) : o;
const marksOf = (set) => { const t = {}; for (const [kind, key] of [['face', 'faces'], ['hair', 'hair'], ['beard', 'beards'], ['hat', 'hats'], ['clothes', 'clothes'], ['item', 'items'], ['build', 'builds']]) for (const [name, p] of Object.entries(set[key] ?? {})) t[`${kind}:${name}`] = fnv(J(sorted(p))); return t; };
if (process.argv.includes('--freeze')) {
  const old = fs.existsSync(FROZEN_FILE) ? JSON.parse(fs.readFileSync(FROZEN_FILE, 'utf8')) : { parts: {} };
  const now = marksOf(JSON.parse(DATA)); let added = 0;
  for (const [k, v] of Object.entries(now)) if (!(k in old.parts)) { old.parts[k] = v; added += 1; }
  old.note = 'Each part of the Wrizors\' people.json as shipped: kind:name -> FNV-1a of the part\'s own words (keys sorted). A name never means another shape: this table only grows. Add a part by running silhouettes-dec23.mjs with --freeze.';
  fs.writeFileSync(FROZEN_FILE, J(old, null, 1) + '\n'); console.log(`frozen: ${added} new, ${Object.keys(old.parts).length} in all`); process.exit(0);
}
const FROZEN = JSON.parse(fs.readFileSync(FROZEN_FILE, 'utf8')).parts;

async function load(over = {}) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './studio/people/throw'; export * from './studio/people/draw'; export * from './studio/people/tried'; export { SHAPES } from './studio/people/shapes';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node',
      plugins: [{ name: 'src', setup(b) {
        b.onLoad({ filter: /people[\\/]throw\.ts$/ }, () => ({ contents: over.throw ?? THROW, loader: 'ts' }));
        b.onLoad({ filter: /people[\\/]draw\.ts$/ }, () => ({ contents: over.draw ?? DRAW, loader: 'ts' }));
        b.onLoad({ filter: /people[\\/]tried\.ts$/ }, () => ({ contents: over.tried ?? TRIED, loader: 'ts' }));
        b.onLoad({ filter: /people[\\/]people\.json$/ }, () => ({ contents: over.json ?? DATA, loader: 'json' }));
      } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (TEXT, key) => (from, to) => { if (!TEXT.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return { [key]: TEXT.replace(from, to) }; };
const mutT = mut(THROW, 'throw'), mutD = mut(DRAW, 'draw'), mutU = mut(TRIED, 'tried');
const mutJ = (fn) => { const d = JSON.parse(DATA); fn(d); return { json: J(d) }; };

const SHAPES0 = JSON.parse(DATA);
const NO = SHAPES0.no;                                      // read from the data: the pairs that never meet
const KINDS = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'];
const REC = { face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' };
const clashes = (p) => { const ids = KINDS.map((k) => p[k]); for (let i = 0; i < ids.length; i++) for (let j = 0; j < ids.length; j++) if (i !== j && Array.isArray(NO[ids[i]]) && NO[ids[i]].includes(ids[j])) return [ids[i], ids[j]]; return null; };
const barred = (p) => { const bad = []; for (const k of ['face', 'hair', 'beard', 'hat', 'clothes', 'item']) { const id = p[k]; if (id === 'none') continue; const q = SHAPES0[REC[k]][id]; const b = q.bare ?? ''; if (b.includes('h') && p.hair !== 'none') bad.push([k, id, 'hair']); if (b.includes('b') && p.beard !== 'none') bad.push([k, id, 'beard']); if (b.includes('t') && p.hat !== 'none') bad.push([k, id, 'hat']); } return bad; };
const sameP = (a, b) => KINDS.every((k) => a[k] === b[k]);
const SEEDS = Array.from({ length: 60 }, (_, i) => 1000 + i * 7919);
const WORLDS = [null, 'f', 't', 's'];
const worldsOfPerson = (p) => ['face', 'hair', 'beard', 'hat', 'clothes', 'item'].filter((k) => p[k] !== 'none').map((k) => SHAPES0[REC[k]][p[k]].world);
const ofWorld = (p, w) => worldsOfPerson(p).every((x) => x.includes(w));
const NONES = { hair: 'none', beard: 'none', hat: 'none', item: 'none' };

async function checks(over) {
  const T = await load(over);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('F: the module loads', false, T.error); return out; }
  const S = T.SHAPES;
  // F
  const marks = marksOf(S), bad = Object.entries(FROZEN).filter(([k, v]) => marks[k] !== v).map(([k]) => k);
  ok('F1 every part of the frozen table is still there and still the same shape (a name never means another)', bad.length === 0, bad.slice(0, 5));
  const cnt = (o) => Object.keys(o).length;
  ok('F2 the parts: at least 10 faces, 11 hair, 7 hats, 17 clothes, 4 items, 12 builds, a beard; the table holds all of them', cnt(S.faces) >= 10 && cnt(S.hair) >= 11 && cnt(S.hats) >= 7 && cnt(S.clothes) >= 17 && cnt(S.items) >= 4 && cnt(S.builds) >= 12 && cnt(S.beards) >= 1 && Object.keys(FROZEN).length >= 62, [cnt(S.faces), cnt(S.hair), cnt(S.hats), cnt(S.clothes), cnt(S.items), cnt(S.builds), cnt(S.beards), Object.keys(FROZEN).length]);

  // R1
  const dup = []; for (const w of WORLDS) for (const seed of SEEDS) { const line = T.throwTwelve({ world: w, locks: {}, seed }); line.forEach((p, i) => { if (line.some((q, j) => j < i && sameP(p, q))) dup.push([w, seed]); }); if (line.length !== 12) dup.push(['n', w, seed, line.length]); }
  const lockedLine = T.throwTwelve({ world: null, locks: { face: 'plain', hair: 'loose' }, seed: 5 }); const dup2 = lockedLine.some((p, i) => lockedLine.some((q, j) => j < i && sameP(p, q)));
  const six = { face: 'plain', hair: 'loose', beard: 'none', hat: 'none', clothes: 'suit', item: 'none' }, tl = T.throwTwelve({ world: null, locks: six, seed: 4 });
  const fitting = Object.keys(S.builds).filter((b) => T.fits({ ...six, build: b })).length;
  const dup3 = tl.some((p, i) => tl.some((q, j) => j < i && sameP(p, q)));
  ok('R1 nobody stands in a line twice (240 lines in the three worlds and none, twelve each; with two parts locked; and with six locked there are only as many people as the parts can make, each once)', dup.length === 0 && !dup2 && !dup3 && tl.length === fitting && fitting < 12, { dup: dup.slice(0, 3), tl: tl.length, fitting });

  // R2
  const met = []; for (const w of WORLDS) for (const seed of SEEDS) for (const p of T.throwTwelve({ world: w, locks: {}, seed })) { const c = clashes(p); if (c) met.push([w, seed, c]); const b = barred(p); if (b.length) met.push(['bare', w, seed, b[0]]); }
  const hooded = { hair: 'loose', hat: 'hood' }, hoodedLine = T.throwTwelve({ world: null, locks: hooded, seed: 6 });      // a hood has no room for hair: locked together they cannot stand
  ok('R2 the pairs in `no` never meet (every pair of the seven, read from the data), and a face or hat that has no room for hair, beard or hat goes without (240 lines; and a hood with hair locked on it makes nobody)', met.length === 0 && T.fits({ face: 'plain', hair: 'loose', beard: 'none', hat: 'hood', build: 'tall', clothes: 'suit', item: 'none' }) === false && hoodedLine.length === 0, { met: met.slice(0, 3), hooded: hoodedLine.length });

  // R3
  const l1 = T.throwTwelve({ world: null, locks: { face: 'plain' }, seed: 11 }), l2 = T.throwTwelve({ world: null, locks: { build: 'tall', clothes: 'suit' }, seed: 12 }), l3 = T.throwTwelve({ world: null, locks: { hat: 'none', item: 'none' }, seed: 13 });
  const spread = (line, k) => new Set(line.map((p) => p[k])).size;
  ok('R3 a locked part stays in all twelve and the other parts are thrown (a face; build and clothes; no hat and no item)', l1.length === 12 && l1.every((p) => p.face === 'plain') && spread(l1, 'build') >= 6 && spread(l1, 'clothes') >= 6 && spread(l1, 'hair') >= 5
    && l2.length > 0 && l2.every((p) => p.build === 'tall' && p.clothes === 'suit') && spread(l2, 'face') >= 4 && l3.length === 12 && l3.every((p) => p.hat === 'none' && p.item === 'none') && spread(l3, 'clothes') >= 6, { l1: [l1.length, spread(l1, 'build'), spread(l1, 'clothes'), spread(l1, 'hair')], l2: [l2.length, spread(l2, 'face')] });

  // R4
  const inWorld = (w) => SEEDS.slice(0, 20).every((seed) => T.throwTwelve({ world: w, locks: {}, seed }).every((p) => [...w].some((x) => ofWorld(p, x))));
  const seen = new Set(); for (const seed of SEEDS) for (const p of T.throwTwelve({ world: null, locks: {}, seed })) for (const w of 'fts') if (!ofWorld(p, w)) seen.add(w);      // somebody who is not of Fantasy, somebody not of Today, somebody not of Science Fiction
  const lock = { clothes: 'hoodie', face: 'plain', build: 'tall', item: 'xlantern' };       // a hoodie is Today's only; the lantern is not of Today
  const fl = T.throwTwelve({ world: 'f', locks: lock, seed: 21 });
  ok('R4a a world pressed: every person is of it (Fantasy, Today, Science Fiction, and Fantasy with Today, 20 lines each)', inWorld('f') && inWorld('t') && inWorld('s') && inWorld('ft'));
  ok('R4b no world pressed is all of them: there are people who are not of Fantasy, not of Today and not of Science Fiction in the throws', seen.size === 3, [...seen]);
  ok('R4c a world pressed lets go of a locked part that has no place in it (a hoodie in Fantasy; the lantern in Today), and keeps one that has; a build is in every world; none is too',
    J(T.letGo('f', lock)) === J(['clothes']) && J(T.locksFor('f', lock)) === J({ face: 'plain', build: 'tall', item: 'xlantern' }) && J(T.letGo('t', lock)) === J(['item']) && T.letGo(null, lock).length === 0 && T.letGo('s', { hat: 'none', build: 'giant' }).length === 0
    && fl.length === 12 && fl.every((p) => p.face === 'plain' && p.build === 'tall' && p.item === 'xlantern' && p.clothes !== 'hoodie'), { fl: fl.slice(0, 2) });

  // R5
  const seven = { face: 'plain', hair: 'loose', beard: 'none', hat: 'none', build: 'tall', clothes: 'cloak', item: 'none' };
  const q = T.throwTwelve({ world: null, locks: seven, seed: 3 });
  ok('R5 all seven locked: Roll Again is quiet, and one person stands; six locked is not quiet; a world that lets one go makes it not quiet', T.isQuiet(null, seven) === true && T.isQuiet(null, { ...seven, clothes: undefined }) === false && T.isQuiet('t', seven) === false && T.isQuiet('f', seven) === true && q.length === 1 && sameP(q[0], seven), { q });

  // R6
  const needs = (line) => [line.some((p) => p.build === 'child' || p.face === 'old'), line.some((p) => p.build === 'giant'), line.some((p) => p.build === 'child' || p.build === 'short')];
  const lacking = []; for (const w of WORLDS) for (const seed of SEEDS) { const line = T.throwTwelve({ world: w, locks: {}, seed }); const k = needs(line); if (!k.every(Boolean)) lacking.push([w, seed, k]); }
  const evenLine = T.throwTwelve({ world: null, locks: { build: 'even' }, seed: 9 });
  ok('R6a a line of twelve always holds a child or an old person, a very large build and a small one (240 lines)', lacking.length === 0, lacking.slice(0, 3));
  ok('R6b where the locks forbid it the line is still twelve and still not twice (all builds Even: no child, no giant)', evenLine.length === 12 && evenLine.every((p) => p.build === 'even') && !evenLine.some((p, i) => evenLine.some((r, j) => j < i && sameP(p, r))));
  return out;
}

const needs3 = (line) => line.some((p) => p.build === 'child' || p.face === 'old') && line.some((p) => p.build === 'giant') && line.some((p) => p.build === 'child' || p.build === 'short');
// the dice's own line, to compare with: the real source with the evening-out pass turned off
async function r6keep(real) {
  const off = await load(mutT('for (const need of NEEDS) {', 'for (const need of []) {'));
  const keptSame = [], mended = [];
  for (const w of WORLDS) for (const seed of SEEDS) {
    const a = real.throwTwelve({ world: w, locks: {}, seed }), b = off.throwTwelve({ world: w, locks: {}, seed });
    if (needs3(b)) keptSame.push(J(a) === J(b)); else mended.push(1);
  }
  return { kept: keptSame.length, changed: keptSame.filter((x) => !x).length, mended: mended.length };
}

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
  const key = (p) => KINDS.map((x) => p[x]).join('/'), aKeys = a.map(key), repeat = after.filter((p) => aKeys.includes(key(p)));
  ok('D1 the same seed gives the same twelve (faces too), another seed another', J(a) === J(b) && J(a) !== J(c));
  const lk = { face: 'plain', clothes: 'suit', beard: 'none', hat: 'none', item: 'none' }, universe = []; for (const bd of Object.keys(S.builds)) for (const h of [...Object.keys(S.hair), 'none']) { const p = { ...lk, build: bd, hair: h }; if (T.fits(p)) universe.push(p); }
  const isU = (p) => p.build === 'giant' || p.build === 'child', unlisted = universe.filter(isU), lastBig = universe.filter((p) => !isU(p)), nxt = T.throwTwelve({ world: null, locks: lk, seed: 80, last: lastBig });
  ok('D2 the line that stood before does not stand again: none of `last` in the next while the parts make others (everyone but the giants and the children was just seen: the twelve are of them, and the line still has its giant and its child)', repeat.length === 0 && after.length === 12 && unlisted.length >= 12 && nxt.length === 12 && nxt.every((p) => unlisted.some((u) => sameP(u, p))), { repeat: repeat.length, universe: universe.length, unlisted: unlisted.length, nxt: nxt.length });
  // W
  const widths = []; for (const seed of SEEDS.slice(0, 10)) for (const p of T.throwTwelve({ world: null, locks: {}, seed })) widths.push([p, T.roomOf(p)]);
  const PL = { face: 'plain', hair: 'loose', ...NONES, clothes: 'suit' }, wide = (b2) => T.roomOf({ ...PL, build: b2 });
  ok('W1 a person takes room: every width is a real width, a giant takes more than a child, and the wheelchair takes room', widths.every(([, w]) => w > 40 && w < 900) && wide('giant') > wide('child') && wide('seated') > wide('slight') * 0.8, widths.slice(0, 3).map(([, w]) => w));
  const dr = T.inksOf({ ...PL, build: 'tall', clothes: 'cloak' }), dr2 = T.inksOf({ ...PL, build: 'child', clothes: 'cloak' }), dr3 = T.inksOf({ ...PL, build: 'tall', clothes: 'cloak', flip: true });
  ok('W2 a person is drawn: the clothes bent to the build (a child is not a tall one), the head set on the neck, a flip is a flip; the same person the same drawing', dr.inks.length >= 3 && dr.inks.some((i) => i.move && i.move.includes('rotate')) && dr.inks.map((i) => i.d).join() !== dr2.inks.map((i) => i.d).join() && T.roomBox({ ...PL, build: 'child' })[1] > T.roomBox({ ...PL, build: 'even' })[1] + 80 && dr.top > dr2.top && dr3.flip === true && dr.flip === false && J(dr) === J(T.inksOf({ ...PL, build: 'tall', clothes: 'cloak' })), { top: [dr.top, dr2.top] });
  // C
  const black = T.svg({ ...PL, build: 'tall' }), col = T.svg({ ...PL, build: 'tall' }, 'x', { skin: '#E8B48A', main: '#2F5D3A', hair: '#3B2A1E' });
  const fills = (x) => [...x.matchAll(/fill="(#[0-9A-Fa-f]{3,6})"/g)].map((m) => m[1].toUpperCase());
  ok('C1 black is the shapes in one ink (no fill, no stroke); colour is the same person with her colours over an ink edge (the skin, the clothes and the hair as she pressed them; the rest ink)', !/fill="#|stroke=/.test(black.replace(/<defs>.*?<\/defs>/g, '').replace('fill-rule="evenodd"', '')) && fills(col).includes('#E8B48A') && fills(col).includes('#2F5D3A') && fills(col).includes('#3B2A1E') && col.includes('stroke="#14171A"') && col.includes('stroke-width="6.5"'), { black: black.slice(0, 80), n: fills(col).length });
  const HAT = { face: 'plain', hair: 'loose', beard: 'none', hat: 'widehat', build: 'tall', clothes: 'suit', item: 'none' };
  const hatted = T.svg(HAT, 'a'), hatted2 = T.svg(HAT, 'b');
  ok('C2 hair under a hat is clipped to the hat\'s room, and the ids of two people on one sheet do not meet', /clip-path="url\(#a-lid1\)"/.test(hatted) && /clipPath id="a-lid1"/.test(hatted) && /clipPath id="b-lid1"/.test(hatted2) && !hatted.includes('b-lid'));
  // X  the four changes of 9:42 pm (people2.ts): each part's own edge, a thing in the right hand turned over, a glove, bare skin that is not skin; and what is held or worn in front cut round by light in black
  const SHEET = { ...S, clothes: { ...S.clothes, plate: { ...S.clothes.plate, glove: 'metal' } }, faces: { ...S.faces, plain: { ...S.faces.plain, skin: 'light' } } };
  const lantern = (clothes) => T.inksOf({ ...PL, build: 'tall', clothes, item: 'xlantern' }), itemMove = (q) => q.inks.find((i) => i.r === 'item' && i.move)?.move ?? '';
  const withLantern = T.svg({ ...PL, build: 'tall', clothes: 'plate', item: 'xlantern' }), withoutItem = T.svg({ ...PL, build: 'tall', clothes: 'plate' });
  const inColour = T.svg({ ...PL, build: 'tall', clothes: 'plate', item: 'xlantern' }, 'x', { skin: '#E8B48A', main: '#2F5D3A', item: '#9A4B2B' });
  ok('X1 in colour each part draws its own edge (4.4 wide, just before its colours) over the 6.5 edge; black has neither', inColour.includes('stroke-width="4.4"') && inColour.includes('stroke-width="6.5"') && !black.includes('stroke-width="4.4"'));
  ok('X2 a thing drawn for the left hand is turned over in the right: the lantern in the cloak\'s hand (left of the body) is not, in the scout\'s hand (right) it is', /scale\(-/.test(itemMove(lantern('scout'))) && !/scale\(-/.test(itemMove(lantern('plate')))
    && T.roomBox({ ...PL, build: 'tall', clothes: 'scout', item: 'xlantern' }) !== undefined, { scout: itemMove(lantern('scout')).slice(0, 60), plate: itemMove(lantern('plate')).slice(0, 60) });
  const fistOf = (q) => q.inks.find((i) => i.whole && i.own && i.move && !i.d.includes('M-')), gl = T.inksOf({ ...PL, build: 'tall', clothes: 'plate', item: 'xlantern' }, SHEET), plainFist = T.inksOf({ ...PL, build: 'tall', clothes: 'plate', item: 'xlantern' });
  ok('X3 a glove: where the clothes carry one the drawn fist is made of it, and where they do not it is skin', gl.inks.filter((i) => i.whole && i.own && i.r === 'metal').length === 1 && plainFist.inks.filter((i) => i.whole && i.own && i.r === 'metal').length === 0 && plainFist.inks.filter((i) => i.whole && i.own && i.r === 'skin').length === 1, { gl: gl.inks.filter((i) => i.whole).map((i) => i.r), pl: plainFist.inks.filter((i) => i.whole).map((i) => i.r) });
  const bare = T.inksOf({ ...PL, build: 'tall', clothes: 'body' }, SHEET), bare0 = T.inksOf({ ...PL, build: 'tall', clothes: 'body' });
  ok('X4 a face may say what its owner\'s bare hands, arms and legs are made of (a skeleton: light): the body takes it and the face itself stays what it was', bare.inks.some((i) => i.r === 'light') && !bare0.inks.some((i) => i.r === 'light') && bare0.inks.every((i) => i.r !== 'metal') && bare.inks.filter((i) => i.r === 'skin').length >= 1 && bare.inks.length === bare0.inks.length, { bare: bare.inks.map((i) => i.r).join(), bare0: bare0.inks.map((i) => i.r).join() });
  ok('X5 in black what is held in front is cut round with a line of light (a mask), and a person with nothing held has none', /<mask /.test(withLantern) && withLantern.includes('stroke-width="7"') && !/<mask /.test(withoutItem) && /mask="url\(#p-cut1\)"/.test(withLantern));
  // L
  const line = T.throwTwelve({ world: null, locks: {}, seed: 31 }), L = T.setLine(line, 24), W = line.map((p) => T.roomOf(p));
  const gaps = L.from.slice(1).map((f, i) => Math.round((f - L.to[i]) * 10) / 10), svgLine = T.lineSvg(line, 24);
  ok('L1 a line is set like type: each one\'s own width, one gap of 24, no dead ground (the first at 0, the last ending at the width); the line is one svg with twelve people on one ground', L.from[0] === 0 && gaps.every((g) => g === 24) && Math.abs(L.to[11] - L.width) < 0.11 && L.from.every((f, i) => Math.abs(L.to[i] - f - W[i]) < 0.11) && (svgLine.match(/<g data-person=/g) ?? []).length === 12 && svgLine.includes(`viewBox="-4 0 ${Math.round((L.width + 8) * 10) / 10} 720"`), { gaps: gaps.slice(0, 3), width: L.width });
  // T
  const ms = []; for (let i = 0; i < 31; i++) { const t0 = performance.now(); T.throwTwelve({ world: null, locks: {}, seed: 500 + i }); ms.push(performance.now() - t0); }
  ms.sort((x, y) => x - y); const med = ms[15];
  console.log('  throw median ' + (Math.round(med * 100) / 100) + ' ms');
  ok('T1 a throw is under 10 ms (their number is 4); the median of 31 here', med < 10, Math.round(med * 10) / 10);
  // S
  let ticks = 0; const off = T.subscribeTriedOn(() => { ticks += 1; });
  const mk = () => ({ face: 'plain', hair: 'loose', beard: 'none', hat: 'none', build: 'tall', clothes: 'cloak', item: 'none', flip: true });
  const p1 = mk(), first = T.getTriedOn();
  T.tryOn(p1); const got = T.getTriedOn(); p1.face = 'long';
  T.tryOn(mk()); const afterSame = ticks, kept = T.getTriedOn();
  T.tryOn({ ...mk(), flip: false }); const afterFlip = ticks;
  T.tryOn({ ...mk(), flip: false, colours: { skin: '#E8B48A' } }); const afterColour = ticks;
  T.tryOn({ ...mk(), flip: false, colours: { skin: '#E8B48A' } }); const afterColour2 = ticks;
  T.tryOn(null); const gone = T.getTriedOn(), afterNull = ticks; T.tryOn(null); off();
  ok('S1 tried.ts: nothing at first; a person tried on is held (a copy); the same names, way and colours is no change; a flip is, a colour is; null points away, once', first === null && got && got.face === 'plain' && afterSame === 1 && kept.face === 'plain' && afterFlip === 2 && afterColour === 3 && afterColour2 === 3 && gone === null && afterNull === 4 && ticks === 4, { first, ticks });
  ok('S2 tried.ts offers a hook for a Card (useTriedOn) and imports nothing of the shapes, the drawing or the throw', typeof T.useTriedOn === 'function' && !/from '\.\/(shapes|throw|draw)'/.test(over.tried ?? TRIED));
  // P
  const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  const mine = files(DIR).filter((f) => /\.tsx?$/.test(f)), banned = /\b(document|window|localStorage|sessionStorage|fetch|XMLHttpRequest|navigator)\b/;
  const dirty = mine.filter((f) => banned.test(fs.readFileSync(f, 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).map((l) => l.replace(/\/\/.*$/, '')).join('\n'))).map((f) => path.basename(f));
  ok('P1 studio/people/ has no DOM, network or storage in it', dirty.length === 0, dirty);
  const loaders = (list) => list.filter(({ file, text }) => !file.includes(`${path.sep}studio${path.sep}people${path.sep}`) && /^\s*(import|export)\b[^;\n]*from\s+['"][^'"]*studio\/people\/(throw|draw|shapes|tray|people\.json)['"]/m.test(text)).map(({ file }) => path.basename(file));
  const everyone = files(SRC).filter((f) => /\.tsx?$/.test(f)).map((file) => ({ file, text: fs.readFileSync(file, 'utf8') }));
  const fake = [{ file: path.join(SRC, 'pages', 'PageEditor.tsx'), text: "import { throwTwelve } from '../studio/people/throw';\n" }, { file: path.join(SRC, 'pages', 'Other.tsx'), text: "import { svg } from '../studio/people/draw';\n" }];
  ok('P2 nothing outside studio/people/ loads draw.ts, throw.ts or the shapes by import (the tray uses import(); a Page loads none of it); and the scan sees a bad one', loaders(everyone).length === 0 && loaders(fake).length === 2, loaders(everyone));
  return out;
}

const MUTANTS = [
  ['a part is changed (the plain face is another shape)', mutJ((d) => { d.faces.plain.d = d.faces.long.d; }), 'F', /^F1\b/],
  ['a part is taken away (the cloak)', mutJ((d) => { delete d.clothes.cloak; }), 'F', /^F1\b|^F2\b/],
  ['a part\'s second paper is changed (the gown\'s trim)', mutJ((d) => { d.clothes.gown.over[0].r = 'metal'; }), 'F', /^F1\b/],
  ['a build is changed (tall is a hair taller)', mutJ((d) => { d.builds.tall.head = 1.07; }), 'F', /^F1\b/],
  ['nobody-twice is not asked', mutT('|| out.some((o) => same(o, p)) ||', '||'), 'F', /^R1\b/],
  ['the pairs that never meet meet', mutT("if (a !== b && bad.includes(p[b])) return false;", "if (false) return false;"), 'F', /^R2\b/],
  ['a hat with no room for hair is given hair', mutT("if ((bare.includes('h') && p.hair !== 'none') ||", "if ((false) ||"), 'F', /^R2\b/],
  ['a lock is not kept', mutT("const pick = (k: Kind): string => locks[k] ?? ((", "const pick = (k: Kind): string => ((") , 'F', /^R3\b/],
  ['the other parts are never thrown (always the first of each)', mutT("|| !all[k].length ? 'none' : all[k][Math.floor(rnd() * all[k].length)]);", "|| !all[k].length ? 'none' : all[k][0]);"), 'F', /^R3\b/],
  ['a world is not asked of the people', mutT("live = next; if (!live) return false;", "live = onlyOf(world);"), 'F', /^R4a\b/],
  ['no world is one world (Fantasy)', mutT("const onlyOf = (world: Worlds | undefined): string => world && world.length ? world : WORLDS;", "const onlyOf = (world: Worlds | undefined): string => world && world.length ? world : 'f';"), 'F', /^R4b\b/],
  ['a world does not let go of a lock', mutT("return !q || [...onlyOf(world)].some((w) => q.world.includes(w));", "return true;"), 'F', /^R4c\b/],
  ['Roll Again is never quiet', mutT("KINDS.every((k) => keep[k] !== undefined)", "false"), 'F', /^R5\b/],
  ['the line is not evened out', mutT('for (const need of NEEDS) {', 'for (const need of []) {'), 'F', /^R6a\b/],
  ['a line is evened out even where it was already enough', mutT('if (people.some(need)) continue;', ''), 'rest', /^R6c\b/],
  ['the seed is not the seed', mutT("const keep = locksFor(world, locks, s), rnd = dice(seed)", "const keep = locksFor(world, locks, s), rnd = dice(Date.now() + Math.random())"), 'rest', /^D1\b/],
  ['the last line may stand again', mutT("const p = deal(s, rnd, world, keep, people, used, last) ?? deal", "const p = deal(s, rnd, world, keep, people, used, []) ?? deal"), 'rest', /^D2\b/],
  ['a person takes no room', mutD("export const roomOf = (p: Person, s: ShapeSet = SHAPES): number => { const [l, , r] = roomBox(p, s); return r1(r - l); };", "export const roomOf = (p: Person, s: ShapeSet = SHAPES): number => 0;"), 'rest', /^W1\b|^L1\b/],
  ['a build does not bend the clothes', mutD("fy(v) + over * k", "v + over * k"), 'rest', /^W2\b/],
  ['colour is not her colours', mutD("` fill=\"${colours[i.r] ?? (i.r === 'chair'", "` fill=\"${(i.r === 'chair'"), 'rest', /^C1\b/],
  ['each part has no edge of its own', mutD("for (const i of l) { if (i.own) out.push(one(i, inner)); out.push(one(i, col(i))); }", "for (const i of l) { out.push(one(i, col(i))); }"), 'rest', /^X1\b/],
  ['a thing in the right hand is not turned over', mutD("side = gx > 0 ? -1 : 1", "side = 1"), 'rest', /^X2\b/],
  ['a glove is not worn', mutD("r: c.glove ?? 'skin', own: true", "r: 'skin', own: true"), 'rest', /^X3\b/],
  ['bare skin is always skin', mutD("if (i.r === 'skin' && !own.has(i.d)) i.r = face.skin;", "if (false) i.r = face.skin;"), 'rest', /^X4\b/],
  ['a face\'s own skin is changed as well', mutD("if (i.r === 'skin' && !own.has(i.d)) i.r = face.skin;", "if (i.r === 'skin') i.r = face.skin;"), 'rest', /^X4\b/],
  ['black is not cut round', mutD("if ((i.over && !i.whole) || i.cut) { mine.push(one(i, '')); continue; }", "if (false) { mine.push(one(i, '')); continue; }"), 'rest', /^X5\b/],
  ['black has an edge', mutD("shut(); acc.push(one(i, ''));", "shut(); acc.push(one(i, ` fill=\"${INK}\" stroke=\"${INK}\"`));"), 'rest', /^C1\b/],
  ['two people on one sheet share their clip ids', mutD("const id = `${idBase}-lid${++uid}`;", "const id = `lid${++uid}`;"), 'rest', /^C2\b/],
  ['hair is not clipped under a hat', mutD("put(s.hair[p.hair], 'hair', head, hat?.lid ? { clip: hat.lid } : {});", "put(s.hair[p.hair], 'hair', head, {});"), 'rest', /^C2\b/],
  ['the gap is not kept in a line', mutD("at += r - l + gap;", "at += r - l;"), 'rest', /^L1\b/],
  ['a throw is slow', mutT("for (let t = 0; t < 500; t++) {", "for (let t = 0; t < 50000; t++) {"), 'rest', /^T1\b|^R6/],
  ['the same person again is a change', mutU("const same = cur === person || (", "const same = cur === person && ("), 'rest', /^S1\b/],
  ['a colour is not a change', mutU(" && JSON.stringify(cur.colours ?? null) === JSON.stringify(person.colours ?? null)", ""), 'rest', /^S1\b/],
  ['a person tried on is held, not copied', mutU("cur = person ? { ...person, colours: person.colours ? { ...person.colours } : undefined } : null;", "cur = person;"), 'rest', /^S1\b/],
  ['tried.ts pulls the shapes in', mutU("import { KINDS, type Person } from './types';", "import { KINDS, type Person } from './types';\nimport { SHAPES } from './shapes';"), 'rest', /^S2\b/],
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
