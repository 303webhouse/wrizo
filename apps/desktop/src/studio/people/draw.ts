// SILHOUETTES: THE DRAWING (INK, Dec 23; Fable's kit, people-round-2/people2.ts, on the Wrizors' round 1; read and set down again here). PURE: no DOM, no network, no storage; strings of SVG and numbers in, strings and numbers out.
// A part is a plain shape on a 540 x 720 canvas whose ground is at 690. A build bends the clothes and carries the rest, so every part fits every body. Black draws the shapes in one ink; in colour the person is cut in ink a little larger and laid under the coloured papers,
// so the outline and every slit becomes an ink line. A part's `over` says what each stretch of it is (skin, second, trim, leather, metal ...), never which colour.
//   inksOf(person)          the papers, in the order they lie     svg(person, idBase)      one person, as a <g>      roomBox / roomOf(person)   the room she takes
//   setLine(people, gap)    a line of people set like type: each one's own width, one gap       lineSvg(people, gap)   the line as one <svg>
import { SHAPES } from './shapes';
import type { Build, Clothes, Colours, Ink, Part, Person, Role, ShapeSet } from './types';

const MID = 270, GROUND = 690, CANVAS = 540, HIGH = 720, EDGE = 4;      // EDGE: the ink edge of the first and the last person is not cut by the sheet
const r1 = (n: number) => Math.round(n * 10) / 10;

/** a smooth line through a few numbers that never overshoots them (Fritsch and Carlson) */
function smooth(at: number[], v: number[]): (x: number) => number {
  const n = at.length, h = at.slice(1).map((x, i) => x - at[i]), s = h.map((g, i) => (v[i + 1] - v[i]) / g);
  const m = v.map((_, i) => i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]));
  return (x) => {
    if (x <= at[0]) return v[0] + (x - at[0]) * m[0];
    if (x >= at[n - 1]) return v[n - 1] + (x - at[n - 1]) * m[n - 1];
    let i = 0; while (x > at[i + 1]) i++;
    const t = (x - at[i]) / h[i], u = 1 - t;
    return v[i] * (1 + 2 * t) * u * u + h[i] * m[i] * t * u * u + v[i + 1] * t * t * (3 - 2 * t) - h[i] * m[i + 1] * t * t * u;
  };
}
/** where a point of the reference body goes on this build: the trunk is stretched; what hangs beside it (an arm, a sleeve, a bag) is carried outward and keeps its own thickness; above the shoulders nothing stretches at all */
function bender(at: number[], half: number[], b: Build) {
  const n = at.length - 1, top = at[n], hip = at[3], fy = smooth(at, b.y), fw = smooth(at, b.w), fl = smooth(at, b.lean), fh = smooth(at, half), k = Math.min(1.12, b.w[n]);
  return (x: number, y: number): [number, number] => {
    const over = Math.max(0, y - top), v = Math.min(y, top);
    const g = Math.max(0, v), w = fw(g), h = fh(g), a = Math.abs(x), lean = fl(g);
    let X = Math.sign(x) * (a <= h ? a * w : h * w + (a - h) * (b.limb ?? w));
    if (b.room) { const r = b.room + Math.max(0, fy(v) - 156) * 2; X = r * Math.tanh(X / r); }      // beside a chair's wheels nothing spreads
    return [X + lean * (1 + over / 240), fy(v) + over * k + (b.tip ? x * b.tip * Math.min(1, Math.max(0, (v - hip) / (top - hip))) : 0)];
  };
}
const bend = (d: string, f: (x: number, y: number) => [number, number]): string =>
  d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => { const [X, Y] = f(+x - MID, GROUND - +y); return `${r1(MID + X)} ${r1(GROUND - Y)}`; });

