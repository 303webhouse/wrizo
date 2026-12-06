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
//   G7  two doors with no box and the registry's glyphs, "start writing" and "resume writing" (signed in too); none over a page or behind a panel
//   G8  the two doors stand stacked on the right where the v4.1 page puts them (Nick's D2, Dec 6)
//   T1  4.1 s, then the app is told; reduced motion shows the finished frame and tells it at once
//   T2  no frame loop: nothing repeats, and the one timer is cleared
//   C1  no colour in the drawing; night and day from the stylesheet; orange only on the route, a lit stage, the tagline, the spark and a pressed door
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
const BASE = { reduced: false, width: 900, height: 720, onFloorReached: () => {}, mode: 'splash', front: true, authed: false, words: ['start writing', 'resume writing'] };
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
const viewBox = (html) => (/viewBox="([^"]*)"/.exec(html)?.[1] ?? '').split(/\s+/).map(Number);
const near = (a, b, d = 2.5) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= d;

const G = {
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
  G4: (html) => {
    const [x0, y0, w, h] = viewBox(html), all = [...litOf(html).flatMap((l) => l.pts), ...dryOf(html).flat(), ...oneOf(html, 'mark'), ...oneOf(html, 'tag')], s = stagesOf(html);
    return w > 0 && all.length > 600 && all.every(([x, y]) => x >= x0 && x <= x0 + w && y >= y0 && y <= y0 + h)
      && s.every((g) => g.x - 12 * g.s >= x0 && g.x + 12 * g.s <= x0 + w && g.y - 12 * g.s >= y0 && g.y + 12 * g.s <= y0 + h) && Math.abs(w / h - 1.25) < 0.02;
  },
  // PARKED (Dec 5, Braid v4: the doors are words, and Ideas is no stage), verbatim:
  //   G5: (html) => !/<text[\s>]/.test(html) && /^<svg [^>]*role="img"[^>]*aria-label="Wrizo: from Ideas to Final Draft"|^<svg [^>]*aria-label="Wrizo: from Ideas to Final Draft"[^>]*role="img"/.test(html),
  G5: (html) => (html.match(/<text[\s>]/g) ?? []).length === doorsOf(html).length && !/<text[^>]*>[^<]*(Text|Feedback|Page|Final)/.test(html)
    && /^<svg [^>]*role="img"[^>]*aria-label="Wrizo: for humans who write"|^<svg [^>]*aria-label="Wrizo: for humans who write"[^>]*role="img"/.test(html),
  G6: (html) => {
    const mark = oneOf(html, 'mark'), tag = oneOf(html, 'tag'), lit = litOf(html), s = stagesOf(html);
    if (mark.length < 200 || tag.length < 60 || !lit.length || s.length !== 4) return false;
    const tail = lit[0].pts[0], last = s[3];
    return mark.some((p) => near(p, tail, 6)) && mark.every(([x, y]) => y > 300 && x < 683)
      && tag.every(([x, y]) => x > last.x + 12 && Math.abs(y - last.y) < 30);
  },
};
const html = await attempt(() => render(braidSrc));
for (const [name, line] of [['G1', 'the four stages where the camera puts them, with the registry\'s glyphs'], ['G2', 'one brass route leaves the tail and passes them in order, 0.95 to 2.95 s'],
  ['G3', 'each stage lights as the route reaches it, and the last pops'], ['G4', 'everything stays inside the splash\'s box'], ['G5', 'no stage words; one name for a screen reader'],
  ['G6', 'the mark lies on the sand with its tail on the route\'s start; the tagline stands right of Final draft']]) {
  const r = await attempt(() => G[name](html));
  ok(`${name} ${line}`, r === true, r === true || r === false ? '' : String(r));
}

