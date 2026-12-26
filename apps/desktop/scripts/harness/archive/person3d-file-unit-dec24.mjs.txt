// A PERSON AS A 3D FILE, BROWSERLESS (INK, Dec 24; Fable's 5:18 pm: "the file opens in a reader of its own in the check, one body, one skin, the clothes and hair by name, her height in meters"). The real body, the
// real clothes and hair, made with `three` but nothing drawn: person3d/view.ts's own maker, glb.ts's writer, and a small reader of glTF written here.
//   F1  the file is a .glb a reader can walk: header, one JSON, one buffer inside it, every part within it
//   F2  one body, one skin; the eyes, the hair and each garment by name; her name on the whole
//   F3  her height in meters and her feet on the ground
//   F4  whole triangles: every corner is a place, every place has a way it faces, nothing is not a number
//   F5  no picture, no address, no date, nothing of the writer's
//   F6  what the screen cuts is cut here: sleeves and hems end where the screen ends them
//   F7  short, middling or tall, the leggings end inside the boot: no bare shin, nothing through the boot's top (Fable's mend, Dec 24, 6:12 pm)
//   M*  each mutant turns its own check red
// Run: node scripts/harness/person3d-file-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), DIR = path.join(ROOT, 'src', 'studio', 'person3d');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const SRCS = { glb: lf(fs.readFileSync(path.join(DIR, 'glb.ts'), 'utf8')), parts: lf(fs.readFileSync(path.join(DIR, 'parts.ts'), 'utf8')), view: lf(fs.readFileSync(path.join(DIR, 'view.ts'), 'utf8')) };
let n = 0, total = 0, failed = 0;

const raw = zlib.gunzipSync(fs.readFileSync(path.join(DIR, 'person3d.bin')));
const headLength = raw.readUInt32LE(0), H = JSON.parse(raw.subarray(4, 4 + headLength).toString('utf8'));
const all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), data = all.slice(Math.ceil((4 + headLength) / 4) * 4);

async function load(over = {}) {
  const res = await esbuild.build({ stdin: { contents: "export { PersonView } from './view'; export { anyone, fromNumbers, toNumbers } from './numbers'; export * as THREE from 'three';", resolveDir: DIR, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
    plugins: [{ name: 'over', setup(b) { for (const [k, f] of [['glb', /person3d[\\/]glb\.ts$/], ['parts', /person3d[\\/]parts\.ts$/], ['view', /person3d[\\/]view\.ts$/]]) b.onLoad({ filter: f }, () => ({ contents: over[k] ?? SRCS[k], loader: 'ts' })); } }] });
  return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
}
/** a person made as the window makes her, with everything that only draws left out */
function person(M, state) {
  const v = Object.create(M.PersonView.prototype);
  v.data(H, data);
  Object.assign(v, { group: new M.THREE.Group(), made: {}, floor: { position: {} }, r: {}, scene: {}, key: {}, rim: {}, fill: {} });
  v.mats(); v.make(state, 'all');
  return v;
}
/** the reader of the check's own: what a program that opens the file would find */
function open(bytes) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (d.getUint32(0, true) !== 0x46546c67 || d.getUint32(4, true) !== 2 || d.getUint32(8, true) !== bytes.byteLength) throw new Error('not a glb');
  const jl = d.getUint32(12, true);
  if (d.getUint32(16, true) !== 0x4e4f534a || jl % 4) throw new Error('no JSON chunk');
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jl)));
  const bl = d.getUint32(20 + jl, true);
  if (d.getUint32(24 + jl, true) !== 0x004e4942 || 28 + jl + bl !== bytes.byteLength) throw new Error('no buffer chunk');
  const bin = bytes.slice(28 + jl);
  const READ = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }, WIDE = { SCALAR: 1, VEC3: 3, VEC4: 4 };
  const get = (i) => { const a = doc.accessors[i], v = doc.bufferViews[a.bufferView], T = READ[a.componentType]; if (v.byteOffset + v.byteLength > bin.length || v.byteOffset % 4 || a.count * WIDE[a.type] * T.BYTES_PER_ELEMENT > v.byteLength) throw new Error('out of the buffer'); return new T(bin.buffer, bin.byteOffset + v.byteOffset, a.count * WIDE[a.type]); };
  return { doc, get, bin };
}
const sizes = (f) => f.doc.nodes.slice(1).map((n) => `${n.name} ${Math.round(f.doc.accessors[f.doc.meshes[n.mesh].primitives[0].indices].count / 3000)}k`).join(', ');
const meshNamed = (f, name) => { const node = f.doc.nodes.find((q) => q.name === name && q.mesh !== undefined); return node ? f.doc.meshes[node.mesh].primitives[0] : null; };
const bounds = (f, prim) => { const a = f.doc.accessors[prim.attributes.POSITION]; return { min: a.min, max: a.max }; };

