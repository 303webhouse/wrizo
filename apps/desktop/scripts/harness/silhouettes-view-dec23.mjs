// SILHOUETTES: THE TRAY'S SCREEN, BROWSERLESS (INK, Dec 23, 11:40 pm; silhouettes brief, section 3, plain looks until the Wrizors' pictures stand for it). studio/people/PeopleTray.tsx drawn on the server by React and read as markup,
// and studio/people/view.ts (what the sheet draws) run as functions. Each check goes red first: its mutant is a line of the source made wrong, built again and asked again.
//   V  THE SHEET   twelve on one ground line; the pressed one has a brass bar; no dead ground between two people; no name is ever drawn
//   P  THE PARTS   Head, Hair, Build and Clothes always, Beard, Hat and Item when she has one; each picture cut to its part
//   T  THE TOOL    fetched on the first press of its mark (import(), never a static import); one stop for the keys; the Portrait tries her on and lets go; Keep is not drawn; the line slides in .45 s but not in Minimal
// Run: node scripts/harness/silhouettes-view-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const read = (...p) => lf(fs.readFileSync(path.join(SRC, ...p), 'utf8'));
const FILES = { view: ['studio', 'people', 'view.ts'], tray: ['studio', 'people', 'PeopleTray.tsx'], dice: ['studio', 'dice', 'studioDice.tsx'], css: ['styles', '56-studio-dice.css'] };
const SRCS = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, read(...f)]));
const J = JSON.stringify;
let n = 0, total = 0, failed = 0;

