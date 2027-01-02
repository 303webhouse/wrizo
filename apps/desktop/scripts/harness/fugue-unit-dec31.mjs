// FUGUE, READ OFF ITS SHEETS (Fable, Dec 31, 2026; Nick, Dec 30, 4:49 pm: "1. Yes." to building it). Browserless.
//   P1  styles/fugue-port.css is what scripts/fugue-css.mjs prints        P2  no rule of Fugue's reaches another look: each stands under [data-fugue], or is one of its own classes, or belongs to its tile
//   P3  its hand: no shadow, no round corner but a whole circle, nothing bolder than 500, no word under 13        P4  what is read has its contrast, by day and by night
//   P5  its marks: each a mask of straight strokes or rings, one stroke for a mode, two for a place, three for a Board's tool, and every one that a sheet asks for is drawn
//   P6  behind its key: off without it, on with ?fugue=1, off again with ?fugue=0        P7  every list keyed by look knows it, so nothing in Fugue falls through to a browser's button
// Run: node scripts/harness/fugue-unit-dec31.mjs (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { generate, OUTPUT } from '../fugue-css.mjs';
const DIR = path.resolve('src', 'styles'), read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8').replace(/\r\n?/g, '\n'), HAND = ['fugue-marks.css', 'fugue-desk.css', 'fugue-panes.css', 'fugue-windows.css', 'fugue-rooms.css', 'fugue-circle.css', 'fugue-splash.css'];
let n = 0, bad = 0; const ok = (what, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
ok('P1 what Fugue takes from the others is what the script prints', read(OUTPUT) === generate(), { lines: read(OUTPUT).split('\n').length });

// every rule of its own hand: [selector, body]
const rules = (css) => { const out = [], s = css.replace(/\/\*[\s\S]*?\*\//g, ''); let i = 0; const walk = (end) => { let from = i; while (i < s.length) { const c = s[i]; if (c === '"' || c === "'") { const q = c; i += 1; while (i < s.length && s[i] !== q) i += s[i] === '\\' ? 2 : 1; i += 1; continue; } if (c === '{') { const sel = s.slice(from, i).trim(); i += 1; if (/^@(media|supports|layer)/.test(sel)) { walk(true); } else { const at = i; let d = 1; while (i < s.length && d) { if (s[i] === '"' || s[i] === "'") { const q = s[i]; i += 1; while (i < s.length && s[i] !== q) i += s[i] === '\\' ? 2 : 1; } else if (s[i] === '{') d += 1; else if (s[i] === '}') d -= 1; i += 1; } out.push([sel, s.slice(at, i - 1).trim()]); } from = i; continue; } if (c === '}' && end) { i += 1; return; } i += 1; } }; walk(false); return out; };
const parts = (sel) => { const out = []; let d = 0, b = ''; for (const c of sel) { if ('(['.includes(c)) d += 1; if (')]'.includes(c)) d -= 1; if (c === ',' && !d) { out.push(b.trim()); b = ''; } else b += c; } if (b.trim()) out.push(b.trim()); return out; };
const all = HAND.flatMap((f) => rules(read(f)).map(([sel, body]) => ({ f, sel, body }))).filter((r) => !r.sel.startsWith('@keyframes') && !r.sel.startsWith('@font-face'));
const OWN = /\[data-fugue\b|^#fugue-|^\.fugue-|^\.wz-fugue-|\.wz-theme-card-fugue|\.wz-fugue-plate|data-splash-theme='volant'/;
const loose = all.flatMap((r) => parts(r.sel).filter((s) => !OWN.test(s)).map((s) => `${r.f}: ${s.slice(0, 90)}`));
ok(`P2 not one of its ${all.length} rules reaches another look`, all.length > 150 && loose.length === 0, loose);
const other = read(OUTPUT).replace(/\/\*[\s\S]*?\*\//g, ''); ok('P2 and none of the rules it takes over does', rules(other).every(([sel]) => parts(sel).every((s) => s.includes('[data-fugue]'))), rules(other).filter(([sel]) => !parts(sel).every((s) => s.includes('[data-fugue]'))).slice(0, 4).map((r) => r[0].slice(0, 90)));

const say = (r, d) => `${r.f} ${r.sel.replace(/:not\(#_\)/g, '').slice(-70)} { ${d.trim()} }`, decls = all.flatMap((r) => r.body.split(/;(?![^(]*\))/).map((d) => [r, d.trim()]).filter(([, d]) => d));
const shadows = decls.filter(([, d]) => /^(box|text)-shadow\s*:/.test(d) && !/:\s*none/.test(d)).map(([r, d]) => say(r, d)); ok('P3 no shadow', shadows.length === 0, shadows);
const round = decls.filter(([, d]) => /^border-radius\s*:/.test(d) && !/:\s*(0|0px|50%)(\s*!important)?$/.test(d)).map(([r, d]) => say(r, d)); ok('P3 no round corner but a whole circle', round.length === 0, round);
const bold = decls.filter(([, d]) => { const w = /^font-weight\s*:\s*(\d+)/.exec(d)?.[1] ?? /^font\s*:\s*(\d{3})\b/.exec(d)?.[1]; return w && Number(w) > 500; }).map(([r, d]) => say(r, d)); ok('P3 nothing bolder than 500', bold.length === 0, bold);
const small = decls.filter(([, d]) => { const m = /^font(?:-size)?\s*:[^;]*?max\((\d+(?:\.\d+)?)px/.exec(d) ?? /^font(?:-size)?\s*:\s*(?:\d{3}\s+)?(\d+(?:\.\d+)?)px/.exec(d); return m && Number(m[1]) > 0 && Number(m[1]) < 13; }).map(([r, d]) => say(r, d)); ok('P3 no word under 13', small.length === 0, small);

const tones = (night) => { const css = read('fugue-desk.css').replace(/\/\*[\s\S]*?\*\//g, ''), day = /:root\[data-fugue\]\{([\s\S]*?)\}/.exec(css)[1], dark = /:root\[data-fugue\]\[data-fugue-room='night'\]\{([\s\S]*?)\}/.exec(css)[1], out = {}; for (const m of (night ? `${day};${dark}` : day).matchAll(/--fg-([a-z-]+)\s*:\s*(#[0-9A-Fa-f]{6})/g)) out[m[1]] = m[2]; return out; };
const lum = (h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0), con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const night of [false, true]) {
  const T = tones(night), grounds = ['room', 'light', 'paper', 'pane'], low = [];
  for (const [ink, least] of [['ink', 7], ['word', 4.5], ['act-word', 4.5], ['mark', 3], ['act', 3]]) for (const g of grounds) { const c = con(T[ink], T[g]); if (c < least) low.push(`${ink} on ${g} ${c.toFixed(2)} < ${least}`); }
  ok(`P4 ${night ? 'by night' : 'by day'}: her words 7 to 1, the app's 4.5, a mark 3, on the room, its light, the Page and a pane`, Object.keys(T).length >= 11 && low.length === 0, { low, T });
}

const marks = Object.fromEntries([...read('fugue-marks.css').matchAll(/--fgm-([a-z]+):url\("data:image\/svg\+xml,([^"]+)"\)/g)].map((m) => [m[1], decodeURIComponent(m[2])])), strokes = (k) => (marks[k]?.match(/M/g) ?? []).length;
const asked = new Set(HAND.filter((f) => f !== 'fugue-marks.css').flatMap((f) => [...read(f).matchAll(/var\(--fgm-([a-z]+)\)/g)].map((m) => m[1]))), missing = [...asked].filter((k) => !marks[k]); ok(`P5 every mark a sheet asks for is drawn (${asked.size})`, asked.size >= 20 && missing.length === 0, missing);
const count = { free: 1, draft: 1, revise: 1, workshop: 1, publish: 4, boards: 2, projects: 2, pages: 2, world: 2, notes: 2, shelf: 2, trash: 2, themes: 2, settings: 2, card: 3, line: 3, hand: 3, picture: 3, apage: 3, preset: 3 };
ok('P5 one stroke is a mode, two a place, three a Board\'s tool, all four at once are Publish', Object.entries(count).every(([k, v]) => strokes(k) === v), Object.keys(count).map((k) => `${k} ${strokes(k)}`)); ok('P5 the menus are one ring, two, three', ['one', 'two', 'three'].every((k, i) => (marks[k]?.match(/<circle/g) ?? []).length === i + 1));

const gate = fs.readFileSync('src/store/fugueGate.ts', 'utf8'), body = gate.slice(gate.indexOf('function read()'), gate.indexOf('/** Fugue is available')).replace(/: boolean/g, '').replace(/\(window as unknown as \{[^}]*\}\)/, 'window') + ' return read();';
const at = (search, kept, { pin = false, agent = 'Chrome' } = {}) => { const box = new Map(kept ? [['wrizo-fugue', kept]] : []); const got = new Function('location', 'localStorage', 'window', 'navigator', `const KEY='wrizo-fugue'; ${body}`)({ search }, { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: (k) => box.delete(k) }, { __wrizoFuguePin: pin }, { userAgent: agent }); return [got, box.get('wrizo-fugue') ?? null]; };
const gates = [at('', null), at('?fugue=1', null), at('', '1'), at('?fugue=0', '1'), at('', '0'), at('?fugue=1', '0'), at('', null, { pin: true }), at('', '1', { pin: true }), at('', null, { agent: 'Electron/30' })];
ok('P6 open to everyone; ?fugue=0 shuts it on this device and is remembered, ?fugue=1 opens it again; the harness holds it shut but where a check asks; not in the desktop app yet', JSON.stringify(gates) === JSON.stringify([[true, null], [true, '1'], [true, '1'], [false, '0'], [false, '0'], [true, '1'], [false, null], [true, '1'], [false, null]]), gates);

// a shared sheet that names all four other looks in one list names Fugue there too
const sheets = fs.readdirSync(DIR).filter((f) => f.endsWith('.css') && !/^(fugue|nomad)-/.test(f)), four = ['machina', 'plateau', 'flux', 'nomad'], left = [];
for (const f of sheets) for (const m of read(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/:is\(((?:\s*\[data-theme=['"][a-z]+['"]\]\s*,?)+)\)/g)) { const names = [...m[1].matchAll(/data-theme=['"]([a-z]+)/g)].map((x) => x[1]); if (four.every((t) => names.includes(t)) && !names.includes('volant')) left.push(`${f}: ${m[0].slice(0, 90)}`); }
ok('P7 where a sheet names the four others together, it names Fugue', left.length === 0, [...new Set(left)].slice(0, 6));
const prof = fs.readFileSync('src/profile/Profile.tsx', 'utf8'), arts = fs.readFileSync('src/profile/look.ts', 'utf8').match(/ARTS: readonly Art\[\] = \[([^\]]*)\]/)?.[1] ?? '';
ok('P8 her profile in Fugue draws her Pages as strokes, a picture of its own that any look may wear', /volant: 'strokes'/.test(prof) && /'strokes'/.test(arts) && /strokes: Strokes/.test(prof) && /export function Strokes\(/.test(fs.readFileSync('src/profile/art.tsx', 'utf8')), arts);
const WANT = 15; console.log(`FUGUE-UNIT-DEC31 VERIFY: ${bad || n !== WANT ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, ${WANT} expected`); process.exitCode = bad || n !== WANT ? 1 : 0;
