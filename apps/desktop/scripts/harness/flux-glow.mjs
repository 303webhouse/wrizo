// FLUX'S GLOW IS ONE VARIABLE (Nick's Nov 30 review §7; Fable, Dec 1 10:26: "Make Flux's glow one variable first (Tip 2), unchanged at the default"). The cyan #00C2FF that
// Flux draws its room in (the page's edge, the rail's hover and chosen row, search hits, the Schema's selected link, the door art, the notices, the signal-loss blue, the
// current's spark) is written ONCE, as --flux-glow (and --flux-glow-rgb for the translucent ones) on Flux's root, and every Flux rule reads it. At the default the room is
// drawn exactly as it was; the Glow picker (next) only has to set it.
//   G1  no stylesheet or script writes the cyan as a literal (a comment aside) outside the one definition (04-flux.css), the one default in store/fluxGlow.ts, the pure
//       current module's own default, and the marks and previews that show Flux as Flux whatever she picks (the splash, the logo, the theme picker's plates, the presets guide)
//   G2  Flux's root holds --flux-glow = #00C2FF and --flux-glow-rgb = 0, 194, 255; Arbor's holds none (it is Flux's)
//   G3  the room's own tokens are the glow: --line-active, --choice, --accent-rest, --f3-beam, --f3-cyan, the page's edge, the card hairline, the search highlight
//   G4  nothing moved at the default: the light page's edge is rgba(0,150,200,.5) on the screen (the glow deepened; the dark page's is the glow itself at .55, read in G7c)
//   G5  set the glow to pink and every one of those follows on the screen (the page's edge, the tokens), and put back it is cyan again
//   G6  THE GLOW PICKER, in Customize under the Page row: three swatches (Cyan, Pink, Mint) and "+", the first one chosen and saving nothing
//   G7  Pink and Mint colour the room (the root's glow, the page's edge, the rail's chosen row), are kept in themeCustom.flux.glow, and hold 4.6:1 on the glass
//   G7c on the dark page the page's edge is the pink itself
//   G8  her own dark colour is moved to the nearest shade that holds 4.6:1, with the one line saying so; the first swatch gives the cyan back and saves nothing
//   G9  a pick stays through a reload, and it is Flux's alone: Arbor holds none of it
//   G10 what Search finds is lit in her picked glow, not the default cyan: on the dark page the glow itself, on a light page its deeper shade (Fable, Dec 24: the rule in the sheet is plain, so hers is written when it is lit)
// THE REAL APP, signed out, 1366x768, a Draft page outside the Journal. Run: node scripts/harness/flux-glow.mjs   (from apps/desktop, dist-web built)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import { findAndReplace } from './find-box/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

