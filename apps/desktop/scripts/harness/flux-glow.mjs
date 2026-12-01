// FLUX'S GLOW IS ONE VARIABLE (Nick's Nov 30 review §7; Fable, Dec 1 10:26: "Make Flux's glow one variable first (Tip 2), unchanged at the default"). The cyan #00C2FF that
// Flux draws its room in (the page's edge, the rail's hover and chosen row, search hits, the Schema's selected link, the door art, the notices, the signal-loss blue, the
// current's spark) is written ONCE, as --flux-glow (and --flux-glow-rgb for the translucent ones) on Flux's root, and every Flux rule reads it. At the default the room is
// drawn exactly as it was; the Glow picker (next) only has to set it.
//   G1  no stylesheet or script writes the cyan as a literal (a comment aside) outside the one definition (04-flux.css), the one default in store/fluxGlow.ts, the pure
//       current module's own default, and the marks and previews that show Flux as Flux whatever she picks (the splash, the logo, the theme picker's plates, the presets guide)
//   G2  Flux's root holds --flux-glow = #00C2FF and --flux-glow-rgb = 0, 194, 255; Arbor's holds none (it is Flux's)
//   G3  the room's own tokens are the glow: --line-active, --choice, --accent-rest, --f3-beam, --f3-cyan, the page's edge, the card hairline, the search highlight
//   G4  nothing moved at the default: the page's edge is rgba(0,194,255,.55) on the screen and the chosen rail row is #00C2FF
//   G5  set the glow to pink and every one of those follows on the screen (the page's edge, the rail's chosen row, the tokens), and put back it is cyan again
// THE REAL APP, signed out, 1366x768, a Draft page outside the Journal. Run: node scripts/harness/flux-glow.mjs   (from apps/desktop, dist-web built)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

