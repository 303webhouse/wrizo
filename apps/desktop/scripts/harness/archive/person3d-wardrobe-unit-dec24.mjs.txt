// THE WARDROBE, BROWSERLESS (INK, Dec 24; wardrobe-3d-brief-dec24.md, "The checks"). The real body and the real makers, nothing drawn: person3d/view.ts's clothes(), for two hundred people at three heights.
//   W1  nothing comes through: a shell under another stands inside it where that one covers it, is cut away where covered, and no leg's cloth stands outside its boot
//   W2  no gap shows the body's inside: every place of the trunk and legs is under a garment, a boot, or is skin the body has
//   W3  a person kept before opens the same, number for number, and wears her set's pieces
//   W4  the 3D file names each piece she wears and holds no other
//   M*  each mutant turns its own check red (W2 with today's traveller as it was before Fable's mend)
// Run: node scripts/harness/person3d-wardrobe-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn; about five minutes)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), DIR = path.join(ROOT, 'src', 'studio', 'person3d');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const SRCS = { view: lf(fs.readFileSync(path.join(DIR, 'view.ts'), 'utf8')), wardrobe: lf(fs.readFileSync(path.join(DIR, 'wardrobe.ts'), 'utf8')) };
let n = 0, total = 0, failed = 0;
const raw = zlib.gunzipSync(fs.readFileSync(path.join(DIR, 'person3d.bin')));
const hl = raw.readUInt32LE(0), H = JSON.parse(raw.subarray(4, 4 + hl).toString('utf8'));
const data = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length).slice(Math.ceil((4 + hl) / 4) * 4);

