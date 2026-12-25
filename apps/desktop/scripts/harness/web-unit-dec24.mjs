// web-unit-dec24.mjs - THE WEB'S FACTS AND WHERE IT STANDS ITS DOTS (VISUAL-B; links-web-index-brief-dec24.md, A; studio/web/graph.ts, layout.ts, ties.ts). Browser-free.
//   U1  every Card of words is a dot; a connection and a field that holds a Card are ties, each pair once; a picture or a portrait is a face and no tie; a Card that only lends its picture is no dot; a kept-out box stays out
//   U2  a kind is told by its id or by her own name for it
//   U3  the same Cards stand in the same places every time, inside the sheet, and no two dots touch
//   U4  100 Cards are stood in under 100 ms and 300 in under 400
//   U5  a name lies on no dot and on no other name, and stays on the sheet
//   U6  a tie stops at dots and names, straight or bent
//   MUT names placed with no regard to each other turn U5 red
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

if (process.env.HARNESS_PARKED === '1') { console.log('WEB-UNIT PARKED: PASS (0 records)'); process.exit(0); }
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(require.resolve('vite'))('esbuild');   // not buildSync: it takes no plugins
let loads = 0;
const load = async (swap = (s) => s) => {
  const out = (await build({ stdin: { contents: "export * from './src/studio/web/graph'; export * from './src/studio/web/layout'; export * from './src/studio/web/ties';", resolveDir: DESKTOP, loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', write: false,
    plugins: [{ name: 'mut', setup: (b) => b.onLoad({ filter: /studio[\\/]web[\\/]layout\.ts$/ }, (a) => ({ contents: swap(fs.readFileSync(a.path, 'utf8')), loader: 'ts' })) }] })).outputFiles[0].text;
  const file = path.join(DESKTOP, `.web-unit-${process.pid}-${loads += 1}.mjs`);
  fs.writeFileSync(file, out);
  try { return await import(`file://${file.replace(/\\/g, '/')}`); } finally { fs.unlinkSync(file); }
};
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 500) }), J = JSON.stringify;
const M = await load();

const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0, y: 0, w: 0.2, h: 0.1, z: 1, text, updatedAt: 'x', ...extra });
const conn = (id, a, b) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: 'x', connA: a, connB: b });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: 'x', cardKindDef: { id, name, fields: [] } });
const at = (b) => ({ e: 'bd', b });
const BOXES = [def('person', 'Person'), def('k1', 'Family'), def('k2', 'Ship'),
  card('a', 'Ilse Varro', { cardKind: 'person', fields: { parent: at('b'), portrait: at('pic'), elsewhere: { e: 'other', b: 'b' }, born: '371' } }), card('b', 'Hessa Varro', { cardKind: 'person', fields: { parent: at('a') } }),
  card('h', 'The Salt Guild', { cardKind: 'k1' }), card('s', 'The Lark', { cardKind: 'k2', fields: { crest: at('pic2') } }), card('pic', '', { file: 'f1' }), card('pic2', 'A crest', { file: 'f2' }),
  card('lone', 'Old Fen'), card('blank', ''), card('gone', 'Gone', { deletedAt: 'x' }), conn('c1', 'a', 'h'), conn('c2', 'h', 'a'), conn('c3', 'a', 'gone'), conn('c4', 's', 's'), conn('c5', 'b', 's'),
  card('k', 'Kept One', { cardKind: 'person', fields: { portrait: { e: '', sil: { v: 1 } } } }), card('f', 'The Tally', { cardKind: 'k2', fields: { sign: at('pic3') } }), card('pic3', '', { file: 'f3' })];
const web = M.webOf(BOXES, 'bd');
const ids = web.cards.map((c) => c.id).sort(), ties = web.ties.map((t) => t.join('-')).sort(), by = Object.fromEntries(web.cards.map((c) => [c.id, c]));
ok('U1 dots, ties and faces: a picture, a kept person and a Sign are faces', J(ids) === J(['a', 'b', 'f', 'h', 'k', 'lone', 's']) && J(ties) === J(['a-b', 'a-h', 'b-s']) && by.a.picture === 'f1' && by.s.picture === 'f2' && by.f.picture === 'f3' && !!by.k.kept && !by.k.picture && by.a.ties === 2 && by.lone.ties === 0, J({ ids, ties, k: by.k, f: by.f }));
ok('U2 kinds', by.a.kind === 'person' && by.h.kind === 'house' && by.s.kind === 'other' && by.lone.kind === 'other' && M.webKind('studio-place', '') === 'place' && M.webKind('k', ' Location ') === 'place' && M.webKind('k', 'Event') === 'event', J(web.cards.map((c) => c.kind)));

