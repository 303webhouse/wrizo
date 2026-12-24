// WOODS, MARSHES, AND A LINE THAT IS A RIVER (MOBILE-B; Fable, Dec 23, terrain-build-brief-dec23.md part E, `studio/land/cover.ts`; Nick, 7:18 pm: what may be saved is where her woods and marshes grow and which of
// her lines are rivers, roads or borders, and nothing else). Browserless: the real studio/land/cover.ts bundled with esbuild.
//   K1  the cover packs small: an empty one is nothing, a full one under 3 KB, it reads back; a land kept before reads as nothing; one it cannot read is left (null)
//   K2  a random land grows woods on dry ground away from the shore and below the high ground, never one tree alone; the same land, the same woods
//   K3  marshes stand only on low ground by the sea, a river's mouth or a lake
//   K4  Sea and Hills move the woods gently: a small lift keeps most of them where they were
//   K5  her brush paints woods and marsh on land only; Clear takes them off, and a stream it passes over becomes "no stream"
//   K6  a cleared river goes, and the streams that fed it; the others stay; a land she drew has none of the app's streams
//   K7  a river she draws widens as it goes and stops at the shore
//   K8  a road's end catches on a place near it, and no farther
//   K9  nothing given is changed
//   K10 growing is quick (the middle of nine under 40 ms)
//
// Run:  node apps/desktop/scripts/harness/cover-unit.mjs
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
const WANT = 10;
if (!fs.existsSync(path.join(SRC, 'studio', 'land', 'cover.ts'))) {
  console.log('FAIL  src/studio/land/cover.ts does not exist yet\n\nCOVER-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './studio/land/cover'; export { W, H, SEA, SHAPES, roll, heightAt } from './studio/land/land'; export { linesOf } from './studio/land/lines';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const { W, H, SEA } = m;
const CELL = 1600 / (W - 1);
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const lands = () => m.SHAPES.flatMap((s) => [1, 2, 3, 4].map((n) => m.roll(s, n * 977)));
const count = (c, v) => c.reduce((n, x) => n + (x === v ? 1 : 0), 0);
const dry = (l) => l.z.reduce((n, v) => n + (v >= SEA ? 1 : 0), 0);
const nearSea = (l, k, reach) => { const x = k % W, y = (k - x) / W; for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= W || b >= H) continue; if (l.z[b * W + a] < SEA && Math.hypot(dx, dy) <= reach) return true; } return false; };
const inTwoByTwo = (c, k) => { const x = k % W, y = (k - x) / W; return [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([ox, oy]) => { const a = x + ox, b = y + oy; return a >= 0 && b >= 0 && a + 1 < W && b + 1 < H && [0, 1, W, W + 1].every((d) => c[b * W + a + d] === c[k]); }); };
const line = (x0, y0, x1, y1, n = 12) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);

