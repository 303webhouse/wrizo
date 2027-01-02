// nomad-s1.mjs - BROWSERLESS checks for NOMAD S1, the room (Fable's build brief, Dec 1 2026; Nick: Nomad is built behind a hidden switch).
// Reads the sources, runs the pure modules through esbuild, and plants mutants in memory (no file is touched). No browser, no box turn.
//   G1-G7  the gate: ?nomad=1 turns Nomad on for THIS device only (localStorage, nothing on the account); a device without it never sees the id;
//          the desktop app (Electron) waits; ?nomad=0 clears it (test-only); no window is a plain "off", never a throw.
//          (Since Dec 16 Nomad is open on every browser: G4 and G6 as written are parked beside their successors; a device that never asked sees it, and ?nomad=0 turns it off and is remembered.)
//   T1-T3  the theme seam: 'nomad' joins the union, but isRegistered takes it only through the gate; the other three ids are untouched; a stored
//          'nomad' on an ungated device loads as Arbor's look and is NEVER overwritten.
//   C1-C6  the contrast floors, computed from the stylesheet's own tokens in both rooms: her words >= 13.9, labels >= 4.5, marks >= 3, text is ink or
//          muted only (never faint or dim), the page has no paper (it is the ground), and orange by day carries an ink keyline (it is under 3:1 alone).
//   S1-S4  the stylesheet: every rule sits under :root[data-nomad][data-theme='nomad'] (no other theme reads a line); no boxes, no borders, no shadows;
//          orange only on the caret and the chosen/active marks.
//   H1-H5  the horizon by the clock (nomad/horizon.ts): the ramps the brief names, never near brass, low by night and high by day, smooth over ~20 min.
//   P1-P2  nothing Nomad draws is on the typing path: no frame loop, no key or input listener, anywhere in src/nomad.
//   R1     reduced motion and Distraction Free are both read by the mount.
//   D1-D7  (Dec 9) the land's depth (sky spec §0b, nomad/land.ts): dune lines crowding toward the day's high horizon, a faint band of the galaxy across the night sky; still, behind everything, never a door.
//   X1     the shared files change by ADDING Nomad's cell only (every removed line is on the allow-list below).
//   MUT    seven mutants (a border, a planted frame loop, the Electron guard gone, Foundation's day ink, an ungated isRegistered, a faint text token,
//          an unscoped rule) each turn exactly their own check red.
// Run: node apps/desktop/scripts/harness/nomad-s1.mjs  ->  "NOMAD-S1 VERIFY: PASS (n checks)" or "NOMAD-S1 VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const REPO = path.resolve(DESKTOP, '..', '..');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return null; } };

const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
let nonce = 0;
const load = async (src) => {
  const out = await transform(src, { loader: 'ts', format: 'esm' });
  nonce += 1;
  return import('data:text/javascript;base64,' + Buffer.from(`${out.code}\n// load ${nonce}`).toString('base64'));
};
const GLOBALS = ['location', 'localStorage', 'navigator', 'window', 'document'];
async function withEnv(env, src) {
  const saved = {};
  for (const k of GLOBALS) { saved[k] = Object.getOwnPropertyDescriptor(globalThis, k); delete globalThis[k]; }
  for (const [k, v] of Object.entries(env)) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  try { return { mod: await load(src) }; } catch (e) { return { threw: String(e && e.message || e) }; }
  finally { for (const k of GLOBALS) { delete globalThis[k]; if (saved[k]) Object.defineProperty(globalThis, k, saved[k]); } }
}
const store = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, _m: m }; };
const loc = (search) => ({ search, hash: '#/', href: 'http://localhost:5173/' + search });
const BROWSER = { userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/126 Safari/537' };
const ELECTRON = { userAgent: 'Mozilla/5.0 (Windows NT 10.0) wrizo/0.0.1 Chrome/126 Electron/31.0.0 Safari/537' };

// ---------- colour and CSS helpers ----------
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
function parseRules(css) {
  const out = [];
  const s = stripComments(css);
  const walk = (text, media) => {
    let i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open < 0) break;
      const head = text.slice(i, open).trim();
      let depth = 1, j = open + 1;
      while (j < text.length && depth) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
      const body = text.slice(open + 1, j - 1);
      if (head.startsWith('@media') || head.startsWith('@supports')) walk(body, head);
      else if (head.startsWith('@')) out.push({ at: head, sel: head, body, media });
      else out.push({ sel: head, body, media });
      i = j;
    }
  };
  walk(s, null);
  return out;
}
const varsOf = (body) => { const m = {}; for (const x of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/g)) m[x[1]] = x[2].trim(); return m; };
const SCOPE = ":root[data-nomad][data-theme='nomad']";
const NIGHT_SEL = SCOPE;
const DAY_SEL = SCOPE + "[data-nomad-room='light']";
function tokens(css) {
  const rules = parseRules(css);
  const night = {}, day = {};
  for (const r of rules) {
    const sels = splitList(r.sel);
    if (sels.includes(NIGHT_SEL)) Object.assign(night, varsOf(r.body));
    if (sels.includes(DAY_SEL)) Object.assign(day, varsOf(r.body));
  }
  const dayAll = { ...night, ...day };
  const res = (map) => { const o = {}; for (const [k, v] of Object.entries(map)) { let x = v; for (let n = 0; n < 4; n++) { const m = /^var\((--[\w-]+)\)$/.exec(x); if (!m) break; x = map[m[1]] ?? x; } o[k] = x; } return o; };
  return { night: res(night), day: res(dayAll) };
}
const HEX = /^#[0-9A-Fa-f]{6}$/;

