// nomad-s5b.mjs - BROWSERLESS checks for NOMAD'S SPLASH. S5 part 2 held "Braid" v3; since Dec 5 it holds "Braid" v4 (Nick's approval, Fable's orders Dec 5 3:07 pm; the picture is the Wrizors' concept page
// nomad-splash-braid-v4-concept.html: the Trail's camera, a brass route that leaves the tail of her WRIZO mark, which lies on the sand, through four stages, no stage words, the tagline drawn by the far end,
// and two doors with no box that stay: Write and Sign in, or Write and Open). The v3 lines are PARKED below, verbatim, each beside its successor.
// Fable's condition (Dec 4 11:41 am) stands: the drawing must not ride in everyone's first load. No browser, no box turn on a hosted runner. The half on the screen is nomad-s5b-live.mjs and nomad-splash4-live.mjs.
//   L1  nobody downloads the drawing but a gated device wearing Nomad; a fetch that fails never holds the splash
//   L2  the front door's drawing and the hand-over are behind the gate and Nomad's theme
//   G1  the four stages stand where the approved picture's camera puts them, with the registry's glyphs, smaller as they go
//   G2  one brass route leaves the mark's tail, passes the four in order, and appears from 0.95 s to 2.95 s without a gap
//   G3  each stage lights as the route reaches it, and the last pops
//   G4  everything drawn stays inside the splash's box
//   G5  no stage words; one name for a screen reader
//   G6  the mark lies on the sand, its tail on the route's start; the tagline's strokes stand right of Final draft
//   (Dec 9, "Braid" v5.1, Nick: the splashes are final; the picture is nomad-splash-v5-1-concept.html. G7 and G8 as written for v4.1 are parked beside their successors; G9, G10 and G11 are new.)
//   G7  two door glyphs, the page's own two (the pen touching down; the line, a break, the line), named Start Writing and Resume Writing; each name in a small box that is not read twice; none over a page or behind a panel
//   G8  the two glyphs stand side by side past the mark where the page puts them, with press areas of 44 px or more at every box size, meeting and never overlapping
//   G9  the tagline is the page's four brass glyphs (for, humans, who, write), where the page lays them
//   G10 the horizon wears the afterglow (the old round glow is gone), by night and by day in the page's colours
//   G11 the words in a door's box are never smaller than 12 px, and the box stays inside the picture
//   T1  4.1 s, then the app is told; reduced motion shows the finished frame and tells it at once
//   T2  no frame loop: nothing repeats, and the one timer is cleared
//   C1  no colour in the drawing; night and day from the stylesheet; orange only on the route, a lit stage, the tagline, the spark and a pressed door
//   (Dec 16, plan 2d, Nick: "let's scrap the constellations altogether ... I think we could move forward after that". Twelve uneven turns, his five final path glyphs at five of them, the tagline as his four glyphs
//   far out, his two door glyphs; all laid on the ground by the one camera. G1, G2, G3, G6, G7, G9 and T1 as written for v5.1 are parked beside their successors; nomad-splash-dec16.mjs holds the rest of the plan.)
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
// PARKED (Dec 6, Braid v4.1, Nick's D2: the doors stacked, lowercase, "start writing" and "resume writing"), verbatim:
//   const BASE = { reduced: false, width: 900, height: 720, onFloorReached: () => {}, mode: 'splash', front: true, authed: false, words: ['Write', 'Sign in'] };
// PARKED (Dec 9, Braid v5.1: the words stand in the doors' small boxes in Title Case), verbatim:
//   const BASE = { reduced: false, width: 900, height: 720, onFloorReached: () => {}, mode: 'splash', front: true, authed: false, words: ['start writing', 'resume writing'] };
// PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
//> const WORDS = ['Start Writing', 'Resume Writing'];
const WORDS = ['New', 'Continue'];
const BASE = { reduced: false, width: 900, height: 720, onFloorReached: () => {}, mode: 'splash', front: true, authed: false, words: WORDS };
async function render(source, props = {}) {
  const out = await build({ stdin: { contents: source, loader: 'tsx', resolveDir: path.join(SRC, 'nomad'), sourcefile: 'SplashBraid.tsx' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    external: ['react', 'react-dom', 'react/jsx-runtime'], loader: { '.css': 'empty' }, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', out.outputFiles[0].text)(require, mod, mod.exports);
  const { createElement } = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(createElement(mod.exports.SplashBraid, { ...BASE, ...props }));
}
const registry = await attempt(async () => {
  const { code } = await transform(read('nomad/glyphs.ts'), { loader: 'ts', format: 'esm' });
  return (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))).GLYPHS;
});
const glyphPaths = (name) => registry.find((r) => r.name === name)?.paths;

// the approved picture's own camera and stages, written out here so the drawing is held to the picture and not to itself
// PARKED (Dec 5, Braid v4: the route leaves the mark's tail, so Ideas is no stage), verbatim:
//   const NODES = [['Ideas', -1.7, 3.6], ['Text', 1.7, 5.6], ['Feedback', -1.9, 8.6], ['Page', 2.1, 14.0], ['Final draft', 0.9, 38.0]];
const NODES = [['Text', 1.7, 5.6], ['Feedback', -1.9, 8.6], ['Page', 2.1, 14.0], ['Final draft', 0.9, 38.0]];
const START = [-0.6, 3.9];   // the tip of the O's tail, on the ground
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
const oneOf = (html, cls) => { const m = new RegExp(`<path ([^>]*class="${cls}"[^>]*?)\\/?>`).exec(html); return m ? pairs(attr(m[1], 'd')) : []; };
const doorsOf = (html) => [...html.matchAll(/<g ([^>]*data-nomad-door="[^"]*"[^>]*)>([\s\S]*?)<\/text><\/g><\/g>/g)].map((m) => {
  const [reach, tip = ''] = m[2].split(/(?=<g class="tip")/);
  const text = /<text ([^>]*)>([^<]*)$/.exec(tip);
  return {
    id: attr(m[1], 'data-nomad-door'), button: /<button ([^>]*?)\/?>/.exec(reach)?.[1] ?? '',
    word: text?.[2] ?? '', reach,
    paths: [...reach.matchAll(/<path d="([^"]*)"/g)].map((p) => p[1]),
    rects: [...reach.matchAll(/<rect ([^>]*?)\/?>/g)].map((r) => r[1]),
    // its glyph's corner, and its press area (a button's box on the front door, an undrawn rect in the splash)
    // PARKED (Dec 10: on a phone a glyph is grown after the page's own transform), verbatim:
    //   glyphAt: (/<g transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(2\.4\)"/.exec(reach) ?? []).slice(1, 3).map(Number),
    glyphAt: (/<g transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(2\.4\)(?:"| translate\()/.exec(reach) ?? []).slice(1, 3).map(Number),
    grown: / scale\(2\.4\) translate\(/.test(reach),
    box: ['x', 'y', 'width', 'height'].map((k) => Number(attr(/<foreignObject ([^>]*)>/.exec(reach)?.[1] ?? /<rect ([^>]*?)\/?>/.exec(reach)?.[1] ?? '', k))),
    // the small box with its name
    tip: /<g class="tip"[^>]*aria-hidden="true"/.test(tip),
    plate: ['x', 'y', 'width', 'height'].map((k) => Number(attr(/<rect ([^>]*?)\/?>/.exec(tip)?.[1] ?? '', k))),
    textAt: [Number(attr(text?.[1] ?? '', 'x')), Number(attr(text?.[1] ?? '', 'y'))],
    font: Number(/font-size:\s*([\d.]+)px/.exec(attr(text?.[1] ?? '', 'style'))?.[1] ?? NaN),
  };
});
/* PARKED (Dec 9, Braid v5.1: a door is a glyph and a small box, no letters beside it), verbatim:
const doorsOf = (html) => [...html.matchAll(/<g ([^>]*data-nomad-door="[^"]*"[^>]*)>([\s\S]*?)<\/text><\/g>/g)].map((m) => ({
  id: attr(m[1], 'data-nomad-door'), button: /<button ([^>]*?)\/?>/.exec(m[2])?.[1] ?? '',
  word: [...m[2].matchAll(/<tspan[^>]*>([^<]*)<\/tspan>/g)].map((t) => t[1]).join('').replace(/ /g, ' '),
  paths: [...m[2].matchAll(/<path d="([^"]*)"/g)].map((p) => p[1]),
  rects: [...m[2].matchAll(/<rect ([^>]*?)\/?>/g)].map((r) => r[1]),
  // where the door stands (v4.1): its glyph's corner, its word's start, and its press area (a button's box on the front door, an undrawn rect in the splash)
  glyphAt: (/<g transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(1\.25\)"/.exec(m[2]) ?? []).slice(1, 3).map(Number),
  textAt: [Number(attr(/<text ([^>]*)>/.exec(m[2])?.[1] ?? '', 'x')), Number(attr(/<text ([^>]*)>/.exec(m[2])?.[1] ?? '', 'y'))],
  box: ['x', 'y', 'width', 'height'].map((k) => Number(attr(/<foreignObject ([^>]*)>/.exec(m[2])?.[1] ?? /<rect ([^>]*?)\/?>/.exec(m[2])?.[1] ?? '', k))),
}));
*/
const viewBox = (html) => (/viewBox="([^"]*)"/.exec(html)?.[1] ?? '').split(/\s+/).map(Number);
const near = (a, b, d = 2.5) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= d;

const G = {
/* PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim:
  G1: (html) => {
    const s = stagesOf(html);
    return J(s.map((g) => g.name)) === J(NODES.map((n) => n[0])) && s.every((g, i) => {
      const [, X, Z] = NODES[i];
      return near([g.x, g.y], proj(X, Z), 3) && Math.abs(g.s - scaleAt(Z)) < 0.02 && J(g.paths) === J(glyphPaths(g.name));
    });
  },
  G2: (html) => {
    const lit = litOf(html), s = stagesOf(html);
    // PARKED (Dec 5, Braid v4: four stages, 0.95 to 2.95 s), verbatim:
    //   if (lit.length < 30 || s.length !== 5) return false;
    //   return joined && times && passes && Math.abs(lit[0].at - 0.55) < 0.02 && lit[lit.length - 1].at <= 2.55 && lit[lit.length - 1].at > 2.35;
    if (lit.length < 30 || s.length !== 4) return false;
    const joined = lit.every((l, i) => i === 0 || near(l.pts[0], lit[i - 1].pts[lit[i - 1].pts.length - 1], 0.2));
    const times = lit.every((l, i) => i === 0 || (l.at > lit[i - 1].at && l.at - lit[i - 1].at < 0.16));
    const all = lit.flatMap((l) => l.pts);
    let from = 0;
    const passes = s.every((g) => { const k = all.findIndex((p, i) => i >= from && near(p, [g.x, g.y], 3)); if (k < 0) return false; from = k; return true; });
    return joined && times && passes && near(lit[0].pts[0], proj(...START), 3) && Math.abs(lit[0].at - 0.95) < 0.02 && lit[lit.length - 1].at <= 2.95 && lit[lit.length - 1].at > 2.7;
  },
  G3: (html) => {
    const s = stagesOf(html), lit = litOf(html);
    // a stage's own time is the time the route is at it
    const atStage = (g) => { const hit = lit.find((l) => l.pts.some((p) => near(p, [g.x, g.y], 3))); return hit ? hit.at : NaN; };
    // PARKED (Dec 5, Braid v4: no stage is lit before the route moves), verbatim:
    //   return s.length === 5 && Math.abs(s[0].at - 0.3) < 0.01 && s.slice(1).every((g, i) => g.at > s[i].at && Math.abs(g.at - atStage(g)) < 0.15) && Math.abs(s[4].at - 2.55) < 0.02
    return s.length === 4 && s.every((g, i) => (i === 0 || g.at > s[i - 1].at) && Math.abs(g.at - atStage(g)) < 0.2) && Math.abs(s[3].at - 2.95) < 0.02
      && /<g class="pop"[^>]*data-stage="Final draft"|data-stage="Final draft"[^>]*>\s*<g class="pop"/.test(html);
  },
*/
  G4: (html) => {
    const [x0, y0, w, h] = viewBox(html), all = [...litOf(html).flatMap((l) => l.pts), ...dryOf(html).flat(), ...oneOf(html, 'mark'), ...oneOf(html, 'tag')], s = stagesOf(html);
    return w > 0 && all.length > 600 && all.every(([x, y]) => x >= x0 && x <= x0 + w && y >= y0 && y <= y0 + h)
      && s.every((g) => g.x - 12 * g.s >= x0 && g.x + 12 * g.s <= x0 + w && g.y - 12 * g.s >= y0 && g.y + 12 * g.s <= y0 + h) && Math.abs(w / h - 1.25) < 0.02;
  },
  // PARKED (Dec 5, Braid v4: the doors are words, and Ideas is no stage), verbatim:
  //   G5: (html) => !/<text[\s>]/.test(html) && /^<svg [^>]*role="img"[^>]*aria-label="Wrizo: from Ideas to Final Draft"|^<svg [^>]*aria-label="Wrizo: from Ideas to Final Draft"[^>]*role="img"/.test(html),
  G5: (html) => (html.match(/<text[\s>]/g) ?? []).length === doorsOf(html).length && !/<text[^>]*>[^<]*(Text|Feedback|Page|Final)/.test(html)
    && /^<svg [^>]*role="img"[^>]*aria-label="Wrizo: for humans who write"|^<svg [^>]*aria-label="Wrizo: for humans who write"[^>]*role="img"/.test(html),
/* PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim:
  G6: (html) => {
    const mark = oneOf(html, 'mark'), tag = oneOf(html, 'tag'), lit = litOf(html), s = stagesOf(html);
    // PARKED (Dec 9, Braid v5.1: the tagline is four glyphs, fewer points than twenty letters), verbatim:
    //   if (mark.length < 200 || tag.length < 60 || !lit.length || s.length !== 4) return false;
    if (mark.length < 200 || tag.length < 40 || !lit.length || s.length !== 4) return false;
    const tail = lit[0].pts[0], last = s[3];
    return mark.some((p) => near(p, tail, 6)) && mark.every(([x, y]) => y > 300 && x < 683)
      && tag.every(([x, y]) => x > last.x + 12 && Math.abs(y - last.y) < 30);
  },
*/
};
const html = await attempt(() => render(braidSrc));
/* PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim:
for (const [name, line] of [['G1', 'the four stages where the camera puts them, with the registry\'s glyphs'], ['G2', 'one brass route leaves the tail and passes them in order, 0.95 to 2.95 s'],
  ['G3', 'each stage lights as the route reaches it, and the last pops'], ['G4', 'everything stays inside the splash\'s box'], ['G5', 'no stage words; one name for a screen reader'],
  ['G6', 'the mark lies on the sand with its tail on the route\'s start; the tagline stands right of Final draft']]) {
  const r = await attempt(() => G[name](html));
  ok(`${name} ${line}`, r === true, r === true || r === false ? '' : String(r));
}
*/
// plan 2d's own turns, written out here: the five with a glyph (the ground's X and z), the tail's tip, and the tagline's four on the far sand
const TURNS_2D = [['Ideas', '01-ideas', -2.6, 4.8], ['Text', '02-text', 3.6, 8.6], ['Feedback', '03-feedback', 1.2, 13.0], ['Page', '04-page', -1.5, 24.0], ['Final Draft', '05-final-draft', 1.4, 52.0]];
const TAG_2D = [['08-for', 3.7], ['09-humans', 5.85], ['10-who', 8.0], ['11-write', 10.15]].map(([g, X]) => [g, X, 47]);
const START_2D = [-0.6, 3.9];
// a stage or a tagline glyph is one group now, his drawing inside it as plain outlines
const groupsOf = (html, cls) => [...html.matchAll(new RegExp(`<g class="${cls}"([^>]*)>([\\s\\S]*?)</g>`, 'g'))].map((m) => ({
  name: attr(m[1], 'data-stage'), glyph: attr(m[1], 'data-glyph'), x: Number(attr(m[1], 'data-x')), y: Number(attr(m[1], 'data-y')), at: secs(m[1], '--at'),
  paths: [...m[2].matchAll(/<path d="([^"]*)"/g)].map((q) => q[1]) }));
const G2D = {
  // G1 (plan 2d): his five, named, at their turns, each wearing its own final drawing
  G1: (html) => {
    const s = groupsOf(html, 'stage');
    return s.length === 5 && s.every((g, i) => { const [name, glyph, X, Z] = TURNS_2D[i]; return g.name === name && g.glyph === glyph && near([g.x, g.y], proj(X, Z), 1) && g.paths.length >= 4; });
  },
  // G2 (plan 2d): one brass route leaves the tail, passes them in order, from 1.0 s to 4.9 s without a gap
  G2: (html) => {
    const lit = litOf(html), s = groupsOf(html, 'stage');
    if (lit.length < 150 || s.length !== 5) return false;
    const joined = lit.every((l, i) => i === 0 || near(l.pts[0], lit[i - 1].pts[lit[i - 1].pts.length - 1], 0.2));
    const times = lit.every((l, i) => i === 0 || (l.at > lit[i - 1].at && l.at - lit[i - 1].at < 0.16));
    const all = lit.flatMap((l) => l.pts);
    let from = 0;
    const passes = s.every((g) => { const k = all.findIndex((q, i) => i >= from && near(q, [g.x, g.y], 3)); if (k < 0) return false; from = k; return true; });
    return joined && times && passes && near(lit[0].pts[0], proj(...START_2D), 3) && Math.abs(lit[0].at - 1.0) < 0.02 && lit[lit.length - 1].at <= 4.9 && lit[lit.length - 1].at > 4.6;
  },
  // G3 (plan 2d): each lights as the route reaches it; nothing pops
  G3: (html) => {
    const s = groupsOf(html, 'stage'), lit = litOf(html);
    const atStage = (g) => { const hit = lit.find((l) => l.pts.some((q) => near(q, [g.x, g.y], 3))); return hit ? hit.at : NaN; };
    return s.length === 5 && s.every((g, i) => (i === 0 || g.at > s[i - 1].at) && Math.abs(g.at - atStage(g)) < 0.2) && Math.abs(s[4].at - 4.9) < 0.02 && !/class="pop"/.test(html);
  },
  // G6 (plan 2d): the mark lies on the sand with its tail on the route's start; the tagline stands right of Final Draft at about its depth
  G6: (html) => {
    const mark = oneOf(html, 'mark'), lit = litOf(html), s = groupsOf(html, 'stage'), tag = groupsOf(html, 'tag');
    if (mark.length < 200 || !lit.length || s.length !== 5 || tag.length !== 4) return false;
    const tail = lit[0].pts[0], last = s[4];
    return mark.some((q) => near(q, tail, 6)) && mark.every(([x, y]) => y > 300 && x < 683) && tag.every((g) => g.x > last.x + 12 && Math.abs(g.y - last.y) < 30);
  },
};
for (const [name, line, fn] of [['G1', 'his five path glyphs at their turns, each wearing its own final drawing (plan 2d)', G2D.G1], ['G2', 'one brass route leaves the tail and passes them in order, 1.0 to 4.9 s (plan 2d)', G2D.G2],
  ['G3', 'each stage lights as the route reaches it, and nothing pops (plan 2d)', G2D.G3], ['G4', 'everything stays inside the splash\'s box', G.G4], ['G5', 'no stage words; one name for a screen reader', G.G5],
  ['G6', 'the mark lies on the sand with its tail on the route\'s start; the tagline stands right of Final Draft (plan 2d)', G2D.G6]]) {
  const r = await attempt(() => fn(html));
  ok(`${name} ${line}`, r === true, r === true || r === false ? '' : String(r));
}

// ================= G7: THE DOORS =================
// the v5.1 page's own two door glyphs, written out here
const DOOR_GLYPHS = [
  ['M3 15.2 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0', 'M7.6 14.6 C9.6 8.6 11.4 8.6 12.4 13 C13.4 17.4 15.2 17.4 16.6 13 C17.8 9.2 19.6 7.8 21.6 7.4'],
  ['M2 14.6 C4 8.6 5.8 8.6 6.8 13 C7.3 15.2 7.9 16.4 8.8 16.9', 'M13.2 16.4 C14.2 15.2 14.8 13.2 15.4 11.4 C16.2 9.2 17.6 8.4 18.6 10.4 C19.6 12.4 20.8 12.6 22.2 9.6'],
];
const G7 = async (source) => {
  const front = doorsOf(await render(source, { mode: 'door', live: true }));
  // PARKED (Dec 6, Braid v4.1), verbatim: const inside = doorsOf(await render(source, { mode: 'door', live: true, authed: true, words: ['Write', 'Open'] }));
  // PARKED (Dec 9, Braid v5.1), verbatim: const inside = doorsOf(await render(source, { mode: 'door', live: true, authed: true, words: ['start writing', 'resume writing'] }));
  const inside = doorsOf(await render(source, { mode: 'door', live: true, authed: true }));
  const over = doorsOf(await render(source, { front: false }));
  const behind = doorsOf(await render(source, { mode: 'still' }));
  const splash = doorsOf(await render(source));
  // a door's reach: on the front door a real button that shows nothing of its own, in the splash an undrawn rect; no box either way
  const pressable = (d) => d.rects.length === 0 && attr(d.button, 'type') === 'button' && attr(d.button, 'class') === 'hit' && !/\sdisabled/.test(' ' + d.button);
  const drawn = (d) => d.button === '' && d.rects.length === 1 && /class="hit"/.test(' ' + d.rects[0]) && !/stroke=/.test(d.rects[0]);
  // PARKED (Dec 6, Braid v4.1: the words are "start writing" and "resume writing", and signed in the second door says the same), verbatim:
  //   return front.length === 2 && J(front.map((d) => [d.id, d.word, attr(d.button, 'aria-label')])) === J([['write', 'Write', 'Write'], ['signin', 'Sign in', 'Sign in']])
  //     && J(front[0].paths) === J(glyphPaths('Begin')) && J(front[1].paths) === J(glyphPaths('Here')) && front.every(pressable)
  //     && J(inside.map((d) => [d.id, d.word])) === J([['write', 'Write'], ['open', 'Open']])
  //     && over.length === 0 && behind.length === 0 && splash.length === 2 && splash.every(drawn);
  // PARKED (Dec 9, Braid v5.1: the page's own door glyphs, and the names in Title Case in a small box), verbatim:
  //   return front.length === 2 && J(front.map((d) => [d.id, d.word, attr(d.button, 'aria-label')])) === J([['write', 'start writing', 'start writing'], ['signin', 'resume writing', 'resume writing']])
  //     && J(front[0].paths) === J(glyphPaths('Begin')) && J(front[1].paths) === J(glyphPaths('Here')) && front.every(pressable)
  //     && J(inside.map((d) => [d.id, d.word])) === J([['write', 'start writing'], ['open', 'resume writing']])
  //     && over.length === 0 && behind.length === 0 && splash.length === 2 && splash.every(drawn);
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> return front.length === 2 && J(front.map((d) => [d.id, d.word, attr(d.button, 'aria-label')])) === J([['write', 'Start Writing', 'Start Writing'], ['signin', 'Resume Writing', 'Resume Writing']])
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> && J(inside.map((d) => [d.id, d.word])) === J([['write', 'Start Writing'], ['open', 'Resume Writing']])
  // PARKED (Dec 16, plan 2d on the door words: his two final door glyphs, named New and Continue), VISUAL-B's lines, verbatim:
  //> return front.length === 2 && J(front.map((d) => [d.id, d.word, attr(d.button, 'aria-label')])) === J([['write', 'new', 'New'], ['signin', 'continue', 'Continue']])
  //> && J(front.map((d) => d.paths)) === J(DOOR_GLYPHS) && front.every(pressable) && front.every((d) => d.tip)
  //> && J(inside.map((d) => [d.id, d.word])) === J([['write', 'new'], ['open', 'continue']])
  const his = (d, glyph) => d.paths.length === 4 && new RegExp(`data-glyph="${glyph}"`).test(d.reach);
  return front.length === 2 && J(front.map((d) => [d.id, d.word, attr(d.button, 'aria-label')])) === J([['write', 'new', 'New'], ['signin', 'continue', 'Continue']])
    && his(front[0], '06-start-writing') && his(front[1], '07-resume-writing') && front.every(pressable) && front.every((d) => d.tip)
    && J(inside.map((d) => [d.id, d.word])) === J([['write', 'new'], ['open', 'continue']])
    && over.length === 0 && behind.length === 0 && splash.length === 2 && splash.every(drawn);
};
/* PARKED (Dec 9, Braid v5.1: the doors are two glyphs side by side past the mark), verbatim:
// ================= G8: THE DOORS STAND WHERE THE v4.1 PAGE PUTS THEM (Nick's D2): stacked on the right, Begin's door on top and Here's below, left-aligned =================
// the page's own numbers, written out here: x 800, the rows 24 above and 24 below the mark's middle; the glyph 15 above its row, the word 40 right of the glyph and 7 below its row; the press area 48 tall (the page draws 44; two unpadded would
// leave a gap, and 48 keeps each door 24 px tall in a small window) and the page's width, 14 a letter and 64
const mdg = (1.6 * 545) / 1079;
const DYN = proj(0, START[1] + (39 / 545) * mdg - mdg / 2)[1];
const G8 = async (source) => {
  const doors = doorsOf(await render(source, { mode: 'door', live: true }));
  if (doors.length !== 2) return false;
  const rows = [-24, 24];
  return doors.every((d, i) => {
    const y = DYN + rows[i], w = d.word.length * 14 + 64;
    return near(d.glyphAt, [800, y - 15], 0.15) && near(d.textAt, [840, y + 7], 0.15) && near(d.box, [788, y - 24], 0.15) && Math.abs(d.box[2] - w) < 0.01 && d.box[3] === 48;
  }) && doors[0].box[1] + doors[0].box[3] <= doors[1].box[1] + 0.01;
};
{
  const r = await attempt(() => G8(braidSrc));
  ok('G8 the two doors stand stacked on the right where the v4.1 page puts them: left-aligned, Begin above Here, press areas that meet and never overlap', r === true, r === true || r === false ? '' : String(r));
}
{
  const r = await attempt(() => G7(braidSrc));
  ok('G7 two doors with no box and the registry\'s glyphs, "start writing" and "resume writing" (signed in too); none over a page or behind a panel; buttons only on the front door', r === true, r === true || r === false ? '' : String(r));
}
*/
// ================= G8: THE TWO GLYPHS STAND WHERE THE v5.1 PAGE PUTS THEM =================
// the page's numbers, written out here: past the mark, 40 right of its right edge (591.1) and 8% down it (750.9), 84 apart, drawn at 2.4. The press areas are not drawn: each is a square of 44 screen px or more
// (76 units at least), and the two meet at 70.4 right of the first glyph, between them. The box widths: the picture's own, a 1366 x 768 window's, a 390 phone's and a 320 phone's.
const DOOR_X = 631.1, DOOR_Y = 750.9, DOOR_STEP = 84;
const BOXES = [900, 628, 299, 245];
const G8 = async (source) => {
  for (const width of BOXES) {
    const doors = doorsOf(await render(source, { mode: 'door', live: true, width, height: width * 0.8 }));
    if (doors.length !== 2) return false;
    const [a, b] = doors;
    // PARKED (Dec 10, Nick: 22 px glyphs on a phone), verbatim:
    //   const stands = doors.every((d, i) => near(d.glyphAt, [DOOR_X + i * DOOR_STEP, DOOR_Y], 0.2));
    // the first where the page puts it, the second 84 on; on a 320 phone, where two 22 px glyphs would stand under 2 px apart, the second is 12.5 further right (5 px between them)
    // PARKED (Dec 16, plan 2d: his two door glyphs are each 20 wide, so two 22 px glyphs on a 320 phone would stand 0.9 px apart; the second goes 15.2 further right for its 5 px), verbatim:
    //   const right = width === 245 ? 12.5 : 0;
    const right = width === 245 ? 15.2 : 0;
    // and only the two phone widths grow their glyphs
    const stands = doors.every((d, i) => near(d.glyphAt, [DOOR_X + i * (DOOR_STEP + right), DOOR_Y], 0.2) && d.grown === width < 600);
    const square = doors.every((d) => d.box[2] === d.box[3] && d.box[2] >= 76 && d.box[2] * width / 900 >= 44 && Math.abs(d.box[1] + d.box[3] / 2 - (DOOR_Y + 30)) < 0.6);
    const meet = Math.abs(a.box[0] + a.box[2] - b.box[0]) < 0.11 && Math.abs(b.box[0] - (DOOR_X + 70.4)) < 0.2;
    const inside = doors.every((d) => d.box[0] >= 233 && d.box[0] + d.box[2] <= 1133 && d.box[1] >= 160 && d.box[1] + d.box[3] <= 880);
    if (!(stands && square && meet && inside)) return `at ${width}: ${J({ stands, square, meet, inside, boxes: doors.map((d) => d.box) })}`;
  }
  return true;
};
{
  const r = await attempt(() => G8(braidSrc));
  ok('G8 the two glyphs stand side by side past the mark where the page puts them; press areas of 44 px or more at every box size, meeting and never overlapping', r === true, r === true || r === false ? '' : String(r));
}
{
  const r = await attempt(() => G7(braidSrc));
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('G7 two door glyphs, the page\'s own, named Start Writing and Resume Writing (signed in too), each name in a box that is not read twice; none over a page or behind a panel; buttons only on the front door', r === true, r === true || r === false ? '' : String(r));
  // PARKED (Dec 16, plan 2d on the door words: his two final door glyphs, named New and Continue), VISUAL-B's line, verbatim:
  //> ok('G7 two door glyphs, the page\'s own, named New and Continue, "new" and "continue" in their boxes (signed in too), each name in a box that is not read twice; none over a page or behind a panel; buttons only on the front door', r === true, r === true || r === false ? '' : String(r));
  ok('G7 two door glyphs, his own two (plan 2d), named New and Continue, "new" and "continue" in their boxes (signed in too), each name in a box that is not read twice; none over a page or behind a panel; buttons only on the front door', r === true, r === true || r === false ? '' : String(r));
}

// ================= G9: THE TAGLINE IS FOUR GLYPHS =================
// the page's own data and numbers, written out here
const PAGE_WORDS = [
  [18, 'M2 9 C3 17.5 15 17.5 16 9 M9 4.6 L9 5.4'],
  [20, 'M3 6 C3 3.3 7 3.3 7 6 C7 8.7 3 8.7 3 6 M5 9.6 L5 20 M13 6 C13 3.3 17 3.3 17 6 C17 8.7 13 8.7 13 6 M15 9.6 L15 20 M5 13.6 C8 16.4 12 16.4 15 13.6'],
  [16, 'M4 8 C4 2.7 12 2.7 12 8 C12 13.3 4 13.3 4 8 M8 12.2 L8 16.8 M8 19.6 L8 20.2'],
  [23, 'M1 15 C4 7.5 6 7.5 7 13 C8 18.5 10 18.5 11.5 13 C13 7.5 15 7.5 16 13 C17 17.5 19.5 17.5 22 11'],
];
const pageTag = () => {
  const WF = 2.8, GAP = 5, KY = 2.6;
  const src = [];
  let pen = 0;
  for (const [w, d] of PAGE_WORDS) { for (const [a, b] of pairs(d)) src.push([a * WF + pen, 20 - (20 - b) * KY]); pen += w * WF + GAP * 3; }
  const wide = pen - GAP * 3, [fdx, fdy] = proj(0.9, 38), TX0 = fdx + 30, TBASE = fdy + 6, TSX = 0.6, TSY = 0.5, LEAN = -0.48, TAPER = 0.02;
  return src.map(([u, v]) => { const up = 20 - v, k = 1 - (TAPER * up) / 18; return [TX0 + (wide / 2) * TSX + (u - wide / 2) * TSX * k - up * TSY * LEAN, TBASE - up * TSY]; });
};
const G9 = (drawing) => {
  const got = oneOf(drawing, 'tag'), want = pageTag();
  return got.length === want.length && want.every((p, i) => near(p, got[i], 0.05));
};
/* PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim:
{
  const r = await attempt(() => G9(html));
  ok('G9 the tagline is the page\'s four brass glyphs (for, humans, who, write), where the page lays them', r === true, r === true || r === false ? '' : String(r));
}
*/
// G9 (plan 2d): his four tagline glyphs, in order, each where the camera lays it on the far sand
const G9_2D = (drawing) => {
  const tag = groupsOf(drawing, 'tag');
  return tag.length === 4 && tag.every((g, i) => { const [glyph, X, Z] = TAG_2D[i]; return g.glyph === glyph && near([g.x, g.y], proj(X, Z), 1) && g.paths.length >= 2; }) && !oneOf(drawing, 'tag').length;
};
{
  const r = await attempt(() => G9_2D(html));
  ok('G9 the tagline is his four brass glyphs (for, humans, who, write), where the camera lays them (plan 2d)', r === true, r === true || r === false ? '' : String(r));
}

// ================= G10: THE AFTERGLOW =================
const sheet = () => strip(read('styles/nomad-splash.css'));
const NIGHT_GLOW = { ag0: '#2A1630', ag1: '#3A1E3E', ag2: '#7A3A40', ag3: '#C46A3E', ag4: '#E8975A', ag3r: '#B0603A' };
const DAY_GLOW = { ag0: '#F3DCC8', ag1: '#EAD2D6', ag2: '#EBC2AE', ag3: '#F2B27E', ag4: '#F6C28E', ag3r: '#E9B58A' };
const G10 = (drawing, text) => {
  const stops = (c) => new RegExp(`class="${c}"`).test(drawing);
  const inks = (prefix, table) => Object.entries(table).every(([c, hex]) => new RegExp(`(?:^|\\n)\\s*${prefix}\\.wz-nomad-splash \\.${c}\\s*\\{[^}]*stop-color:\\s*${hex}`, 'i').test(text));
  const band = /<rect ([^>]*class="agline"[^>]*?)\/?>/.exec(drawing)?.[1] ?? '';
  return !/<ellipse/.test(drawing) && Object.keys(NIGHT_GLOW).every(stops) && /<mask /.test(drawing) && Number(attr(band, 'y')) === 298.8 && Number(attr(band, 'height')) === 2
    && inks('', NIGHT_GLOW) && inks(":root\\[data-nomad-room='light'\\] ", DAY_GLOW);
};
{
  const r = await attempt(() => G10(html, sheet()));
  ok('G10 the horizon wears the afterglow and its faint reflection (the round glow is gone), in the page\'s colours by night and by day', r === true, r === true || r === false ? '' : String(r));
}

// ================= G11: THE WORDS IN THE BOX CAN BE READ =================
// PARKED (Dec 9, the phone frames: a grown box centred under its glyph lay over the mark's pen tail), verbatim:
//     const good = doors.every((d, i) => d.font * width / 900 >= 11.9 && d.font >= 13 && Math.abs(d.textAt[0] - (DOOR_X + i * DOOR_STEP + 29)) < 0.2
//       && d.plate[0] >= 233 && d.plate[0] + d.plate[2] <= 1133 && d.plate[1] >= DOOR_Y + 42 && d.plate[1] + d.plate[3] <= 880
//       && d.textAt[1] > d.plate[1] && d.textAt[1] < d.plate[1] + d.plate[3]);
// PARKED (Dec 9, the rerun 48439705912: 591.1 is the pen tip high up, so this moved the box 14 px off its glyph in a 1366 window, where it had covered nothing: nomad-splash4-live H17 went red), verbatim:
//   const MARK_RIGHT = 591.1;   // the mark's right edge as it lies on the sand
//         && Math.abs(middle - Math.max(glyph + 29, MARK_RIGHT + 6 + d.plate[2] / 2)) < 0.2
//         && d.plate[0] >= MARK_RIGHT && d.plate[0] <= glyph && d.plate[0] + d.plate[2] <= 1133 && d.plate[1] >= DOOR_Y + 42 && d.plate[1] + d.plate[3] <= 880
// the mark's right edge at the height the boxes stand (798 units down and lower, measured off the mark as it lies)
const MARK_FOOT = 546;
const G11 = async (source) => {
  // read with the doors' own words, and with a long pair too: only a long word makes a box wide enough to be pushed off the mark, and the push still has to hold
  // PARKED (Dec 16, the doors say new and continue), the loop's first two lines, verbatim:
  //> for (const width of BOXES) {
  //>   const doors = doorsOf(await render(source, { mode: 'door', live: true, width, height: width * 0.8 }));
  for (const [width, words] of BOXES.flatMap((w) => [[w, WORDS], [w, ['Start Writing', 'Resume Writing']]])) {
    const doors = doorsOf(await render(source, { mode: 'door', live: true, width, height: width * 0.8, words }));
    if (doors.length !== 2) return false;
    // centred under its glyph, unless that would lay it over the mark: then it starts 6 past the mark, still under the glyph
    const good = doors.every((d, i) => {
      // PARKED Dec 16 (the doors' new words; read from the first run). Was, verbatim:
      //> const glyph = DOOR_X + i * DOOR_STEP, middle = d.plate[0] + d.plate[2] / 2;
      const glyph = d.glyphAt[0], middle = d.plate[0] + d.plate[2] / 2;
      return d.font * width / 900 >= 11.9 && d.font >= 13 && Math.abs(d.textAt[0] - middle) < 0.2
        && Math.abs(middle - Math.max(glyph + 29, MARK_FOOT + 6 + d.plate[2] / 2)) < 0.2
        // at the picture's own size and in a 1366 window the box keeps the page's own place, centred under its glyph
        && (width < 600 || Math.abs(middle - (glyph + 29)) < 0.2)
        // PARKED (Dec 16, the doors say new and continue: "new" makes a box narrower than its glyph, which centred under it starts inside the glyph's width). Was, verbatim:
        //> && d.plate[0] >= MARK_FOOT && d.plate[0] <= glyph && d.plate[0] + d.plate[2] <= 1133 && d.plate[1] >= DOOR_Y + 42 && d.plate[1] + d.plate[3] <= 880
        && d.plate[0] >= MARK_FOOT && (d.plate[0] <= glyph || Math.abs(middle - (glyph + 29)) < 0.2) && d.plate[0] + d.plate[2] <= 1133 && d.plate[1] >= DOOR_Y + 42 && d.plate[1] + d.plate[3] <= 880
        && d.textAt[1] > d.plate[1] && d.textAt[1] < d.plate[1] + d.plate[3];
    });
    // the picture's own size keeps the page's own box: 13 px words, 64 below the glyph's corner, 24 tall
    const own = width !== 900 || doors.every((d) => d.font === 13 && Math.abs(d.plate[1] - (DOOR_Y + 64)) < 0.2 && d.plate[3] === 24);
    if (!(good && own)) return `at ${width}: ${J(doors.map((d) => [d.font, d.plate, d.textAt]))}`;
  }
  return true;
};
{
  const r = await attempt(() => G11(braidSrc));
  ok('G11 the words under a glyph are never smaller than 12 px on the screen, and their box stays inside the picture and off the mark', r === true, r === true || r === false ? '' : String(r));
}

// ================= L: WHO DOWNLOADS IT =================
const mark = strip(read('components/SplashMark.tsx'));
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
const statics = walk(SRC).filter((f) => /(?:^|\n)\s*import\s+(?!type\b)[^;\n]*?['"](?:[^'"]*nomad\/SplashBraid|\.\/SplashBraid)['"]/.test(strip(fs.readFileSync(f, 'utf8')))).map((f) => path.relative(SRC, f));
ok('L1 only a gated device wearing Nomad fetches the drawing, and a failed fetch ends the floor',
  !!braidSrc && statics.length === 0 && /import\(\s*'\.\.\/nomad\/SplashBraid'\s*\)[\s\S]{0,160}\.catch\(\s*\(\)\s*=>\s*(?:\{\s*)?\w*\.?onFloorReached\(\)/.test(mark) && /if \(theme === 'nomad'\) return <NomadSplash /.test(mark), J(statics));
const splashHost = strip(read('components/Splash.tsx')), arrival = strip(read('components/Arrival.tsx'));
// SUCCESSOR (FIX, Dec 31; Fugue's front door hands over as Nomad's does, so both lines name it too; Nomad's stays behind its gate). The old lines, verbatim:
//> ok('L2 the front door\'s drawing and the hand-over are behind the gate and Nomad\'s theme, and a lost fetch gives back the plain front door',
//>   /const nomadFront = isNomad\(\) && theme === 'nomad';/.test(splashHost) && /const nomadFront = isNomad\(\) && theme === 'nomad' && !nomadLost;/.test(arrival)
//>     && /onFail=\{\(\) => setNomadLost\(true\)\}/.test(arrival));
ok('L2 the front door\'s drawing and the hand-over are behind the gate and Nomad\'s theme, and a lost fetch gives back the plain front door',
  /const nomadFront = \(isNomad\(\) && theme === 'nomad'\) \|\| theme === 'volant';/.test(splashHost) && /const nomadFront = \(\(isNomad\(\) && theme === 'nomad'\) \|\| theme === 'volant'\) && !nomadLost;/.test(arrival)
    && /onFail=\{\(\) => setNomadLost\(true\)\}/.test(arrival));

// W1 (Fable, Dec 5 4:05 pm: "keep each splash's door words in the one words table. Nick is weighing new door words; a change must be one line")
const wordRows = strip(read('store/lexicon/overrides/oneWords.ts')), canon = strip(read('store/lexicon/canonical/settings.ts'));
// PARKED (Dec 6, Braid v4.1: Nomad's doors read the two shared rows POLISH made, Start Writing and Resume Writing, and set them in lowercase themselves), verbatim:
//   const doorWords = (host, rows) => /words=\{\[t\('authDoorWrite'\), props\.authed \? t\('authDoorOpen'\) : t\('authSignIn'\)\]\}/.test(host)
//     && ['authDoorWrite', 'authDoorOpen', 'authSignIn'].every((k) => new RegExp(`^\\s*${k}: [^\\n]*,`, 'm').test(rows)) && /authDoorOpen: 'Open',/.test(canon);
//   ok('W1 the three door words are rows of the one words table, and the splash reads them: one line changes one', doorWords(mark, wordRows));
// PARKED (Dec 9, Braid v5.1: the words stand in the doors' boxes as the table writes them), verbatim:
//   const doorWords = (host, rows) => /words=\{\[t\('authDoorStart'\)\.toLowerCase\(\), t\('authDoorResume'\)\.toLowerCase\(\)\]\}/.test(host)
//     && ['authDoorStart', 'authDoorResume'].every((k) => new RegExp(`^\\s*${k}: '[^']+',`, 'm').test(rows));
//   ok('W1 the two door words are the shared rows of the one words table, and the splash reads them and sets them lowercase: one line changes one', doorWords(mark, wordRows));
// PARKED (Dec 16, 2:15 pm: Flux's two doors are its own words, so each shared row is one line with a cell for Arbor and one for Machina; Nomad reads the plain table under it). Was, verbatim:
//> const doorWords = (host, rows) => /words=\{\[t\('authDoorStart'\), t\('authDoorResume'\)\]\}/.test(host)
//>   && ['authDoorStart', 'authDoorResume'].every((k) => new RegExp(`^\\s*${k}: '[^']+',`, 'm').test(rows));
const doorWords = (host, rows) => /words=\{\[t\('authDoorStart'\), t\('authDoorResume'\)\]\}/.test(host)
  && ['authDoorStart', 'authDoorResume'].every((k) => new RegExp(`^\\s*${k}: \\{ a: '[^']+', m: '[^']+' \\},`, 'm').test(rows));
ok('W1 the two door words are the shared rows of the one words table, and the splash reads them as written: one line changes one', doorWords(mark, wordRows));

// ================= T: TIME =================
const still = await attempt(() => render(braidSrc, { reduced: true }));
const code = strip(braidSrc);
// PARKED (Dec 5, Braid v4: the run is 4.1 s), verbatim:
//   ok('T1 about 3.4 s then the app is told; reduced motion shows the finished frame and tells it at once',
//     /const FLOOR_MS = 3400;/.test(code) && /if \(reduced\) \{\s*onFloorReached\(\);\s*return undefined;\s*\}/.test(code) && /setTimeout\(onFloorReached, FLOOR_MS\)/.test(code)
// PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html: the run is 6.1 s), verbatim:
// ok('T1 4.1 s then the app is told; reduced motion shows the finished frame and tells it at once',
//   /const FLOOR_MS = 4100;/.test(code) && /if \(reduced\) \{\s*onFloorReached\(\);\s*return undefined;\s*\}/.test(code) && /setTimeout\(onFloorReached, FLOOR_MS\)/.test(code)
//     && typeof still === 'string' && /class="wz-nomad-splash still"/.test(still) && /class="wz-nomad-splash"/.test(String(html)));
ok('T1 6.1 s then the app is told; reduced motion shows the finished frame and tells it at once',
  /const FLOOR_MS = 6100;/.test(code) && /if \(reduced\) \{\s*onFloorReached\(\);\s*return undefined;\s*\}/.test(code) && /setTimeout\(onFloorReached, FLOOR_MS\)/.test(code)
    && typeof still === 'string' && /class="wz-nomad-splash still"/.test(still) && /class="wz-nomad-splash"/.test(String(html)));
ok('T2 no frame loop, and the one timer is cleared', !!code && !/setInterval|requestAnimationFrame/.test(code) && /clearTimeout/.test(code) && (code.match(/setTimeout/g) ?? []).length === 1);

// ================= C: COLOUR =================
const css = strip(read('styles/nomad-splash.css'));
const rules = (text) => [...text.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
const ORANGE = /#FF9800|rgba\(255,\s*152,\s*0/i;
const C1 = (sheet, drawing) => {
  const r = rules(sheet);
  const night = r.find((x) => x.sel === '.wz-nomad-splash')?.body ?? '';
  const day = r.find((x) => x.sel === ":root[data-nomad-room='light'] .wz-nomad-splash")?.body ?? '';
  const orange = [...sheet.matchAll(/#FF9800|rgba\(255,\s*152,\s*0/gi)].length;
  const press = (body) => body.replace(/--ns-press\s*:\s*#FF9800;?/i, '');
  // PARKED (Dec 5, Braid v4: new colours for the doors, and the tagline, the spark and a pressed door are brass too), verbatim:
  //   && ['--ns-channel', '--ns-glyph', '--ns-horizon', '--ns-mark'].every((v) => night.includes(v) && day.includes(v)) && !/#FF9800/i.test(night + day) && orange > 0
  //   && r.filter((x) => /#FF9800|rgba\(255,\s*152,\s*0/i.test(x.body)).every((x) => /\.lit\b|\.stage\b/.test(x.sel))
  //   && r.every((x) => x.sel.split(',').every((s) => /wz-nomad-splash|data-splash-theme='nomad'/.test(s)));
  // PARKED (Dec 9, Braid v5.1: the doors wear the mark's ink, the round glow is gone and the small box wears the ground), verbatim:
  //   && ['--ns-channel', '--ns-glyph', '--ns-horizon', '--ns-mark', '--ns-door', '--ns-door-hi', '--ns-press'].every((v) => night.includes(v) && day.includes(v)) && !ORANGE.test(press(night) + day) && orange > 0
  return !/#[0-9a-fA-F]{3,6}\b|rgba?\(| fill="(?!none|url|currentColor)| stroke="(?!none|url|currentColor)|stop-color="(?!var)/.test(drawing)
    && ['--ns-ground', '--ns-channel', '--ns-glyph', '--ns-mark', '--ns-door-hi', '--ns-press'].every((v) => night.includes(v) && day.includes(v)) && !ORANGE.test(press(night) + day) && orange > 0
    && r.filter((x) => ORANGE.test(press(x.body))).every((x) => x.sel.split(',').every((s) => /\.lit\b|\.stage\b|\.tag\b|\.spark\b|:active\b/.test(s)))
    // SUCCESSOR (Fable's patch 2 scopes its sign-in rules with :is(a, b): a list is split only on the commas outside brackets).
    //> && r.every((x) => x.sel.split(',').every((s) => /wz-nomad-splash|data-splash-theme='nomad'|\[data-nomad\]\[data-theme='nomad'\]|\[data-nomad-room='light'\] \.nomad-front/.test(s) || /^\s*\.nomad-front/.test(s)));
    && r.every((x) => x.sel.split(/,(?![^()]*\))/).every((s) => /wz-nomad-splash|data-splash-theme='nomad'|\[data-nomad\]\[data-theme='nomad'\]|\[data-nomad-room='light'\] \.nomad-front/.test(s) || /^\s*\.nomad-front/.test(s)));
};
ok('C1 no colour in the drawing; night and day from the stylesheet; orange only on the route, a lit stage, the tagline, the spark and a pressed door',
  typeof html === 'string' && html.startsWith('<svg') && C1(css, html) && /import\s+'\.\.\/styles\/nomad-splash\.css'/.test(braidSrc));

// ================= MUT =================
const muts = [
  // PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim: ['G1', async () => !G.G1(await render(braidSrc.replace('const HZ = 300', 'const HZ = 340')))],
  ['G1', async () => !G2D.G1(await render(braidSrc.replace('const HZ = 300', 'const HZ = 340')))],
  // PARKED (Dec 5, Braid v4), verbatim: ['G2', async () => !G.G2(await render(braidSrc.replace('const T0 = 0.55', 'const T0 = 0.9')))],
  // PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim: ['G2', async () => !G.G2(await render(braidSrc.replace('const T0 = 0.95', 'const T0 = 1.3')))],
  ['G2', async () => !G2D.G2(await render(braidSrc.replace('const T0 = 1.0;', 'const T0 = 1.3;')))],
  ['G4', async () => !G.G4(await render(braidSrc.replace('const CROP_W = ', 'const CROP_W = 0.4 * ')))],
  // PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim: ['G6', async () => !G.G6(await render(braidSrc.replace('const TIP: Pt = [1061, 39]', 'const TIP: Pt = [300, 300]')))],
  ['G6', async () => !G2D.G6(await render(braidSrc.replace('const TIP: Pt = [1061, 39]', 'const TIP: Pt = [300, 300]')))],
  // PARKED (Dec 9, Braid v5.1: the doors' glyphs are the page's own), verbatim: ['G7', async () => !(await G7(braidSrc.replace("'Begin'", "'Here'")))],
  // PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim: ['G7', async () => !(await G7(braidSrc.replace('M3 15.2 a1.5', 'M3 15.4 a1.5')))],
  ['G7', async () => !(await G7(braidSrc.replace("start: '06-start-writing'", "start: '11-write'")))],
  // PARKED (Dec 16, plan 2d: Nick's yes in NOMAD's window; the picture is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html), verbatim: ['G9', async () => !G9(await render(braidSrc.replace('const WF = 2.8', 'const WF = 1.3')))],
  ['G9', async () => !G9_2D(await render(braidSrc.replace("['08-for', '09-humans',", "['09-humans', '08-for',")))],
  ['G10', async () => !G10(html, sheet().replace('#E8975A', '#E8975B'))],
  ['G11', async () => (await G11(braidSrc.replace('const TIP_PX = 12', 'const TIP_PX = 6'))) !== true],
  ['G11', async () => (await G11(braidSrc.replace('MARK_FOOT + 6 + plate.width / 2', '0'))) !== true],
  ['G11', async () => (await G11(braidSrc.replace('const MARK_FOOT = 546', 'const MARK_FOOT = 591.1'))) !== true],
  ['C1', async () => !C1(`${css}\n.wz-nomad-splash .ch{ stroke:#FF9800; }`, html)],
  // PARKED (Dec 6, Braid v4.1), verbatim: ['W1', async () => !doorWords(mark.replace("t('authDoorOpen')", "'Open'"), wordRows)],
  // PARKED (Dec 9, Braid v5.1: nothing is lowercased any more), verbatim: ['W1', async () => !doorWords(mark.replace("t('authDoorStart').toLowerCase()", "t('authDoorStart')"), wordRows)],
  ['W1', async () => !doorWords(mark.replace("t('authDoorStart'), t('authDoorResume')", "'Start Writing', t('authDoorResume')"), wordRows)],
  // PARKED (Dec 9, Braid v5.1), verbatim: ['G8', async () => !(await G8(braidSrc.replace(', 800, -24,', ', 770, -24,')))],
  ['G8', async () => (await G8(braidSrc.replace('const PRESS_PX = 44', 'const PRESS_PX = 24'))) !== true],
];
const dead = [];
for (const [name, m] of muts) { const r = await attempt(m); if (r !== true || !braidSrc || !css) dead.push(name); }
ok('MUT mutants each turn their own line red', dead.length === 0, J(dead));

const failed = results.filter((r) => !r.pass).length;
console.log(failed === 0 ? `NOMAD-S5B VERIFY: PASS (${results.length} checks)` : `NOMAD-S5B VERIFY: FAIL (${failed} of ${results.length})`);
process.exit(failed === 0 ? 0 : 1);
