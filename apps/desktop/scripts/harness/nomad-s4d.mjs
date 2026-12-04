// nomad-s4d.mjs - BROWSERLESS checks for NOMAD S4d: hovering a star of a kept figure faintly redraws its lines, with the Section's name; a press plays its reveal again (sky spec §0b, "after the fade", and §0c
// "Look up"; Fable's brief S3; plan accepted Dec 3 1:02 pm). The pure arithmetic is nomad/keptTargets.ts. No browser, no box turn on a hosted runner. The half on the screen is nomad-s4d-live.mjs.
//   N1  a Section's number is written in Roman figures
//   N2  the name: "II · The orchard" in a Doc of several Sections (her name as it is now, else as it was at the goal), the name alone in a Doc of one, nothing for a loose Page with no name
//   A1  only a star she can see in a margin is a target: never over her words, the rail, a menu, the top or the foot
//   A2  a margin too narrow has none
//   A3  one tab stop a side: the newest kept figure there
//   A4  only the newest figures are targets, however full the sky is
//   A5  the name stands inside its margin, under the figure's stars
//   B1  the press tells the sky which figure; the panel's "Look up" still means her last
//   K1  a right-click on a kept star is still a right-click on the ground
//   C1  the pointer on a kept star is off the page: the calm stays lifted
//   S1  drawn only at night, and not under Distraction Free, "flourish off" or the quiet modes
//   S2  each target is a real button with a name for screen readers, and no key handler
//   S3  the sky redraws the shown figure's lines behind her words, and a press replays that figure
//   S4  the lines are faint ink, never brass; the press area is 24 px; the name takes no pointer
//   S5  her Sections' names are read at her pause, with the rest of the reading
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/nomad-s4d.mjs  ->  "NOMAD-S4D VERIFY: PASS (n checks)" or "NOMAD-S4D VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return ''; } };
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
const J = JSON.stringify;

// one file on its own, its imports of other files stubbed; `world` gives it the globals it touches
let nonce = 0;
async function load(source, world = {}) {
  const bare = source.replace(/^import .*$/gm, '');
  const { code } = await transform(bare, { loader: 'ts', format: 'esm' });
  Object.assign(globalThis, world);
  nonce += 1;
  return import('data:text/javascript;base64,' + Buffer.from(`${code}\nexport const __n = ${nonce};`).toString('base64'));
}
const attempt = async (fn) => { try { return await fn(); } catch (e) { return String(e && e.message || e).split('\n')[0]; } };

