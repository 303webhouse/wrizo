// ITEM 207 (207a steps 1-3) — the roster, the loader and the size ladder, PROVEN WITHOUT A BROWSER.
//   Run: node apps/desktop/scripts/harness/item207-core.mjs
//
// The rendered checks (a real page in a real engine: computed style, control counts, the chars-per-line re-measure)
// are item207.mjs's, on a box turn. This file proves what needs no engine: the size lattice by VALUE, the roster
// table, the resolver, the fallback in kind, "an untouched page is byte-identical", and the BUILD - that the eager
// bundle did not grow and that no proprietary font file ships.
//
// The two store modules are bundled with esbuild (resolved through vite) and imported, so the checks run the SHIPPED
// source, not a copy. Falsification mutates the source text before bundling; every mutation is asserted to have landed.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const desktop = join(here, '..', '..');
const SRC = join(desktop, 'src');
const { build } = createRequire(createRequire(join(desktop, 'package.json')).resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

// Bundle store/fontRoster.ts (which pulls fontSize.ts) with optional source overrides; CSS imports resolve to empty.
async function load(overrides = {}) {
  const res = await build({
    stdin: { contents: "export * from './store/fontRoster'; export * from './store/fontSize';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    loader: { '.css': 'empty' },
    plugins: [{ name: 'ov', setup(b) {
      b.onResolve({ filter: /\.css$/ }, (a) => ({ path: a.path, namespace: 'css-stub' }));
      b.onLoad({ filter: /.*/, namespace: 'css-stub' }, () => ({ contents: '', loader: 'js' }));
      b.onLoad({ filter: /\.ts$/ }, (a) => {
        const rel = relative(SRC, a.path).split('\\').join('/');
        const text = readFileSync(a.path, 'utf8');
        return { contents: overrides[rel] ? overrides[rel](text) : text, loader: 'ts' };
      });
    } }],
  });
  return import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
}
const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error(`mutation anchor missing: ${from}`); return t.replace(from, to); };

// Bundled the same way, the size module alone is what the lattice checks read.
const M = await load();
const walk = (start, step) => { const seq = [start]; let c = start; for (;;) { const n = step(c); if (n === null) break; seq.push(n); c = n; if (seq.length > 200) break; } return seq; };

// ---------------------------------------------------------------------------
// THE LATTICE — by value, never by count (41 is arithmetic, not a fixture)
// ---------------------------------------------------------------------------
const up = walk(11, M.stepUp);
const expectedUp = [11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 26, 28, 30, 34, 38, 42, 46, 50, 54, 58, 62, 66, 70, 74, 78, 82, 86, 90, 94, 98, 102, 106, 110, 114, 118];
ok('LATTICE: from 11, `+` visits 11..18 by ones, 20..30 by twos, 34..118 by fours, and then is inert', JSON.stringify(up) === JSON.stringify(expectedUp), `ends ${up[up.length - 1]}; steps ${up.length}`);
const down = walk(11, M.stepDown);
ok('LATTICE: from 11, `-` walks 10..6 by ones and is inert at 6', JSON.stringify(down) === JSON.stringify([11, 10, 9, 8, 7, 6]), JSON.stringify(down));
const fromTop = walk(118, M.stepDown);
ok('LATTICE: `-` from 118 walks back down every stop (118, 114 ... 34, 30, 28 ... 20, 18 ... 6)', fromTop[1] === 114 && fromTop.includes(30) && fromTop.includes(20) && fromTop[fromTop.length - 1] === 6 && JSON.stringify([...fromTop].reverse()) === JSON.stringify(M.sizeLattice()), `${fromTop.length} stops`);
ok('LATTICE: from an off-lattice typed value the buttons find the neighbouring stops (25: +26 -24 · 32: +34 -30 · 10.5: +11 -10)',
  M.stepUp(25) === 26 && M.stepDown(25) === 24 && M.stepUp(32) === 34 && M.stepDown(32) === 30 && M.stepUp(10.5) === 11 && M.stepDown(10.5) === 10,
  JSON.stringify([M.stepUp(25), M.stepDown(25), M.stepUp(32), M.stepDown(32), M.stepUp(10.5), M.stepDown(10.5)]));
ok('LATTICE: the top of the ladder — `+` at 118 is inert, `+` at 119/120 is inert, `-` from 119 and 120 is 118',
  M.stepUp(118) === null && M.stepUp(119) === null && M.stepUp(120) === null && M.stepDown(119) === 118 && M.stepDown(120) === 118,
  JSON.stringify([M.stepUp(118), M.stepUp(119), M.stepUp(120), M.stepDown(119), M.stepDown(120)]));
ok('LATTICE: the bottom is inert (`-` at 6 and below) and `+` from below the floor goes to 6',
  M.stepDown(6) === null && M.stepDown(5) === null && M.stepUp(3) === 6, JSON.stringify([M.stepDown(6), M.stepDown(5), M.stepUp(3)]));
const N = M.normalizeTypedSize;
ok('TYPED NUMBER: rounds to the nearest half point, clamps to 6..120, and refuses what is not a number (the caller keeps the previous value)',
  N('10.5') === 10.5 && N('10.26') === 10.5 && N('10.24') === 10 && N(5) === 6 && N('121') === 120 && N(119) === 119 && N(120) === 120 && N('abc') === null && N('') === null && N(NaN) === null && N(undefined) === null,
  JSON.stringify([N('10.5'), N('10.26'), N('10.24'), N(5), N('121'), N(119), N(120), N('abc'), N(''), N(NaN)]));
ok('TYPED NUMBER: displays "10.5" and "11", never "10.50" or "11.0"', M.formatSize(10.5) === '10.5' && M.formatSize(11) === '11' && M.formatSize(120) === '120', JSON.stringify([M.formatSize(10.5), M.formatSize(11)]));

// ---------------------------------------------------------------------------
// "11 IS TODAY" — an untouched page emits nothing, so its editor style is the one it always had
// ---------------------------------------------------------------------------
ok('11 = TODAY: a page that never chose (no face, no size) yields an EMPTY style — byte-identical to the prior build', JSON.stringify(M.pageTypeStyle(undefined, undefined)) === '{}', JSON.stringify(M.pageTypeStyle(undefined, undefined)));
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 1
let pageSizePark = null;   // page-size: the default leg's observation, for the parked leg's records (coreParks is declared further down)
{
  const fs12 = M.pageTypeStyle(undefined, 12).fontSize; const fs12face = M.pageTypeStyle(M.storedFaceFor(M.rosterFace('Crimson Pro')), 12).fontSize;
  const fs11 = M.pageTypeStyle(undefined, 11).fontSize; const fs13 = M.pageTypeStyle(undefined, 13).fontSize;
  const fs6 = M.pageTypeStyle(undefined, 6).fontSize; const fs120 = M.pageTypeStyle(undefined, 120).fontSize;
  const pt = (n) => `calc(${n} * var(--wz-pt, 1.33333px))`;
  pageSizePark = { fs12, fs12face, fs11, fs13, fs6, fs120, defaultOk: fs12 === undefined && fs12face === undefined && fs11 === pt(11), scaleOk: fs13 === pt(13) && fs6 === pt(6) && fs120 === pt(120) };
  ok('12 = THE PAGE DEFAULT [page-size successor]: an explicit 12 yields no font-size (the default is the absence of a rule), and an explicit 11 is now a real, smaller size (11 page points)',
    pageSizePark.defaultOk, JSON.stringify({ fs12, fs12face, fs11 }));
  ok('SIZE [page-size successor]: n renders n x --wz-pt - real points in PAGE units (12 = 16px at page scale 1, growing with the page) - and 6 / 120 the same way',
    pageSizePark.scaleOk, JSON.stringify({ fs13, fs6, fs120 }));
}

// ---------------------------------------------------------------------------
// THE ROSTER AND THE RESOLVER
// ---------------------------------------------------------------------------
// ---- PARKED - SUPERSEDED by TOOLS #10 item 10 (Nick, Oct 24: Titillium Web + Source Sans 3 join the roster as the Flux / Machina defaults) ----
// The roster was nine faces; it is eleven now. Kept VERBATIM below and no longer run; the successor follows, and the original is run as a PARKED RECORD (it must now fail, for exactly that reason).
// const NINE = ['Crimson Pro', 'Lora', 'EB Garamond', 'Source Serif 4', 'Times New Roman', 'Figtree', 'Atkinson Hyperlegible', 'Arial', 'Courier Prime'];
// ok('ROSTER: exactly the nine approved faces, by name', JSON.stringify(M.ROSTER.map((f) => f.name)) === JSON.stringify(NINE), JSON.stringify(M.ROSTER.map((f) => f.name)));
// ------------------------------------------------------------------
const NINE = ['Crimson Pro', 'Lora', 'EB Garamond', 'Source Serif 4', 'Times New Roman', 'Figtree', 'Atkinson Hyperlegible', 'Arial', 'Courier Prime'];
const ELEVEN = ['Crimson Pro', 'Lora', 'EB Garamond', 'Source Serif 4', 'Times New Roman', 'Figtree', 'Source Sans 3', 'Titillium Web', 'Atkinson Hyperlegible', 'Arial', 'Courier Prime'];
ok('ROSTER [item-10 successor]: the nine approved faces plus the two theme defaults (Source Sans 3, Titillium Web), by name, in this order', JSON.stringify(M.ROSTER.map((f) => f.name)) === JSON.stringify(ELEVEN), JSON.stringify(M.ROSTER.map((f) => f.name)));
ok('ROSTER [parked record]: the ORIGINAL (exactly nine) now fails ONLY because two faces joined (the nine are all still there, in order)', JSON.stringify(M.ROSTER.map((f) => f.name)) !== JSON.stringify(NINE) && JSON.stringify(M.ROSTER.map((f) => f.name).filter((n) => NINE.includes(n))) === JSON.stringify(NINE), '');
const TNR = M.rosterFace('Times New Roman'); const ARIAL = M.rosterFace('Arial');
ok('ROSTER: Times New Roman and Arial are NAMED (source "named"), installed-first, with Tinos / Arimo as the metric-compatible fallback in the stack',
  TNR.source === 'named' && TNR.fallback === 'Tinos' && /^'Times New Roman', 'Tinos'/.test(TNR.stack) && ARIAL.source === 'named' && ARIAL.fallback === 'Arimo' && /^'Arial', 'Arimo'/.test(ARIAL.stack),
  JSON.stringify([TNR.stack, ARIAL.stack]));
ok('ROSTER: the stored form of a named face carries its fallback; a bundled one does not', JSON.stringify(M.storedFaceFor(TNR)) === JSON.stringify({ name: 'Times New Roman', generic: 'serif', source: 'named', fallback: 'Tinos' }) && !('fallback' in M.storedFaceFor(M.rosterFace('Lora'))), JSON.stringify(M.storedFaceFor(TNR)));
ok('SIZE-ADJUST (Fable\'s ruling): every face carries sizeAdjust and every one is 1 — the number is literal printed points; the field is the seam', M.ROSTER.every((f) => f.sizeAdjust === 1), '');
ok('RESOLVER: a known face resolves to its stack; an absent face resolves to nothing (the theme/voice face stands)', M.faceStack(M.storedFaceFor(M.rosterFace('Lora'))) === "'Lora Variable', Georgia, serif" && M.faceStack(undefined) === undefined, '');
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 2
ok('FALLBACK IN KIND [item-11 successor]: a face this build does not know (source named / file) still renders its own name, then its generic class (a serif to a serif, a monospace to a monospace, never a sans)',
  /'Some Named Font', Georgia, serif$/.test(M.faceStack({ name: 'Some Named Font', generic: 'serif', source: 'named' })) && /monospace$/.test(M.faceStack({ name: 'X', generic: 'monospace', source: 'file' })) && /sans-serif$/.test(M.faceStack({ name: 'Y', generic: 'sans-serif', source: 'named' })),
  M.faceStack({ name: 'Some Named Font', generic: 'serif', source: 'named' }));
ok('FALLBACK [item-11]: a face from THIS device (source "device") falls back to the theme\'s default - its own name, then var(--font-prose) - never to a generic class, whatever generic it carries',
  M.faceStack({ name: 'Some Device Font', generic: 'serif', source: 'device' }) === "'Some Device Font', var(--font-prose)" && M.faceStack({ name: 'X', generic: 'monospace', source: 'device' }) === "'X', var(--font-prose)" && M.faceStack({ name: 'Y', generic: 'sans-serif', source: 'device' }) === "'Y', var(--font-prose)",
  M.faceStack({ name: 'Some Device Font', generic: 'serif', source: 'device' }));
ok('FALLBACK IN KIND [parked record]: the ORIGINAL (a device face falls to Georgia, serif) now fails ONLY because a device face falls to the theme default', !/'Some Device Font', Georgia, serif$/.test(M.faceStack({ name: 'Some Device Font', generic: 'serif', source: 'device' })), '');
ok('RESOLVER: a hostile name cannot break out of the font-family value (quotes and backslashes are stripped)', !/[\\]/.test(M.faceStack({ name: "A'; } body { x:", generic: 'serif', source: 'device' })) && (M.faceStack({ name: "A'; } body { x:", generic: 'serif', source: 'device' }).match(/'/g) || []).length === 2, M.faceStack({ name: "A'; } body { x:", generic: 'serif', source: 'device' }));

// ---------------------------------------------------------------------------
// LOAD ON CHOOSE, DEFAULT EAGER — read from main.tsx (the eager list) and the BUILD (what actually ships)
// ---------------------------------------------------------------------------
const mainSrc = readFileSync(join(SRC, 'main.tsx'), 'utf8');
const eagerImports = [...mainSrc.matchAll(/^import '(@fontsource[^']*)';/gm)].map((m) => m[1]);
const NEW_SIX = ['lora', 'eb-garamond', 'source-serif-4', 'atkinson-hyperlegible', 'tinos', 'arimo'];
ok('LOAD-ON-CHOOSE: main.tsx imports NONE of the six new families eagerly (the eager list did not grow)', NEW_SIX.every((n) => !eagerImports.some((i) => i.includes(`/${n}`))), JSON.stringify(eagerImports));
ok('LOAD-ON-CHOOSE [item 10]: main.tsx imports neither Source Sans 3 nor Titillium Web eagerly (the two new roster faces; the eager list did not grow)', ['source-sans-3', 'titillium-web'].every((n) => !eagerImports.some((i) => i.includes(`/${n}`))), JSON.stringify(eagerImports));
ok('LOAD-ON-CHOOSE: the roster\'s eager faces are exactly the ones main.tsx imports (Crimson Pro, Figtree, Courier Prime), and every other face has a real loader',
  JSON.stringify(M.ROSTER.filter((f) => f.eager).map((f) => f.name).sort()) === JSON.stringify(['Courier Prime', 'Crimson Pro', 'Figtree'])
  && ['crimson-pro', 'figtree', 'courier-prime'].every((n) => eagerImports.some((i) => i.includes(`/${n}`)))
  && M.ROSTER.filter((f) => !f.eager).every((f) => f.load.toString() !== M.ROSTER[0].load.toString()), '');

// The BUILD: run it, then read what shipped.
let buildNote = '';
const dist = join(desktop, 'dist-web');
try { execFileSync('pnpm', ['run', 'build:web'], { cwd: desktop, stdio: 'ignore', shell: true }); } catch (e) { buildNote = `build failed: ${e.message}`; }
const files = []; const scan = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) scan(p); else files.push({ p, rel: relative(dist, p).split('\\').join('/'), size: statSync(p).size }); } };
if (existsSync(dist)) scan(dist);
ok('BUILD: the web build ran and produced output (a scan of an empty directory proves nothing)', files.length > 20 && !buildNote, `${files.length} files ${buildNote}`);
ok('LICENCE GUARD: no Times New Roman or Arial font file ships in the build output — only Tinos and Arimo (open) do', !files.some((f) => /(^|[\/_-])(times|timesnewroman|tnr|arial|arialmt)[\w-]*\.(woff2?|ttf|otf)$/i.test(f.rel)) && files.some((f) => /tinos/i.test(f.rel)) && files.some((f) => /arimo/i.test(f.rel)),
  `tinos ${files.filter((f) => /tinos/i.test(f.rel)).length} · arimo ${files.filter((f) => /arimo/i.test(f.rel)).length} files`);
const html = existsSync(join(dist, 'index.html')) ? readFileSync(join(dist, 'index.html'), 'utf8') : '';
const eagerCss = [...html.matchAll(/(?:href|src)="\.\/(assets\/[^"]+\.css)"/g)].map((m) => m[1]);
const eagerCssText = eagerCss.map((f) => readFileSync(join(dist, f), 'utf8')).join('\n');
// PARKED (Fable, Dec 24, the L119 join: a letter in a story names EB Garamond in the sheet, as a rule that uses it; the face itself still comes on its own. What is asked is the @font-face, as the line says). As it stood:
//>ok('LOAD-ON-CHOOSE (the build): the eagerly-loaded CSS carries @font-face for the default faces and NONE of the six new families', eagerCss.length >= 1 && /Crimson Pro Variable/.test(eagerCssText) && NEW_SIX.every((n) => !new RegExp(`font-family:\\s*['"]?${n.replace(/-/g, '[ -]')}`, 'i').test(eagerCssText)), `${eagerCss.length} eager css file(s), ${Math.round(eagerCssText.length / 1024)} KB`);
const eagerFaces = (eagerCssText.match(/@font-face\s*\{[^}]*\}/g) || []).join('\n');
ok('LOAD-ON-CHOOSE (the build): the eagerly-loaded CSS carries @font-face for the default faces and NONE of the six new families', eagerCss.length >= 1 && /Crimson Pro Variable/.test(eagerCssText) && NEW_SIX.every((n) => !new RegExp(`font-family:\\s*['"]?${n.replace(/-/g, '[ -]')}`, 'i').test(eagerFaces)), `${eagerCss.length} eager css file(s), ${Math.round(eagerCssText.length / 1024)} KB`);
const cssFiles = files.filter((f) => f.rel.endsWith('.css'));
const lazyFamilies = NEW_SIX.filter((n) => cssFiles.some((f) => !eagerCss.includes(f.rel) && new RegExp(`font-family:\\s*['"]?${n.replace(/-/g, '[ -]')}`, 'i').test(readFileSync(f.p, 'utf8'))));
ok('LOAD-ON-CHOOSE (the build): each of the six new families is in a SEPARATE lazily-fetched CSS chunk, so choosing fetches it and opening the app does not', lazyFamilies.length === 6, JSON.stringify(lazyFamilies));
const NEW_TWO = ['source-sans-3', 'titillium-web'];   // TOOLS #10 item 10: the Flux / Machina default faces - they load WITH their theme (store/themeFontFaces.ts) or on choose, never eagerly
ok('LOAD-ON-CHOOSE (the build) [item 10]: Source Sans 3 and Titillium Web are in SEPARATE lazily-fetched CSS chunks and NOT in the eager CSS (each theme\'s default loads with its theme; Arbor\'s EB Garamond too - it is one of the six above)', NEW_TWO.every((n) => !new RegExp(`font-family:\\s*['"]?${n.replace(/-/g, '[ -]')}`, 'i').test(eagerCssText)) && NEW_TWO.every((n) => cssFiles.some((f) => !eagerCss.includes(f.rel) && new RegExp(`font-family:\\s*['"]?${n.replace(/-/g, '[ -]')}`, 'i').test(readFileSync(f.p, 'utf8')))), '');
const eagerBytes = files.filter((f) => eagerCss.includes(f.rel) || /assets\/index-[^/]*\.js$/.test(f.rel)).reduce((n, f) => n + f.size, 0);
ok('REPORT: eager entry bytes (the entry JS + eager CSS) — recorded so the next change can be compared, not judged', true, `${Math.round(eagerBytes / 1024)} KB across ${eagerCss.length + 1} files; lazy font CSS ${cssFiles.length - eagerCss.length} chunk(s)`);

