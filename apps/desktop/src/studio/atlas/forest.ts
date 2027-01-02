// A WOOD, FROM CLOSE BY (Fable, Dec 30, 2026). From the whole map a wood is small domes painted on the land (engine.ts, `trees`). Come close and those read as pebbles, so near by each of them is a tree: it grows out of the
// place where its dome was, on the ground that is there, with a crown taller than wide and dark at the foot. The graphics chip works all of it out from the number of the tree: nothing is kept, nothing is sent, and the same
// tree stands in the same place every time. Only what is in view is asked for. Every line is written for Wrizo; no package.
import type { Sheet } from './measure';
import { NOISE } from './noise';

/** the woods of each look: how many trees across the map's height, how thick, and the noise that thins them, as engine.ts paints them */
export const WOODS = ([[285, 1.05, 14, 4], [228, 0.95, 8, 4], [228, 0.9, 8, 3], [209, 0.62, 8, 3], [228, 0.9, 8, 3], [285, 0.95, 14, 4], [247, 0.75, 14, 4], [190, 0.62, 8, 3]] as const).map(([f, dense, g, n]) => ({ f, defs: `#define WOOD_F ${f}.\n#define WOOD_D ${dense.toFixed(2)}\n#define WOOD_G ${g}.\n#define WOOD_N ${n}` }));
/** the most trees asked for at once; more than stand in view on a large screen at the moment they begin to grow */
const MOST = 64000;

