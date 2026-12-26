// nomad-s5c.mjs - BROWSERLESS checks for NOMAD S5, part 3: the Board as board v2 (Fable's ruling, nomad-progress.md; glyphs/nomad-board-v2.html is the approved picture): text and Page Cards are thin
// hand-drawn loops holding their words (Sheets, pictures and ink keep their frames); threads are thin (1.2 px) wavering lines with a small knot at the far end, shown only in connecting mode from the
// selected card; a selected card wears the orange underline and the Connect glyph. No browser, no box turn on a hosted runner. The half on the screen is nomad-s5c-live.mjs.
//   T1  a thread starts outside the first card's loop and ends outside the second's, whichever way they lie
//   T2  it wavers (it is not the straight line), and the same two cards draw the same thread every time
//   T3  cards that overlap, share a centre or stand level still give finite points
//   T5  the waver is a hand's, not a jitter: no step turns sharply
//   T4  one knot at the far end; a wide unseen path on the same curve takes the press
//   C1  every rule in nomad-board.css sits under Nomad; mount.tsx brings it once and nothing outside Nomad does
//   C2  loops are on text and Page Cards, never on ink; a photo card keeps its frame
//   C3  nothing changes a card's measured size (no padding, font, width or height on the card's face)
//   C4  loops and threads reach 3:1 on the ground in both rooms
//   B1  the Board draws Nomad's thread only in Nomad, and today's lines are still drawn
//   G1  the Connect knob wears the Connect glyph from the one generated sheet
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/nomad-s5c.mjs  ->  "NOMAD-S5C VERIFY: PASS (n checks)" or "NOMAD-S5C VERIFY: FAIL (x of n)".
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';
import { generate } from '../nomad-glyph-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const read = (p) => { try { return srcText(SRC, p).replace(/\r\n?/g, '\n'); } catch { return ''; } };
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
const J = JSON.stringify;

