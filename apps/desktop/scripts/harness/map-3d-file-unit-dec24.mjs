// BROWSERLESS CHECK for HER LAND AS A 3D FILE (MAPS; Fable's next-wave-3-brief-dec24.md §2). The app's own writer is loaded through TypeScript and fed a small made land; the file is read back by a small
// reader of glTF written here.
//   G1  the file is a .glb a reader can walk: header, one JSON, one buffer inside it (no address), every part within it and on a boundary of four
//   G2  the ground is one surface over the whole sheet: every corner of the grid once, every face turned up, the picture's top left at its top left
//   G3  the ground stands at its heights as the 3D view shows them; the sea floor lies under one flat sea with the same picture on it; a land with no sea has none
//   G4  each place is an empty point with her name, where she set it and at the ground's height there; a place with no name is left out
//   G5  the long side is one unit; her ruler's own words and its line's length go in the scene's extras, and nothing where she made no ruler
//   G6  the picture is her JPEG, byte for byte, and the whole file is under 8 MB at the grid the app uses with a picture of 1.5 MB
//   G7  no word goes in but the Map's name, her places' names, her ruler's words and the file's own
// Run (from apps/desktop): node scripts/harness/map-3d-file-unit-dec24.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail && !cond ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const J = JSON.stringify;
const verdict = () => { console.log(fails === 0 && checks ? `\nMAP-3D-FILE-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-3D-FILE-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails || !checks ? 1 : 0; };

const file = new URL('studio/map/looks/glbLand.ts', SRC);
if (!fs.existsSync(file)) { ok(false, 'G0 the file exists: studio/map/looks/glbLand.ts'); verdict(); process.exit(1); }
const out = ts.transpileModule(lf(fs.readFileSync(file, 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const mod = { exports: {} };
new Function('require', 'module', 'exports', out)(() => ({}), mod, mod.exports);
const { landGlb } = mod.exports;

/** a .glb taken apart */
function open(bytes) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const jsonLength = d.getUint32(12, true), binAt = 20 + jsonLength, binLength = d.getUint32(binAt, true);
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)));
  const bin = bytes.slice(binAt + 8, binAt + 8 + binLength);
  const head = { magic: d.getUint32(0, true), version: d.getUint32(4, true), total: d.getUint32(8, true), jsonKind: d.getUint32(16, true), binKind: d.getUint32(binAt + 4, true), jsonLength, binLength };
  const view = (i) => { const v = doc.bufferViews[i]; return bin.slice(v.byteOffset, v.byteOffset + v.byteLength); };
  const read = (a) => { const x = doc.accessors[a], v = view(x.bufferView), T = x.componentType === 5126 ? Float32Array : x.componentType === 5123 ? Uint16Array : Uint32Array, per = { SCALAR: 1, VEC2: 2, VEC3: 3 }[x.type]; return Array.from(new T(v.buffer, 0, x.count * per)); };
  return { head, doc, view, read };
}

// a small land: 5 by 3 points over the sheet (400 map units apart across, 500 down). The left column is sea, the middle a hill of 40
const nx = 5, ny = 3;
const height = new Float32Array([0, 1, 2, 3, 1, 0, 2, 40, 6, 2, 0, 1, 2, 3, 1]);
const sea = new Uint8Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0]);
const far = new Float32Array([200, 0, 0, 0, 0, 200, 0, 0, 0, 0, 200, 0, 0, 0, 0]);
const picture = Uint8Array.from({ length: 1001 }, (_, i) => (i * 37) % 256);
const made = { name: 'Salt Road ', nx, ny, height, sea, out: far, picture, places: [{ name: 'Port Ana', x: 800, y: 500 }, { name: '  ', x: 100, y: 100 }, { name: 'Far Ford', x: 1500, y: 950 }], ruler: { words: "one day's ride", length: 0.25 } };
const bytes = landGlb(made), g = open(bytes), { doc } = g;
const near = (a, b) => Math.abs(a - b) < 1e-6;

ok(g.head.magic === 0x46546c67 && g.head.version === 2 && g.head.total === bytes.byteLength && g.head.jsonKind === 0x4e4f534a && g.head.binKind === 0x004e4942 && g.head.jsonLength % 4 === 0 && g.head.binLength % 4 === 0
  && doc.buffers.length === 1 && !('uri' in doc.buffers[0]) && doc.buffers[0].byteLength === g.head.binLength && doc.asset.version === '2.0'
  && doc.bufferViews.every((v) => v.byteOffset % 4 === 0 && v.byteOffset + v.byteLength <= g.head.binLength),
  'G1 a .glb a reader can walk: header, one JSON, one buffer inside it, every part within it and on a boundary of four', J({ head: g.head, views: doc.bufferViews.length }));

const meshNamed = (n) => doc.meshes.find((m) => m.name === n);
const land = meshNamed('Land')?.primitives[0], P = land ? g.read(land.attributes.POSITION) : [], N = land ? g.read(land.attributes.NORMAL) : [], U = land ? g.read(land.attributes.TEXCOORD_0) : [], I = land ? g.read(land.indices) : [];
const upward = () => { for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]].map((v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]); const e1 = [b[0] - a[0], b[2] - a[2]], e2 = [c[0] - a[0], c[2] - a[2]]; if (!(e1[1] * e2[0] - e1[0] * e2[1] > 0)) return false; } return I.length > 0; };
const acc = land ? doc.accessors[land.attributes.POSITION] : null;
const low = [0, 1, 2].map((d) => Math.min(...P.filter((_, i) => i % 3 === d))), top = [0, 1, 2].map((d) => Math.max(...P.filter((_, i) => i % 3 === d)));
ok(!!land && P.length === nx * ny * 3 && I.length === (nx - 1) * (ny - 1) * 6 && Math.max(...I) === nx * ny - 1 && new Set(I).size === nx * ny && upward()
  && acc.min.every((v, d) => near(v, low[d])) && acc.max.every((v, d) => near(v, top[d]))
  && U[0] === 0 && U[1] === 0 && P[0] < 0 && P[2] < 0 && U[U.length - 2] === 1 && U[U.length - 1] === 1 && P[P.length - 3] > 0 && P[P.length - 1] > 0 && N.every((v) => Number.isFinite(v)) && N.filter((_, i) => i % 3 === 1).every((v) => v > 0),
  'G2 one surface over the whole sheet: every corner once, every face turned up, the picture\'s top left at its top left', J({ P: P.length, I: I.length, u: U.slice(0, 2) }));

const yOf = (i, j) => P[(j * nx + i) * 3 + 1], seaMesh = meshNamed('Sea')?.primitives[0], S = seaMesh ? g.read(seaMesh.attributes.POSITION) : [];
const dryLand = open(landGlb({ ...made, sea: new Uint8Array(nx * ny) }));
ok(near(yOf(2, 1), 40 * 1.22 / 1600) && near(yOf(1, 0), 1.22 / 1600) && yOf(0, 0) < -1 / 1600 && yOf(0, 2) < -1 / 1600
  && S.length === 12 && S.filter((_, i) => i % 3 === 1).every((v) => v === S[1] && v < 0 && v > yOf(0, 0))
  && doc.materials[seaMesh.material].pbrMetallicRoughness.baseColorTexture.index === 0 && doc.materials[land.material].pbrMetallicRoughness.baseColorTexture.index === 0
  && !dryLand.doc.meshes.some((m) => m.name === 'Sea') && dryLand.doc.materials.length === 1,
  'G3 ground at its heights as the 3D view shows them; the sea floor under one flat sea with the same picture; a land with no sea has none', J({ hill: yOf(2, 1), floor: yOf(0, 0), sea: S.slice(0, 3) }));

const empties = doc.nodes.filter((n) => n.mesh === undefined && n.translation), port = empties.find((n) => n.name === 'Port Ana'), ford = empties.find((n) => n.name === 'Far Ford');
ok(empties.length === 2 && !!port && near(port.translation[0], 0) && near(port.translation[2], 0) && near(port.translation[1], 40 * 1.22 / 1600)
  && !!ford && near(ford.translation[0], 700 / 1600) && near(ford.translation[2], 450 / 1600) && ford.translation[1] > 0
  && doc.nodes[0].name === 'Salt Road' && doc.nodes[0].children.length === doc.nodes.length - 1 && doc.scenes[0].nodes.join() === '0',
  'G4 each place an empty point with her name, where she set it and at the ground\'s height; a nameless one left out', J(doc.nodes));

const none = open(landGlb({ ...made, ruler: null }));
ok(near(top[0] - low[0], 1) && near(top[2] - low[2], 1000 / 1600) && doc.scenes[0].extras?.ruler?.words === "one day's ride" && doc.scenes[0].extras.ruler.length === 0.25 && !('extras' in none.doc.scenes[0]),
  'G5 the long side is one unit; her ruler\'s words and its line\'s length in the extras, nothing where she made none', J({ wide: top[0] - low[0], extras: doc.scenes[0].extras }));

const big = landGlb({ name: 'Big', nx: 321, ny: 201, height: new Float32Array(321 * 201).fill(3), sea: new Uint8Array(321 * 201).map((_, i) => (i % 321 < 40 ? 1 : 0)), out: new Float32Array(321 * 201), picture: new Uint8Array(1500000), places: [] });
ok(doc.images.length === 1 && doc.images[0].mimeType === 'image/jpeg' && J(Array.from(g.view(doc.images[0].bufferView))) === J(Array.from(picture)) && doc.textures[0].source === 0 && big.byteLength < 8 * 1024 * 1024,
  'G6 the picture is her JPEG byte for byte; under 8 MB at the app\'s grid with a 1.5 MB picture', J({ size: big.byteLength, mime: doc.images?.[0]?.mimeType }));

const words = [];
const walk = (v) => { if (typeof v === 'string') words.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
walk(doc);
const own = new Set(['2.0', 'Wrizo', 'VEC3', 'VEC2', 'SCALAR', 'Land', 'Sea', 'image/jpeg', 'Salt Road', 'Port Ana', 'Far Ford', "one day's ride"]);
ok(words.every((w) => own.has(w)), 'G7 no word goes in but the Map\'s name, her places\' names, her ruler\'s words and the file\'s own', J(words.filter((w) => !own.has(w))));
verdict();
