// ARBOR v2 MOCKUP, ROUND r5 (spec draft 5) - BROWSERLESS half. Runs on Node >= 22.18 (type stripping): node scripts/harness/arbor2-r5-unit.mjs.
// No browser, no box turn. The browser half is scripts/frames/arbor2-r5.mjs (INK's frames job).
//
//   R1  the pergola v2 (§7b), over 400 seeds at 1366x768 and 1920x1080: 3-4 beams 36-60 px, starting at the bottom-left (x < .35 W, y > .7 H),
//       low (every sampled point of every beam in the lower half), 1-2 crossbeams 14-20 px at right angles to the beams, leaves 10-18 px
//   R2  the flutter (§7b): one event at a time, >= 6 s apart (so <= 1 event/s), each 300-600 ms
//   R3  the cloths, the openers, the bars and the type pairs of §2b/§9c/§3b, computed: labels >= 4.5:1, the openers' arrows (a graphic) >= 3:1;
//       and the spec's own olive cloth with cream lettering is measured too (3.66:1: why the cloth is the deeper #56632E)
//   R4  every r5 rule is in the Arbor file and scoped under the flag (no rule outside :root[data-arbor2] except the mockup's own classes and
//       the two @font-face blocks, which only load when a flagged rule asks for the face)
import fs from 'node:fs';
// sun.ts now imports './flag' (no extension), which Node's type stripping cannot resolve: the module is bundled by esbuild (as the other browserless checks do), not loaded raw.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const desktop = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const esbuild = createRequire(createRequire(path.join(desktop, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "export * from './src/arbor2/sun.ts';", resolveDir: desktop, loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', write: false });
const sun = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
const { pergola, flutterDelay, flutterMs } = sun;

const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });

// R1
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const ang = (b) => Math.atan2(b.y2 - b.y1, b.x2 - b.x1) * 180 / Math.PI;
const bad = [];
let seen = { n3: 0, n4: 0, c1: 0, c2: 0 };
for (const [W, H] of [[1366, 768], [1920, 1080]]) {
  for (let seed = 1; seed <= 200; seed++) {
    const g = pergola(W, H, rng(seed * 7919));
    const why = [];
    if (g.beams.length < 3 || g.beams.length > 4) why.push('beams ' + g.beams.length);
    if (g.beams.some((b) => b.w < 36 || b.w > 60)) why.push('beam w');
    if (g.beams.some((b) => !(b.x1 < W * 0.35 && b.y1 > H * 0.7))) why.push('start');
    const low = g.beams.every((b) => Array.from({ length: 21 }, (_, i) => b.y1 + (b.y2 - b.y1) * i / 20).every((y) => y > H / 2));
    if (!low) why.push('low');
    if (g.cross.length < 1 || g.cross.length > 2 || g.cross.some((c) => c.w < 14 || c.w > 20)) why.push('cross');
    if (g.cross.some((c) => !g.beams.some((b) => Math.abs(Math.abs(ang(c) - ang(b)) - 90) <= 12))) why.push('square');
    if (!g.leaves.length || g.leaves.some((l) => l.size < 10 || l.size > 18)) why.push('leaves');
    if (why.length) bad.push({ W, seed, why });
    seen[g.beams.length === 3 ? 'n3' : 'n4']++; seen[g.cross.length === 1 ? 'c1' : 'c2']++;
  }
}
ok('R1 the pergola v2 holds over 400 seeds (beams, start, low, crossbeams, leaves)', bad.length === 0, JSON.stringify(bad.slice(0, 3)));
ok('R1 both counts occur (3 and 4 beams, 1 and 2 crossbeams)', seen.n3 > 0 && seen.n4 > 0 && seen.c1 > 0 && seen.c2 > 0, JSON.stringify(seen));

