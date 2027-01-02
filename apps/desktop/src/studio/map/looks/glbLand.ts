// HER LAND AS A 3D FILE (MAPS; Fable's next-wave-3-brief-dec24.md §2, on Nick's wish that Wrizo's worlds reach Blender and Unity). PURE: heights on a grid, one picture, her places and her ruler's words in,
// one .glb out (glTF 2.0, one buffer inside it). No screen, no address, no date, and no library; nothing of hers goes in but the Map's name, her places' names and what her ruler says.

/** the sheet, in map units */
export const WIDE = 1600, HIGH = 1000;
/** how much of its height the 3D view shows (looks/ink.ts TALL) */
export const TALL = 1.22;
/** one unit of the file is the Map's long side */
const UNIT = 1 / WIDE;
/** the sea's flat surface lies a hair under the level, so that ground at the level is never fought with */
const SEA_AT = -0.2;

export interface Place { name: string; /** map units */ x: number; y: number }
export interface LandFile {
  name: string;
  /** how large the sheet is, in map units: one plot, or all that she has laid beside it (studio/atlas/more.ts) */
  wide?: number; high?: number;
  /** points across and down the grid, the edges included */
  nx: number; ny: number;
  /** how high the ground stands at each point, in map units, row by row from the top left */
  height: Float32Array;
  /** 1 where a point is sea, and how far from the shore it is, in map units */
  sea: Uint8Array; out: Float32Array;
  /** the look's picture of the whole sheet, a JPEG */
  picture: Uint8Array;
  places: Place[];
  /** her ruler: its own words, and the line's length as a share of the Map's width */
  ruler?: { words: string; length: number } | null;
}

/** a name fit for a file and a scene: no control marks, not too long */
export const plainName = (name: string, or = 'Map'): string => name.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || or;

const clip = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

/** the ground's height at a point of the sheet, in map units: 0 out at sea */
function heightAt(f: LandFile, x: number, y: number): number {
  const gx = clip((x / (f.wide ?? WIDE)) * (f.nx - 1), 0, f.nx - 1), gy = clip((y / (f.high ?? HIGH)) * (f.ny - 1), 0, f.ny - 1);
  const i = Math.min(f.nx - 2, Math.floor(gx)), j = Math.min(f.ny - 2, Math.floor(gy)), a = gx - i, b = gy - j;
  const at = (p: number, q: number) => (f.sea[q * f.nx + p] ? 0 : f.height[q * f.nx + p]);
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}

interface Sheet { positions: Float32Array; normals: Float32Array; uvs: Float32Array; indices: Uint16Array }

/** the ground as one surface, its sea floor dipping under the sea's flat one */
function ground(f: LandFile): Sheet {
  const { nx, ny } = f, n = nx * ny, positions = new Float32Array(n * 3), normals = new Float32Array(n * 3), uvs = new Float32Array(n * 2);
  const up = new Float32Array(n);
  for (let i = 0; i < n; i += 1) up[i] = (f.sea[i] ? -Math.min(10, 2 + 0.15 * f.out[i]) : f.height[i] * TALL);
  const wide = f.wide ?? WIDE, high = f.high ?? HIGH, dx = wide / (nx - 1), dy = high / (ny - 1);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
    const p = j * nx + i;
    positions.set([(i * dx - wide / 2) * UNIT, up[p] * UNIT, (j * dy - high / 2) * UNIT], p * 3);
    uvs.set([i / (nx - 1), j / (ny - 1)], p * 2);
    const w = up[j * nx + Math.max(0, i - 1)], e = up[j * nx + Math.min(nx - 1, i + 1)], no = up[Math.max(0, j - 1) * nx + i], so = up[Math.min(ny - 1, j + 1) * nx + i];
    const sx = (e - w) / (dx * (i === 0 || i === nx - 1 ? 1 : 2)), sz = (so - no) / (dy * (j === 0 || j === ny - 1 ? 1 : 2)), len = Math.sqrt(sx * sx + 1 + sz * sz);
    normals.set([-sx / len, 1 / len, -sz / len], p * 3);
  }
  const indices = new Uint16Array((nx - 1) * (ny - 1) * 6);
  let at = 0;
  for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    const a = j * nx + i, b = a + nx, c = a + 1, d = b + 1;
    indices.set([a, b, c, c, b, d], at);   // counter-clockwise from above
    at += 6;
  }
  return { positions, normals, uvs, indices };
}