// ---------------------------------------------------------------------------
// HIS LAW, MADE ASSERTABLE STATICALLY — the control's elements and where it is mounted (the rendered counts are item207.mjs's)
// ---------------------------------------------------------------------------
const src = (rel) => readFileSync(join(SRC, rel), 'utf8').replace(/\r\n/g, '\n');
const noComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const ctlShape = (t) => {
  const code = noComments(t);
  const inputs = (code.match(/<input\b/g) || []).length;
  const guarded = /form === 'full' && \(\s*<input\b/.test(code);
  return {
    buttons: (code.match(/<button\b/g) || []).length,
    inputs,
    inputGuardedByFullForm: inputs === 0 || guarded,
    addDoor: /add a font|addFont/i.test(code),
    caption: /wz-sliver-h|<label\b|<h[1-6]\b|<legend\b/.test(code),
  };
};
const shape = ctlShape(src('components/TypeControl.tsx'));
const coreParks = {};   // FONT-SPAN: the default leg's observations, for the parked leg's records
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 3
// SUPERSEDED (Dec 15, CHAT 1 for POLISH's Text tab second pass `8cb061ac0`, cleared by Fable 6:48 pm: behind `?textv2=1` the two scopes are icons inside the Font box, so the control has two more buttons in source (10), the word scopes sit behind `!scopeIcons`, the face button is built as `faceButton` and returned alone when the switch is off, and the Sliver passes `scopeIcons={v2}`). The original, verbatim:
// const scopeOnly = /\{scope && \(\s*<>\s*<div className="wz-type-scopes"[\s\S]*?<button[\s\S]*?<button[\s\S]*?<\/div>/.test(noComments(src('components/TypeControl.tsx')))
//   && /\{!scope && <button/.test(noComments(src('components/TypeControl.tsx')));
const scopeOnly = /\{scope && \(\s*<>\s*\{!scopeIcons && <div className="wz-type-scopes"[\s\S]*?<button[\s\S]*?<button[\s\S]*?<\/div>/.test(noComments(src('components/TypeControl.tsx')))
  && /\{!scope && <button/.test(noComments(src('components/TypeControl.tsx')));
coreParks.minimal = { ...shape, scopeOnly };
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 4
const tcSrc = noComments(src('components/TypeControl.tsx'));
// SUPERSEDED (Dec 15, CHAT 1 for POLISH's Text tab second pass `8cb061ac0`, cleared by Fable 6:48 pm: behind `?textv2=1` the two scopes are icons inside the Font box, so the control has two more buttons in source (10), the word scopes sit behind `!scopeIcons`, the face button is built as `faceButton` and returned alone when the switch is off, and the Sliver passes `scopeIcons={v2}`). The original, verbatim:
// const scopeFaceBtn = /\{scope && \(\s*<>\s*<div className="wz-type-scopes"[\s\S]*?<\/div>\s*<button\s+type="button"\s+className="wz-type-face"[\s\S]*?aria-expanded=\{listOpen\}[\s\S]*?onClick=\{\(\) => setListOpen\(\(o\) => !o\)\}[\s\S]*?<ul className="wz-type-list wz-type-list-inline"[^>]*hidden=\{!listOpen\}/.test(tcSrc);
const scopeFaceBtn = /\{scope && \(\s*<>\s*\{!scopeIcons && <div className="wz-type-scopes"[\s\S]*?<\/div>\}\s*\{\(\(\) => \{\s*const faceButton = \(\s*<button\s+type="button"\s+className="wz-type-face"[\s\S]*?aria-expanded=\{listOpen\}[\s\S]*?onClick=\{\(\) => setListOpen\(\(o\) => !o\)\}[\s\S]*?<ul className="wz-type-list wz-type-list-inline"[^>]*hidden=\{!listOpen\}/.test(tcSrc);
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 5
// SUPERSEDED (Dec 15, CHAT 1 for POLISH's Text tab second pass `8cb061ac0`, cleared by Fable 6:48 pm: behind `?textv2=1` the two scopes are icons inside the Font box, so the control has two more buttons in source (10), the word scopes sit behind `!scopeIcons`, the face button is built as `faceButton` and returned alone when the switch is off, and the Sliver passes `scopeIcons={v2}`). The original, verbatim:
// ok('MINIMAL [size-box successor]: the control is a face button (unscoped hosts) OR the two scope buttons + a face button that opens the COLLAPSED list (scoped hosts), plus the `-` `+` pair and the add-font form - 8 buttons and 2 inputs in source, the NUMBER input in EVERY form (TOOLS #14: not guarded to the full form)',
//   shape.buttons === 8 && scopeFaceBtn && /\{!scope && <button/.test(tcSrc) && shape.inputs === 2 && /\n\s*<input\s+className="wz-type-num"/.test(tcSrc) && !shape.inputGuardedByFullForm, JSON.stringify({ ...coreParks.minimal, scopeFaceBtn }));
// ok('MINIMAL [parked record]: the ORIGINAL (5 buttons) now fails ONLY because the scoped form gained its face button and the add-font form (8)', !(shape.buttons === 5 && scopeOnly && shape.inputs === 1 && shape.inputGuardedByFullForm) && shape.buttons === 8, JSON.stringify({ buttons: shape.buttons }));
ok('MINIMAL [size-box successor]: the control is a face button (unscoped hosts) OR the two scope buttons + a face button that opens the COLLAPSED list (scoped hosts), plus the `-` `+` pair and the add-font form - 10 buttons (two of them the Text tab\'s icon scopes) and 2 inputs in source, the NUMBER input in EVERY form (TOOLS #14: not guarded to the full form)',
  shape.buttons === 10 && scopeFaceBtn && /if \(!scopeIcons\) return faceButton;/.test(tcSrc) && /\{!scope && <button/.test(tcSrc) && shape.inputs === 2 && /\n\s*<input\s+className="wz-type-num"/.test(tcSrc) && !shape.inputGuardedByFullForm, JSON.stringify({ ...coreParks.minimal, scopeFaceBtn }));
ok('MINIMAL [parked record]: the ORIGINAL (5 buttons) now fails ONLY because the scoped form gained its face button and the add-font form, and then the two icon scopes (10)', !(shape.buttons === 5 && scopeOnly && shape.inputs === 1 && shape.inputGuardedByFullForm) && shape.buttons === 10, JSON.stringify({ buttons: shape.buttons }));
ok('COLLAPSED (item 9): the scoped list is HIDDEN until the face button is pressed - hidden={!listOpen}, listOpen starts false, and Esc / an outside press close it', /const \[listOpen, setListOpen\] = useState\(false\)/.test(tcSrc) && /hidden=\{!listOpen\}/.test(tcSrc) && /if \(!open && !listOpen\) return undefined;/.test(tcSrc) && /if \(e\.key === 'Escape'\) close\(\)/.test(tcSrc), '');
{
  const sut = tcSrc.replace('hidden={!listOpen}', '');
  const sut2 = tcSrc.replace('useState(false);\n  const rootRef', 'useState(true);\n  const rootRef').replace('const [listOpen, setListOpen] = useState(false)', 'const [listOpen, setListOpen] = useState(true)');
  ok('MUTANT: the scoped list loses its `hidden` (it would always show) - COLLAPSED must go RED (the mutation LANDED)', sut !== tcSrc && !/hidden=\{!listOpen\}/.test(sut), '');
  ok('MUTANT: the scoped list starts OPEN - COLLAPSED must go RED (the mutation LANDED)', sut2 !== tcSrc && !/const \[listOpen, setListOpen\] = useState\(false\)/.test(sut2), '');
}
ok('MINIMAL: no caption or heading of any kind in the control (no label, legend or heading element, no eyebrow class) — a control\'s name lives in its aria-label', !shape.caption, JSON.stringify(shape));
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 6
const tcAdd = noComments(src('components/TypeControl.tsx'));
const addRowScoped = /\{addRow\(\)\}\s*<\/ul>\s*<\/>/.test(tcAdd) && (tcAdd.match(/\{addRow\(\)\}/g) || []).length === 1;   // the one call sits inside the scoped list, never the unscoped popup
ok('ADD DOOR [item-11 successor]: the control carries "Add a font..." in the SCOPED form only - one addRow() call, inside the scoped list, and none in the unscoped (Free Write / Revise) list (his Q2)', addRowScoped && /typeAddFont/.test(tcAdd), '');
ok('NO ADD DOOR [parked record]: the ORIGINAL (no Add row anywhere in the control) now fails ONLY because the scoped form has one', shape.addDoor && addRowScoped, '');
const LBL = M.faceNameFromStack;
ok('LABEL: the unchosen face is named from what ACTUALLY renders — the first family of the resolved --font-prose, quotes and " Variable" removed (Crimson Pro, Figtree, and under the Flux voice Chakra Petch — never the voice dial\'s own word)',
  LBL("'Crimson Pro Variable', Georgia, serif") === 'Crimson Pro' && LBL("'Figtree Variable', system-ui, sans-serif") === 'Figtree' && LBL("'Chakra Petch', sans-serif") === 'Chakra Petch' && LBL('Georgia, serif') === 'Georgia' && LBL('') === null && LBL(null) === null && LBL('  ') === null,
  JSON.stringify([LBL("'Crimson Pro Variable', Georgia, serif"), LBL("'Chakra Petch', sans-serif"), LBL('')]));
ok('LABEL: the control reads the resolved --font-prose, not the voice attribute (no data-voice lookup remains in it)',
  /getPropertyValue\('--font-prose'\)/.test(src('components/TypeControl.tsx')) && !/data-voice/.test(noComments(src('components/TypeControl.tsx'))), '');
const sliverSrc = src('components/Sliver.tsx');
const mount = sliverSrc.match(/content\.type && \(\s*<div className="wz-sliver-section wz-sliver-type">[\s\S]*?<\/div>\s*\)\}/);
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 7
const mountC3 = sliverSrc.match(/\{\(content\.kind === 'freewrite' \|\| content\.kind === 'draft' \|\| content\.kind === 'revise'\) && content\.type(?: && [^\n]*?)? && \(\s*<div className="wz-sliver-section wz-sliver-type">[\s\S]*?<\/div>\s*\)\}/);
// SUPERSEDED (Dec 15, CHAT 1 for POLISH's Text tab second pass `8cb061ac0`, cleared by Fable 6:48 pm: behind `?textv2=1` the two scopes are icons inside the Font box, so the control has two more buttons in source (10), the word scopes sit behind `!scopeIcons`, the face button is built as `faceButton` and returned alone when the switch is off, and the Sliver passes `scopeIcons={v2}`). The original, verbatim:
// ok('MOUNT [C3 successor, guard-tolerant]: the sliver mounts the control on the Free Write, Draft and Revise arms only (any further guard allowed), in one section headed "Typeface" (the lexicon\'s railTypeface) with the control directly beneath',
//   !!mountC3 && /^[^]*?<div className="wz-sliver-h">\{t\('railTypeface'\)\}<\/div><TypeControl \{\.\.\.content\.type\} \/>/.test(mountC3[0]) && (mountC3[0].match(/wz-sliver-h/g) || []).length === 1, mountC3 ? 'found' : 'mount block not found');
ok('MOUNT [C3 successor, guard-tolerant]: the sliver mounts the control on the Free Write, Draft and Revise arms only (any further guard allowed), in one section headed "Typeface" (the lexicon\'s railTypeface) with the control directly beneath',
  !!mountC3 && /^[^]*?<div className="wz-sliver-h">\{t\('railTypeface'\)\}<\/div><TypeControl \{\.\.\.content\.type\} scopeIcons=\{v2\} \/>/.test(mountC3[0]) && (mountC3[0].match(/wz-sliver-h/g) || []).length === 1, mountC3 ? 'found' : 'mount block not found');
const pe = src('pages/PageEditor.tsx');
// ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 8
const formsNow = {
  // SUPERSEDED (VISUAL 1a.3: the state the drawer reads is named instrumentNow; Free Write still passes the SMALL form, and none in INK), kept verbatim:
  // freeWriteSmall: /type: instrument === 'ink' \? undefined : typeMember\('small'\)/.test(pe),
  freeWriteSmall: /type: instrumentNow === 'ink' \? undefined : typeMember\('small'\)/.test(pe),
  draftFullScoped: /kind: 'draft',[\s\S]*?type: typeMember\('full', true\)/.test(pe),
  reviseFullUnscoped: /kind: 'revise', type: typeMember\('full'\)/.test(pe),
};
coreParks.forms = formsNow;
ok('FORMS [typewriter-scope successor]: Draft still passes the FULL form WITH the Selection scope regardless of Typewriter\'s own state - the Typeface section is a sibling of the Format fieldset `formatLocked` disables, never inside it',
  formsNow.freeWriteSmall && formsNow.draftFullScoped && formsNow.reviseFullUnscoped
  && mountC3 && !/fieldset|formatLocked/.test(mountC3[0]), JSON.stringify(formsNow));

// FORMAT LOCK [typewriter-scope successor]: a new, empty Arbor Draft page opens with Typewriter
// ON (the theme's own default for an empty page) and the Format section is disabled while it is.
const ws = src('store/writingSettings.ts');
const th = src('store/theme.ts');
// WIRE IN (Nov 12): typewriterForPage now opens with `if (getTheme() === 'flux') return false;` (the paper Typewriter is retired in Flux), after one comment line; the rest of the body is unchanged
const pureReadWIRe = /export function typewriterForPage\(id: string, empty: boolean\): boolean \{\s*(?:\/\/[^\n]*\n\s*)?if \(getTheme\(\) === 'flux'\) return false;\s*const saved = readPageTypewriter\(id\);\s*return saved \?\? \(empty \? THEME_CONFIG\[getTheme\(\)\]\.typewriterDefault : false\);\s*\}/;
const formatLockNow = {
  arborDefaultOn: /plateau: \{ typewriterDefault: true \}/.test(th),
  pureRead: /export function typewriterForPage\(id: string, empty: boolean\): boolean \{\s*const saved = readPageTypewriter\(id\);\s*return saved \?\? \(empty \? THEME_CONFIG\[getTheme\(\)\]\.typewriterDefault : false\);\s*\}/.test(ws),
  pureReadWI: pureReadWIRe.test(ws),   // WIRE IN (Nov 12): the same read, tolerant of the Flux early return that typewriterForPage now opens with
  pageIdEmptyWired: /pageId: id,\s*pageEmpty: textRef\.current\.trim\(\)\.length === 0,/.test(pe),
  formatLockedReadsPerPage: /const formatLocked = content\.kind === 'draft' \? typewriterForPage\(content\.pageId, content\.pageEmpty\) : settings\.typewriter;/.test(sliverSrc),
  fieldsetGatedByIt: /disabled=\{formatLocked\}/.test(sliverSrc),
};
// FREE WRITE = TYPEWRITER successor reads: the source with its comments stripped, by this file's own noComments above (a SUPERSEDED note quoting the old line must not satisfy a live read)
const formatLockFW = {
  pureFalse: /export function typewriterForPage\(_id: string, _empty: boolean\): boolean \{\s*return false;\s*\}/.test(noComments(ws)),
  lockedEverywhereButDraft: /const formatLocked = content\.kind !== 'draft';/.test(noComments(sliverSrc)) && !/typewriterForPage|settings\.typewriter/.test(noComments(sliverSrc)),
  fieldsetGatedByIt: /disabled=\{formatLocked\}/.test(noComments(sliverSrc)),
};
formatLockFW.ok = formatLockFW.pureFalse && formatLockFW.lockedEverywhereButDraft && formatLockFW.fieldsetGatedByIt;
// ---- PARKED - SUPERSEDED (Nov 12, Wire In: Fable's go "BUILD the Corridor on its own in today's Flux"): typewriterForPage now opens with its Flux early return (the paper Typewriter is retired in Flux),
// which outran `pureRead`'s literal body match. The claim itself never broke (an empty ARBOR Draft page still opens with Typewriter ON; Arbor's read is unchanged). Kept VERBATIM below and no longer run;
// the successor follows (it reads the same body with the early return allowed), and the original is run as a PARKED RECORD (HARNESS_PARKED=1). ----
// ok('FORMAT LOCK [typewriter-scope successor]: a new, empty Arbor Draft page opens with Typewriter ON (the theme\'s own default for an empty page) and the Format section is disabled while it is',
//   formatLockNow.arborDefaultOn && formatLockNow.pureRead && formatLockNow.pageIdEmptyWired
//   && formatLockNow.formatLockedReadsPerPage && formatLockNow.fieldsetGatedByIt, JSON.stringify(formatLockNow));
// ------------------------------------------------------------------
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter (typewriterForPage answers false, no page opens with it ON) and the Format section is locked on every surface but Draft; the original, verbatim:
// ok('FORMAT LOCK [Wire In successor]: a new, empty Arbor Draft page opens with Typewriter ON (the theme\'s own default for an empty page) and the Format section is disabled while it is (typewriterForPage answers false for Flux first, where the paper Typewriter is retired, then reads as before)',
//   formatLockNow.arborDefaultOn && formatLockNow.pureReadWI && formatLockNow.pageIdEmptyWired
//   && formatLockNow.formatLockedReadsPerPage && formatLockNow.fieldsetGatedByIt, JSON.stringify(formatLockNow));
ok('FORMAT LOCK [Free Write = Typewriter successor]: Draft never runs the Typewriter (typewriterForPage answers false and reads no storage), so the Format section is locked on every surface but Draft and its fieldset is gated by that one value (comments stripped)',
  formatLockFW.ok, JSON.stringify(formatLockFW));
coreParks.formatLock = formatLockNow;
ok('SCREENPLAY: absent, not greyed — the screenplay editor passes no `type` to its sliver content (its face is the format\'s)',
  !/\btype:\s*(typeMember|\{)/.test(noComments(src('components/ScriptEditor.tsx'))), '');
const be = srcText(SRC, 'components/BoardEditor.tsx').replace(/\r\n/g, '\n');   // #13 step 10g: the module and its parts, joined
ok('CARD: the card\'s styling dock mounts the SMALL form (no number), in the popup only', /<TypeControl form="small"/.test(be) && !/<TypeControl form="full"/.test(be), '');
const per = srcText(SRC, 'store/persistence.ts').replace(/\r\n/g, '\n');   // #13 step 10h: the barrel's parts, joined
ok('CARD COPY: copyCardToBoard carries fontFace and fontSize (a copy that came back in the everyday font is not the same card)',
  /fontFace !== undefined \? \{ fontFace: box\.fontFace \}/.test(per) && /fontSize !== undefined \? \{ fontSize: box\.fontSize \}/.test(per), '');
ok('NO SCHEMA (207a): the server is untouched — no migration or sync.ts mapper mentions face or size',
  !/fontFace|fontSize|pageSettings\.face/.test(readFileSync(join(desktop, '..', 'server', 'src', 'sync.ts'), 'utf8')) && !/fontFace|font_face/.test(readFileSync(join(desktop, '..', 'server', 'src', 'migrate.ts'), 'utf8')), '');

// ---------------------------------------------------------------------------
// FALSIFICATION — mutate the SHIPPED source in memory; each mutation asserted to land; each must turn a check red
// ---------------------------------------------------------------------------
const mutant = async (name, overrides, red) => {
  let W;
  try { W = await load(overrides); } catch (e) { ok(`FALSIFICATION ${name}: the mutation LANDED`, false, e.message); return; }
  const wentRed = red(W);
  ok(`FALSIFICATION ${name} — must go RED`, wentRed, wentRed ? '' : 'GREEN — the checks above would not notice');
};
await mutant('M1 the ladder\'s two-point band is dropped', { 'store/fontSize.ts': swap('for (let n = 20; n <= 30; n += 2) out.push(n);', '') }, (W) => JSON.stringify(walk(11, W.stepUp)) !== JSON.stringify(expectedUp));
await mutant('M2 `+` is allowed to reach 120', { 'store/fontSize.ts': swap('n <= SIZE_STEP_MAX; n += 4', 'n <= 122; n += 2') }, (W) => W.stepUp(118) !== null);
await mutant('M3 the default is no longer today\'s rendering (an untouched page would emit a rule)', { 'store/fontSize.ts': swap('export const SIZE_DEFAULT = 11;', 'export const SIZE_DEFAULT = 12;') }, (W) => JSON.stringify(W.pageTypeStyle(undefined, undefined)) !== '{}' || W.pageTypeStyle(undefined, 11).fontSize !== undefined);
await mutant('M4 a face is size-adjusted (the literal-points ruling broken)', { 'store/fontRoster.ts': swap("name: 'Arial', generic: 'sans-serif', source: 'named', fallback: 'Arimo', group: 'sans', sizeAdjust: 1", "name: 'Arial', generic: 'sans-serif', source: 'named', fallback: 'Arimo', group: 'sans', sizeAdjust: 0.9") }, (W) => !W.ROSTER.every((f) => f.sizeAdjust === 1));
await mutant('M5 the fallback stops being faithful in kind (a serif falls back to a sans)', { 'store/fontRoster.ts': swap("serif: 'Georgia, serif',", "serif: 'system-ui, sans-serif',") }, (W) => !/serif$/.test(W.faceStack({ name: 'Q', generic: 'serif', source: 'device' })) || /system-ui/.test(W.faceStack({ name: 'Q', generic: 'serif', source: 'device' })));
await mutant('M6 a name is no longer sanitised (a hostile font name breaks out of the value)', { 'store/fontRoster.ts': swap("n.replace(/['\\\\]/g, '')", 'n') }, (W) => (W.faceStack({ name: "A'; } body { x:", generic: 'serif', source: 'device' }).match(/'/g) || []).length !== 2);
await mutant('M7 Times New Roman loses its open fallback', { 'store/fontRoster.ts': swap("stack: \"'Times New Roman', 'Tinos', Times, serif\"", "stack: \"'Times New Roman', Times, serif\"") }, (W) => !/'Tinos'/.test(W.rosterFace('Times New Roman').stack));
await mutant('M11 the unchosen label keeps the " Variable" suffix (the package\'s name leaks to the writer)', { 'store/fontRoster.ts': swap(".replace(/ Variable$/, '')", '') }, (W) => W.faceNameFromStack("'Crimson Pro Variable', Georgia, serif") !== 'Crimson Pro');

{
  const t = src('components/TypeControl.tsx');
  const landed = (mutated) => mutated !== t;
  const extraButton = t.replace('</div>\n  );\n}', '<button type="button">Add a font</button></div>\n  );\n}');
  ok('FALSIFICATION M8 an extra button (an add door) is added to the control — must go RED', landed(extraButton) && (ctlShape(extraButton).buttons !== 3 || ctlShape(extraButton).addDoor), '');
  // ARCHIVED PARK (#13 step 14): archive/item207-core.mjs.parked.md record 9

  // ---- PARKED 2026-11-10 (SUPERSEDED - ARBOR r17 lifted the size input into a `sizeInput` const at a different indent, so this anchor no longer lands; full pair 42928277885). Kept VERBATIM, no longer run; the successor follows. ----
  // const reguarded = t.replace('<input\n          className="wz-type-num"', "{form === 'full' && (<input\n          className=\"wz-type-num\"");
  // ok('FALSIFICATION M9 [size-box successor] the number input is guarded to the FULL form again (Free Write and a card lose it) - must go RED', landed(reguarded) && ctlShape(reguarded).inputGuardedByFullForm, '');
  // ------------------------------------------------------------------
  const reguardedB = t.replace(/<input\s+className="wz-type-num"/, "{form === 'full' && (<input className=\"wz-type-num\"");
  ok('FALSIFICATION M9 [sizeInput successor] the number input is guarded to the FULL form again (Free Write and a card lose it) - must go RED (anchor: the input\'s tag and class, any indent)', landed(reguardedB) && ctlShape(reguardedB).inputGuardedByFullForm, '');
  const captioned = t.replace('<div className="wz-type"', '<div className="wz-sliver-h">Type</div><div className="wz-type"');
  ok('FALSIFICATION M10 a heading is added above the control — must go RED', landed(captioned) && ctlShape(captioned).caption, '');
}
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter (typewriterForPage answers false, no page opens with it ON) and the Format section is locked on every surface but Draft; the original, verbatim:
// {
//   // M12 [Wire In successor]: typewriterForPage loses its Flux early return (the retired paper Typewriter would read a stored ON in Flux again) - the SAME source read FORMAT LOCK [Wire In successor] makes (pureReadWIRe) must go RED
//   const noGuard = ws.replace("  if (getTheme() === 'flux') return false;\n", '');
//   ok('FALSIFICATION M12 [Wire In successor] typewriterForPage loses its Flux early return - the FORMAT LOCK read of its body must go RED', noGuard !== ws && pureReadWIRe.test(ws) && !pureReadWIRe.test(noGuard), '');
// }
{
  // M12 [Free Write = Typewriter successor]: typewriterForPage reads this page's saved value again - the SAME source read FORMAT LOCK makes (pureFalse) must go RED
  const live = noComments(ws);
  const mutated = live.replace(/(export function typewriterForPage\(_id: string, _empty: boolean\): boolean \{\s*)return false;/, '$1return readPageTypewriter(_id) === true;');
  ok('FALSIFICATION M12 [Free Write = Typewriter successor] typewriterForPage reads the page\'s stored value again - the FORMAT LOCK read of its body must go RED', mutated !== live && /export function typewriterForPage\(_id: string, _empty: boolean\): boolean \{\s*return false;\s*\}/.test(live) && !/export function typewriterForPage\(_id: string, _empty: boolean\): boolean \{\s*return false;\s*\}/.test(mutated), '');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  // ---- PARKED - SUPERSEDED (2026-10-12): the line below said this file parks nothing; it now parks ONE. Kept verbatim:
  // Parks nothing: the roster, loader and ladder are new; no prior assertion is falsified by them.
  // FONT-SPAN (2026-10-16, chat 1's ledger 68) - a THIRD park: FORMS' literal `typeMember('full')` for Draft. Record frozen; it
  // re-verifies the new truth from the default leg's observation (coreParks.forms).
  { const f = coreParks.forms; parkedChecks.push({ name: 'PARKED (was "FORMS: Free Write passes the SMALL form (and none in INK), Draft and Revise pass the FULL form") - font-span: Draft passes the full form with its scope flag; live successor: FORMS [font-span successor]',
    pass: !!f && f.freeWriteSmall && f.draftFullScoped && f.reviseFullUnscoped, detail: JSON.stringify(f) }); }
  // TYPEWRITER-SCOPE (Fable Oct 21/22) - a FOURTH park: FORMS [font-span successor]'s own fixed-window regex was outrun by
  // typewriter-scope's pageId/pageEmpty insertion (the claim itself never broke). Record frozen; it re-verifies the new truth
  // from the default leg's observation (coreParks.forms, now read with an unbounded lazy match).
  { const f = coreParks.forms; parkedChecks.push({ name: 'PARKED (was "FORMS [font-span successor]: Free Write passes the SMALL form (and none in INK); Draft passes the FULL form WITH the Selection scope; Revise passes the FULL form WITHOUT it (no styling tools there by ruling)") - typewriter-scope: the gap between `kind: \'draft\',` and `type: typeMember(...)` grew past the regex\'s 200-char window when pageId/pageEmpty + a comment were inserted; live successors: FORMAT LOCK [typewriter-scope successor] + FORMS [typewriter-scope successor]',
    pass: !!f && f.freeWriteSmall && f.draftFullScoped && f.reviseFullUnscoped, detail: JSON.stringify(f) }); }
  // FONT-SPAN (2026-10-15) - a SECOND park: MINIMAL's three buttons, superseded by the scope pair. Record frozen; it re-verifies the new
  // truth from the default leg's observation (coreParks.minimal).
  // ---- PARKED VERBATIM - SUPERSEDED by TOOLS #10 items 9 + 11 (the scoped form gained its face button and the add-font form: 8 buttons, 2 inputs). The old record (5 buttons / 1 input) is kept below, no longer run; the successor follows. ----
  // { const m = coreParks.minimal; parkedChecks.push({ name: 'PARKED (was "MINIMAL (his law): the control is exactly a face button and a `-` `+` pair (3 buttons) plus ONE number input, and that input exists only in the full form") - font-span: 5 buttons in source, the scope pair only under `scope`; live successor: MINIMAL [font-span successor]',
  // pass: !!m && m.buttons === 5 && m.scopeOnly && m.inputs === 1 && m.inputGuardedByFullForm, detail: JSON.stringify(m) }); }
  // ------------------------------------------------------------------
  // ---- PARKED VERBATIM - SUPERSEDED by TOOLS #14 (Fable, Nov 2: the size box sits between `-` and `+` in EVERY form, small included). Kept below, no longer run; the successor follows. ----
  // { const m = coreParks.minimal; parkedChecks.push({ name: 'PARKED [item-9/11 successor] (was "MINIMAL (his law): the control is exactly a face button and a `-` `+` pair (3 buttons) plus ONE number input, and that input exists only in the full form") - font-span: 5 buttons in source, the scope pair only under `scope`; live successor: MINIMAL [font-span successor]',
  //   pass: !!m && m.buttons === 8 && m.scopeOnly && m.inputs === 2 && m.inputGuardedByFullForm, detail: JSON.stringify(m) }); }
  // ------------------------------------------------------------------
  // SUPERSEDED (Dec 15, CHAT 1 for POLISH's Text tab second pass `8cb061ac0`, cleared by Fable 6:48 pm: behind `?textv2=1` the two scopes are icons inside the Font box, so the control has two more buttons in source (10), the word scopes sit behind `!scopeIcons`, the face button is built as `faceButton` and returned alone when the switch is off, and the Sliver passes `scopeIcons={v2}`). The original, verbatim:
  //   { const m = coreParks.minimal; parkedChecks.push({ name: 'PARKED [size-box successor] (was "MINIMAL (his law): the control is exactly a face button and a `-` `+` pair (3 buttons) plus ONE number input, and that input exists only in the full form") - font-span, items 9/11, then TOOLS #14: 8 buttons, 2 inputs, the number in every form',
  //     pass: !!m && m.buttons === 8 && m.scopeOnly && m.inputs === 2 && !m.inputGuardedByFullForm, detail: JSON.stringify(m) }); }
  { const m = coreParks.minimal; parkedChecks.push({ name: 'PARKED [size-box successor] (was "MINIMAL (his law): the control is exactly a face button and a `-` `+` pair (3 buttons) plus ONE number input, and that input exists only in the full form") - font-span, items 9/11, then TOOLS #14, then the Text tab second pass: 10 buttons, 2 inputs, the number in every form',
    pass: !!m && m.buttons === 10 && m.scopeOnly && m.inputs === 2 && !m.inputGuardedByFullForm, detail: JSON.stringify(m) }); }
  // PAGE-SIZE (Oct 23, Fable's ruling a) - a FIFTH and SIXTH park: "11 = TODAY"'s explicit 11 and SIZE's 17px x n/11 formula. Records frozen;
  // each re-verifies the new truth from the default leg's observation (pageSizePark).
  { const p = pageSizePark; parkedChecks.push({ name: 'PARKED (was "11 = TODAY: an explicit 11 yields no font-size either (the default is the absence of a rule)") - page-size ruling a: 12 is the page default; 11 is a real smaller size', pass: !!p && p.defaultOk, detail: JSON.stringify(p) }); }
  { const p = pageSizePark; parkedChecks.push({ name: 'PARKED (was "SIZE: 12 renders 17px x 12/11 x the paper scale, and 6 / 120 scale the same way") - page-size ruling a: n x --wz-pt, real points in page units', pass: !!p && p.scaleOk, detail: JSON.stringify(p) }); }
  // ONE park (2026-10-12): MOUNT [C3 successor]'s literal-shape match, superseded by its guard-tolerant successor. The record
  // asserts the new truth: the guard-tolerant match finds the one Typeface section on this tree's Sliver.
  parkedChecks.push({ name: 'PARKED (was "MOUNT [C3 successor]: the sliver mounts the control on the Free Write, Draft and Revise arms only, in one section headed \\"Typeface\\" ...") - its literal `content.type && (` match read any further guard (phase1-drawers\' `&& allowed(\'typeface\')`) as a missing mount; live successor: MOUNT [C3 successor, guard-tolerant]',
    pass: !!mountC3, detail: mountC3 ? 'found' : 'mount block not found' });
  // WIRE IN (Nov 12) - a SEVENTH park: FORMAT LOCK [typewriter-scope successor]'s literal typewriterForPage body match, outrun by the Flux early return (the claim itself never broke).
  // Record frozen; it re-verifies the new truth from the default leg's observation (coreParks.formatLock, now read with the early return allowed).
  { const f = coreParks.formatLock; parkedChecks.push({ name: 'PARKED (was "FORMAT LOCK [typewriter-scope successor]: a new, empty Arbor Draft page opens with Typewriter ON (the theme\'s own default for an empty page) and the Format section is disabled while it is") - Wire In (Nov 12): typewriterForPage gained its Flux early return and the literal body match was outrun (the claim itself never broke); live successor: FORMAT LOCK [Wire In successor]',
    // SUPERSEDED (Free Write = Typewriter, Nov 19): the record re-verified the OLD claim from these reads; the original pass line, verbatim:
    //   pass: !!f && f.arborDefaultOn && f.pureReadWI && f.pageIdEmptyWired && f.formatLockedReadsPerPage && f.fieldsetGatedByIt, detail: JSON.stringify(f) }); }
    // it now records the truth the run measures: Draft never runs the Typewriter, the Format section is locked on every surface but Draft, and its fieldset is gated by that value
    pass: !!f && f.fieldsetGatedByIt && formatLockFW.ok, detail: JSON.stringify({ f, formatLockFW }) }); }
  console.log(parkedChecks.every((c) => c.pass)
    ? `\nITEM207-CORE PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed; SEVEN parks (the seventh: FORMAT LOCK's typewriterForPage body match, Wire In), the first six: page-size's two (11 = TODAY's explicit 11, SIZE's 17px formula), MOUNT [C3 successor]'s literal-shape match, MINIMAL's three buttons, FORMS' literal Draft form (font-span), and FORMS [font-span successor]'s own fixed-window regex (typewriter-scope)`
    : `\nITEM207-CORE PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}
const all = checks.concat(parkedChecks);
const pass = all.every((c) => c.pass);
console.log(pass ? `\nITEM207-CORE VERIFY: PASS (${all.length} checks)` : `\nITEM207-CORE VERIFY: FAIL — ${all.filter((c) => !c.pass).length}/${all.length} failed`);
process.exit(pass ? 0 : 1);
