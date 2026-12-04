// nomad-s5b.mjs - BROWSERLESS checks for NOMAD S5, part 2: the splash "Braid" v3 (Fable's brief S5; nomad-splash-b-v3.py is the approved picture: dry channels that split and rejoin toward the horizon on the
// Trail's camera, a brass route changing channels at each stage, no stage words, the glyphs ×1.7, each lighting as the path passes, FINAL DRAFT popping, about 3.4 s). Fable's condition (Dec 4 11:41 am):
// the drawing must not ride in everyone's first load. No browser, no box turn on a hosted runner. The half on the screen is nomad-s5b-live.mjs.
//   L1  nobody downloads the drawing but a gated device wearing Nomad; a fetch that fails never holds the splash
//   G1  the five stages stand where the approved picture's camera puts them, with the registry's glyphs, smaller as they go
//   G2  one brass route passes the five in order, and appears from 0.55 s to 2.55 s without a gap
//   G3  each stage lights as the route reaches it, and the last pops
//   G4  everything drawn stays inside the splash's box
//   G5  no stage words; one name for a screen reader
//   T1  about 3.4 s, then the app is told; reduced motion shows the finished frame and tells it at once
//   T2  no frame loop: nothing repeats, and the one timer is cleared
//   C1  no colour in the drawing; night and day from the stylesheet; orange only on the route and a lit stage
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/nomad-s5b.mjs  ->  "NOMAD-S5B VERIFY: PASS (n checks)" or "NOMAD-S5B VERIFY: FAIL (x of n)".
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
const { build, transform } = createRequire(require.resolve('vite'))('esbuild');
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return ''; } };
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
const J = JSON.stringify;
const attempt = async (fn) => { try { return await fn(); } catch (e) { return String(e && e.message || e).split('\n')[0]; } };

const braidSrc = read('nomad/SplashBraid.tsx');
async function render(source, reduced = false) {
  const out = await build({ stdin: { contents: source, loader: 'tsx', resolveDir: path.join(SRC, 'nomad'), sourcefile: 'SplashBraid.tsx' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    external: ['react', 'react-dom', 'react/jsx-runtime'], loader: { '.css': 'empty' }, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', out.outputFiles[0].text)(require, mod, mod.exports);
  const { createElement } = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(createElement(mod.exports.SplashBraid, { reduced, width: 900, height: 720, onFloorReached: () => {} }));
}
const registry = await attempt(async () => {
  const { code } = await transform(read('nomad/glyphs.ts'), { loader: 'ts', format: 'esm' });
  return (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))).GLYPHS;
});

// the approved picture's own camera and stages (nomad-splash-b-v3.py), written out here so the drawing is held to the file and not to itself
const NODES = [['Ideas', -1.7, 3.6], ['Text', 1.7, 5.6], ['Feedback', -1.9, 8.6], ['Page', 2.1, 14.0], ['Final draft', 0.9, 38.0]];
const proj = (X, Z) => [1366 * 0.5 + 600 * X / Z, 300 + 600 * 2.9 / Z];
const scaleAt = (Z) => 1.7 * Math.max(0.95, Math.min(1.9, 6.2 / Z ** 0.62));

const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(' ' + tag)?.[1] ?? '';
const secs = (tag, name) => Number(new RegExp(`${name}\\s*:\\s*([\\d.]+)s`).exec(attr(tag, 'style'))?.[1] ?? NaN);
const stagesOf = (html) => [...html.matchAll(/<g ([^>]*data-stage="[^"]*"[^>]*)>([\s\S]*?)<\/g><\/g>/g)].map((m) => ({
  name: attr(m[1], 'data-stage'), x: Number(attr(m[1], 'data-x')), y: Number(attr(m[1], 'data-y')), s: Number(attr(m[1], 'data-scale')), at: secs(m[1], '--at'),
  paths: [...m[2].matchAll(/<path d="([^"]*)"/g)].map((p) => p[1]),
}));
const pairs = (d) => { const n = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number); return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]); };
const litOf = (html) => [...html.matchAll(/<path ([^>]*class="lit"[^>]*?)\/?>/g)].map((m) => ({ pts: pairs(attr(m[1], 'd')), at: secs(m[1], '--at') }));
const dryOf = (html) => [...html.matchAll(/<path ([^>]*class="ch"[^>]*?)\/?>/g)].map((m) => pairs(attr(m[1], 'd')));
const viewBox = (html) => (/viewBox="([^"]*)"/.exec(html)?.[1] ?? '').split(/\s+/).map(Number);
const near = (a, b, d = 2.5) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= d;

