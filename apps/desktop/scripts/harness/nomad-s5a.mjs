// nomad-s5a.mjs - BROWSERLESS checks for NOMAD S5, part 1: Nomad's tile in the chooser and the theme list, in its own look (Fable's brief S5; "go" Dec 4 11:41 am). No drawing exists for it, so the tile is the
// lane's proposal: the splash's braid of dry channels at rest, one brass route through the five stage glyphs of the registry (nomad/glyphs.ts), on Nomad's own ground by day and by night.
// No browser, no box turn on a hosted runner. The half on the screen is nomad-s5a-live.mjs.
//   T1  the five stage glyphs of the registry, path for path, each smaller and higher than the one before, under the horizon
//   T2  one brass route joins them end to end, changing sides at each stage, among dry channels
//   T3  the drawing stays inside its box
//   T4  the drawing carries no colour of its own and is hidden from screen readers
//   (T1 to T5 read the OLD tile, which stands behind ?land=0; T8 the new land's)
//   T5  the narrow card's own drawing: the same five in one row, left to right, joined by one route (at the tall drawing's size they were specks there)
//   T6  the narrow pop-out shows the row and hides the tall one; everywhere else the reverse
//   L1  only a device that shows the tile fetches the drawing, and a fetch that fails breaks nothing
//   C1  the tile's ground, word and glyphs are Nomad's own, night and day, and the word reads
//   C2  orange is the route's alone
//   C3  every rule of the tile's stylesheet is Nomad's: no other tile can change
//   R1  the tile in the theme list wears the room Nomad would wear
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/nomad-s5a.mjs  ->  "NOMAD-S5A VERIFY: PASS (n checks)" or "NOMAD-S5A VERIFY: FAIL (x of n)".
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

// ================= T: THE DRAWING, rendered from the real source =================
const plateSrc = read('nomad/Plate.tsx');
const glyphSrc = read('nomad/glyphs.ts');
// the old tile stands behind ?land=0, the new land's on every other address (nomad/newLand.ts): each is drawn as it is asked for
async function render(source, land = '0') {
  const out = await build({ stdin: { contents: source, loader: 'tsx', resolveDir: path.join(SRC, 'nomad'), sourcefile: 'Plate.tsx' }, bundle: true, write: false, format: 'cjs', platform: 'node', banner: { js: `var location = { search: '?land=${land}' };` }, jsx: 'automatic',
    external: ['react', 'react-dom', 'react/jsx-runtime'], loader: { '.css': 'empty' }, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', out.outputFiles[0].text)(require, mod, mod.exports);
  const { createElement } = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(createElement(mod.exports.NomadBraid));
}
async function registry() {
  const { code } = await transform(glyphSrc, { loader: 'ts', format: 'esm' });
  return (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))).GLYPHS;
}
const STAGES = ['Ideas', 'Text', 'Feedback', 'Page', 'Final draft'];
const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? '';
const stagesOf = (html) => [...html.matchAll(/<g ([^>]*data-stage="[^"]*"[^>]*)>([\s\S]*?)<\/g>/g)].map((m) => ({
  name: attr(' ' + m[1], 'data-stage'), x: Number(attr(' ' + m[1], 'data-x')), y: Number(attr(' ' + m[1], 'data-y')), size: Number(attr(' ' + m[1], 'data-size')),
  paths: [...m[2].matchAll(/<path d="([^"]*)"/g)].map((p) => p[1]),
}));
const strands = (html, cls) => [...html.matchAll(new RegExp(`<path class="${cls}" d="([^"]*)"`, 'g'))].map((m) => (m[1].match(/-?\d+(\.\d+)?/g) ?? []).map(Number))
  .map((n) => Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]));