/** the papers of one person, in the order they lie, and how tall she stands (the top of her head, in canvas units above the ground) */
export function inksOf(p: Person, s: ShapeSet = SHAPES): { inks: Ink[]; flip: boolean; top: number } {
  const b = s.builds[p.build], f = bender(s.at, s.half, b), n = s.at.length - 1;
  const c: Clothes = p.clothes === 'body' ? { d: s.body, world: '', name: '', base: 'skin' } : s.clothes[p.clothes];
  const it = p.item && p.item !== 'none' ? s.items[p.item] : undefined;
  const o: Ink[] = [];
  const put = (q: Part, base: Role, move?: string, more: Partial<Ink> = {}) => { o.push({ d: q.d, r: q.base ?? base, move, own: true, ...more }); for (const x of q.over ?? []) o.push({ d: x.d, r: x.r, move, ...more }); };
  const [nx, ny] = f(0, s.at[n]), trunk = (b.y[n - 1] - b.y[3]) / (s.at[n - 1] - s.at[3]), foot = GROUND - s.at[n];
  const T = (x: number, y: number, k: number, ox = 0, oy = 0, side = 1) => `translate(${r1(MID + x)} ${r1(GROUND - y)}) scale(${(k * side).toFixed(3)} ${k.toFixed(3)}) translate(${r1(-(MID + ox))} ${r1(-(GROUND - oy))})`;
  const head = `translate(${r1(MID + nx)} ${r1(GROUND - ny)}) rotate(${-b.tilt}) scale(${b.head}) translate(${-MID} ${-foot})`;
  const grip: [number, number] | undefined = c.grip ? [c.grip[0] - MID, GROUND - c.grip[1]] : c.hands?.[0] ? [c.hands[0][0] - MID, GROUND - c.hands[0][1]] : undefined;
  const inHand = it && (it.at === 'hand' || it.at === 'stand') && grip;
  if (it?.at === 'back') { const [x, y] = f(0, 372); put(it, 'item', T(x, y, trunk, 0, 372), { back: true, part: 'item' }); }
  if (it?.at === 'hip') { const [x, y] = f(0, 246); put(it, 'item', T(x, y, trunk, 0, 246), { back: true, part: 'item' }); }
  if (b.chair) o.push({ d: s.chair, r: 'chair', own: true, part: 'build' });
  const face = s.faces[p.face];
  if (!face.front) put(face, 'skin', head, { part: 'face' });                  // the neck goes into the collar: the face lies under the clothes, unless it brings a mane (front)
  o.push({ d: bend(c.d, f), r: c.base ?? 'main', own: true, cloth: true, part: p.clothes === 'body' ? 'build' : 'clothes' });
  for (const x of c.over ?? []) o.push({ d: bend(x.d, f), r: x.r, part: x.r === 'skin' ? 'build' : 'clothes' });
  if (c.held && c.grip && !inHand) {
    const [gx, gy] = grip!, [hx, hy] = f(gx, gy), m = T(hx, 0, hy / gy, gx, 0);
    o.push({ d: c.held, r: 'item', move: m, over: true, whole: true, own: true, part: 'item' }); for (const x of c.heldOver ?? []) o.push({ d: x.d, r: x.r, move: m, over: true, whole: true, part: 'item' });
  }
  if (it?.at === 'neck') put(it, 'item', T(nx, ny, b.head * (.6 + .4 * trunk), 0, 412), { cut: true, part: 'item' });
  if (face.front) put(face, 'skin', head, { part: 'face' });
  if (p.beard && p.beard !== 'none') put(s.beards[p.beard], 'hair', head, { part: 'beard' });
  const hat = p.hat && p.hat !== 'none' ? s.hats[p.hat] : undefined;
  if (p.hair && p.hair !== 'none') put(s.hair[p.hair], 'hair', head, { part: 'hair', ...(hat?.lid ? { clip: hat.lid, clip2: hat.lid2 } : {}) });
  if (face.top) { const cut = !!p.hair && p.hair !== 'none'; o.push({ d: face.top, r: 'skin', move: head, own: true, cut, part: 'face' }); for (const x of face.topOver ?? []) o.push({ d: x.d, r: x.r, move: head, cut, part: 'face' }); }      // an elf's ear once more, over the hair
  if (hat) put(hat, 'hat', head, { part: 'hat' });
  if (it?.at === 'face') put(it, 'item', head, { part: 'item' });
  if (it && inHand) {
    // a thing drawn for the left hand, going out from the body: in the other hand it is turned over
    // a stick keeps its size: a raised hand lifts it off the ground, or (slide: a spear, a broom) holds it higher up
    const [gx, gy] = grip!, [hx, hy] = f(gx, gy), g = it.grip ?? 250, size = .55 + .45 * trunk, stand = it.at === 'stand', k = stand ? Math.min(hy / g, 1.12 * size) : size, side = gx > 0 ? -1 : 1, m = T(hx, !stand ? hy : it.slide ? 0 : hy - g * k, k, 0, 0, side);
    put(it, 'item', m, { over: true, part: 'item' }); if (it.fist !== false) o.push({ d: s.fist, r: c.glove ?? 'skin', own: true, move: T(hx, hy, .55 + .45 * trunk, 0, 0, side), over: true, whole: true, part: 'item' });
  }
  if (it?.at === 'shoulder') { const [x, y] = f(46, 404); put(it, 'item', T(x, y, .7 + .3 * trunk), { cut: true, part: 'item' }); }
  if (it?.at === 'beside') put(it, 'item', T(-(70 + 60 * Math.max(b.w[1], b.w[3])), 0, 1), { part: 'item' });
  if (face.skin) { const own = new Set([face.d, ...(face.over ?? []).map((x) => x.d)]); for (const i of o) if (i.r === 'skin' && !own.has(i.d)) i.r = face.skin; }      // the bare hands, arms and legs are made of what this face's owner is made of
  return { inks: o, flip: !!p.flip && !c.oneway, top: r1(ny + 96 * b.head) };
}