async function load(over = {}) {
  const res = await esbuild.build({ stdin: { contents: "export { PersonView } from './view'; export * as N from './numbers'; export { worn, ROWS, SETS } from './wardrobe'; export { keptBy, coverOf } from './parts'; export * as THREE from 'three';", resolveDir: DIR, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
    plugins: [{ name: 'over', setup(b) { for (const [k, f] of [['view', /person3d[\\/]view\.ts$/], ['wardrobe', /person3d[\\/]wardrobe\.ts$/]]) b.onLoad({ filter: f }, () => ({ contents: over[k] ?? SRCS[k], loader: 'ts' })); } }] });
  return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
}
function maker(M) {
  const v = Object.create(M.PersonView.prototype);
  v.data(H, data);
  Object.assign(v, { group: new M.THREE.Group(), made: {}, floor: { position: {} }, r: {}, scene: {}, key: {}, rim: {}, fill: {} });
  v.mats();
  return v;
}
/** her body, skin and eyes made, then dressed (no hair: it covers nothing that matters here and is slow) */
const dress = (v, s) => { v.make(s, 'skin'); v.clothes(s); };
const seeded = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
/** people in any set, with any of the pieces the window offers on the rows it offers */
function crowd(M, count) {
  const r = seeded(7), one = (l) => l[Math.floor(r() * l.length)];
  const offered = { top: ['set', 'none', 'tunic', 'shirt', 'tshirt', 'bodice', 'wrap', 'sweater', 'breastplate'], over: ['set', 'none', 'jerkin', 'jacket', 'longcoat', 'robe', 'suitjacket'], legs: ['set', 'none', 'leggings', 'trousers', 'shorts', 'shortskirt', 'longskirt'], feet: ['set', 'none', 'tallboots', 'ankleboots', 'shoes', 'sandals'], head: ['set', 'none', 'widehat', 'cap', 'hoodup', 'helm', 'crown', 'headband'], back: ['set', 'none', 'cloak', 'hoodcloak', 'scarf', 'pack'], hands: ['set', 'none', 'gloves', 'belt', 'sash', 'pauldrons'] };
  return Array.from({ length: count }, () => ({ ...M.N.anyone(r, 'painted'), outfit: one(M.N.OUTFITS), top: one(offered.top), over: one(offered.over), legs: one(offered.legs), feet: one(offered.feet), head: one(offered.head), back: one(offered.back), hands: one(offered.hands) }));
}

async function checks(over, people, hair = true) {
  const M = await load(over);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  // the traveller by name, first: the crowd may or may not draw one in her own leggings and boots, and a mend for her must not hang on that
  const v = maker(M), folk = [M.N.fromNumbers(M.N.toNumbers(M.N.fresh())), ...crowd(M, people)];
  const through = [], gaps = [];
  for (const [who, base] of folk.entries()) for (const height of [0.1, 0.5, 0.95]) {
    const s = { ...base, height };
    dress(v, s);
    const { shells, covers } = v.dressed, P0 = v.shellP, R = v.shellRest, arm = v.shellArm, N = P0.length / 3;
    const corner = (i) => [0, 0, 0, 0, 0, 0, R[i * 3], R[i * 3 + 1], R[i * 3 + 2], arm[i]];
    const own = shells.map((g) => M.coverOf(M.keptBy(g.cut)));
    // W1a: an under shell stands inside an over one, where the over one covers
    for (let a = 0; a < shells.length; a++) for (let b = 0; b < shells.length; b++) {
      if (shells[a].layer >= shells[b].layer) continue;
      for (let i = 0; i < N; i += 7) {
        const c = corner(i); if (own[a](c) < 0 || own[b](c) < 0.15) continue;
        const da = Math.hypot(shells[a].P[i * 3] - P0[i * 3], shells[a].P[i * 3 + 1] - P0[i * 3 + 1], shells[a].P[i * 3 + 2] - P0[i * 3 + 2]), db = Math.hypot(shells[b].P[i * 3] - P0[i * 3], shells[b].P[i * 3 + 1] - P0[i * 3 + 1], shells[b].P[i * 3 + 2] - P0[i * 3 + 2]);
        if (da > db + 0.005 && through.length < 6) through.push({ who, height, under: shells[a].o.name, over: shells[b].o.name, at: [c[6], c[7], c[8]].map((q) => Math.round(q * 100) / 100), out: Math.round((da - db) * 1000) / 1000 });
      }
    }
    // W1b: what a garment keeps is not under anything above it, but for the tuck at the edge
    const meshes = v.made.clothes.children;
    for (const m of meshes) {
      const g = shells.find((q) => m.name === q.o.name); if (!g) continue;
      const rest = m.geometry.attributes.rest.array, a2 = m.geometry.attributes.arm.array;
      for (let i = 0; i < a2.length; i += 5) {
        const c = [0, 0, 0, 0, 0, 0, rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2], a2[i]];
        if (covers.some((q) => q.layer > g.layer && q.cover(c) > 0.3) && through.length < 6) through.push({ who, height, kept: m.name, at: [c[6], c[7]].map((x) => Math.round(x * 100) / 100) });
      }
    }
    // W1c: a leg's cloth inside its boot
    const boots = meshes.filter((m) => /^(Boots|Shoes|Sabatons)$/.test(m.name)), legs = meshes.filter((m) => /^(Leggings|Trousers)$/.test(m.name));
    if (boots.length && legs.length) {
      const bp = boots.flatMap((m) => { const p = m.geometry.attributes.position.array, o = []; for (let i = 0; i < p.length; i += 3) o.push([p[i], p[i + 1], p[i + 2]]); return o; });
      const top = Math.max(...bp.map((q) => q[1]));
      for (const side of [1, -1]) {
        const ring = bp.filter((q) => Math.sign(q[0]) === side && q[1] > top - 1.2);
        const cx = ring.reduce((a, q) => a + q[0], 0) / ring.length, cz = ring.reduce((a, q) => a + q[2], 0) / ring.length;
        for (const m of legs) { const p = m.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) {
          if (Math.sign(p[i]) !== side || p[i + 1] > top - 0.25 || p[i + 1] < top - 1.2) continue;
          const th = Math.atan2(p[i] - cx, p[i + 2] - cz), r = Math.hypot(p[i] - cx, p[i + 2] - cz);
          let br = 0; for (const q of ring) if (Math.abs(q[1] - p[i + 1]) < 0.25 && Math.abs(Math.atan2(Math.sin(Math.atan2(q[0] - cx, q[2] - cz) - th), Math.cos(Math.atan2(q[0] - cx, q[2] - cz) - th))) < 0.3) br = Math.max(br, Math.hypot(q[0] - cx, q[2] - cz));
          if (br && r > br + 0.08 && through.length < 6) through.push({ who, height, legs: m.name, out: Math.round((r - br) * 100) / 100 });
        } }
      }
    }
    // W2: every place of trunk and legs is covered, or is skin that is there (the data's skin ends below the knee)
    const foot = v.uSkin.uFoot.value;
    for (let i = 0; i < N; i += 3) {
      if (arm[i] >= 0.5 || R[i * 3 + 1] < -8 || R[i * 3 + 1] > 4.9) continue;
      const c = corner(i), y = c[7];
      if (y <= -4.4 && y >= foot - 0.05) continue;   // bare skin of the lower leg
      if (covers.some((q) => q.cover(c) >= -0.15)) continue;
      if (gaps.length < 6) gaps.push({ who, height, outfit: s.outfit, legs: s.legs, feet: s.feet, y: Math.round(y * 100) / 100 });
      break;
    }
  }
  ok(`W1 nothing comes through (${people} people at three heights)`, !through.length, through);
  ok('W2 no gap shows the body\'s inside', !gaps.length, gaps);
  // W3: a list of the old length, as a Card from before tonight keeps it
  const old = M.N.toNumbers({ ...M.N.fresh(), sex: 0.8, outfit: 'gown', cloth1: M.N.CLOTHS[4], hair: 'bun' }).slice(0, 80), back = M.N.fromNumbers(old), w = M.worn(back), again = M.N.toNumbers(back);
  ok('W3 a person kept before opens the same, number for number, in her set\'s pieces', again.slice(0, 80).join() === old.join() && again.length === 91 && again.slice(80).every((q) => q === 0) && M.ROWS.every((r) => w[r].fromSet) && w.top.piece === 'bodice' && w.top.color === M.N.CLOTHS[4] && w.legs.piece === 'longskirt' && w.legs.color === M.N.CLOTHS[4] && w.feet.piece === 'shoes' && w.hands.color === '#d9b765', { w, tail: again.slice(80) });
  // W4: the names in her file
  const NAME = { gloves: ['Gloves'], belt: ['Belt'], sash: ['Sash'], pauldrons: ['Pauldrons'], cloak: ['Cloak'], hoodcloak: ['Cloak Hood'], scarf: ['Scarf'], pack: ['Pack'], widehat: ['Wide Hat'], cap: ['Cap'], hoodup: ['Hood'], helm: ['Helm'], crown: ['Crown'], headband: ['Headband'], tunic: ['Tunic', 'Work Shirt'], shirt: ['Shirt'], tshirt: ['T-Shirt'], bodice: ['Bodice'], wrap: ['Wrap'], sweater: ['Sweater'], breastplate: ['Breastplate'], jerkin: ['Jerkin'], jacket: ['Jacket'], longcoat: ['Long Coat'], robe: ['Robe'], suitjacket: ['Suit Jacket'], leggings: ['Leggings'], trousers: ['Trousers'], shorts: ['Shorts'], shortskirt: ['Short Skirt'], longskirt: ['Skirt', 'Gown Skirt'], tallboots: ['Boots', 'Sabatons'], ankleboots: ['Boots', 'Shoes'], shoes: ['Shoes'], sandals: ['Sandals'] };
  const wrong = [];
  const ALL = new Set(Object.values(NAME).flat());
  // the first eight of the crowd, and one of each piece by name, so no piece goes unasked by the luck of the draw
  const each = [['top', 'tshirt'], ['top', 'wrap'], ['top', 'sweater'], ['top', 'shirt'], ['over', 'jacket'], ['over', 'longcoat'], ['over', 'suitjacket'], ['legs', 'shorts'], ['legs', 'shortskirt'], ['legs', 'trousers'], ['feet', 'sandals'], ['feet', 'ankleboots'], ['head', 'widehat'], ['head', 'cap'], ['head', 'hoodup'], ['head', 'helm'], ['head', 'crown'], ['head', 'headband'], ['back', 'cloak'], ['back', 'hoodcloak'], ['back', 'scarf'], ['back', 'pack'], ['hands', 'gloves'], ['hands', 'belt'], ['hands', 'sash'], ['hands', 'pauldrons']].map(([row, piece]) => ({ ...M.N.fromNumbers(M.N.toNumbers(M.N.fresh())), over: 'none', [row]: piece }));
  const sets = M.N.OUTFITS.map((outfit) => ({ ...M.N.fromNumbers(M.N.toNumbers(M.N.fresh())), outfit }));
  for (const [who, base] of [...folk.slice(1, 9), ...each, ...sets].entries()) {
    dress(v, base); v.made.hair = null; v.made.beard = null; v.made.brows = null; v.made.lashes = null; v.made.extras = null;
    const names = v.meshes().map((m) => m.name.replace(/ (Trim|\d+)$/, '')), wear = M.worn(base);
    const OF = { top: ['Tunic', 'Work Shirt', 'Shirt', 'T-Shirt', 'Bodice', 'Wrap', 'Sweater', 'Breastplate'], over: ['Jerkin', 'Jacket', 'Long Coat', 'Robe', 'Suit Jacket'], legs: ['Leggings', 'Trousers', 'Shorts', 'Short Skirt', 'Skirt', 'Gown Skirt'], feet: ['Boots', 'Sabatons', 'Shoes', 'Sandals'], head: ['Wide Hat', 'Cap', 'Hood', 'Helm', 'Crown', 'Headband'], back: ['Cloak', 'Cloak Hood', 'Scarf', 'Pack'], hands: ['Gloves', 'Belt', 'Sash', 'Pauldrons'] };
    // the thirteen sets, each as it comes
    for (const row of ['top', 'over', 'legs', 'feet', 'head', 'back', 'hands']) {
      const want = row === 'back' && wear.back.piece === 'hoodcloak' && wear.head.piece === 'hoodup' ? NAME.cloak : NAME[wear[row].piece] ?? [], has = names.filter((q) => ALL.has(q) && OF[row].includes(q));
      // an over piece's skirt (a jerkin's, a robe's, a tabard) is its own; a piece hidden wholly under one is rightly not there
      const hidden = (row === 'legs' && !has.length && wear.over.piece === 'robe') || (row === 'top' && !has.length && wear.over.piece !== 'none');
      // a breastplate brings its own belt
      if (row === 'hands' && wear.top.piece === 'breastplate' && !want.includes('Belt')) { const k = has.indexOf('Belt'); if (k >= 0) has.splice(k, 1); }
      if (want.length ? !has.some((q) => want.includes(q)) && !hidden : has.filter((q) => !(row === 'legs' && q === 'Skirt')).length) wrong.push({ who, row, piece: wear[row].piece, has });
    }
  }
  ok('W4 the 3D file names each piece she wears on her legs and feet, and no other', !wrong.length, wrong.slice(0, 5));
  // W5: hair under a hat stays under it - measured against the hat that was made, not against the rule that made the hair
  if (hair) {
    const poking = [];
    for (const [head, style] of [['widehat', 'loose'], ['cap', 'bun'], ['hoodup', 'loose'], ['helm', 'coils'], ['crown', 'swept'], ['headband', 'crest']]) {
      const s = { ...M.N.fromNumbers(M.N.toNumbers(M.N.fresh())), head, hair: style, volume: 0.9 };
      dress(v, s); v.hairAll(s);
      const { local } = v.hatUnder, TH = 48, PH = 48, grid = new Map();
      const bin = (q) => { const r = Math.hypot(q[0], q[1], q[2]); return { r, t: Math.floor((Math.atan2(q[0], q[2]) + Math.PI) / (Math.PI * 2) * TH) % TH, p: Math.min(PH - 1, Math.floor((Math.asin(q[1] / r) + Math.PI / 2) / Math.PI * PH)) }; };
      for (const m of v.made.clothes.children.filter((q) => q.userData.dome)) { const a = m.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const b = bin(local([a[i], a[i + 1], a[i + 2]])); const k = b.t * PH + b.p; grid.set(k, Math.max(grid.get(k) ?? 0, b.r)); } }
      const near = (t, p) => { let m = 0; for (let dt = -1; dt <= 1; dt++) for (let dp = -1; dp <= 1; dp++) m = Math.max(m, grid.get(((t + dt + TH) % TH) * PH + p + dp) ?? 0); return m; };
      const a = v.made.hair.geometry.attributes.position.array; let out = 0, under = 0, worst = 0;
      for (let i = 0; i < a.length; i += 6) {
        const b = bin(local([a[i], a[i + 1], a[i + 2]]));
        // strictly inside the hat: there is hat at this place, above it and below it
        if (!grid.has(b.t * PH + b.p) || !grid.has(b.t * PH + b.p - 1) || !grid.has(b.t * PH + b.p + 1)) continue;
        under++; const over = b.r - near(b.t, b.p); if (over > 0.03 && !((head === 'crown' || head === 'headband') && over > 0.1)) { out++; worst = Math.max(worst, over); }   // a bun or a tail stands clear over a band
      }
      if (out > under * 0.002 || under < 100) poking.push({ head, hair: style, out, under, worst: Math.round(worst * 100) / 100 });
    }
    ok('W5 hair under a hat stays under it', !poking.length, poking);
  }
  return out;
}

