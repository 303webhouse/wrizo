// THE SIGNS, DRAWN (NOMAD, Dec 27; Fable, 1:53 am, the sheet of taste, 4B: "typed characters as marks ... drawn thin", and 2:32 am: the other three looks too, with VISUAL-B's eye on each). Every × and every small triangle in the app is a typed character, in some sixty files, and the triangles are in no
// typeface of ours, so each computer drew its own black one. This writes one tiny typeface for each look with those six signs only, as thin as the × of the menus, and puts it before that look's letters: wherever such a sign is typed, now or later, it is drawn. Nothing else is in it, so no word of anybody's changes.
// × is also "times" (5 × 8, a zoom of 1.25×), so it is drawn at the height of a small letter and reads as both; ✕ is only a cross and is larger (VISUAL-B, Dec 27). The bends are a tenth larger than they were first drawn: they stood faint on Arbor's paper and on the New window's tiles (VISUAL-B).
// Run: node scripts/ui-signs.mjs   (writes src/styles/nomad-marks.css, which comes with Nomad's sheets, and src/styles/72-signs.css for Machina, Arbor and Flux)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const area = (p) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0), wound = (p) => (area(p) > 0 ? [...p].reverse() : p).map(([x, y]) => [Math.round(x), Math.round(y)]);
/** The five shapes: `w` how thick a stroke is, `k` how large a bend is, both of a thousandth of the letter's size. */
const shapes = (w, k) => {
  const o = w / 2 * Math.SQRT1_2, v = w / 2 * Math.SQRT2, a = 200 * k, bar = (x0, y0, x1, y1) => { const s = Math.sign(x1 - x0) * Math.sign(y1 - y0); return wound([[x0 - o, y0 + s * o], [x1 - o, y1 + s * o], [x1 + o, y1 - s * o], [x0 + o, y0 - s * o]]); };
  const cross = (r, c, y) => [bar(c - r, y - r, c + r, y + r), bar(c - r, y + r, c + r, y - r)], down = [[310 - a + o, 336 + a / 2 + o], [310, 336 - a / 2 + v], [310 + a - o, 336 + a / 2 + o], [310 + a + o, 336 + a / 2 - o], [310, 336 - a / 2 - v], [310 - a - o, 336 + a / 2 - o]];
  return [{ w: 600, c: [] }, { w: 620, c: cross(235, 310, 330) }, { w: 620, c: [wound(down)] }, { w: 560, c: [wound(down.map(([x, y]) => [616 - y, x + 26]))] }, { w: 620, c: [wound(down.map(([x, y]) => [x, 672 - y]))] }, { w: 700, c: cross(300, 350, 345) }];
};
const MAP = [[0x00d7, 1], [0x2304, 2], [0x25b4, 4], [0x25b8, 3], [0x25be, 2], [0x2715, 5]];   // × ⌄ ▴ ▸ ▾ ✕
const u16 = (v) => [(v >> 8) & 255, v & 255], u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255], pad = (b) => { while (b.length % 4) b.push(0); return b; };
// how tall and how deep the face says it is: less than any letter it stands beside, so that a sign never makes its line taller (in Arbor it did, by a pixel, and all of Export under it moved)
const TALL = 700, DEEP = 100;
function face(GLYPHS, NAME) {
  const box = (g) => { const p = g.c.flat(); return p.length ? [Math.min(...p.map((v) => v[0])), Math.min(...p.map((v) => v[1])), Math.max(...p.map((v) => v[0])), Math.max(...p.map((v) => v[1]))] : [0, 0, 0, 0]; };
  const glyf = [], loca = [0];
  for (const g of GLYPHS) { if (g.c.length) { const b = [...u16(g.c.length), ...box(g).flatMap(u16)]; let n = -1; for (const c of g.c) b.push(...u16(n += c.length)); b.push(0, 0); const pts = g.c.flat(); b.push(...pts.map(() => 1)); for (const k of [0, 1]) { let was = 0; for (const p of pts) { b.push(...u16((p[k] - was) & 0xffff)); was = p[k]; } } glyf.push(...pad(b)); } loca.push(glyf.length); }
  const boxes = GLYPHS.slice(1).map(box), all = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))], most = Math.max(...GLYPHS.map((g) => g.w));
  const segs = [...MAP.map(([c, g]) => [c, c, (g - c) & 0xffff]), [0xffff, 0xffff, 1]], n = segs.length, pow = 2 ** Math.floor(Math.log2(n));
  const sub = [...u16(4), ...u16(16 + n * 8), ...u16(0), ...u16(n * 2), ...u16(pow * 2), ...u16(Math.log2(pow)), ...u16((n - pow) * 2), ...segs.flatMap((s) => u16(s[1])), 0, 0, ...segs.flatMap((s) => u16(s[0])), ...segs.flatMap((s) => u16(s[2])), ...segs.flatMap(() => [0, 0])];
  const words = [[1, NAME], [2, 'Regular'], [3, `Wrizo: ${NAME}`], [4, NAME], [5, 'Version 1.0'], [6, NAME.replace(/ /g, '')]], text = words.map(([, w]) => [...w].flatMap((c) => u16(c.charCodeAt(0)))); let at = 0;
  const T = {
    'OS/2': [...u16(4), ...u16(620), ...u16(400), ...u16(5), ...u16(0), ...u16(650), ...u16(600), ...u16(0), ...u16(75), ...u16(650), ...u16(600), ...u16(0), ...u16(350), ...u16(50), ...u16(300), ...u16(0), ...Array(10).fill(0), ...Array(16).fill(0), ...[...'WRZO'].map((c) => c.charCodeAt(0)), ...u16(0x40), ...u16(0x00d7), ...u16(0x2715), ...u16(TALL), ...u16(-DEEP & 0xffff), ...u16(0), ...u16(TALL), ...u16(DEEP), ...u32(1), ...u32(0), ...u16(500), ...u16(700), ...u16(0), ...u16(32), ...u16(1)],
    cmap: [...u16(0), ...u16(2), ...u16(0), ...u16(3), ...u32(20), ...u16(3), ...u16(1), ...u32(20), ...sub],
    glyf, head: [...u16(1), ...u16(0), ...u32(0x10000), ...u32(0), ...u32(0x5f0f3cf5), ...u16(3), ...u16(1000), ...Array(16).fill(0), ...all.flatMap(u16), ...u16(0), ...u16(8), ...u16(2), ...u16(1), ...u16(0)],
    hhea: [...u16(1), ...u16(0), ...u16(TALL), ...u16(-DEEP & 0xffff), ...u16(0), ...u16(most), ...u16(0), ...u16(0), ...u16(all[2]), ...u16(1), ...Array(12).fill(0), ...u16(0), ...u16(GLYPHS.length)],
    hmtx: GLYPHS.flatMap((g) => [...u16(g.w), ...u16(box(g)[0])]), loca: loca.flatMap(u32),
    maxp: [...u32(0x10000), ...u16(GLYPHS.length), ...u16(Math.max(...GLYPHS.map((g) => g.c.flat().length))), ...u16(2), ...u16(0), ...u16(0), ...u16(2), ...Array(16).fill(0)],
    name: [...u16(0), ...u16(words.length), ...u16(6 + words.length * 12), ...words.flatMap(([id], i) => { const r = [...u16(3), ...u16(1), ...u16(0x409), ...u16(id), ...u16(text[i].length), ...u16(at)]; at += text[i].length; return r; }), ...text.flat()],
    post: [...u32(0x30000), ...u32(0), ...u16(-100 & 0xffff), ...u16(56), ...u32(0), ...Array(16).fill(0)],
  };
  if (T.hhea.length !== 36 || T.head.length !== 54 || T.maxp.length !== 32 || T['OS/2'].length !== 96 || T.post.length !== 32) throw new Error(`a table is the wrong length: ${Object.entries(T).map(([k, v]) => `${k} ${v.length}`)}`);
  const names = Object.keys(T).sort(), c = names.length, p2 = 2 ** Math.floor(Math.log2(c)), sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + (((b[i] << 24) >>> 0) + ((b[i + 1] ?? 0) << 16) + ((b[i + 2] ?? 0) << 8) + (b[i + 3] ?? 0))) >>> 0; return s; };
  let off = 12 + c * 16; const dir = [], body = []; for (const k of names) { const long = T[k].length, b = pad([...T[k]]); dir.push(...[...k].map((ch) => ch.charCodeAt(0)), ...u32(sum(b)), ...u32(off), ...u32(long)); body.push(...b); off += b.length; }
  const font = [...u32(0x10000), ...u16(c), ...u16(p2 * 16), ...u16(Math.log2(p2)), ...u16((c - p2) * 16), ...dir, ...body], headAt = 12 + c * 16 + names.slice(0, names.indexOf('head')).reduce((a, k) => a + pad([...T[k]]).length, 0); font.splice(headAt + 8, 4, ...u32((0xb1b0afba - sum(font)) >>> 0));
  return Buffer.from(font);
}

