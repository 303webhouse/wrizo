// nomad-splash-dec16.mjs - BROWSERLESS checks for NOMAD'S SPLASH, plan 2d (Nick, Dec 16, in NOMAD's window: 2b "Much better", 2c's constellation moved, then "let's scrap the constellations altogether
// because the path is kind of already doing that work. I think we could move forward after that"; Fable's 1:40 pm order for what the plan must be). The mockup is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html.
// The drawing is rendered to markup and measured with this file's own copy of the camera, so it is held to the plan and not to itself.
//   P1  twelve turns on the ground, his five path glyphs at five of them, in order, each drawn at its turn
//   P2  the legs narrow toward the horizon by the camera, and they are uneven: long and short, and one runs on past a bend
//   P3  the five wear his final drawings (Nick's set, Dec 16): his dots filled, his lines stroked, none of the old registry's
//   P4  each glyph lies on the ground through the one camera: its far dots stand closer together than its near ones, by the camera's own ratio
//   P5  the tagline is his four glyphs (for, humans, who, write), right of Final Draft at about its depth, appearing as the path arrives
//   P6  the doors wear his two door glyphs (Start Writing, then Resume Writing), lying on the near sand
//   P7  nothing flashes: no constellation, no pop, every movement once
//   P8  the walk keeps an even pace on the ground, so it slows on the screen as it goes far
//   P9  the far sand is fainter
//   P10 the path runs from 1.0 to 4.9 s, the doors come at 5.25 s, the app is told at 6.1 s; the finished frame has everything lit
// Run: node apps/desktop/scripts/harness/nomad-splash-dec16.mjs  ->  "NOMAD-SPLASH-DEC16 VERIFY: PASS (10 checks)"
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${pass || !detail ? '' : ' :: ' + String(detail).slice(0, 900)}`); };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return ''; } };
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
const J = JSON.stringify;
const attempt = async (fn) => { try { return await fn(); } catch (e) { return { error: String(e && e.message || e).split('\n')[0] }; } };

// the camera, written out here
const CX = 683, HZ = 300, F = 600, CH = 2.9;
const proj = (X, z) => [CX + F * X / z, HZ + F * CH / z];
const START = [-0.6, 3.9];
const NAMES = ['Ideas', 'Text', 'Feedback', 'Page', 'Final Draft'];
const SLUGS = ['01-ideas', '02-text', '03-feedback', '04-page', '05-final-draft'];

const braidSrc = read('nomad/SplashBraid.tsx');
const BASE = { reduced: false, width: 900, height: 720, onFloorReached: () => {}, mode: 'splash', front: true, authed: false, words: ['Start Writing', 'Resume Writing'] };
async function load(source) {
  const out = await build({ stdin: { contents: source, loader: 'tsx', resolveDir: path.join(SRC, 'nomad'), sourcefile: 'SplashBraid.tsx' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    external: ['react', 'react-dom', 'react/jsx-runtime'], loader: { '.css': 'empty' }, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', out.outputFiles[0].text)(require, mod, mod.exports);
  return mod.exports;
}
const mod = await attempt(() => load(braidSrc));
const render = (props = {}) => {
  const { createElement } = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(createElement(mod.SplashBraid, { ...BASE, ...props }));
};
const html = await attempt(() => render());
const still = await attempt(() => render({ reduced: true }));
const H = typeof html === 'string' ? html : '';
const turns = Array.isArray(mod?.SPLASH_TURNS) ? mod.SPLASH_TURNS : [];
const finalSet = await attempt(async () => {
  const { transform } = createRequire(require.resolve('vite'))('esbuild');
  const { code } = await transform(read('nomad/glyphs.ts'), { loader: 'ts', format: 'esm' });
  return (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))).FINAL;
});

// the drawing's groups, by class
const groups = (cls) => [...H.matchAll(new RegExp(`<g class="${cls}"([^>]*)>([\\s\\S]*?)</g>`, 'g'))].map((m) => ({
  attrs: Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])), body: m[2] }));
const stages = groups('stage');
const tags = groups('tag');
const parts = (body) => [...body.matchAll(/<path d="([^"]+)"([^>]*?)\/?>/g)].map((m) => ({ d: m[1], filled: /fill="currentColor"/.test(m[2]) }));
const nums = (d) => (d.match(/-?[\d.]+/g) ?? []).map(Number);
const centre = (d) => { const n = nums(d); const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
const box = (d) => { const n = nums(d); const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1); return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };
const fileCounts = (slug) => { const m = String(finalSet?.[slug] ?? ''); const all = m.match(/<(circle|rect|path)\b[^>]*>/g) ?? []; return { filled: all.filter((t) => /fill="currentColor"/.test(t)).length, lines: all.filter((t) => !/fill="currentColor"/.test(t)).length }; };

// ---- P1
const marked = turns.filter((t) => t.glyph);
const placed = marked.map((t, i) => { const s = stages[i]; if (!s) return null; const [x, y] = proj(t.X, t.z); return { name: s.attrs['data-stage'], slug: s.attrs['data-glyph'], dx: Math.abs(Number(s.attrs['data-x']) - x), dy: Math.abs(Number(s.attrs['data-y']) - y) }; });
ok('P1 twelve turns on the ground, his five path glyphs at five of them, in order, each drawn at its turn',
  turns.length === 13 && marked.length === 5 && turns[turns.length - 1].glyph === '05-final-draft' && stages.length === 5
    && placed.every((p, i) => p && p.name === NAMES[i] && p.slug === SLUGS[i] && p.dx < 1 && p.dy < 1), J({ turns: turns.length, stages: stages.length, placed }));

// ---- P2
const nodes = [START, ...turns.map((t) => [t.X, t.z])];
const spans = nodes.slice(1).map((n, i) => Math.abs(proj(...n)[0] - proj(...nodes[i])[0]));
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const dirs = nodes.slice(1).map((n, i) => Math.sign(n[0] - nodes[i][0]));
const runsOn = dirs.some((d, i) => i > 0 && d === dirs[i - 1]);
const ratios = spans.slice(1).map((s, i) => s / spans[i]);
const spread = Math.sqrt(mean(ratios.map((r) => (r - mean(ratios)) ** 2)));
ok('P2 the legs narrow toward the horizon by the camera, and they are uneven: long and short, and one runs on past a bend',
  spans.length === 13 && mean(spans.slice(-3)) < 0.35 * mean(spans.slice(1, 4)) && spread > 0.25 && runsOn, J({ spans: spans.map(Math.round), spread: spread.toFixed(2), runsOn }));

// ---- P3
const wears = (g, slug) => { const p = parts(g.body), want = fileCounts(slug); return p.filter((x) => x.filled).length === want.filled && p.filter((x) => !x.filled).length === want.lines && want.filled + want.lines > 0; };
const code = strip(braidSrc);
ok('P3 the five wear his final drawings: his dots filled, his lines stroked, none of the old registry\'s',
  stages.length === 5 && stages.every((s, i) => s.attrs['data-glyph'] === SLUGS[i] && wears(s, SLUGS[i])) && /import \{ FINAL \} from '\.\/glyphs'/.test(code) && !/\bglyphByName\b|\bGLYPHS\b/.test(code),
  J(stages.map((s) => ({ g: s.attrs['data-glyph'], parts: parts(s.body).map((p) => p.filled) }))));

// ---- P4 (all five have his four corner dots: a flat square on the ground shows its far side narrower, by the camera's own ratio)
const lies = stages.map((s) => {
  const dots = parts(s.body).filter((p) => p.filled).map((p) => centre(p.d)).sort((a, b) => a[1] - b[1]);
  if (dots.length < 4) return null;
  const far = dots.slice(0, 2).sort((a, b) => a[0] - b[0]), near = dots.slice(2, 4).sort((a, b) => a[0] - b[0]);
  const seen = (far[1][0] - far[0][0]) / (near[1][0] - near[0][0]);
  const camera = (mean(far.map((d) => d[1])) - HZ) / (mean(near.map((d) => d[1])) - HZ);
  return { seen: +seen.toFixed(4), camera: +camera.toFixed(4), flat: (mean(near.map((d) => d[1])) - mean(far.map((d) => d[1]))) / (near[1][0] - near[0][0]) };
});
ok('P4 each glyph lies on the ground through the one camera: its far dots closer together than its near ones, by the camera\'s own ratio',
  lies.length === 5 && lies.every((l) => l && l.seen < 1 && Math.abs(l.seen - l.camera) < 0.01 && l.flat < 0.75), J(lies));

// ---- P5
const fd = stages[4]?.attrs ?? {};
const fdAt = parseFloat(/--at:([\d.]+)s/.exec(fd.style ?? '')?.[1] ?? 'NaN');
const TAGS = ['08-for', '09-humans', '10-who', '11-write'];
const tagInfo = tags.map((t) => ({ g: t.attrs['data-glyph'], x: Number(t.attrs['data-x']), y: Number(t.attrs['data-y']), at: parseFloat(/--at:([\d.]+)s/.exec(t.attrs.style ?? '')?.[1] ?? 'NaN'), wears: wears(t, t.attrs['data-glyph']) }));
ok('P5 the tagline is his four glyphs, right of Final Draft at about its depth, appearing as the path arrives',
  tagInfo.length === 4 && tagInfo.every((t, i) => t.g === TAGS[i] && t.wears && t.x > Number(fd['data-x']) && Math.abs(t.y - Number(fd['data-y'])) < 12 && t.at >= fdAt - 0.2 && (i === 0 || t.at > tagInfo[i - 1].at)) && !/class="tag" d=/.test(H),
  J({ fd: [fd['data-x'], fd['data-y'], fdAt], tagInfo }));

// ---- P6
const doorGlyphs = [...H.matchAll(/<g class="dg" data-glyph="([^"]+)"[^>]*>([\s\S]*?)<\/g><\/g>/g)].map((m) => ({ g: m[1], p: parts(m[2]) }));
const doorShape = doorGlyphs.map((d) => { const all = d.p.map((p) => nums(p.d)).flat(); const xs = all.filter((_, i) => i % 2 === 0), ys = all.filter((_, i) => i % 2 === 1); return { g: d.g, filled: d.p.filter((p) => p.filled).length, lines: d.p.filter((p) => !p.filled).length, tall: (Math.max(...ys) - Math.min(...ys)) / (Math.max(...xs) - Math.min(...xs)) }; });
const dotTall = doorGlyphs.map((d) => { const dot = d.p.find((p) => p.filled); if (!dot) return 9; const b = box(dot.d); return b.h / b.w; });
ok('P6 the doors wear his two door glyphs, Start Writing then Resume Writing, lying on the near sand',
  doorShape.length === 2 && doorShape[0].g === '06-start-writing' && doorShape[1].g === '07-resume-writing' && doorShape.every((d) => d.filled === 1 && d.lines === 3) && dotTall.every((r) => r < 0.75),
  J({ doorShape, dotTall }));

// ---- P7
const css = strip(read('styles/nomad-splash.css'));
ok('P7 nothing flashes: no constellation, no pop, every movement once',
  !!css && !/constellation|flash/i.test(code + css) && !/\bSKY\b|\bSAND\b/.test(code) && !/-pop\b|infinite|alternate/.test(css) && !/setInterval|requestAnimationFrame/.test(code), '');

// ---- P8
const lits = [...H.matchAll(/<path class="lit" d="([^"]+)"[^>]*style="--at:([\d.]+)s"/g)].map((m) => ({ d: m[1], at: Number(m[2]) }));
const pxLen = (d) => { const n = nums(d); let s = 0; for (let i = 2; i + 1 < n.length; i += 2) s += Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1]); return s; };
const pace = (list) => { const t = list[list.length - 1].at - list[0].at; const px = list.slice(0, -1).reduce((s, l) => s + pxLen(l.d), 0); return t / Math.max(px, 1); };
const third = Math.floor(lits.length / 3);
const ordered = lits.every((l, i) => i === 0 || l.at >= lits[i - 1].at);
ok('P8 the walk keeps an even pace on the ground, so it slows on the screen as it goes far',
  lits.length > 150 && ordered && pace(lits.slice(-third)) > 2 * pace(lits.slice(0, third)), J({ n: lits.length, ordered, near: lits.length ? pace(lits.slice(0, third)) : 0, far: lits.length ? pace(lits.slice(-third)) : 0 }));

// ---- P9
const ops = [...H.matchAll(/<path class="lit"[^>]*stroke-opacity="([\d.]+)"/g)].map((m) => Number(m[1]));
ok('P9 the far sand is fainter', ops.length > 150 && ops[0] > 1.5 * ops[ops.length - 1], J({ first: ops[0], last: ops[ops.length - 1] }));

// ---- P10
const firstAt = lits[0]?.at, lastAt = lits[lits.length - 1]?.at;
const doorAt = [...H.matchAll(/<g class="dg"[^>]*style="--at:([\d.]+)s"/g)].map((m) => Number(m[1]));
ok('P10 the path runs from 1.0 to 4.9 s, the doors come at 5.25 s, the app is told at 6.1 s; the finished frame has everything lit',
  Math.abs(firstAt - 1.0) < 0.02 && lastAt <= 4.9 && lastAt > 4.6 && doorAt[0] === 5.25 && /const FLOOR_MS = 6100;/.test(code) && /setTimeout\(onFloorReached, FLOOR_MS\)/.test(code)
    && typeof still === 'string' && /class="wz-nomad-splash still"/.test(still) && /\.wz-nomad-splash\.still \.lit\{ opacity:1; animation:none; \}/.test(css) && /\.wz-nomad-splash\.still \.tag\{ opacity:1; animation:none; \}/.test(css)
    && /\.wz-nomad-splash\.still \.stage\{ color:#FF9800;/.test(css), J({ firstAt, lastAt, doorAt }));

if (mod?.error || html?.error) console.log('render: ' + (mod?.error || html?.error));
const failed = results.filter((r) => !r.pass).length;
console.log(failed === 0 ? `\nNOMAD-SPLASH-DEC16 VERIFY: PASS (${results.length} checks)` : `\nNOMAD-SPLASH-DEC16 VERIFY: FAIL - ${failed}/${results.length} failed`);
process.exit(failed === 0 ? 0 : 1);