// the drawing is two svgs: the tall one (first) and the narrow card's row
const svgs = (html) => html.match(/<svg [\s\S]*?<\/svg>/g) ?? [];
const tall = (html) => svgs(html)[0] ?? '';
const row = (html) => svgs(html)[1] ?? '';
const horizonOf = (html) => Number(/<path class="hz" d="M[\d.]+ ([\d.]+)/.exec(html)?.[1]);
const near = (a, b) => Math.abs(a[0] - b[0]) < 0.6 && Math.abs(a[1] - b[1]) < 0.6;

const LINES = {
  T1: (drawn, reg) => {
    const html = tall(drawn), s = stagesOf(html), hz = horizonOf(html);
    return J(s.map((g) => g.name)) === J(STAGES) && s.every((g) => J(g.paths) === J(reg.find((r) => r.name === g.name)?.paths))
      && s.every((g, i) => i === 0 || (g.size < s[i - 1].size && g.y < s[i - 1].y)) && s[4].y - s[4].size / 2 >= hz;
  },
  T2: (drawn) => {
    const html = tall(drawn), s = stagesOf(html), go = strands(html, 'go'), dry = strands(html, 'ch');
    if (s.length !== 5 || go.length !== 4 || dry.length < 8) return false;
    const joined = go.every((p, i) => near(p[0], [s[i].x, s[i].y]) && near(p[p.length - 1], [s[i + 1].x, s[i + 1].y]));
    // which side of the straight line between its two stages a leg bows to
    const side = go.map((p) => { const [a, b] = [p[0], p[p.length - 1]], mid = p.slice(1, -1); return Math.sign(mid.reduce((t, c) => t + (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), 0)); });
    return joined && side.every((v, i) => v !== 0 && (i === 0 || v !== side[i - 1]));
  },
  T3: (drawn) => {
    const html = tall(drawn), all = [...strands(html, 'go'), ...strands(html, 'ch')].flat(), s = stagesOf(html);
    return /viewBox="0 0 120 56"/.test(html) && all.length > 0 && all.every(([x, y]) => x >= 0 && x <= 120 && y >= 0 && y <= 56)
      && s.length === 5 && s.every((g) => g.x - g.size / 2 >= 0 && g.x + g.size / 2 <= 120 && g.y - g.size / 2 >= 0 && g.y + g.size / 2 <= 56);
  },
  T5: (drawn, reg) => {
    const html = row(drawn), s = stagesOf(html), go = strands(html, 'go'), all = [...go, ...strands(html, 'ch')].flat();
    return /class="wz-nomad-braid wz-nomad-braid-row"/.test(html) && /viewBox="0 0 160 24"/.test(html) && J(s.map((g) => g.name)) === J(STAGES)
      && s.every((g) => J(g.paths) === J(reg.find((r) => r.name === g.name)?.paths))
      && s.every((g, i) => (i === 0 || (g.size < s[i - 1].size && g.x > s[i - 1].x)) && g.size >= 14 && g.x - g.size / 2 >= 0 && g.x + g.size / 2 <= 160 && g.y - g.size / 2 >= 0 && g.y + g.size / 2 <= 24)
      && go.length === 4 && go.every((p, i) => near(p[0], [s[i].x, s[i].y]) && near(p[p.length - 1], [s[i + 1].x, s[i + 1].y]))
      && all.every(([x, y]) => x >= 0 && x <= 160 && y >= 0 && y <= 24);
  },
  T4: (html) => svgs(html).length > 0 && svgs(html).every((one) => /^<svg [^>]*class="wz-nomad-braid( wz-nomad-braid-row)?"/.test(one) && /^<svg [^>]*aria-hidden="true"/.test(one)) && !/#[0-9a-fA-F]{3,6}\b|rgb\(|rgba\(| fill="(?!none)| stroke="(?!none)/.test(html),
};
const html = await attempt(() => render(plateSrc));
// T8: the tile of the land as it is drawn now (Fable, Dec 25, 9:37 am): one picture for every size of card, a few flat shapes and six stars, all inside its box; no path, no glyph; no color of its own, hidden from screen readers
const now8 = await attempt(() => render(plateSrc, '1'));
const T8 = (h) => { if (typeof h !== 'string') return false; const one = h.match(/<svg /g) || [], nums = [...h.matchAll(/ d="([^"]+)"/g)].flatMap((m) => (m[1].match(/-?\d+(\.\d+)?/g) || []).map(Number)); return one.length === 1 && /^<svg [^>]*class="wz-nomad-plate"/.test(h) && /^<svg [^>]*aria-hidden="true"/.test(h) && (h.match(/<circle /g) || []).length === 6 && (h.match(/<path /g) || []).length === 4 && nums.length > 20 && nums.every((n) => n >= 0 && n <= 120) && !/data-stage|class="(go|ch|gl|seat)"/.test(h) && !/#[0-9a-fA-F]{3,6}\b(?![^"]*\))|rgb\(|rgba\(/.test(h.replace(/url\(#[^)]*\)/g, '')); };
ok('T8 the new tile is the land in a few flat shapes and six stars, inside its box, with no path and no glyph, no color of its own', T8(now8), typeof now8 === 'string' ? now8.slice(0, 400) : String(now8));
ok('MUT-T8 the old path drawn on the new land turns T8 red', !T8(html), '');
const reg = await attempt(registry);
for (const [name, line] of [['T1', 'the five stage glyphs of the registry, receding, under the horizon'], ['T2', 'one route joins them, changing sides, among dry channels'],
  ['T3', 'the drawing stays inside its box'], ['T4', 'no colour of its own, hidden from screen readers'], ['T5', 'the narrow card has its own row of the five, joined by one route']]) {
  const r = await attempt(() => LINES[name](html, reg));
  ok(`${name} ${line}`, r === true, r === true || r === false ? '' : String(r));
}

// ================= L: WHO FETCHES IT =================
const picker = strip(read('components/ThemePicker.tsx'));
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
const statics = walk(SRC).filter((f) => /(?:^|\n)\s*import\s+(?!type\b)[^;\n]*?['"](?:[^'"]*nomad\/Plate|\.\/Plate)['"]/.test(strip(fs.readFileSync(f, 'utf8')))).map((f) => path.relative(SRC, f));
ok('L1 only where the tile shows is the drawing fetched; a failed fetch breaks nothing',
  !!plateSrc && statics.length === 0 && /import\(\s*'\.\.\/nomad\/Plate'\s*\)[\s\S]{0,200}\.catch\(/.test(picker) && !/function braid\(/.test(picker), J(statics));

// ================= C: ITS COLOURS =================
const css = strip(read('styles/nomad-tile.css'));
const v1 = strip(read('styles/nomad-v1.css'));
const rules = (text) => [...text.replace(/@(container|media)[^{]*\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
const varIn = (body, name) => new RegExp(`${name}\\s*:\\s*([^;}]+)`).exec(body)?.[1].trim().toUpperCase() ?? '';
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const C = {
  C1: (text) => {
    const r = rules(text);
    const night = r.find((x) => x.sel === '.wz-theme-card.wz-theme-card-nomad')?.body ?? '';
    const day = r.find((x) => x.sel === ".wz-theme-card.wz-theme-card-nomad[data-tone='light']")?.body ?? '';
    const room = (sel) => rules(v1).find((x) => x.sel.endsWith(sel) && /--nomad-ground/.test(x.body))?.body ?? '';
    const rooms = [[night, room("[data-theme='nomad']")], [day, room("[data-nomad-room='light']")]];
    return rooms.every(([tile, own]) => !!tile && !!own && varIn(tile, '--nt-ground') === varIn(own, '--nomad-ground') && varIn(tile, '--nt-ink') === varIn(own, '--nomad-ink')
      && varIn(tile, '--nt-glyph') === varIn(own, '--nomad-muted') && contrast(varIn(tile, '--nt-ink'), varIn(tile, '--nt-ground')) >= 7);
  },
  C2: (text) => { const r = rules(text).filter((x) => /#FF9800/i.test(x.body)); return r.length === 1 && /\.go\b/.test(r[0].sel); },
  C3: (text) => { const r = rules(text); return r.length > 6 && r.every((x) => x.sel.split(',').every((s) => /\.wz-theme-card-nomad|\.wz-nomad-/.test(s))); },
};
ok('C1 the ground, the word and the glyphs are Nomad\'s own, night and day, and the word reads', C.C1(css) && /import\s+'\.\.\/styles\/nomad-tile\.css'/.test(plateSrc));
ok('C2 orange is the route\'s alone', C.C2(css));
ok('C3 every rule of the tile\'s stylesheet is Nomad\'s', C.C3(css));
const narrowCss = /@container wz-theme-pop \(max-width:250px\)\s*\{([\s\S]*?\})\s*\}/.exec(css)?.[1] ?? '';
const hides = (text, sel) => rules(text).some((x) => x.sel.endsWith(sel) && /display\s*:\s*none/.test(x.body));
ok('T6 the narrow pop-out shows the row and hides the tall drawing; elsewhere the reverse',
  hides(css.split('@container')[0], '.wz-nomad-braid-row') && hides(narrowCss, '.wz-nomad-braid:not(.wz-nomad-braid-row)')
    && rules(narrowCss).some((x) => x.sel.endsWith('.wz-nomad-braid-row') && /display\s*:\s*block/.test(x.body)));

// ================= R: THE ROOM IN THE THEME LIST =================
const roomSrc = read('nomad/room.ts');
const R1 = async (source) => {
  const { code } = await transform(source.replace(/^import .*$/gm, ''), { loader: 'ts', format: 'esm' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
  return J([m.tileTone('light', 'dark', 1380), m.tileTone('dark', null, 720), m.tileTone(null, 'light', 1380), m.tileTone(null, 'dark', 720), m.tileTone(null, null, 720), m.tileTone(null, null, 1380)])
    === J(['light', 'dark', 'light', 'dark', 'light', 'dark']);
};
const r1 = await attempt(() => R1(roomSrc));
ok('R1 the tile in the theme list wears the room Nomad would wear',
  r1 === true && /nomadTileTone\(\s*current === 'nomad'/.test(picker) && /wz-theme-card-nomad" data-tone=\{tones\.nomad\}/.test(picker) && /attributeFilter:[^\]]*'data-nomad-room'/.test(picker), r1 === true || r1 === false ? '' : String(r1));

// ================= MUT =================
const muts = [
  ['T1', async () => !LINES.T1(await render(plateSrc.replace("name: 'Page'", "name: 'Text'")), reg)],
  ['T2', async () => !LINES.T2(await render(plateSrc.replaceAll('className="go"', 'className="ch"')))],
  ['C2', async () => !C.C2(css.replace(/--nt-channel\s*:\s*[^;]+;/, '--nt-channel:#FF9800;'))],
  ['C3', async () => !C.C3(`${css}\n.wz-theme-plate{ opacity:.5; }`)],
];
const dead = [];
for (const [name, m] of muts) { const r = await attempt(m); if (r !== true || !plateSrc || !css) dead.push(name); }
ok('MUT mutants each turn their own line red', dead.length === 0, J(dead));

const failed = results.filter((r) => !r.pass).length;
console.log(failed === 0 ? `NOMAD-S5A VERIFY: PASS (${results.length} checks)` : `NOMAD-S5A VERIFY: FAIL (${failed} of ${results.length})`);
process.exit(failed === 0 ? 0 : 1);