const VERT = (style: number): string => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; layout(location=0) in vec3 at; uniform sampler2D shape,light,lines; uniform mat4 mvp; uniform float up,zs,seed,grown,across; uniform vec2 ts,first,K,org; const int LOOK=${style};
${WOODS[style].defs}
${NOISE}
out vec3 n; out float t,who,lit; flat out int kind;
float H(vec2 u){ return max(textureLod(shape,u,0.).r,0.); }
// how wide the crown is, from its foot to its top: a round one, a pointed one, a tall thin one
float prof(float t,int k){ if(k==1) return pow(max(0.,1.-t),.86)*(1.+.16*sin(t*18.)); return pow(max(0.,sin(3.14159*pow(clamp(t*.965+.035,0.,1.),k==0?.74:.62))),k==0?.58:.66); }
void main(){ int id=gl_InstanceID, nx=int(across); ivec2 cell=ivec2(first)+ivec2(id%nx,id/nx); vec2 a=h2(cell), b=h2(cell+ivec2(311,-97)), p=(vec2(cell)+.5+(b-.5)*.9)/WOOD_F, u=(p-org)/K, q=min(u,1.-u)*K; vec4 S=textureLod(shape,u,0.); vec2 way=textureLod(lines,u,1.).rg, e=1./ts;
  vec2 s=vec2(H(u+vec2(e.x,0.))-H(u-vec2(e.x,0.)),H(u+vec2(0.,e.y))-H(u-vec2(0.,e.y)))/(2.*e*K)*zs; float nz=1./sqrt(1.+dot(s,s)), cover=smoothstep(.12,.75,S.g+fbm(p*WOOD_G,WOOD_N)*.35)*(1.-smoothstep(.15,.34,1.-nz));
  n=vec3(0.); t=0.; who=0.; lit=1.; kind=0; if(S.r<.004||S.g<.05||a.x>cover*WOOD_D||min(q.x,q.y)<.036||way.r>.16||way.g>.2){ gl_Position=vec4(3.,3.,3.,1.); return; }
  float c=b.x; kind=LOOK==0?(c<.60?0:c<.90?1:2):LOOK==1?(c<.46?0:2):1; who=fract(b.y*7.3+a.y); t=at.z;
  float R=(.42+.30*a.y)/WOOD_F*(kind==1?1.02:kind==2?.62:1.), tall=R*(kind==0?1.75:kind==1?2.9:3.7), swing=1.+.13*sin(at.x*3.1+who*40.)*cos(at.y*2.7+who*23.), r=prof(t,kind)*swing, slope=(prof(min(t+.04,1.),kind)-prof(max(t-.04,0.),kind))/(min(t+.04,1.)-max(t-.04,0.))*R/tall;
  n=at.z>.999?vec3(0.,0.,1.):normalize(vec3(at.xy,-slope)); lit=textureLod(light,u,0.).r;
  float g=max(S.r,0.)*up*smoothstep(.026,.060,min(q.x,q.y)); vec2 f=p+at.xy*r*R*grown; gl_Position=mvp*vec4(f-org-K*.5,g+(t*tall-.10*tall)*grown,1.); }`;
const FRAG = (style: number): string => `#version 300 es
precision highp float; precision highp int; in vec3 n; in float t,who,lit; flat in int kind; out vec4 o; uniform vec3 sun; uniform float night; const int LOOK=${style};
vec3 hex(int c){ return pow(vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.,vec3(2.2)); }
void main(){ vec3 N=normalize(n), c; float lam=max(dot(N,sun),0.), wrap=max(dot(N,sun)*.6+.4,0.), foot=mix(.40,1.,smoothstep(.02,.62,t)), sky=(.60+.40*N.z)*foot, sh=mix(.34,1.,lit);
  if(LOOK==0){ c=kind==1?mix(hex(0x33452C),hex(0x5C6E3C),who):mix(hex(0x46572A),hex(0x86904A),who); if(who>.93&&kind==0) c=hex(0xA08A45); c*=vec3(1.07,.99,.84)*1.42*(lam*.72+wrap*.28)*sh*foot+vec3(.40,.45,.56)*.96*sky; c=c/(1.+max(dot(c,vec3(.33))-.42,0.)*.62); }
  else if(LOOK==1){ c=mix(hex(0xB3A576),hex(0xDCCFA0),who); c*=vec3(1.16,1.07,.93)*1.20*(lam*.75+wrap*.25)*sh*mix(.62,1.,foot)+vec3(.56,.48,.49)*.86*sky; c=c/(1.+max(dot(c,vec3(.33))-.62,0.)*.8); }
  else if(LOOK==2){ bool dk=night>.5; c=dk?mix(hex(0x3F5A3F),hex(0x5A7A56),who):mix(hex(0x9DB292),hex(0xC4D0BA),who); c*=(dk?.42:.56)+(dk?.9:.62)*lam*mix(.7,1.,lit)*foot; }
  else if(LOOK==4){ bool dk=night>.5; c=dk?mix(hex(0x2A2E35),hex(0x565D65),who):mix(hex(0xC9CCCA),hex(0xF2F2EF),who); c*=(dk?.26:.52)+(dk?1.5:.66)*lam*mix(.6,1.,lit)*foot; }
  else if(LOOK==3){ c=hex(0x0B2A33)*(.5+lam)+hex(0x7FF0CB)*(.05+.10*pow(1.-abs(N.z),2.)+.85*smoothstep(.72,1.,t)*(.5+.5*who)); }
  else { c=mix(hex(0x97A47C),hex(0x6D7C63),who); c=mix(hex(0xF1EBDA),c,.45+.45*(1.-smoothstep(.30,.62,lam*mix(.6,1.,lit)))); c=mix(hex(0x2B2320),c,smoothstep(.10,.34,abs(N.z)+t*.12)); c*=mix(.82,1.,foot); }
  o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;

type Give = Record<string, WebGLTexture | number | readonly number[] | Float32Array>;
interface Hand { gl: WebGL2RenderingContext; sheet: Sheet; begin(k: string, v: string, f: string): void; made(k: string): boolean; use(k: string, map: Give): void }
export class Forest {
  /** how many trees were asked for the last time */ last = 0;
  private near: { vao: WebGLVertexArrayObject; count: number }; private far: { vao: WebGLVertexArrayObject; count: number }; private asked = new Set<number>();
  constructor(private hand: Hand) { this.near = this.crown([0, 0.14, 0.34, 0.6, 0.84], 7); this.far = this.crown([0, 0.36, 0.76], 5); }
  /** one crown, in rings; where a tree is only a few dots wide a coarser one does as well, for there are many more of them */
  private crown(rings: number[], N: number): { vao: WebGLVertexArrayObject; count: number } {
    const { gl } = this.hand, v: number[] = [], ix: number[] = [];
    rings.forEach((t, j) => { for (let i = 0; i < N; i += 1) { const a = ((i + (j % 2) * 0.5) / N) * Math.PI * 2; v.push(Math.cos(a), Math.sin(a), t); if (j) { const k = j * N + i, m = j * N + ((i + 1) % N); ix.push(k - N, m - N, k, m - N, m, k); } } });
    v.push(0, 0, 1); const top = rings.length * N; for (let i = 0; i < N; i += 1) ix.push(top - N + i, top - N + ((i + 1) % N), top);
    const vao = gl.createVertexArray()!; gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, count: ix.length };
  }
  /** its program for this look, begun when it is first asked for; until it is made the domes stand */
  ready(style: number): boolean { const k = `wood${style}`; if (!this.asked.has(style)) { this.asked.add(style); this.hand.begin(k, VERT(style), FRAG(style)); } return this.hand.made(k); }
  /** the part of the map in view, on the ground and as high as the land goes: [x0, y0, x1, y1] */
  private view(m: Float32Array, high: number): [number, number, number, number] {
    const xs: number[] = [], ys: number[] = [], S = this.hand.sheet;
    for (const nx of [-1, 1]) for (const ny of [-1, 1]) for (const z of [0, high]) { const a = m[0] - nx * m[3], b = m[4] - nx * m[7], c = nx * (m[11] * z + m[15]) - m[8] * z - m[12], d = m[1] - ny * m[3], e = m[5] - ny * m[7], f = ny * (m[11] * z + m[15]) - m[9] * z - m[13], q = a * e - b * d || 1e-9; xs.push((c * e - b * f) / q + S.x0 + S.w / 2); ys.push((a * f - c * d) / q + S.y0 + S.h / 2); }
    return [Math.max(S.x0, Math.min(...xs)), Math.max(S.y0, Math.min(...ys)), Math.min(S.x0 + S.w, Math.max(...xs)), Math.min(S.y0 + S.h, Math.max(...ys))];
  }
  draw(style: number, m: Float32Array, give: Give, high: number, coarse: boolean): void {
    const { gl } = this.hand, { f } = WOODS[style], crown = coarse ? this.far : this.near; let [x0, y0, x1, y1] = this.view(m, high); if (x1 <= x0 || y1 <= y0) return;
    const over = ((x1 - x0) * f * (y1 - y0) * f) / MOST; if (over > 1) { const k = (1 - 1 / Math.sqrt(over)) / 2, w = (x1 - x0) * k, h = (y1 - y0) * k; x0 += w; x1 -= w; y0 += h; y1 -= h; }
    const i0 = Math.floor(x0 * f), j0 = Math.floor(y0 * f), nx = Math.max(1, Math.ceil(x1 * f) - i0), ny = Math.max(1, Math.ceil(y1 * f) - j0); this.last = nx * ny;
    this.hand.use(`wood${style}`, { ...give, mvp: m, first: [i0, j0], across: nx }); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.bindVertexArray(crown.vao); gl.drawElementsInstanced(gl.TRIANGLES, crown.count, gl.UNSIGNED_SHORT, 0, nx * ny); gl.bindVertexArray(null);
  }
}
