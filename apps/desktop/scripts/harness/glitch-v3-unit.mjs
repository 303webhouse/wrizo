// GLITCH v3 (flourish-v3 brief §1, Nick's Nov 28 notes) - the pure rules, read from src/flux3/glitchRamp.ts (no imports, so Node loads it as it is). Browserless.
//   G1  the glyphs are letters and numbers only, with the lookalikes I, l, O and 1 dropped
//   G2  a corrupted word keeps its length, is letters and numbers only, and about a third of its own letters survive where they stood
//   K1  a beat is one of four kinds: a few scattered words, one region of chrome, one paragraph, a paragraph and a region
//   K2  no two beats in a row are the same kind
//   K3  scattered words are the most common kind, about half the beats
//   K4  a kind that cannot be drawn is never picked; where only one kind can be, it may repeat
//   T1  screen tears are off unless her switch is on: no beat is a screen beat; on, v2's every 3rd, every 2nd, every beat
//   L1  the ramp is unchanged: 30 s gate, 2.6 / 2.0 / 1.6 / 1.2 s
//   W1  a scattered beat covers a few words (two or more) at every stage
//   MUT the judges go RED on a v2 code word and on a kind that repeats
// Run: node scripts/harness/glitch-v3-unit.mjs (from apps/desktop).
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 500) : ''}`); };
const J = (v) => JSON.stringify(v);
let g = null;
try { g = await import('../../src/flux3/glitchRamp.ts'); } catch (e) { console.log(`no module: ${String(e && e.message).split('\n')[0].slice(0, 160)}`); }
const has = (n) => !!g && typeof g[n] !== 'undefined';

// a seeded random, so a red here is the same red twice
const seeded = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const LETTERS = /^[\p{L}\p{N}]+$/u;
const readsGlitched = (word, out) => out.length === word.length && LETTERS.test(out) && out !== word;

const glyphs = has('GLYPHS') ? g.GLYPHS : '';
const full = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz023456789';
ok('G1 the glyphs are letters and numbers only, without I, l, O and 1', glyphs.length > 0 && [...glyphs].sort().join('') === [...full].sort().join(''), J(glyphs));

const WORDS = ['the', 'lamp', 'river', 'window', 'harbour', "didn't", 'paragraph', 'CHECKPOINT', '2048'];
const kept = [];
let shape = has('corrupt');
if (has('corrupt')) {
  const r = seeded(7);
  for (let i = 0; i < 400; i += 1) {
    const w = WORDS[i % WORDS.length];
    const out = g.corrupt(w, r);
    if (!readsGlitched(w, out)) shape = false;
    const same = [...w].filter((c, k) => out[k] === c).length;
    kept.push([w.length, same]);
  }
}
const share = kept.length ? kept.reduce((a, [, s]) => a + s, 0) / kept.reduce((a, [n]) => a + n, 0) : 0;
ok('G2 a corrupted word keeps its length, is letters and numbers only, and about a third of its own letters survive', shape && share > 0.28 && share < 0.42 && kept.every(([n, s]) => s >= 1 && s <= Math.ceil(n / 2)), J({ share: Math.round(share * 100) / 100 }));

const KINDS = ['words', 'region', 'paragraph', 'both'];
const run = (n, can, seed) => { const r = seeded(seed); const out = []; let prev = null; for (let i = 0; i < n; i += 1) { prev = g.pickKind(prev, can, r()); out.push(prev); } return out; };
const long = has('pickKind') ? run(4000, KINDS, 11) : [];
const repeats = (list) => list.filter((k, i) => i && list[i - 1] === k).length;
const count = (list, k) => list.filter((x) => x === k).length;
ok('K1 a beat is one of the four kinds, and all four come', long.length === 4000 && long.every((k) => KINDS.includes(k)) && KINDS.every((k) => count(long, k) > 100), J(KINDS.map((k) => count(long, k))));
ok('K2 no two beats in a row are the same kind', long.length > 0 && repeats(long) === 0, J({ repeats: repeats(long) }));
const most = long.length ? count(long, 'words') / long.length : 0;
ok('K3 scattered words are the most common kind, about half the beats', most > 0.42 && most < 0.55, J({ words: Math.round(most * 100) / 100 }));
const two = has('pickKind') ? run(200, ['words', 'paragraph'], 3) : [];
const one = has('pickKind') ? run(5, ['words'], 5) : [];
ok('K4 only kinds that can be drawn are picked; where only one can be, it repeats; none, none', two.length === 200 && two.every((k) => k === 'words' || k === 'paragraph') && repeats(two) === 0 && J(one) === J(['words', 'words', 'words', 'words', 'words']) && g.pickKind(null, [], 0.5) === null, J(one));

const st = (s) => (g ? g.stageAt(s) : null);
const screens = (s, tears) => (g ? Array.from({ length: 6 }, (_, i) => g.beatOf(st(s), i, tears).screen) : []);
const holds = (s, tears) => (g ? Array.from({ length: 6 }, (_, i) => g.beatOf(st(s), i, tears).holdMs) : []);
ok('T1 screen tears off: no screen beat at any stage and every beat holds 600 ms; on: every 3rd, every 2nd, every beat', !!g
  && [30, 120, 300, 900].every((s) => screens(s, false).every((x) => x === false) && holds(s, false).every((h) => h === 600) && screens(s, undefined).every((x) => x === false))
  && J(screens(30, true)) === J([false, false, false, false, false, false]) && J(screens(120, true)) === J([false, false, true, false, false, true])
  && J(screens(300, true)) === J([false, true, false, true, false, true]) && J(screens(900, true)) === J([true, true, true, true, true, true]),
  J({ off: g ? screens(900, false) : null }));
ok('L1 the ramp is unchanged: nothing before 30 s, then 2.6 / 2.0 / 1.6 / 1.2 s', !!g && g.stageAt(29.9) === null && J([30, 120, 300, 900].map((s) => st(s).everyMs)) === J([2600, 2000, 1600, 1200]), '');
const few = (s, p) => (has('scatterCount') ? g.scatterCount(st(s), p) : 0);
ok('W1 a scattered beat covers a few words at every stage', has('scatterCount') && [30, 120, 300, 900].every((s) => few(s, 0) >= 2 && few(s, 0.999) >= few(s, 0) && few(s, 0.999) <= 4), J([30, 120, 300, 900].map((s) => [few(s, 0), few(s, 0.999)])));
ok('MUT the judges go RED on a v2 code word and on a kind that repeats', !readsGlitched('river', '#%&$@') && repeats(['words', 'words']) === 1 && readsGlitched('river', 'rQ7ex'), '');

const bad = checks.filter((c) => !c.pass).length;
console.log(bad ? `\nGLITCH-V3-UNIT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nGLITCH-V3-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