// ================= N, A: THE ARITHMETIC =================
const starsSrc = read('nomad/keptTargets.ts');
const LANES = { left: [12, 218], right: [1119, 1354], top: 72, bottom: 696 };
const fig = (seed, pts) => ({ seed, pts });
const LINES = {
  N1: (m) => J([1, 2, 4, 9, 14, 40, 90, 444, 1999].map(m.roman)) === J(['I', 'II', 'IV', 'IX', 'XIV', 'XL', 'XC', 'CDXLIV', 'MCMXCIX']),
  N2: (m) => m.keptName(['a', 'b'], ['Dawn', 'The orchard'], 'b', 'Old name') === 'II · The orchard'
    && m.keptName(['a', 'b'], ['Dawn', ''], 'b', 'The grove') === 'II · The grove'
    && m.keptName(['a', 'b'], ['', ''], 'a', '') === 'I'
    && m.keptName(['a'], ['The orchard'], 'a', '') === 'The orchard'
    && m.keptName(['a'], [''], 'a', '') === ''
    && m.keptName(['a', 'b'], ['x', 'y'], 'gone', 'The grove') === 'The grove',
  A1: (m) => {
    const t = m.starTargets([fig('s', [[100, 200], [219, 200], [600, 200], [1110, 200], [1200, 200], [100, 40], [100, 720], [5, 200]])], LANES, 24);
    return J(t.map((x) => [x.i, x.side])) === J([[0, 'left'], [4, 'right']]);
  },
  A2: (m) => m.starTargets([fig('s', [[8, 200], [20, 300]])], { left: [32, 20], right: [380, 360], top: 72, bottom: 696 }, 24).length === 0,
  A3: (m) => {
    const t = m.starTargets([fig('old', [[100, 200], [120, 220], [1200, 300]]), fig('new', [[60, 400], [80, 420]])], LANES, 24);
    return J(t.filter((x) => x.tab).map((x) => [x.seed, x.i, x.side]).sort()) === J([['new', 0, 'left'], ['old', 2, 'right']]);
  },
  A4: (m) => {
    const figs = Array.from({ length: 30 }, (_, k) => fig(`g${k}`, [[100, 200]]));
    const t = m.starTargets(figs, LANES, 24);
    return t.length === 24 && t[0].seed === 'g6' && t[23].seed === 'g29';
  },
  A5: (m) => {
    const p = m.nameSpot([{ seed: 's', i: 0, x: 100, y: 200, side: 'left', tab: true }, { seed: 's', i: 1, x: 140, y: 300, side: 'left', tab: false }], LANES);
    const q = m.nameSpot([{ seed: 's', i: 0, x: 1200, y: 690, side: 'right', tab: true }], LANES);
    return p.x - p.width / 2 >= 12 && p.x + p.width / 2 <= 218 && p.y > 300 && p.y <= 330 && q.x - q.width / 2 >= 1119 && q.x + q.width / 2 <= 1354 && q.y <= 696;
  },
};
const NAMES = {
  N1: 'a Section\'s number is written in Roman figures',
  N2: 'the name: number and Section in a Doc of several, the name alone in a Doc of one, nothing for a loose unnamed Page',
  A1: 'only a star in a margin, clear of the top and the foot, is a target',
  A2: 'a margin too narrow has none',
  A3: 'one tab stop a side: the newest kept figure there',
  A4: 'only the newest figures are targets, however full the sky is',
  A5: 'the name stands inside its margin, under the figure\'s stars',
};
const line = async (name, src) => attempt(async () => LINES[name](await load(src)));
ok('N0 premise: nomad/keptTargets.ts exists', starsSrc !== '');
for (const name of Object.keys(NAMES)) { const got = await line(name, starsSrc); ok(`${name} ${NAMES[name]}`, got === true, got === true ? '' : String(got)); }

// ================= B, K, C: THE BRIDGE, THE GROUND, THE CALM =================
const bridgeSrc = read('nomad/lookUp.ts');
const bridge = async (src) => attempt(async () => {
  const m = await load(`const useSyncExternalStore = () => 0;\n${src}`);
  const got = [];
  m.onLookUp((seed) => got.push(seed === undefined ? '(last)' : seed));
  m.askLookUp('p|1|100words');
  m.askLookUp();
  m.askLookUp({ type: 'click' });
  return J(got) === J(['p|1|100words', '(last)', '(last)']) && typeof m.setShownKept === 'function' && typeof m.useShownKept === 'function';
});
ok('B1 the press tells the sky which figure; the panel\'s "Look up" still means her last', (await bridge(bridgeSrc)) === true);

const keysSrc = read('nomad/keys.ts');
// a stand-in element that answers closest() for the plain tags and classes the lists name
const matches = (el, one) => {
  const not = /:not\(\.([\w-]+)\)$/.exec(one);
  const base = not ? one.slice(0, not.index) : one;
  if (not && el.classes.includes(not[1])) return false;
  return base.startsWith('.') ? el.classes.includes(base.slice(1)) : base === el.tag;
};
const button = (cls) => ({ tag: 'button', classes: [cls], closest(sel) { return sel.split(',').some((s) => matches(this, s.trim())) ? this : null; } });
const ground = async (src) => attempt(async () => {
  const k = await load(`const openDrawerNow = () => false; const foldAll = () => false;\n${src}`);
  return k.isGround(button('nomad-kept-star')) === true && k.isGround(button('nomad-door')) === false && k.isGround(button('wz-strip-item')) === false;
});
ok('K1 a right-click on a kept star is still a right-click on the ground; a door and any other button are not', (await ground(keysSrc)) === true);