const G = {
  G1: (html) => {
    const s = stagesOf(html);
    return J(s.map((g) => g.name)) === J(NODES.map((n) => n[0])) && s.every((g, i) => {
      const [, X, Z] = NODES[i];
      return near([g.x, g.y], proj(X, Z), 3) && Math.abs(g.s - scaleAt(Z)) < 0.02 && J(g.paths) === J(registry.find((r) => r.name === g.name)?.paths);
    });
  },
  G2: (html) => {
    const lit = litOf(html), s = stagesOf(html);
    if (lit.length < 30 || s.length !== 5) return false;
    const joined = lit.every((l, i) => i === 0 || near(l.pts[0], lit[i - 1].pts[lit[i - 1].pts.length - 1], 0.2));
    const times = lit.every((l, i) => i === 0 || (l.at > lit[i - 1].at && l.at - lit[i - 1].at < 0.12));
    const all = lit.flatMap((l) => l.pts);
    let from = 0;
    const passes = s.every((g) => { const k = all.findIndex((p, i) => i >= from && near(p, [g.x, g.y], 3)); if (k < 0) return false; from = k; return true; });
    return joined && times && passes && Math.abs(lit[0].at - 0.55) < 0.02 && lit[lit.length - 1].at <= 2.55 && lit[lit.length - 1].at > 2.35;
  },
  G3: (html) => {
    const s = stagesOf(html), lit = litOf(html);
    // a stage's own time is the time the route is at it
    const atStage = (g) => { const hit = lit.find((l) => l.pts.some((p) => near(p, [g.x, g.y], 3))); return hit ? hit.at : NaN; };
    return s.length === 5 && Math.abs(s[0].at - 0.3) < 0.01 && s.slice(1).every((g, i) => g.at > s[i].at && Math.abs(g.at - atStage(g)) < 0.15) && Math.abs(s[4].at - 2.55) < 0.02
      && /<g class="pop"[^>]*data-stage="Final draft"|data-stage="Final draft"[^>]*>\s*<g class="pop"/.test(html);
  },
  G4: (html) => {
    const [x0, y0, w, h] = viewBox(html), all = [...litOf(html).flatMap((l) => l.pts), ...dryOf(html).flat()], s = stagesOf(html);
    return w > 0 && all.length > 600 && all.every(([x, y]) => x >= x0 && x <= x0 + w && y >= y0 && y <= y0 + h)
      && s.every((g) => g.x - 12 * g.s >= x0 && g.x + 12 * g.s <= x0 + w && g.y - 12 * g.s >= y0 && g.y + 12 * g.s <= y0 + h) && Math.abs(w / h - 1.25) < 0.02;
  },
  G5: (html) => !/<text[\s>]/.test(html) && /^<svg [^>]*role="img"[^>]*aria-label="Wrizo: from Ideas to Final Draft"|^<svg [^>]*aria-label="Wrizo: from Ideas to Final Draft"[^>]*role="img"/.test(html),
};
const html = await attempt(() => render(braidSrc));
for (const [name, line] of [['G1', 'the five stages where the camera puts them, with the registry\'s glyphs'], ['G2', 'one brass route passes them in order, 0.55 to 2.55 s'],
  ['G3', 'each stage lights as the route reaches it, and the last pops'], ['G4', 'everything stays inside the splash\'s box'], ['G5', 'no stage words; one name for a screen reader']]) {
  const r = await attempt(() => G[name](html));
  ok(`${name} ${line}`, r === true, r === true || r === false ? '' : String(r));
}