export const INK = '#14171A';
/** the rings of a path that are long and thin: folds and seams, not the gap between an arm and a body */
const thinCuts = (d: string): string => (d.match(/M[^M]*/g) ?? []).filter((r) => { const v = [...r.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]); let A = 0, L = 0; v.forEach(([x, y], i) => { const [u, w] = v[(i + 1) % v.length]; A += x * w - u * y; L += Math.hypot(u - x, w - y); }); return Math.abs(A) / 2 / L < 2.4; }).join('');
const PAPER = '#F7F3E8', CHAIR = '#4A525A';
/** one person as a <g> on the 540 x 720 canvas. Black (no colours) is one ink; in colour the same person cut in ink a little larger lies under the coloured papers. `idBase` keeps the ids of two people on one sheet apart */
export function svg(p: Person, idBase = 'p', colours: Colours | undefined = p.colours, attrs = '', s: ShapeSet = SHAPES): string {
  const q = inksOf(p, s), defs: string[] = [], out: string[] = [];
  let uid = 0;
  const clip = (i: Ink, paper: boolean) => { if (!i.clip) return ''; const id = `${idBase}-lid${++uid}`; defs.push(`<clipPath id="${id}"><path clip-rule="evenodd" d="M-600 -900H1200V1500H-600Z${(paper && i.clip2) || i.clip}"/></clipPath>`); return ` clip-path="url(#${id})"`; };
  const one = (i: Ink, paint: string, paper = false) => { const inner = `<path d="${i.d}"${paint}${clip(i, paper)}/>`; return i.move ? `<g transform="${i.move}">${inner}</g>` : inner; };
  const MASK = (id: string, holes: string) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-600" y="-900" width="1800" height="2400"><path fill="#fff" d="M-600 -900H1200V1500H-600Z"/>${holes}</mask>`;
  if (!colours) {
    // in front of the clothes (a thing in the hand, a scarf, a garland): everything drawn before it stands back from it by a line of light
    let acc: string[] = [], mine: string[] = [];
    const shut = () => {
      if (!mine.length) return;
      const id = `${idBase}-cut${++uid}`;
      defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-600" y="-900" width="1800" height="2400"><path fill="#fff" d="M-600 -900H1200V1500H-600Z"/>${mine.map((m) => m.replace('"/>', '" fill="#000" stroke="#000" stroke-width="7" stroke-linejoin="round"/>')).join('')}</mask>`);
      acc = [`<g mask="url(#${id})">${acc.join('')}</g>`, ...mine]; mine = [];
    };
    // wings, a pack, a tail, a cape: they stand back from the whole person, so she stays one clear shape in front of them
    const back = q.inks.filter((i) => i.back), front = q.inks.filter((i) => !i.back);
    if (back.length) { const id = `${idBase}-cut${++uid}`; defs.push(MASK(id, front.filter((i) => i.own).map((m) => one(m, '').replace('"/>', '" fill="#000" stroke="#000" stroke-width="7" stroke-linejoin="round"/>')).join(''))); acc = [`<g mask="url(#${id})">${back.map((i) => one(i, '')).join('')}</g>`]; }
    for (const i of front) {
      // a rucksack, a wing or a neck beneath never fills the cuts (the folds and seams of the clothes)
      if (i.cloth && acc.length) { const t = thinCuts(i.d), id = `${idBase}-thin${++uid}`; if (t) { defs.push(MASK(id, `<path fill="#000" d="${t}"/>`)); acc = [`<g mask="url(#${id})">${acc.join('')}</g>`]; } }
      if ((i.over && !i.whole) || i.cut) { mine.push(one(i, '')); continue; }
      shut(); acc.push(one(i, ''));
    }
    shut(); out.push(...acc);
  }
  else {
    // the back things first with their own edge, then everybody else's edge, then the papers
    const inner = ` fill="${INK}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"`, edge = ` fill="${INK}" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"`;      // each part draws its own edge just before its colours, so long hair, a hood or a beard stands off what lies behind it
    const col = (i: Ink) => ` fill="${colours[i.r] ?? (i.r === 'chair' ? CHAIR : i.r === 'light' ? PAPER : INK)}"`;
    for (const n of [0, 1, 2]) { const l = q.inks.filter((i) => (i.back ? 0 : i.over ? 2 : 1) === n); for (const i of l) if (i.own) out.push(one(i, edge)); for (const i of l) { if (i.own) out.push(one(i, inner)); out.push(one(i, col(i), true)); } }
  }
  return `<g fill-rule="evenodd"${attrs}${q.flip ? ` transform="matrix(-1 0 0 1 ${CANVAS} 0)"` : ''}>${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${out.join('')}</g>`;
}
/** the flat pale grey of the rest of her, in a picture of one part */
export const GREY = '#D4D7DA';
/** a small picture of one part: the whole person in one flat pale grey, and that part alone in its own colour (black while she is in black), so the picture is the word */
export function partSvg(p: Person, part: NonNullable<Ink['part']>, idBase = 'p', colours: Colours | undefined = p.colours, s: ShapeSet = SHAPES): string {
  const q = inksOf(p, s), defs: string[] = [], out: string[] = [];
  let uid = 0;
  const one = (i: Ink, paint: string, paper = false) => {
    let c = '';
    if (i.clip) { const id = `${idBase}-lid${++uid}`; defs.push(`<clipPath id="${id}"><path clip-rule="evenodd" d="M-600 -900H1200V1500H-600Z${(paper && i.clip2) || i.clip}"/></clipPath>`); c = ` clip-path="url(#${id})"`; }
    const inner = `<path d="${i.d}"${paint}${c}/>`;
    return i.move ? `<g transform="${i.move}">${inner}</g>` : inner;
  };
  const layer = (i: Ink) => (i.back ? 0 : i.over ? 2 : 1);
  const flat = ` fill="${GREY}" stroke="${GREY}" stroke-width="1.6" stroke-linejoin="round"`;
  // the body is her build with nothing on it: the bare figure in the colour of her skin, over the grey of all she wears
  for (const n of [0, 1, 2]) for (const i of q.inks) if (layer(i) === n && (i.part !== part || part === 'build')) out.push(one(i, flat));
  const mine = (part === 'build' ? inksOf({ ...p, clothes: 'body', item: 'none' }, s).inks : q.inks).filter((i) => i.part === part);
  if (colours) {
    const edge = ` fill="${INK}" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"`, inner = ` fill="${INK}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"`;
    const col = (i: Ink) => ` fill="${colours[i.r] ?? (i.r === 'chair' ? CHAIR : i.r === 'light' ? PAPER : INK)}"`;
    for (const n of [0, 1, 2]) for (const i of mine) if (layer(i) === n) { if (i.own) out.push(one(i, edge), one(i, inner)); out.push(one(i, col(i), true)); }
  } else for (const n of [0, 1, 2]) for (const i of mine) if (layer(i) === n) out.push(one(i, ` fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"`));
  return `<g fill-rule="evenodd"${q.flip ? ` transform="matrix(-1 0 0 1 ${CANVAS} 0)"` : ''}>${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${out.join('')}</g>`;
}
/** how much room a person takes, in canvas units: left, top, right, bottom */
export function roomBox(p: Person, s: ShapeSet = SHAPES, only?: (i: Ink) => boolean): [number, number, number, number] {
  const q = inksOf(p, s), o = [1e9, 1e9, -1e9, -1e9];
  const mv = (t?: string) => {
    if (!t) return (x: number, y: number): [number, number] => [x, y];
    const a = [...t.matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)].map((m) => [m[1], ...m[2].split(/[ ,]+/).map(Number)] as [string, ...number[]]);
    return (x: number, y: number): [number, number] => {
      for (const [w, u, v] of [...a].reverse()) { if (w === 'translate') { x += u; y += v ?? 0; } else if (w === 'scale') { x *= u; y *= v ?? u; } else { const g = u * Math.PI / 180, X = x * Math.cos(g) - y * Math.sin(g); y = x * Math.sin(g) + y * Math.cos(g); x = X; } }
      return [x, y];
    };
  };
  for (const i of q.inks) {
    if (only && !only(i)) continue;
    const g = mv(i.move);
    i.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => { let [X, Y] = g(+x, +y); if (q.flip) X = CANVAS - X; o[0] = Math.min(o[0], X); o[1] = Math.min(o[1], Y); o[2] = Math.max(o[2], X); o[3] = Math.max(o[3], Y); return m; });
  }
  return o.map(r1) as [number, number, number, number];
}
export const roomOf = (p: Person, s: ShapeSet = SHAPES): number => { const [l, , r] = roomBox(p, s); return r1(r - l); };
/** the screen reader's words for a person (the names are never drawn): her build, her clothes, her face, her hair, beard, hat and what she has with her */
export function say(p: Person, s: ShapeSet = SHAPES): string {
  const nm = (rec: Record<string, { name: string }>, id: string) => (id && id !== 'none' ? rec[id]?.name : '') || '';
  return [s.builds[p.build].name, nm(s.clothes, p.clothes), nm(s.faces, p.face), nm(s.hair, p.hair), nm(s.beards, p.beard), nm(s.hats, p.hat), nm(s.items, p.item)].filter(Boolean).join(', ');
}

