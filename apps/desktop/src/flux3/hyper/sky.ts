// PAST THE SPEED OF LINES (Nick, Dec 21, 3:33 pm: "making the tunnel sort of blur out after a certain speed is reached so that the writer enters almost a kind of hyperspeed mode where the individual lines are no longer
// distinguishable. It would be cool if you are in this hyper-zoned in mode that the reward flourish is especially cool, like you've just entered a trippy nebula in space"; asked again Jan 2, 2027, 12:58 am; Fable).
// One small picture over the whole window, drawn by the graphics chip at half the window's dots and stretched: the rush of light the tunnel's lines are drawn out into, and the nebula a milestone opens while she flies so fast.
// It is drawn in a worker (hyper.worker.ts), so not one line of it runs where her keys are heard. Nothing here reads the page.
export interface Sky {
  /** the way flown, in the corridor's own steps */ T: number;
  /** seconds, for what moves slowly of itself */ C: number;
  /** the way flown in the nebula, in sheets of cloud */ F: number;
  /** how far she is past the speed of lines, 0 to 1 */ H: number;
  /** how far the nebula is open, 0 to 1 */ N: number;
  /** which nebula */ S: number;
  /** a milestone's brass ring: 1 as it starts, 0 as it has gone by */ P: number;
  /** the middle of her writing line, from the window's top; half its width; its height: each a share of the window */ Y: number; W: number; B: number;
}
const UNIFORMS = ['T', 'C', 'F', 'H', 'N', 'S', 'P', 'Y', 'W', 'B'] as const;
/** the corridor's vanishing point (FluxCorridor.tsx VP), from the window's foot */
const VP_UP = 0.79;