// ================= G: THE GATE =================
const gateSrc = read('store/nomadGate.ts');
ok('G0 premise: store/nomadGate.ts exists', gateSrc !== null);
const gate = async (src, env) => { const r = await withEnv(env, src); return r.mod ? { on: r.mod.NOMAD_GATE, ls: env.localStorage } : r; };
if (gateSrc !== null) {
  const a = await gate(gateSrc, { location: loc('?nomad=1'), localStorage: store(), navigator: BROWSER, window: {} });
  ok('G1 ?nomad=1 in a browser turns Nomad on', a.on === true, JSON.stringify(a.threw ?? a.on));
  ok('G2 ...and remembers it on this device (localStorage), not on the account', a.ls && a.ls._m.get('wrizo-nomad') === '1');
  const b = await gate(gateSrc, { location: loc(''), localStorage: store({ 'wrizo-nomad': '1' }), navigator: BROWSER, window: {} });
  ok('G3 a later load with no query stays on (remembered)', b.on === true);
  const c = await gate(gateSrc, { location: loc(''), localStorage: store(), navigator: BROWSER, window: {} });
  // PARKED (Dec 16: Nomad is open for everyone, Nick 6:18 pm and Fable 6:20 pm; ?nomad=0 is the way back and is remembered), verbatim:
  //   ok('G4 a device that never asked: Nomad stays hidden', c.on === false);
  ok('G4 a device that never asked: Nomad is there (open for everyone since Dec 16), and nothing is written', c.on === true && !(c.ls && c.ls._m.has('wrizo-nomad')));
  const d = await gate(gateSrc, { location: loc('?nomad=1'), localStorage: store(), navigator: ELECTRON, window: {} });
  ok('G5 the desktop app (Electron) waits: ?nomad=1 does nothing there', d.on === false && !(d.ls && d.ls._m.has('wrizo-nomad')));
  const e = await gate(gateSrc, { location: loc('?nomad=0'), localStorage: store({ 'wrizo-nomad': '1' }), navigator: BROWSER, window: {} });
  // PARKED (Dec 16: Nomad is open for everyone, Nick 6:18 pm and Fable 6:20 pm; ?nomad=0 is the way back and is remembered), verbatim:
  //   ok('G6 ?nomad=0 (test-only) clears it', e.on === false && !(e.ls && e.ls._m.has('wrizo-nomad')));
  ok('G6 ?nomad=0 turns it off on this device and remembers that', e.on === false && !!e.ls && e.ls._m.get('wrizo-nomad') === '0');
  const e2 = await gate(gateSrc, { location: loc(''), localStorage: store({ 'wrizo-nomad': '0' }), navigator: BROWSER, window: {} });
  ok('G6b ...a later load with no query stays off', e2.on === false);
  const f = await gate(gateSrc, {});
  ok('G7 no window, no location: a plain off, never a throw (a Node read of the source)', f.on === false && !f.threw, JSON.stringify(f.threw ?? f.on));
} else for (const n of ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7']) ok(`${n} (needs store/nomadGate.ts)`, false);

// ================= T: THE THEME SEAM =================
const themeSrc = read('store/theme.ts');
ok('T1 ThemeId names nomad, and the other three are still there', !!themeSrc && /export type ThemeId = [^;]*'plateau'[^;]*'flux'[^;]*'machina'[^;]*'nomad'/.test(themeSrc));
const regLine = themeSrc && /function isRegistered[\s\S]*?\n}/.exec(themeSrc);
const registered = (themeSrc && /const REGISTERED[^=]*= *\[([^\]]*)\]/.exec(themeSrc)) || null;
ok('T2 isRegistered takes nomad only through the gate; REGISTERED lists no nomad', !!regLine && /NOMAD_GATE/.test(regLine[0]) && !!registered && !/nomad/.test(registered[1]) && /'plateau'.*'flux'.*'machina'/.test(registered[1]));
const loadFn = themeSrc && /function load\(\): ThemeId \{[\s\S]*?\n\}/.exec(themeSrc);
ok('T3 load() never writes the stored id (a stored nomad on an ungated device reads as Arbor and is kept)', !!loadFn && !/setItem|removeItem/.test(loadFn[0]) && /isRegistered\(raw\) \? raw : DEFAULT/.test(loadFn[0]));

