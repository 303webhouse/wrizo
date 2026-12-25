// STAND HERE, WHAT SHE SEES (MAPS; Fable, next-wave-5-brief-dec24.md §3). Her land's own surface with its picture on it, her sea flat to the horizon, her woods as standing shapes, her places' signs standing
// where they stand, under the theme's sky at one of four times of day; far ground fades into the sky's colour. three.js, loaded only when she stands. It draws when asked and never on its own.
import * as THREE from 'three';
import { grow, readCover, WOODS } from '../../land/cover';
import { H as LAND_H, W as LAND_W, type Land } from '../../land/land';
import { signShapes, type SignKind } from '../../../store/placeSigns';
import { heightAt, HIGH, WIDE, wetAt, type Pt, type Walk } from './walk';

export const TIMES = ['morning', 'noon', 'evening', 'night'] as const;
export type Time = (typeof TIMES)[number];
export type Rgb = readonly [number, number, number];
/** the theme's live colours, read from the page */
export interface Tones { paper: Rgb; desk: Rgb; accent: Rgb }
export interface Standing { id: string; name: string; kind: SignKind; x: number; y: number }

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const gray = (c: Rgb): Rgb => { const g = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return [g, g, g]; };
const colour = (c: Rgb) => new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255);

/** THE SKY IS THE THEME'S: Arbor's dawn paper, Flux's grid horizon, Nomad's night with its moon, Machina's plain gray; the time of day turns each of them */
export function skyOf(theme: string, time: Time, tones: Tones) {
  const night = time === 'night', evening = time === 'evening', morning = time === 'morning';
  let horizon: Rgb, zenith: Rgb;
  // each hour its own sky in every theme: a peach morning, a clear noon, an amber evening
  const by = <T,>(a: T, b: T, c: T, d: T): T => (morning ? a : evening ? c : night ? d : b);
  if (theme === 'flux') { zenith = mix(tones.desk, by<Rgb>([22, 14, 44], [14, 40, 68], [4, 8, 20], [4, 8, 20]), 0.6); horizon = mix(tones.desk, by<Rgb>([160, 66, 132], tones.accent, tones.accent, tones.accent), by(0.42, 0.44, 0.22, 0.12)); }
  else if (theme === 'nomad') { zenith = night ? mix(tones.desk, [8, 6, 18], 0.55) : mix(tones.paper, by<Rgb>([128, 130, 176], [92, 142, 198], [96, 92, 140], [0, 0, 0]), 0.68); horizon = night ? mix(tones.desk, [120, 62, 52], 0.45) : mix(tones.paper, by<Rgb>([244, 166, 130], [210, 214, 212], [222, 126, 76], [0, 0, 0]), by(0.55, 0.4, 0.62, 0)); }
  else if (theme === 'machina') { const paper = gray(tones.paper); horizon = mix(paper, by<Rgb>([182, 182, 186], [224, 224, 226], [138, 138, 142], [38, 38, 40]), 0.75); zenith = mix(horizon, by<Rgb>([112, 114, 120], [146, 148, 154], [72, 74, 80], [10, 10, 12]), 0.7); }
  else { horizon = mix(tones.paper, by<Rgb>([252, 184, 148], [204, 222, 238], [236, 150, 98], [232, 232, 224]), 0.58); zenith = mix(tones.paper, by<Rgb>([108, 134, 184], [82, 138, 204], [96, 100, 148], [112, 150, 190]), 0.74); }
  if (night && theme !== 'nomad' && theme !== 'machina') { horizon = mix(horizon, [38, 42, 66], 0.82); zenith = mix(zenith, [10, 12, 28], 0.85); }
  const sun = by<Rgb>([255, 214, 170], [255, 252, 240], [255, 172, 108], [214, 222, 240]);
  const dir = by<Rgb>([0.84, 0.16, 0.3], [0.25, 0.88, 0.38], [-0.85, 0.17, 0.2], [0.35, 0.5, -0.65]);
  // the ground facing the sun comes to a little over its own colour, never to white: amb + 1.25 × lit stays about 1.05
  const amb = by(0.58, 0.66, 0.5, 0.34), lit = by(0.4, 0.33, 0.44, 0.22);
  const tint: Rgb = theme === 'machina' ? [255, 255, 255] : by<Rgb>([255, 238, 226], [255, 255, 255], [255, 226, 202], [150, 164, 214]);
  return { horizon, zenith, sun, dir, amb, lit, tint, stars: night && theme !== 'machina', moon: night && theme !== 'machina', grid: theme === 'flux' ? tones.accent : null };
}

