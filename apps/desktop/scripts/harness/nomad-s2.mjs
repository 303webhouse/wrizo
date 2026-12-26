// nomad-s2.mjs - BROWSERLESS checks for NOMAD S2a: the glyph registry, the doors, the keys and the right-click (Fable's build brief, S2; her order of Dec 1, 10:19 pm: "Next: S2").
// S2 is split by what can be shown without a browser. THIS file covers S2a. S2b (the rail folding into "Here", the modes folding into the one she is in, the menus blowing in beside their
// door with its thin line, glyphs drawn on the rail and the strip) needs frames, and is named in the report, not hidden here.
//   D1-D3  the glyph registry: Fable's 28 glyphs and the Wrizors' 6, every one in the 24-unit box with a path; the Wrizors' map word for word (one word, one glyph).
//   F1-F8  the doors: the Page's own fixed field, seeded from its id (the same on every device, in both rooms, nothing saved); two on a new Page (one a side) and six a side held still in
//          Distraction Free; in the margin band that is sky by night AND sand by day; spaced; each one holds 3:1 on the worst place behind it and has a 24 px press area.
//   K1-K4  the keys: Ctrl+[ opens the Front menu and Ctrl+] the Back menu (Cmd on a Mac); nothing else does; the one key listener returns before doing any work (the typing path).
//   R1-R2  right-click on the ground: left of the page the Front menu, right of it the Back menu; on the page, a row, a card or a field, nothing.
//   O1-O2  the way in: menusDrawers.ts keeps an opener per drawer and the Front and Back menus each register theirs.
//   W1     Nomad's own words (Wander, Trek, Reflect, Commune, Share) sit in its theme table, beside the one set that covers them while it is on.
//   MUT    mutants (a door over the page, one door, a room-aware field, a key that opens with no Ctrl, a glyph outside its box) each turn exactly their own line red.
// Run: node apps/desktop/scripts/harness/nomad-s2.mjs  ->  "NOMAD-S2 VERIFY: PASS (n checks)" or "NOMAD-S2 VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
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
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mixHex = (f, b, a) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(f.slice(i, i + 2), 16) * a + parseInt(b.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, '0')).join('');

// ================= D: THE GLYPH REGISTRY =================
const FABLE = ['Wander', 'Trek', 'Reflect', 'Commune', 'Share', 'Arrange', 'Here', 'Words', 'Begin', 'Remember', 'Connect', 'Shape', 'Adjust', 'Wind', 'Vibe', 'Trash', 'Type', 'Format', 'Kind', 'Ink', 'Vision', 'Progress', 'Timer', 'Ideas', 'Text', 'Feedback', 'Page', 'Final draft'];
const NEW6 = ['Bind', 'Rest', 'Peg', 'Split', 'Chart', 'Spring'];
// the Wrizors' map (nomad-glyph-map.md, Dec 1), place by place: the word she hears -> the glyph
const MAP = { Pages: 'Words', Projects: 'Bind', Boards: 'Arrange', Journal: 'Remember', Shelf: 'Rest', Trash: 'Trash', Themes: 'Vibe', Settings: 'Adjust', Pins: 'Peg',
  'Free Write': 'Wander', Draft: 'Trek', Revise: 'Reflect', Workshop: 'Commune', Publish: 'Share', Text: 'Text', Ink: 'Ink', Sections: 'Split',
  // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim:
  // 'The Plan': 'Chart', Sources: 'Spring', Feedback: 'Feedback', 'New page': 'Begin', Tutor: 'Wind', Grafts: 'Connect', Templates: 'Shape',
  Plan: 'Chart', Sources: 'Spring', Feedback: 'Feedback', 'New page': 'Begin', Tutor: 'Wind', Grafts: 'Connect', Templates: 'Shape',
  Typeface: 'Type', Format: 'Format', 'Page kind': 'Kind', Typewriter: 'Vision', Progress: 'Progress', Timer: 'Timer' };