const VERT = `#version 300 es
in vec2 q; void main(){ gl_Position = vec4(q, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 R, V; uniform float T, C, F, H, N, S, P, Y, W, B; uniform sampler2D Z; out vec4 o;
const float TAU = 6.2831853;
float fbm(vec2 p){ float f = 0., a = .53; for (int i = 0; i < 5; i++){ f += a * textureLod(Z, p, 0.).r; p = mat2(1.62, 1.18, -1.18, 1.62) * p + vec2(.37, .71); a *= .5; } return f; }
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
vec2 h2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
// light drawn out along the way: the noise of the second kind, fine round the tunnel and long along it; its detail follows how many of its turns stand in a dot, so nothing boils at the far end
float ray(float turns, float off, float way, float u, float r){ float lod = clamp(log2(turns * 256. / (TAU * max(r, .004) * R.y)), 0., 6.); return textureLod(Z, vec2(u * turns + off, way), lod).g; }
// THE RUSH. D is how deep a dot lies in the tunnel (as the frames: one over its size), T the way flown, in the frames' own steps
vec3 rush(float a, float D, float r){
  float u = a / TAU, w = D + T * 1.03;
  float fine  = pow(ray(7., .0, w * .024, u, r), 3.4) * 3.0;
  float fine2 = pow(ray(11., .37, w * .034, u, r), 3.8) * 3.2;
  float broad = pow(ray(2., .71, w * .0100, u, r), 2.1) * 1.5;
  float veil  = ray(1., .13, w * .0085, u, r), hue = ray(1., .55, w * .0060 + .3, u, r);
  float lines = mix(fine + fine2, (fine + fine2) * .30 + broad * 1.35, smoothstep(.15, 1., H));
  vec3 cy = vec3(.20, .80, 1.), bl = vec3(.09, .28, 1.), vi = vec3(.50, .24, 1.), mg = vec3(1., .26, .74);
  vec3 c = mix(bl, cy, smoothstep(.25, .70, hue)); c = mix(c, vi, smoothstep(.45, .90, veil) * .9 * H); c = mix(c, mg, smoothstep(.55, 1., .5 * hue + .6 * veil) * .8 * H);
  c = mix(c, vec3(1., .60, .10), P * .35);
  float far = smoothstep(.02, .50, r);
  vec3 col = c * lines * far;
  col += mix(c, vec3(.85, .97, 1.), .8) * pow(max(fine, fine2) * .36, 2.) * .55 * far;
  col += (mix(cy, vec3(.94, .99, 1.), .75) * exp(-r * 17.) * 1.9 + cy * exp(-r * 6.5) * .42 + bl * exp(-r * 2.6) * .20) * H;      // the light she flies at
  return col;
}
vec3 pal(float x, float k){ return .5 + .5 * cos(TAU * (x * vec3(.9, .8, .75) + vec3(.62, .30, .12) + k)); }
// THE NEBULA: three sheets of cloud that come at her and pass, each turning slowly; threads of light in them, dark dust, and stars. F is the way flown in it
vec3 nebula(vec2 p, float r){
  vec3 col = vec3(0.); float st = 0., L = log(max(r, .02));
  float tw = .38 * sin(L * 1.05 - C * .14); p = mat2(cos(tw), -sin(tw), sin(tw), cos(tw)) * p;
  for (int j = 0; j < 3; j++){
    float fj = float(j), g0 = F + fj / 3. + S * .17, z = fract(g0), lap = floor(g0);
    float near = smoothstep(0., .34, z) * (1. - smoothstep(.70, 1., z)), sc = mix(.46, .062, pow(z, .62));
    float an = fj * 2.1 + C * .03 * (j == 1 ? -1. : 1.); mat2 m = mat2(cos(an), -sin(an), sin(an), cos(an));
    vec2 q = m * p * sc + vec2(h1(S + lap * 3.1 + fj), h1(S * 1.7 + lap * 1.3 + fj * 2.));
    vec2 w = vec2(fbm(q * 1.1 + .010 * C), fbm(q * 1.1 + vec2(.52, .13) - .008 * C));
    float d = fbm(q * 1.35 + w * .40), e = fbm(q * 2.3 - w * .55 + .31);
    float cloud = smoothstep(.47, .86, d), dust = smoothstep(.50, .72, fbm(q * 1.8 + w * .3 + .77));
    float thread = pow(1. - abs(2. * e - 1.), 10.) * smoothstep(.1, .7, cloud);
    vec3 hue = pal(w.x * 1.1 + d * .30 + fj * .09, S * .137 + C * .005);
    vec3 deep = mix(vec3(.20, .05, .62), vec3(.02, .26, .66), smoothstep(.38, .62, w.y));
    col += near * (mix(deep * .8, hue, smoothstep(.20, .85, cloud)) * (cloud * 1.5 + .10) * (1. - .78 * dust) + mix(hue, vec3(1., .96, .9), .6) * thread * .70);
    for (int k = 0; k < 2; k++){                                            // its stars
      vec2 g = m * p * sc * (k == 0 ? 52. : 110.) + fj * 7.3 + lap * 3.7, id = floor(g), f = fract(g) - .5, h = h2(id + S), at = (h - .5) * .7; float b = h1(dot(id, vec2(7.1, 3.3)) + S);
      st += near * exp(-dot(f - at, f - at) * (k == 0 ? 210. : 130.)) * smoothstep(.80, 1., b) * (.7 + .3 * sin(C * 1.9 + b * 40.)) * (k == 0 ? 1.7 : .85);
    }
  }
  return col + vec3(.94, .98, 1.) * st + mix(vec3(.30, .68, 1.), pal(.55, S * .137), .35) * exp(-r * 3.4) * .34;
}
void main(){
  vec2 p = (gl_FragCoord.xy - V) / R.y; float r = length(p), a = atan(p.y, p.x), D = .9 / max(r, .01);
  float open = smoothstep(0., 1., (N * 2.9 - r) * 1.1) * smoothstep(0., .12, N);      // it opens from where she is flying to
  vec3 col = rush(a, D, r) * H * (1. - .86 * open);
  if (open > .002) col += nebula(p, r) * open * 1.2;
  if (P > 0.) col += vec3(1., .64, .16) * exp(-pow((r - (1. - P) * 2.) * 6., 2.)) * P * 1.2;             // the brass ring that goes past her
  col = 1. - exp(-col * 1.3);
  vec2 l = abs(vec2((gl_FragCoord.x / R.x - .5) / (W + .012), (gl_FragCoord.y / R.y - 1. + Y - B * .5) / (B * 1.10)));                       // clear round the line she writes on and the one she has just left:
  col *= 1. - .985 * (1. - smoothstep(1., 2.35, pow(pow(l.x, 3.) + pow(l.y, 3.), 1. / 3.)));                                                  // dark to the ends of both, and no edge to it
  float on = smoothstep(0., .04, max(H, N)); col = max(col + (h1(dot(gl_FragCoord.xy, vec2(.0671, .00583)) * 52.98 + C) - .5) / 220., 0.) * on;
  o = vec4(col, clamp(max(col.r, max(col.g, col.b)) * 1.1, 0., 1.));
}`;

