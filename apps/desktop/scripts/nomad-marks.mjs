// NOMAD'S SIGNS, DRAWN (NOMAD, Dec 27; Fable, 1:53 am, the sheet of taste, 4B: "typed characters as marks ... drawn thin"). Every × and every small triangle in the app is a typed character: in some sixty files, and the triangles are in no typeface of ours, so each computer drew its own black one.
// This writes one tiny typeface with those signs only, as thin as the × of the menus, and puts it before Nomad's letters: wherever such a sign is typed, now or later, it is drawn. Nothing else is in it, so no word of anybody's changes. Run: node scripts/nomad-marks.mjs   (writes src/styles/nomad-marks.css)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const H = 28, area = (p) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0), wound = (p) => (area(p) > 0 ? [...p].reverse() : p);
const bar = (x0, y0, x1, y1) => { const s = Math.sign(x1 - x0) * Math.sign(y1 - y0); return wound([[x0 - H, y0 + s * H], [x1 - H, y1 + s * H], [x1 + H, y1 - s * H], [x0 + H, y0 - s * H]]); };
const down = [[138, 478], [310, 306], [482, 478], [538, 422], [310, 194], [82, 422]], up = down.map(([x, y]) => [x, 672 - y]), right = down.map(([x, y]) => [672 - y - 40, x + 36]);   // the same bend, turned
const GLYPHS = [{ w: 600, c: [] }, { w: 700, c: [bar(50, 45, 650, 645), bar(50, 645, 650, 45)] }, { w: 620, c: [wound(down)] }, { w: 560, c: [wound(right)] }, { w: 620, c: [wound(up)] }];
const MAP = [[0x00d7, 1], [0x2304, 2], [0x25b4, 4], [0x25b8, 3], [0x25be, 2], [0x2715, 1]];   // × ⌄ ▴ ▸ ▾ ✕
const u16 = (v) => [(v >> 8) & 255, v & 255], u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255], pad = (b) => { while (b.length % 4) b.push(0); return b; };
const box = (g) => { const p = g.c.flat(); return p.length ? [Math.min(...p.map((v) => v[0])), Math.min(...p.map((v) => v[1])), Math.max(...p.map((v) => v[0])), Math.max(...p.map((v) => v[1]))] : [0, 0, 0, 0]; };
const glyf = [], loca = [0];
for (const g of GLYPHS) { if (g.c.length) { const b = [...u16(g.c.length), ...box(g).flatMap(u16)]; let n = -1; for (const c of g.c) b.push(...u16(n += c.length)); b.push(0, 0); const pts = g.c.flat(); b.push(...pts.map(() => 1)); for (const k of [0, 1]) { let was = 0; for (const p of pts) { b.push(...u16((p[k] - was) & 0xffff)); was = p[k]; } } glyf.push(...pad(b)); } loca.push(glyf.length); }
const boxes = GLYPHS.slice(1).map(box), all = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))], most = Math.max(...GLYPHS.map((g) => g.w));
const segs = [...MAP.map(([c, g]) => [c, c, (g - c) & 0xffff]), [0xffff, 0xffff, 1]], n = segs.length, pow = 2 ** Math.floor(Math.log2(n));
const sub = [...u16(4), ...u16(16 + n * 8), ...u16(0), ...u16(n * 2), ...u16(pow * 2), ...u16(Math.log2(pow)), ...u16((n - pow) * 2), ...segs.flatMap((s) => u16(s[1])), 0, 0, ...segs.flatMap((s) => u16(s[0])), ...segs.flatMap((s) => u16(s[2])), ...segs.flatMap(() => [0, 0])];
const words = [[1, 'Nomad Marks'], [2, 'Regular'], [3, 'Wrizo: Nomad Marks'], [4, 'Nomad Marks'], [5, 'Version 1.0'], [6, 'NomadMarks']], text = words.map(([, w]) => [...w].flatMap((c) => u16(c.charCodeAt(0)))); let at = 0;
const T = {
  'OS/2': [...u16(4), ...u16(620), ...u16(400), ...u16(5), ...u16(0), ...u16(650), ...u16(600), ...u16(0), ...u16(75), ...u16(650), ...u16(600), ...u16(0), ...u16(350), ...u16(50), ...u16(300), ...u16(0), ...Array(10).fill(0), ...Array(16).fill(0), ...[...'WRZO'].map((c) => c.charCodeAt(0)), ...u16(0x40), ...u16(0x00d7), ...u16(0x2715), ...u16(950), ...u16(-250 & 0xffff), ...u16(0), ...u16(950), ...u16(250), ...u32(1), ...u32(0), ...u16(500), ...u16(700), ...u16(0), ...u16(32), ...u16(1)],
  cmap: [...u16(0), ...u16(2), ...u16(0), ...u16(3), ...u32(20), ...u16(3), ...u16(1), ...u32(20), ...sub],
  glyf, head: [...u16(1), ...u16(0), ...u32(0x10000), ...u32(0), ...u32(0x5f0f3cf5), ...u16(3), ...u16(1000), ...Array(16).fill(0), ...all.flatMap(u16), ...u16(0), ...u16(8), ...u16(2), ...u16(1), ...u16(0)],
  hhea: [...u16(1), ...u16(0), ...u16(950), ...u16(-250 & 0xffff), ...u16(0), ...u16(most), ...u16(0), ...u16(0), ...u16(all[2]), ...u16(1), ...Array(12).fill(0), ...u16(0), ...u16(GLYPHS.length)],
  hmtx: GLYPHS.flatMap((g) => [...u16(g.w), ...u16(box(g)[0])]), loca: loca.flatMap(u32),
  maxp: [...u32(0x10000), ...u16(GLYPHS.length), ...u16(Math.max(...GLYPHS.map((g) => g.c.flat().length))), ...u16(2), ...u16(0), ...u16(0), ...u16(2), ...Array(16).fill(0)],
  name: [...u16(0), ...u16(words.length), ...u16(6 + words.length * 12), ...words.flatMap(([id], i) => { const r = [...u16(3), ...u16(1), ...u16(0x409), ...u16(id), ...u16(text[i].length), ...u16(at)]; at += text[i].length; return r; }), ...text.flat()],
  post: [...u32(0x30000), ...u32(0), ...u16(-100 & 0xffff), ...u16(56), ...u32(0), ...Array(16).fill(0)],
};
if (T.hhea.length !== 36 || T.head.length !== 54 || T.maxp.length !== 32 || T['OS/2'].length !== 96 || T.post.length !== 32) throw new Error(`a table is the wrong length: ${Object.entries(T).map(([k, v]) => `${k} ${v.length}`)}`);
const names = Object.keys(T).sort(), c = names.length, p2 = 2 ** Math.floor(Math.log2(c)), sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + (((b[i] << 24) >>> 0) + ((b[i + 1] ?? 0) << 16) + ((b[i + 2] ?? 0) << 8) + (b[i + 3] ?? 0))) >>> 0; return s; };
let off = 12 + c * 16; const dir = [], body = []; for (const k of names) { const long = T[k].length, b = pad([...T[k]]); dir.push(...[...k].map((ch) => ch.charCodeAt(0)), ...u32(sum(b)), ...u32(off), ...u32(long)); body.push(...b); off += b.length; }
const font = [...u32(0x10000), ...u16(c), ...u16(p2 * 16), ...u16(Math.log2(p2)), ...u16((c - p2) * 16), ...dir, ...body], headAt = 12 + c * 16 + names.slice(0, names.indexOf('head')).reduce((a, k) => a + pad([...T[k]]).length, 0); font.splice(headAt + 8, 4, ...u32((0xb1b0afba - sum(font)) >>> 0));
const css = `/* NOMAD'S SIGNS, DRAWN. Written by scripts/nomad-marks.mjs, which says why and what is in it: × ✕ ▾ ⌄ ▸ ▴ and nothing else. Change it there, not here. */
@font-face{ font-family:'Nomad Marks'; font-style:normal; font-weight:100 900; font-display:block; unicode-range:${MAP.map(([ch]) => `U+${ch.toString(16).toUpperCase().padStart(4, '0')}`).join(', ')}; src:url('data:font/ttf;base64,${Buffer.from(font).toString('base64')}') format('truetype'); }
/* the app's own words only: her Pages, her Cards and her notes keep the face she writes in, and a speed ("1.5×") is a word */
:root:not(#_)[data-nomad][data-nomad-land][data-theme='nomad']{ --font-chromeLabel:'Nomad Marks', 'Figtree Variable', system-ui, sans-serif; --font-contentLabel:'Nomad Marks', 'Figtree Variable', system-ui, sans-serif; }
:root:not(#_)[data-nomad][data-nomad-land][data-theme='nomad'] :is(.wz-read-rate, .wz-anim-speed, .wz-note-box textarea, .board-popup-editor, .board-text, .wz-tagview-text, .wz-noteshome-text){ --font-ui:'Figtree Variable', system-ui, sans-serif; --font-chromeLabel:'Figtree Variable', system-ui, sans-serif; --font-contentLabel:'Figtree Variable', system-ui, sans-serif; }
/* a field she writes a note in inherits the app's letters, so it is told apart by name */
:root:not(#_)[data-nomad][data-nomad-land][data-theme='nomad'] :is(.wz-note-box, .wz-tutor-notes, .wz-noteshome, .wz-tagview, .wz-tutor-panel) textarea{ font-family:'Figtree Variable', system-ui, sans-serif; }
/* a button nobody gave a letter to stands in the browser's own (Arial), and so did its × (the New window's, a Card's): the least of all rules, so any other wins */
:where(:root[data-nomad][data-nomad-land][data-theme='nomad']) button{ font-family:var(--font-ui); }
/* the Font button in Export stands in the face it names; its arrow does not */
:root:not(#_)[data-nomad][data-nomad-land][data-theme='nomad'] .wz-export-face > i{ font-family:var(--font-ui); }
`;
const to = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles', 'nomad-marks.css'); fs.writeFileSync(to, css); if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(font)); console.log(`nomad-marks.css: ${css.length} bytes, the face ${font.length}`);