async function checks(over) {
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  let M, v, f, bytes, took;
  try {
    M = await load(over);
    const base = { ...M.anyone(() => 0.42, 'painted'), outfit: 'traveller', hair: 'loose', beard: 'none', horns: 'none', tusks: 0, height: 0.5, sex: 0.2, age: 0.3 };
    v = person(M, base);
    const t0 = performance.now(); bytes = v.file('Maren Oake'); took = Math.round(performance.now() - t0);
    f = open(bytes);
  } catch (e) { ok('F1 the file is made and a reader can walk it', false, String(e?.stack || e).slice(0, 300)); return out; }
  const prims = f.doc.meshes.map((m) => m.primitives[0]);
  let whole = true;
  try { for (const p of prims) { f.get(p.indices); for (const k of Object.values(p.attributes)) f.get(k); } } catch { whole = false; }
  ok('F1 the file is made and a reader can walk it: a header, one JSON, one buffer inside it and no other, every part within it; under 25 MB', whole && f.doc.asset.version === '2.0' && f.doc.buffers.length === 1 && !f.doc.buffers[0].uri && f.doc.buffers[0].byteLength === f.bin.length && bytes.length < 25e6 && bytes.length > 2e5, { mb: Math.round(bytes.length / 1e5) / 10, ms: took, tris: whole ? sizes(f) : '' });
  const names = f.doc.nodes.map((q) => q.name), skins = f.doc.materials.filter((m) => m.name === 'Skin');
  ok('F2 one body and one skin; the eyes, the hair and each garment by name, all under her name', f.doc.nodes[0].name === 'Maren Oake' && f.doc.scenes[0].nodes.join() === '0' && f.doc.nodes[0].children.length === f.doc.nodes.length - 1 && names.filter((q) => q === 'Body').length === 1 && skins.length === 1 && ['Eyes', 'Lashes', 'Brows', 'Hair', 'Leggings', 'Shirt', 'Jerkin', 'Skirt', 'Belt', 'Boots', 'Cloak'].every((q) => names.includes(q)) && new Set(names).size === names.length && !names.includes('Beard') && !names.includes('Cloth'), { names });
  const boxes = prims.map((p) => bounds(f, p)), low = Math.min(...boxes.map((b) => b.min[1])), high = Math.max(...boxes.map((b) => b.max[1])), wide = Math.max(...boxes.map((b) => b.max[0])) - Math.min(...boxes.map((b) => b.min[0]));
  ok('F3 her height in meters, her feet on the ground, facing forward', high - low > 1.4 && high - low < 2.1 && Math.abs(low) < 1e-6 && wide < 1.6 && Math.abs(bounds(f, meshNamed(f, 'Eyes')).max[1] - (high - 0.11)) < 0.12 && bounds(f, meshNamed(f, 'Eyes')).max[2] > bounds(f, meshNamed(f, 'Hair')).min[2], { low: Math.round(low * 100) / 100, high: Math.round(high * 100) / 100, wide: Math.round(wide * 100) / 100 });
  let sound = true, tris = 0;
  for (const p of prims) {
    const I = f.get(p.indices), P = f.get(p.attributes.POSITION), N = f.get(p.attributes.NORMAL), count = P.length / 3;
    tris += I.length / 3;
    if (I.length % 3 || N.length !== P.length) sound = false;
    for (let i = 0; i < I.length; i += 1) if (I[i] >= count) { sound = false; break; }
    for (let i = 0; i < P.length; i += 3) if (!Number.isFinite(P[i] + P[i + 1] + P[i + 2]) || Math.abs(Math.hypot(N[i], N[i + 1], N[i + 2]) - 1) > 0.02) { sound = false; break; }
    if (p.attributes.COLOR_0 !== undefined && f.doc.accessors[p.attributes.COLOR_0].count !== count) sound = false;
  }
  const skinColor = f.get(meshNamed(f, 'Body').attributes.COLOR_0), mid = [skinColor[0], skinColor[1], skinColor[2]];
  ok('F4 whole triangles, every corner a place, every place facing somewhere, nothing that is not a number; the skin carries its own colors (warm, not white)', sound && tris > 20000 && tris < 700000 && mid[0] > mid[2] && mid[0] < 65535, { tris });
  const text = JSON.stringify(f.doc);
  ok('F5 no picture, no address, no date, nothing but her name: only the names, the shapes and the colors', !f.doc.images && !f.doc.textures && !/"uri"|https?:|data:|"extras"|copyright|20\d\d-\d\d/.test(text) && f.doc.asset.generator === 'Wrizo' && Object.keys(f.doc.asset).join() === 'version,generator', { keys: Object.keys(f.doc) });
  // F6: the screen cuts the shirt's sleeves short of the hand and the trousers at the shin: so does the file
  const shirt = bounds(f, meshNamed(f, 'Shirt')), legs = bounds(f, meshNamed(f, 'Leggings')), body = bounds(f, meshNamed(f, 'Body'));
  ok('F6 what the screen cuts away is not in the file: the leggings stop at the shin and take no arms; the shirt stops at the wrist and the neck stays bare', legs.min[1] > low + 0.12 && legs.max[1] < low + (high - low) * 0.68 && shirt.max[1] < body.max[1] - 0.15 && shirt.min[1] > low + (high - low) * 0.4, { legs, shirt: [shirt.min, shirt.max], body: [body.min, body.max] });
  const shins = [0.15, 0.5, 0.85].map((height) => {
    const tall = open(person(M, { ...M.anyone(() => 0.42, 'painted'), outfit: 'traveller', hair: 'loose', beard: 'none', horns: 'none', tusks: 0, height, sex: 0.2, age: 0.3 }).file('A'));
    const l = bounds(tall, meshNamed(tall, 'Leggings')), boot = bounds(tall, meshNamed(tall, 'Boots'));
    return { height, leggings: Math.round(l.min[1] * 100) / 100, boot: Math.round(boot.max[1] * 100) / 100, inside: l.min[1] < boot.max[1] - 0.001 && l.min[1] > boot.max[1] - 0.12 };
  });
  ok('F7 short, middling or tall, the leggings end inside the boot', shins.every((q) => q.inside), shins);
  return out;
}