// ================= G7: THE DOORS =================
const G7 = async (source) => {
  const front = doorsOf(await render(source, { mode: 'door', live: true }));
  // PARKED (Dec 6, Braid v4.1), verbatim: const inside = doorsOf(await render(source, { mode: 'door', live: true, authed: true, words: ['Write', 'Open'] }));
  const inside = doorsOf(await render(source, { mode: 'door', live: true, authed: true, words: ['start writing', 'resume writing'] }));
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
  return front.length === 2 && J(front.map((d) => [d.id, d.word, attr(d.button, 'aria-label')])) === J([['write', 'start writing', 'start writing'], ['signin', 'resume writing', 'resume writing']])
    && J(front[0].paths) === J(glyphPaths('Begin')) && J(front[1].paths) === J(glyphPaths('Here')) && front.every(pressable)
    && J(inside.map((d) => [d.id, d.word])) === J([['write', 'start writing'], ['open', 'resume writing']])
    && over.length === 0 && behind.length === 0 && splash.length === 2 && splash.every(drawn);
};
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

// ================= L: WHO DOWNLOADS IT =================
const mark = strip(read('components/SplashMark.tsx'));
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
const statics = walk(SRC).filter((f) => /(?:^|\n)\s*import\s+(?!type\b)[^;\n]*?['"](?:[^'"]*nomad\/SplashBraid|\.\/SplashBraid)['"]/.test(strip(fs.readFileSync(f, 'utf8')))).map((f) => path.relative(SRC, f));
ok('L1 only a gated device wearing Nomad fetches the drawing, and a failed fetch ends the floor',
  !!braidSrc && statics.length === 0 && /import\(\s*'\.\.\/nomad\/SplashBraid'\s*\)[\s\S]{0,160}\.catch\(\s*\(\)\s*=>\s*(?:\{\s*)?\w*\.?onFloorReached\(\)/.test(mark) && /if \(theme === 'nomad'\) return <NomadSplash /.test(mark), J(statics));
const splashHost = strip(read('components/Splash.tsx')), arrival = strip(read('components/Arrival.tsx'));
ok('L2 the front door\'s drawing and the hand-over are behind the gate and Nomad\'s theme, and a lost fetch gives back the plain front door',
  /const nomadFront = isNomad\(\) && theme === 'nomad';/.test(splashHost) && /const nomadFront = isNomad\(\) && theme === 'nomad' && !nomadLost;/.test(arrival)
    && /onFail=\{\(\) => setNomadLost\(true\)\}/.test(arrival));

// W1 (Fable, Dec 5 4:05 pm: "keep each splash's door words in the one words table. Nick is weighing new door words; a change must be one line")
const wordRows = strip(read('store/lexicon/overrides/oneWords.ts')), canon = strip(read('store/lexicon/canonical/settings.ts'));
// PARKED (Dec 6, Braid v4.1: Nomad's doors read the two shared rows POLISH made, Start Writing and Resume Writing, and set them in lowercase themselves), verbatim:
//   const doorWords = (host, rows) => /words=\{\[t\('authDoorWrite'\), props\.authed \? t\('authDoorOpen'\) : t\('authSignIn'\)\]\}/.test(host)
//     && ['authDoorWrite', 'authDoorOpen', 'authSignIn'].every((k) => new RegExp(`^\\s*${k}: [^\\n]*,`, 'm').test(rows)) && /authDoorOpen: 'Open',/.test(canon);
//   ok('W1 the three door words are rows of the one words table, and the splash reads them: one line changes one', doorWords(mark, wordRows));
const doorWords = (host, rows) => /words=\{\[t\('authDoorStart'\)\.toLowerCase\(\), t\('authDoorResume'\)\.toLowerCase\(\)\]\}/.test(host)
  && ['authDoorStart', 'authDoorResume'].every((k) => new RegExp(`^\\s*${k}: '[^']+',`, 'm').test(rows));
ok('W1 the two door words are the shared rows of the one words table, and the splash reads them and sets them lowercase: one line changes one', doorWords(mark, wordRows));

// ================= T: TIME =================
const still = await attempt(() => render(braidSrc, { reduced: true }));
const code = strip(braidSrc);
// PARKED (Dec 5, Braid v4: the run is 4.1 s), verbatim:
//   ok('T1 about 3.4 s then the app is told; reduced motion shows the finished frame and tells it at once',
//     /const FLOOR_MS = 3400;/.test(code) && /if \(reduced\) \{\s*onFloorReached\(\);\s*return undefined;\s*\}/.test(code) && /setTimeout\(onFloorReached, FLOOR_MS\)/.test(code)
ok('T1 4.1 s then the app is told; reduced motion shows the finished frame and tells it at once',
  /const FLOOR_MS = 4100;/.test(code) && /if \(reduced\) \{\s*onFloorReached\(\);\s*return undefined;\s*\}/.test(code) && /setTimeout\(onFloorReached, FLOOR_MS\)/.test(code)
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
  return !/#[0-9a-fA-F]{3,6}\b|rgba?\(| fill="(?!none|url|currentColor)| stroke="(?!none|url|currentColor)|stop-color="(?!var)/.test(drawing)
    && ['--ns-channel', '--ns-glyph', '--ns-horizon', '--ns-mark', '--ns-door', '--ns-door-hi', '--ns-press'].every((v) => night.includes(v) && day.includes(v)) && !ORANGE.test(press(night) + day) && orange > 0
    && r.filter((x) => ORANGE.test(press(x.body))).every((x) => x.sel.split(',').every((s) => /\.lit\b|\.stage\b|\.tag\b|\.spark\b|:active\b/.test(s)))
    && r.every((x) => x.sel.split(',').every((s) => /wz-nomad-splash|data-splash-theme='nomad'|\[data-nomad\]\[data-theme='nomad'\]|\[data-nomad-room='light'\] \.nomad-front/.test(s) || /^\s*\.nomad-front/.test(s)));
};
ok('C1 no colour in the drawing; night and day from the stylesheet; orange only on the route, a lit stage, the tagline, the spark and a pressed door',
  typeof html === 'string' && html.startsWith('<svg') && C1(css, html) && /import\s+'\.\.\/styles\/nomad-splash\.css'/.test(braidSrc));

// ================= MUT =================
const muts = [
  ['G1', async () => !G.G1(await render(braidSrc.replace('const HZ = 300', 'const HZ = 340')))],
  // PARKED (Dec 5, Braid v4), verbatim: ['G2', async () => !G.G2(await render(braidSrc.replace('const T0 = 0.55', 'const T0 = 0.9')))],
  ['G2', async () => !G.G2(await render(braidSrc.replace('const T0 = 0.95', 'const T0 = 1.3')))],
  ['G4', async () => !G.G4(await render(braidSrc.replace('const CROP_W = ', 'const CROP_W = 0.4 * ')))],
  ['G6', async () => !G.G6(await render(braidSrc.replace('const TIP: Pt = [1061, 39]', 'const TIP: Pt = [300, 300]')))],
  ['G7', async () => !(await G7(braidSrc.replace("'Begin'", "'Here'")))],
  ['C1', async () => !C1(`${css}\n.wz-nomad-splash .ch{ stroke:#FF9800; }`, html)],
  // PARKED (Dec 6, Braid v4.1), verbatim: ['W1', async () => !doorWords(mark.replace("t('authDoorOpen')", "'Open'"), wordRows)],
  ['W1', async () => !doorWords(mark.replace("t('authDoorStart').toLowerCase()", "t('authDoorStart')"), wordRows)],
  ['G8', async () => !(await G8(braidSrc.replace(', 800, -24,', ', 770, -24,')))],
];
const dead = [];
for (const [name, m] of muts) { const r = await attempt(m); if (r !== true || !braidSrc || !css) dead.push(name); }
ok('MUT mutants each turn their own line red', dead.length === 0, J(dead));

const failed = results.filter((r) => !r.pass).length;
console.log(failed === 0 ? `NOMAD-S5B VERIFY: PASS (${results.length} checks)` : `NOMAD-S5B VERIFY: FAIL (${failed} of ${results.length})`);
process.exit(failed === 0 ? 0 : 1);
