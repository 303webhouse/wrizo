// SILHOUETTES: THE TRAY'S SCREEN, BROWSERLESS (INK, Dec 23, 11:55 pm; silhouettes brief, section 3, and Fable's arrangement of 11:13 pm). studio/people/PeopleTray.tsx drawn on the server by React and read as markup,
// and studio/people/view.ts (what the sheet draws) run as functions. Each check goes red first: its mutant is a line of the source made wrong, built again and asked again.
//   V  THE SHEET   twelve on one ground line; the pressed one has a brass bar; no dead ground between two people; no name is ever drawn; Keep is not drawn
//   P  THE BAR     the worlds in one button and a list; seven small pictures with their padlocks; In Color and its swatches; the arrow back and Roll Again
//   W  CHOICES     a part or a colour opened: the person once for each, in the place of the twelve; the bar under the one she has; the thin line between the worlds pressed and the rest
//   T  THE TOOL    fetched on the first press of its mark (import(), never a static import); one stop for the keys; the Portrait tries her on and lets go; the line slides in .45 s but not in Minimal; sizes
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
const FILES = { draw: ['studio', 'people', 'draw.ts'], view: ['studio', 'people', 'view.ts'], tray: ['studio', 'people', 'PeopleTray.tsx'], dice: ['studio', 'dice', 'studioDice.tsx'], css: ['styles', '56-studio-dice.css'] };
const SRCS = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, read(...f)]));
const J = JSON.stringify;
let n = 0, total = 0, failed = 0;