run('K1: the cover packs small, reads back, and one it cannot read is left', () => {
  const empty = m.emptyCover();
  const full = Uint8Array.from({ length: W * H }, (_, i) => i % 4);
  const held = m.holdCover(full), back = m.readCover(held);
  const old = m.readCover(undefined), strange = m.readCover('c9:abc'), broken = m.readCover('c1:!!');
  return [m.holdCover(empty) === '' && held.length < 3000 && !!back && back.every((v, i) => v === full[i]) && !!old && old.length === W * H && count(old, 0) === W * H && strange === null && broken === null, J([m.holdCover(empty).length, held.length, strange, broken])];
});
run('K2: woods on dry ground away from the shore and below the high ground, never one tree alone, the same each time', () => {
  const out = lands().map((l) => {
    const c = m.grow(l), again = m.grow(l);
    const woods = [...c.keys()].filter((k) => c[k] === m.WOODS);
    const good = woods.every((k) => l.z[k] >= SEA && !nearSea(l, k, 1) && (l.z[k] - SEA) / (255 - SEA) <= 0.55 && inTwoByTwo(c, k));
    return [good, c.every((v, i) => v === again[i]), woods.length / Math.max(1, dry(l))];
  });
  const shares = out.map((o) => o[2]);
  return [out.every(([g, s]) => g && s) && shares.filter((v) => v > 0.05).length >= 16 && shares.every((v) => v <= 0.3), J([out.filter((o) => !o[0]).length, out.filter((o) => !o[1]).length, Math.min(...shares).toFixed(3), Math.max(...shares).toFixed(3)])];
});
run('K3: marshes only on low ground by the sea, a river\'s mouth or a lake', () => {
  let marsh = 0, bad = 0;
  for (const l of lands()) {
    const c = m.grow(l);
    for (const k of c.keys()) if (c[k] === m.MARSH) { marsh += 1; if (l.z[k] < SEA || (l.z[k] - SEA) / (255 - SEA) >= 0.085) bad += 1; }
  }
  return [marsh > 0 && bad === 0, J([marsh, bad])];
});
run('K4: a small lift of the land keeps most of her woods where they were', () => {
  const kept = lands().slice(0, 10).map((l) => {
    const up = { ...l, z: Uint8Array.from(l.z, (v) => (v >= SEA ? Math.min(250, v + 6) : v)) };
    const a = m.grow(l), b = m.grow(up);
    const both = a.reduce((n, v, i) => n + (v === m.WOODS && b[i] === m.WOODS ? 1 : 0), 0);
    return both / Math.max(1, count(a, m.WOODS));
  });
  return [kept.every((v) => v > 0.7), J(kept.map((v) => v.toFixed(2)))];
});
run('K5: her brush paints on land only; Clear takes woods and marsh off, and a stream under it becomes "no stream"', () => {
  const l = m.roll('island', 7);
  const painted = m.paint(m.emptyCover(), l, line(0, 500, 1600, 500), 80, m.WOODS);
  const onSea = [...painted.keys()].some((k) => painted[k] === m.WOODS && l.z[k] < SEA);
  const marsh = m.paint(painted, l, line(0, 300, 1600, 300), 60, m.MARSH);
  const streams = new Set([...marsh.keys()].filter((k) => marsh[k] === m.WOODS).slice(0, 5));
  const cleared = m.clear(marsh, line(0, 500, 1600, 500), 120, streams);
  return [!onSea && count(painted, m.WOODS) > 50 && count(marsh, m.MARSH) > 0 && count(cleared, m.WOODS) === 0 && [...streams].every((k) => cleared[k] === m.NO_STREAM) && count(cleared, m.NO_STREAM) === streams.size && count(cleared, m.MARSH) <= count(marsh, m.MARSH), J([count(painted, m.WOODS), count(marsh, m.MARSH), count(cleared, m.NO_STREAM)])];
});
run('K6: a cleared river goes with the streams that fed it; a land she drew has none of the app\'s', () => {
  const l = lands().find((x) => { const r = m.linesOf(x).rivers; return r.some((a) => a.end === 'river') && r.length >= 3; });
  const rivers = m.linesOf(l).rivers;
  const trib = rivers.find((r) => r.end === 'river'), mouth = trib.cells[trib.cells.length - 1];
  const main = rivers.find((r) => r !== trib && r.cells.includes(mouth));
  const c = m.emptyCover();
  c[main.cells[0]] = m.NO_STREAM;
  const left = m.streamsLeft(rivers, c, false);
  return [!!main && !left.includes(main) && !left.includes(trib) && left.length < rivers.length && m.streamsLeft(rivers, m.emptyCover(), false).length === rivers.length && m.streamsLeft(rivers, m.emptyCover(), true).length === 0, J([rivers.length, left.length])];
});
run('K7: a river she draws widens as it goes and stops at the shore', () => {
  const l = m.roll('coast', 3, 'east');
  const r = m.riverLine(line(200, 500, 1590, 500, 40), l);
  const widths = r.widths, last = r.points[r.points.length - 1];
  const rising = widths.every((w, i) => i === 0 || w >= widths[i - 1]);
  const dryAll = r.points.slice(0, -1).every(([x, y]) => m.heightAt(l, x / 1600, y / 1000) >= 0);
  return [r.points.length === widths.length && r.points.length > 2 && rising && widths[0] === 1 && widths[widths.length - 1] === 3 && dryAll && last[0] < 1590, J([r.points.length, widths[0], widths[widths.length - 1], last])];
});
run('K8: a road\'s end catches on a place near it, and no farther', () => {
  const places = [[100, 100], [900, 500]];
  const got = m.roadLine([[115, 108], [500, 300], [880, 512]], places, 30), far = m.roadLine([[160, 160], [500, 300]], places, 30);
  return [J(got[0]) === J([100, 100]) && J(got[2]) === J([900, 500]) && J(got[1]) === J([500, 300]) && J(far[0]) === J([160, 160]), J([got, far])];
});
run('K9: nothing given is changed', () => {
  const l = m.roll('islands', 5), z = Uint8Array.from(l.z), c = m.grow(l), was = Uint8Array.from(c), path = line(100, 100, 900, 700), pts = J(path);
  m.paint(c, l, path, 90, m.WOODS); m.clear(c, path, 90, new Set([1, 2])); m.riverLine(path, l); m.roadLine(path, [[100, 100]], 30); m.streamsLeft(m.linesOf(l).rivers, c, false);
  return [l.z.every((v, i) => v === z[i]) && c.every((v, i) => v === was[i]) && J(path) === pts, ''];
});
run('K10: growing is quick', () => {
  const l = m.roll('headland', 9);
  const times = [];
  for (let i = 0; i < 9; i += 1) { const from = performance.now(); m.grow(l); times.push(performance.now() - from); }
  const mid = times.sort((a, b) => a - b)[4];
  return [mid < 40, `${Math.round(mid * 10) / 10} ms`];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nCOVER-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