/** Two noises that repeat without a seam: one even in every direction (red), one fine across and long along (green). The same every time: no dice. */
function noise(n: number): Uint8Array {
  let x = 7;
  const rnd = (): number => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; };
  const lay = (steps: readonly (readonly [number, number])[]): Float32Array => {
    const out = new Float32Array(n * n);
    let amp = 1;
    for (const [cu, cv] of steps) {
      const g = Float32Array.from({ length: cu * cv }, rnd), ku = n / cu, kv = n / cv;
      for (let j = 0; j < n; j += 1) {
        const v = j / kv, b = Math.floor(v), h = v - b, t = h * h * (3 - 2 * h), r0 = (b % cv) * cu, r1 = ((b + 1) % cv) * cu;
        for (let i = 0; i < n; i += 1) {
          const u = i / ku, a = Math.floor(u), f = u - a, s = f * f * (3 - 2 * f), p = a % cu, q = (a + 1) % cu;
          out[j * n + i]! += amp * ((g[r0 + p]! * (1 - s) + g[r0 + q]! * s) * (1 - t) + (g[r1 + p]! * (1 - s) + g[r1 + q]! * s) * t);
        }
      }
      amp *= 0.55;
    }
    let lo = Infinity, hi = -Infinity;
    for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
    return out.map((v) => ((v - lo) / (hi - lo)) * 255);
  };
  const a = lay([[8, 8], [16, 16], [32, 32], [64, 64], [128, 128]]), b = lay([[8, 8], [16, 8], [32, 8], [64, 16], [128, 16]]);
  const out = new Uint8Array(n * n * 2);
  for (let i = 0; i < n * n; i += 1) { out[i * 2] = a[i]!; out[i * 2 + 1] = b[i]!; }
  return out;
}

/** A pen for that picture on this canvas, or null where the browser has none. `wait`: until the chip has drawn it (to measure it, and for the checks' pictures). */
/** `any`: a check's machine, where the processor draws it. On a writer's with no graphics chip it is not asked for at all: there it took ten seconds to find that it was too slow, and her keys were slower while it did (FIX, Jan 2) */
export function skyPen(canvas: OffscreenCanvas | HTMLCanvasElement, any = false): ((sky: Sky, wait?: boolean) => void) | null {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !any }) as WebGL2RenderingContext | null;
  if (!gl) return null;
  const part = (type: number, text: string): WebGLShader => { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, part(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, part(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const q = gl.getAttribLocation(pr, 'q');
  gl.enableVertexAttribArray(q);
  gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, 256, 256, 0, gl.RG, gl.UNSIGNED_BYTE, noise(256));
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const at = (k: string): WebGLUniformLocation | null => gl.getUniformLocation(pr, k);
  const R = at('R'), V = at('V'), U = UNIFORMS.map((k) => [k, at(k)] as const);
  return (sky, wait = false) => {
    if (gl.isContextLost()) return;
    const w = canvas.width, h = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(R, w, h);
    gl.uniform2f(V, w * 0.5, h * VP_UP);
    for (const [k, where] of U) gl.uniform1f(where, sky[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (wait) gl.finish();
  };
}