/** the sea, one flat surface over the whole sheet, the same picture on it */
function water(f: LandFile): Sheet {
  const x = ((f.wide ?? WIDE) / 2) * UNIT, z = ((f.high ?? HIGH) / 2) * UNIT, y = SEA_AT * UNIT;
  return {
    positions: new Float32Array([-x, y, -z, x, y, -z, -x, y, z, x, y, z]),
    normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]),
    uvs: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    indices: new Uint16Array([0, 2, 1, 1, 2, 3]),
  };
}

export function landGlb(f: LandFile): Uint8Array<ArrayBuffer> {
  if (f.nx < 2 || f.ny < 2 || f.nx * f.ny > 65535 || f.height.length !== f.nx * f.ny) throw new Error('not a grid this file holds');
  const parts: Uint8Array[] = [];
  let length = 0;
  const views: object[] = [], accessors: object[] = [];
  const put = (data: ArrayBufferView, target?: number): number => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength), pad = (4 - (bytes.length % 4)) % 4;
    views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, ...(target ? { target } : {}) });
    parts.push(bytes);
    if (pad) parts.push(new Uint8Array(pad));
    length += bytes.length + pad;
    return views.length - 1;
  };
  const accessor = (a: object): number => { accessors.push(a); return accessors.length - 1; };
  const surface = (s: Sheet, material: number) => {
    const count = s.positions.length / 3, low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < s.positions.length; i += 1) { const d = i % 3; if (s.positions[i] < low[d]) low[d] = s.positions[i]; if (s.positions[i] > high[d]) high[d] = s.positions[i]; }
    return {
      attributes: {
        POSITION: accessor({ bufferView: put(s.positions, 34962), componentType: 5126, count, type: 'VEC3', min: low, max: high }),
        NORMAL: accessor({ bufferView: put(s.normals, 34962), componentType: 5126, count, type: 'VEC3' }),
        TEXCOORD_0: accessor({ bufferView: put(s.uvs, 34962), componentType: 5126, count, type: 'VEC2' }),
      },
      indices: accessor({ bufferView: put(s.indices, 34963), componentType: 5123, count: s.indices.length, type: 'SCALAR' }),
      material,
    };
  };
  const meshes: object[] = [{ name: 'Land', primitives: [surface(ground(f), 0)] }];
  const sea = f.sea.some((v) => v === 1);
  if (sea) meshes.push({ name: 'Sea', primitives: [surface(water(f), 1)] });
  const painted = (name: string, rough: number) => ({ name, pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: rough } });
  const materials = [painted('Land', 1), ...(sea ? [painted('Sea', 0.35)] : [])];
  const images = [{ bufferView: put(f.picture), mimeType: 'image/jpeg' }];

  const empties = f.places.filter((p) => plainName(p.name, '')).map((p) => ({
    name: plainName(p.name), translation: [(clip(p.x, 0, f.wide ?? WIDE) - (f.wide ?? WIDE) / 2) * UNIT, heightAt(f, p.x, p.y) * TALL * UNIT, (clip(p.y, 0, f.high ?? HIGH) - (f.high ?? HIGH) / 2) * UNIT],
  }));
  const surfaces = meshes.map((m, i) => ({ name: (m as { name: string }).name, mesh: i }));
  const nodes: object[] = [{ name: plainName(f.name), children: [...surfaces, ...empties].map((_, i) => i + 1) }, ...surfaces, ...empties];
  const scene: Record<string, unknown> = { nodes: [0] };
  if (f.ruler?.words) scene.extras = { ruler: { words: plainName(f.ruler.words, ''), length: f.ruler.length } };

  const doc = {
    asset: { version: '2.0', generator: 'Wrizo' }, scene: 0, scenes: [scene], nodes, meshes, materials,
    textures: [{ sampler: 0, source: 0 }], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }], images,
    accessors, bufferViews: views, buffers: [{ byteLength: length }],
  };
  let json = new TextEncoder().encode(JSON.stringify(doc));
  if (json.length % 4) { const padded = new Uint8Array(json.length + 4 - (json.length % 4)).fill(32); padded.set(json); json = padded; }
  const total = 12 + 8 + json.length + 8 + length, file = new Uint8Array(total), head = new DataView(file.buffer);
  head.setUint32(0, 0x46546c67, true); head.setUint32(4, 2, true); head.setUint32(8, total, true);
  head.setUint32(12, json.length, true); head.setUint32(16, 0x4e4f534a, true); file.set(json, 20);
  let at = 20 + json.length;
  head.setUint32(at, length, true); head.setUint32(at + 4, 0x004e4942, true); at += 8;
  for (const p of parts) { file.set(p, at); at += p.length; }
  return file;
}