const calmSrc = read('nomad/calm.ts');
const calm = async (src) => attempt(async () => {
  let move = null, lifted = false;
  const m = await load(src, {
    document: { documentElement: { toggleAttribute: (_n, on) => { lifted = on; } }, addEventListener: (_t, fn) => { move = fn; }, querySelector: () => ({}) },
    window: { setTimeout: () => 1, clearTimeout: () => {} },
  });
  m.initCalm();
  move({ pointerType: 'mouse', target: button('nomad-kept-star') }); const onStar = lifted;
  move({ pointerType: 'mouse', target: button('nomad-door') }); const onDoor = lifted;
  return onStar === true && onDoor === false;
});
ok('C1 the pointer on a kept star is off the page: the calm lifts there, as it did before it had a target', (await calm(calmSrc)) === true);

// ================= S: THE SOURCE =================
const doors = strip(read('nomad/DoorsLayer.tsx'));
const comp = strip(read('nomad/KeptStars.tsx'));
const sky = strip(read('nomad/SkyLayer.tsx'));
const prog = strip(read('nomad/progress.ts'));
const css = read('styles/nomad-v1.css').replace(/\/\*[\s\S]*?\*\//g, '');
const s1 = (d, c) => /if \(quiet\) return null;[\s\S]*<KeptStars/.test(d) && /!still && <KeptStars/.test(d) && /room !== 'dark'/.test(c);
ok('S1 drawn only at night, and not under Distraction Free, "flourish off" or the quiet modes', s1(doors, comp));
ok('S2 each target is a real button named for screen readers, with no key handler', /<button[^>]*type="button"[^>]*className="nomad-kept-star"/.test(comp) && /aria-label=/.test(comp) && /themesLookUp/.test(comp) && /tabIndex=\{[^}]*\.tab \? 0 : -1\}/.test(comp) && !/\bonKey\w*=|keydown|keyup/.test(comp));
ok('S3 the sky redraws the shown figure\'s lines behind her words, and a press replays that figure', /useShownKept\(\)/.test(sky) && /className="nomad-shown-line"/.test(sky) && /onLookUp\(\(seed\)/.test(sky) && /askLookUp\([^)]+seed\)/.test(comp) && /setShownKept\(/.test(comp) && /setShownKept\(''\)/.test(comp));
const rule = (sel) => new RegExp(`\\.${sel}\\{([^}]*)\\}`).exec(css)?.[1] ?? '';
const faintInk = (c) => { const r = new RegExp('\\.nomad-shown-line\\{([^}]*)\\}').exec(c)?.[1] ?? ''; const o = /opacity:\s*(0?\.\d+)/.exec(r); return /stroke:\s*var\(--nomad-ink\)/.test(r) && !!o && Number(o[1]) <= 0.6; };
ok('S4 the lines are faint ink, never brass; the press area is 24 px; the name takes no pointer', faintInk(css) && /width:24px/.test(rule('nomad-kept-star')) && /height:24px/.test(rule('nomad-kept-star')) && /pointer-events:auto/.test(rule('nomad-kept-star')) && /pointer-events:none/.test(rule('nomad-kept-name')));
ok('S5 her Sections\' names are read at her pause, with the rest of the reading', /partNames/.test(prog) && /doc\.parts\.map\(\(p\) => p\.name\)/.test(prog));

// ================= MUTANTS =================
const mutant = async (name, src, from, to, test) => {
  if (!from || !src.includes(from)) { ok(name, false, 'the mutant\'s text is not in the source'); return; }
  const got = await test(src.replace(from, to));
  ok(name, got !== true, got !== true ? '' : 'the line stayed green');
};
await mutant('MUT1 a star over her words made a target: A1 goes red', starsSrc, 'x >= lo && x <= hi', 'x >= 0', (s) => line('A1', s));
await mutant('MUT2 every figure a target: A4 goes red', starsSrc, 'figs.slice(-most)', 'figs.slice(0)', (s) => line('A4', s));
await mutant('MUT3 a kept star counted as a button again: K1 goes red', keysSrc, 'button:not(.nomad-kept-star)', 'button', ground);
await mutant('MUT4 the calm settling on a kept star: C1 goes red', calmSrc, 'button:not(.nomad-kept-star)', 'button', calm);
await mutant('MUT5 a click event taken for a figure: B1 goes red', bridgeSrc, "typeof seed === 'string' ? seed : undefined", 'seed', bridge);

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S4D VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S4D VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