const threadSrc = read('nomad/thread.tsx');
async function load(source) {
  const out = await build({ stdin: { contents: source, loader: 'tsx', resolveDir: path.join(SRC, 'nomad'), sourcefile: 'thread.tsx' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    external: ['react', 'react-dom', 'react/jsx-runtime'], loader: { '.css': 'empty' }, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', out.outputFiles[0].text)(require, mod, mod.exports);
  return mod.exports;
}

// ---- the thread's geometry -----------------------------------------------------------------------------------------------------------------------------------------------------------------
// a card's loop as it is drawn: a squarish round (nearer a superellipse than an ellipse) standing outside the card by LOOP_OUT; a point is OUTSIDE it when its value is over 1
const value = (p, r, out) => Math.abs((p.x - (r.x + r.w / 2)) / (r.w / 2 + out.x)) ** 3 + Math.abs((p.y - (r.y + r.h / 2)) / (r.h / 2 + out.y)) ** 3;
const A = { x: 200, y: 200, w: 200, h: 60 };
const WAYS = { right: { x: 700, y: 200, w: 180, h: 60 }, left: { x: -200, y: 200, w: 180, h: 60 }, below: { x: 200, y: 600, w: 200, h: 60 }, above: { x: 200, y: -200, w: 200, h: 60 }, slant: { x: 650, y: 520, w: 120, h: 90 } };
const t1 = (m) => Object.entries(WAYS).every(([, B]) => { const p = m.threadPoints(A, B, 'c-1'); return p.length >= 8 && value(p[0], A, m.LOOP_OUT) > 1 && value(p[0], A, m.LOOP_OUT) < 2 && value(p[p.length - 1], B, m.LOOP_OUT) > 1 && value(p[p.length - 1], B, m.LOOP_OUT) < 2; });
const offLine = (p) => { const a = p[0], b = p[p.length - 1], L = Math.hypot(b.x - a.x, b.y - a.y); return Math.max(...p.map((q) => Math.abs((b.x - a.x) * (a.y - q.y) - (a.x - q.x) * (b.y - a.y)) / L)); };
const t2 = (m) => Object.values(WAYS).every((B) => { const p = m.threadPoints(A, B, 'c-1'); return offLine(p) >= 3 && offLine(p) <= 60 && J(p) === J(m.threadPoints(A, B, 'c-1')); });
const turns = (p) => p.slice(2).map((c, i) => { const a = p[i], b = p[i + 1]; let d = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x); d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) * 180 / Math.PI; });
const t5 = (m) => Object.values(WAYS).every((B) => Math.max(...turns(m.threadPoints(A, B, 'c-1'))) < 6);
const t3 = (m) => [[A, A], [A, { ...A, x: A.x + 20 }], [A, { ...A, x: 500 }], [A, { ...A, y: 300 }], [{ x: 0, y: 0, w: 0, h: 0 }, { x: 0, y: 0, w: 0, h: 0 }]]
  .every(([a, b]) => { const p = m.threadPoints(a, b, 'c-2'); return p.length >= 2 && p.length <= 40 && p.every((q) => Number.isFinite(q.x) && Number.isFinite(q.y)); });
function draw(m) {
  const { createElement } = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(createElement('svg', null, createElement(m.NomadThread, { from: A, to: WAYS.slant, seed: 'c-1', selected: false, onPick: () => {} })));
}
const t4 = (m) => {
  const h = draw(m), p = m.threadPoints(A, WAYS.slant, 'c-1'), end = p[p.length - 1];
  const paths = [...h.matchAll(/<path[^>]*>/g)].map((x) => x[0]);
  const d = (s) => (s.match(/ d="([^"]+)"/) || [])[1];
  const hit = paths.find((s) => /nomad-thread-hit/.test(s)), seen = paths.find((s) => /class="nomad-thread"/.test(s));
  const knots = [...h.matchAll(/<circle[^>]*>/g)].map((x) => x[0]);
  // the hit path carries the Board's own class: the connecting gesture finds a pressed thread by it (useBoardGestures cUp)
  return !!hit && !!seen && /board-connection-hit/.test(hit) && d(hit) === d(seen) && knots.length === 1 && /class="nomad-knot"/.test(knots[0]) && /r="2"/.test(knots[0])
    && Math.abs(Number((knots[0].match(/cx="([^"]+)"/) || [])[1]) - end.x) < 0.1 && Math.abs(Number((knots[0].match(/cy="([^"]+)"/) || [])[1]) - end.y) < 0.1;
};

// ---- the stylesheet --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const SCOPE = ":root[data-nomad][data-theme='nomad']";
const css = read('styles/nomad-board.css');
const rules = (text) => [...bare(text).replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
const splitSel = (s) => { const out = []; let depth = 0, cur = ''; for (const c of s) { if (c === '(') depth++; if (c === ')') depth--; if (c === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += c; } out.push(cur.trim()); return out.filter(Boolean); };
const c1 = (text, mount, others) => rules(text).length > 8 && rules(text).every((r) => splitSel(r.sel).every((s) => s.startsWith(SCOPE))) && (mount.match(/import '\.\.\/styles\/nomad-board\.css';/g) || []).length === 1 && !/nomad-board\.css|--nomad-loop/.test(others);
const loopRules = (text) => rules(text).filter((r) => /::before/.test(r.sel) && /mask/.test(r.body));
const c2 = (text) => { const l = loopRules(text).filter((r) => /\.board-box/.test(r.sel) && !/graft-knob/.test(r.sel)); const sels = l.flatMap((r) => splitSel(r.sel));
  return sels.some((s) => /\[data-kind='text'\]/.test(s)) && sels.some((s) => /\[data-kind='page-pin'\]/.test(s)) && sels.every((s) => !/\[data-kind='ink'\]/.test(s) && /\[data-kind=/.test(s))
    && sels.filter((s) => /\[data-kind='text'\]/.test(s)).every((s) => /:not\(:has\(\.board-photo-card\)\)/.test(s)) && l.some((r) => /vector-effect%3D%22non-scaling-stroke|vector-effect='non-scaling-stroke'/.test(r.body)); };
const c3 = (text) => rules(text).filter((r) => splitSel(r.sel).some((s) => /\.board-(text|pin|pin-title|pin-excerpt|pin-badge|ported|boardcard)(?![\w-])[^ >]*$/.test(s) && !/::(before|after)$/.test(s)))
  .every((r) => !/(^|;|\s)(padding[\w-]*|margin[\w-]*|font(-size|-family|-weight)?|line-height|letter-spacing|width|height|min-height|max-height|box-sizing|display|white-space)\s*:/.test(r.body));
const v1 = read('styles/nomad-v1.css');
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
// each room's tokens as nomad-v1.css gives them, then what nomad-board.css takes for the loop and the thread
function rooms(base, board) {
  const out = {};
  for (const room of ['dark', 'light']) {
    const tokens = {};
    for (const r of [...rules(base), ...rules(board)]) {
      const sels = splitSel(r.sel).filter((s) => s === SCOPE || s === `${SCOPE}[data-nomad-room='${room}']`);
      if (!sels.length) continue;
      for (const m of r.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) tokens[m[1]] = m[2].trim();
    }
    const value = (v, depth = 0) => { if (depth > 6 || !v) return null; if (/^#[0-9a-f]{6}$/i.test(v)) return v; let m = v.match(/^var\((--[\w-]+)\)$/); if (m) return value(tokens[m[1]], depth + 1);
      m = v.match(/^color-mix\(in srgb, (var\(--[\w-]+\)) (\d+)%, transparent\)$/); if (m) { const c = value(m[1], depth + 1), g = value('var(--nomad-ground)', depth + 1); return c && g ? mix(c, g, Number(m[2]) / 100) : null; } return null; };
    const ground = value('var(--nomad-ground)');
    out[room] = Object.fromEntries(['--nomad-loop', '--nomad-thread'].map((k) => { const c = value(tokens[k]); return [k, c && ground ? Number(contrast(c, ground).toFixed(2)) : 0]; }));
  }
  return out;
}
const c4 = (r) => Object.values(r).every((x) => Object.values(x).every((v) => v >= 3));

// ---- the Board's one shared change -------------------------------------------------------------------------------------------------------------------------------------------------------------
const be = bare(srcText(SRC, 'components/BoardEditor.tsx').replace(/\r\n?/g, '\n'));
const b1 = (t) => /import \{ NomadThread \} from '\.\.\/nomad\/thread';/.test(t) && /import \{ isNomad \} from '\.\.\/nomad\/flag';/.test(t)
  && (t.match(/<NomadThread\b/g) || []).length === 2 && (t.match(/isNomad\(\)/g) || []).length === 1
  && (t.match(/className="board-connection-line"/g) || []).length === 2 && /className="board-connection-hit"/.test(t);
const glyphs = read('styles/nomad-glyphs.css');
const g1 = (t) => /\.board-graft-knob::before\{[^}]*mask:url\("data:image\/svg\+xml,/.test(t) && /\.board-graft-knob > \*\{ display:none; \}/.test(t);

// index.css is read as its joined parts (srcText, the one way), where an imported board sheet would show by its own token
const others = [srcText(SRC, 'index.css'), read('main.tsx'), read('nomad/themeRoom.tsx')].join('\n');
// (Fable, Dec 26: the look's style sheets stand in nomad/sheets.ts, which the mount brings and main.tsx sends for early; read as one) //> const mount = read('nomad/mount.tsx');
const mount = read('nomad/mount.tsx').replace("import './sheets';", () => read('nomad/sheets.ts'));
let m = null;
try { m = threadSrc ? await load(threadSrc) : null; } catch (e) { console.log('thread.tsx does not build: ' + e.message.split('\n')[0]); }
const run = (f) => { try { return !!m && f(m); } catch (e) { console.log('     ' + e.message.split('\n')[0]); return false; } };

ok('T1 a thread starts outside the first card\'s loop and ends outside the second\'s, whichever way they lie', run(t1));
ok('T2 it wavers, and the same two cards draw the same thread every time', run(t2));
ok('T3 overlapping, same-centred, level and empty cards give finite points, and never more than 40', run(t3));
ok('T5 the waver is gentle: no step of a thread turns 6 degrees', run(t5));
ok('T4 one 2 px knot at the far end; a wide unseen path on the same curve takes the press', run(t4));
ok('C1 every board rule is under Nomad; mount.tsx brings the sheet once and nothing else does', c1(css, mount, others), `${rules(css).length} rules`);
// PARKED, NOT DELETED (NOMAD, Dec 17; Nick's ruling 7, Cards option B: no loop, a short line starts each Card, corner brackets under the pointer). The old lines, verbatim, then the successor.
//>  ok('C2 loops on text and Page Cards only, never ink or a photo card, with a stroke that does not stretch', c2(css));
const c2b = (text) => { const l = rules(text).filter((r) => /\.board-box/.test(r.sel) && /::before/.test(r.sel) && !/graft-knob/.test(r.sel)); const sels = l.flatMap((r) => splitSel(r.sel));
  return l.length >= 2 && l.every((r) => !/mask/.test(r.body)) && sels.some((s) => /\[data-kind='text'\]/.test(s)) && sels.some((s) => /\[data-kind='page-pin'\]/.test(s)) && sels.every((s) => !/\[data-kind='ink'\]/.test(s) && /\[data-kind=/.test(s))
    && sels.filter((s) => /\[data-kind='text'\]/.test(s)).every((s) => /:not\(:has\(\.board-photo-card\)\)/.test(s)) && l.some((r) => (r.body.match(/var\(--nomad-bracket\)/g) || []).length >= 16); };
// PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>ok('C2 [option B successor]: the starting line and the brackets on text and Page Cards only, never ink or a photo card, and no loop (no mask on a Card)', c2b(css));
// ROUND 2: the caret (a 2 px stroke in the orange) and its circle (a round border in --nomad-ring) on text and Page Cards only, never ink or a photo card, and no loop
const c2c = (text) => { const l = rules(text).filter((r) => /\.board-box/.test(r.sel) && /::before/.test(r.sel) && !/graft-knob/.test(r.sel)); const sels = l.flatMap((r) => splitSel(r.sel));
  return l.length >= 1 && l.every((r) => !/mask/.test(r.body)) && sels.some((s) => /\[data-kind='text'\]/.test(s)) && sels.some((s) => /\[data-kind='page-pin'\]/.test(s)) && sels.every((s) => !/\[data-kind='ink'\]/.test(s) && /\[data-kind=/.test(s))
    && sels.filter((s) => /\[data-kind='text'\]/.test(s)).every((s) => /:not\(:has\(\.board-photo-card\)\)/.test(s)) && l.some((r) => /linear-gradient\(var\(--(choice|nomad-act)\), var\(--(choice|nomad-act)\)\) center \/ 2px \d+px/.test(r.body) && /border-radius:50%/.test(r.body) && /var\(--nomad-ring\)/.test(r.body)); };
ok('C2c [N1b successor]: the caret and its circle on text and Page Cards only, never ink or a photo card, and no loop (no mask on a Card)', c2c(css));
// PARKED, NOT DELETED (round 2, N3: a Card she gives a shape insets its words, so they lie inside the outline; Fable, Dec 22, 12:05 pm, "the shape on an inner face"), verbatim:
//>ok('C3 nothing changes a card\'s measured size', rules(css).length > 0 && c3(css));
// [successor] the same law on every Card with no shape; a rule that names a shape ([data-shape='circle'] and the rest, every selector of it) may set its face's padding and nothing else of its size
const shaped = (r) => splitSel(r.sel).every((s) => /\.board-box\[data-shape='(square|circle|triangle|hexagon)'\](\[data-kind='text'\])? > \.board-text$/.test(s));
const c3b = (text) => c3(rules(text).map((r) => `${r.sel}{${shaped(r) ? r.body.replace(/(^|;)\s*padding\s*:[^;]*/g, '$1') : r.body}}`).join('\n')) && rules(text).filter(shaped).length === 4;
ok('C3b nothing changes a card\'s measured size, but the inset of a Card she gave a shape', rules(css).length > 0 && c3b(css));
const found = rooms(v1, css);
ok('C4 loops and threads reach 3:1 on the ground in both rooms', c4(found), J(found));
ok('B1 the Board draws Nomad\'s thread only in Nomad, and today\'s lines are still drawn', b1(be));
ok('G1 the Connect knob wears the Connect glyph from the generated sheet', g1(glyphs) && g1(await generate()));

// ---- mutants: each must turn its own line red ----------------------------------------------------------------------------------------------------------------------------------------------------
const muts = [];
const mutant = async (label, from, to, check) => { const changed = threadSrc.replaceAll(from, to); if (changed === threadSrc || !m) { muts.push(`${label}: not applied`); return; } try { if (check(await load(changed))) muts.push(`${label}: still green`); } catch { /* a mutant that throws is red */ } };
await mutant('no gap', /const GAP = \d+(\.\d+)?;/g, 'const GAP = -40;', t1);
await mutant('straight', /const BOW = 0?\.\d+;/g, 'const BOW = 0;', (x) => t2(x));
await mutant('jittery', /const WOBBLE = \d+(\.\d+)?;/g, 'const WOBBLE = 3;', t5);
await mutant('no knot', /<circle className="nomad-knot"[^>]*\/>/g, '', t4);
const bad = (label, applied, green) => { if (!applied) muts.push(`${label}: not applied`); else if (green) muts.push(`${label}: still green`); };
{ const x = css + `\n.board-box{ outline:none; }\n`; bad('an unscoped rule', true, c1(x, mount, others)); }
// PARKED, NOT DELETED (NOMAD, Dec 17; Nick's ruling 7, Cards option B: no loop, a short line starts each Card, corner brackets under the pointer). The old lines, verbatim, then the successor.
//>  { const x = css.replaceAll(":not(:has(.board-photo-card))", ''); bad('photo cards looped', x !== css, c2(x)); }
// PARKED, NOT DELETED (round 2, N1b: C2c replaces C2):
//>{ const x = css.replaceAll(":not(:has(.board-photo-card))", ''); bad('photo cards lined [option B successor]', x !== css, c2b(x)); }
{ const x = css.replaceAll(":not(:has(.board-photo-card))", ''); bad('photo cards given a caret [N1b successor]', x !== css, c2c(x)); }
// PARKED, NOT DELETED (N3: C3b replaces C3), verbatim:
//>{ const x = css + `\n${SCOPE} .board-text{ padding:20px; }\n`; bad('a padded face', true, c3(x)); }
{ const x = css + `\n${SCOPE} .board-text{ padding:20px; }\n`; bad('a padded face', true, c3b(x)); }
{ const x = css.replace(/(\.board-box\[data-shape='circle'\]\[data-kind='text'\] > \.board-text\{)/, '$1 font-size:20px;'); bad('a shape that changes the size of her words', x !== css, c3b(x)); }
{ const x = css + `\n${SCOPE} .board-box[data-shape='circle'] > .board-text, ${SCOPE} .board-box > .board-text{ padding:20px; }\n`; bad('a shape\'s inset that reaches a plain Card', true, c3b(x)); }
{ const x = css + `\n${SCOPE}{ --nomad-loop:var(--nomad-ground); }\n`; bad('an unseen loop', true, c4(rooms(v1, x))); }
{ const x = be.replace('isNomad()', 'true'); bad('every theme', x !== be, b1(x)); }
ok('MUT every mutant turns its own line red', muts.length === 0, muts.join('; '));

const failed = results.filter((r) => !r.pass).length;
console.log(failed ? `NOMAD-S5C VERIFY: FAIL (${failed} of ${results.length})` : `NOMAD-S5C VERIFY: PASS (${results.length} checks)`);
process.exit(failed ? 1 : 0);
