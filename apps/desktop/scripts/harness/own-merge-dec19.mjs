// own-merge-dec19.mjs - BROWSERLESS checks for the pure rules of a Section's own choice (Nick's yes, Dec 19, 1:01 pm; Fable's order of 12:56 pm item 3 (ii) and 3:01 pm: "`own` and `ownGone` as per-key stamps inside
// `pageSettings`, `carryOwn` beside every `carrySky`, the value travelling with its stamp, a tie to gone"). No browser, no box turn.
//   W1  two devices, the two-device example: A marks Section 2's margins own (Wide, 10:00); B, older, sends line spacing back (10:01): either copy wins, margins end own and Wide, line spacing not own
//   W2  the merge reads the same whichever copy wins, in any grouping, and a second time changes nothing (thousands of seeded pairs)
//   W3  the newer stamp wins per key: an own set after a "back" stands; a "back" after an own clears it
//   W4  a tie goes to gone
//   W5  the VALUE travels with its stamp: the winner with the older record takes the key's value from the copy that holds the newer stamp, and only that key's
//   W6  a key neither copy stamped is the winner's, as the whole record always was; a record with no own on either side is not touched (null)
//   W7  a malformed stamp is dropped, never thrown; a Page deleted for good gets nothing back
//   W8  markOwn and markGone: the stamp is strictly after what the Section already says (a clock that runs behind), only the two maps change, "gone" on a key never own says nothing
//   W9  isOwn and ownKeysOf read the same rule
//   W10 the five call sites run one carry: carryPageSettings runs the sky and the own together, and each leaves the other alone
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/own-merge-dec19.mjs  ->  "OWN-MERGE-DEC19 VERIFY: PASS (n checks)" or "OWN-MERGE-DEC19 VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
let n = 0;
const load = async (src) => { const out = await transform(src, { loader: 'ts', format: 'esm' }); return import('data:text/javascript;base64,' + Buffer.from(out.code + `\n//${n++}`).toString('base64')); };
const read = (...p) => { try { return fs.readFileSync(path.join(DESKTOP, 'src', ...p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return null; } };
const ownSrc = read('store', 'ownKeys.ts');
const skySrc = read('store', 'keptSky.ts');
const wrapSrc = read('store', 'carryPageSettings.ts');
const own = ownSrc ? await load(ownSrc) : null;
const sky = skySrc ? await load(skySrc) : null;
// the wrapper imports its two neighbours by path: hand it their loaded text
const wrap = ownSrc && skySrc && wrapSrc ? await (async () => {
  const stub = (code) => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  const a = await transform(skySrc, { loader: 'ts', format: 'esm' }), b = await transform(ownSrc, { loader: 'ts', format: 'esm' });
  // PARKED, NOT DELETED (Fable, Dec 24, the L113 join: "Both Right" joins here too, store/carryKept.ts, and more will: every other join is a stub that carries nothing, each has its own check). The line as it stood, verbatim:
  //> const w = await transform(wrapSrc.replace("'./keptSky'", `'${stub(a.code)}'`).replace("'./ownKeys'", `'${stub(b.code)}'`).replace("'./carryMarks'", `'${stub('export const carryMarks = () => null;')}'`), { loader: 'ts', format: 'esm' });   // her marks (Marks tip 0) have their own check: marks-tip0-dec23
  const w = await transform(wrapSrc.replace("'./keptSky'", `'${stub(a.code)}'`).replace("'./ownKeys'", `'${stub(b.code)}'`).replace(/import \{ (\w+) \} from '\.\/(?:carry\w+|track)';/g, 'const $1 = () => null;'), { loader: 'ts', format: 'esm' });   // her marks: marks-tip0-dec23; Both Right: continuity-kept-unit-dec23; Track Changes' copy: track-changes-unit-dec24
  return import(stub(w.code + `\n//${n++}`));
})() : null;

const J = JSON.stringify;
const T = (min) => new Date(Date.UTC(2026, 11, 19, 10, 0, 0) + min * 60000).toISOString();
const sec = (settings, updatedAt = T(0)) => ({ updatedAt, pageSettings: settings });
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const KEYS = ['margins', 'lineSpacing', 'pageNumbers'];
const VALS = { margins: ['normal', 'narrow', 'wide'], lineSpacing: [1.2, 1.5, 2.0], pageNumbers: [{ on: true, position: 'bottom-center' }, { on: false, position: 'bottom-center' }] };
function randomBlob(r) {
  if (r() < 0.1) return undefined;
  const b = {};
  for (const k of KEYS) if (r() < 0.8) b[k] = VALS[k][Math.floor(r() * VALS[k].length)];
  const o = {}, g = {};
  for (const k of KEYS) { if (r() < 0.4) o[k] = T(Math.floor(r() * 20)); if (r() < 0.3) g[k] = T(Math.floor(r() * 20)); }
  // one gesture, one value: a key's value is a function of the newest stamp it carries (two copies that hold the same stamp hold the same value)
  for (const k of KEYS) { const st = [o[k], g[k]].filter(Boolean).map((s) => Date.parse(s)); if (st.length) b[k] = VALS[k][((Math.max(...st) - Date.parse(T(0))) / 60000) % VALS[k].length]; }
  if (Object.keys(o).length) b.own = o;
  if (Object.keys(g).length) b.ownGone = g;
  return b;
}
const owns = (blob, k) => !!blob && !!blob.own && !!blob.own[k] && (!blob.ownGone || !blob.ownGone[k] || Date.parse(blob.own[k]) > Date.parse(blob.ownGone[k]));
// the merged blob a winner ends with, or what it already held
const merged = (carry, w, o) => carry(w, o) ?? w.pageSettings;
const stateOf = (b) => J(b ?? null);

if (!own) {
  for (const id of ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'MUT']) ok(`${id} store/ownKeys.ts is not built yet`, false);
} else {
  const { carryOwn, markOwn, markGone, isOwn, ownKeysOf, readStamps } = own;

  // W1: the two-device example, either copy winning
  {
    const a = sec({ margins: 'wide', lineSpacing: 1.5, own: { margins: T(0) } }, T(5));
    const b = sec({ margins: 'normal', lineSpacing: 2.0, own: { lineSpacing: T(-5) }, ownGone: { lineSpacing: T(1) } }, T(2));
    const x = merged(carryOwn, a, b), y = merged(carryOwn, b, a);
    const good = (m) => m.margins === 'wide' && isOwn(m, 'margins') && !isOwn(m, 'lineSpacing') && m.own.margins === T(0) && m.ownGone.lineSpacing === T(1);
    ok('W1 two devices: margins end own and Wide, line spacing not own, whichever copy wins the whole record', good(x) && good(y), J({ x, y }));
  }

  // W2: symmetric, associative, idempotent over seeded pairs and triples
  {
    const r = rng(19);
    let bad = 0, firstBad = null;
    const sameState = (p, q) => stateOf(p) === stateOf(q);
    // the merge is symmetric in what it says about the stamps and about each stamped key's value; the rest of the blob is the winner's, so a pair is compared on those alone
    const sorted = (m) => Object.fromEntries(Object.entries(m).sort(([x], [y]) => (x < y ? -1 : 1)));
    const view = (b) => { const o = {}; const s = (b && b.own) || {}, g = (b && b.ownGone) || {}; o.own = sorted(s); o.ownGone = sorted(g); for (const k of KEYS) if ((k in s || k in g) && b) o[k] = b[k]; return J(o); };
    for (let i = 0; i < 4000; i++) {
      const p = sec(randomBlob(r), T(Math.floor(r() * 30))), q = sec(randomBlob(r), T(Math.floor(r() * 30))), s = sec(randomBlob(r), T(Math.floor(r() * 30)));
      const pq = merged(carryOwn, p, q), qp = merged(carryOwn, q, p);
      const sym = view(pq) === view(qp);
      const again = merged(carryOwn, sec(pq, p.updatedAt), q);
      const idem = sameState(pq, again);
      const left = merged(carryOwn, sec(merged(carryOwn, p, q), p.updatedAt), s), right = merged(carryOwn, p, sec(merged(carryOwn, q, s), q.updatedAt));
      const assoc = view(left) === view(right);
      if (!sym || !idem || !assoc) { bad++; firstBad ??= J({ p, q, s, sym, idem, assoc }); }
    }
    ok('W2 the merge reads the same either way round, in any grouping, and a second time changes nothing (4000 seeded sets)', bad === 0, firstBad ?? '');
  }

  // W3, W4: newer stamp wins; a tie goes to gone
  {
    const ownLater = merged(carryOwn, sec({ margins: 'wide', ownGone: { margins: T(1) }, own: { margins: T(2) } }), sec({ margins: 'wide', ownGone: { margins: T(1) } }));
    const goneLater = merged(carryOwn, sec({ margins: 'narrow', own: { margins: T(1) } }, T(9)), sec({ margins: 'narrow', own: { margins: T(1) }, ownGone: { margins: T(3) } }, T(1)));
    ok('W3 the newer stamp wins per key: an own after a "back" stands; a "back" after an own clears it', isOwn(ownLater, 'margins') && !isOwn(goneLater, 'margins'), J({ ownLater, goneLater }));
    const tie = merged(carryOwn, sec({ margins: 'wide', own: { margins: T(4) } }), sec({ margins: 'wide', ownGone: { margins: T(4) } }));
    ok('W4 a tie goes to gone', !isOwn(tie, 'margins') && !isOwn({ own: { margins: T(4) }, ownGone: { margins: T(4) } }, 'margins'), J(tie));
  }

  // W5: the value travels with the newest stamp
  {
    const old = sec({ margins: 'normal', lineSpacing: 1.5, own: { margins: T(0) } }, T(10));
    const newer = sec({ margins: 'wide', lineSpacing: 2.0, own: { margins: T(5) } }, T(3));
    const m = merged(carryOwn, old, newer);
    ok('W5 the older record that wins takes the stamped key\'s value from the copy holding the newer stamp, and only that key\'s', m.margins === 'wide' && m.lineSpacing === 1.5 && m.own.margins === T(5), J(m));
    const keep = merged(carryOwn, sec({ margins: 'narrow', own: { margins: T(5) } }, T(1)), sec({ margins: 'wide', own: { margins: T(2) } }, T(9)));
    ok('W5b a copy that holds the newer stamp keeps its own value', keep.margins === 'narrow' && keep.own.margins === T(5), J(keep));
  }

  // W6: unstamped keys are the winner's; no own anywhere is not touched
  {
    ok('W6 no own on either side is not touched (null)', carryOwn(sec({ margins: 'wide' }), sec({ margins: 'narrow' })) === null && carryOwn(sec(undefined), sec(undefined)) === null);
    const m = merged(carryOwn, sec({ margins: 'narrow', lineSpacing: 1.5 }, T(9)), sec({ margins: 'wide', lineSpacing: 2.0, own: { margins: T(2) } }, T(1)));
    ok('W6b a key neither copy stamped is the winner\'s; the stamped key comes with its stamp', m.lineSpacing === 1.5 && m.margins === 'wide' && isOwn(m, 'margins'), J(m));
  }

  // W7: malformed, purged
  {
    let threw = false, m = null;
    try { m = carryOwn(sec({ margins: 'wide', own: { margins: 'not a time', lineSpacing: 5 } }), sec({ margins: 'narrow', own: { margins: T(2) }, ownGone: 'x' })); } catch { threw = true; }
    ok('W7 a malformed stamp is dropped, never thrown', !threw && m && m.own && m.own.margins === T(2) && !('lineSpacing' in m.own), J(m));
    ok('W7b a Page deleted for good gets nothing back', carryOwn({ pageSettings: { margins: 'wide' }, purgedAt: T(1) }, sec({ own: { margins: T(2) } })) === null);
    ok('W7c readStamps keeps one key order and drops what is not a time', J(readStamps({ b: T(2), a: T(1), c: 7 })) === J({ a: T(1), b: T(2) }));
  }

  // W8: marks
  {
    const base = { margins: 'wide', lineSpacing: 1.5, nomadSky: { goals: [] } };
    const o1 = markOwn(base, ['margins'], T(5));
    const behind = markOwn(o1, ['margins'], T(3));
    ok('W8 markOwn stamps the key and changes only the two maps', isOwn(o1, 'margins') && o1.margins === 'wide' && o1.lineSpacing === 1.5 && o1.nomadSky === base.nomadSky && !('ownGone' in o1), J(o1));
    ok('W8b a clock that runs behind still stamps strictly after what the Section already says', Date.parse(behind.own.margins) > Date.parse(o1.own.margins), J(behind));
    const g1 = markGone(o1, ['margins'], T(6));
    ok('W8c markGone ends the key\'s own (stamp after); a key never own says nothing', !isOwn(g1, 'margins') && g1.ownGone.margins === T(6) && !('ownGone' in markGone(base, ['margins'], T(6))), J(g1));
    const back = markOwn(g1, ['margins'], T(4));
    ok('W8d an own chosen again after a "back" stands even on a clock that runs behind', isOwn(back, 'margins'), J(back));
  }

  // W9
  {
    const b = { own: { margins: T(3), lineSpacing: T(1), pageNumbers: T(2) }, ownGone: { lineSpacing: T(1), pageNumbers: T(1) } };
    ok('W9 isOwn and ownKeysOf read the same rule (own after gone stands; a tie goes to gone)', J(ownKeysOf(b)) === J(['margins', 'pageNumbers']) && isOwn(b, 'margins') && !isOwn(b, 'lineSpacing') && isOwn(b, 'pageNumbers') && !isOwn(undefined, 'margins'), J(ownKeysOf(b)));
  }

  // W10: the one carry the five sites run
  if (!wrap) ok('W10 store/carryPageSettings.ts is not built yet', false);
  else {
    const { carryPageSettings } = wrap;
    const goalA = { seed: 's1', section: 'The orchard', at: T(1) };
    const a = sec({ margins: 'normal', nomadSky: { goals: [goalA] } }, T(9));
    const b = sec({ margins: 'wide', own: { margins: T(5) }, nomadSky: { goals: [{ seed: 's2', section: 'The mill', at: T(2) }] } }, T(1));
    const m = carryPageSettings(a, b);
    ok('W10 one carry runs the sky and the own together: both goals stay, and the Section\'s own choice and its value arrive', !!m && m.nomadSky.goals.length === 2 && m.margins === 'wide' && isOwn(m, 'margins'), J(m));
    const skyOnly = carryPageSettings(sec({ nomadSky: { goals: [goalA] } }), sec({ nomadSky: { goals: [{ seed: 's2', section: 'x', at: T(2) }] } }));
    const ownOnly = carryPageSettings(sec({ margins: 'normal' }), sec({ margins: 'wide', own: { margins: T(2) } }));
    ok('W10b each carry leaves the other alone: sky alone writes no own; own alone writes no sky', skyOnly && !('own' in skyOnly) && ownOnly && !('nomadSky' in ownOnly) && isOwn(ownOnly, 'margins'), J({ skyOnly, ownOnly }));
    ok('W10c nothing to carry is null', carryPageSettings(sec({ margins: 'wide' }), sec({ margins: 'narrow' })) === null);
  }

  // MUT: mutants each turn their own line red
  {
    const mutate = async (from, to) => { const src = ownSrc.replace(from, to); if (src === ownSrc) return null; return load(src); };
    const run = (m) => {
      const a = sec({ margins: 'wide', own: { margins: T(0) } }, T(5)), b = sec({ margins: 'normal', lineSpacing: 2.0, own: { lineSpacing: T(-5) }, ownGone: { lineSpacing: T(1) } }, T(2));
      const x = m.carryOwn(a, b) ?? a.pageSettings, y = m.carryOwn(b, a) ?? b.pageSettings;
      const good = (z) => z.margins === 'wide' && m.isOwn(z, 'margins') && !m.isOwn(z, 'lineSpacing');
      const tie = m.isOwn({ own: { k: T(4) }, ownGone: { k: T(4) } }, 'k');
      const old = sec({ margins: 'normal', own: { margins: T(0) } }, T(10)), newer = sec({ margins: 'wide', own: { margins: T(5) } }, T(3));
      const after = m.carryOwn(old, newer) ?? old.pageSettings;
      const travelled = after.margins === 'wide' && after.own.margins === T(5);
      return good(x) && good(y) && !tie && travelled;
    };
    const base = run(own);
    const m1 = await mutate('ms(own) > ms(gone)', 'ms(own) >= ms(gone)');
    const m2 = await mutate('ms(theirsAt) > ms(mineAt) && k in theirs', 'false');
    const m3 = await mutate('const o = newest(a.own[k], b.own[k]), g = newest(a.gone[k], b.gone[k]);', 'const o = a.own[k] ?? b.own[k], g = a.gone[k] ?? b.gone[k];');
    ok('MUT the unmutated rules pass the example, the tie and the travelling value; each mutant fails one of them',
      base === true && m1 && m2 && m3 && run(m1) === false && run(m2) === false && run(m3) === false, J({ base, m1: !!m1 && run(m1), m2: !!m2 && run(m2), m3: !!m3 && run(m3) }));
  }
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\nOWN-MERGE-DEC19 VERIFY: ${failed ? `FAIL (${failed} of ${results.length})` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
