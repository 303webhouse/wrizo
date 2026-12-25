// PEOPLE IN 3D, THE FILE (INK, Dec 24; Nick's studio plan: the people she makes go on into Blender and Unity). PURE: plain meshes in, one .glb out (glTF 2.0, one buffer inside it). No picture, no address, no date,
// nothing of the writer's, and no library: the person's name is the only word of hers or theirs that goes in.
export interface GlbMesh { name: string; positions: Float32Array; normals: Float32Array; /** linear red, green, blue for each place */ colors?: Float32Array; indices: Uint32Array; /** linear; white where the places carry their own colors */ color: [number, number, number]; metal: number; rough: number; /** its material's name */ stuff: string }

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** a name fit for a file and a scene: no control marks, not too long */
export const plainName = (name: string): string => name.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 60) || 'Person';

export function glb(name: string, meshes: GlbMesh[]): Uint8Array {
  const parts: Uint8Array[] = [];
  let length = 0;
  const views: object[] = [], accessors: object[] = [], materials: object[] = [], out: object[] = [];
  const put = (data: ArrayBufferView, target: number): number => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength), pad = (4 - (bytes.length % 4)) % 4;
    views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, target });
    parts.push(bytes);
    if (pad) parts.push(new Uint8Array(pad));
    length += bytes.length + pad;
    return views.length - 1;
  };
  const accessor = (a: object): number => { accessors.push(a); return accessors.length - 1; };
  for (const m of meshes) {
    const count = m.positions.length / 3;
    if (!count || !m.indices.length) continue;
    const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < m.positions.length; i++) { const d = i % 3; if (m.positions[i] < low[d]) low[d] = m.positions[i]; if (m.positions[i] > high[d]) high[d] = m.positions[i]; }
    const attributes: Record<string, number> = {
      POSITION: accessor({ bufferView: put(m.positions, 34962), componentType: 5126, count, type: 'VEC3', min: low, max: high }),
      NORMAL: accessor({ bufferView: put(m.normals, 34962), componentType: 5126, count, type: 'VEC3' }),
    };
    if (m.colors) {
      const c = new Uint16Array(count * 4);
      for (let i = 0; i < count; i++) { for (let d = 0; d < 3; d++) c[i * 4 + d] = Math.round(clamp(m.colors[i * 3 + d]) * 65535); c[i * 4 + 3] = 65535; }
      attributes.COLOR_0 = accessor({ bufferView: put(c, 34962), componentType: 5123, normalized: true, count, type: 'VEC4' });
    }
    const small = count < 65535, index = small ? Uint16Array.from(m.indices) : m.indices;
    const indices = accessor({ bufferView: put(index, 34963), componentType: small ? 5123 : 5125, count: m.indices.length, type: 'SCALAR' });
    materials.push({ name: m.stuff, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [...m.color.map(clamp), 1], metallicFactor: clamp(m.metal), roughnessFactor: clamp(m.rough) } });
    out.push({ name: m.name, primitives: [{ attributes, indices, material: materials.length - 1 }] });
  }
  const nodes = [{ name: plainName(name), children: out.map((_, i) => i + 1) }, ...out.map((m, i) => ({ name: (m as { name: string }).name, mesh: i }))];
  const doc = { asset: { version: '2.0', generator: 'Wrizo' }, scene: 0, scenes: [{ nodes: [0] }], nodes, meshes: out, materials, accessors, bufferViews: views, buffers: [{ byteLength: length }] };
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