// ================= L: WHO DOWNLOADS IT =================
const mark = strip(read('components/SplashMark.tsx'));
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
const statics = walk(SRC).filter((f) => /(?:^|\n)\s*import\s+(?!type\b)[^;\n]*?['"](?:[^'"]*nomad\/SplashBraid|\.\/SplashBraid)['"]/.test(strip(fs.readFileSync(f, 'utf8')))).map((f) => path.relative(SRC, f));
ok('L1 only a gated device wearing Nomad fetches the drawing, and a failed fetch ends the floor',
  !!braidSrc && statics.length === 0 && /import\(\s*'\.\.\/nomad\/SplashBraid'\s*\)[\s\S]{0,160}\.catch\(\s*\(\)\s*=>\s*(?:\{\s*)?\w*\.?onFloorReached\(\)/.test(mark) && /if \(theme === 'nomad'\) return <NomadSplash /.test(mark), J(statics));

// ================= T: TIME =================
const still = await attempt(() => render(braidSrc, true));
const code = strip(braidSrc);
ok('T1 about 3.4 s then the app is told; reduced motion shows the finished frame and tells it at once',
  /const FLOOR_MS = 3400;/.test(code) && /if \(reduced\) \{\s*onFloorReached\(\);\s*return undefined;\s*\}/.test(code) && /setTimeout\(onFloorReached, FLOOR_MS\)/.test(code)
    && typeof still === 'string' && /class="wz-nomad-splash still"/.test(still) && /class="wz-nomad-splash"/.test(String(html)));
ok('T2 no frame loop, and the one timer is cleared', !!code && !/setInterval|requestAnimationFrame/.test(code) && /clearTimeout/.test(code) && (code.match(/setTimeout/g) ?? []).length === 1);

// ================= C: COLOUR =================
const css = strip(read('styles/nomad-splash.css'));
const rules = (text) => [...text.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
const C1 = (sheet, drawing) => {
  const r = rules(sheet);
  const night = r.find((x) => x.sel === '.wz-nomad-splash')?.body ?? '';
  const day = r.find((x) => x.sel === ":root[data-nomad-room='light'] .wz-nomad-splash")?.body ?? '';
  const orange = [...sheet.matchAll(/#FF9800|rgba\(255,\s*152,\s*0/gi)].length;
  return !/#[0-9a-fA-F]{3,6}\b|rgba?\(| fill="(?!none|url|currentColor)| stroke="(?!none|url|currentColor)|stop-color="(?!var)/.test(drawing)
    && ['--ns-channel', '--ns-glyph', '--ns-horizon', '--ns-mark'].every((v) => night.includes(v) && day.includes(v)) && !/#FF9800/i.test(night + day) && orange > 0
    && r.filter((x) => /#FF9800|rgba\(255,\s*152,\s*0/i.test(x.body)).every((x) => /\.lit\b|\.stage\b/.test(x.sel))
    && r.every((x) => x.sel.split(',').every((s) => /wz-nomad-splash|data-splash-theme='nomad'/.test(s)));
};
ok('C1 no colour in the drawing; night and day from the stylesheet; orange only on the route and a lit stage', typeof html === 'string' && html.startsWith('<svg') && C1(css, html) && /import\s+'\.\.\/styles\/nomad-splash\.css'/.test(braidSrc));

// ================= MUT =================
const muts = [
  ['G1', async () => !G.G1(await render(braidSrc.replace('const HZ = 300', 'const HZ = 340')))],
  ['G2', async () => !G.G2(await render(braidSrc.replace('const T0 = 0.55', 'const T0 = 0.9')))],
  ['G4', async () => !G.G4(await render(braidSrc.replace('const CROP_W = ', 'const CROP_W = 0.4 * ')))],
  ['C1', async () => !C1(`${css}\n.wz-nomad-splash .ch{ stroke:#FF9800; }`, html)],
];
const dead = [];
for (const [name, m] of muts) { const r = await attempt(m); if (r !== true || !braidSrc || !css) dead.push(name); }
ok('MUT mutants each turn their own line red', dead.length === 0, J(dead));

const failed = results.filter((r) => !r.pass).length;
console.log(failed === 0 ? `NOMAD-S5B VERIFY: PASS (${results.length} checks)` : `NOMAD-S5B VERIFY: FAIL (${failed} of ${results.length})`);
process.exit(failed === 0 ? 0 : 1);