/** a line of people set like type: each one's own width, one gap, no dead ground between them. `x` is the move of each person's canvas so her own left edge stands where the line puts it; `from`/`to` are her own edges in the line */
export function setLine(people: Person[], gap = 24, s: ShapeSet = SHAPES): { x: number[]; from: number[]; to: number[]; width: number } {
  const x: number[] = [], from: number[] = [], to: number[] = []; let at = 0;
  for (const p of people) { const [l, , r] = roomBox(p, s); x.push(r1(at - l)); from.push(r1(at)); to.push(r1(at + r - l)); at += r - l + gap; }
  return { x, from, to, width: r1(Math.max(0, at - gap)) };
}
/** the line as one <svg>: the ground at the foot of a 720-high sheet, one scale, a few units of edge each side so an ink line is not cut */
export function lineSvg(people: Person[], gap = 24, s: ShapeSet = SHAPES): string {
  const L = setLine(people, gap, s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-EDGE} 0 ${r1(L.width + 2 * EDGE)} ${HIGH}" width="${r1(L.width + 2 * EDGE)}" height="${HIGH}">${people.map((p, i) => `<g data-person="${i}" transform="translate(${L.x[i]} 0)">${svg(p, `p${i}`, p.colours, '', s)}</g>`).join('')}</svg>`;
}
