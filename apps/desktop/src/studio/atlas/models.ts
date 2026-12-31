// WHAT STANDS ON THE LAND, DRAWN (Fable, Dec 30, 2026). The parts of kit.ts, all of one shape in one call to the graphics chip. Each stands on the ground of the picture itself, wherever that is: the chip looks up how high the
// land is under it, and leaves out what would stand in the sea. Three goes over the land: what lies on the ground, the shadows, the buildings. Seen from straight above (a map in 2D) they lean up the page, as in an old
// picture map, so that a town still shows its fronts. Every line is written for Wrizo; no package.
import { A } from './measure';
import { STRIDE, UNIT, type Packed, type Parts } from './kit';
import { HEXES } from './papers';

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D shape,light,lines; uniform float up,hexed; const float A=${A.toFixed(4)}; const vec2 K=vec2(A,1.);
${HEXES}
float ground(vec2 p){ vec2 u=p/K, q=min(u,1.-u)*K; return (hexed>.5?tileH(shape,p):max(textureLod(shape,u,0.).r,0.))*up*smoothstep(.026,.060,min(q.x,q.y)); }
// dry ground, and no river over it
float dry(vec2 p){ vec2 u=p/K; return step(.005,textureLod(shape,u,0.).r)*step(textureLod(lines,u,1.).r,.15); }
// where the land ends on the way from the middle of a place outwards, and which way the water lies from there. z>8: there is no shore that way, or no room before it
float far(vec2 p){ return textureLod(light,p/K,0.).b; }
vec4 moor(vec2 mid,vec2 at){ vec2 way=at-mid; float was=.34, had=-1.; for(int i=0;i<20;i++){ float r=.34+float(i)*.045, h=textureLod(shape,(mid+way*r)/K,0.).r; if(h<0.&&had>0.){ vec2 q=mid+way*mix(was,r,had/(had-h)), e=vec2(.005,0.), d=-vec2(far(q+e)-far(q-e),far(q+e.yx)-far(q-e.yx)); if(length(d)<1e-5) return vec4(9.); d=normalize(d); if(textureLod(shape,(q+d*${(UNIT * 7).toFixed(5)})/K,0.).r>-.004) return vec4(9.); return vec4(q,d); } was=r; had=h; } return vec4(9.); }`;
const VERT = `${COMMON}
layout(location=0) in vec3 at; layout(location=1) in vec3 nf; layout(location=2) in vec2 fuv; layout(location=3) in vec4 ia; layout(location=4) in vec4 ib; layout(location=5) in vec4 pc; layout(location=6) in vec4 pe; layout(location=7) in float pr; layout(location=8) in vec3 pm; uniform float swell;
uniform mat4 mvp; uniform float stand,lean,fall; uniform vec2 north; uniform vec3 sun; uniform float time,alive;
out vec3 n; out vec2 fu,fs,gp; out vec3 colour; out float high; flat out float mark,rnd,shut; out float lit;
float prof(float t,float b,float top){ if(b<.5) return mix(1.,top,t); if(b<1.5) return mix(top,1.,sqrt(max(0.,1.-t*t))); if(b<2.5) return mix(top,1.,pow(max(0.,1.-t),2.1)); return max(top*t,(1.+.62*sin(3.14159*min(1.,t*1.55)))*pow(max(0.,1.-t),.95)); }
void main(){ float on=floor((pr+2.)/4.), S=1.+(swell-1.)*pm.z, U=${UNIT}*S; vec4 pa=vec4(pm.xy+(ia.xy-pm.xy)*S,ia.zw*S), pb=ib*S; rnd=pr-4.*on; mark=pe.a; colour=pow(pe.rgb,vec3(2.2)); mat2 T=mat2(1.);
  bool moored=on>2.5; if(moored){ vec4 k=moor(pm.xy,pa.xy); if(k.z>8.){ gl_Position=vec4(3.,3.,3.,1.); return; } vec2 w=normalize(pa.xy-pm.xy); float cs=dot(w,k.zw), sn=w.x*k.w-w.y*k.z; T=mat2(cs,sn,-sn,cs); pa=vec4(k.xy,T*pa.zw); if(textureLod(shape,(pa.xy+pa.zw)/K,0.).r>.03){ gl_Position=vec4(3.,3.,3.,1.); return; } }
  vec2 u=pa.xy/K, q=min(u,1.-u)*K; float h=textureLod(shape,u,0.).r; shut=0.; gp=u;
  // a house keeps its feet dry: it is not asked only what lies under its middle
  if(on<.5&&dry(pa.xy+vec2(0.,U*.95))*dry(pa.xy+vec2(U*.82,-U*.48))*dry(pa.xy-vec2(U*.82,U*.48))<.5){ gl_Position=vec4(3.,3.,3.,1.); return; }
  if(min(q.x,q.y)<.034||(on<.5&&h<.004)||(on>.5&&on<1.5&&h>-.003)||(on<.5&&textureLod(lines,u,1.).r>.24)||(fall>.5&&mark>9.5&&mark<11.5)){ gl_Position=vec4(3.,3.,3.,1.); return; }
  float t=at.z, b=pc.a; vec2 r=vec2(prof(t,b,pc.y),prof(t,b,pc.z)), dr=(vec2(prof(min(t+.03,1.),b,pc.y),prof(min(t+.03,1.),b,pc.z))-vec2(prof(max(t-.03,0.),b,pc.y),prof(max(t-.03,0.),b,pc.z)))/(min(t+.03,1.)-max(t-.03,0.));
  vec3 l=vec3(at.xy*pb.yz*r,pb.x+t*pb.a); if(b>1.5&&b<2.5) l.z+=pb.a*.34*pow(abs(at.x*at.y*4.),3.)*pow(1.-t,6.); if(pb.x<1e-7&&t<.001) l.z-=U*.5;
  if(mark>10.5&&mark<11.5){ float a=fract(rnd*.5+.5+time*.05*alive); l.z+=a*U*3.2; l.xy*=.35+a*1.3; l.xy+=vec2(.7,-.25)*a*a*U*2.6; }
  float c=cos(pc.x), s=sin(pc.x); mat2 R=T*mat2(c,s,-s,c); vec2 p=pa.xy+pa.zw+R*l.xy; vec3 m=nf.z>.5?vec3(0.,0.,1.):vec3(nf.xy,-(abs(nf.x)*dr.x*pb.y+abs(nf.y)*dr.y*pb.z)*.5/(abs(pb.a)<1e-6?1e-6:pb.a)); n=normalize(vec3(R*m.xy,m.z));
  high=l.z/U; fu=fuv; fs=vec2(nf.z>.5?pb.y:(nf.z<-.5?3.14159*pb.y:(abs(nf.x)>.5?pb.z:pb.y)),nf.z>.5?pb.z:pb.a)/U; lit=textureLod(light,u,0.).r; float g=moored||(on>.5&&on<1.5)?0.:ground(pa.xy);
  if(fall>.5){ p-=sun.xy/max(sun.z,.18)*max(l.z,0.); gl_Position=mvp*vec4(p.x-A*.5,p.y-.5,mix(g,min(ground(p),g+U*.9),moored?0.:step(.5,abs(on-1.)))+U*.03,1.); return; }
  float z=l.z; gl_Position=mvp*vec4(p-vec2(A*.5,.5)+north*z*lean,g+z*stand,1.); gl_Position.z-=(z+U)*(1.-stand)*.35*gl_Position.w; }`;
const FLOOR = `${COMMON}
layout(location=0) in vec3 at; layout(location=3) in vec4 ia; layout(location=4) in vec4 ib; layout(location=5) in vec4 pc; layout(location=6) in vec4 pe; layout(location=7) in float pr; layout(location=8) in vec3 pm; uniform float swell; uniform mat4 mvp; uniform float zs;
out vec3 n; out vec2 fu,fs,gp; out vec3 colour; out float high; flat out float mark,rnd,shut; out float lit;
void main(){ float on=floor((pr+2.)/4.), S=1.+(swell-1.)*pm.z, U=${UNIT}*S; vec4 pa=vec4(pm.xy+(ia.xy-pm.xy)*S,ia.zw*S), pb=ib*S; rnd=pr-4.*on; mark=pe.a; colour=pow(pe.rgb,vec3(2.2)); high=9.; float c=cos(pc.x), s=sin(pc.x); vec2 p=pa.xy+pa.zw+mat2(c,s,-s,c)*(at.xy*pb.yz), u=p/K, w=pa.xy/K, q=min(w,1.-w)*K; float h=textureLod(shape,w,0.).r; shut=pc.y; gp=u;
  // a field lies on dry ground, all of it
  if(mark>11.5&&mark<12.5){ mat2 R=mat2(c,s,-s,c); vec2 o=pa.xy+pa.zw, a=R*(pb.yz*.5), b=R*(pb.yz*vec2(.5,-.5)); if(dry(o)*dry(o+a)*dry(o-a)*dry(o+b)*dry(o-b)<.5){ gl_Position=vec4(3.,3.,3.,1.); return; } }
  if(min(q.x,q.y)<.034||(on<.5&&h<.004)||(on>.5&&on<1.5&&h>-.003)){ gl_Position=vec4(3.,3.,3.,1.); return; } fu=at.xy+.5; fs=pb.yz/U; lit=textureLod(light,u,0.).r; float e=.004; n=normalize(vec3(-vec2(textureLod(shape,(p+vec2(e,0.))/K,1.).r-textureLod(shape,(p-vec2(e,0.))/K,1.).r,textureLod(shape,(p+vec2(0.,e))/K,1.).r-textureLod(shape,(p-vec2(0.,e))/K,1.).r)/(2.*e)*zs,1.));
  gl_Position=mvp*vec4(p-vec2(A*.5,.5),ground(p)+U*.02,1.); }`;
const FRAG = (style: number, floor: boolean): string => `${COMMON}
in vec3 n; in vec2 fu,fs,gp; in vec3 colour; in float high; flat in float mark,rnd,shut; in float lit; out vec4 o; uniform vec3 sun; uniform float night,fall,time,alive; const float style=${style}.; const bool FLOOR=${floor};
uvec2 pcg(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v; }
float h1(vec2 p){ return float(pcg(uvec2(ivec2(p)+ivec2(8192)+int(rnd*3000.))).x)*(1./4294967295.); }
vec3 hex(int c){ return pow(vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.,vec3(2.2)); }
float box(vec2 f,vec2 half_,vec2 px){ vec2 d=smoothstep(half_+px*.5,half_-px*.5,abs(f)); return d.x*d.y; }
void main(){ if(fall>.5){ o=style<.5?vec4(.50,.47,.44,1.):style<1.5?vec4(.62,.55,.52,1.):style<2.5?(night>.5?vec4(.45,.46,.48,1.):vec4(.70,.72,.74,1.)):style<3.5?vec4(.45,.55,.62,1.):style>4.5?vec4(.66,.63,.60,1.):night>.5?vec4(.40,.41,.43,1.):vec4(.74,.75,.76,1.); return; }
  if(FLOOR&&(shut<.5&&length(fu-.5)>.5||textureLod(shape,gp,0.).r<.0008)) discard;   // a street or a square ends where the water begins
  vec3 N=normalize(n), c=colour*(1.+rnd*.13); float wallish=FLOOR?0.:1.-smoothstep(.25,.6,N.z), glowing=0.; vec2 q=FLOOR?(fu-.5)*fs:vec2(fu.x*fs.x,high), px=max(fwidth(q),vec2(1e-5)); float fine=max(px.x,px.y);
  vec3 pane=style>4.5?hex(0x2E3338):style>3.5?hex(0x6E747A):style>2.5?hex(0x0C2A3A):hex(0x2E3338); float lamp=0.;
  if(mark<.5){} else if(mark<1.5){ vec2 k=vec2(fs.x/max(1.,floor(fs.x/.42)),.52), f=(fract(q/k-vec2(0.,.1))-.5)*k; float w=box(f,vec2(.085,.125),px)*(1.-smoothstep(.10,.26,fine))*wallish; c=mix(c,pane,w*.78); lamp=w*step(.62,h1(floor(q/k-vec2(0.,.1)))); }
  else if(mark<2.5){ vec2 k=vec2(fs.x/max(1.,floor(fs.x/.34)),.42), f=(fract(q/k)-.5)*k; float w=box(f,vec2(.12,.145),px), v=1.-smoothstep(.10,.30,fine); c=mix(c,mix(c,pane,.62),mix(.40,w,v)*wallish); lamp=w*v*wallish*step(.55,h1(floor(q/k))); }
  else if(mark<3.5){ float k=.46, f=(fract(q.y/k)-.5)*k; float w=smoothstep(.15+px.y*.5,.15-px.y*.5,abs(f)), v=1.-smoothstep(.10,.30,px.y); c=mix(c,mix(c,style>2.5?pane:hex(0x5E7C90),.72),mix(.55,w,v)*wallish); lamp=w*v*wallish*step(.7,h1(vec2(floor(q.x/.8),floor(q.y/k)))); }
  else if(mark<4.5){ float k=fs.x/max(1.,floor(fs.x/.42)), f=(fract(q.x/k)-.5)*k; float w=smoothstep(.10-px.x*.5,.10+px.x*.5,abs(f)), v=1.-smoothstep(.10,.30,px.x); c*=1.-.62*mix(.45,w,v)*wallish; }
  else if(mark<5.5){ float k=fs.x/max(1.,floor(fs.x/.5)); vec2 f=vec2((fract(q.x/k+.5)-.5)*k,(fract(q.y/.5+.5)-.5)*.5); float w=max(smoothstep(.045+px.x*.5,.045-px.x*.5,abs(f.x)),smoothstep(.035+px.y*.5,.035-px.y*.5,abs(f.y))), v=(1.-smoothstep(.05,.16,fine))*wallish; c=mix(c,hex(0x4A3424),w*v*.85); vec2 g=(fract(vec2(q.x/k,q.y/.5))-.5)*vec2(k,.5); float w2=box(g,vec2(.08,.10),px)*v; c=mix(c,pane,w2*.8); lamp=w2*step(.6,h1(floor(vec2(q.x/k,q.y/.5)))); }
  else if(mark<6.5){ float r=floor(q.y/.24); vec2 f=vec2((fract(q.x/.5+mod(r,2.)*.5)-.5)*.5,(fract(q.y/.24)-.5)*.24); float w=max(smoothstep(.235-px.x,.25,abs(f.x)),smoothstep(.105-px.y,.12,abs(f.y))), v=(1.-smoothstep(.03,.10,fine)); c*=1.-.24*w*v; c*=1.+(h1(vec2(floor(q.x/.5+mod(r,2.)*.5),r))-.5)*.16*v; }
  else if(mark<7.5){ float y=fu.y*length(fs*vec2(.5,1.)), f=fract(y/.17), w=fwidth(y)/.17; c*=1.-.26*(1.-smoothstep(.0,.35+w,f))*(1.-smoothstep(.35,1.,w)); }
  else if(mark<8.5){ vec2 k=vec2(fs.x/max(1.,floor(fs.x/.30)),.36), f=(fract(q/k)-.5)*k; float w=box(f,vec2(.09,.10),px), v=1.-smoothstep(.10,.30,fine), hot=step(.80,h1(floor(q/k))); c*=1.-.35*mix(.4,w,v)*wallish; lamp=w*v*wallish*hot; glowing=mix(.10,w*hot,v)*wallish*.9; }
  else if(mark<9.5){ float k=.22, f=fract(q.x/k); c*=1.-.24*smoothstep(.55,.8,f)*(1.-smoothstep(.4,1.,px.x/k)); }
  else if(mark<10.5) glowing=2.;
  else if(mark<11.5){ float a=fract(rnd*.5+.5+time*.05*alive), k=smoothstep(.15,.95,max(N.z*.6+.45,0.)); c=style>4.5?vec3(.72):style>3.5?vec3(.80):style>2.5?hex(0x5FC3F0):style<1.5?vec3(.80,.76,.70):vec3(.72); c*=.62+.5*max(dot(N,sun),0.); o=vec4(pow(c,vec3(1./2.2)),k*.46*(1.-a)*smoothstep(0.,.12,a)); return; }
  else if(mark<12.5){ float f=sin((q.x+rnd*3.)*8.6)*.5+.5; c*=1.-.24*f*(1.-smoothstep(.18,.5,px.x)); }
  else if(mark<13.5){ c=style<.5?hex(0x6C9A95):style<1.5?hex(0x5FA7A4):style<2.5?(night>.5?hex(0x3C5F74):hex(0xA9C8D6)):style<3.5?hex(0x0F4256):style>4.5?hex(0x8FB0B4):night>.5?hex(0x0B0D10):hex(0xC6C9C6); }
  else if(mark>14.5){ c=mix(c,vec3(.75,.88,.92),.35*smoothstep(.2,1.,N.z)); vec2 f=abs(fract(q/.6)-.5); c*=1.-.30*smoothstep(.40,.5,max(f.x,f.y))*(1.-smoothstep(.12,.4,fine)); }
  // the edges of every face, in ink: one pixel, and nothing where the face itself is only a few pixels wide
  vec2 e=min(fu,1.-fu)/max(fwidth(fu),vec2(1e-5)), side=1./max(fwidth(fu),vec2(1e-5)); float edge=FLOOR?0.:max((1.-smoothstep(.4,1.4,e.x))*smoothstep(5.,14.,side.x),(1.-smoothstep(.4,1.4,e.y))*smoothstep(4.,11.,side.y));
  float lam=max(dot(N,sun),0.), foot=FLOOR?1.:mix(.62,1.,smoothstep(-.1,1.1,high)), sky=(.66+.34*N.z)*foot, sh=mix(.30,1.,lit), lum=dot(c,vec3(.30,.55,.15));
  if(style<.5){ c=mix(c,lum*vec3(1.16,.96,.66),.30); if(glowing<1.5) c*=vec3(1.07,.99,.84)*1.34*lam*sh+vec3(.44,.47,.56)*1.12*sky; c=c/(1.+max(dot(c,vec3(.33))-.46,0.)*.62); c=mix(c,hex(0x1D140B),edge*.58); }
  else if(style<1.5){ c=mix(c,lum*vec3(1.22,1.02,.74),.30); c=mix(c,vec3(.80,.66,.46),.10); if(!FLOOR) c=mix(c,hex(0xF0DDB8),.34*(1.-smoothstep(0.,.9,high))); if(glowing<1.5) c*=vec3(1.16,1.07,.93)*1.20*lam*sh+vec3(.56,.48,.49)*.84*sky; c=c/(1.+max(dot(c,vec3(.33))-.62,0.)*.8); c=mix(c,hex(0x4A3320),edge*.34); }
  else if(style<2.5){ bool dk=night>.5; c=dk?mix(FLOOR?vec3(.030,.034,.038):vec3(.30,.32,.34),c,FLOOR?.10:.16):mix(vec3(.90,.90,.88),c,FLOOR?.10:.20); c*=(dk?.34:.50)+(dk?1.15:.66)*lam*mix(.7,1.,lit)*foot; if(!FLOOR) c=mix(c,dk?hex(0xB9C2C8):hex(0x2B2F33),edge*(dk?.75:.62)); if(glowing>1.5) c=hex(0xC0392B); }
  else if(style>4.5&&style<5.5){ c=mix(hex(0xF5EFE1),c,FLOOR?.20:.30); c=mix(c,hex(0x8D959E),.55*(1.-smoothstep(.30,.42,lam*sh))*(FLOOR?0.:1.)); c=mix(c,hex(0x2B2320),edge*.92); if(glowing>1.5) c=hex(0xA8442F); }
  else if(style>5.5&&style<6.5){ c=mix(hex(0xDCC48C),c,FLOOR?.10:.14); c*=.80+.30*lam*sh; c=mix(c,hex(0x1F2428),edge*.85); if(glowing>1.5) c=hex(0xA23468); }
  else if(style>6.5){ c=mix(c,hex(0xC9A46B),FLOOR?.15:.35); c*=(.55+.75*lam*sh)*foot+.22*sky; c=mix(c,hex(0x3A2D1C),edge*.6); if(glowing>1.5) c=hex(0xA8442F); }
  else if(style>3.5){ bool dk=night>.5; c=dk?mix(FLOOR?vec3(.026,.029,.033):vec3(.25,.27,.29),c,.05):mix(vec3(.93,.93,.92),c,FLOOR?.04:.07); c*=(dk?.24:.46)+(dk?1.45:.74)*lam*mix(.6,1.,lit)*foot; if(!FLOOR) c=mix(c,dk?hex(0xD8DAD8):hex(0x7C8288),edge*(dk?.30:.34)); c+=vec3(.80,.81,.80)*lamp*(dk?.7:.0)*(1.-step(1.5,glowing)); if(glowing>1.5) c=dk?vec3(.9):hex(0x23272B); }
  else { vec3 hue=mix(hex(0x2AA7E0),c/max(max(c.r,max(c.g,c.b)),.05),.15); c=FLOOR?mix(hex(0x0A1F2E),c*.30,.35)*(.45+1.1*lam):(hex(0x0E3550)*.6+hue*.52)*(.30+1.35*lam)*foot; if(!FLOOR) c+=hue*(edge*.95+.10*pow(1.-abs(N.z),2.)); else c+=hue*.05; c+=mix(hex(0xFFC36B),hex(0x8FE6FF),step(.5,h1(floor(q*2.)+7.)))*lamp*.9; if(mark>12.5&&mark<13.5) c+=hex(0x2AA7E0)*.25; if(mark>13.5&&mark<14.5) c+=hex(0x2AA7E0)*.16; if(glowing>1.5) c=colour*1.7; }
  if(style<2.5&&glowing>.0&&glowing<1.5) c+=hex(0xFFA94D)*lamp*glowing*(style<1.5?1.:.4); if(style<1.5&&glowing>1.5) c=colour*1.25;
  o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;

type Give = Record<string, WebGLTexture | number | readonly number[] | Float32Array>;
/** the shapes: a block, a block cut across six times (for a roof that curves), a round one, and a sheet that lies on the ground */
function shapes(): Record<keyof Parts, { v: number[]; ix: number[] }> {
  const block = (n: number) => { const v: number[] = [], ix: number[] = []; for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let j = 0; j <= n; j += 1) for (const a of [0, 1]) { const s = (a - 0.5), x = nx ? nx * 0.5 : -ny * s, y = ny ? ny * 0.5 : nx * s; v.push(x, y, j / n, nx, ny, 0, a, j / n); if (j && a) { const k = v.length / 8 - 1; ix.push(k - 3, k - 2, k, k - 3, k, k - 1); } } const k = v.length / 8; for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) v.push(x - 0.5, y - 0.5, 1, 0, 0, 1, x, y); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); return { v, ix }; };
  const round = () => { const v: number[] = [], ix: number[] = [], N = 14, M = 6; for (let j = 0; j <= M; j += 1) for (let i = 0; i <= N; i += 1) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); v.push(c * 0.5, s * 0.5, j / M, c, s, -1, i / N, j / M); if (i && j) { const k = v.length / 8 - 1; ix.push(k - N - 2, k - N - 1, k, k - N - 2, k, k - 1); } } const k = v.length / 8; v.push(0, 0, 1, 0, 0, 1, 0.5, 0.5); for (let i = 0; i <= N; i += 1) { const a = i / N * Math.PI * 2, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5; v.push(c, s, 1, 0, 0, 1, c + 0.5, s + 0.5); if (i) ix.push(k, k + i, k + i + 1); } return { v, ix }; };
  const sheet = () => { const v: number[] = [], ix: number[] = [], N = 5; for (let j = 0; j <= N; j += 1) for (let i = 0; i <= N; i += 1) { v.push(i / N - 0.5, j / N - 0.5, 0, 0, 0, 1, i / N, j / N); if (i && j) { const k = v.length / 8 - 1; ix.push(k - N - 2, k - N - 1, k, k - N - 2, k, k - 1); } } return { v, ix }; };
  return { flat: block(1), bent: block(6), round: round(), floor: sheet(), air: round() };
}
interface Batch { vao: WebGLVertexArrayObject; data: WebGLBuffer; tris: number; count: number }
interface Hand { gl: WebGL2RenderingContext; begin(k: string, v: string, f: string): void; made(k: string): boolean; use(k: string, map: Give): void }
export class Models {
  private B: Record<keyof Parts, Batch>; private asked = new Set<number>();
  constructor(private hand: Hand) {
    const gl = hand.gl, S = shapes(); this.B = {} as Record<keyof Parts, Batch>;
    for (const k of Object.keys(S) as (keyof Parts)[]) { const vao = gl.createVertexArray()!; gl.bindVertexArray(vao); const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(S[k].v), gl.STATIC_DRAW); [[3, 0], [3, 12], [2, 24]].forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, at); }); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(S[k].ix), gl.STATIC_DRAW);
      const data = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, data); [4, 4, 4, 4, 1, 3].reduce((at, n, i) => { gl.enableVertexAttribArray(i + 3); gl.vertexAttribPointer(i + 3, n, gl.FLOAT, false, STRIDE * 4, at); gl.vertexAttribDivisor(i + 3, 1); return at + n * 4; }, 0); gl.bindVertexArray(null); this.B[k] = { vao, data, tris: S[k].ix.length, count: 0 }; }
  }
  set(parts: Packed): void { const gl = this.hand.gl; for (const k of Object.keys(this.B) as (keyof Parts)[]) { const b = this.B[k]; gl.bindBuffer(gl.ARRAY_BUFFER, b.data); gl.bufferData(gl.ARRAY_BUFFER, parts[k], gl.DYNAMIC_DRAW); b.count = parts[k].length / STRIDE; } gl.bindBuffer(gl.ARRAY_BUFFER, null); }
  get count(): number { return Object.values(this.B).reduce((n, b) => n + b.count, 0); }
  /** Over the land just drawn. False: its programs are still being made. */
  draw(style: number, give: Give): boolean {
    if (!this.count) return true; const { gl } = this.hand, up = `parts${style}`, down = `floor${style}`; if (!this.asked.has(style)) { this.asked.add(style); this.hand.begin(up, VERT, FRAG(style, false)); this.hand.begin(down, FLOOR, FRAG(style, true)); }
    const ready = [up, down].map((k) => this.hand.made(k)).every(Boolean); if (!ready) return false; const each = (k: keyof Parts) => { const b = this.B[k]; if (!b.count) return; gl.bindVertexArray(b.vao); gl.drawElementsInstanced(gl.TRIANGLES, b.tris, gl.UNSIGNED_SHORT, 0, b.count); };
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.polygonOffset(-3, -40); this.hand.use(down, { ...give, fall: 0 }); each('floor');
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE); gl.polygonOffset(-6, -80); this.hand.use(up, { ...give, fall: 1 }); each('flat'); each('bent'); each('round'); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true);
    this.hand.use(up, { ...give, fall: 0 }); each('flat'); each('bent'); each('round');
    if (this.B.air.count) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); each('air'); gl.depthMask(true); gl.disable(gl.BLEND); } gl.depthFunc(gl.LESS); gl.bindVertexArray(null); return true;
  }
}