// [the look, on whom, its signs' face, how thick, how large a bend, its two letters]
const LOOKS = [
  ['nomad', "[data-nomad][data-nomad-land][data-theme='nomad']", 'Nomad Marks', 56, 1.1, "'Figtree Variable', system-ui, sans-serif", "'Figtree Variable', system-ui, sans-serif"],
  ['machina', "[data-theme='machina']", 'Machina Signs', 72, 1.1, "'IBM Plex Mono', monospace", "'IBM Plex Sans', sans-serif"],
  // (Nick, Dec 31: a sans in Arbor's menus beside the page's serif. The fields she writes in keep the serif: the third letter)
  ['arbor', "[data-arbor2][data-theme='plateau']", 'Arbor Signs', 60, 1.1, "'Arbor Sans', 'Alegreya Sans', 'Figtree Variable', system-ui, sans-serif", "'Arbor Sans', 'Alegreya Sans', 'Figtree Variable', system-ui, sans-serif", "'Arbor Garamond', 'EB Garamond Variable', Georgia, serif"],
  ['flux', "[data-theme='flux']", 'Flux Signs', 72, 1.1, "'Rajdhani', sans-serif", "'Chakra Petch', sans-serif"],
];
const range = MAP.map(([ch]) => `U+${ch.toString(16).toUpperCase().padStart(4, '0')}`).join(', '), WRITES = ':is(.wz-note-box, .wz-notes-here-blank, .wz-who-bio, .wz-who-name, .board-popup-editor, .board-text, .wz-tagview-text, .wz-noteshome-text, .wz-read-rate, .wz-anim-speed)';
// a drop-down's arrow, the same bend, in the ink of its own words, so that it is right on a paper Card in a dark room too; the browser gave its words four pixels of air at their left, and with its arrow they went (Nomad's own is in nomad-answers.css, 7)
const HALF = (deg) => `linear-gradient(${deg}deg, transparent calc(50% - 1px), currentColor calc(50% - .45px), currentColor calc(50% + .45px), transparent calc(50% + 1px))`;
const ARROW = (on) => `:root:not(#_)${on} select:not([multiple], [size]){ -webkit-appearance:none; appearance:none; text-indent:4px; padding-right:28px; background-image:${HALF(45)}, ${HALF(-45)}; background-repeat:no-repeat; background-size:5px 5px; background-position:right 13px center, right 9px center; }\n`;
const sheet = ([look, on, name, w, k, chrome, content, hers = chrome]) => { const set = (a, b) => `--font-chromeLabel:${a}; --font-contentLabel:${b};${look === 'arbor' ? ` --arbor2-chrome-face:${a};` : ''}`; return `@font-face{ font-family:'${name}'; font-style:normal; font-weight:100 900; font-display:block; unicode-range:${range}; src:url('data:font/ttf;base64,${face(shapes(w, k), name).toString('base64')}') format('truetype'); }
:root:not(#_)${on}{ ${set(`'${name}', ${chrome}`, `'${name}', ${content}`)} }
/* what she writes in keeps its own letters, and a speed ("1.5×") is a word */
:root:not(#_)${on} ${WRITES}{ ${set(hers, hers === chrome ? content : hers)} --font-ui:${hers}; }
/* a button nobody gave a letter to stands in the browser's own (Arial), and so did its ×: the least of all rules, so any other wins. The Font button in Export stands in the face it names, and Arbor's folds there in the book's own letter; their arrows do not */
:where(:root${on}) button{ font-family:var(--font-ui); }
:root:not(#_)${on} :is(.wz-export-face, .wz-export-fold) i[aria-hidden]{ font-family:var(--font-ui); }
${look === 'nomad' ? '' : ARROW(on)}`; };
const SAYS = 'Written by scripts/ui-signs.mjs, which says why and what is in it: × ✕ ▾ ⌄ ▸ ▴ and nothing else. Change it there, not here.', to = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
fs.writeFileSync(path.join(to, 'nomad-marks.css'), `/* NOMAD'S SIGNS, DRAWN. ${SAYS} */\n${sheet(LOOKS[0])}`);
fs.writeFileSync(path.join(to, '72-signs.css'), `/* THE SIGNS OF MACHINA, ARBOR AND FLUX, DRAWN. ${SAYS} */\n${LOOKS.slice(1).map(sheet).join('')}`);
if (process.argv[2]) for (const l of LOOKS) fs.writeFileSync(path.join(process.argv[2], `${l[0]}.ttf`), face(shapes(l[3], l[4]), l[2]));
console.log('nomad-marks.css', fs.statSync(path.join(to, 'nomad-marks.css')).size, '72-signs.css', fs.statSync(path.join(to, '72-signs.css')).size);