// ---- G1: the source ---------------------------------------------------------------------------------------------------------------
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const CYAN = /#00c2ff|0,\s*194,\s*255/i;
// where the cyan may still be written: its definition, its default, and what shows Flux as Flux whatever she picks
const SHOWS_FLUX = new Set(['components/SplashMark.tsx', 'flux3/fluxMark.tsx', 'styles/14-ink-options.css', 'styles/21-presets-guide.css', 'reorg/RailBox.tsx', 'flux3/fluxCurrentPath.ts', 'store/fluxGlow.ts']);
const strip = (file, text) => (/\.css$/.test(file) ? text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')) : text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`])\/\/.*$/gm, '$1'));
const stray = [];
for (const f of walk(SRC).filter((p) => /\.(css|ts|tsx)$/.test(p))) {
  const rel = path.relative(SRC, f).split(path.sep).join('/');
  if (SHOWS_FLUX.has(rel)) continue;
  strip(rel, fs.readFileSync(f, 'utf8')).split(/\r?\n/).forEach((line, i) => {
    if (!CYAN.test(line)) return;
    if (rel === 'styles/04-flux.css' && /--flux-glow(-rgb)?:/.test(line)) return;
    stray.push(`${rel}:${i + 1}`);
  });
}
ok('G1 the cyan is written once (04-flux.css) and read by every Flux rule; the marks and previews that show Flux as Flux keep their own', stray.length === 0, stray.length ? `${stray.length} left: ${stray.slice(0, 12).join(' ')}` : '');
const defs = fs.readFileSync(path.join(SRC, 'styles/04-flux.css'), 'utf8');
ok('G1b the one definition is on Flux\'s root', /\[data-theme='flux'\][^{]*\{[^}]*--flux-glow:\s*#00C2FF/i.test(defs.replace(/\/\*[\s\S]*?\*\//g, '')) || /:root\[data-theme='flux'\][^{]*\{[\s\S]*?--flux-glow:\s*#00C2FF/i.test(defs.replace(/\/\*[\s\S]*?\*\//g, '')));

// ---- G2 to G5: the screen ---------------------------------------------------------------------------------------------------------
const rgb = (c) => { const m = String(c).match(/[\d.]+/g); return m ? m.map(Number) : null; };
const PROBE = `(() => {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const v = (n) => cs.getPropertyValue(n).trim();
  const q = (s) => document.querySelector(s);
  const page = q('.desk-frame-stage .mode-page');
  const act = q('.wz-reorg-rail .wz-strip-item.active, .wz-reorg-rail [aria-current="true"], .wz-reorg-rail [aria-pressed="true"]');
  return {
    theme: root.getAttribute('data-theme'),
    glow: v('--flux-glow'), glowRgb: v('--flux-glow-rgb'),
    tokens: { line: v('--line-active'), choice: v('--choice'), rest: v('--accent-rest'), beam: v('--f3-beam'), cyan: v('--f3-cyan'), edge: v('--paper-edge'), hair: v('--card-hairline'), hl: v('--wz-search-hl'), offset: v('--flux-offset') },
    pageEdge: page ? getComputedStyle(page).borderTopColor : null,
    railOn: act ? getComputedStyle(act).color : null,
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
  ok('G3 the room\'s tokens are the glow: line, choice, rest, beam, cyan; the edge, hairline, highlight and offset are its translucent form',
    isGlow(T.line) && isGlow(T.choice) && isGlow(T.rest) && isGlow(T.beam) && isGlow(T.cyan) && isGlow(T.edge, .55) && isGlow(T.hair, .55) && isGlow(T.hl, .25) && /0,\s*194,\s*255/.test(T.offset), T);
  const edge = rgb(p.pageEdge);
  ok('G4 nothing moved at the default: the page\'s edge is drawn rgba(0, 194, 255, .55)', !!edge && edge[0] === 0 && edge[1] === 194 && edge[2] === 255 && Math.abs((edge[3] ?? 1) - 0.55) < 0.02, p.pageEdge);
  ok('G4b nothing moved at the default: the chosen rail row is #00C2FF', p.railOn === null || (rgb(p.railOn) || []).join() === '0,194,255', p.railOn);

  // G5: the glow set to pink on the root (what the Glow picker will do) and every reader follows
  await ev("document.documentElement.style.setProperty('--flux-glow', '#FF3E9E'); document.documentElement.style.setProperty('--flux-glow-rgb', '255, 62, 158')");
  await sleep(500);
  const q = await ev(PROBE);
  const pink = (s, a) => (a === undefined ? /^#ff3e9e$/i.test(s) : new RegExp(`^rgba\\(\\s*255,\\s*62,\\s*158,\\s*0?${String(a).replace('0.', '.')}\\s*\\)$`).test(s));
  const U = q.tokens;
  ok('G5 pink: every token follows', pink(U.line) && pink(U.choice) && pink(U.rest) && pink(U.beam) && pink(U.cyan) && pink(U.edge, .55) && pink(U.hair, .55) && pink(U.hl, .25) && /255,\s*62,\s*158/.test(U.offset), U);
  const e2 = rgb(q.pageEdge);
  ok('G5b pink: the page\'s edge is drawn pink on the screen', !!e2 && e2[0] === 255 && e2[1] === 62 && e2[2] === 158, q.pageEdge);
  ok('G5c pink: the chosen rail row is pink on the screen', q.railOn === null || (rgb(q.railOn) || []).join() === '255,62,158', q.railOn);
  await ev("document.documentElement.style.removeProperty('--flux-glow'); document.documentElement.style.removeProperty('--flux-glow-rgb')");
  await sleep(400);
  const r = await ev(PROBE);
  ok('G5d put back, the room is cyan again', /^#00c2ff$/i.test(r.glow) && (rgb(r.pageEdge) || []).slice(0, 3).join() === '0,194,255', { glow: r.glow, edge: r.pageEdge });

  // the glow is Flux's: Arbor has none, and Arbor's own accent is not touched
  await visit('plateau');
  const a = await ev(PROBE);
  ok('G2b Arbor holds no glow (it is Flux\'s)', a.theme === 'plateau' && a.glow === '' && a.glowRgb === '', { glow: a.glow });
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nFLUX-GLOW VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