// ---- G1: the source ---------------------------------------------------------------------------------------------------------------
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const CYAN = /#00c2ff|0,\s*194,\s*255/i;
// where the cyan may still be written: its definition, its default, and what shows Flux as Flux whatever she picks
const SHOWS_FLUX = new Set(['components/SplashMark.tsx', 'flux3/fluxMark.tsx', 'styles/14-ink-options.css', 'styles/21-presets-guide.css', 'reorg/RailBox.tsx', 'flux3/fluxCurrentPath.ts', 'flux3/flux3-layer.ts', 'store/fluxGlow.ts', 'store/themeColours.ts']);
const strip = (file, text) => (/\.css$/.test(file) ? text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')) : text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`])\/\/.*$/gm, '$1'));
const stray = [];
for (const f of walk(SRC).filter((p) => /\.(css|ts|tsx)$/.test(p))) {
  const rel = path.relative(SRC, f).split(path.sep).join('/');
  if (SHOWS_FLUX.has(rel)) continue;
  strip(rel, fs.readFileSync(f, 'utf8')).split(/\r?\n/).forEach((line, i) => {
    // SUCCESSOR (Fable, Dec 24). Two readers write the default beside the variable and are not strays: a reader with the default as its fallback, for a place where the room has no glow (the look strip's own Flux sample in
    // another theme), and Search's one plain pair for the default glow (a ::highlight() rule may hold no var(): highlight-rules-unit H2; a picked glow's pair is written by searchLight.ts, G10). The old line, verbatim:
    // if (!CYAN.test(line)) return;
    if (rel === 'styles/23-reorg-top.css' && /^::highlight\(wz-search(-cur)?-glow\)\{/.test(line)) return;
    if (!CYAN.test(line.replace(/var\(--flux-glow, ?#00c2ff\)/gi, ''))) return;
    if (rel === 'styles/04-flux.css' && /--flux-glow(-rgb)?:/.test(line)) return;
    stray.push(`${rel}:${i + 1}`);
  });
}
ok('G1 the cyan is written once (04-flux.css) and read by every Flux rule; the marks and previews that show Flux as Flux keep their own', stray.length === 0, stray.length ? `${stray.length} left: ${stray.slice(0, 12).join(' ')}` : '');
const defs = fs.readFileSync(path.join(SRC, 'styles/04-flux.css'), 'utf8');
ok('G1b the one definition is on Flux\'s root', /\[data-theme='flux'\][^{]*\{[^}]*--flux-glow:\s*#00C2FF/i.test(defs.replace(/\/\*[\s\S]*?\*\//g, '')) || /:root\[data-theme='flux'\][^{]*\{[\s\S]*?--flux-glow:\s*#00C2FF/i.test(defs.replace(/\/\*[\s\S]*?\*\//g, '')));

// ---- G2 to G5: the screen ---------------------------------------------------------------------------------------------------------
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lumOf = (c) => c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratioHex = (a, b) => { const [x, y] = [lumOf(hexRgb(a)), lumOf(hexRgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// the light page's edge is the glow deepened by a quarter (0,194,255 -> 0,150,200); the dark page's is the glow itself
const PINK_EDGE = [196, 48, 122];
const nearRgb = (c, want, tol = 3) => !!c && want.every((v, i) => Math.abs(c[i] - v) <= tol);
const rgbOf = (s) => (String(s).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const rgb = (c) => { const m = String(c).match(/[\d.]+/g); return m ? m.map(Number) : null; };
const PROBE = `(() => {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const v = (n) => cs.getPropertyValue(n).trim();
  const q = (s) => document.querySelector(s);
  const page = q('.desk-frame-stage .mode-page');
  return {
    theme: root.getAttribute('data-theme'),
    glow: v('--flux-glow'), glowRgb: v('--flux-glow-rgb'),
    tokens: { line: v('--line-active'), choice: v('--choice'), rest: v('--accent-rest'), beam: v('--f3-beam'), cyan: v('--f3-cyan'), edge: v('--paper-edge'), hair: v('--card-hairline'), hl: v('--wz-search-hl'), offset: v('--flux-offset') },
    pageEdge: page ? getComputedStyle(page).borderTopColor : null,

  };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','flux')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'fg-1', text: 'The lamp burned low over the harbour.', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page', shelved: true })})`);
  const visit = async (theme) => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}')`);
    await ev("history.replaceState(null, '', '/#/page/fg-1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
    await app.mouseMove(700, 20);
    await sleep(2500);
  };

  await visit('flux');
  const p = await ev(PROBE);
  ok('G2 Flux\'s root holds the glow: #00C2FF and 0, 194, 255', p.theme === 'flux' && /^#00c2ff$/i.test(p.glow) && /^0,\s*194,\s*255$/.test(p.glowRgb), { glow: p.glow, rgb: p.glowRgb });
  const T = p.tokens;
  const isGlow = (s, a) => (a === undefined ? /^#00c2ff$/i.test(s) : new RegExp(`^rgba\\(\\s*0,\\s*194,\\s*255,\\s*0?${String(a).replace('0.', '.')}\\s*\\)$`).test(s));
  // SUPERSEDED (Nick's Dec 2 notes, C10: the found word is solid in both rooms, not a wash. On a light page it is the glow's deeper shade, darkened). The original, verbatim:
  // ok('G3 the room\'s tokens are the glow: line, choice, rest, beam, cyan; the edge, hairline, highlight and offset are its translucent form',
  // isGlow(T.line) && isGlow(T.choice) && isGlow(T.rest) && isGlow(T.beam) && isGlow(T.cyan) && /^rgba\(\s*0,\s*150,\s*200,\s*0?\.5\s*\)$/.test(T.edge) && isGlow(T.hair, .55) && isGlow(T.hl, .25) && /0,\s*194,\s*255/.test(T.offset), T);
  const solid = (s, deep) => new RegExp(`^color-mix\\(in srgb,\\s*${deep} 80%,\\s*#000\\)$`, 'i').test(String(s).trim());
  ok('G3 [successor] the room\'s tokens are the glow: line, choice, rest, beam, cyan; the edge, hairline and offset are its translucent form; the found word on this light page is its deeper shade, solid',
    isGlow(T.line) && isGlow(T.choice) && isGlow(T.rest) && isGlow(T.beam) && isGlow(T.cyan) && /^rgba\(\s*0,\s*150,\s*200,\s*0?\.5\s*\)$/.test(T.edge) && isGlow(T.hair, .55) && solid(T.hl, '#00719C') && /0,\s*194,\s*255/.test(T.offset), T);
  const edge = rgb(p.pageEdge);
  ok('G4 nothing moved at the default: the light page\'s edge is drawn rgba(0, 150, 200, .5)', !!edge && edge[0] === 0 && edge[1] === 150 && edge[2] === 200 && Math.abs((edge[3] ?? 1) - 0.5) < 0.02, p.pageEdge);

  // G5: the glow set to pink on the root (what the Glow picker will do) and every reader follows
  await ev("document.documentElement.style.setProperty('--flux-glow', '#FF3E9E'); document.documentElement.style.setProperty('--flux-glow-rgb', '255, 62, 158'); document.documentElement.style.setProperty('--flux-glow-edge-rgb', '196, 48, 122')");
  await sleep(500);
  const q = await ev(PROBE);
  const pink = (s, a) => (a === undefined ? /^#ff3e9e$/i.test(s) : new RegExp(`^rgba\\(\\s*255,\\s*62,\\s*158,\\s*0?${String(a).replace('0.', '.')}\\s*\\)$`).test(s));
  const U = q.tokens;
  // SUPERSEDED (C10, as G3): the original, verbatim:
  // ok('G5 pink: every token follows', pink(U.line) && pink(U.choice) && pink(U.rest) && pink(U.beam) && pink(U.cyan) && nearRgb(rgbOf(U.edge), PINK_EDGE) && pink(U.hair, .55) && pink(U.hl, .25) && /255,\s*62,\s*158/.test(U.offset), U);
  // the picker sets the deeper shade with the other three (themeColours.ts glowSet): set it here too, and read the found word's colour again
  await ev("document.documentElement.style.setProperty('--flux-glow-deep', '#C4307A')");
  await sleep(300);
  const deeper = (await ev(PROBE)).tokens.hl;
  await ev("document.documentElement.style.removeProperty('--flux-glow-deep')");
  ok('G5 [successor] pink: every token follows, the found word with the deeper shade', pink(U.line) && pink(U.choice) && pink(U.rest) && pink(U.beam) && pink(U.cyan) && nearRgb(rgbOf(U.edge), PINK_EDGE) && pink(U.hair, .55) && solid(deeper, '#C4307A') && /255,\s*62,\s*158/.test(U.offset), { U, deeper });
  const e2 = rgb(q.pageEdge);
  ok('G5b pink: the light page\'s edge is drawn in the pink\'s deeper shade on the screen', nearRgb(e2, PINK_EDGE), q.pageEdge);
  await ev("document.documentElement.style.removeProperty('--flux-glow'); document.documentElement.style.removeProperty('--flux-glow-rgb'); document.documentElement.style.removeProperty('--flux-glow-edge-rgb')");
  await sleep(400);
  const r = await ev(PROBE);
  ok('G5d put back, the room is cyan again', /^#00c2ff$/i.test(r.glow) && (rgb(r.pageEdge) || []).slice(0, 3).join() === '0,150,200', { glow: r.glow, edge: r.pageEdge });

  // ---- G6 to G9: the Glow picker, in the panel
  const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const press = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(600); return true; };
  const isOpen = () => ev("!!document.querySelector('.wz-theme-picker:not(.wz-chooser)')");
  const openPanel = async () => { if (!(await isOpen())) await press('.wz-reorg-rail [data-category="theme"]'); await sleep(400); if (!(await ev("!!document.querySelector('[data-tc-fold][aria-expanded=\"true\"]')"))) await press('[data-tc-fold]'); return isOpen(); };
  const swatch = (i) => press(`[data-tc-colour="glow"] button[data-swatch="${i}"]`);
  const own = async (hex) => { await ev(`(() => { const el = document.querySelector('[data-tc-colour="glow"] input[type="color"]'); if (!el) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${J(hex)}); el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`); await sleep(600); };
  const GLOWROW = `(() => { const r = document.querySelector('[data-tc-colour="glow"]'); const saved = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); const f = saved.themeCustom && saved.themeCustom.flux; return {
    row: !!r, swatches: r ? r.querySelectorAll('button[data-swatch]').length : 0, colour: r ? r.querySelectorAll('input[type="color"]').length : 0,
    pressed: r ? [...r.querySelectorAll('button[data-swatch]')].findIndex((b) => b.getAttribute('aria-pressed') === 'true') : -1,
    name: r ? (r.querySelector('.wz-tc-hint')?.textContent ?? null) : null, label: r ? (r.querySelector('.wz-tc-name')?.textContent ?? null) : null,
    note: r ? (r.querySelector('[data-tc-moved]')?.textContent ?? null) : null,
    glow: getComputedStyle(document.documentElement).getPropertyValue('--flux-glow').trim(), deep: getComputedStyle(document.documentElement).getPropertyValue('--flux-glow-deep').trim(),
    edge: (() => { const p = document.querySelector('.desk-frame-stage .mode-page'); return p ? getComputedStyle(p).borderTopColor : null; })(),
    rail: (() => { const a = document.querySelector('.wz-reorg-rail .wz-strip-item.active'); return a ? getComputedStyle(a).color : null; })(),
    mark: document.documentElement.hasAttribute('data-tc-glow'),
    saved: f ? (f.glow ?? null) : null,
  }; })()`;
  const ROOM = '#122336', LIGHT = '#F4F7F8';
  const upper = (s) => String(s).toUpperCase();
  ok('G6 (premise): the panel opens with Customize', await openPanel());
  const g0 = await ev(GLOWROW);
  ok('G6 under the Page row: Glow, three swatches and "+", the first chosen (Cyan), nothing saved', g0.row && g0.swatches === 3 && g0.colour === 1 && g0.pressed === 0 && g0.name === 'Cyan' && g0.label === 'Glow' && g0.saved === null && !g0.mark, g0);
  await swatch(1);
  const g1 = await ev(GLOWROW);
  ok("G7 Pink: the root, the page's edge and the saved pick are pink, held 4.6:1 on the glass", upper(g1.glow) === '#FF3E9E' && nearRgb(rgb(g1.edge), PINK_EDGE) && g1.saved === '#FF3E9E' && g1.name === 'Pink' && g1.pressed === 1 && g1.mark && g1.rail !== null && (rgb(g1.rail) || []).join() === '255,62,158' && ratioHex(g1.glow, ROOM) >= 4.6 && ratioHex(g1.deep, LIGHT) >= 3, g1);
  // G7c: with the Page row on Dark the page's edge is the pink itself
  // PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the tone is a picture that carries its name). The original, verbatim:
  // const toneBtn = (word) => ev(`[...document.querySelectorAll('.wz-theme-picker-field button')].find((b) => b.textContent.trim() === ${J(word)})?.click()`);
  const toneBtn = (word) => ev(`[...document.querySelectorAll('.wz-theme-picker-field button')].find((b) => b.getAttribute('aria-label') === ${J(word)})?.click()`);
  await toneBtn('Dark'); await sleep(700);
  const gd = await ev(GLOWROW);
  ok("G7c Pink on the dark page: the page's edge is the pink itself", nearRgb(rgb(gd.edge), [255, 62, 158], 2), gd.edge);
  await toneBtn('Light'); await sleep(700);
  await swatch(2);
  const g2 = await ev(GLOWROW);
  ok("G7b Mint: the root and the page's edge are mint", upper(g2.glow) === '#7CFFB2' && nearRgb(rgb(g2.edge), [95, 196, 137]) && g2.saved === '#7CFFB2' && g2.name === 'Mint' && ratioHex(g2.glow, ROOM) >= 4.6 && ratioHex(g2.deep, LIGHT) >= 3, g2);
  await own('#1a237e');
  const g3 = await ev(GLOWROW);
  ok('G8 her own dark indigo is moved to a shade that holds 4.6:1, with the one line saying so', ratioHex(g3.glow, ROOM) >= 4.6 && ratioHex(g3.glow, ROOM) < 5.6 && !!g3.note && g3.saved === upper(g3.glow) && g3.name === 'Yours', g3);
  await swatch(0);
  const g4 = await ev(GLOWROW);
  ok('G8b the first swatch gives the cyan back and saves nothing', upper(g4.glow) === '#00C2FF' && g4.saved === null && !g4.mark && g4.pressed === 0 && !g4.note && g4.deep === '#00719C' && g4.rail !== null && (rgb(g4.rail) || []).join() === '0,194,255', g4);
  await swatch(1);
  await app.reload();
  await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page again', timeout: 15000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1500);
  const g5 = await ev(PROBE);
  ok('G9 the pick stays through a reload', upper(g5.glow) === '#FF3E9E' && nearRgb(rgb(g5.pageEdge), PINK_EDGE), { glow: g5.glow, edge: g5.pageEdge });

  // G10: Search's light on her page, with the pink still hers, on the dark page and the light
  const lit = async (tone) => {
    await openPanel(); await toneBtn(tone); await sleep(700); await ev("document.querySelector('.forward-only-editor').focus(); null");
    if (await isOpen()) await press('.wz-reorg-rail [data-category="theme"]');
    // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"; the Search panel opens now only from the box's "Find and Replace"). As the lines stood, verbatim:
    //   await ev("document.querySelector('[data-top-search]').click(); null");
    //   await app.waitFor("!!document.querySelector('.reorg-search-field input')", { label: 'the search menu', timeout: 8000 });
    await findAndReplace(app, { replace: false });
    await sleep(500);
    await ev("document.querySelector('.reorg-search-field input').focus(); null");
    await app.type('lamp');
    await app.waitFor("!!(window.CSS && CSS.highlights && [...CSS.highlights.keys()].some((k) => /^wz-search/.test(k)))", { label: 'the found word lit', timeout: 8000 });
    await sleep(500);
    const got = await ev(`(() => { const names = [...CSS.highlights.keys()].filter((k) => /^wz-search/.test(k)); const row = document.querySelector('.forward-only-editor .wz-row') || document.querySelector('.forward-only-editor');
      return { page: document.documentElement.getAttribute('data-page'), names, colours: names.map((n) => getComputedStyle(row, '::highlight(' + n + ')').backgroundColor), deep: getComputedStyle(document.documentElement).getPropertyValue('--flux-glow-deep').trim() }; })()`);
    await app.key('Escape'); await sleep(500);
    return got;
  };
  const dark = await lit('Dark'), light = await lit('Light');
  const near = (c, want) => nearRgb(rgbOf(String(c).startsWith('color(') ? `rgb(${(String(c).match(/[\d.]+/g) || []).slice(0, 3).map((v) => Math.round(Number(v) * 255)).join()})` : c), want, 3);
  const deepOf = (hex) => hexRgb(hex).map((v) => Math.round(v * 0.8));
  ok('G10 a picked glow lights what Search finds: the pink on the dark page, its deeper shade on a light one, never the default cyan',
    dark.page === 'dark' && dark.names.length > 0 && dark.colours.every((c) => near(c, [255, 62, 158])) && light.page === 'light' && light.names.length > 0 && light.colours.every((c) => near(c, deepOf(light.deep))), { dark, light });

  // the glow is Flux's: Arbor has none (with Flux's pink saved), and Arbor's own accent is not touched
  await visit('plateau');
  const a = await ev(PROBE);
  ok('G2b Arbor holds no glow (it is Flux\'s)', a.theme === 'plateau' && a.glow === '' && a.glowRgb === '', { glow: a.glow });
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nFLUX-GLOW VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