const mut = (k, from, to) => { if (!SRCS[k].includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return { [k]: SRCS[k].split(from).join(to) }; };
const MUTANTS = [
  // PARKED (Dec 24, step two): mut('view', "shell(.06, legsW.color, { name: 'Leggings', snug: .4,", "shell(.2, legsW.color, { name: 'Leggings',") - a thick under piece is drawn in now, so it takes both: the drawing-in off, and the leggings thick
  ['an under shell stands outside', (() => { const two = [['if (dg <= dh || h.cover(corner(k)) < -.25) continue;', 'continue;'], ["shell(.06, legsW.color, { name: 'Leggings', snug: .4,", "shell(.2, legsW.color, { name: 'Leggings', snug: .4,"]]; let v = SRCS.view; for (const [a, z] of two) { if (!v.includes(a)) throw new Error('mutant anchor missing: ' + a); v = v.split(a).join(z); } return { view: v }; })(), /^W1\b/],
  ['nothing is cut away under what covers it', mut('view', 'const covered = covers.filter((c) => c.layer > g.layer).map(', 'const covered = [].map('), /^W1\b/],
  ['today\'s traveller as before the mend', (() => { const two = [["name: 'Leggings', snug: .4, waist: 2.6, hem: tall(inBoot)", "name: 'Leggings', snug: .4, waist: 2.6, hem: -5.1"], ['this.uSkin.uFoot.value = legAt(top - .12);', 'this.uSkin.uFoot.value = -8.17 + top - .12;']]; let v = SRCS.view; for (const [a, z] of two) { if (!v.includes(a)) throw new Error('mutant anchor missing: ' + a); v = v.split(a).join(z); } return { view: v }; })(), /^W2\b/],
  ['nothing under a short skirt', mut('view', "shell(0, s.skin, { name: 'Thighs', noArms: true, waist: -1.0,", "shell(0, s.skin, { name: 'Thighs', noArms: true, waist: -9,"), /^W2\b/],
  ['an old list opens in another piece', mut('wardrobe', "gown: { top: ['bodice', 'c1'],", "gown: { top: ['tunic', 'c1'],"), /^W3\b/],
  ['hair is left standing through the hat', mut('view', 'if (this.hatUnder) { const { under,', 'if (0) { const { under,'), /^W5\b/],
  ['sandals are not made', mut('view', "else { this.uSkin.uFoot.value = -99; if (feet.piece === 'sandals') sandals(feet.color); }", 'else { this.uSkin.uFoot.value = -99; }'), /^W4\b/],
];
const t0 = Date.now();
const base = await checks({}, Number(process.env.WS_WARDROBE ?? 200));
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + JSON.stringify(detail ?? {}).slice(0, 900)}`); }
for (const [what, over, re] of MUTANTS) {
  const res = await checks(over, 12, /W5/.test(re.source)).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`      (${Math.round((Date.now() - t0) / 1000)} s)`);
console.log(`\nPERSON3D-WARDROBE-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