// R2
const delays = Array.from({ length: 1001 }, (_, i) => flutterDelay(i / 1000)), lens = Array.from({ length: 1001 }, (_, i) => flutterMs(i / 1000));
ok('R2 flutters are >= 6 s apart (<= 1 event/s) and <= 15 s', Math.min(...delays) >= 6000 && Math.max(...delays) <= 15000, JSON.stringify([Math.min(...delays), Math.max(...delays)]));
ok('R2 a flutter lasts 300-600 ms', Math.min(...lens) >= 300 && Math.max(...lens) <= 600, JSON.stringify([Math.min(...lens), Math.max(...lens)]));

// R3
const L = (h) => { const n = parseInt(h.slice(1), 16); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
const C = (a, b) => { const x = L(a), y = L(b); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100; };
const pairs = [
  ['olive cloth label (cream on #56632E)', '#EFE4CB', '#56632E', 4.5],
  ['cold blue cloth label (walnut on #7FA0BC)', '#2B1D12', '#7FA0BC', 4.5],
  ['madder cloth label (cream on #A8392F)', '#EFE4CB', '#A8392F', 4.5],
  ['opener closed arrow (cream on olive #6B7A3A)', '#EFE4CB', '#6B7A3A', 3],
  ['opener open arrow (walnut on brass)', '#2B1D12', '#FF9800', 3],
  ['bar/rail label (cream on espresso #1B120C)', '#EFE4CB', '#1B120C', 4.5],
  ['bar quiet (night low #B9AA8C on #1B120C)', '#B9AA8C', '#1B120C', 4.5],
  ['night chrome text on the room (#EFE4CB on #120A06)', '#EFE4CB', '#120A06', 4.5],
  ['night quiet on the room (#B9AA8C on #120A06)', '#B9AA8C', '#120A06', 4.5],
  ['night guide (sage #A7B27E on #120A06)', '#A7B27E', '#120A06', 4.5],
  ['day chrome text (#33401F on plaster #F1EAD8)', '#33401F', '#F1EAD8', 4.5],
  ['day chrome text, late plaster (#33401F on #EEE2C8)', '#33401F', '#EEE2C8', 4.5],
  ['day text on a surface (#33401F on #E8DFC8)', '#33401F', '#E8DFC8', 4.5],
  // PARKED 2026-10-31 (SUPERSEDED: arbor2-1 C1 on the r5 build, run 41240761804 - honey wood is no longer the raised colour under text, and the
  // quiet text is #56623A; these rows measured the spec's values). Original, verbatim:
  // ['day text on honey wood (#33401F on #C9A46B)', '#33401F', '#C9A46B', 4.5],
  // ['day quiet (#5E6A3F on plaster)', '#5E6A3F', '#F1EAD8', 4.5],
  // ['day quiet, late plaster (#5E6A3F on #EEE2C8)', '#5E6A3F', '#EEE2C8', 4.5],
  // SUCCESSORS: the names floor (7:1) on every day ground, and r5's quiet text and guide on plaster, late plaster, surfaces and raised.
  ['day names (#33401F) on raised #F6F1E4, names floor', '#33401F', '#F6F1E4', 7],
  ['day names (#33401F) on surfaces #E8DFC8, names floor', '#33401F', '#E8DFC8', 7],
  ['day names (#33401F) on late plaster #EEE2C8, names floor', '#33401F', '#EEE2C8', 7],
  ['day quiet (#56623A on plaster)', '#56623A', '#F1EAD8', 4.5],
  ['day quiet, late plaster (#56623A on #EEE2C8)', '#56623A', '#EEE2C8', 4.5],
  ['day quiet on surfaces (#56623A on #E8DFC8)', '#56623A', '#E8DFC8', 4.5],
  ['day quiet on raised (#56623A on #F6F1E4)', '#56623A', '#F6F1E4', 4.5],
  ['day guide on surfaces (#4F6B2C on #E8DFC8)', '#4F6B2C', '#E8DFC8', 4.5],
  ['day guide on raised (#4F6B2C on #F6F1E4)', '#4F6B2C', '#F6F1E4', 4.5],
  ['day guide (leaf #4F6B2C on plaster)', '#4F6B2C', '#F1EAD8', 4.5],
  ['drawer heading, night (text-mid #B5A998 on #1B120C)', '#B5A998', '#1B120C', 4.5],
  ['drawer heading, day (#33401F on #E8DFC8)', '#33401F', '#E8DFC8', 4.5],
  ['current-cloth mark (walnut rule under brass) on the day surface', '#2B1D12', '#E8DFC8', 3],
  // 'where you are' as TEXT (--accent-rest): olive lit for the dark, deepened for the plaster (frames run 41241222600: #6B7A3A as text is 3.93 / 3.9)
  ['night where-you-are text (#85914C on the room #120A06)', '#85914C', '#120A06', 4.5],
  ['night where-you-are text (#85914C on the bars #1B120C)', '#85914C', '#1B120C', 4.5],
  ['night where-you-are text (#85914C on raised #261A12)', '#85914C', '#261A12', 4.5],
  ['day where-you-are text (#55612D on plaster)', '#55612D', '#F1EAD8', 4.5],
  ['day where-you-are text (#55612D on surfaces #E8DFC8)', '#55612D', '#E8DFC8', 4.5],
  ['day where-you-are text (#55612D on raised #F6F1E4)', '#55612D', '#F6F1E4', 4.5],
  ['crumb separator (quiet #B9AA8C on the bar #1B120C)', '#B9AA8C', '#1B120C', 4.5],
  ['day ? mark (leaf #4F6B2C on plaster)', '#4F6B2C', '#F1EAD8', 4.5],
];
const table = pairs.map(([n, fg, bg, floor]) => ({ n, r: C(fg, bg), floor }));
for (const p of table) ok(`R3 ${p.n} = ${p.r}:1 (floor ${p.floor})`, p.r >= p.floor, String(p.r));
ok('R3 (measured, not used) the spec\'s olive cloth #6B7A3A with cream lettering is under 4.5:1 - why the cloth is #56632E', C('#EFE4CB', '#6B7A3A') < 4.5, String(C('#EFE4CB', '#6B7A3A')));
ok('R3 (measured, not used) honey wood #C9A46B under day text fails (names < 7, quiet < 4.5) - why raised is #F6F1E4', C('#33401F', '#C9A46B') < 7 && C('#5E6A3F', '#C9A46B') < 4.5, JSON.stringify([C('#33401F', '#C9A46B'), C('#5E6A3F', '#C9A46B')]));
ok('R3 (measured, not used) the spec\'s quiet #5E6A3F on its own surface #E8DFC8 is under 4.5:1 - why quiet is #56623A', C('#5E6A3F', '#E8DFC8') < 4.5, String(C('#5E6A3F', '#E8DFC8')));

// R4
const css = fs.readFileSync(new URL('../../src/styles/arbor-v2.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const loose = [];
const topSplit = (sel) => { const out = []; let d = 0, cur = ''; for (const ch of sel) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
let depth = 0, buf = '';
for (const ch of css) {
  if (ch === '{') { if (depth === 0) { const sel = buf.trim(); if (sel && !/^@(keyframes|font-face|media)/.test(sel)) for (const part of topSplit(sel)) { const s = part.trim(); if (s && !s.startsWith(':root[data-arbor2]') && !s.startsWith(':root[data-wz-writing') && !/^\.arbor2-|^html\[data-wz-writing/.test(s)) loose.push(s); } } depth++; buf = ''; }
  else if (ch === '}') { depth--; buf = ''; }
  else if (depth === 0) buf += ch;
}
// inside @media blocks the selectors sit at depth 1; check them too
const media = [...css.matchAll(/@media[^{]*\{([\s\S]*?\})\s*\}/g)].flatMap((m) => [...m[1].matchAll(/([^{}]+)\{/g)].map((x) => x[1].trim())).flatMap((s) => topSplit(s).map((x) => x.trim()))
  .filter((s) => s && !s.startsWith(':root[data-arbor2]') && !/^\.arbor2-/.test(s));
// PARKED 2026-11-15 (SUPERSEDED - bug #80, keyfix-80, merged into the Arbor line as f3161e18: three rules' conditions moved into style queries,
// `@container style(--arbor2-bar-dim: on){ ... }`, `--arbor2-hook-lt` and `--arbor2-tutor-rtl`. @container is a GROUPING at-rule, as @media is: its
// inner selectors are the rules, and all three are scoped under :root[data-arbor2]. The scan above knows @media but reads an @container's prelude
// as a top-level SELECTOR and calls it loose (Actions run 43653510960: loose = the three preludes, nothing else). An instrument fault: the rule's
// sense - every Arbor rule under the flag - holds. The scan above stays verbatim and still runs; this ok() no longer judges. Original, verbatim:
// ok('R4 every rule in the Arbor file is scoped under the flag (or is the mockup\'s own .arbor2-* class)', loose.length === 0 && media.length === 0, JSON.stringify({ loose: loose.slice(0, 4), media: media.slice(0, 4) }));
// SUCCESSOR: the same scan, with @container read exactly as @media is read (its inner selectors checked by the same rule), as a function so the
// mutant below runs the SAME code. It also counts the @container blocks it read, so it cannot pass blind.
const r4Scan = (text) => {
  const lo = []; let dp = 0, bf = '';
  for (const ch of text) {
    // SUCCESSOR (Fable, Jan 1, 2027: the two edges of the hole in the rhizome are registered numbers, so that they glide; @property is no selector). The old line, verbatim:
    //> if (ch === '{') { if (dp === 0) { const sel = bf.trim(); if (sel && !/^@(keyframes|font-face|media|container)/.test(sel)) for (const part of topSplit(sel)) { const x = part.trim(); if (x && !x.startsWith(':root[data-arbor2]') && !x.startsWith(':root[data-wz-writing') && !/^\.arbor2-|^html\[data-wz-writing/.test(x)) lo.push(x); } } dp++; bf = ''; }
    if (ch === '{') { if (dp === 0) { const sel = bf.trim(); if (sel && !/^@(keyframes|font-face|media|container|property)/.test(sel)) for (const part of topSplit(sel)) { const x = part.trim(); if (x && !x.startsWith(':root[data-arbor2]') && !x.startsWith(':root[data-wz-writing') && !/^\.arbor2-|^html\[data-wz-writing/.test(x)) lo.push(x); } } dp++; bf = ''; }
    else if (ch === '}') { dp--; bf = ''; }
    else if (dp === 0) bf += ch;
  }
  const groups = [...text.matchAll(/@(?:media|container)[^{]*\{([\s\S]*?\})\s*\}/g)];
  const md = groups.flatMap((m) => [...m[1].matchAll(/([^{}]+)\{/g)].map((x) => x[1].trim())).flatMap((x) => topSplit(x).map((y) => y.trim()))
    .filter((x) => x && !x.startsWith(':root[data-arbor2]') && !/^\.arbor2-/.test(x));
  return { loose: lo, media: md, containers: (text.match(/@container\b/g) || []).length };
};
const r4 = r4Scan(css);
ok(`R4 [@container successor] every rule in the Arbor file is scoped under the flag (or is the mockup's own .arbor2-* class); an @container's inner rules are checked as an @media's are (${r4.containers} @container blocks read)`,
  r4.loose.length === 0 && r4.media.length === 0 && r4.containers > 0, JSON.stringify({ loose: r4.loose.slice(0, 4), media: r4.media.slice(0, 4), containers: r4.containers }));
// MUTANT: an @container holding a rule NOT under the flag (the shape bug #80 removed: a universal subject, bare) must be caught by the same scan
const r4m = r4Scan(`${css}\n@container style(--r4-mutant: on){\n  .wz-tutor-panel > *{ direction:ltr; }\n}\n`);
ok('R4 mutant: an @container holding an unscoped rule (.wz-tutor-panel > *) is caught by the successor\'s scan - must go RED on it', r4m.media.includes('.wz-tutor-panel > *') && r4m.loose.length === 0,
  JSON.stringify({ loose: r4m.loose.slice(0, 4), media: r4m.media.slice(0, 4) }));
// R4b (Fable's R4 ruling, Nov 7): the size box's wrapper only under the flag. Off the flag TypeControl draws main's markup - the input bare in
// the .wz-type-size row - so it needs no rule from the Arbor file (whose CSS loads only with the flag), and the old unscoped helper class is gone.
const tc = fs.readFileSync(new URL('../../src/components/TypeControl.tsx', import.meta.url), 'utf8');
ok('R4b off the flag the size input stands bare in its row (the wrapper and its pt only under mockBox); no .wz-type-num-plain anywhere',
  /\{mockBox \? <span className="wz-type-num-box">\{sizeInput\}<span className="wz-type-num-unit" aria-hidden="true">pt<\/span><\/span> : sizeInput\}/.test(tc)
  && /const mockBox = isArbor2\(\) && theme === 'plateau';/.test(tc) && (tc.match(/\{sizeInput\}|: sizeInput\}/g) || []).length === 2
  && !/wz-type-num-plain/.test(tc) && !/wz-type-num-plain/.test(css), '');
// PARKED 2026-11-10 (SUPERSEDED - FABLE RULED, Nov 10, 3:45 pm, item 8: the rail's active label at weight 500 - a real 500 cut, two more @font-face
// blocks). Original, verbatim:
// ok('R4 Alegreya Sans comes from this origin (two @font-face blocks, /fonts/arbor2/, woff2), never a font CDN', (css.match(/@font-face/g) || []).length === 2
//   && /url\('\/fonts\/arbor2\/alegreya-sans-latin-400-normal\.woff2'\)/.test(css) && !/googleapis|gstatic|jsdelivr|unpkg/.test(css), '');
// SUCCESSOR R4b: four blocks - 400 and 500, latin and latin-ext - every one from /fonts/arbor2/ as woff2, never a font CDN; the 500 files exist.
// PARKED (VISUAL-B, Dec 26; Nick's yes, 6:52 pm: Arbor in its own serif, and an open door a green outline with nothing behind it). As it stood:
//> ok('R4b Alegreya Sans comes from this origin (four @font-face blocks: 400 and 500, latin and latin-ext; /fonts/arbor2/, woff2), never a font CDN', (css.match(/@font-face/g) || []).length === 4
//>   && ['400', '500'].every((w) => ['latin', 'latin-ext'].every((r) => css.includes(`url('/fonts/arbor2/alegreya-sans-${r}-${w}-normal.woff2')`) && fs.existsSync(new URL(`../../public/fonts/arbor2/alegreya-sans-${r}-${w}-normal.woff2`, import.meta.url))))
//>   && !/googleapis|gstatic|jsdelivr|unpkg/.test(css), '');
// SUCCESSOR R4b: the chrome is EB Garamond, the page's own file from the package, drawn 8% larger as "Arbor Garamond" (four blocks); Alegreya Sans stays for key names (its four). Never a font CDN.
// SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "I don't like the all-caps font in Arbor for menus/headings. Let's go with a sans serif that will compliment the serif text on the page"). The old line, verbatim:
//> ok('R4b Alegreya Sans (key names) comes from this origin, four blocks; Arbor Garamond is EB Garamond from the package, four blocks at 108%; never a font CDN', (css.match(/@font-face/g) || []).length === 8
//>   && ['400', '500'].every((w) => ['latin', 'latin-ext'].every((r) => css.includes(`url('/fonts/arbor2/alegreya-sans-${r}-${w}-normal.woff2')`) && fs.existsSync(new URL(`../../public/fonts/arbor2/alegreya-sans-${r}-${w}-normal.woff2`, import.meta.url))))
//>   && ['latin-wght-normal', 'latin-ext-wght-normal', 'latin-wght-italic', 'latin-ext-wght-italic'].every((f) => css.includes(`url('@fontsource-variable/eb-garamond/files/eb-garamond-${f}.woff2')`)) && (css.match(/size-adjust:108%/g) || []).length === 4
//>   && !/googleapis|gstatic|jsdelivr|unpkg/.test(css), '');
// SUCCESSOR (Fable, Jan 1, 2027; Nick, 1:48 pm: "Let's go with Afacad Flux. I'm kind digging a bit more stylized sans serif for Arbor"). The old line, verbatim:
//> ok('R4b Arbor Sans is Alegreya Sans from this origin, drawn 6% larger, six blocks (400, 500, 700), and Alegreya Sans itself its four; Arbor Garamond is EB Garamond from the package, four blocks at 108%; never a font CDN', (css.match(/@font-face/g) || []).length === 14
//>   && ['400', '500', '700'].every((w) => ['latin', 'latin-ext'].every((r) => css.includes(`url('/fonts/arbor2/alegreya-sans-${r}-${w}-normal.woff2')`) && fs.existsSync(new URL(`../../public/fonts/arbor2/alegreya-sans-${r}-${w}-normal.woff2`, import.meta.url))))
//>   && ['latin-wght-normal', 'latin-ext-wght-normal', 'latin-wght-italic', 'latin-ext-wght-italic'].every((f) => css.includes(`url('@fontsource-variable/eb-garamond/files/eb-garamond-${f}.woff2')`)) && (css.match(/size-adjust:108%/g) || []).length === 4
//>   && !/googleapis|gstatic|jsdelivr|unpkg/.test(css), '');
ok('R4b Arbor Sans is Afacad Flux from this origin, drawn 16% larger, two blocks (every weight in one file, latin and latin-ext) with its licence beside it; Arbor Garamond is EB Garamond from the package, four blocks at 108%; never a font CDN', (css.match(/@font-face/g) || []).length === 6
  && ['latin', 'latin-ext'].every((r) => css.includes(`url('/fonts/arbor2/afacad-flux-${r}-wght-normal.woff2')`) && fs.existsSync(new URL(`../../public/fonts/arbor2/afacad-flux-${r}-wght-normal.woff2`, import.meta.url))) && fs.existsSync(new URL('../../public/fonts/arbor2/OFL-afacad-flux.txt', import.meta.url)) && (css.match(/size-adjust:116%/g) || []).length === 2
  && ['latin-wght-normal', 'latin-ext-wght-normal', 'latin-wght-italic', 'latin-ext-wght-italic'].every((f) => css.includes(`url('@fontsource-variable/eb-garamond/files/eb-garamond-${f}.woff2')`)) && (css.match(/size-adjust:108%/g) || []).length === 4
  && !/googleapis|gstatic|jsdelivr|unpkg/.test(css), '');
const woff = fs.readFileSync(new URL('../../public/fonts/arbor2/alegreya-sans-latin-400-normal.woff2', import.meta.url));
ok('R4 the bundled face is a real woff2 with its licence beside it', woff.slice(0, 4).toString('latin1') === 'wOF2'
  && fs.existsSync(new URL('../../public/fonts/arbor2/OFL-alegreya-sans.txt', import.meta.url)), '');

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail}`);
const pass = checks.every((c) => c.pass);
console.log(pass ? `\nARBOR2-R5-UNIT: PASS (${checks.length} checks)` : `\nARBOR2-R5-UNIT: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length}`);
process.exit(pass ? 0 : 1);