async function load(over = {}) {
  try {
    const res = await esbuild.build({
      stdin: { contents: "import { createElement } from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; export { createElement, renderToStaticMarkup }; export { default as PeopleTray } from './studio/people/PeopleTray'; export * from './studio/people/view'; export { SHAPES } from './studio/people/shapes'; export { PALETTES } from './studio/people/palettes'; export { trayStart, reduce, options as optionsOf, choicesOf, standing } from './studio/people/tray'; export { throwTwelve, KINDS, fits } from './studio/people/throw'; export { roomBox, say, GREY, partSvg } from './studio/people/draw'; export { paintLine, blackOf } from './studio/people/colours';", resolveDir: SRC, loader: 'ts' },
      bundle: true, write: false, format: 'esm', platform: 'browser', conditions: ['browser'], jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
      plugins: [{ name: 'over', setup(b) { for (const [k, f] of [['draw', /people[\\/]draw\.ts$/], ['view', /people[\\/]view\.ts$/], ['tray', /people[\\/]PeopleTray\.tsx$/]]) b.onLoad({ filter: f }, () => ({ contents: over[k] ?? SRCS[k], loader: k === 'tray' ? 'tsx' : 'ts' })); } }],
    });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 160) }; }
}
const mut = (k, from, to) => { if (!SRCS[k].includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return SRCS[k].split(from).join(to); };
const strip = (html) => html.replace(/<span [^>]*class="wz-ppl-sr"[^>]*>.*?<\/span>/g, '');
const texts = (html) => [...html.matchAll(/>([^<>]+)</g)].map((m) => m[1].trim()).filter(Boolean);
const count = (h, re) => (h.match(re) ?? []).length;
const LEX = /^«[A-Za-z]+»( \d+)?$|^×$|^▾$/;

async function checks(over = {}) {
  const M = await load(over);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (M.error) { ok('V0 the module loads', false, M.error); return out; }
  const S = M.SHAPES, T = (id) => `«${id}»`, src = (k) => over[k] ?? SRCS[k];
  const real = Math.random; Math.random = () => 0.31415;
  const render = (st, extra = {}) => M.renderToStaticMarkup(M.createElement(M.PeopleTray, { t: T, active: true, onShut: () => {}, from: st, ...extra }));
  let html = ''; try { html = render(undefined); } catch (e) { ok('V1 the tray is drawn', false, String(e.message).slice(0, 160)); return out; } finally { Math.random = real; }
  const names = new Set([...Object.values(S.faces), ...Object.values(S.hair), ...Object.values(S.beards), ...Object.values(S.hats), ...Object.values(S.clothes), ...Object.values(S.items), ...Object.values(S.builds)].map((q) => q.name).filter(Boolean));
  const words = texts(strip(html));
  const s0 = M.trayStart(5), line = s0.line, at = M.sheetOf(line), R = (st, a) => M.reduce(st, a);
  const noNames = (h) => ![...h.matchAll(/(?:title|aria-label)="([^"]*)"/g)].some((m) => names.has(m[1])) && texts(strip(h)).every((w) => LEX.test(w));

  // V THE SHEET
  ok('V1 the sheet is twelve people on one sheet (twelve groups drawn, twelve options for a screen reader), the Rolled tag stands on it, the arrow back is shut with nothing before and Roll Again is open', count(html, /data-person="/g) === 12 && count(html, /role="option"/g) === 12 && html.includes('data-ppl-rolled') && /data-ppl-back[^>]*disabled/.test(html) && !/data-ppl-roll[^>]*disabled/.test(html), { groups: count(html, /data-person="/g), options: count(html, /role="option"/g) });
  ok('V3 no shape\'s name is drawn or hovered: every word on the screen is one of the lexicon\'s (the names are for a screen reader only, in a line the eye never meets), and no tooltip or label carries one', noNames(html) && words.length >= 4, { odd: words.filter((w) => !LEX.test(w)).slice(0, 6) });
  ok('V4 the names are there for a screen reader (each option says its person), and only there', [...html.matchAll(/<span id="wz-ppl-p\d+" role="option"[^>]*class="wz-ppl-sr">([^<]*)</g)].every((m) => m[1].length > 8) && count(html, /class="wz-ppl-sr"/g) === 12, { n: count(html, /class="wz-ppl-sr"/g) });
  const kp = { here: false, press: () => () => {} }, kq = { here: true, press: () => () => {} };
  const kbtn = (h) => (h.match(/<button[^>]*data-ppl-keep[^>]*>.*?<\/button>/) ?? [''])[0];
  const st5 = R(s0, { t: 'press', i: 4 }), pressedHtml = render(st5, { keep: kp }), hereHtml = render(st5, { keep: kq }), quietHtml = render(s0, { keep: kp }), keptHtml = render(st5, { keep: kp, keptShown: true });
  ok('V5 Keep stands at the right of the bar before Roll Again, only where the host has one, quiet until somebody is pressed; "Keep as a New Person" with no Person open and "Keep" with one; then "Kept · Undo" in the same place (one Undo); no picture, seed or count anywhere in it', !/data-ppl-keep/.test(html) && /disabled/.test(kbtn(quietHtml)) && !/disabled/.test(kbtn(pressedHtml)) && kbtn(pressedHtml).includes('«diceSilKeepNew»') && kbtn(hereHtml).includes('«diceSilKeep»') && !kbtn(hereHtml).includes('KeepNew') && pressedHtml.indexOf('data-ppl-keep') < pressedHtml.indexOf('data-ppl-roll=') && pressedHtml.indexOf('data-ppl-keep') > pressedHtml.indexOf('data-ppl-back') && /data-ppl-kept/.test(keptHtml) && count(keptHtml, /data-ppl-undo/g) === 1 && keptHtml.includes('«diceSilKept»') && keptHtml.includes('«diceUndo»') && !/data-ppl-keep=/.test(keptHtml), { k: kbtn(pressedHtml).slice(0, 200) });
  const inner = M.sheetInner(line, at, 4, 7), same = M.sheetInner(line, at, 4, 4), none = M.sheetInner(line, at, null, null);
  const bar = [...inner.matchAll(/<rect class="wz-ppl-bar" x="([\d.-]+)" y="([\d.]+)" width="([\d.]+)" height="(\d+)"/g)][0];
  ok('V6 the pressed one has one brass bar under her feet, her own width, below the ground line; the pointed one has a quiet bar; the same one has only the brass; nobody has none', count(inner, /wz-ppl-bar/g) === 1 && !!bar && +bar[1] === at.from[4] && Math.abs(+bar[3] - (at.to[4] - at.from[4])) < 0.01 && +bar[2] > 690 && count(inner, /wz-ppl-point/g) === 1 && count(same, /wz-ppl-point/g) === 0 && count(same, /wz-ppl-bar/g) === 1 && count(none, /<rect/g) === 0, { bar: bar?.slice(1) });
  const cut = M.sheetInner(line, at, 4, null, 5), mid = (at.to[4] + at.from[5]) / 2, cx = [...cut.matchAll(/<line class="wz-ppl-split" x1="([\d.-]+)"/g)].map((m) => +m[1]);
  ok('V7 one ground line across the sheet and twelve people on it, each moved to her own place; a thin upright line stands between two people where the worlds she pressed end and the rest begin, and nowhere else', count(inner, /<line class="wz-ppl-ground"/g) === 1 && count(inner, /data-person="\d+" transform="translate\(/g) === 12 && at.from.every((x, i) => i === 0 || x > at.to[i - 1] - 1e-6) && cx.length === 1 && Math.abs(cx[0] - mid) < 0.1 && !/wz-ppl-split/.test(inner) && !/wz-ppl-split/.test(M.sheetInner(line, at, 4, null, 0)) && !/wz-ppl-split/.test(M.sheetInner(line, at, 4, null, 99)), { cx, mid });
  let dead = 0, wrong = 0, last = -1;
  for (let x = -50; x < at.width + 50; x += 3) { const i = M.hit(at.from, at.to, x); if (i === null) dead++; else { if (i < last) wrong++; last = i; if (x >= at.from[i] && x <= at.to[i]) continue; const nearer = Math.min(Math.abs(x - at.to[i]), Math.abs(x - at.from[i])); const other = [i - 1, i + 1].filter((j) => j >= 0 && j < line.length).map((j) => Math.min(Math.abs(x - at.to[j]), Math.abs(x - at.from[j]))); if (other.some((d) => d < nearer - 1e-6)) wrong++; } }
  ok('V8 no dead ground: every point of the sheet (and beyond its ends) is a person\'s, in order, and a point in a gap is the nearer one\'s', dead === 0 && wrong === 0 && M.hit(at.from, at.to, -100) === 0 && M.hit(at.from, at.to, at.width + 100) === 11 && M.hit([], [], 5) === null, { dead, wrong });

  // P THE BAR
  const press = R(s0, { t: 'press', i: 4 }), who = press.line[4], hp = render(R(press, { t: 'lock', kind: 'hair' }));
  const order = (h) => [...h.matchAll(/data-ppl-part="(\w+)"/g)].map((m) => m[1]).join();
  const KS7 = 'face,hair,beard,hat,build,clothes,item';
  ok('P1 seven small pictures in the order of the bar (Face, Hair, Beard, Hat, Body, Clothes, In Hand), each with its padlock, each named by its word on hover and for a screen reader, none of them a word drawn; with nobody pressed they stand empty and cannot be pressed', order(html) === KS7 && count(html, /data-ppl-pic="\w+"[^>]*disabled/g) === 7 && count(html, /data-ppl-lock="\w+"[^>]*disabled/g) === 7 && order(hp) === KS7 && count(hp, /data-ppl-pic="\w+" aria-pressed="false" aria-label="«diceSil\w+»" title="«diceSil\w+»"/g) === 7 && !/data-ppl-pic="\w+"[^>]*disabled/.test(hp), { html: order(html), hp: order(hp) });
  const dashes = count(hp, /class="wz-ppl-dash"/g), nones = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'].filter((k) => who[k] === 'none').length;
  ok('P2 a part she does not have is an empty picture with a short dash, and can be locked empty; a part she has is its own picture; only the padlock she shut is shut', dashes === nones && count(hp, /class="wz-ppl-pic"/g) === 7 - nones && count(hp, /data-ppl-lock="\w+"[^>]*aria-pressed="true"/g) === 1 && /data-ppl-lock="hair"[^>]*aria-pressed="true"/.test(hp) && R(R(press, { t: 'lock', kind: 'beard' }), { t: 'lock', kind: 'hat' }).locks.hat !== undefined, { dashes, nones });
  const w2 = R(R(s0, { t: 'world', letter: 'w' }), { t: 'world', letter: 'g' }), w1 = R(s0, { t: 'world', letter: 'w' });
  const hw0 = render(s0), hw1 = render(w1), hw2 = render(w2), hl = render(w2, { listShown: true });
  const wbtn = (h) => (h.match(/data-ppl-worldbtn[^>]*>([^<]*)</) ?? [])[1] ?? '';
  const rows = [...hl.matchAll(/data-ppl-(?:any|world)(?:="(\w)")?[^>]*aria-selected="(\w+)"/g)].map((m) => `${m[1] ?? 'any'}:${m[2]}`);
  ok('P3 the worlds are one button saying what is pressed (Any World, the world\'s word, N Worlds) and a list above the bar, shut until it is pressed: Any World first, then the thirteen in words, several may be on', wbtn(hw0).startsWith('«diceSilAny»') && wbtn(hw1).startsWith('«diceWorldW»') && wbtn(hw2).startsWith('«diceSilMany»') && !/data-ppl-any/.test(hw0) && rows.length === 14 && rows[0] === 'any:false' && rows.slice(1).map((r) => r.split(':')[0]).join('') === 'famhwngpcrkts' && rows.filter((r) => r.endsWith(':true')).map((r) => r.split(':')[0]).join() === 'w,g' && /aria-multiselectable="true"/.test(hl) && /data-ppl-any[^>]*aria-selected="true"/.test(render(s0, { listShown: true })), { rows: rows.slice(0, 4), b: [wbtn(hw0), wbtn(hw1), wbtn(hw2)] });
  const inkOff = render(press), inkOn = render(R(R(press, { t: 'ink' }), { t: 'press', i: 4 })), sw = (h) => [...h.matchAll(/data-ppl-swatch="(\w+)"/g)].map((m) => m[1]).join();
  ok('P4 In Color is a small round with its word on hover; in black there are no swatches; in colour three stand beside it, Clothes (three stripes of the set), Skin and Hair, each opening its own choices (and none can be pressed with nobody pressed)', /data-ppl-ink="" aria-pressed="false" aria-label="«diceSilColor»" title="«diceSilColor»"/.test(inkOff) && sw(inkOff) === '' && sw(inkOn) === 'set,skin,tint' && /data-ppl-ink="" aria-pressed="true"/.test(inkOn) && count(inkOn.match(/data-ppl-swatch="set"[\s\S]*?<\/button>/)?.[0] ?? '', /<rect/g) === 3 && sw(render(R(s0, { t: 'ink' }))) === 'set,skin,tint' && count(render(R(s0, { t: 'ink' })), /data-ppl-swatch="\w+"[^>]*disabled/g) === 3 && noNames(inkOn), { off: sw(inkOff), on: sw(inkOn) });
  ok('P5 Roll Again and the arrow back stand at the bar\'s right with Close; Roll Again goes quiet when all seven are locked', /data-ppl-back[^>]*aria-label="«diceSilBefore»"/.test(html) && /class="wz-dice-go" data-ppl-roll=""/.test(html) && /data-ppl-roll[^>]*disabled/.test(render(['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'].reduce((st, k) => R(st, { t: 'lock', kind: k }), press))));

  // the seven pictures say which part they are
  let pc = null;
  for (let seed = 1; seed < 400 && !pc; seed++) { const q = M.paintLine(M.throwTwelve({ world: null, locks: {}, seed }), seed, M.PALETTES, null).find((x) => x.hair !== 'none' && x.hat !== 'none' && x.beard !== 'none' && x.item !== 'none' && x.clothes !== 'body' && x.colours?.hair && x.colours?.hat && x.colours?.item); if (q) pc = q; }
  const pb = pc ? M.blackOf(pc) : null, KS = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'];
  const picC = pc ? Object.fromEntries(KS.map((k) => [k, M.thumbSvg(pc, k, 'z')])) : {}, picB = pb ? Object.fromEntries(KS.map((k) => [k, M.thumbSvg(pb, k, 'z')])) : {};
  const fills = (h) => [...h.matchAll(/fill="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
  const grey = (M.GREY ?? '').toUpperCase(), INKC = '#14171A';
  ok('P6 each of the seven pictures is her whole in one flat pale grey with that part alone in its own colour: the four of the head are four different pictures, the three of the body three, the part is in her skin, hair, hat, clothes or thing colour, and nothing but the grey and that part is drawn', !!pc && KS.every((k) => fills(picC[k]).includes(grey)) && new Set(['face', 'hair', 'beard', 'hat'].map((k) => picC[k])).size === 4 && new Set(['build', 'clothes', 'item'].map((k) => picC[k])).size === 3 && picC.face.toUpperCase().includes(`FILL="${pc.colours.skin.toUpperCase()}"`) && picC.hair.toUpperCase().includes(`FILL="${pc.colours.hair.toUpperCase()}"`) && picC.beard.toUpperCase().includes(`FILL="${pc.colours.hair.toUpperCase()}"`) && picC.hat.toUpperCase().includes(`FILL="${pc.colours.hat.toUpperCase()}"`) && picC.clothes.toUpperCase().includes(`FILL="${pc.colours.main.toUpperCase()}"`) && picC.item.toUpperCase().includes(`FILL="${pc.colours.item.toUpperCase()}"`) && picC.hair.split('fill="#').length < 80, { found: !!pc });
  ok('P6b her build is a plain dark shape in colour too: no bare figure in the colour of her skin (Fable, Dec 24)', !!pc && !fills(picC.build).includes(pc.colours.skin.toUpperCase()) && fills(picC.build).includes(INKC) && picC.build === picB.build, { found: !!pc });
  ok('P7 in black the same: the rest of her in the grey and that part alone in black (and in none of her colours)', !!pb && KS.every((k) => fills(picB[k]).includes(grey) && fills(picB[k]).includes(INKC) && !picB[k].toUpperCase().includes(pc.colours.hair.toUpperCase())) && new Set(['face', 'hair', 'beard', 'hat'].map((k) => picB[k])).size === 4);
  const view = (h) => (h.match(/viewBox="([-\d. ]+)"/)?.[1] ?? '').split(' ').map(Number), headOnly = (i) => ['face', 'hair', 'beard', 'hat'].includes(i.part);
  const whole = pc ? M.roomBox(pc) : [0, 0, 1, 1];
  ok('P8 the four of the head are cut round the head\'s own place (a square about the face, hair, beard and hat and no more), not from the top of the body; the other three show her whole', !!pc && ['face', 'hair', 'beard', 'hat'].every((k) => { const [x, y, w, h] = view(picC[k]), hb = M.roomBox(pc, undefined, (i) => ['face', 'hair', 'beard', 'hat'].includes(i.part)); return Math.abs(w - h) < 0.2 && Math.abs((x + w / 2) - (hb[0] + hb[2]) / 2) < 0.3 && Math.abs((y + h / 2) - (hb[1] + hb[3]) / 2) < 0.3 && w >= Math.max(hb[2] - hb[0], hb[3] - hb[1]) && h < (whole[3] - whole[1]) * 0.6; }) && ['build', 'clothes', 'item'].every((k) => { const [x, y, w, h] = view(picC[k]); return x < whole[0] && y < whole[1] && x + w > whole[2] && y + h > whole[3]; }), { v: pc ? view(picC.hair) : null, whole });

  // W CHOICES
  const openOf = (st, kind) => R(st, { t: 'open', kind }), hatO = openOf(press, 'hat'), hatH = render(hatO), hatC = M.choicesOf(hatO);
  const bx = [...hatH.matchAll(/<rect class="wz-ppl-bar" x="([\d.-]+)"/g)].map((m) => +m[1]), atC = M.sheetOf(hatC.people);
  ok('W1 a part opened puts the person she has once for each of its shapes in the place of the twelve (whole, standing on the same line), the one she has under the brass bar, the sheet saying which part it shows; the part\'s picture is pressed; no name is drawn', count(hatH, /data-person="/g) === hatC.ids.length && count(hatH, /role="option"/g) === hatC.ids.length && /data-ppl-choices="hat"/.test(hatH) && hatC.now >= 0 && bx.length === 1 && Math.abs(bx[0] - atC.from[hatC.now]) < 0.1 && /data-ppl-pic="hat" aria-pressed="true"/.test(hatH) && /role="listbox" aria-label="«diceSilHat»"/.test(hatH) && /wz-ppl-wide/.test(hatH) && !/wz-ppl-wide/.test(html) && noNames(hatH), { n: count(hatH, /data-person="/g), want: hatC.ids.length, bx, from: atC.from[hatC.now] });
  let wsel = null; for (let i = 0; i < 12 && !wsel; i++) for (const k of ['hat', 'clothes', 'face', 'hair', 'item']) { if (wsel) break; const st2 = openOf(R(R(s0, { t: 'world', letter: 't' }), { t: 'press', i }), k), c = M.choicesOf(st2); if (c && c.split > 0) wsel = [st2, c]; }
  const wh = wsel ? render(wsel[0]) : '', wline = wsel ? M.sheetOf(wsel[1].people) : null;
  ok('W2 where the worlds she pressed end and the rest begin a thin upright line stands in the sheet, between those two people, and not on the twelve', !!wsel && count(wh, /<line class="wz-ppl-split"/g) === 1 && Math.abs(+(wh.match(/class="wz-ppl-split" x1="([\d.-]+)"/)?.[1]) - (wline.to[wsel[1].split - 1] + wline.from[wsel[1].split]) / 2) < 0.2 && !/wz-ppl-split/.test(render(R(s0, { t: 'world', letter: 't' }))), { split: wsel?.[1].split });
  const col = R(R(s0, { t: 'ink' }), { t: 'press', i: 4 }), setO = openOf(col, 'set'), setH = render(setO), setC = M.choicesOf(setO);
  ok('W3 a colour opened puts the person she has once for each (a set of clothes), in colour, her own under the bar, the swatch pressed', count(setH, /data-person="/g) === setC.ids.length && /data-ppl-choices="set"/.test(setH) && /data-ppl-swatch="set"[^>]*aria-pressed="true"/.test(setH) && /role="listbox" aria-label="«diceSilClothes»"/.test(setH) && setC.now >= 0 && count(setH, /wz-ppl-bar/g) === 1 && noNames(setH), { n: count(setH, /data-person="/g), want: setC.ids.length });
  const rel = render({ ...R(press, { t: 'world', letter: 'f' }), released: ['hair'] });
  ok('W4 a lock a world let go of says so once, in its words', /data-ppl-letgo/.test(rel) && /«diceSilLetGo»/.test(rel) && !/data-ppl-letgo/.test(hp));

  // T THE TOOL
  const dice = src('dice'), csss = src('css'), tray = src('tray'), viewSrc = src('view');
  ok('T1 the tool is fetched on the first press of its mark and not before: import() in studioDice, no static import of anything of the people, mounted once pressed and kept (hidden) after', /lazy\(\(\) => import\('\.\.\/people\/PeopleTray'\)/.test(dice) && !/^import .*people\//m.test(dice) && /peopleSeen && <Suspense/.test(dice) && /setPeopleSeen\(true\)/.test(dice));
  ok('T2 the sheet is one stop for the keys: a listbox with one tabindex, the arrows, Home, End and Enter in it, and the people in it are not stops of their own', count(html, /tabindex="0"/g) === 1 && /role="listbox"/.test(html) && !/role="option"[^>]*tabindex/.test(html) && ['ArrowRight', 'ArrowLeft', 'Home', 'End', 'Enter'].every((k) => tray.includes(`'${k}'`)), { stops: count(html, /tabindex="0"/g) });
  ok('T3 the Portrait tries on whoever is pointed at (in the twelve or in the choices) while the tool is in front, and lets go when it is not, when the tray shuts and when the tool goes', /tryOn\(active \? tried : null\)/.test(tray) && /useEffect\(\(\) => \(\) => tryOn\(null\), \[\]\)/.test(tray) && /active=\{people && open\}/.test(dice) && /const tried = s\.pointed !== null \? people\[s\.pointed\]/.test(tray));
  ok('T4 pointing away (the pointer leaving, the sheet losing focus) points at nobody', /onBlur=\{\(\) => act\(\{ t: 'point', i: null \}\)\}/.test(tray) && /onPointerLeave=\{\(\) => act\(\{ t: 'point', i: null \}\)\}/.test(tray));
  ok('T5 the line slides in in .45 s, and not in Minimal or when the computer asks for less motion (nor, standing still, when the choices are open)', /\.wz-ppl-line\{[^}]*animation:wz-ppl-in \.45s ease-out backwards/.test(csss) && /prefers-reduced-motion: reduce\)\{ \.wz-ppl-line\{ animation:none; \} \}/.test(csss) && /:root\[data-distraction-free\] \.wz-ppl-line\{ animation:none; \}/.test(csss) && /\.wz-ppl-line\.wz-ppl-wide\{[^}]*animation:none/.test(csss) && /<svg key=\{`\$\{s\.count\}-/.test(tray));
  ok('T6 a tool that is not in front is hidden, not unmounted (what she rolled is there when she comes back), and the other tools\' body and foot are hidden while this one is', count(tray, /hidden=\{!active\}/g) === 3 && count(dice, /hidden=\{people\}/g) === 2 && /\.wz-dice-body\[hidden\], \.wz-dice-end\[hidden\], \.wz-ppl-sheetwrap\[hidden\]\{ display:none; \}/.test(csss));
  ok('T7 the mark stands after the others (Terrain\'s comes before it), with its word on hover; the tray takes its own place on the tool in front (data-dice-active)', dice.indexOf('data-dice-tool="terrain"') > 0 && dice.indexOf('data-dice-tool="terrain"') < dice.indexOf('data-dice-tool="people"') && /aria-label=\{t\('diceSil'\)\}/.test(dice) && /data-dice-active=\{tool\}/.test(dice));
  ok('T8 nothing leaves the tray: no network, no storage, no Page, no AI is named in what draws it', !/\b(fetch|XMLHttpRequest|localStorage|sessionStorage|navigator\.sendBeacon|WebSocket)\b/.test(tray + viewSrc) && !/\b(openai|anthropic|assistant)\b/i.test(tray + viewSrc));
  ok('T9 the sheet stands over the bar and is paper by night too: 286 tall with an edge of 18 and the pictures 44, and at 1366 and under 172, 11 and 30 (Fable, Dec 23, 11:13 pm)', /--ppl-h:286px; --ppl-edge:18px; --ppl-pic:44px/.test(csss) && /@media \(max-width:1400px\)\{[^}]*--ppl-h:172px; --ppl-edge:11px; --ppl-pic:30px/.test(csss) && /\.wz-ppl-sheetwrap\{[^}]*order:-1; flex:1 0 100%/.test(csss) && /\.wz-ppl-sheetwrap\{[^}]*background:#FCFBF8/.test(csss) && /\.wz-dice-tray\[data-dice-active='people'\]\{ flex-wrap:wrap/.test(csss));
  ok('T10 Escape takes the open list of worlds off, then the choices (the twelve come back), and only then shuts the tray; the sheet scrolls sideways with the wheel', /if \(worldsOpen\) \{ e\.stopPropagation\(\); setWorldsOpen\(false\)/.test(tray) && /if \(s\.opened !== null\) \{ e\.stopPropagation\(\); act\(\{ t: 'shut' \}\)/.test(tray) && count(tray, /onKeyDown=\{\(e\) => \{ escape\(e\); \}\}/g) === 2 && /addEventListener\('wheel', wheel, \{ passive: false \}\)/.test(tray) && /scrollLeft \+= e\.deltaY/.test(tray) && /\.wz-ppl-sheet\{[^}]*overflow-x:auto/.test(csss));
  ok('T11 the list of the worlds stands over the bar and rises as far as it needs: fixed on the screen from the button\'s own place, up to the top of the window, never cut at the sheet (all fourteen rows fit at once, and it scrolls only where the window is too low)', /\.wz-ppl-worldlist\{ position:fixed;/.test(csss) && !/\.wz-ppl-worldlist\{[^}]*max-height/.test(csss) && /bottom: Math\.round\(window\.innerHeight - r\.top \+ 8\)/.test(tray) && /maxH: Math\.max\(120, Math\.round\(r\.top - 20\)\)/.test(tray) && /style=\{listAt \? \{ left: listAt\.left, bottom: listAt\.bottom, maxHeight: listAt\.maxH \} : undefined\}/.test(tray));
  return out;
}

const MUTANTS = [
  ['her build is a bare figure in the colour of skin', { view: mut('view', "if (kind === 'build') p = blackOf(p);", '') }, /^P6b\b/],
  ['the rest of her is not drawn grey', { draw: mut('draw', 'const flat = ` fill="${GREY}" stroke="${GREY}"', 'const flat = ` fill="none" stroke="none"') }, /^P6\b|^P7\b/],
  ['the picture is the whole of her in her own colours', { view: mut('view', '${partSvg(p, kind, idBase)}', '${svg(p, idBase)}') }, /^P6\b|^P7\b/],
  ['the part is not alone in its colour (all of her is coloured)', { draw: mut('draw', 'layer(i) === n && (i.part !== part || part === \'build\')) out.push(one(i, flat))', 'layer(i) === n && false) out.push(one(i, flat))') }, /^P6\b|^P7\b/],
  ['the hair is tagged as the face', { draw: mut('draw', "{ part: 'hair', ...(hat?.lid", "{ part: 'face', ...(hat?.lid") }, /^P6\b|^P7\b/],
  ['the beard is tagged as hair', { draw: mut('draw', "put(s.beards[p.beard], 'hair', head, { part: 'beard' })", "put(s.beards[p.beard], 'hair', head, { part: 'hair' })") }, /^P6\b/],
  ['in black the part is not black', { draw: mut('draw', '` fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"`', '` fill="#555555" stroke="#555555" stroke-width="2" stroke-linejoin="round"`') }, /^P7\b/],
  ['the cut is from the top of the body (the whole room)', { view: mut('view', 'roomBox(p, undefined, head)', 'roomBox(p)') }, /^P8\b/],
  ['the cut is not square', { view: mut('view', '${r1(side)} ${r1(side)}`;', '${r1(side)} ${r1(side * 1.4)}`;') }, /^P8\b/],
  ['the body parts are cut like the head', { view: mut('view', "if (kind === 'build' || kind === 'clothes' || kind === 'item')", "if (false)") }, /^P8\b/],
  ['the list of worlds is cut at the sheet', { css: mut('css', '.wz-ppl-worldlist{ position:fixed; z-index:50; display:flex; flex-direction:column; min-width:220px; overflow-y:auto;', '.wz-ppl-worldlist{ position:fixed; z-index:50; display:flex; flex-direction:column; min-width:220px; max-height:278px; overflow-y:auto;') }, /^T11\b/],
  ['the list of worlds is a child of the tray again', { css: mut('css', '.wz-ppl-worldlist{ position:fixed;', '.wz-ppl-worldlist{ position:absolute;') }, /^T11\b/],
  ['the list of worlds does not rise as far as the top', { tray: mut('tray', 'maxH: Math.max(120, Math.round(r.top - 20))', 'maxH: 270') }, /^T11\b/],
  ['the line holds its layer for good (soft edges in black)', { css: mut('css', 'animation:wz-ppl-in .45s ease-out backwards;', 'animation:wz-ppl-in .45s ease-out both;') }, /^T5\b/],
  ['a name is drawn on a part\'s picture as its tooltip', { tray: mut('tray', 'aria-label={word(k)} title={word(k)}', 'aria-label={word(k)} title={me ? say(me) : word(k)}') }, /^V3\b|^P1\b/],
  ['a name is drawn under each person', { tray: mut('tray', 'aria-selected={st.bar === i} className="wz-ppl-sr"', 'aria-selected={st.bar === i}') }, /^V3\b|^V4\b/],
  ['the screen reader hears nobody', { tray: mut('tray', '{say(p)}</span>)}', '</span>)}') }, /^V4\b/],
  ['Keep is drawn with no host Keep', { tray: mut('tray', "{keep && (kept &&", "{(kept &&") }, /^V5\b|^V0\b|^V1\b/],
  ['Keep is open before anybody is pressed', { tray: mut('tray', 'data-ppl-keep="" disabled={!me}', 'data-ppl-keep=""') }, /^V5\b/],
  ['Keep says Keep as a New Person over a Person\'s Card', { tray: mut('tray', "keep.here ? t('diceSilKeep') : t('diceSilKeepNew')", "t('diceSilKeepNew')") }, /^V5\b/],
  ['Keep says Keep with no Person open', { tray: mut('tray', "keep.here ? t('diceSilKeep') : t('diceSilKeepNew')", "t('diceSilKeep')") }, /^V5\b/],
  ['Keep stands after Roll Again', { tray: mut('tray', "<span>{t('diceAgain')}</span></button>", "<span>{t('diceAgain')}</span></button>{keep && <button type=\"button\" data-ppl-keep=\"\">{t('diceSilKeep')}</button>}") }, /^V5\b/],
  ['Kept has no Undo', { tray: mut('tray', "<button type=\"button\" data-ppl-undo=\"\"", "<button type=\"button\" data-ppl-x=\"\"") }, /^V5\b/],
  ['Kept is not said', { tray: mut('tray', "{t('diceSilKept')}<span aria-hidden", "<span aria-hidden") }, /^V5\b/],
  ['the arrow back is open with nothing before', { tray: mut('tray', 'disabled={!s.before.length}', 'disabled={false}') }, /^V1\b/],
  ['Roll Again is shut', { tray: mut('tray', 'disabled={quiet(s)}', 'disabled') }, /^V1\b/],
  ['Roll Again is open when all are locked', { tray: mut('tray', 'disabled={quiet(s)}', 'disabled={false}') }, /^P5\b/],
  ['the Rolled tag is gone', { tray: mut('tray', '<span className="wz-dice-tag wz-ppl-tag" data-ppl-rolled="">{t(\'diceRolled\')}</span>', '') }, /^V1\b/],
  ['the sheet is not a stop', { tray: mut('tray', 'tabIndex={0} aria-activedescendant', 'aria-activedescendant') }, /^T2\b/],
  ['each person is a stop', { tray: mut('tray', 'role="option" aria-selected={st.bar === i}', 'role="option" tabIndex={0} aria-selected={st.bar === i}') }, /^T2\b/],
  ['Enter does not press', { tray: mut('tray', "e.key === 'Enter' || e.key === ' '", "e.key === ' '") }, /^T2\b/],
  ['the Portrait keeps her after the tool goes', { tray: mut('tray', 'useEffect(() => { tryOn(active ? tried : null); }, [active, tried]);', 'useEffect(() => { tryOn(tried); }, [tried]);') }, /^T3\b/],
  ['the Portrait keeps her after the tray shuts', { tray: mut('tray', 'useEffect(() => () => tryOn(null), []);', '') }, /^T3\b/],
  ['the Portrait tries on the twelve in the choices', { tray: mut('tray', 'const tried = s.pointed !== null ? people[s.pointed] ?? null : null;', 'const tried = s.pointed !== null ? s.line[s.pointed] ?? null : null;') }, /^T3\b/],
  ['pointing away still points', { tray: mut('tray', "onPointerLeave={() => act({ t: 'point', i: null })}", '') }, /^T4\b/],
  ['the bar is under nobody', { view: mut('view', "bar(chosen, 'wz-ppl-bar', 8)", "bar(null, 'wz-ppl-bar', 8)") }, /^V6\b/],
  ['the bar stands under the wrong person', { view: mut('view', "bar(chosen, 'wz-ppl-bar', 8)", "bar(chosen === null ? null : (chosen + 1) % people.length, 'wz-ppl-bar', 8)") }, /^V6\b/],
  ['the bar is above the ground', { view: mut('view', 'y="${GROUND + 8}"', 'y="${GROUND - 40}"') }, /^V6\b/],
  ['the pointed one has no bar', { view: mut('view', "(pointed !== chosen ? bar(pointed, 'wz-ppl-point', 4) : '')", "''") }, /^V6\b/],
  ['the pointed one is also the pressed one and both bars are drawn', { view: mut('view', 'pointed !== chosen ? bar(', 'true ? bar(') }, /^V6\b/],
  ['no ground line', { view: mut('view', '`<line class="wz-ppl-ground"', '`<g class="wz-ppl-ground"') }, /^V7\b/],
  ['the thin line is in the wrong place', { view: mut('view', 'x1="${r1((at.to[split - 1] + at.from[split]) / 2)}"', 'x1="${r1(at.from[split])}"') }, /^V7\b/],
  ['the thin line stands on the twelve too', { view: mut('view', 'const cut = split > 0 && split < people.length ?', 'const cut = split >= 0 ?') }, /^V7\b/],
  ['dead ground between two people', { view: mut('view', '(to[i] + from[i + 1]) / 2', 'to[i]') }, /^V8\b/],
  ['the last one ends the sheet short', { view: mut('view', 'return from.length - 1;', 'return null;') }, /^V8\b/],
  ['a part has no padlock', { tray: mut('tray', 'data-ppl-lock={k} disabled={!me}', 'data-ppl-lockx={k} disabled={!me}') }, /^P1\b|^P2\b/],
  ['the parts stand in another order', { view: mut('view', "['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item']", "['hair', 'face', 'beard', 'hat', 'build', 'clothes', 'item']") }, /^P1\b/],
  ['a part she does not have is nothing', { tray: mut('tray', '{!me || none ? <span className="wz-ppl-dash" /> :', '{!me || none ? null :') }, /^P2\b/],
  ['a padlock is always shut', { tray: mut('tray', "aria-pressed={shut} aria-label={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${word(k)}`}", "aria-pressed={true} aria-label={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${word(k)}`}") }, /^P2\b/],
  ['the pictures can be pressed with nobody pressed', { tray: mut('tray', 'data-ppl-pic={k} disabled={!me}', 'data-ppl-pic={k}') }, /^P1\b/],
  ['the worlds button says the same in all', { tray: mut('tray', "const worldsWord = !s.worlds ? t('diceSilAny') : s.worlds.length === 1 ? t(WORLD_WORD[s.worlds]) : t('diceSilMany').replace('{n}', String(s.worlds.length));", "const worldsWord = t('diceSilAny');") }, /^P3\b/],
  ['the list of worlds is open from the start', { tray: mut('tray', 'useState(listShown)', 'useState(true)') }, /^P3\b/],
  ['one world is missing', { tray: mut('tray', "{[...WORLDS].map((w) => (\n              <button key={w} type=\"button\" role=\"option\"", "{[...WORLDS].filter((w) => w !== 'k').map((w) => (\n              <button key={w} type=\"button\" role=\"option\"") }, /^P3\b/],
  ['the swatches stand in black', { tray: mut('tray', '{s.colour && (\n          <span className="wz-ppl-swatches"', '{(\n          <span className="wz-ppl-swatches"') }, /^P4\b/],
  ['the clothes swatch is one colour', { tray: mut('tray', '<rect x="6.35" y="2" width="5.3" height="14" fill={c?.second ?? \'#8a8f94\'} /><rect x="11.7" y="2" width="5.3" height="14" fill={c?.trim ?? \'#8a8f94\'} />', '') }, /^P4\b/],
  ['In Color has no word on hover', { tray: mut('tray', 'aria-label={t(\'diceSilColor\')} title={t(\'diceSilColor\')}', 'aria-label={t(\'diceSilColor\')}') }, /^P4\b/],
  ['the choices are drawn as twelve', { tray: mut('tray', 'const people = st.people;', 'const people = s.line;') }, /^W1\b|^W3\b/],
  ['the choices have no bar', { tray: mut('tray', 'sheetInner(people, at, st.bar, s.pointed, st.split)', 'sheetInner(people, at, null, s.pointed, st.split)') }, /^W1\b|^W3\b/],
  ['the thin line is never drawn', { tray: mut('tray', 'sheetInner(people, at, st.bar, s.pointed, st.split)', 'sheetInner(people, at, st.bar, s.pointed, -1)') }, /^W2\b/],
  ['the sheet does not say what it shows', { tray: mut('tray', "const sheetLabel = s.opened !== null ? word(s.opened) : t('diceSilSheet');", "const sheetLabel = t('diceSilSheet');") }, /^W1\b|^W3\b/],
  ['a lock let go is let go in silence', { tray: mut('tray', '{s.released.length > 0 && <span', '{false && <span') }, /^W4\b/],
  ['the tool is fetched with the Board', { dice: mut('dice', "const PeopleTray = lazy(() => import('../people/PeopleTray')", "import PeopleTrayNow from '../people/PeopleTray';\nconst PeopleTray = lazy(() => import('../people/PeopleTray')") }, /^T1\b/],
  ['the tool is mounted before its first press', { dice: mut('dice', '{peopleSeen && <Suspense', '{true && <Suspense') }, /^T1\b/],
  ['the line slides in in Minimal', { css: mut('css', ':root[data-distraction-free] .wz-ppl-line{ animation:none; }', '') }, /^T5\b/],
  ['the line slides in for those who ask for less motion', { css: mut('css', '@media (prefers-reduced-motion: reduce){ .wz-ppl-line{ animation:none; } }', '') }, /^T5\b/],
  ['the line slides in .9 s', { css: mut('css', 'animation:wz-ppl-in .45s', 'animation:wz-ppl-in .9s') }, /^T5\b/],
  ['the line slides in again on every pick', { css: mut('css', '.wz-ppl-line.wz-ppl-wide{ flex:none; height:var(--ppl-h, 286px); animation:none; }', '.wz-ppl-line.wz-ppl-wide{ flex:none; height:var(--ppl-h, 286px); }') }, /^T5\b/],
  ['the line slides in only the first time', { tray: mut('tray', "<svg key={`${s.count}-${s.opened ?? ''}`} ", '<svg ') }, /^T5\b/],
  ['the other tools\' body shows with this one', { dice: mut('dice', 'data-dice-view={tool} hidden={people}', 'data-dice-view={tool}') }, /^T6\b/],
  ['the tool unmounts when it is not in front', { tray: mut('tray', 'data-dice-view="people" hidden={!active}', 'data-dice-view="people"') }, /^T6\b/],
  ['the mark stands before Terrain\'s', { dice: mut('dice', '        {host.terrain && (', '        <button type="button" className="wz-dice-tool" data-dice-tool="people" aria-label={t(\'diceSil\')} onClick={() => setTool(\'people\')}><PeopleMark /></button>\n        {host.terrain && (').replace('<button type="button" className="wz-dice-tool" data-dice-tool="people" aria-pressed={people}', '<button type="button" className="wz-dice-tool" data-dice-tool="people2" aria-pressed={people}') }, /^T7\b/],
  ['the tray does not know which tool is in front', { dice: mut('dice', ' data-dice-active={tool}', '') }, /^T7\b/],
  ['the tray fetches something', { tray: mut('tray', 'const holdFocus =', "const ping = () => fetch('/x');\nconst holdFocus =") }, /^T8\b/],
  ['the sheet is 200 tall', { css: mut('css', '--ppl-h:286px;', '--ppl-h:200px;') }, /^T9\b/],
  ['the sheet stands beside the bar', { css: mut('css', 'order:-1; flex:1 0 100%;', 'flex:1 0 100%;') }, /^T9\b/],
  ['the pictures are 44 at 1366 too', { css: mut('css', '--ppl-pic:30px', '--ppl-pic:44px') }, /^T9\b/],
  ['Escape shuts the tray with the choices open', { tray: mut('tray', "if (s.opened !== null) { e.stopPropagation(); act({ t: 'shut' }); return true; }", 'if (false) return true;') }, /^T10\b/],
  ['the sheet does not scroll with the wheel', { tray: mut('tray', 'el.scrollLeft += e.deltaY;', '') }, /^T10\b/],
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