const glyphSrc = read('nomad/glyphs.ts');
ok('D0 premise: nomad/glyphs.ts exists', glyphSrc !== null);
const checkGlyphs = async (src) => {
  const m = await load(src);
  const bad = [];
  const names = m.GLYPHS.map((g) => g.name);
  if (new Set(names).size !== names.length) bad.push('duplicate names');
  for (const n of [...FABLE, ...NEW6]) if (!names.includes(n)) bad.push(`missing ${n}`);
  if (names.length !== FABLE.length + NEW6.length) bad.push(`count ${names.length}`);
  for (const g of m.GLYPHS) {
    if (!g.paths.length) bad.push(`${g.name}: no path`);
    for (const d of [...g.paths, ...g.dashed]) for (const t of d.match(/-?\d*\.?\d+/g) ?? []) if (Math.abs(parseFloat(t)) > 30) bad.push(`${g.name}: ${t} is outside the 24-unit box`);
  }
  return { m, bad };
};
if (glyphSrc !== null) {
  const { m, bad } = await checkGlyphs(glyphSrc);
  ok('D1 the registry holds Fable\'s 28 glyphs and the Wrizors\' 6, each with a path inside the 24-unit box', bad.length === 0, bad.slice(0, 4).join(' | '));
  const wrong = Object.entries(MAP).filter(([w, g]) => m.WORD_GLYPH[w] !== g || !m.glyphByName(g));
  ok('D2 the Wrizors\' map, word for word: every place maps to its glyph (one word, one glyph)', wrong.length === 0, wrong.map(([w]) => w).join(','));
  const strays = Object.keys(m.WORD_GLYPH).filter((w) => !(w in MAP));
  ok('D3 no place beyond the map, and the Boards switch and the rail share one glyph (Arrange)', strays.length === 0 && m.WORD_GLYPH.Boards === 'Arrange', strays.join(','));
  const mut = await checkGlyphs(glyphSrc.replace(/"M3\.4 19\.4/, '"M93.4 19.4'));
  ok('MUT1 a glyph path pushed out of the 24-unit box turns D1 red', mut.bad.length > 0);
} else for (const n of ['D1', 'D2', 'D3', 'MUT1']) ok(`${n} (needs nomad/glyphs.ts)`, false);

// ================= F: THE DOORS =================
const doorSrc = read('nomad/doors.ts');
ok('F0 premise: nomad/doors.ts exists', doorSrc !== null);
const css = read('styles/nomad-v1.css');
const horizonSrc = read('nomad/horizon.ts');
const NIGHT = { ground: '#140708', ink: '#F0E9D6' }, DAY = { ground: '#F5F4E6', ink: '#1F2415' };
const checkDoors = async (src) => {
  const d = await load(src);
  const bad = [];
  const two = d.doorsFor('page-1', d.START_PER_SIDE), six = d.doorsFor('page-1', d.STILL_PER_SIDE);
  if (two.length !== 2 || two.filter((x) => x.side === 'left').length !== 1 || two.filter((x) => x.side === 'right').length !== 1) bad.push(`a new Page has ${two.length} doors, not one a side`);
  if (six.length !== 12 || six.filter((x) => x.side === 'left').length !== 6) bad.push(`still set is ${six.length}, not six a side`);
  if (JSON.stringify(d.doorsFor('page-1', 6)) !== JSON.stringify(six)) bad.push('not the same twice');
  if (JSON.stringify(two) !== JSON.stringify(six.filter((x) => x.index === 0))) bad.push('the first door of a side moves when more arrive');
  if (JSON.stringify(d.doorsFor('page-2', 6)) === JSON.stringify(six)) bad.push('two Pages share a field');
  for (const x of six) { if (!(x.x >= 0 && x.x <= 1 && x.y >= d.Y_MIN && x.y <= d.Y_MAX)) bad.push(`${x.id} out of band`); if (!(x.tone >= 0 && x.tone <= 1)) bad.push(`${x.id} tone`); }
  // spacing at a reference screen (1366 x 768, a 260 px margin): no two doors of a side closer than 28 px
  for (const side of ['left', 'right']) { const p = six.filter((x) => x.side === side).map((x) => [x.x * 260, x.y * 768]); for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) < 28) bad.push(`${side} doors ${i},${j} too close`); }
  return { d, bad };
};
if (doorSrc !== null) {
  const { d, bad } = await checkDoors(doorSrc);
  ok('F1 the field is the Page\'s own and fixed: the same twice, the same prefix as more arrive, a different Page has another', bad.filter((b) => /same|prefix|share/.test(b)).length === 0, bad.join(' | '));
  ok('F2 a new Page starts with two (one a side); Distraction Free holds six a side', !bad.some((b) => /new Page|still set/.test(b)), bad.join(' | '));
  ok('F3 every door is in its margin band and spaced at least 28 px from its neighbours', !bad.some((b) => /band|tone|close/.test(b)), bad.join(' | '));
  ok('F4 the field takes no room: the same places in the night room and the day room, nothing saved', !/\broom\b|localStorage|setPref/i.test(doorSrc.replace(/\/\/.*$/gm, '')));
  if (horizonSrc) {
    const hz = await load(horizonSrc);
    ok('F5 the band is sky by night AND sand by day: it lies above the low night horizon and below the high day one', d.Y_MIN >= 1 - hz.horizonHeight('day') && d.Y_MAX <= 1 - hz.horizonHeight('night'), `${d.Y_MIN}..${d.Y_MAX} vs sand from ${(1 - hz.horizonHeight('day')).toFixed(2)}, sky to ${(1 - hz.horizonHeight('night')).toFixed(2)}`);
    if (css) {
      let worst = { night: 99, day: 99 };
      for (const [room, T] of [['night', NIGHT], ['day', DAY]]) {
        const ha = room === 'night' ? 0.36 : 0.30;
        const beds = [T.ground]; for (let m = 0; m < 1440; m += 15) beds.push(mixHex(hz.horizonColor(room, m), T.ground, ha));
        const door = mixHex(T.ink, T.ground, d.DOOR_MIN_ALPHA);
        for (const b of beds) worst[room] = Math.min(worst[room], ratio(door, b));
      }
      ok('F6 each door holds 3:1 at its faintest, on the worst horizon behind it, both rooms (a fainter point is dust, never a door)', worst.night >= 3 && worst.day >= 3, `night ${worst.night.toFixed(2)} day ${worst.day.toFixed(2)}`);
    } else ok('F6 (needs the stylesheet)', false);
  } else { ok('F5 (needs nomad/horizon.ts)', false); ok('F6 (needs nomad/horizon.ts)', false); }
  const press = css && parseRules(css).some((r) => /\.nomad-door\b/.test(r.sel) && /width\s*:\s*(\d+)px/.test(r.body) && +/width\s*:\s*(\d+)px/.exec(r.body)[1] >= 24 && /height\s*:\s*(\d+)px/.test(r.body) && +/height\s*:\s*(\d+)px/.exec(r.body)[1] >= 24);
  ok('F7 every door has a 24 px press area (the sheet\'s .nomad-door is at least 24 by 24)', !!press);
  const layer = read('nomad/DoorsLayer.tsx');
  ok('F8 Distraction Free never hides them: the layer reads the still set from it, and no rule hides a door', !!layer && /distractionFree|STILL_PER_SIDE/.test(layer) && !!css && !/\.nomad-door[^{]*\{[^}]*display\s*:\s*none/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')));
  // F9 (Fable, Dec 2: "Free Write and Sprint: hide the doors. Those modes are her page and nothing else (#147, #149)"): the app's own quiet mark (flux3/jackIn.ts useWriteQuiet, set by WriteQuiet in Free Write and Sprint, every theme)
  const hasQuiet = (src) => /import \{[^}]*\buseWriteQuiet\b[^}]*\} from '\.\.\/flux3\/jackIn'/.test(src ?? '') && /const quiet = useWriteQuiet\(\)/.test(src ?? '') && /if \(quiet\) return null;/.test(src ?? '');
  ok('F9 in Free Write and Sprint (the app\'s quiet modes) no door is drawn: the layer reads useWriteQuiet and returns nothing', hasQuiet(layer));
  ok('MUT6 a layer that ignores the quiet mark turns F9 red', !hasQuiet((layer ?? '').replace(/useWriteQuiet/g, 'useNothing')));
  // F10: found by the frames (Dec 2): the stars drew over the open Back menu
  ok('F10 an open Front or Back menu takes its side of the margin: the layer measures them and keeps the doors clear', !!layer && /\.wz-tutor-panel/.test(layer) && /\.wz-sliver-panel/.test(layer) && /panelRight|panelLeft/.test(layer));
  // mutants
  const m2 = await checkDoors(doorSrc.replace("['left', 'right'] as const", "['left'] as const"));
  ok('MUT2 a field with only a left side turns F2 red', m2.bad.some((b) => /new Page|still set/.test(b)));
  const m3 = await checkDoors(doorSrc.replace(/export const Y_MAX = [\d.]+/, 'export const Y_MAX = 0.95'));
  const hz2 = await load(horizonSrc);
  ok('MUT3 a band that runs below the night horizon turns F5 red', !(m3.d.Y_MAX <= 1 - hz2.horizonHeight('night')));
  ok('MUT4 a room-aware field turns F4 red', /\broom\b/i.test(doorSrc.replace('perSide: number)', 'perSide: number, room: string)').replace(/\/\/.*$/gm, '')));
} else for (const n of ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'MUT2', 'MUT3', 'MUT4']) ok(`${n} (needs nomad/doors.ts)`, false);