// ================= S + C: THE STYLESHEET =================
const css = read('styles/nomad-v1.css');
ok('S0 premise: styles/nomad-v1.css exists', css !== null);
// a selector list splits at its TOP-LEVEL commas only (an :is(a, b) keeps its own)
const splitList = (sel) => { const out = []; let depth = 0, cur = ''; for (const ch of sel) { if (ch === '(' || ch === '[') depth++; if (ch === ')' || ch === ']') depth--; if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out.filter(Boolean); };
const checkScope = (text) => { const bad = []; for (const r of parseRules(text)) { if (r.at) continue; for (const s of splitList(r.sel)) if (!s.startsWith(SCOPE)) bad.push(s.slice(0, 60)); } return bad; };
// PARKED, NOT DELETED (NOMAD N2 mend J, Dec 22: a scrollbar part's transparent border draws nothing; it spaces Nomad's 2 px bar line in its thumb, Fable's 9:23 pm item 1). As it stood:
//>const checkBoxes = (text) => { const bad = []; for (const r of parseRules(text)) { if (r.at) continue; const focus = /:focus-visible/.test(r.sel); for (const m of r.body.matchAll(/(^|;)\s*(border(?!-radius)[\w-]*|box-shadow|outline[\w-]*)\s*:\s*([^;]+)/g)) { const prop = m[2], val = m[3].trim(); if (/^(0|none|transparent|0 0 0 0.*)$/.test(val) || /^(0|none)\b/.test(val)) continue; if (prop.startsWith('outline') && focus) continue; bad.push(`${r.sel.slice(0, 40)} { ${prop}: ${val} }`); } } return bad; };
const checkBoxes = (text) => { const bad = []; for (const r of parseRules(text)) { if (r.at) continue; const focus = /:focus-visible/.test(r.sel); for (const m of r.body.matchAll(/(^|;)\s*(border(?!-radius)[\w-]*|box-shadow|outline[\w-]*)\s*:\s*([^;]+)/g)) { const prop = m[2], val = m[3].trim(); if (/^(0|none|transparent|0 0 0 0.*)$/.test(val) || /^(0|none)\b/.test(val)) continue; if (prop.startsWith('outline') && focus) continue; if (/::-webkit-scrollbar/.test(r.sel) && prop.startsWith('border') && /^\d+(\.\d+)?px solid transparent$/.test(val)) continue; bad.push(`${r.sel.slice(0, 40)} { ${prop}: ${val} }`); } } return bad; };
const ORANGE = /#ff9800|var\(--brass\)|var\(--choice\)/i;
const ACTIVE = /nomad-join|nomad-leg|caret|:active|aria-expanded|\.on\b|aria-pressed|aria-checked|aria-selected|data-active|\.active|data-on\b|aria-current|:focus-visible/;
const checkOrange = (text) => { const bad = []; for (const r of parseRules(text)) { if (r.at) continue; const body = r.body.replace(/--[\w-]+\s*:[^;]*;?/g, ''); if (!ORANGE.test(body)) continue; if (!ACTIVE.test(r.sel) && !/caret-color\s*:/.test(body)) bad.push(r.sel.slice(0, 60)); } return bad; };
if (css !== null) {
  const sc = checkScope(css);
  ok('S1 every rule is under :root[data-nomad][data-theme=\'nomad\'] (no other theme reads a line)', sc.length === 0, sc.join(' | '));
  const bx = checkBoxes(css);
  ok('S2 no boxes, no borders, no shadows (only none/0/transparent; a focus ring only on :focus-visible)', bx.length === 0, bx.join(' | '));
  const og = checkOrange(css);
  ok('S3 orange only on the caret and a chosen/active mark', og.length === 0, og.join(' | '));
  // PARKED (S3b, Dec 3), verbatim: ok('S4 ...', parseRules(css).some((r) => !r.at && /\.mode-page\b/.test(r.sel) && /background\s*:\s*(none|transparent)/.test(r.body) ) && /nomad-calm/.test(css));
  // SUCCESSOR: the calm is its own patch behind her writing column (nomad/CalmPatch.tsx), no longer .mode-page's background, which spans nearly the screen
// PARKED, NOT DELETED (NOMAD, Dec 18; Fable, Dec 17, 10:32 pm, item 3g: the page is a sheet, #1E0B0D by night and #FDFCF5 by day, and the calm patch is not mounted). The old lines, verbatim, then the successor.
//>    ok('S4 the page has no paper: .mode-page is transparent over the ground, and a calm of the ground\'s own colour sits behind her words',
//>      parseRules(css).some((r) => !r.at && /\.mode-page\b/.test(r.sel) && /background\s*:\s*(none|transparent)/.test(r.body)) && parseRules(css).some((r) => !r.at && /\.nomad-calm\b/.test(r.sel) && /background\s*:\s*var\(--nomad-ground\)/.test(r.body)));
  ok('S4b the page is a sheet: .mode-page paints --nomad-sheet, #1E0B0D by night and #FDFCF5 by day [item 3g successor]',
    parseRules(css).some((r) => !r.at && /\.mode-page$/.test(r.sel.trim()) && /background\s*:[^;]*var\(--nomad-sheet\)/.test(r.body)) && /--nomad-sheet\s*:\s*#1E0B0D/i.test(css) && /--nomad-sheet\s*:\s*#FDFCF5/i.test(css));
  // S5: found by the first frames (Dec 2): the editor drew the Free Write pen's walnut (#1A0F06) at night, black on the ground. Her words must take the ink token, in both rooms.
  const wordsInk = (text) => parseRules(text).some((r) => !r.at && splitList(r.sel).some((s) => /\.forward-only-editor$/.test(s) && s.startsWith(SCOPE) && !/caret/.test(s)) && /(^|;)\s*color\s*:\s*var\(--ink-on-paper\)/.test(r.body));
  ok('S5 her words take the ink token in both rooms (the editor\'s own pen colour is walnut, black on the night ground)', wordsInk(css));
  ok('MUT8 the stylesheet without that rule turns S5 red', !wordsInk(css.replace(/\.mode-page \.forward-only-editor\{ color:var\(--ink-on-paper\); \}/, '')));
  // S6: the pen's own colour is set INLINE by ModeStage.effectivePenInk, which a stylesheet rule cannot beat; Nomad must name it there (the first frames, Dec 2)
  const ms = read('components/ModeStage.tsx') ?? '';
  const penFn = /function effectivePenInk[\s\S]*?\n\}/.exec(ms);
  const penOk = (fn) => /theme === 'nomad'[\s\S]*?ink === PEN_DEFAULT_INK\) return 'var\(--ink-on-paper\)'/.test(fn);
  ok('S6 the pen\'s default ink becomes the page\'s ink in Nomad (ModeStage.effectivePenInk has a nomad branch)', !!penFn && penOk(penFn[0]));
  ok('MUT9 effectivePenInk without that branch turns S6 red', !!penFn && !penOk(penFn[0].replace(/theme === 'nomad'/g, "theme === 'x'")));
  // S7: found by the latency run (Dec 2): the ember's 7.5 s breath kept a frame running under her keys, +5 ms a letter and +9 ms a Space against Machina on the same build. The brief's law: what Nomad draws
  // sleeps while she types. The glow stays lit; its breath (and the day crystals' glint) holds while <html data-wz-writing> is on, and the breathing layer is the compositor's own.
  const sleeps = (text, part) => parseRules(text).some((r) => !r.at && splitList(r.sel).some((s) => s.startsWith(SCOPE + "[data-wz-writing='true']") && s.includes(part)) && /animation-play-state\s*:\s*paused/.test(r.body));
  const layered = (text) => parseRules(text).some((r) => !r.at && /\.nomad-ember$/.test(r.sel.trim()) && /will-change\s*:\s*opacity/.test(r.body));
  // PARKED (Dec 3), verbatim: ok('S7 ...', sleeps(css, '.nomad-ember') && sleeps(css, '.nomad-door') && layered(css));
  // SUCCESSOR: the ember holds its breath; the crystals lose their animation outright (latency run, Dec 3: up to 80 paused crystals still cost the day room +10 ms a Space)
  const dropped = (text) => parseRules(text).some((r) => !r.at && splitList(r.sel).some((s) => s.startsWith(SCOPE + "[data-wz-writing='true']") && s.includes('.nomad-door')) && /(^|;)\s*animation\s*:\s*none/.test(r.body));
  ok('S7 the ember sleeps while she types, the crystals drop their glint, and the breathing layer is its own', sleeps(css, '.nomad-ember') && dropped(css) && layered(css));
  ok('MUT10 a sheet that lets them run under her keys turns S7 red', !sleeps(css.replace(/animation-play-state:\s*paused/g, 'animation-play-state: running'), '.nomad-ember'));
  // S8: the S1 brief, missed until the frames: "No progress picture yet: the count line only." The track and the metric word are not drawn in Nomad; the count line stays (S3 brings the sky and the walk).
  const gone = (text, part) => parseRules(text).some((r) => !r.at && splitList(r.sel).some((s) => s.startsWith(SCOPE) && s.endsWith(part)) && /display\s*:\s*none/.test(r.body));
  ok('S8 no progress picture in Nomad: the track and the metric word are not drawn, the count line stays', gone(css, '.mode-ptrack') && gone(css, '.mode-pmetric > span:last-child') && !gone(css, '.mode-pmeta'));
  ok('MUT11 a sheet that draws the track turns S8 red', !gone(css.replace(/\.mode-ptrack/g, '.mode-nothing'), '.mode-ptrack'));
  // S9, S10: found by the live probe (Dec 3): the app's .desk-frame-host painted the panel colour over the whole room, so the horizon and ember were never seen; its goal glow is orange and a progress picture
  const clearHost = (text) => parseRules(text).some((r) => !r.at && splitList(r.sel).some((s) => s.startsWith(SCOPE) && /\.desk-frame-host$/.test(s)) && /background\s*:\s*transparent/.test(r.body));
  ok('S9 nothing of the app\'s covers the room: .desk-frame-host is see-through in Nomad', clearHost(css));
  ok('MUT12 a sheet that leaves the frame opaque turns S9 red', !clearHost(css.replace(/\.desk-frame-host\{ background:transparent/g, '.desk-frame-host{ background:red')));
  ok('S10 the app\'s orange goal glow is not drawn in Nomad', parseRules(css).some((r) => !r.at && splitList(r.sel).some((s) => s.startsWith(SCOPE) && /\.wz-goal-glow$/.test(s)) && /display\s*:\s*none/.test(r.body)));
  // S11: the page's own scrollbar came out solid in the muted ink, the brightest thing beside the stars (seen once the room was visible, Dec 3)
  // PARKED (Dec 3, S3c), verbatim: ok('S11 the page\'s scrollbar is quiet: its thumb is a thin mix of the muted ink, not the ink itself', parseRules(css).some((r) => !r.at && splitList(r.sel).some((s) => s.startsWith(SCOPE) && /\.mode-scroll$/.test(s)) && /--wz-sb-thumb\s*:\s*color-mix\(in srgb, var\(--text-low\) 28%, transparent\)/.test(r.body)));
  // SUCCESSOR: at rest the thumb is not drawn at all (Nick's show-on-scroll rule); the thin mix is what shows while she scrolls
  ok('S11 the page\'s scrollbar, when it shows, is a thin mix of the muted ink, not the ink itself', parseRules(css).some((r) => !r.at && splitList(r.sel).some((s) => s.startsWith(SCOPE) && /\.mode-scroll\[data-arbor2-sb='on'\]$/.test(s)) && /--wz-sb-thumb\s*:\s*color-mix\(in srgb, var\(--text-low\) 28%, transparent\)/.test(r.body)));
  const t = tokens(css);
  for (const room of ['night', 'day']) {
    const T = t[room], g = T['--ink-950'];
    const need = ['--ink-950', '--ink-on-paper', '--text-hi', '--text-mid', '--text-low', '--ink-on-paper-low', '--nomad-mark', '--signal-live', '--nomad-faint', '--nomad-dim'];
    const have = need.every((k) => HEX.test(T[k] ?? ''));
    ok(`C0 ${room}: the ground, her ink, the labels, the mark and the faint and dim tones are all plain hex in the sheet`, have, need.filter((k) => !HEX.test(T[k] ?? '')).join(','));
    if (!have) { ok(`C1 ${room}: her words >= 13.9:1`, false); ok(`C2 ${room}: labels >= 4.5:1`, false); ok(`C3 ${room}: marks >= 3:1`, false); ok(`C4 ${room}: text is ink or muted only`, false); continue; }
    const words = ratio(T['--ink-on-paper'], g);
    ok(`C1 ${room}: her words >= 13.9:1 on the ground`, words >= 13.9, words.toFixed(2));
    const labels = ['--text-hi', '--text-mid', '--text-low', '--ink-on-paper-low'].map((k) => [k, ratio(T[k], g)]);
    ok(`C2 ${room}: every label >= 4.5:1`, labels.every(([, r]) => r >= 4.5), labels.map(([k, r]) => `${k} ${r.toFixed(2)}`).join(' '));
    const marks = ['--nomad-mark', '--signal-live'].map((k) => [k, ratio(T[k], g)]);
    ok(`C3 ${room}: marks >= 3:1`, marks.every(([, r]) => r >= 3), marks.map(([k, r]) => `${k} ${r.toFixed(2)}`).join(' '));
    const textOk = ['--text-hi', '--text-mid', '--text-low', '--ink-on-paper', '--ink-on-paper-low'].every((k) => [T['--ink-on-paper'], T['--text-hi'], T['--text-mid']].map((x) => x.toLowerCase()).includes(T[k].toLowerCase()) && T[k].toLowerCase() !== T['--nomad-faint'].toLowerCase() && T[k].toLowerCase() !== T['--nomad-dim'].toLowerCase());
    ok(`C4 ${room}: text is ink or muted only, never faint or dim`, textOk);
  }
  const dk = t.day['--nomad-choice-keyline'];
  ok('C5 by day, orange alone is under 3:1 on the sand, so the choice carries an ink keyline that holds >= 3:1', !!dk && HEX.test(dk) && ratio(dk, t.day['--ink-950']) >= 3 && ratio('#FF9800', t.day['--ink-950']) < 3, dk ?? 'no --nomad-choice-keyline');
  ok('C6 the ground is the page: --paper is the ground in both rooms', ['night', 'day'].every((r) => { const T = t[r]; return (T['--paper'] ?? '').toLowerCase() === (T['--ink-950'] ?? 'x').toLowerCase(); }));
  // C7 (Fable, Dec 5 3:42 pm: "the faint off-track outline: firm it up"): a Settings switch that is off draws its track in --ink-border-strong, a hairline in Nomad; on the track alone it takes a mark's tone
  const trackTone = (text) => { for (const r of parseRules(text)) { if (r.at || !splitList(r.sel).includes(`${SCOPE} .wz-cascade-switch-track`)) continue; const m = /--ink-border-strong\s*:\s*var\((--nomad-[\w-]+)\)/.exec(r.body); if (m) return m[1]; } return null; };
  const trackHolds = (text) => { const name = trackTone(text), T = tokens(text); return !!name && ['night', 'day'].every((r) => HEX.test(T[r][name] ?? '') && ratio(T[r][name], T[r]['--ink-950']) >= 3); };
  ok('C7 a switch that is off shows its track at 3:1 or more on the ground, in both rooms', trackHolds(css), String(trackTone(css)));
  ok('MUT13 a track in the faint tone turns C7 red', !trackHolds(`${css}`.replace(/--ink-border-strong:var\(--nomad-mark\)/, '--ink-border-strong:var(--nomad-faint)')));
} else for (const n of ['S1', 'S2', 'S3', 'S4', 'C0', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7']) ok(`${n} (needs styles/nomad-v1.css)`, false);

// ================= H: THE HORIZON =================
const TK = css !== null ? tokens(css) : null;
const horizonSrc = read('nomad/horizon.ts');
ok('H0 premise: nomad/horizon.ts exists', horizonSrc !== null);
if (horizonSrc !== null) {
  const hz = (await withEnv({}, horizonSrc)).mod;
  const col = (room, min) => hz.horizonColor(room, min);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [dr, dg, db] = rgb(col('night', 19 * 60));
  const [mr, mg, mb] = rgb(col('night', 0));
  const [vr, vg, vb] = rgb(col('night', 4 * 60 + 30));
  ok('H1 night: red-orange at dusk, deep red at midnight, violet before dawn', dr > dg + 40 && dr > db + 40 && mr > mg + 15 && mr > mb + 15 && lum(col('night', 0)) < lum(col('night', 19 * 60)) && vb > vg + 25 && vr > vg);
  const [pr, pg, pb] = rgb(col('day', 6 * 60 + 30));
  const [nr, ng, nb] = rgb(col('day', 12 * 60));
  const [ar, ag, ab] = rgb(col('day', 17 * 60));
  ok('H2 day: peach at dawn, pale at noon, amber late', pr > pb + 30 && pr >= 200 && nr >= 215 && ng >= 205 && nb >= 170 && Math.abs(nr - ng) < 30 && ar > ab + 50 && ar >= 190 && lum(col('day', 12 * 60)) > lum(col('day', 17 * 60)));
  let near = 1e9;
  for (const room of ['night', 'day']) for (let m = 0; m < 1440; m += 5) { const [r, g, b] = rgb(col(room, m)); near = Math.min(near, Math.hypot(r - 255, g - 152, b - 0)); }
  ok('H3 the horizon never reaches brass #FF9800 (every colour at least 60 away in RGB, any minute, either room)', near >= 60, near.toFixed(1));
  // PARKED, NOT DELETED (round 2, N1a: Nick, Dec 18, note A, "very low in dark mode, very high in light mode"; ruled Dec 19, 12:54 pm):
//>  ok('H4 low by night, high by day (the horizon\'s height, as a fraction of the screen from the bottom)', hz.horizonHeight('night') < 0.34 && hz.horizonHeight('day') > 0.5 && hz.horizonHeight('day') < 0.75);
  ok('H4b round 2: very low by night (nine-tenths down), very high by day (14% down) [N1a successor]', Math.abs(hz.horizonHeight('night') - 0.10) < 0.005 && Math.abs(hz.horizonHeight('day') - 0.86) < 0.005);
  let step = 0;
  for (const room of ['night', 'day']) for (let m = 0; m < 1440; m++) { const a = rgb(col(room, m)), b = rgb(col(room, (m + 1) % 1440)); step = Math.max(step, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  ok('H5 it changes slowly: no colour moves more than 6 RGB units in a minute (a ~20 minute crossfade at the quickest)', step <= 6, step.toFixed(2));
  // H6: the labels must hold 4.5:1 and the marks 3:1 on the worst place the horizon or the ember can lie behind them, every 15 minutes of the day, both rooms
  if (TK) for (const [room, key] of [['night', 'night'], ['day', 'day']]) {
    const T = TK[key], g = T['--ink-950'];
    const mixHex = (f, b, a) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(f.slice(i, i + 2), 16) * a + parseInt(b.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, '0')).join('');
    const ha = parseFloat(T['--nomad-horizon-alpha']), ea = parseFloat(T['--nomad-ember-alpha']);
    let lab = 99, mark = 99;
    const beds = [mixHex(T['--nomad-ember-color'] ?? '#000000', g, ea)];
    for (let m = 0; m < 1440; m += 15) beds.push(mixHex(hz.horizonColor(room, m), g, ha));
    for (const bed of beds) { for (const k of ['--text-hi', '--text-mid', '--text-low', '--ink-on-paper-low']) lab = Math.min(lab, ratio(T[k], bed)); mark = Math.min(mark, ratio(T['--nomad-mark'], bed)); }
    ok(`H6 ${room}: labels >= 4.5:1 and the mark >= 3:1 on the worst horizon or ember behind them`, lab >= 4.5 && mark >= 3, `labels ${lab.toFixed(2)} mark ${mark.toFixed(2)}`);
  }
} else for (const n of ['H1', 'H2', 'H3', 'H4', 'H5']) ok(`${n} (needs nomad/horizon.ts)`, false);

// ================= P, R: TYPING PATH, REDUCED MOTION =================
const nomadFiles = (() => { try { return fs.readdirSync(path.join(SRC, 'nomad')).filter((f) => /\.(ts|tsx)$/.test(f)); } catch { return []; } })();
const typingBad = (files) => { const bad = []; for (const [name, text] of files) { const t = text.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''); if (/requestAnimationFrame|requestIdleCallback/.test(t)) bad.push(`${name}: frame loop`); if (/['"](keydown|keyup|keypress|input|beforeinput|compositionupdate)['"]/.test(t)) bad.push(`${name}: key or input listener`); if (/\bonKey\w*=|\bonInput=/.test(t)) bad.push(`${name}: key handler`); } return bad; };
// keys.ts holds the ONE key listener (Ctrl+[ and Ctrl+]); nomad-s2.mjs K3-K4 hold it to an early return and to one listener. Every other file is read here.
// PARKED, NOT DELETED (NOMAD, Dec 26: the one floating sign, nomad/OneSign.tsx, has a key handler on itself, for the hand that is on it; P2b holds it to that):
//> const files = nomadFiles.filter((f) => f !== 'keys.ts').map((f) => [f, read('nomad/' + f)]);
// (NOMAD, Dec 30: the circles of a pinned Project, nomad/PinCircles.tsx, have two: one on the pin itself, one on the circles. Both are heard only while the hand is on them; that they are on nothing wider is asked right here.)
//> const files = nomadFiles.filter((f) => f !== 'keys.ts').map((f) => [f, f === 'OneSign.tsx' ? read('nomad/' + f).replace(' onKeyDown={walk}', '') : read('nomad/' + f)]);
// (Fable, Dec 31: the menus are sand, nomad/sand.ts (Nick, Dec 30, 10:48 pm). It draws frames only while grains fly, from blow() alone, and stops itself; P2c holds it to that. It listens for no key.)
// SUCCESSOR (FIX, Jan 2: moving between the Front and Back menus swaps them with no sand (Nick, Jan 1, 5:43 pm): the menu that takes the other’s place has its heap read after one frame, once, not a loop). The old line:
//> const files = nomadFiles.filter((f) => f !== 'keys.ts').map((f) => [f, f === 'sand.ts' ? read('nomad/' + f).replaceAll('raf = requestAnimationFrame(frame);', '').replace('  requestAnimationFrame(() => { if (gone(el)) return;', '') : f === 'OneSign.tsx' ? read('nomad/' + f).replace(' onKeyDown={walk}', '') : f === 'PinCircles.tsx' ? read('nomad/' + f).replace(' onKeyDown={walk}', '').replace("const el = button(); if (!el) return undefined;", 'OWN').replace(/OWN([\s\S]*?)el\.addEventListener\('keydown', key\);([\s\S]*?)el\.removeEventListener\('keydown', key\);/, '$1$2') : read('nomad/' + f)]);
const files = nomadFiles.filter((f) => f !== 'keys.ts').map((f) => [f, f === 'sand.ts' ? read('nomad/' + f).replaceAll('raf = requestAnimationFrame(frame);', '').replace('  requestAnimationFrame(() => { if (gone(el)) return;', '').replace('requestAnimationFrame(() => { const k = standing.get(el); if (k && !gone(el)) k.heap = heapOf(el); });', '') : f === 'OneSign.tsx' ? read('nomad/' + f).replace(' onKeyDown={walk}', '') : f === 'PinCircles.tsx' ? read('nomad/' + f).replace(' onKeyDown={walk}', '').replace("const el = button(); if (!el) return undefined;", 'OWN').replace(/OWN([\s\S]*?)el\.addEventListener\('keydown', key\);([\s\S]*?)el\.removeEventListener\('keydown', key\);/, '$1$2') : read('nomad/' + f)]);
ok('P1 src/nomad exists and is built (premise)', nomadFiles.length >= 4, nomadFiles.join(','));
ok('P2 nothing Nomad draws is on the typing path: no frame loop, no key or input listener in src/nomad', files.length > 0 && typingBad(files).length === 0, typingBad(files).join(' | '));
{ const one = read('nomad/OneSign.tsx'), bare = one.replace(/\/\/.*$/gm, ''); ok('P2b the floating sign: its one key handler is on its own box, and it listens for no key on the document or the window', (bare.match(/onKeyDown=/g) ?? []).length === 1 && /<div ref=\{host\} className="nomad-one[^>]*onKeyDown=\{walk\}/.test(bare) && !/addEventListener\(\s*['"]key/.test(bare)); }
// SUCCESSOR (FIX, Jan 2: moving between the Front and Back menus swaps them with no sand (Nick, Jan 1, 5:43 pm): the menu that takes the other’s place has its heap read after one frame, once, not a loop). The old line:
//> { const bare = read('nomad/sand.ts').replace(/\/\/.*$/gm, ''), run = bare.slice(bare.indexOf('function frame('), bare.indexOf('function blow(')), blow = bare.slice(bare.indexOf('function blow('), bare.indexOf('interface Kept')); ok('P2c the menus\' sand: its frames begin where a menu blows and nowhere else, end themselves with the last grain, and none runs while nothing blows', (bare.match(/requestAnimationFrame/g) ?? []).length === 3 && /if \(!gusts\.length\) \{ c\.remove\(\); sheet = null; raf = 0; return; \}/.test(run) && /if \(!raf\) raf = requestAnimationFrame\(frame\);/.test(blow) && /if \(!heap \|\| still\(\)\) return;/.test(blow)); }
{ const bare = read('nomad/sand.ts').replace(/\/\/.*$/gm, ''), run = bare.slice(bare.indexOf('function frame('), bare.indexOf('function blow(')), blow = bare.slice(bare.indexOf('function blow('), bare.indexOf('interface Kept')); ok('P2c the menus\' sand: its frames begin where a menu blows and nowhere else, end themselves with the last grain, and none runs while nothing blows', (bare.match(/requestAnimationFrame/g) ?? []).length === 4 && bare.includes('requestAnimationFrame(() => { const k = standing.get(el); if (k && !gone(el)) k.heap = heapOf(el); });') && /if \(!gusts\.length\) \{ c\.remove\(\); sheet = null; raf = 0; return; \}/.test(run) && /if \(!raf\) raf = requestAnimationFrame\(frame\);/.test(blow) && /if \(!heap \|\| still\(\)\) return;/.test(blow)); }
const mountSrc = read('nomad/mount.tsx');
ok('R1 the mount reads reduced motion (the horizon moves only when she opens a Page) and Distraction Free (it holds still)', !!mountSrc && /prefersReducedMotion/.test(mountSrc) && /distractionFree/.test(mountSrc) && /hashchange/.test(mountSrc));

// ================= D: THE LAND'S DEPTH (sky spec §0b: "Faint dune lines crowd together toward the horizon"; "a faint band of the galaxy crosses the sky") =================
const landSrc = read('nomad/land.ts');
ok('D0 premise: nomad/land.ts exists', landSrc !== null);
const landOf = async (src) => { const r = await withEnv({}, src); return r.mod ? r.mod.landSvg(0.62, 0.26) : ''; };
const groupOf = (svg, cls) => new RegExp(`<g class="${cls}"[^>]*>([\\s\\S]*?)</g>`).exec(svg)?.[1] ?? '';
const pointsOf = (d) => [...d.matchAll(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const pathsOf = (g) => [...g.matchAll(/<path [^>]*\bd="([^"]+)"/g)].map((m) => pointsOf(m[1]));
// by day, in a 1000 x 1000 picture the high horizon stands at 380: eight lines or more, all in the sand, spanning it, each gap to the next wider than the one before
const crowds = (svg) => {
  const lines = pathsOf(groupOf(svg, 'nomad-dunes'));
  if (lines.length < 8) return false;
  const at = lines.map((p) => p.reduce((s, [, y]) => s + y, 0) / p.length).sort((a, b) => a - b);
  const gaps = at.slice(1).map((y, i) => y - at[i]);
  return lines.every((p) => p.length > 8 && p.every(([, y]) => y > 380 && y <= 1000) && Math.max(...p.map(([x]) => x)) - Math.min(...p.map(([x]) => x)) >= 600)
    && gaps.every((g, i) => g > 0 && (i === 0 || g > gaps[i - 1]));
};
// ROUND 2: the day's dune group holds the five bands' crests: five lines, all below the horizon (380 here), each spanning the picture, the gap to the next wider than the one before
const fiveCrests = (svg) => {
  const lines = pathsOf(groupOf(svg, 'nomad-dunes'));
  if (lines.length !== 5) return false;
  const at = lines.map((p) => p.reduce((s, [, y]) => s + y, 0) / p.length);
  const gaps = at.slice(1).map((y, i) => y - at[i]);
  return lines.every((p) => p.length > 8 && p.every(([, y]) => y > 380 && y <= 1000) && Math.max(...p.map(([x]) => x)) - Math.min(...p.map(([x]) => x)) >= 1000)
    && gaps.every((g, i) => g > 0 && (i === 0 || g > gaps[i - 1]));
};
// by night the low horizon stands at 740: the band's dust all above it, from one side to the other, rising as it goes
const crosses = (svg) => {
  const g = groupOf(svg, 'nomad-galaxy');
  const dust = [...g.matchAll(/M\s*(-?[\d.]+)[ ,](-?[\d.]+)\s*h0/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const mean = (a) => a.reduce((s, [, y]) => s + y, 0) / a.length;
  const left = dust.filter(([x]) => x < 250), right = dust.filter(([x]) => x > 750);
  return dust.length >= 150 && dust.every(([, y]) => y < 740) && left.length > 20 && right.length > 20 && mean(left) - mean(right) >= 200;
};
{
  const a = landSrc === null ? '' : await landOf(landSrc), b = landSrc === null ? '' : await landOf(landSrc);
  ok('D1 the land is the same picture every time it is drawn (no chance in it)', a.length > 0 && a === b && !/Math\.random|Date\./.test(landSrc));
  // PARKED, NOT DELETED (round 2, N1a: the day's dune lines are now the five bands' lit crests, nomad-n1-grounds.mjs G4):
//>  ok('D2 by day, dune lines crowd together toward the high horizon, all of them on the sand', crowds(a));
  ok('D2b by day, five crest lines lie on the sand, each across the whole picture, the gaps between them widening toward her [N1a successor]', fiveCrests(a));
  ok('D3 by night, a band of dust crosses the whole sky above the low horizon', crosses(a));
  const rules = css === null ? [] : parseRules(css);
  const has = (sel, re) => rules.some((r) => !r.at && splitList(r.sel).includes(sel) && re.test(r.body));
  const quiet = (text) => !parseRules(text).some((r) => /\.nomad-(land|dunes|galaxy|dust)/.test(r.sel) && /(^|;)\s*(animation|transition)[\w-]*\s*:/.test(r.body));
  ok('D4 each room draws its own: the dunes by day only, the galaxy by night only', has(`${SCOPE} .nomad-dunes`, /display\s*:\s*none/) && has(`${DAY_SEL} .nomad-dunes`, /display\s*:\s*inline/) && has(`${DAY_SEL} .nomad-galaxy`, /display\s*:\s*none/));
  ok('D5 the land is still, on a layer of its own: no animation or transition on it', css !== null && quiet(css) && has(`${SCOPE} #nomad-room svg.nomad-land`, /will-change\s*:\s*transform/));
  ok('D6 the mount lays the land in the room, under the ember', !!read('nomad/mount.tsx') && /class="nomad-horizon"><\/div>'\s*\+\s*landSvg\(horizonHeight\('day'\), horizonHeight\('night'\)\)\s*\+\s*'<div class="nomad-ember">/.test(read('nomad/mount.tsx')));
  // the room's layer stays in the document when she leaves Nomad, where no rule of its sheet applies: a picture with no size of its own shows nothing there
  const unsized = (svg) => /^<svg class="nomad-land" width="0" height="0" /.test(svg);
  ok('D8 away from Nomad the land is nothing: it carries no size of its own', unsized(a));
  ok('MUT17 a land with its own size turns D8 red', !unsized(a.replace(' width="0" height="0"', '')));
  // the labels hold 4.5:1 and the mark 3:1 where a dune line or the galaxy's brightest middle lies behind them; the dust is fainter than any door (.62)
  const num = (sel, prop) => { for (const r of rules) if (!r.at && splitList(r.sel).includes(sel)) { const m = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([\\d.]+)`).exec(r.body); if (m) return Number(m[1]); } return NaN; };
  const duneA = num(`${SCOPE} .nomad-dunes path`, 'stroke-opacity'), glowA = num(`${SCOPE} .nomad-galaxy-mid`, 'stop-opacity'), dustA = num(`${SCOPE} .nomad-dust`, 'stroke-opacity');
  const T = css === null ? null : tokens(css);
  const over = (f, bg, al) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(f.slice(i, i + 2), 16) * al + parseInt(bg.slice(i, i + 2), 16) * (1 - al)).toString(16).padStart(2, '0')).join('');
  const holds = (room, al) => { const R = T[room], bed = over(R['--ink-on-paper'], R['--ink-950'], al); return ['--text-hi', '--text-mid', '--text-low', '--ink-on-paper-low'].every((k) => ratio(R[k], bed) >= 4.5) && ratio(R['--nomad-mark'], bed) >= 3; };
  // PARKED, NOT DELETED (round 2, N1a: the dune lines are now lit crests in a solid colour, and the grounds have fills of their own; D7b reads every one of them):
//>  ok('D7 faint: labels still 4.5:1 and the mark 3:1 over a dune line or the galaxy, and its dust far fainter than a door', !!T && duneA > 0.04 && duneA <= 0.18 && glowA > 0.02 && glowA <= 0.1 && dustA > 0.1 && dustA <= 0.35 && holds('day', duneA) && holds('night', glowA), JSON.stringify({ duneA, glowA, dustA }));
  // ROUND 2: every colour the grounds lay behind her labels and the mark: by day the plain, the mesas, both band tones, the crests and the path; by night both ridge fills and the galaxy's lift
  const fillOf = (sel, prop) => { for (const r of rules) if (!r.at && splitList(r.sel).includes(sel)) { const m = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*(#[0-9a-fA-F]{6})`).exec(r.body); if (m) return m[1].toUpperCase(); } return null; };
  const beds = { day: [['plain', fillOf(`${SCOPE} .nomad-plain`, 'fill')], ['mesa', fillOf(`${SCOPE} .nomad-mesa`, 'fill')], ['sand', fillOf(`${SCOPE} .nomad-band-sand`, 'fill')], ['clay', fillOf(`${SCOPE} .nomad-band-clay`, 'fill')], ['crest', fillOf(`${SCOPE} .nomad-dunes path`, 'stroke')], ['path', fillOf(`${SCOPE} .nomad-path-core`, 'stroke')]],
    night: [['ridge far', fillOf(`${SCOPE} .nomad-ridge-far`, 'fill')], ['ridge near', fillOf(`${SCOPE} .nomad-ridge-near`, 'fill')]] };
  const holdsOn = (room, bed) => { const R = T[room]; return ['--text-hi', '--text-mid', '--text-low', '--ink-on-paper-low'].every((k) => ratio(R[k], bed) >= 4.5) && ratio(R['--nomad-mark'], bed) >= 3; };
  const bedsOk = !!T && ['day', 'night'].every((room) => beds[room].every(([, c]) => !!c && holdsOn(room, c)));
  ok('D7b labels 4.5:1 and the mark 3:1 over every colour the grounds lay (plain, mesas, both bands, the crests, the path; both night ridges) and over the galaxy\'s lift; its dust far fainter than a door [N1a successor]', bedsOk && glowA > 0.02 && glowA <= 0.1 && dustA > 0.1 && dustA <= 0.35 && holds('night', glowA), JSON.stringify({ beds, glowA, dustA }));
  ok('MUT14 evenly spaced dunes turn D2 red', !crowds(a.replace(/<g class="nomad-dunes"[\s\S]*?<\/g>/, `<g class="nomad-dunes">${Array.from({ length: 10 }, (_, i) => `<path d="${Array.from({ length: 12 }, (__, j) => `${j ? 'L' : 'M'}${j * 90} ${420 + i * 50}`).join(' ')}"/>`).join('')}</g>`)));
  ok('MUT15 a band that lies flat turns D3 red', !crosses(a.replace(/M\s*(-?[\d.]+)[ ,](-?[\d.]+)\s*h0/g, 'M$1 300h0')));
  ok('MUT16 a drifting galaxy turns D5 red', css !== null && !quiet(`${css}\n${SCOPE} .nomad-galaxy{ animation:drift 9s infinite; }`));
}

// ================= X: SHARED FILES CHANGE BY ADDING =================
// Every line a shared file loses is named here; the check reads git diff against main. Nothing else may be taken away.
const ALLOW_REMOVED = [
  // each is a line that is re-added whole with Nomad's cell in it (a Record that must name every ThemeId), or the Page row now beside Nomad's Room row
  "export type ThemeId = 'plateau' | 'flux' | 'machina';",
  "return typeof v === 'string' && (REGISTERED as readonly string[]).includes(v);",
  "export const REORG_DEFAULT_ON: Record<'machina' | 'plateau' | 'flux', boolean> = { machina: true, plateau: true, flux: true };",
  "const CELL: Record<ThemeId, 'a' | 'f' | 'm'> = { plateau: 'a', flux: 'f', machina: 'm' };",
  'const FILE: Record<ThemeId, string> = { plateau: arborPageTurn, machina: arborPageTurn, flux: fluxLineFeed };',
  "export const TURN_SOUND_DEFAULT: Record<ThemeId, TurnSound> = { plateau: 'on', flux: 'on', machina: 'off' };",
  "export type CustomKey = 'pergolaShadow' | 'leaves' | 'ground' | 'hologram' | 'grid';",
  "export const CUSTOM_THEME: Record<CustomKey, ThemeId> = { pergolaShadow: 'plateau', leaves: 'plateau', ground: 'flux', hologram: 'flux', grid: 'flux' };",
  "const MARKS: Partial<Record<CustomKey, string>> = { pergolaShadow: 'data-tc-no-pergola-shadow', leaves: 'data-tc-no-leaves', grid: 'data-tc-no-grid' };",
  "const THEME_NAME: Record<ThemeId, string> = { plateau: 'Arbor', machina: 'Machina', flux: 'Flux' };",
  "const DF_LIST: Record<ThemeId, DeskTermId> = { plateau: 'themesDfArbor', machina: 'themesDfMachina', flux: 'themesDfFlux' };",
  "{theme === 'plateau' ? <ArborRows t={t} quiet={quiet} /> : theme === 'flux' ? <FluxRows t={t} quiet={quiet} /> : <MachinaRows t={t} quiet={quiet} />}",
  '<PageToneRow page={prefs.page} />',
  // S2a: the drawer registry's import line and the lexicon's last spread each gain one name
  "import { requestOpen, noteClosed, registerDrawer } from '../store/menusDrawers';",
  "import { layOneWords } from './oneWords';",
  'export const MACHINA_OVERRIDES = layOneWords({ ...FLUX, ...MACHINA, ...ARBOR_REORG_OVERRIDES });',
  `<div className="wz-theme-plate" aria-hidden="true">{c.id === 'plateau' ? <ArborPlate /> : <MachinaPlate />}</div>`,
];
let diff = '';
// PARKED 2026-12-02 (Fable, Dec 2 1:08 am: NOMAD S1 added a fourth theme id, nomad, gated to a device that asked; the product is right, the check read the app as it was before it). The line as it stood, verbatim; live successor below:
// try { diff = execFileSync('git', ['diff', '--unified=0', 'origin/main', '--', 'apps/desktop/src'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch { diff = ''; }
// [successor] what S1 itself changed: from the commit it branched on (L28's main) to its own tip, so another lane's changes in a train that carries S1 (TRUST's Arrival.tsx, in L29) are not read as Nomad's
const S1_BASE = '35ab1dac9fb4ec98601b4ad0af8558d6da5bd658', S1_TIP = '105b8bbbc8eaa3656f6b130390bcbc389f4333ec';
try { diff = execFileSync('git', ['diff', '--unified=0', S1_BASE, S1_TIP, '--', 'apps/desktop/src'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch { diff = ''; }
const removed = []; let cur = '';
for (const line of diff.split('\n')) { if (line.startsWith('+++ ')) cur = line.slice(6); else if (line.startsWith('-') && !line.startsWith('--- ')) removed.push([cur, line.slice(1).trim()]); }
const own = (f) => /\/nomad\/|nomad-v1\.css|nomadGate/.test(f);
const stray = removed.filter(([f, l]) => !own(f) && l && !ALLOW_REMOVED.includes(l));
// PARKED 2026-12-02 (Fable, Dec 2 1:08 am: NOMAD S1 added a fourth theme id, nomad, gated to a device that asked; the product is right, the check read the app as it was before it). The line as it stood, verbatim; live successor below:
// ok('X1 the shared files lose only the allow-listed lines (Nomad is added, no other theme\'s cell changes)', stray.length === 0, stray.slice(0, 5).map(([f, l]) => `${f.split('/').pop()}: ${l.slice(0, 70)}`).join(' | '));
// a shallow clone (the browserless job) does not hold S1's commits: there the read is the harness run's, which has the whole history; where the commits are here, an empty diff is a failure, not a pass
const haveCommit = (sha) => { try { execFileSync('git', ['cat-file', '-e', sha + '^{commit}'], { cwd: REPO, stdio: 'ignore' }); return true; } catch { return false; } };
const s1Readable = haveCommit(S1_BASE) && haveCommit(S1_TIP);
ok('X1 [successor] the shared files S1 changed lose only the allow-listed lines (Nomad is added, no other theme\'s cell changes), read from S1\'s own commits, and the diff really was read (where those commits are in this checkout)', !s1Readable || (diff.length > 0 && removed.length > 0 && stray.length === 0), stray.slice(0, 5).map(([f, l]) => `${f.split('/').pop()}: ${l.slice(0, 70)}`).join(' | ') || `removed ${removed.length}${s1Readable ? '' : ' (S1 commits not in this checkout: read by the harness run)'}`);

// ================= MUT: mutants, in memory =================
if (css !== null && gateSrc !== null && themeSrc !== null) {
  const m1 = checkBoxes(css + `\n${SCOPE} .mode-page { border: 1px solid #fff; }`);
  ok('MUT1 a planted border turns S2 red', m1.length > 0);
  const m2 = typingBad([...files, ['planted.ts', 'const f = () => requestAnimationFrame(f);']]);
  ok('MUT2 a planted frame loop turns P2 red', m2.length > 0);
  const gm = await gate(gateSrc.replace(/Electron[^\n]*\n?/g, '\n').replace(/\/Electron\\\/\/\.test\([^)]*\)/g, 'false'), { location: loc('?nomad=1'), localStorage: store(), navigator: ELECTRON, window: {} });
  ok('MUT3 the gate without its Electron guard turns G5 red (it goes on in the desktop app)', gm.on === true || !!gm.threw);
  const tm = tokens(css.replace(/(--ink-on-paper\s*:\s*)#[0-9A-Fa-f]{6}(;[^}]*\[data-nomad-room='light'\])?/g, '$1#333A24$2'));
  ok('MUT4 Foundation\'s day ink #333A24 (10.7:1) turns C1 red', ratio(tm.day['--ink-on-paper'], tm.day['--ink-950']) < 13.9 || !HEX.test(tm.day['--ink-on-paper'] ?? ''));
  const um = themeSrc.replace(/function isRegistered[\s\S]*?\n}/, "function isRegistered(v: unknown): v is ThemeId { return typeof v === 'string'; }");
  ok('MUT5 an isRegistered that ignores the gate turns T2 red', !/NOMAD_GATE/.test(/function isRegistered[\s\S]*?\n}/.exec(um)?.[0] ?? ''));
  const tf = tokens(css + `\n${NIGHT_SEL}{ --text-low: var(--nomad-faint); }`);
  ok('MUT6 a faint text token turns C4 red', ![ '--text-low' ].every((k) => [tf.night['--ink-on-paper'], tf.night['--text-hi'], tf.night['--text-mid']].map((x) => x.toLowerCase()).includes(tf.night[k].toLowerCase()) && tf.night[k].toLowerCase() !== tf.night['--nomad-faint'].toLowerCase()));
  const sm = checkScope(css + '\n.mode-page { color: red; }');
  ok('MUT7 an unscoped rule turns S1 red', sm.length > 0);
} else ok('MUT (needs the stylesheet, the gate and theme.ts)', false);

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S1 VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S1 VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
