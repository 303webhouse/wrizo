// nomad-sky-map.mjs - BROWSERLESS checks for NOMAD's sky and walks as Nick asked for them on Dec 26, 6:02 pm (Fable's brief of 7:35 pm): what is chosen, where it stands, which walk comes next, what is kept, and how small a goal may be. No browser, no box turn.
//   B1-B3  the book: at least 240 constellations, each with a name, words and stars of its own; a word belongs to one of them; death and grief call a candle or a willow, never a grave, and no illness or weapon of today is there
//   B4     (Nick, Dec 30, 10:48 pm: "limit the total number of stars that can make up a constellation") five to nine stars each, no two close together
//   C1-C6  the choice: her own words call it, from the last thousand; none comes twice on a Page until every one has; two families even, the later word; plurals; nothing to go by: the names she gave, then by lot, the same every time
//   P1-P4  the map: the same after a reload; never on her words, the rail or the land; the constellation's own stars are hidden among the others; one more finished goal moves none that stands
//   P5     (Nick, the same: found again in every mode) a constellation stands clear of her words at Free Write's size too, where a side has the room; and it is larger than it was
//   O1     the stars come out over the goal, one with her first words, and the last only short of it
//   W1-W3  the walks: twenty, near to far, turning back and forth, some across the whole window and some on one side; each Page in its own order, none twice until all have been
//   K1-K2  a constellation she clicked stays lit on every device: the later click stands, whichever copy is merged into which
//   G1     a goal in Nomad is 250 words or 24 lines at the least, and what it was in every other theme
//   MUT    mutants each turn their own line red.
// Run: node apps/desktop/scripts/harness/nomad-sky-map.mjs  ->  "NOMAD-SKY-MAP VERIFY: PASS (n checks)" or "NOMAD-SKY-MAP VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), J = JSON.stringify;
const results = [], ok = (name, pass, detail) => { results.push(!!pass); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${pass || detail === undefined ? '' : ' :: ' + (typeof detail === 'string' ? detail : J(detail)).slice(0, 700)}`); };
const require = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(require.resolve('vite'))('esbuild');
let n = 0;
/** The app's own files, bundled; `swap` changes one of them first (a mutant). */
async function load(swap) {
  const all = "export * from './src/nomad/sky/choose'; export * from './src/nomad/sky/map'; export { readWalk, walkFor } from './src/nomad/sky/walk/tread'; export { BOOK } from './src/nomad/sky/book'; export { lie, nightPic } from './src/nomad/dunes'; export { mergeSky, keepGoal, lightGoal } from './src/store/keptSky'; export { skyGoal } from './src/nomad/progressMath';";
  let hit = !swap;
  const plugin = { name: 'swap', setup(b) { if (!swap) return; b.onLoad({ filter: new RegExp(swap[0].replace(/[/.]/g, '[\\\\/.]') + '$') }, (a) => { const was = fs.readFileSync(a.path, 'utf8'), now = was.replace(swap[1], swap[2]); hit = now !== was; return { contents: now, loader: 'ts' }; }); } };
  const out = await build({ stdin: { contents: all, resolveDir: DESKTOP, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', plugins: [plugin] });
  return { hit, m: await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text + `\n//${n++}`).toString('base64')) };
}
const words = (s) => s.toLowerCase().match(/[a-z']+/g) ?? [];
const say = (w, k) => Array.from({ length: k }, () => w);
const PLAIN = words('and then the one that was there went on to the other for a while');
const chooser = (m) => (o) => m.chooseFigure({ words: [], used: [], hints: [], seed: 'p|0|250words', ...o }).name;
const SIZES = [[2560, 1250], [1920, 1080], [1366, 768], [1366, 625], [1280, 590]];
const ground = (m, w, h) => { const p = m.nightPic(w), l = m.lie(p, w, h, 'foot'), pw = Math.min(w * 0.42, 760), left = (w - pw) / 2; return { w, h, low: l.y + p.top * l.k - 6, page: { l: left, r: left + pw, t: 90, b: h }, signs: [{ l: 10, t: 80, r: 60, b: h - 60 }, { l: w - 300, t: 20, r: w - 20, b: 60 }] }; };
const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

// ---- each rule as a function, so that a mutant can be asked the same thing
const R = {
  B1: (m) => { const rows = m.BOOK.trim().split('\n').map(m.readRow), bad = rows.filter((r) => !r.name || !r.title || r.words.length < 2 || r.stars.length < 6 || r.edges.length < 5 || r.stars.some(([a, b]) => !(a >= 0 && a <= 1 && b >= 0 && b <= 1))).map((r) => r.name); return [rows.length >= 240 && new Set(rows.map((r) => r.name)).size === rows.length && !bad.length, { rows: rows.length, bad }]; },
  B2: (m) => { const own = new Map(), twice = []; for (const r of m.BOOK.trim().split('\n').map(m.readRow)) for (const w of r.words) { if (own.has(w)) twice.push([w, own.get(w), r.name]); own.set(w, r.name); } return [own.size > 2000 && !twice.length, { words: own.size, twice }]; },
  B3: (m) => { const own = new Map(m.BOOK.trim().split('\n').map(m.readRow).flatMap((r) => r.words.map((w) => [w, r.name]))), soft = ['candle', 'willow'], wrong = ['dead', 'death', 'died', 'dying', 'grave', 'funeral', 'grief'].filter((w) => own.has(w) && !soft.includes(own.get(w))), there = ['cancer', 'tumor', 'gun', 'guns', 'rifle', 'pistol', 'bomb', 'suicide', 'rape', 'abuse', 'abused', 'corpse', 'coffin'].filter((w) => own.has(w)); return [soft.includes(own.get('death')) && !wrong.length && !there.length, { death: own.get('death'), wrong, there }]; },
  B4: (m) => { const bad = []; for (const r of m.BOOK.trim().split('\n').map(m.readRow)) { const at = r.lit.map((i) => r.stars[i]), least = Math.min(...at.flatMap((a, i) => at.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))); if (at.length < 5 || at.length > 9 || least < 0.08) bad.push([r.name, at.length, Math.round(least * 100) / 100]); } return [!bad.length, bad.slice(0, 12)]; },
  C1: (m) => { const ask = chooser(m), sea = ask({ words: words('The harbor lay still. A boat at the quay, gulls over the harbor, and the harbor wall.') }), old = ask({ words: m.lastWords([...say('volcano', 60), ...say('and', 1000), 'harbor'].join(' '), 1000) }); return [sea === 'sailboat' && old === 'sailboat', { sea, old }]; },
  C2: (m) => { const ask = chooser(m), page = words('The harbor lay still, and a boat went out over the sea.'), used = []; const many = m.allNames().length; for (let i = 0; i < many; i += 1) used.push(ask({ words: page, used, seed: `p|${i}|250words` })); return [new Set(used).size === many && ask({ words: page, used, seed: 'p|x|250words' }) === used[0], { many, differ: new Set(used).size, first: used.slice(0, 5) }]; },
  C3: (m) => { const ask = chooser(m), a = ask({ words: ['moon', 'river', 'moon', 'river'] }), b = ask({ words: ['river', 'moon', 'river', 'moon'] }); return [a === 'river' && b === 'moon', { a, b }]; },
  C4: (m) => { const ask = chooser(m), got = ['harbors', "harbor's", 'harbor’s', 'rivers', 'candles'].map((w) => ask({ words: [w] })); return [J(got) === J(['sailboat', 'sailboat', 'sailboat', 'river', 'candle']), got]; },
  C5: (m) => { const ask = chooser(m), named = ask({ words: PLAIN, hints: ['Part', 'The Lighthouse'] }); return [named === ask({ words: ['lighthouse'] }) && named !== ask({ words: PLAIN, hints: [] }), { named }]; },
  C6: (m) => { const ask = chooser(m), lot = (i) => ask({ words: PLAIN, seed: `q${i}|0|250words` }), once = Array.from({ length: 40 }, (_, i) => lot(i)), again = Array.from({ length: 40 }, (_, i) => lot(i)); return [J(once) === J(again) && new Set(once).size >= 25, { differ: new Set(once).size }]; },
  P1: (m) => { const g = ground(m, 1366, 768), f = m.figureNamed('sailboat'), one = (s) => J(m.mapOf(g, s, m.place(g, [{ seed: s, f }])[0], [])); return [one('p|0|250words') === one('p|0|250words') && one('p|0|250words') !== one('p|1|250words'), undefined]; },
  P2: (m) => { const bad = [], few = []; for (const [w, h] of SIZES) { const g = ground(m, w, h), names = m.allNames(); for (let s = 0; s < 40; s += 1) { const seed = `z${s}|0|250words`, p = m.place(g, [{ seed, f: m.figureNamed(names[(s * 7) % names.length]) }])[0], map = m.mapOf(g, seed, p, []); if (map.length < 16) few.push([w, h, map.length]); for (const q of map) if (q.x < 4 || q.x > w - 4 || q.y < 4 || q.y > g.low + 1 || (q.x > g.page.l && q.x < g.page.r && q.y > g.page.t) || g.signs.some((b) => q.x > b.l && q.x < b.r && q.y > b.t && q.y < b.b)) bad.push([w, h, s, Math.round(q.x), Math.round(q.y)]); } } return [!bad.length && !few.length, { bad: bad.slice(0, 6), many: bad.length, few: few.slice(0, 4) }]; },
  P3: (m) => { const g = ground(m, 1920, 1080), names = m.allNames(), ranks = [], own = [], other = [], first = []; for (let s = 0; s < 120; s += 1) { const seed = `z${s}|0|250words`, map = m.mapOf(g, seed, m.place(g, [{ seed, f: m.figureNamed(names[(s * 7) % names.length]) }])[0], []); first.push(map[0].i >= 0); map.forEach((q, i) => { if (q.i >= 0) { ranks.push(i / (map.length - 1)); own.push(q.f); } else other.push(q.f); }); } const mid = avg(ranks), share = first.filter(Boolean).length / first.length, k = avg(own) / avg(other); return [mid > 0.44 && mid < 0.56 && share > 0.05 && share < 0.6 && k < 1.35, { mid, share, k }]; },
  P4: (m) => { const g = ground(m, 1366, 768), names = m.allNames(), figs = Array.from({ length: 13 }, (_, i) => ({ seed: `p|${i}|250words`, f: m.figureNamed(names[(i * 23) % names.length]) })); return [Array.from({ length: 12 }, (_, i) => J(m.place(g, figs.slice(0, i + 1))) === J(m.place(g, figs.slice(0, i + 2)).slice(0, i + 1))).every(Boolean), undefined]; },
  P5: (m) => { const w = 2048, h = 1152, g = { ...ground(m, w, h), page: { l: 564, r: 1484, t: 34, b: h }, far: { l: 403, r: 1619, t: 34, b: h } }, names = m.allNames(), under = [], small = []; for (let s = 0; s < 60; s += 1) { const p = m.place(g, [{ seed: `z${s}|0|250words`, f: m.figureNamed(names[(s * 5) % names.length]) }])[0]; if (!p) continue; if (p.pts.some(([x]) => x > g.far.l - 4 && x < g.far.r + 4)) under.push(s); if (p.size < 230) small.push([s, Math.round(p.size)]); } return [!under.length && !small.length, { under, small }]; },
  O1: (m) => { const at = (f) => m.outBy(60, f), all = Array.from({ length: 101 }, (_, i) => at(i / 100)); return [at(0) === 0 && at(0.001) === 1 && all.every((v, i) => !i || v >= all[i - 1]) && at(0.97) < 60 && at(0.999) === 60 && Math.abs(at(0.5) - 30) <= 1, { none: at(0), first: at(0.001), half: at(0.5), late: at(0.97), last: at(0.999) }]; },
  W1: (m) => { const out = {}; let good = true; for (const [w, H] of [[1536, 864], [1920, 1080], [2560, 1250]]) { const f = JSON.parse(fs.readFileSync(path.join(DESKTOP, 'src', 'nomad', 'sky', 'walk', `${w}.json`), 'utf8')), rows = f.walks.map((_, k) => { const a = m.readWalk(f, k, w, H), xs = a.map((q) => q.px / w), lo = Math.min(...xs), hi = Math.max(...xs); let turns = 0, dir = 0, e = xs[0]; for (const x of xs) { if (dir >= 0 && x > e) { e = x; dir = dir || 1; } else if (dir <= 0 && x < e) { e = x; dir = dir || -1; } else if (Math.abs(x - e) > (hi - lo) * 0.12) { turns += 1; dir = x > e ? 1 : -1; e = x; } } return { many: a.length, wide: hi - lo, turns, near: a[0].py / H, far: a[a.length - 1].py / H, side: hi < 0.45 || lo > 0.55 }; }); out[w] = { walks: rows.length, across: rows.filter((r) => r.wide > 0.5).length, side: rows.filter((r) => r.side).length, turns: Math.min(...rows.map((r) => r.turns)), marks: Math.min(...rows.map((r) => r.many)) }; good = good && rows.length >= 20 && out[w].across >= 5 && out[w].side >= 5 && rows.every((r) => r.turns >= 4 && r.many >= 150 && r.near > 0.7 && r.far < 0.28); } return [good, out]; },
  W2: (m) => { const order = (s) => m.rng(m.seedOf(s)), bad = []; for (const p of ['a', 'b', 'c', 'nc', 'a longer name']) { const o = Array.from({ length: 80 }, (_, i) => m.walkFor(order, p, i, 20)); for (const k of [0, 20, 40, 60]) if (new Set(o.slice(k, k + 20)).size !== 20) bad.push([p, k]); if (o.some((v, i) => i && v === o[i - 1])) bad.push([p, 'twice running']); } return [!bad.length, bad]; },
  W3: (m) => { const order = (s) => m.rng(m.seedOf(s)), of = (p) => J(Array.from({ length: 6 }, (_, i) => m.walkFor(order, p, i, 20))); return [of('a') === of('a') && new Set(['a', 'b', 'c', 'd', 'e'].map(of)).size === 5, undefined]; },
  K1: (m) => { const T = (k) => new Date(Date.UTC(2026, 11, 26, 18, k)).toISOString(), base = m.keepGoal(null, { seed: 'p|0|250words', section: 'One', figure: 'sailboat' }, T(0)), on = m.lightGoal(base, 'p|0|250words', true, T(1)), off = m.lightGoal(on, 'p|0|250words', false, T(2)), lit = (s) => s?.goals.map((g) => g.lit === true)[0]; const got = [lit(on), lit(m.mergeSky(base, on)), lit(m.mergeSky(on, base)), lit(m.mergeSky(on, off)), lit(m.mergeSky(off, on))]; return [J(got) === J([true, true, true, false, false]) && J(m.mergeSky(on, off)) === J(m.mergeSky(off, on)), got]; },
  K2: (m) => { const T = (k) => new Date(Date.UTC(2026, 11, 26, 18, k)).toISOString(), a = m.lightGoal(m.keepGoal(m.keepGoal(null, { seed: 'p|0|250words', section: 'One', figure: 'oak' }, T(0)), { seed: 'p|1|250words', section: 'One', figure: 'key' }, T(1)), 'p|1|250words', true, T(2)); return [a.goals.length === 2 && a.goals[1].lit === true && a.goals[0].lit === undefined && a.goals.map((g) => g.figure).join() === 'oak,key', a.goals]; },
  G1: (m) => { const got = [m.skyGoal({ n: 100, unit: 'words' }), m.skyGoal({ n: 400, unit: 'words' }), m.skyGoal({ n: 5, unit: 'lines' }), m.skyGoal(null)].map((g) => `${g.n} ${g.unit}`); return [J(got) === J(['250 words', '400 words', '24 lines', '250 words']), got]; },
};
const SAY = {
  B1: 'B1 at least 240 constellations, each with its own name, words, stars and lines', B2: 'B2 a word calls one constellation, never two', B3: 'B3 death and grief call a candle or a willow; no illness, no weapon of today', B4: 'B4 five to nine stars in each, and no two of them close together',
  C1: 'C1 a Page about a harbor calls the sailboat, and what stood before the last thousand words calls nothing', C2: 'C2 none comes twice on a Page until every one has come', C3: 'C3 two families even: the word she wrote last', C4: 'C4 a plural and a possessive are the word itself',
  C5: 'C5 her words call nothing: the names she gave are asked', C6: 'C6 nothing to go by: by lot, the same every time, another for another Page',
  P1: 'P1 the same map after a reload, another for the next goal', P2: 'P2 no star on her words, on the rail, on the names or on the land, at five window sizes, and never fewer than sixteen', P3: 'P3 the constellation is hidden: its stars come no sooner, no later and hardly brighter than the others', P4: 'P4 one more finished goal moves none that stands', P5: 'P5 on his window a constellation stands clear of Free Write\u2019s words too, and is larger than it was',
  O1: 'O1 one star with her first words, half of them halfway, the last only short of the goal', W1: 'W1 twenty walks at each size, near to far, each turning at least four times, five or more across the window and five or more on one side', W2: 'W2 none twice until all twenty have been, and never the same one twice running', W3: 'W3 each Page has an order of its own, the same every time',
  K1: 'K1 the later click stands, whichever copy is merged into which', K2: 'K2 a click lights that one alone and keeps what each one is', G1: 'G1 a goal in Nomad is 250 words or 24 lines at the least',
};
let base = null;
try { base = (await load()).m; } catch (e) { ok('the app has a sky to read', false, String(e).slice(0, 300)); }
if (base) {
  for (const k of Object.keys(R)) { let r = [false, 'threw']; try { r = R[k](base); } catch (e) { r = [false, String(e).slice(0, 300)]; } ok(SAY[k], r[0], r[1]); }
  // ---- mutants: each one breaks the app in one place, and its own line must be the one that says so
  const M = [
    ['C2', 'nomad/sky/choose.ts', '(times.get(n) ?? 0) === least', 'true', 'a constellation may come again at once'],
    ['C3', 'nomad/sky/choose.ts', 's >= top', 's > top', 'two families even: the earlier word'],
    ['C5', 'nomad/sky/choose.ts', 'for (const h of hints)', 'for (const h of [] as string[])', 'the names she gave are not asked'],
    ['P2', 'nomad/sky/map.ts', '!(g.page && near(x, y, g.page, by + 14)) && ', '', 'a star may stand on her words'],
    ['P3', 'nomad/sky/map.ts', /const j = Math\.floor\(r\(\) \* \(i \+ 1\)\); \[all\[i\], all\[j\]\]/, 'const j = i; [all[i], all[j]]', 'the constellation comes out first'],
    ['B4', 'nomad/sky/choose.ts', 'export const MOST = 9', 'export const MOST = 30', 'every point is a star again'],
    ['P5', 'nomad/sky/map.ts', 'if (!g.page || !g.far) return rest;', 'return rest;', 'only Draft\u2019s Page is kept clear'],
    ['O1', 'nomad/sky/map.ts', '(many + 1)', '(many + 9)', 'the last star comes long before the goal'],
    ['W2', 'nomad/sky/walk/tread.ts', 'return now[goal % many]!', 'return now[0]!', 'one walk over and over'],
    ['K1', 'store/keptSky.ts', 'at(a) > at(b) ? a : b', 'at(a) > at(b) ? b : a', 'the earlier click stands'],
    ['G1', 'nomad/progressMath.ts', 'LEAST_WORDS = 250', 'LEAST_WORDS = 50', 'a goal of fifty words'],
  ];
  for (const [k, file, from, to, why] of M) { let red = false, hit = false; try { const { hit: h, m } = await load([file, from, to]); hit = h; try { red = !R[k](m)[0]; } catch { red = true; } } catch (e) { why && ok(`MUT ${k} was built`, false, String(e).slice(0, 200)); continue; } ok(`MUT ${k} goes red when ${why}`, hit && red, { hit, red }); }
}
const bad = results.filter((v) => !v).length;
console.log(bad ? `NOMAD-SKY-MAP VERIFY: FAIL (${bad} of ${results.length})` : `NOMAD-SKY-MAP VERIFY: PASS (${results.length} checks)`);
process.exitCode = bad ? 1 : 0;