const COMMON = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
uniform vec3 uHaze, uSun, uSunColour, uTint; uniform float uAmb, uLit;
// her map's picture, its pen lines softened into colour where the ground is near her (a stroke a few units long would lie there as a stripe)
vec3 painted(sampler2D map, vec2 at, float d){ return mix(texture(map, at).rgb, textureLod(map, at, 4.3).rgb, 1.0 - smoothstep(90.0, 520.0, d)); }
vec3 lit(vec3 c, vec3 n){ return c * uTint * (uAmb + uLit * max(dot(normalize(n), uSun), 0.0) * uSunColour * 1.25); }
vec3 faded(vec3 c, float d){ return mix(c, uHaze, clamp(1.0 - exp(-pow(d / 620.0, 1.4)), 0.0, 0.93)); }`;
const PLACED = `varying vec3 vW, vN; varying vec2 vUv; void main(){ vUv = uv; vec4 p = vec4(position, 1.0); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vN = normalize(mat3(modelMatrix) * n); vW = (modelMatrix * p).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`;

const axis = (length: number, fine: number, out: number): number[] => {
  const at: number[] = [];
  for (let v = -out; v < 0; v += 25) at.push(v);
  for (let v = 0; v < length; v += fine) at.push(v);
  for (let v = length; v <= length + out; v += 25) at.push(v);
  return at;
};

/** the surface itself, two and a half units to a step over the sheet and coarser past its edge, where the edge's own heights run on into the haze */
function ground(walk: Walk): THREE.BufferGeometry {
  const xs = axis(WIDE, 2.5, 325), ys = axis(HIGH, 2.5, 325), nx = xs.length, ny = ys.length;
  const at = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), index = new Uint32Array((nx - 1) * (ny - 1) * 6);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
    const p = j * nx + i, x = xs[i], y = ys[j];
    at.set([x - WIDE / 2, heightAt(walk, x, y), y - HIGH / 2], p * 3);
    uv.set([Math.max(0, Math.min(1, x / WIDE)), Math.max(0, Math.min(1, y / HIGH))], p * 2);
  }
  let k = 0;
  for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) { const a = j * nx + i, b = a + nx; index.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeVertexNormals();
  return g;
}

/** her woods: a standing shape here and there on each wooded square, none where a sign or she stands */
function trees(land: Land, cover: string | undefined, walk: Walk, clear: readonly { x: number; y: number; r: number }[]): { x: number; y: number; tall: number }[] {
  const woods = cover === undefined ? (land.shape === 'drawn' ? null : grow(land)) : readCover(cover), out: { x: number; y: number; tall: number }[] = [];
  if (!woods) return out;
  const rand = (s: number) => { const v = Math.sin(s * 91.3458) * 47453.5453; return v - Math.floor(v); };
  for (let my = 3, k = 0; my < HIGH; my += 6.5) for (let mx = 3; mx < WIDE; mx += 6.5) {
    k += 1;
    const x = mx + (rand(k) - 0.5) * 5.5, y = my + (rand(k + 0.3) - 0.5) * 5.5;
    if (woods[Math.min(LAND_H - 1, Math.round((y / HIGH) * (LAND_H - 1))) * LAND_W + Math.min(LAND_W - 1, Math.round((x / WIDE) * (LAND_W - 1)))] !== WOODS || rand(k + 0.6) > 0.72) continue;
    if (wetAt(walk, x, y) || clear.some((c) => Math.hypot(x - c.x, y - c.y) < c.r)) continue;
    out.push({ x, y, tall: 3.6 + rand(k + 0.9) * 3 });
  }
  return out;
}

/** how much of the map's units a sign's pixel stands for */
const PIXEL = 0.62;
/** how far round its middle a sign stands, its walls' corners and all */
export const signReach = (kind: SignKind): number => Math.max(5, ...signShapes(kind).map((s) => (s.what === 'path' ? 16 : Math.max(Math.abs(s.x ?? 0), Math.abs(s.y ?? 0), Math.abs((s.x ?? 0) + (s.w ?? 0)), Math.abs((s.y ?? 0) + (s.h ?? 0))) * PIXEL * 2)));

/** her places as their signs, standing: each square a house, a frame a wall (broken for a ruin), the bridge's two lines a deck with its rails */
function signs(walk: Walk, places: readonly Standing[], wall: THREE.Color, roof: THREE.Color): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const paint = (g: THREE.BufferGeometry, c: THREE.Color) => {
    const n = g.getAttribute('position').count, rgb = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) rgb.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
    parts.push(g.index ? g.toNonIndexed() : g);
  };
  const put = (x: number, y: number, w: number, high: number, d: number, c: THREE.Color, lift = 0) => { const g = new THREE.BoxGeometry(w, high, d); g.translate(x - WIDE / 2, Math.max(0, heightAt(walk, x, y)) + high / 2 + lift - 0.4, y - HIGH / 2); paint(g, c); };
  const house = (x: number, y: number, side: number, tall: number) => {
    put(x, y, side, tall, side * 0.8, wall);
    const g = new THREE.ConeGeometry(side * 0.74, side * 0.62, 4);
    g.rotateY(Math.PI / 4); g.scale(1, 1, 0.8);
    g.translate(x - WIDE / 2, Math.max(0, heightAt(walk, x, y)) + tall - 0.4 + side * 0.31, y - HIGH / 2);
    paint(g, roof);
  };
  places.forEach((p, n) => {
    for (const [m, s] of signShapes(p.kind).entries()) {
      if (s.what === 'square') {
        const side = (s.w ?? 7) * PIXEL * 1.05, x = p.x + ((s.x ?? 0) + (s.w ?? 7) / 2) * PIXEL * 1.5, y = p.y + ((s.y ?? 0) + (s.h ?? 7) / 2) * PIXEL * 1.5;
        house(x + Math.sin((n + 1) * (m + 2) * 1.7) * 0.9, y + Math.cos((n + 3) * (m + 1) * 2.3) * 0.9, side, p.kind === 'tower' ? side * 3.2 : side * (0.62 + 0.18 * ((m * 7 + n) % 3)));
      } else if (s.what === 'frame') {
        const half = ((s.w ?? 16) / 2) * PIXEL * 1.6, broken = !!s.dash, piece = half / 4;
        for (let k = -4; k < 4; k += 1) {
          if (broken && (k + n) % 2) continue;
          const at = k * piece + piece / 2, high = p.kind === 'ruin' ? 2 + ((k + 9) % 3) : 2.6;
          put(p.x + at, p.y - half, piece, high, 0.9, wall); put(p.x - half, p.y + at, 0.9, high, piece, wall); put(p.x + half, p.y + at, 0.9, high, piece, wall);
          if (Math.abs(k + 0.5) > 1) put(p.x + at, p.y + half, piece, high, 0.9, wall);
        }
      } else { put(p.x, p.y, 20, 0.8, 5, wall, 1.4); put(p.x, p.y - 2.6, 20, 1.1, 0.5, roof, 2.2); put(p.x, p.y + 2.6, 20, 1.1, 0.5, roof, 2.2); }
    }
  });
  if (!parts.length) return null;
  const merged = new THREE.BufferGeometry(), count = parts.reduce((sum, g) => sum + g.getAttribute('position').count, 0);
  for (const name of ['position', 'normal', 'color'] as const) {
    const all = new Float32Array(count * 3);
    let o = 0;
    for (const g of parts) { all.set(g.getAttribute(name).array as Float32Array, o); o += g.getAttribute(name).count * 3; }
    merged.setAttribute(name, new THREE.BufferAttribute(all, 3));
  }
  for (const g of parts) g.dispose();
  return merged;
}

/** the sea's own colour, read off her map's picture where the grid says sea */
function seaColour(walk: Walk, picture: HTMLCanvasElement, or: Rgb): Rgb {
  const probe = document.createElement('canvas');
  probe.width = 160; probe.height = 100;
  const ctx = probe.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(picture, 0, 0, 160, 100);
  const d = ctx.getImageData(0, 0, 160, 100).data;
  let sum: [number, number, number] = [0, 0, 0], n = 0;
  for (let j = 2; j < 100; j += 3) for (let i = 2; i < 160; i += 3) if (heightAt(walk, i * 10, j * 10) < -5) { const k = (j * 160 + i) * 4; sum = [sum[0] + d[k], sum[1] + d[k + 1], sum[2] + d[k + 2]]; n += 1; }
  return n ? [sum[0] / n, sum[1] / n, sum[2] / n] : or;
}

export class View {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(46, 1, 0.5, 12000);
  private sky: THREE.Mesh;
  private uniforms: Record<string, THREE.IUniform>;
  private made: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [];
  private wide = 1;
  private high = 1;

  constructor(readonly canvas: HTMLCanvasElement, private walk: Walk, land: Land, cover: string | undefined, picture: HTMLCanvasElement, places: readonly Standing[], private theme: string, private tones: Tones, start: Pt) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const tex = new THREE.CanvasTexture(picture);
    tex.colorSpace = THREE.NoColorSpace; tex.flipY = false; tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.made.push(tex);
    this.uniforms = { uHaze: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunColour: { value: new THREE.Color() }, uTint: { value: new THREE.Color() }, uAmb: { value: 0.6 }, uLit: { value: 0.5 },
      uPicture: { value: tex }, uSea: { value: colour(seaColour(walk, picture, [70, 100, 120])) }, uZenith: { value: new THREE.Color() }, uGrid: { value: new THREE.Color() }, uGridOn: { value: 0 }, uStars: { value: 0 }, uMoon: { value: 0 } };
    const shader = (vertex: string, fragment: string, more: THREE.ShaderMaterialParameters = {}) => {
      const m = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: vertex, fragmentShader: `${COMMON}\n${fragment}`, ...more });
      this.made.push(m);
      return m;
    };
    const add = (g: THREE.BufferGeometry, m: THREE.Material) => { this.made.push(g); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.scene.add(mesh); return mesh; };

    this.sky = add(new THREE.SphereGeometry(5000, 48, 24), shader(
      'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      `uniform vec3 uZenith, uGrid; uniform float uGridOn, uStars, uMoon; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float up = max(d.y, 0.0), az = atan(d.z, d.x); vec3 c = mix(uHaze, uZenith, pow(up, 0.55));
        float s = max(dot(d, uSun), 0.0);
        c = mix(c, uSunColour, pow(s, mix(900.0, 2600.0, uMoon))); c += uSunColour * pow(s, 28.0) * mix(0.16, 0.06, uMoon);
        float cloud = noise(vec2(az * 7.0, up * 26.0)) * noise(vec2(az * 19.0, up * 60.0));
        c = mix(c, mix(uHaze, vec3(1.0), 0.55), smoothstep(0.34, 0.76, cloud) * smoothstep(0.02, 0.1, up) * (1.0 - smoothstep(0.18, 0.34, up)) * (1.0 - uStars) * 0.55);
        float star = step(0.9965, hash(floor(vec2(az * 260.0, d.y * 340.0)))); c += vec3(star) * uStars * smoothstep(0.06, 0.3, d.y) * 0.75;
        vec2 g = vec2(az * 30.0 / 3.14159, log(max(d.y, 0.004)) * 5.0); vec2 w = fwidth(g); vec2 line = 1.0 - smoothstep(vec2(0.0), w * 1.4, abs(fract(g) - 0.5));
        c = mix(c, uGrid, max(line.x, line.y) * uGridOn * (1.0 - smoothstep(0.02, 0.2, d.y)) * step(0.0, d.y) * 0.5);
        gl_FragColor = vec4(c, 1.0); }`, { side: THREE.BackSide, depthWrite: false, extensions: { derivatives: true } as never }));
    this.sky.renderOrder = -1;

    add(ground(walk), shader(PLACED, `uniform sampler2D uPicture; varying vec3 vW, vN; varying vec2 vUv;
      void main(){ float d = distance(vW, cameraPosition); vec3 c = painted(uPicture, vUv, d);
        float near = exp(-d / 70.0), grain = noise(vW.xz * 1.9) * 0.6 + noise(vW.xz * 6.3) * 0.4, tuft = smoothstep(0.62, 0.9, noise(vW.xz * 3.1)) * noise(vW.xz * 11.0);
        c *= 1.0 + (grain - 0.5) * 0.32 * near; c = mix(c, c * vec3(0.74, 0.76, 0.58), tuft * near * 0.8);
        c = mix(c, c * vec3(0.84, 0.78, 0.72), smoothstep(0.08, 0.42, 1.0 - normalize(vN).y));
        gl_FragColor = vec4(faded(lit(c, vN), d), 1.0); }`));

    const water = new THREE.PlaneGeometry(14000, 14000);
    water.rotateX(-Math.PI / 2); water.translate(0, -0.2, 0);
    add(water, shader(PLACED, `uniform sampler2D uPicture; uniform vec3 uSea; varying vec3 vW, vN; varying vec2 vUv;
      void main(){ float d = distance(vW, cameraPosition); vec2 at = vec2((vW.x + 800.0) / 1600.0, (vW.z + 500.0) / 1000.0);
        vec3 c = (at.x > 0.0 && at.x < 1.0 && at.y > 0.0 && at.y < 1.0) ? painted(uPicture, at, d) : uSea;
        c = c * uTint * (uAmb + uLit * 0.6) + vec3(smoothstep(0.55, 0.8, noise(vec2(vW.x * 0.35, vW.z * 1.6))) * exp(-d / 180.0) * 0.08);
        vec3 v = normalize(vW - cameraPosition); c += uSunColour * pow(max(dot(reflect(v, vec3(0.0, 1.0, 0.0)), uSun), 0.0), 48.0) * 0.4;
        gl_FragColor = vec4(faded(c, d), 1.0); }`));

    const clear = [{ x: start.x, y: start.y, r: 14 }, ...places.map((p) => ({ x: p.x, y: p.y, r: signReach(p.kind) + 4 }))];
    const wood = trees(land, cover, walk, clear);
    if (wood.length) {
      const cone = new THREE.ConeGeometry(0.3, 0.9, 7, 1, false);
      cone.translate(0, 0.55, 0);
      const forest = new THREE.InstancedMesh(cone, shader(PLACED, `varying vec3 vW, vN; varying vec2 vUv;
        void main(){ float d = distance(vW, cameraPosition); vec3 c = mix(vec3(0.24, 0.31, 0.19), vec3(0.38, 0.39, 0.22), noise(floor(vW.xz / 6.0) * 1.37));
          gl_FragColor = vec4(faded(lit(c, vN), d), 1.0); }`), wood.length);
      const m = new THREE.Matrix4();
      wood.forEach((t, i) => { m.makeScale(t.tall, t.tall, t.tall); m.setPosition(t.x - WIDE / 2, heightAt(walk, t.x, t.y) - 0.3, t.y - HIGH / 2); forest.setMatrixAt(i, m); });
      forest.frustumCulled = false;
      this.made.push(cone);
      this.scene.add(forest);
    }

    // houses in the room's own colours: pale walls and earth roofs; dark walls and lit roofs on Flux's grid; grays in Machina
    const wall = theme === 'flux' ? mix(tones.desk, tones.accent, 0.3) : theme === 'machina' ? mix(gray(tones.paper), [186, 186, 190], 0.7) : mix(tones.paper, [238, 224, 196], 0.6);
    const roof: Rgb = theme === 'flux' ? tones.accent : theme === 'machina' ? mix(wall, [30, 30, 34], 0.55) : [134, 72, 44];
    const towns = signs(walk, places, colour(wall), colour(roof));
    if (towns) {
      add(towns, shader(`attribute vec3 color; varying vec3 vW, vN, vC; void main(){ vC = color; vN = normalize(mat3(modelMatrix) * normal); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
        `varying vec3 vW, vN, vC; void main(){ gl_FragColor = vec4(faded(lit(vC, vN), distance(vW, cameraPosition)), 1.0); }`));
    }
  }

  setTime(time: Time): void {
    const s = skyOf(this.theme, time, this.tones), u = this.uniforms;
    (u.uHaze.value as THREE.Color).copy(colour(s.horizon));
    (u.uZenith.value as THREE.Color).copy(colour(s.zenith));
    (u.uSunColour.value as THREE.Color).copy(colour(s.sun));
    (u.uTint.value as THREE.Color).copy(colour(s.tint));
    (u.uSun.value as THREE.Vector3).set(s.dir[0], s.dir[1], s.dir[2]).normalize();
    u.uAmb.value = s.amb; u.uLit.value = s.lit; u.uStars.value = s.stars ? 1 : 0; u.uMoon.value = s.moon ? 1 : 0; u.uGridOn.value = s.grid ? 1 : 0;
    if (s.grid) (u.uGrid.value as THREE.Color).copy(colour(s.grid));
  }

  size(wide: number, high: number, ratio: number): void {
    this.wide = wide; this.high = high;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(wide, high, false);
    this.camera.aspect = wide / Math.max(1, high);
    this.camera.updateProjectionMatrix();
  }

  draw(eye: Pt, up: number, yaw: number, pitch: number): void {
    const c = this.camera;
    c.position.set(eye.x - WIDE / 2, up, eye.y - HIGH / 2);
    c.lookAt(c.position.x + Math.cos(yaw) * Math.cos(pitch), c.position.y + Math.sin(pitch), c.position.z + Math.sin(yaw) * Math.cos(pitch));
    c.updateMatrixWorld();
    this.sky.position.copy(c.position);
    this.renderer.render(this.scene, c);
  }

  /** where a point of the land, `up` high, shows on the view; null when it is behind her or off it */
  seen(x: number, y: number, up: number): { x: number; y: number } | null {
    const v = new THREE.Vector3(x - WIDE / 2, up, y - HIGH / 2).project(this.camera);
    return v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02 ? { x: ((v.x + 1) / 2) * this.wide, y: ((1 - v.y) / 2) * this.high } : null;
  }

  /** the line of sight through a point of the view, in map units with height as `z` */
  sight(px: number, py: number): { x: number; y: number; z: number } {
    const v = new THREE.Vector3((px / this.wide) * 2 - 1, 1 - (py / this.high) * 2, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    return { x: v.x, y: v.z, z: v.y };
  }

  dispose(): void {
    for (const it of this.made) it.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