async function load(over = {}) {
  try {
    const res = await esbuild.build({
      stdin: { contents: "import { createElement } from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; export { createElement, renderToStaticMarkup }; export { default as PeopleTray } from './studio/people/PeopleTray'; export * from './studio/people/view'; export { SHAPES } from './studio/people/shapes'; export { PALETTES } from './studio/people/palettes'; export { trayStart, reduce, options as optionsOf } from './studio/people/tray'; export { throwTwelve, KINDS } from './studio/people/throw'; export { roomBox, say } from './studio/people/draw';", resolveDir: SRC, loader: 'ts' },
      bundle: true, write: false, format: 'esm', platform: 'browser', conditions: ['browser'], jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
      plugins: [{ name: 'over', setup(b) { for (const [k, f] of [['view', /people[\\/]view\.ts$/], ['tray', /people[\\/]PeopleTray\.tsx$/]]) b.onLoad({ filter: f }, () => ({ contents: over[k] ?? SRCS[k], loader: k === 'tray' ? 'tsx' : 'ts' })); } }],
    });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 160) }; }
}
const mut = (k, from, to) => { if (!SRCS[k].includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return SRCS[k].replace(from, to); };
const strip = (html) => html.replace(/<span [^>]*class="wz-ppl-sr"[^>]*>.*?<\/span>/g, '');
const texts = (html) => [...html.matchAll(/>([^<>]+)</g)].map((m) => m[1].trim()).filter(Boolean);
const count = (h, re) => (h.match(re) ?? []).length;

async function checks(over = {}, mods = {}) {
  const M = await load(over);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (M.error) { ok('V0 the module loads', false, M.error); return out; }
  const S = M.SHAPES, T = (id) => `«${id}»`, src = (k) => over[k] ?? SRCS[k];
  // the same twelve every time: the tray's start is a number, given by Math.random in the app
  const real = Math.random; Math.random = () => 0.31415;
  let html = ''; try { html = M.renderToStaticMarkup(M.createElement(M.PeopleTray, { t: T, active: true, onShut: () => {} })); } catch (e) { ok('V1 the tray is drawn', false, String(e.message).slice(0, 160)); return out; } finally { Math.random = real; }
  const names = new Set([...Object.values(S.faces), ...Object.values(S.hair), ...Object.values(S.beards), ...Object.values(S.hats), ...Object.values(S.clothes), ...Object.values(S.items), ...Object.values(S.builds)].map((q) => q.name).filter(Boolean));
  const quiet = strip(html), words = texts(quiet);
  const s0 = M.trayStart(5), line = s0.line, at = M.sheetOf(line);

  // V THE SHEET
  ok('V1 the sheet is twelve people on one sheet (twelve groups drawn, twelve options for a screen reader), the Rolled tag stands on it, the arrow back is shut with nothing before and Roll Again is open', count(html, /data-person="/g) === 12 && count(html, /role="option"/g) === 12 && html.includes('data-ppl-rolled') && /data-ppl-back[^>]*disabled/.test(html) && !/data-ppl-roll[^>]*disabled/.test(html), { groups: count(html, /data-person="/g), options: count(html, /role="option"/g) });
  ok('V2 the thirteen worlds stand in the order of their letters, none pressed', [...html.matchAll(/data-ppl-world="(\w)"/g)].map((m) => m[1]).join('') === 'famhwngpcrkts' && count(html, /data-ppl-world="\w" aria-pressed="false"/g) === 13);
  ok('V3 no shape\'s name is drawn: every word on the screen is one of the lexicon\'s (the names are for a screen reader only, in a line the eye never meets), and no tooltip carries one', words.every((w) => /^«[A-Za-z]+»$/.test(w) || w === '×') && ![...html.matchAll(/title="([^"]*)"/g)].some((m) => names.has(m[1])) && words.length > 5, { odd: words.filter((w) => !/^«[A-Za-z]+»$/.test(w) && w !== '×').slice(0, 6) });
  ok('V4 the names are there for a screen reader (each option says its person), and only there', [...html.matchAll(/<span id="wz-ppl-p\d+" role="option"[^>]*class="wz-ppl-sr">([^<]*)</g)].every((m) => m[1].length > 8) && count(html, /class="wz-ppl-sr"/g) === 12, { n: count(html, /class="wz-ppl-sr"/g) });
  ok('V5 Keep is not drawn: not a button, not a word, not a class (it waits for Nick\'s yes)', !/keep/i.test(html) && !/keep/i.test(src('tray').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')));
  const inner = M.sheetInner(line, at, 4, 7), same = M.sheetInner(line, at, 4, 4), none = M.sheetInner(line, at, null, null);
  const bar = [...inner.matchAll(/<rect class="wz-ppl-bar" x="([\d.-]+)" y="([\d.]+)" width="([\d.]+)" height="(\d+)"/g)][0];
  ok('V6 the pressed one has one brass bar under her feet, her own width, below the ground line; the pointed one has a quiet bar; the same one has only the brass; nobody has none', count(inner, /wz-ppl-bar/g) === 1 && !!bar && +bar[1] === at.from[4] && Math.abs(+bar[3] - (at.to[4] - at.from[4])) < 0.01 && +bar[2] > 690 && count(inner, /wz-ppl-point/g) === 1 && count(same, /wz-ppl-point/g) === 0 && count(same, /wz-ppl-bar/g) === 1 && count(none, /<rect/g) === 0, { bar: bar?.slice(1) });
  ok('V7 one ground line across the sheet and twelve people on it, each moved to her own place', count(inner, /<line class="wz-ppl-ground"/g) === 1 && count(inner, /data-person="\d+" transform="translate\(/g) === 12 && at.from.every((x, i) => i === 0 || x > at.to[i - 1] - 1e-6), { from: at.from.slice(0, 3) });
  let dead = 0, wrong = 0, last = -1;
  for (let x = -50; x < at.width + 50; x += 3) { const i = M.hit(at.from, at.to, x); if (i === null) dead++; else { if (i < last) wrong++; last = i; if (x >= at.from[i] && x <= at.to[i]) continue; const nearer = Math.min(Math.abs(x - at.to[i]), Math.abs(x - at.from[i])); const other = [i - 1, i + 1].filter((j) => j >= 0 && j < line.length).map((j) => Math.min(Math.abs(x - at.to[j]), Math.abs(x - at.from[j]))); if (other.some((d) => d < nearer - 1e-6)) wrong++; } }
  ok('V8 no dead ground: every point of the sheet (and beyond its ends) is a person\'s, in order, and a point in a gap is the nearer one\'s', dead === 0 && wrong === 0 && M.hit(at.from, at.to, -100) === 0 && M.hit(at.from, at.to, at.width + 100) === 11 && M.hit([], [], 5) === null, { dead, wrong });

  // W A PERSON PRESSED: the parts' pictures, the padlocks, the shapes to pick from, the colours
  const render = (st) => M.renderToStaticMarkup(M.createElement(M.PeopleTray, { t: T, active: true, onShut: () => {}, from: st }));
  const R = (st, a) => M.reduce(st, a);
  let pr = R(s0, { t: 'press', i: 4 }); pr = R(pr, { t: 'lock', kind: 'hair' });
  const hp = render(pr), who = pr.line[4], shapesOf = M.KINDS.filter((k) => who[k] !== 'none');
  ok('W1 a person pressed: a small picture for each of her parts (Head, Hair, Build, Clothes, and those she has), each with its padlock; only the one locked is shut', [...hp.matchAll(/data-ppl-part="(\w+)"/g)].map((m) => m[1]).join() === M.visibleKinds(who, ['hair']).join() && count(hp, /data-ppl-lock="\w+" aria-pressed="true"/g) === 1 && /data-ppl-lock="hair" aria-pressed="true"/.test(hp), { parts: [...hp.matchAll(/data-ppl-part="(\w+)"/g)].map((m) => m[1]).join() });
  ok('W2 before any press there are no pictures of parts and no padlocks', !/data-ppl-part/.test(html) && !/data-ppl-lock/.test(html));
  const ALL = { face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' };
  let sel = null; for (let i = 0; i < 12 && !sel; i++) for (const k of ['clothes', 'hat', 'item', 'face', 'hair']) if (!sel && M.optionsOf(line[i], k, null).filter((x) => x !== 'none').length < Object.keys(S[ALL[k]]).length) sel = [i, k];
  const sp = R(s0, { t: 'press', i: sel ? sel[0] : 4 }), sk = sel ? sel[1] : 'clothes', sw = sp.line[sp.chosen];
  const op = render(R(sp, { t: 'open', kind: sk })), opts = [...op.matchAll(/data-ppl-shape="([^"]+)"/g)].map((m) => m[1]);
  ok('W3 a part\'s picture opens its shapes on her: one button for each that goes with her other parts (those the reducer offers), the one she has pressed, none drawn with its name', !!sel && opts.length > 3 && J(opts.slice().sort()) === J(M.optionsOf(sw, sk, null).slice().sort()) && opts.length < Object.keys(S[ALL[sk]]).length + 1 && (sw[sk] === 'none' || count(op, /data-ppl-shape="[^"]+" aria-pressed="true"/g) === 1) && /onClick=\{\(\) => act\(\{ t: 'open', kind: k \}\)\}/.test(src('tray')), { sel, n: opts.length });
  ok('W4 no shape of the open list is named in a tooltip, and the screen is still only the lexicon\'s words', ![...op.matchAll(/title="([^"]*)"/g)].some((m) => names.has(m[1])) && texts(strip(op)).every((w) => /^«[A-Za-z]+»$/.test(w) || w === '×'), { odd: texts(strip(op)).filter((w) => !/^«[A-Za-z]+»$/.test(w) && w !== '×').slice(0, 4) });
  const col = render(R(R(pr, { t: 'ink' }), { t: 'press', i: 4 })), blk = hp;
  ok('W5 In Color is a press that shows the colours to press (clothes, skin, hair, each its own row), In Black has none; the word on the button is the other one\'s', /data-ppl-paints/.test(col) && !/data-ppl-paints/.test(blk) && count(col, /data-ppl-set="/g) >= 3 && count(col, /data-ppl-hair="/g) === M.PALETTES.hair.length && /data-ppl-ink="" aria-pressed="true"[^>]*>«diceSilBlack»/.test(col) && /data-ppl-ink="" aria-pressed="false"[^>]*>«diceSilColor»/.test(blk));
  const rel = render({ ...R(pr, { t: 'world', letter: 'f' }), released: ['hair'] });
  ok('W6 a lock a world let go of says so once, in its words', /data-ppl-letgo/.test(rel) && /«diceSilLetGo»/.test(rel) && !/data-ppl-letgo/.test(hp));

  // P THE PARTS
  const pA = { ...line[0], beard: 'none', hat: 'none', item: 'none' }, pB = { ...line[0], beard: Object.keys(S.beards)[0], hat: Object.keys(S.hats)[0], item: Object.keys(S.items)[0] };
  ok('P1 Head, Hair, Build and Clothes always; Beard, Hat and Item only when she has one or has locked it', J(M.visibleKinds(pA, [])) === J(['face', 'hair', 'build', 'clothes']) && J(M.visibleKinds(pB, [])) === J(['face', 'hair', 'build', 'clothes', 'beard', 'hat', 'item']) && J(M.visibleKinds(pA, ['hat'])) === J(['face', 'hair', 'build', 'clothes', 'hat']));
  const box = (v) => v.split(' ').map(Number), bad = [];
  for (const p of line) for (const k of M.KINDS) {
    const [x, y, w, h] = box(M.cropOf(p, k)), [l, top, r, bot] = M.roomBox(p);
    if (!(w > 0 && h > 0 && [x, y].every(Number.isFinite))) bad.push(['empty', k]);
    else if (k === 'build' || k === 'clothes' || k === 'item') { if (!(x <= l && y <= top && x + w >= r && y + h >= bot)) bad.push(['whole', k]); }
    else if (!(y <= top && y + h < bot - 20 + (bot - top) * 0.1 && (x + w / 2) > l && (x + w / 2) < r)) bad.push(['head', k]);
  }
  ok('P2 a picture of a part is the person cut to it: the whole of her for Build, Clothes and Item, the head and shoulders (from her top, over her middle) for the rest, and never an empty box', bad.length === 0, { bad: bad.slice(0, 4) });
  const th = M.thumbSvg(line[0], 'face', 'k-face'), ids = [...th.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  ok('P3 each small picture is drawn by the engine (an svg hidden from a screen reader, with a view box) and its ids are its own, so two pictures never draw each other\'s clips', /^<svg [^>]*viewBox="[^"]+"[^>]*aria-hidden="true"/.test(th) && ids.every((id) => id.startsWith('k-face')), { ids: ids.slice(0, 3) });

  // T THE TOOL
  const dice = src('dice'), csss = src('css'), tray = src('tray'), viewSrc = src('view');
  ok('T1 the tool is fetched on the first press of its mark and not before: import() in studioDice, no static import of anything of the people, mounted once pressed and kept (hidden) after', /lazy\(\(\) => import\('\.\.\/people\/PeopleTray'\)/.test(dice) && !/^import .*people\//m.test(dice) && /peopleSeen && <Suspense/.test(dice) && /setPeopleSeen\(true\)/.test(dice));
  ok('T2 the sheet is one stop for the keys: a listbox with one tabindex, the arrows, Home, End and Enter in it, and the people in it are not stops of their own', count(html, /tabindex="0"/g) === 1 && /role="listbox"/.test(html) && !/role="option"[^>]*tabindex/.test(html) && ['ArrowRight', 'ArrowLeft', 'Home', 'End', 'Enter'].every((k) => tray.includes(`'${k}'`)), { stops: count(html, /tabindex="0"/g) });
  ok('T3 the Portrait tries on whoever is pointed at while the tool is in front, and lets go when it is not, when the tray shuts and when the tool goes', /tryOn\(active \? tried : null\)/.test(tray) && /useEffect\(\(\) => \(\) => tryOn\(null\), \[\]\)/.test(tray) && /active=\{people && open\}/.test(dice));
  ok('T4 pointing away (the pointer leaving, the sheet losing focus) points at nobody', /onBlur=\{\(\) => act\(\{ t: 'point', i: null \}\)\}/.test(tray) && /onPointerLeave=\{\(\) => act\(\{ t: 'point', i: null \}\)\}/.test(tray));
  ok('T5 the line slides in in .45 s, and not in Minimal or when the computer asks for less motion', /\.wz-ppl-line\{[^}]*animation:wz-ppl-in \.45s/.test(csss) && /prefers-reduced-motion: reduce\)\{ \.wz-ppl-line\{ animation:none; \} \}/.test(csss) && /:root\[data-distraction-free\] \.wz-ppl-line\{ animation:none; \}/.test(csss) && /<svg key=\{s\.count\}/.test(tray));
  ok('T6 a tool that is not in front is hidden, not unmounted (what she rolled is there when she comes back), and the other tools\' body and foot are hidden while this one is', count(tray, /hidden=\{!active\}/g) === 2 && count(dice, /hidden=\{people\}/g) === 2 && /\.wz-dice-body\[hidden\], \.wz-dice-end\[hidden\]\{ display:none; \}/.test(csss));
  ok('T7 the mark stands after the others (Terrain\'s comes before it), with its word on hover', dice.indexOf('data-dice-tool="terrain"') > 0 && dice.indexOf('data-dice-tool="terrain"') < dice.indexOf('data-dice-tool="people"') && /aria-label=\{t\('diceSil'\)\}/.test(dice));
  ok('T8 nothing leaves the tray: no network, no storage, no Page, no AI is named in what draws it', !/\b(fetch|XMLHttpRequest|localStorage|sessionStorage|navigator\.sendBeacon|WebSocket)\b/.test(tray + viewSrc) && !/\b(openai|anthropic|assistant)\b/i.test(tray + viewSrc));
  return out;
}

const MUTANTS = [
  ['a name is drawn on the open list as a tooltip', { tray: mut('tray', "aria-pressed={cur} aria-label={id === 'none'", "aria-pressed={cur} title={nameOf(opened, id)} aria-label={id === 'none'") }, /^W4\b/],
  ['a padlock is always shut', { tray: mut('tray', "aria-pressed={shut} aria-label={`${t(shut", "aria-pressed={true} aria-label={`${t(shut") }, /^W1\b/],
  ['a part has no picture to press', { tray: mut('tray', "onClick={() => act({ t: 'open', kind: k })}", 'onClick={() => undefined}') }, /^W3\b/],
  ['every shape is offered, as it goes or not', { tray: mut('tray', 'options(s.line[s.chosen as number], opened, worldsNow)', "Object.keys(SHAPES[({ face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' } as const)[opened as Exclude<Kind, 'build'>]] as object).concat('none')") }, /^W3\b/],
  ['the colours are drawn in black too', { tray: mut('tray', '{s.colour && chosen && (', '{chosen && (') }, /^W5\b/],
  ['the colour button says the same word in both', { tray: mut('tray', "t(s.colour ? 'diceSilBlack' : 'diceSilColor')", "t('diceSilColor')") }, /^W5\b/],
  ['a lock let go is let go in silence', { tray: mut('tray', '{s.released.length > 0 && <span', '{false && <span') }, /^W6\b/],
  ['a name is drawn under each person', { tray: mut('tray', '<span key={i} id={`wz-ppl-p${i}`} role="option" aria-selected={s.chosen === i} className="wz-ppl-sr">{say(p)}</span>', '<span key={i} id={`wz-ppl-p${i}`} role="option" aria-selected={s.chosen === i}>{say(p)}</span>') }, /^V3\b|^V4\b/],
  ['the screen reader hears nobody', { tray: mut('tray', '{say(p)}</span>)}', '</span>)}') }, /^V4\b/],
  ['Keep is drawn', { tray: mut('tray', '{t(\'diceAgain\')}</span></button>', '{t(\'diceAgain\')}</span></button><button type="button">{t(\'terrainKeep\')}</button>') }, /^V3\b|^V5\b/],
  ['the worlds stand in another order', { tray: mut('tray', '{[...WORLDS].map((w) => (', '{[...WORLDS].reverse().map((w) => (') }, /^V2\b/],
  ['one world is missing', { tray: mut('tray', '{[...WORLDS].map((w) => (', "{[...WORLDS].filter((w) => w !== 'k').map((w) => (") }, /^V2\b/],
  ['the arrow back is open with nothing before', { tray: mut('tray', 'disabled={!s.before.length}', 'disabled={false}') }, /^V1\b/],
  ['Roll Again is shut', { tray: mut('tray', 'disabled={quiet(s)}', 'disabled') }, /^V1\b/],
  ['the Rolled tag is gone', { tray: mut('tray', '<span className="wz-dice-tag wz-ppl-tag" data-ppl-rolled="">{t(\'diceRolled\')}</span>', '') }, /^V1\b/],
  ['the sheet is not a stop', { tray: mut('tray', 'role="listbox" aria-label={t(\'diceSilSheet\')} tabIndex={0}', 'role="listbox" aria-label={t(\'diceSilSheet\')}') }, /^T2\b/],
  ['each person is a stop', { tray: mut('tray', 'role="option" aria-selected={s.chosen === i} className="wz-ppl-sr"', 'role="option" tabIndex={0} aria-selected={s.chosen === i} className="wz-ppl-sr"') }, /^T2\b/],
  ['Enter does not press', { tray: mut('tray', "e.key === 'Enter' || e.key === ' '", "e.key === ' '") }, /^T2\b/],
  ['the Portrait keeps her after the tool goes', { tray: mut('tray', 'useEffect(() => { tryOn(active ? tried : null); }, [active, tried]);', 'useEffect(() => { tryOn(tried); }, [tried]);') }, /^T3\b/],
  ['the Portrait keeps her after the tray shuts', { tray: mut('tray', 'useEffect(() => () => tryOn(null), []);', '') }, /^T3\b/],
  ['pointing away still points', { tray: mut('tray', "onPointerLeave={() => act({ t: 'point', i: null })}", '') }, /^T4\b/],
  ['the bar is under nobody', { view: mut('view', "bar(chosen, 'wz-ppl-bar', 8)", "bar(null, 'wz-ppl-bar', 8)") }, /^V6\b/],
  ['the bar stands under the wrong person', { view: mut('view', "bar(chosen, 'wz-ppl-bar', 8)", "bar(chosen === null ? null : (chosen + 1) % people.length, 'wz-ppl-bar', 8)") }, /^V6\b/],
  ['the bar is above the ground', { view: mut('view', 'y="${GROUND + 8}"', 'y="${GROUND - 40}"') }, /^V6\b/],
  ['the pointed one has no bar', { view: mut('view', "(pointed !== chosen ? bar(pointed, 'wz-ppl-point', 4) : '')", "''") }, /^V6\b/],
  ['the pointed one is also the pressed one and both bars are drawn', { view: mut('view', 'pointed !== chosen ? bar(', 'true ? bar(') }, /^V6\b/],
  ['no ground line', { view: mut('view', '`<line class="wz-ppl-ground"', '`<g class="wz-ppl-ground"') }, /^V7\b/],
  ['dead ground between two people', { view: mut('view', "(to[i] + from[i + 1]) / 2", 'to[i]') }, /^V8\b/],
  ['the last one ends the sheet short', { view: mut('view', 'return from.length - 1;', 'return null;') }, /^V8\b/],
  ['a beard is always offered', { view: mut('view', "maybe.filter((k) => p[k] !== 'none' || locked.includes(k))", 'maybe') }, /^P1\b/],
  ['a part locked as none is lost', { view: mut('view', "p[k] !== 'none' || locked.includes(k)", "p[k] !== 'none'") }, /^P1\b/],
  ['the head picture is cut at the feet', { view: mut('view', 'const side = Math.max(w * 0.62, h * 0.26)', 'const side = Math.max(w * 0.62, h * 1.2)') }, /^P2\b/],
  ['the build picture is cut to her head', { view: mut('view', "if (kind === 'build' || kind === 'clothes' || kind === 'item')", "if (kind === 'clothes' || kind === 'item')") }, /^P2\b/],
  ['the tool is fetched with the Board', { dice: mut('dice', "const PeopleTray = lazy(() => import('../people/PeopleTray')", "import PeopleTrayNow from '../people/PeopleTray';\nconst PeopleTray = lazy(() => import('../people/PeopleTray')") }, /^T1\b/],
  ['the tool is mounted before its first press', { dice: mut('dice', '{peopleSeen && <Suspense', '{true && <Suspense') }, /^T1\b/],
  ['the line slides in in Minimal', { css: mut('css', ':root[data-distraction-free] .wz-ppl-line{ animation:none; }', '') }, /^T5\b/],
  ['the line slides in for those who ask for less motion', { css: mut('css', '@media (prefers-reduced-motion: reduce){ .wz-ppl-line{ animation:none; } }', '') }, /^T5\b/],
  ['the line slides in .9 s', { css: mut('css', 'animation:wz-ppl-in .45s', 'animation:wz-ppl-in .9s') }, /^T5\b/],
  ['the line slides in only the first time', { tray: mut('tray', '<svg key={s.count} ', '<svg ') }, /^T5\b/],
  ['the other tools\' body shows with this one', { dice: mut('dice', 'data-dice-view={tool} hidden={people}', 'data-dice-view={tool}') }, /^T6\b/],
  ['the tool unmounts when it is not in front', { tray: mut('tray', 'data-dice-view="people" hidden={!active}', 'data-dice-view="people"') }, /^T6\b/],
  ['the mark stands before Terrain\'s', { dice: mut('dice', '        {host.terrain && (', '        <button type="button" className="wz-dice-tool" data-dice-tool="people" aria-label={t(\'diceSil\')} onClick={() => setTool(\'people\')}><PeopleMark /></button>\n        {host.terrain && (').replace('<button type="button" className="wz-dice-tool" data-dice-tool="people" aria-pressed={people}', '<button type="button" className="wz-dice-tool" data-dice-tool="people2" aria-pressed={people}') }, /^T7\b/],
  ['the tray fetches something', { tray: mut('tray', 'const holdFocus =', "const ping = () => fetch('/x');\nconst holdFocus =") }, /^T8\b/],
];

const base = await checks();
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, over, re] of MUTANTS) {
  const res = await checks(over).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nSILHOUETTES-VIEW-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