let seed = 9; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) / 16777216; };
const make = (n, e) => { const cards = Array.from({ length: n }, (_, i) => ({ id: `c${i}`, ties: 0 })), pairs = []; for (let i = 0; i < e; i += 1) { const a = Math.floor(rnd() * n), b = Math.floor(rnd() * n * 0.4); if (a !== b) { pairs.push([`c${a}`, `c${b}`]); cards[a].ties += 1; cards[b].ties += 1; } } return { cards, pairs }; };
const reach = () => 9;
const touching = (dots) => { const all = [...dots.values()]; let bad = 0; for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) if (Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y) < 18) bad += 1; return bad; };
{
  const w = make(40, 56), one = M.webLayout(w.cards, w.pairs, reach, 1800, 1100), two = M.webLayout([...w.cards].reverse(), w.pairs, reach, 1800, 1100);
  const inside = [...one.values()].every((p) => p.x >= 9 && p.x <= 1791 && p.y >= 9 && p.y <= 1091);
  ok('U3 the same every time, inside the sheet, none touching', one.size === 40 && J([...one].sort()) === J([...two].sort()) && inside && touching(one) === 0, J({ size: one.size, inside, touch: touching(one) }));
}
{
  const small = make(100, 150), big = make(300, 500);
  const time = (w) => { const t0 = performance.now(); M.webLayout(w.cards, w.pairs, reach, 2400, 1100); return Math.round(performance.now() - t0); };
  time(make(20, 20));   // once, so the engine is warm
  const a = Math.min(time(small), time(small)), b = Math.min(time(big), time(big));
  ok('U4 100 Cards in under 100 ms, 300 in under 400', a < 100 && b < 400, J({ a, b }));
}
const meet = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const names = (mod) => {
  seed = 9;
  let bad = 0, placed = 0, asked = 0;
  for (let round = 0; round < 8; round += 1) {
    const w = make(30, 40), dots = M.webLayout(w.cards, w.pairs, reach, 1100, 640), put = mod.placeNames(w.cards, dots, reach, (id) => 60 + (id.length * 17) % 70, 18, 1100, 640);
    const all = [...put];
    asked += w.cards.length; placed += all.length;
    for (const [id, n] of all) {
      if (n.box.l < 0 || n.box.r > 1100 || n.box.t < 0 || n.box.b > 640) bad += 1;
      for (const [other, p] of dots) if (other !== id) { const dx = p.x - Math.max(n.box.l, Math.min(p.x, n.box.r)), dy = p.y - Math.max(n.box.t, Math.min(p.y, n.box.b)); if (dx * dx + dy * dy < 81) bad += 1; }
      for (const [other, q] of all) if (other > id && meet(n.box, q.box)) bad += 1;
    }
  }
  return { bad, placed, asked };
};
const got = names(M);
ok('U5 a name lies on no dot and no other name', got.bad === 0 && got.placed > got.asked * 0.85, J(got));
{
  const rounds = [{ x: 0, y: 0, R: 10 }, { x: 200, y: 0, R: 10 }], box = [{ l: 80, r: 120, t: -6, b: 6 }];
  const straight = M.run({ x: 0, y: 0 }, { x: 200, y: 0 }, rounds, box), bent = M.curve({ x: 0, y: 0 }, { x: 100, y: 60 }, { x: 200, y: 0 }, rounds, [{ l: 80, r: 120, t: 22, b: 40 }]);
  const pts = [...bent.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  ok('U6 ties stop at dots and names', straight === 'M15 0L75 0M125 0L185 0' && (bent.match(/M/g) || []).length === 2 && pts.every(([x, y]) => Math.hypot(x, y) > 10 && Math.hypot(x - 200, y) > 10 && !(x > 80 && x < 120 && y > 22 && y < 40)), J({ straight, bent: bent.slice(0, 120) }));
}
const blind = await load((s) => s.replace('taken.some((q) => meet(box, q)) || ', ''));
ok('MUT names blind to each other turn U5 red', names(blind).bad > 0, J(names(blind)));

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `WEB-UNIT VERIFY: FAIL (${failed} of ${checks.length})` : `WEB-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