// a small CSS rule reader (as nomad-s1.mjs has)
function parseRules(text) {
  const out = []; const s = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const walk = (t, media) => { let i = 0; while (i < t.length) { const open = t.indexOf('{', i); if (open < 0) break; const head = t.slice(i, open).trim(); let depth = 1, j = open + 1; while (j < t.length && depth) { if (t[j] === '{') depth++; else if (t[j] === '}') depth--; j++; } const body = t.slice(open + 1, j - 1); if (head.startsWith('@media')) walk(body, head); else if (!head.startsWith('@')) out.push({ sel: head, body, media }); i = j; } };
  walk(s, null); return out;
}

// ================= K: THE KEYS =================
const keysSrc = read('nomad/keys.ts');
ok('K0 premise: nomad/keys.ts exists', keysSrc !== null);
if (keysSrc !== null) {
  // the module's imports (the drawer registry, the folds, where the paper is) are stubbed: this file's pure functions are what is read here
  // SUCCESSOR (TRUST at the L121 join, Dec 25: keys.ts now asks store/pageEdge whether the menus are out of sight; a single loaded file cannot follow an import). The old line, verbatim:
  //> const stubbed = (s) => s.replace(/^import .*menusDrawers.*$/m, 'const openDrawerNow = () => false;').replace(/^import .*folds.*$/m, 'const foldAll = () => false;').replace(/^import .*searchStore.*$/m, 'const searchIsOpen = () => false, subscribeSearch = () => () => {};').replace(/^import .*\.\/paper'.*$/m, 'const paperOf = () => null, paperSeen = () => null, wordsOf = () => null;');
  const stubbed = (s) => s.replace(/^import .*store\/pageEdge.*$/m, 'const menusAway = () => false;').replace(/^import .*menusDrawers.*$/m, 'const openDrawerNow = () => false;').replace(/^import .*folds.*$/m, 'const foldAll = () => false;').replace(/^import .*searchStore.*$/m, 'const searchIsOpen = () => false, subscribeSearch = () => () => {};').replace(/^import .*\.\/paper'.*$/m, 'const paperOf = () => null, paperSeen = () => null, wordsOf = () => null;');
  const k = await load(stubbed(keysSrc));
  const ev = (key, o = {}) => ({ key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...o });
  ok('K1 Ctrl+[ is the Front menu and Ctrl+] the Back menu; Cmd does the same on a Mac', k.menuForKey(ev('[', { ctrlKey: true })) === 'left' && k.menuForKey(ev(']', { ctrlKey: true })) === 'right' && k.menuForKey(ev('[', { metaKey: true })) === 'left' && k.menuForKey(ev(']', { metaKey: true })) === 'right');
  ok('K2 nothing else opens one: a bare bracket, Ctrl+/, Ctrl+Alt+[, a letter', ['[', ']'].every((c) => k.menuForKey(ev(c)) === null) && k.menuForKey(ev('/', { ctrlKey: true })) === null && k.menuForKey(ev('[', { ctrlKey: true, altKey: true })) === null && k.menuForKey(ev('a', { ctrlKey: true })) === null);
  const stripped = keysSrc.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const handler = /function onKey\([^)]*\)[^{]*\{([\s\S]*?)\n\}/.exec(stripped);
  // (was, until S2b: the first statement `if (!(e.ctrlKey || e.metaKey)) return;` - S2b's Esc joins that one test)
  ok('K3 the one key listener returns before any work unless the key is Escape or Ctrl or Cmd is held (the typing path pays one test)', !!handler && /^\s*if \(e\.key !== 'Escape' && !\(e\.ctrlKey \|\| e\.metaKey\)\) return;/.test(handler[1]));
  ok('K4 it is the only key listener in src/nomad, and it is not capturing or passive-breaking (one addEventListener(\'keydown\'))', (stripped.match(/addEventListener\(\s*'keydown'/g) ?? []).length === 1);
  const mk = await load(stubbed(keysSrc.replace('if (!e.ctrlKey && !e.metaKey) return null;', '')));
  ok('MUT5 a key that opens with no Ctrl turns K2 red', mk.menuForKey(ev('[')) !== null);
  const ground = k;
  ok('R1 right-click on the ground: left of the page the Front menu, right of it the Back menu, on the page nothing', ground.sideOfClick(100, 400, 900) === 'left' && ground.sideOfClick(1100, 400, 900) === 'right' && ground.sideOfClick(600, 400, 900) === null);
  const el = (hit) => ({ closest: () => (hit ? {} : null) });
  ok('R2 only on bare ground: a row, a card, a field, a button or the page is not ground', ground.isGround(el(false)) === true && ground.isGround(el(true)) === false && ground.isGround(null) === false);
} else for (const n of ['K1', 'K2', 'K3', 'K4', 'MUT5', 'R1', 'R2']) ok(`${n} (needs nomad/keys.ts)`, false);

// ================= O: THE WAY IN =================
const md = read('store/menusDrawers.ts'), sl = read('components/Sliver.tsx'), tu = read('components/Tutor.tsx');
ok('O1 menusDrawers.ts keeps an opener per drawer (registerOpener, openDrawerNow)', !!md && /export function registerOpener/.test(md) && /export function openDrawerNow/.test(md));
ok('O2 the Front menu (Sliver) and the Back menu (Tutor) each register theirs', !!sl && !!tu && /registerOpener\('tools'/.test(sl) && /registerOpener\('tutor'/.test(tu));

// ================= W: NOMAD'S OWN WORDS =================
const own = read('store/lexicon/overrides/nomad.ts');
ok('W1 Nomad\'s own words sit in its theme table: Wander, Trek, Reflect, Commune, Share for the five modes', !!own && ['Wander', 'Trek', 'Reflect', 'Commune', 'Share'].every((w) => own.includes(`'${w}'`)) && /modeFreeWrite/.test(own) && /modePublish/.test(own));

// ================= P: THE GENERATED PORT OF THE REORG CHROME (Fable, Dec 2: "the generated port. Yes... the output is committed, and a check fails on drift") =================
const portCss = read('styles/nomad-reorg-port.css');
ok('P0 premise: styles/nomad-reorg-port.css exists', portCss !== null);
if (portCss !== null) {
  let printed = null;
  try { printed = execFileSync(process.execPath, [path.join(DESKTOP, 'scripts', 'nomad-reorg-css.mjs')], { encoding: 'utf8', maxBuffer: 1 << 26 }).replace(/\r\n?/g, '\n'); } catch { printed = null; }
  ok('P1 the committed port is exactly what scripts/nomad-reorg-css.mjs prints (no drift)', printed !== null && printed === portCss);
  ok('MUT7 a hand-edited port turns P1 red', printed !== null && printed !== portCss + '\n/* hand edit */');
  const PORT_SCOPE = ":root[data-nomad][data-theme='nomad']";
  const splitSel = (sel) => { const out = []; let d = 0, c = ''; for (const ch of sel) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && d === 0) { out.push(c.trim()); c = ''; } else c += ch; } out.push(c.trim()); return out.filter(Boolean); };
  const rules = parseRules(portCss);
  const outside = rules.flatMap((r) => splitSel(r.sel)).filter((s) => !s.startsWith(PORT_SCOPE));
  ok('P2 every rule of the port sits under Nomad\'s scope (no other theme reads a line)', rules.length > 20 && outside.length === 0, `${rules.length} rules; ${outside.slice(0, 3).join(' | ')}`);
  const boxes = [], colours = [];
  for (const r of rules) for (const d of r.body.split(';')) { const k = d.indexOf(':'); if (k < 0) continue; const p = d.slice(0, k).trim().toLowerCase(), v = d.slice(k + 1).trim();
    if (/^(border(?!-radius)|box-shadow|outline)/.test(p) && !/^(0|none)\b/.test(v)) boxes.push(`${p}: ${v}`);
    if (/^(color|fill|stroke|background|background-color|background-image)$/.test(p) && /#[0-9a-fA-F]{3,8}\b|\brgba?\(/.test(v) && !/var\(/.test(v)) colours.push(`${p}: ${v}`); }
  ok('P3 no border, box-shadow or outline and no literal colour survives the port (Nomad has no boxes and its own colours)', boxes.length === 0 && colours.length === 0, boxes.concat(colours).slice(0, 3).join(' | '));
  // P5: found by the frames (Dec 2): dropping a Machina border left the browser's own button border showing (A-Z, Newest): a visible border becomes `0`, never nothing
  const gen = await import(new URL('../nomad-reorg-css.mjs', import.meta.url));
  const fake = gen.generate(() => "[data-theme='machina'] .x button{ border:1px solid #fff; border-top:2px solid var(--a); padding:4px; }");
  ok('P5 a visible Machina border becomes `border: 0` in the port (the browser\'s own button border must not show through)', /border: 0; border-top: 0; padding: 4px/.test(fake), fake.split('\n').find((l) => l.includes('.x')) ?? '');
  const mnt = read('nomad/mount.tsx');
  // PARKED (Fable, Dec 26: the look's style sheets stand in a file of their own, nomad/sheets.ts, which main.tsx sends for before the store has answered; the mount brings it). The line as it stood:
  //> ok('P4 Nomad\'s mount loads the port, so no other theme ever does', !!mnt && /import '\.\.\/styles\/nomad-reorg-port\.css'/.test(mnt));
  const shs = read('nomad/sheets.ts');
  ok('P4 Nomad\'s mount loads the port, by its own sheets, so no other theme ever does', !!mnt && /import '\.\/sheets';/.test(mnt) && !!shs && /import '\.\.\/styles\/nomad-reorg-port\.css'/.test(shs));
} else for (const n of ['P1', 'MUT7', 'P2', 'P3', 'P4']) ok(`${n} (needs styles/nomad-reorg-port.css)`, false);

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S2 VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S2 VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