const mut = (k, from, to) => { if (!SRCS[k].includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return { [k]: SRCS[k].split(from).join(to) }; };
const MUTANTS = [
  ['the buffer is called by an address', mut('glb', 'buffers: [{ byteLength: length }] };', "buffers: [{ byteLength: length, uri: 'x.bin' }] };"), /^F1\b|^F5\b/],
  ['the whole has no name', mut('glb', '{ name: plainName(name), children:', "{ name: 'Person', children:"), /^F2\b/],
  ['two skins', mut('view', "colored(name, S, { rough: .6 });", "colored(name, S, { rough: .6, stuff: name === 'Hair' ? 'Skin' : name });"), /^F2\b/],
  // PARKED (Dec 24, the wardrobe): mut('view', "shell(.17, s.cloth1, { name: 'Jerkin', ", 'shell(.17, s.cloth1, { ')
  ['a garment with no name', mut('view', "shell(.17, over.color, { name: 'Jerkin', ", 'shell(.17, over.color, { '), /^F2\b/],
  ['in the body\'s own numbers, not meters', mut('parts', ') * 0.1;\n  const painted', ');\n  const painted'), /^F3\b/],
  ['her feet not at zero', mut('parts', '(i % 3 === 1 ? ground : 0)', '0'), /^F3\b/],
  ['a place with no way it faces', mut('parts', 's.positions.push(p[0], p[1], p[2]); s.normals.push(...u);', 's.positions.push(p[0], p[1], p[2]); s.normals.push(0, 0, 0);'), /^F4\b/],
  ['a date in the file', mut('glb', "asset: { version: '2.0', generator: 'Wrizo' }", "asset: { version: '2.0', generator: 'Wrizo', copyright: new Date().toISOString() }"), /^F5\b/],
  // PARKED (Dec 24, the wardrobe: shells are cut as they are made): mut('view', 'cut ? keptBy(cut) : []', '[]')
  ['nothing is cut', mut('view', 'const own = keptBy(g.cut), N', 'const own = [], N'), /^F6\b/],
  ['zero is the body\'s ground, not the sole', mut('view', 'meshOf(S, name, low, look)', 'meshOf(S, name, this.ground, look)'), /^F3\b/],
  // PARKED (Dec 24, the wardrobe): mut('view', 'hem: legAt(3.4 - .08)', 'hem: -5.1')
  ['the leggings end at a number of their own', mut('view', "name: 'Leggings', snug: .4, waist: 2.6, hem: tall(inBoot)", "name: 'Leggings', snug: .4, waist: 2.6, hem: -5.1"), /^F7\b/],
];
const base = await checks();
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  [${JSON.stringify(detail ?? {}).slice(0, 600)}]`); }
for (const [what, over, re] of MUTANTS) {
  const res = await checks(over).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nPERSON3D-FILE-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
