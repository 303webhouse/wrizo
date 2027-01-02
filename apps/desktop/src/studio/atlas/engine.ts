// THE MAP, DRAWN AGAIN (Fable, Dec 30, 2026; Nick: "make the maps look more precise and beautiful"). One picture for drawing and for looking: whatever she does to the land is painted, finished, in the same moment.
// Raw WebGL2, no package. Every line here is written for Wrizo: no code was taken from anybody. Ideas only: relief shading with open valleys (Jenny 2021, Imhof), standing hills in a flat map (Patterson), gullies as stripes that run down the slope.
import { GH, ONE, sameSheet, type Sheet } from './measure';
import { Models } from './models';
import { Forest, WOODS } from './forest';
import { NOISE } from './noise';
import { UNIT, type Packed } from './kit';
import { HEXES, INKWASH, SEACHART, HEXLAND } from './papers';

export const STYLES = ['arbor', 'nomad', 'machina', 'flux', 'fugue', 'inkwash', 'seachart', 'hexland'] as const;
export interface Camera { x: number; y: number; zoom: number; tilt: number; turn: number }
export interface Pad { l: number; r: number; t: number; b: number }
type Give = Record<string, WebGLTexture | number | readonly number[] | Float32Array>;
type Rect = [number, number, number, number];

const QUAD = `#version 300 es
out vec2 uv; void main(){ vec2 q=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); uv=q; gl_Position=vec4(q*2.-1.,0.,1.); }`;

// 1. THE SHAPE: her heights, smoothed; a hand's wobble on every edge; hills; ranges; and gullies that run down each slope and branch
const SHAPE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 uv; out vec4 o; uniform sampler2D land,lines,towns; uniform vec2 gs,K,org; uniform float seed,rough,gully; float calm=0.;   // K: the sheet's width and height; org: its south-west corner (measure.ts)
${NOISE}
vec4 spline(vec2 u){ vec2 x=u*gs-.5, f=fract(x); x-=f; vec2 f2=f*f,f3=f2*f, w0=(1.-3.*f+3.*f2-f3)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3; vec2 s0=w0+w1,s1=w2+w3, p0=(x-.5+w1/s0+0.)/gs+vec2(0.), p1=(x+1.5+w3/s1)/gs;
  return (texture(land,vec2(p0.x,p0.y))*s0.x+texture(land,vec2(p1.x,p0.y))*s1.x)*s0.y+(texture(land,vec2(p0.x,p1.y))*s0.x+texture(land,vec2(p1.x,p1.y))*s1.x)*s1.y; }
vec4 painted(vec2 p){ vec2 w=vec2(fbm(p*4.5+11.,3),fbm(p*4.5+47.,3))*.030+vec2(fbm(p*19.+5.,3),fbm(p*19.+71.,3))*.0110+vec2(gn(p*64.+3.),gn(p*64.+37.))*.0026; return spline((p+w*rough-org)/K); }
float rise(vec2 p,out vec4 b){ b=painted(p); float h=b.r, m=smoothstep(.13,.46,h);
  h+=fbm(p*30.,3)*.020*rough*(1.-smoothstep(.0,.12,abs(h)));
  h+=((fbm(p*6.5+3.,4)*1.05+.24)*.074+max(fbm(p*15.+21.,3),0.)*.050)*smoothstep(.012,.085,h)*(1.-m*.6);
  h+=m*(ridged(p*7.4+2.,5)-.40)*.46*smoothstep(.1,.8,h+.25);
  // under a town the broad rise and fall of the land stays, and only the small bumps and gullies go
  if(calm>.001&&h>0.&&b.r>0.) h=mix(h,max(b.r+((fbm(p*6.5+3.,2)*.9+.24)*.074+.008)*smoothstep(.012,.085,b.r)*(1.-m*.6),.014),calm); return h; }
// one set of stripes: each cell lays its own, all of them run along 'side'; where two cells disagree a gully forks. Value and slope.
vec3 stripes(vec2 p,vec2 side){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); vec3 s=vec3(0.); float n=0.; 
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 r=vec2(x,y)+.5+(h2(i+ivec2(x,y))-.5)*.9-f; float k=max(0.,1.-dot(r,r)*.62); k*=k*k; float a=dot(r,side)*6.2831853; s+=k*vec3(cos(a),sin(a)*side*6.2831853); n+=k; }
  return s/max(n,1e-4); }
void main(){ vec2 p=uv*K+org; vec4 b,t; calm=smoothstep(0.,.95,texture(towns,uv).r)*.86; float e=.0016, h=rise(p,b), hx=rise(p+vec2(e,0.),t), hy=rise(p+vec2(0.,e),t); vec2 s=vec2(hx-h,hy-h)/e; float cut=0.;
  float on=smoothstep(.055,.25,h)*gully*(1.-calm); float fr=17., am=.058;
  for(int k=0;k<5;k++){ float l=length(s); vec2 side=vec2(-s.y,s.x)/max(l,1e-3); vec3 g=stripes(p*fr+float(k)*13.7,side); float a=am*on*smoothstep(.05,1.3,l); h+=a*(g.x*.72-.10); s+=a*fr*g.yz*.72; cut+=a*g.x; fr*=2.03; am*=.47; }
  float river=textureLod(lines,uv,2.5).r;
  // a river runs in a valley: the hills beside it sink towards the land's own broad rise, and its bed lies a little under that (it was a trench cut half the height of the land)
  float dale=0.; for(int i=0;i<6;i++){ float a=float(i)*1.0472; dale+=textureLod(lines,uv+vec2(cos(a),sin(a))*.013/K,4.4).r; } dale=smoothstep(.02,.52,dale+river*.8); float low=max(b.r*.80,.010);
  h=mix(h,min(h,mix(h,low,.82)),dale*smoothstep(0.,.03,h)); h=mix(h,min(h,max(.008,h-.022)),clamp(river*1.7,0.,1.)*smoothstep(0.,.03,h));
  float bare=1.-smoothstep(.05,.45,calm); o=vec4(h,b.g*bare,cut*12.*bare,b.b*bare); }`;

// 2. HOW FAR EVERYTHING IS FROM THE SHORE (jump flooding: each point asks its neighbours whether they know a nearer shore)
const SEEDJ = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o; uniform sampler2D shape; uniform vec2 ts;
void main(){ float c=step(0.,textureLod(shape,uv,0.).r); float d=0.; vec2 e=1./ts; d+=abs(c-step(0.,textureLod(shape,uv+vec2(e.x,0.),0.).r)); d+=abs(c-step(0.,textureLod(shape,uv+vec2(0.,e.y),0.).r)); d+=abs(c-step(0.,textureLod(shape,uv-vec2(e.x,0.),0.).r)); d+=abs(c-step(0.,textureLod(shape,uv-vec2(0.,e.y),0.).r)); o=d>.5?vec4(uv,0.,1.):vec4(-9.,-9.,0.,1.); }`;
const FLOOD = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o; uniform sampler2D was; uniform vec2 ts,K; uniform float hop;
void main(){ vec2 best=vec2(-9.); float bd=1e9; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 q=textureLod(was,uv+vec2(x,y)*hop/ts,0.).xy; vec2 d=(q-uv)*K; float l=dot(d,d); if(l<bd){bd=l;best=q;} } o=vec4(best,0.,1.); }`;

// 3. THE LIGHT: what stands in the sun's way, how open each place lies to the sky, and the distance to the shore
const LIGHT = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o; uniform sampler2D shape,near; uniform vec3 sun; uniform float zs; uniform vec2 K;
float H(vec2 u){ return max(textureLod(shape,u,0.).r,0.); }
void main(){ float h=textureLod(shape,uv,0.).r, z=max(h,0.)*zs, sh=1., t=.0025; vec2 dir=normalize(sun.xy); float rise=sun.z/length(sun.xy);
  for(int i=0;i<30;i++){ vec2 q=uv+dir*t/K; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) break; float gap=z+rise*t-H(q)*zs; sh=min(sh,.5+gap*9./(t+.010)); t*=1.145; if(sh<=0.) break; }
  float ao=0.; for(int l=2;l<7;l++){ float m=max(textureLod(shape,uv,float(l)).r,0.); ao+=max(m-max(h,0.),0.)*(l<4?2.6:1.5); }
  vec2 q=textureLod(near,uv,0.).xy; float d=q.x<-1.?.2:min(length((q-uv)*K),.2); o=vec4(clamp(sh,0.,1.),exp(-ao*2.2),h>0.?d:-d,1.); }`;

// THE HEX MAP STANDS IN HEXAGONS OF ITS OWN (Fable, Dec 31: "let the edge follow the side"): each a prism, drawn over the flat board, so that a wood or a cliff ends along a side and not in a saw along the land's mesh
const PRISMS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; out vec2 uv; out float side; out vec3 wp; uniform sampler2D shape; uniform mat4 mvp; uniform float up; uniform vec2 K,org,begin;   // begin: the first column and row of hexagons (they are counted from the first plot's top left, so none moves when land is added)
${HEXES}
void main(){ int cols=int(K.x*1000./HW)+3, i=gl_InstanceID, v=gl_VertexID, k; float row=begin.y+float(i/cols); vec2 m=vec2((begin.x+float(i%cols))*HW+mod(row,2.)*HW*.5,row*HR), o=vec2(0.); float top=1.;
  if(v<18){ int j=v%3; k=v/3+(j==2?1:0); if(j>0) o=vec2(cos(1.0471976*float(k)-1.5707963),sin(1.0471976*float(k)-1.5707963))*HS; }
  else { int w=v-18, j=w%6, q=j==0?0:j==1?1:j==2?2:j==3?2:j==4?1:3; k=w/6+q%2; top=q<2?1.:0.; o=vec2(cos(1.0471976*float(k)-1.5707963),sin(1.0471976*float(k)-1.5707963))*HS; }
  vec2 s=m+o, p=clamp(vec2(s.x*.001,1.-s.y*.001),org+.018,org+K-.018), mid=clamp(vec2(m.x*.001,1.-m.y*.001),org+.001,org+K-.001), in_=p-org;
  float z=level(textureLod(shape,(mid-org)/K,5.).r)*up*smoothstep(.026,.060,min(min(in_.x,K.x-in_.x),min(in_.y,K.y-in_.y)))*top;
  uv=((v<18?p:mix(p,mid,.03))-org)/K; side=0.; wp=vec3(in_-K*.5,z); gl_Position=mvp*vec4(wp,1.); }`;

// 4. THE MAP
const VERT = `#version 300 es
precision highp float; precision highp sampler2D; layout(location=0) in vec3 at; out vec2 uv; out float side; out vec3 wp; uniform sampler2D shape; uniform mat4 mvp; uniform float up,floorz,hexed; uniform vec2 K;
void main(){ uv=at.xy; side=at.z; vec2 q=min(uv,1.-uv)*K; float h=max(textureLod(shape,uv,0.).r,0.)*up*smoothstep(.026,.060,min(q.x,q.y))*(1.-hexed); float z=at.z>1.5?floorz:h; wp=vec3((uv-.5)*K,z); gl_Position=mvp*vec4(wp,1.); }`;
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec2 uv; in float side; in vec3 wp; out vec4 o; uniform sampler2D shape,light,lines; uniform vec2 ts; uniform vec3 sun; uniform float zs,seed,night,frame,time,alive,grown,up; uniform vec3 rose; uniform vec2 K,org;
${NOISE}
vec3 hex(int c){ vec3 v=vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.; return pow(v,vec3(2.2)); }
float H(vec2 u){ return textureLod(shape,u,0.).r; }
float line(float v,float w){ return 1.-smoothstep(w*.5,w*.5+1.,abs(v)/max(fwidth(v),1e-6)); }
float shore(float h,float w){ return 1.-smoothstep(w*.5,w*.5+1.,abs(h)/max(length(vec2(dFdx(h),dFdy(h))),1e-6)); }
float soft(vec2 u,float l){ return textureLod(shape,u,l).r; }
// trees from above: small domes, each with its own size and tint. xy lean, z height, w which
vec4 trees(vec2 p,float dens,float f){ p*=f; ivec2 i=ivec2(floor(p)); vec2 q=fract(p); vec4 r=vec4(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 a=h2(i+ivec2(x,y)), b=h2(i+ivec2(x+311,y-97)); if(a.x>dens) continue; vec2 c=vec2(x,y)+.5+(b-.5)*.9-q; float R=.42+.30*a.y, v=1.-dot(c,c)/(R*R); if(v>r.z) r=vec4(-c/R,v,b.x); } return r; }
// the shade that trees standing here lay on the ground, and the dark under each of them: one look round, three questions (a program of its own size matters: a Windows driver reads it line by line before the map can stand)
float fallen(vec2 p,float dens,float f){ vec2 q=p*f; ivec2 i=ivec2(floor(q+sun.xy*.55)); float v=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 k=i+ivec2(x,y); vec2 a=h2(k); if(a.x>dens) continue; vec2 b=h2(k+ivec2(311,-97)), c=q-(vec2(k)+.5+(b-.5)*.9), c1=c+sun.xy*.45, c2=c+sun.xy*1.05; float R=.42+.30*a.y; R*=R; v=max(v,max(smoothstep(0.,.5,1.-dot(c,c)/R),max(smoothstep(0.,.18,1.-dot(c1,c1)/R),smoothstep(.10,.30,1.-dot(c2,c2)/R)))); } return v; }
// near by, the same wood with smaller trees, so that a house and a tree beside it are of one world
float pix=.001; vec4 wood(vec2 p,float dens,float f,float off){ float k=smoothstep(.00100,.00066,pix); vec4 r=vec4(0.); if(k<1.) r+=trees(p+sun.xy*off/f,dens,f)*(1.-k); if(k>0.) r+=trees(p+sun.xy*off/f/1.9,dens,f*1.9)*k; r.z-=grown*1.05; return r; }`;
const ARBOR = `
vec3 arbor(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ float d=L.b, e=clamp(h,0.,1.), g=fbm(p*14.,4), fine=fbm(p*70.,3), lam=max(dot(n,sun),0.); vec3 c;
  if(h>0.){ float t=e+g*.055+gn(p*5.+9.)*.030; c=mix(hex(0x87975C),hex(0xA3AC74),smoothstep(.0,.09,t)); c=mix(c,hex(0xC9BD84),smoothstep(.095,.21,t)); c=mix(c,hex(0xAB8B5C),smoothstep(.21,.38,t)); c=mix(c,hex(0x776049),smoothstep(.36,.60,t)); c=mix(c,hex(0xF1E8D4),smoothstep(.60,.80,t+n.z*.10-.05));
    c=mix(c,hex(0x816A50),smoothstep(.12,.42,1.-n.z)*.55*(1.-smoothstep(.62,.8,e))); c*=1.+fine*.10; c=mix(c,hex(0x7F9A55),clamp(-S.b,0.,1.)*.45*(1.-smoothstep(.15,.4,e)));
    c=mix(c,hex(0xE2CF9C),(1.-smoothstep(.0,.0075,d))*.75);
    if(S.a>.05){ float m=smoothstep(.15,.6,S.a+g*.4); float w=smoothstep(.15,.5,sin(p.y*560.+gn(p*40.)*4.)*.5+.5-.35+gn(p*vec2(30.,90.))*.5); c=mix(c,mix(hex(0x7F9A7C),hex(0x4F7468),w),m*.85); }
    float cover=smoothstep(.12,.75,S.g+g*.35)*(1.-smoothstep(.15,.34,1.-n.z)); vec4 tr=wood(p,cover*1.05,150.,0.), ts2=wood(p,cover*1.05,150.,.51); if(ts2.z>.0&&tr.z<=0.) c*=.62; if(cover>.02){ c*=1.-.22*cover; }
    if(tr.z>0.){ vec3 tn=normalize(vec3(tr.xy*.9+n.xy*.6,.75)); float tl=max(dot(tn,sun),0.); c=mix(hex(0x3E4C27),hex(0x75803F),tr.w*.8+g*.4)*(.44+.98*tl); }
    vec3 lit=vec3(1.07,.99,.84)*1.18*lam*mix(.26,1.,L.r)+vec3(.40,.45,.56)*.86*L.g; c*=lit; c*=1.+.38*clamp(S.b,-.6,.8); c=c/(1.+max(dot(c,vec3(.33))-.42,0.)*.62);
    c=mix(c,hex(0x6C9A95)*(.75+.5*lam),smoothstep(.35,.65,ln.r)); c=mix(c,hex(0x241A10),smoothstep(.10,.35,ln.r)*(1.-smoothstep(.35,.6,ln.r))*.55); }
  else { float t=smoothstep(0.,.5,-h); c=mix(hex(0x6F9C96),hex(0x416C6F),smoothstep(0.,.05,-d)); c=mix(c,hex(0x22474F),t*.9); c*=1.+fbm(p*vec2(9.,22.),4)*.16; float r=0.; for(int k=1;k<5;k++){ float a=float(k)*.0088+.0012*float(k*k)*.35+sin(time*.9-float(k)*1.3+gn(p*4.)*5.)*.0011*alive; r+=line(-d-a-gn(p*26.)*.0016,1.1)*(1.-float(k)*.2); } c=mix(c,hex(0xB9D0C4),r*.55); c=mix(c,hex(0x8FB0A6),exp(d*70.)*.40); c*=mix(.80,1.,L.r); }
  c=mix(c,hex(0x1D140B),shore(h,1.5)*.88); c=mix(c,hex(0x3A2413),smoothstep(.4,.7,ln.g)*.0); float rd=ln.g; c=mix(c,hex(0x2C1A0E),smoothstep(.25,.55,rd)*.92*step(0.,h)); c=mix(c,hex(0x7A2B1C),smoothstep(.45,.75,ln.b)*.85*step(0.,h));
  float fib=gn(p*vec2(420.,60.))*gn(p*vec2(60.,420.)); c*=1.+fib*.10+gn(p*3.)*.05; float f1=abs(fract(p.x/.4+.5)-.5)*.4, f2=abs(fract(p.y)-.5); c*=1.-.10*exp(-f1*420.)-.10*exp(-f2*420.)+.07*exp(-abs(f1-.0032)*520.)+.07*exp(-abs(f2-.0032)*520.);
  return c; }`;
const NOMAD = `
vec3 nomad(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ float d=L.b, g=fbm(p*8.,4), gr=h2(ivec2(p*(pix<.00034?7600.:1900.))).x; vec3 c=hex(0xF4E6C9), dark=hex(0xDCC59C); vec3 m=n; float w;
  if(h>0.){ float e=clamp(h,0.,1.); c=mix(c,hex(0xFBF1DD),smoothstep(.2,.7,e)); c=mix(c,hex(0xE9D3AC),smoothstep(.10,.45,1.-n.z)*.5); float calm=(1.-smoothstep(.03,.20,1.-n.z))*smoothstep(.006,.03,d); float ph=dot(p,vec2(.36,.93))*620.+fbm(p*7.,3)*26.; m.xy+=vec2(.36,.93)*cos(ph)*.085*calm;
    float cover=smoothstep(.12,.75,S.g+g*.35)*(1.-smoothstep(.15,.34,1.-n.z)); vec4 tr=wood(p,cover*.95,120.,0.), t2=wood(p,cover*.95,120.,.74); if(tr.z>0.){ m=normalize(vec3(tr.xy*.95,.6)); c=mix(hex(0xC9BE92),hex(0xDCCFA4),tr.w); } else if(t2.z>0.) c*=.74;
    if(S.a>.05){ float q=smoothstep(.15,.6,S.a+g*.4); m.y+=q*cos(p.y*760.+gn(p*30.)*5.)*.20; c=mix(c,dark,q*.45); } }
  else { c=mix(hex(0xEEDCB9),hex(0xE6D1A9),smoothstep(0.,.5,-h)); float ring=-d; float f=500.; if(ring<.105){ m.xy+=normalize(vec2(dFdx(d),dFdy(d))+1e-7)*0.; float a=cos(ring*f*1.); vec2 e=vec2(.0012,0.); vec2 gd=vec2(textureLod(light,uv+e/K,0.).b-textureLod(light,uv-e/K,0.).b,textureLod(light,uv+e.yx/K,0.).b-textureLod(light,uv-e.yx/K,0.).b); gd/=max(length(gd),1e-5); m.xy+=gd*a*.46*smoothstep(0.,.004,ring); } else m.y+=cos((p.y)*f)*.40; m.xy+=vec2(gn(p*200.),gn(p*200.+9.))*.05; }
  float rv=ln.r; if(rv>.02&&h>0.){ vec2 e=vec2(1.6/ts.x,0.), f=vec2(0.,1.6/ts.y); vec2 gl=vec2(textureLod(lines,uv+e,1.).r-textureLod(lines,uv-e,1.).r,textureLod(lines,uv+f,1.).r-textureLod(lines,uv-f,1.).r); m.xy+=gl*1.5; c=mix(c,hex(0xCDB083),smoothstep(.4,.7,rv)); }
  float rd=ln.g; if(rd>.02&&h>0.){ c=mix(c,hex(0x8A6438),smoothstep(.25,.55,rd)*.85); } c=mix(c,hex(0xB5553A),smoothstep(.45,.75,ln.b)*.75*step(0.,h));
  m=normalize(m); float lam=max(dot(m,sun),0.); float sh=mix(.30,1.,L.r); c*=1.+(gr-.5)*.11+g*.04; c*=vec3(1.16,1.07,.93)*1.16*lam*sh+vec3(.56,.48,.49)*.80*L.g; c=c/(1.+max(dot(c,vec3(.33))-.62,0.)*.8); c*=1.+.22*clamp(S.b,-.6,.8); c*=1.-.22*(1.-smoothstep(0.,.0035,abs(d))); float sp=h2(ivec2(p*1500.)+5).y; c+=step(.9965,sp)*.35*lam*sh*smoothstep(.00030,.00055,pix); return c; }`;
const MACHINA = `
vec3 machina(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ float d=L.b, lam=max(dot(n,sun),0.); bool dk=night>.5; vec3 land0=dk?hex(0x1E2124):hex(0xF6F6F3), land1=dk?hex(0x34393D):hex(0xD9DAD6), sea=dk?hex(0x14181B):hex(0xDDE6EA), sea2=dk?hex(0x0E1113):hex(0xC4D3DA), ink=dk?hex(0xB9C2C8):hex(0x2B2F33), blue=dk?hex(0x5E8CA6):hex(0x5B87A0); vec3 c;
  if(h>0.){ float e=clamp(h,0.,1.); c=mix(land0,land1,smoothstep(.05,.7,e)); c*=mix(1.,(.50+.86*lam)*mix(.72,1.,L.r)*mix(.80,1.,L.g),dk?.85:.80); float q=max(soft(uv,3.1),0.)*28., up1=smoothstep(.1,.45,q); float a=up1*line(fract(q-.5)-.5,.9)*(1.-smoothstep(.34,.9,fwidth(q))), b=up1*line(fract(q/5.-.5)-.5,1.6)*(1.-smoothstep(.34,.9,fwidth(q/5.))); float st=1.-smoothstep(.35,.8,1.-n.z)*.45; c=mix(c,ink,a*.30*st); c=mix(c,ink,b*.60*st);
    float cover=smoothstep(.12,.75,S.g+fbm(p*8.,3)*.35)*(1.-smoothstep(.15,.34,1.-n.z)); vec4 tr=wood(p,cover*.9,120.,0.); if(tr.z>.30) c=mix(c,dk?hex(0x6E8F6A):hex(0x6C8A63),.62); if(S.a>.15) c=mix(c,blue,step(.62,sin(p.y*620.)*.5+.5)*step(.0,sin(p.x*160.+floor(p.y*98.7)*2.1))*.6); }
  else { c=mix(sea,sea2,smoothstep(0.,.5,-h)); float q=-soft(uv,3.6)*8.; c=mix(c,blue,line(fract(q-.5)-.5,.9)*.34*(1.-smoothstep(.3,.8,fwidth(q)))); for(int k=1;k<4;k++) c=mix(c,blue,line(-d-float(k)*.0075,.9)*(.42-.1*float(k))); }
  vec2 gp=p*8.; float gl=max(line(fract(gp.x-.5)-.5,.8),line(fract(gp.y-.5)-.5,.8)); c=mix(c,ink,gl*.10); c=mix(c,ink,shore(h,1.6)*.95); c=mix(c,blue,smoothstep(.35,.65,ln.r)*step(0.,h)); c=mix(c,ink,smoothstep(.25,.55,ln.g)*.9*step(0.,h)); c=mix(c,hex(0xC0392B),smoothstep(.45,.75,ln.b)*.85*step(0.,h)); return c; }`;
const FLUX = `
vec3 flux(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ float d=L.b, lam=max(dot(n,sun),0.); vec3 c, cy=hex(0x2AA7E0), hi=hex(0xA9ECFF), vi=hex(0xB06CFF); 
  if(h>0.){ float e=clamp(h,0.,1.); c=mix(hex(0x0C1F2E),hex(0x123A52),smoothstep(.0,.5,e)); c*=.40+1.15*lam*mix(.45,1.,L.r); c=mix(c,hex(0x12415A),smoothstep(.35,.8,1.-n.z)*.7); float q=max(soft(uv,2.8),0.)*22.; float w=max(fwidth(q),1e-5), up1=smoothstep(.1,.45,q); float f=abs(fract(q-.5)-.5); float a=up1*(1.-smoothstep(.4,1.4,f/w))*(1.-smoothstep(.30,.9,w)), gl=up1*exp(-f/w*.55)*(1.-smoothstep(.2,.7,w)); vec3 lc=mix(cy,vi,smoothstep(.25,.70,e)); lc=mix(lc,hi,smoothstep(.65,.95,e)); c+=lc*(a*.95+gl*.24); c+=lc*pow(1.-n.z,1.2)*.20; vec4 tr=wood(p,smoothstep(.12,.75,S.g+fbm(p*8.,3)*.35)*.62,110.,0.); if(tr.z>.62) c+=hex(0x7FF0CB)*.62; }
  else { c=mix(hex(0x0B1B2A),hex(0x08131D),smoothstep(0.,.5,-h)); vec2 g=p*24.; float gl=max(line(fract(g.x-.5)-.5,.8),line(fract(g.y-.5)-.5,.8)); c+=cy*gl*.13; float r=-d; c+=cy*exp(-r*46.)*.34; for(int k=1;k<5;k++) c+=cy*line(r-float(k)*.0105-sin(time*.6+float(k))*.0006,1.)*(.42-.09*float(k)); }
  c+=hi*shore(h,1.7)*1.1+cy*exp(-abs(d)*260.)*.45; c+=hex(0x7FD8F5)*smoothstep(.35,.65,ln.r)*step(0.,h)*1.1; c+=hex(0xFFB65C)*smoothstep(.25,.55,ln.g)*step(0.,h)*.9; c+=hex(0xFF5C8A)*smoothstep(.45,.75,ln.b)*step(0.,h)*.8; float sc=fract(time*.07)*1.3-.15; c+=cy*exp(-abs(uv.x-sc)*56.25*K.x)*.22; return c; }`;
const FUGUE = `
// one white land under one light: no colour, no line of ink, no frame. A road is a thin line, a border a broken one, water is the room's own tone
vec3 fugue(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ float d=L.b, lam=max(dot(n,sun),0.); bool dk=night>.5; float s=lam/max(sun.z,.30)*mix(.34,1.,L.r)*mix(.66,1.,L.g); vec3 sea=dk?hex(0x090A0C):hex(0xCBCDCA), mark=dk?hex(0x8B9299):hex(0x5E656B), c;
  if(h>0.){ float b0=clamp(.5+.5*dot(n,normalize(vec3(.62,-.50,.60))),0.,1.); b0*=b0; c=dk?mix(mix(mix(hex(0x0A0C0F),hex(0x2A3037),b0),hex(0x2C3138),smoothstep(.0,1.,s)),hex(0xE2E4E2),smoothstep(1.02,1.62,s)):mix(mix(hex(0x737A81),hex(0xC3C7C9),b0),hex(0xFFFFFF),smoothstep(.02,.98,s));
    float cover=smoothstep(.12,.75,S.g+fbm(p*8.,3)*.35)*(1.-smoothstep(.15,.34,1.-n.z)); vec4 tr=wood(p,cover*.9,120.,0.), t2=wood(p,cover*.9,120.,.62); if(tr.z>0.){ vec3 tn=normalize(vec3(tr.xy*.9+n.xy*.5,.75)); float tl=max(dot(tn,sun),0.)/max(sun.z,.30)*mix(.4,1.,L.r); c=dk?mix(hex(0x14171B),hex(0x7E858C),smoothstep(.2,1.5,tl)):mix(hex(0x8F959A),hex(0xF4F4F1),smoothstep(.1,1.25,tl)); } else if(t2.z>0.) c*=dk?.62:.80;
    if(S.a>.15) c=mix(c,sea,step(.62,sin(p.y*620.)*.5+.5)*step(.0,sin(p.x*160.+floor(p.y*98.7)*2.1))*.85);
    c=mix(c,sea*(dk?.9:.93),smoothstep(.35,.65,ln.r)); c=mix(c,mark,smoothstep(.30,.60,ln.g)*.95); c=mix(c,mark,smoothstep(.45,.75,ln.b)*step(.42,fract((p.x+p.y*.5)*46.))); }
  else { float t=smoothstep(0.,.45,-h), q=dot(p-org-K*.5,vec2(.894,.447)), band=smoothstep(-.26,-.12,q)*(1.-smoothstep(.10,.24,q)); c=mix(sea,dk?hex(0x050607):hex(0xBFC2C0),t); c=mix(c,dk?hex(0x14171B):hex(0xDCDDDA),band*.55); c*=1.-(dk?.55:.20)*exp(d*150.); }
  c=mix(c,dk?hex(0x9AA0A6):hex(0xFFFFFF),shore(h,dk?1.2:1.)*(dk?.55:.0)); return c; }`;
const MAIN = `
vec3 wall(){ float th=(style>4.5&&style<6.5)?.021:.085, t=clamp((wp.z+th)/th,0.,1.); vec3 c; if(style<.5){ c=mix(hex(0x5A3A1E),hex(0x9A6C3A),t)*(1.+gn(vec2((uv.x+uv.y)*90.,wp.z*260.))*.25); c=mix(c,hex(0xC9A46B),smoothstep(.86,.9,t)*(1.-smoothstep(.94,.98,t))*.8);} else if(style<1.5){ c=mix(hex(0xB98F5E),hex(0xE3C795),t)*(1.+gn(vec2((uv.x+uv.y)*140.,wp.z*900.))*.10+sin(wp.z*700.+gn(uv*30.)*3.)*.06);} else if(style<2.5){ float k=step(.5,fract(wp.z*120.)); c=night>.5?mix(hex(0x2A2E32),hex(0x383D42),k):mix(hex(0xC9CAC6),hex(0xE9E9E5),k);} else if(style<3.5){ c=hex(0x0C2233)+hex(0x2AA7E0)*(line(fract(wp.z*90.)-.5,1.)*.5+smoothstep(.93,1.,t)); } else if(style>4.5) c=(style<5.5?mix(hex(0xC9BFA8),hex(0xF5EFE1),t):style<6.5?mix(hex(0xC7C2AE),hex(0xF6F4EA),t):mix(hex(0x2B241B),hex(0x6B5A3E),t))*(1.+gn(vec2((uv.x+uv.y)*120.,wp.z*700.))*.08); else c=night>.5?mix(hex(0x0C0E11),hex(0x23272D),t):mix(hex(0xA9ADAE),hex(0xD3D5D2),t); float l=side<2.5?.0:1.; float pale=style>3.5&&style<6.5?1.:0.; return c*mix(pale>.5?.86:.62,pale>.5?1.:.95,abs(uv.x-.5)>.499?0.4:1.); }
void main(){ if(side>.5){ o=vec4(pow(wall(),vec3(1./2.2)),1.); return; }
  vec2 p=uv*K+org, e=1./ts; vec4 S=textureLod(shape,uv,0.), L=texture(light,uv), ln=texture(lines,uv+vec2(gn(p*95.),gn(p*95.+17.))*.0012); if(style<2.5||style>4.5) ln.g=0.; float h=S.r; vec2 s=vec2(max(H(uv+vec2(e.x,0.)),0.)-max(H(uv-vec2(e.x,0.)),0.),max(H(uv+vec2(0.,e.y)),0.)-max(H(uv-vec2(0.,e.y)),0.))/(2.*e*K); vec3 n=normalize(vec3(-s*zs,1.));
  vec3 bare=n;
  // come closer and the ground has a grain of its own: worked out here, point by point, so it stays sharp however near she is
  pix=length(vec2(length(dFdx(p)),length(dFdy(p)))); float near=(1.-smoothstep(.0006,.0016,pix))*step(0.,h); if(near>.01){ float steep=smoothstep(.06,.40,1.-n.z); vec2 g=vec2(gn(p*240.),gn(p*240.+31.))*.5+vec2(gn(p*530.),gn(p*530.+7.))*.34+vec2(gn(p*1150.),gn(p*1150.+3.))*.22; n=normalize(vec3(n.xy+g*near*mix(.10,.42,steep)*n.z,n.z)); }
  vec3 c=LOOKS_LIKE(p,h,L,n,S,ln);
  // the trees that stand here now (forest.ts) lay their shade on the ground, and it is darker under them
  if(grown>.01&&h>0.&&S.g>.05){ float dn=smoothstep(.12,.75,S.g+fbm(p*WOOD_G,WOOD_N)*.35)*(1.-smoothstep(.15,.34,1.-bare.z))*WOOD_D; if(dn>.01) c*=1.-grown*(style<1.5?.44:style<2.5?.30:style<3.5?.0:style<4.5?.26:style<5.5?.24:.0)*fallen(p,dn,WOOD_F); }
  if(alive>.01&&style<1.5){ vec2 w=p*1.7+vec2(time*.020,time*.009); float cl=smoothstep(.04,.24,fbm(w+fbm(w*1.6+4.,2)*.5,4)); c*=1.-(style<.5?.36:.20)*cl*alive; if(style<.5) c+=vec3(.010,.014,.024)*cl*alive; }
  if(frame>.5){ vec2 q=min(uv,1.-uv)*K; float b=min(q.x,q.y); 
    if(style<.5){ float w=.030; if(b<w){ vec3 pa=hex(0xD9BC84)*(1.+fbm(p*20.,4)*.22); float t=b/w; float along=(q.x<q.y?p.y:p.x)*20.; float bar=step(.5,fract(along*.5)); if(t>.62&&t<.84) pa=mix(pa,bar>.5?hex(0x241A10):hex(0xEFE4CB),.92); pa=mix(pa,hex(0x241A10),max(max(line(b-w*.62,1.3),line(b-w*.84,1.3)),line(b-w*.97,1.8))*.95); pa=mix(pa,hex(0x8A5F2C),line(b-w*.36,1.2)*.8); pa*=.62+.42*smoothstep(0.,.25,t); c=pa; } else c*=1.-.40*exp(-(b-w)*85.); }
    else if(style<1.5){ float w=.020; if(b<w){ float t=b/w; c=mix(hex(0x7A5A3C),hex(0xA98256),smoothstep(0.,.5,t)-smoothstep(.6,1.,t)*.5)*(1.+gn((q.x<q.y?p.yx:p)*vec2(30.,420.))*.22); } else c*=1.-.45*exp(-(b-w)*62.); }
    else if(style<2.5){ float w=.022; vec3 ink=night>.5?hex(0xB9C2C8):hex(0x2B2F33); if(b<w){ c=night>.5?hex(0x191C1F):hex(0xFBFBF9); float along=(q.x<q.y?p.y:p.x)*40.; if(b>w*.62) c=mix(c,ink,line(fract(along)-.5,1.)*.9); } c=mix(c,ink,line(b-w,1.6)); }
    else if(style<3.5){ float w=.012; c=mix(c,hex(0x07111A),1.-step(w,b)); c+=hex(0x2AA7E0)*(line(b-w,1.6)+exp(-abs(b-w)*210.)*.6); }
    else if(style>4.5&&style<5.5){ float w=.022; vec3 ink=hex(0x2B2320); if(b<w){ c=hex(0xF5EFE1)*(1.+gn(p*vec2(420.,380.))*.05); c=mix(c,ink,line(b-w*.66+gn(p*40.)*.0009,1.1)*.8); } c=mix(c,ink,line(b-w+gn(p*55.)*.0012,2.2)*.9); }
    else if(style>5.5&&style<6.5){ float w=.024; vec3 ink=hex(0x1F2428); if(b<w){ c=hex(0xF6F4EA); float along=(q.x<q.y?p.y:p.x)*20.; if(b>w*.50&&b<w*.80) c=mix(c,ink,step(.5,fract(along))); c=mix(c,ink,max(line(b-w*.50,1.),line(b-w*.80,1.))*.9); c=mix(c,ink,line(b-w*.16,1.8)); } c=mix(c,ink,line(b-w,1.5)); }
    else if(style>6.5){ float w=.018; if(b<w){ c=hex(0x2B241B)*(1.+gn((q.x<q.y?p.yx:p)*vec2(30.,420.))*.25); c=mix(c,hex(0xC9B894),line(b-w*.55,1.2)*.8); } else c*=1.-.35*exp(-(b-w)*70.); } }
  o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;

const HEX_ROW = 54 / Math.sqrt(3) * 1.5;   // from one row of hexagons to the next, as papers.ts HEXES has it
const LOOK = [ARBOR, NOMAD, MACHINA, FLUX, FUGUE, INKWASH, SEACHART, HEXES + HEXLAND], FOV = 28 * Math.PI / 180;
/** a texture, and what is drawn into one */
const texture = (gl: WebGL2RenderingContext, w: number, h: number, ifmt: number, fmt: number, type: number, min: number, mag: number, mip?: number): WebGLTexture => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); if (mip) gl.texStorage2D(gl.TEXTURE_2D, mip, ifmt, w, h); else gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
const target = (gl: WebGL2RenderingContext, t: WebGLTexture): WebGLFramebuffer => { const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
export class MapView {
  gl: WebGL2RenderingContext; canvas: HTMLCanvasElement; tw: number; th: number; jw: number; jh: number; empty: WebGLVertexArrayObject;
  P: Record<string, { p: WebGLProgram; u: Record<string, WebGLUniformLocation> }> = {}; T: Record<string, WebGLTexture>; F: Record<string, WebGLFramebuffer>;
  sun: number[]; sunN: number[] = [0, 0, 1]; seed: number; rough: number; gully: number; zs: number; style: number; night: number; frame: number; cam: Camera; relief: number; pad: Pad; alive = 0;
  /** where her places and names stand: a sea chart's rose keeps clear of them */
  set keep(at: readonly (readonly [number, number])[]) { const key = at.join(' '); if (key === this.kept) return; this.kept = key; this.clear = at; this.rose = null; }
  private kept = ''; private clear: readonly (readonly [number, number])[] = []; private ground: Float32Array | null = null; private rose: [number, number, number] | null = null;
  /** her map's plots: how large the land is, and where its corner lies */ sheet: Sheet = ONE; /** dots across one plot, as it was asked for; a larger sheet gets as many as it can */ private fine = 1536; private shore = 768;
  stale = true; part: Rect | null = null; m: Float32Array | null = null; private forest: Forest | null = null; /** a machine that is slow at this: fewer trees, and later (stage.ts says so) */ spare = false; /** the land alone, with nothing of hers built on it: a small picture of another land */ plain = false; private ahead: { COMPLETION_STATUS_KHR: number } | null; private making: Record<string, { p: WebGLProgram; S: WebGLShader[] }> = {}; private stood = ''; private models: Models | null = null;
  constructor(canvas: HTMLCanvasElement, { tw = 1536, jw = 768 }: { tw?: number; jw?: number } = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, stencil: true, premultipliedAlpha: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no webgl2'); this.gl = gl; this.canvas = canvas;
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
    this.fine = tw; this.shore = jw; this.sized();
    this.ahead = gl.getExtension('KHR_parallel_shader_compile');
    for (const [k, f] of [['shape', SHAPE], ['seedj', SEEDJ], ['flood', FLOOD], ['light', LIGHT]]) this.begin(k, QUAD, f);
    const tex = (...a: [number, number, number, number, number, number, number, number?]) => texture(gl, ...a), fb = (t: WebGLTexture) => target(gl, t);
    const HF = gl.HALF_FLOAT, F16 = gl.RGBA16F, LIN = gl.LINEAR;
    this.T = { land: tex(ONE.gw, ONE.gh, gl.RGBA16F, gl.RGBA, gl.FLOAT, LIN, LIN), shape: tex(this.tw, this.th, F16, gl.RGBA, HF, gl.LINEAR_MIPMAP_LINEAR, LIN, 8), a: tex(this.jw, this.jh, F16, gl.RGBA, HF, gl.NEAREST, gl.NEAREST), b: tex(this.jw, this.jh, F16, gl.RGBA, HF, gl.NEAREST, gl.NEAREST), light: tex(this.tw, this.th, F16, gl.RGBA, HF, LIN, LIN), lines: tex(2048, 1280, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR_MIPMAP_LINEAR, LIN), towns: tex(ONE.gw, ONE.gh, gl.R8, gl.RED, gl.UNSIGNED_BYTE, LIN, LIN), none: tex(4, 4, gl.R8, gl.RED, gl.UNSIGNED_BYTE, LIN, LIN) };
    gl.bindTexture(gl.TEXTURE_2D, this.T.lines); gl.generateMipmap(gl.TEXTURE_2D);
    this.F = { shape: fb(this.T.shape), a: fb(this.T.a), b: fb(this.T.b), light: fb(this.T.light) }; if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) throw new Error('no half floats to draw into'); this.empty = gl.createVertexArray();
    this.sun = [-.55, .60, .62]; this.seed = 3; this.rough = 1; this.gully = 1; this.zs = .25; this.style = 0; this.night = 0; this.frame = 1; this.cam = { x: ONE.w / 2, y: .5, zoom: 1, tilt: 0, turn: 0 }; this.relief = .155; this.pad = { l: 0, r: 0, t: 0, b: 0 };
  }
  /** The land worked out with so many points across: the same land, finer or coarser. It is worked out anew at the next picture. */
  finer(tw: number): void { if (tw === this.fine) return; this.fine = tw; const was = this.tw; this.sized(); if (this.tw !== was) this.again(); }
  /** how fine the land is asked for: dots across one plot */
  get asked(): number { return this.fine; }
  /** how many dots the whole sheet gets: as many to a plot as one plot has, while that is no more than a graphics chip holds gladly */
  private sized(): void { const S = this.sheet, most = S.cols * S.rows > 1 ? (this.fine > 1536 ? 4096 : 3072) : 99999, k = Math.min(1, most / (this.fine * S.cols), (most * 0.75) / ((this.fine / ONE.w) * S.h)); this.tw = Math.round(this.fine * S.cols * k); this.th = Math.round((this.tw / S.w) * S.h); const q = Math.min(1, 1536 / (this.shore * S.cols), 1536 / ((this.shore / ONE.w) * S.h)); this.jw = Math.round(this.shore * S.cols * q); this.jh = Math.round((this.jw / S.w) * S.h); }
  /** The sheet has grown, or is another: everything that is as large as the land is made anew. Nothing of it can be drawn until the land, its lines and the ground its places take have been given again. */
  lay(S: Sheet): boolean {
    if (sameSheet(S, this.sheet)) return false; const gl = this.gl; this.sheet = S; this.sized(); this.again();
    for (const k of ['a', 'b'] as const) { gl.deleteFramebuffer(this.F[k]); gl.deleteTexture(this.T[k]); this.T[k] = texture(gl, this.jw, this.jh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST, gl.NEAREST); this.F[k] = target(gl, this.T[k]); }
    gl.deleteTexture(this.T.land); this.T.land = texture(gl, S.gw, S.gh, gl.RGBA16F, gl.RGBA, gl.FLOAT, gl.LINEAR, gl.LINEAR); gl.deleteTexture(this.T.towns); this.T.towns = texture(gl, S.gw, S.gh, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR, gl.LINEAR);
    const [lw, lh] = this.inked(); gl.deleteTexture(this.T.lines); this.T.lines = texture(gl, lw, lh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
    this.cut(Math.min(1280, 640 * S.cols), Math.min(800, 400 * S.rows)); this.rose = null; this.ground = null; this.part = null; return true;
  }
  /** the size her rivers, roads and borders are drawn at, for the whole sheet */
  inked(): [number, number] { const S = this.sheet, k = Math.min(1, 4096 / (2048 * S.cols), 4096 / (1280 * S.rows)); return [Math.round(2048 * S.cols * k), Math.round(1280 * S.rows * k)]; }
  private again(): void { const gl = this.gl; for (const k of ['shape', 'light'] as const) { gl.deleteFramebuffer(this.F[k]); gl.deleteTexture(this.T[k]); this.T[k] = texture(gl, this.tw, this.th, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, k === 'shape' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, k === 'shape' ? 8 : undefined); this.F[k] = target(gl, this.T[k]); } this.stale = true; }
  // A GRAPHICS DRIVER CAN TAKE SECONDS OVER A PROGRAM (Windows above all), and must not hold her window while it does. So each is begun and left alone, each look is a program of its own, begun when it is first asked for,
  // and until it is ready the look before it stands.
  begin(k: string, v: string, f: string): void { const gl = this.gl, p = gl.createProgram()!, S = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, text]) => { const o = gl.createShader(t as number)!; gl.shaderSource(o, text as string); gl.compileShader(o); gl.attachShader(p, o); return o; }); gl.linkProgram(p); this.making[k] = { p, S }; }
  /** is this one ready to draw with? */
  made(k: string): boolean {
    if (this.P[k]) return true; const m = this.making[k], gl = this.gl; if (!m) return false; if (this.ahead && !gl.getProgramParameter(m.p, this.ahead.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(m.p, gl.LINK_STATUS)) throw new Error(`${k}: ${gl.getProgramInfoLog(m.p)} ${m.S.map((o) => gl.getShaderInfoLog(o)).join(' ')}`);
    const u: Record<string, WebGLUniformLocation> = {}, n = gl.getProgramParameter(m.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i += 1) { const a = gl.getActiveUniform(m.p, i)!.name; u[a] = gl.getUniformLocation(m.p, a)!; } this.P[k] = { p: m.p, u }; delete this.making[k]; return true;
  }
  // THE LAND IS CUT NO FINER THAN IT IS SEEN (Fable, Jan 1, 2027). Triangles smaller than a dot cost a graphics chip four times the dots they cover, and one that draws without a chip far more: half a million of them were drawn for a land of two plots, and for one lying flat, which a few corners hold. So there is a mesh for each coarseness, 1, 2 or 4 cells in one, made when it is first needed, and 0, the plane.
  private cells: [number, number] = [640, 400]; private grids = new Map<number, { vao: WebGLVertexArrayObject; count: number; bufs: WebGLBuffer[] }>();
  private cut(nx: number, ny: number): void { const gl = this.gl; for (const g of this.grids.values()) { gl.deleteVertexArray(g.vao); for (const o of g.bufs) gl.deleteBuffer(o); } this.grids.clear(); this.cells = [nx, ny]; }
  /** how many cells go into one, so that none is wider than three dots of her screen (four and a half where the machine is slow); 0 for the plane */
  private coarse(): number { if (this.up() === 0) return 0; const dots = this.sheet.w / this.cells[0] / this.unit() * (this.canvas.width / this.size()[0]), most = this.spare ? 4.5 : 3; return dots * 4 <= most ? 4 : dots * 2 <= most ? 2 : 1; }
  private grid(k: number): { vao: WebGLVertexArrayObject; count: number } {
    const had = this.grids.get(k); if (had) return had; const gl = this.gl, [nx, ny] = k ? this.cells.map((n) => Math.round(n / k)) : [32, 20], rim = k ? [nx, nx, ny, ny] : [], turns = rim.reduce((a, n) => a + n, 0);
    const v = new Float32Array(((nx + 1) * (ny + 1) + (turns + rim.length) * 2) * 3), ix = new Uint32Array((nx * ny + turns) * 6); let a = 0, b = 0; const at = (x: number, y: number, side: number) => { v[a] = x; v[a + 1] = y; v[a + 2] = side; a += 3; }, three = (...q: number[]) => { for (const n of q) { ix[b] = n; b += 1; } };
    for (let j = 0; j <= ny; j += 1) for (let i = 0; i <= nx; i += 1) at(i / nx, j / ny, 0);
    for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) { const q = j * (nx + 1) + i; ix[b] = q; ix[b + 1] = q + 1; ix[b + 2] = q + nx + 1; ix[b + 3] = q + 1; ix[b + 4] = q + nx + 2; ix[b + 5] = q + nx + 1; b += 6; }
    rim.forEach((n, side) => { const from = a / 3; for (let i = 0; i <= n; i += 1) { const t = i / n, x = side < 2 ? t : side - 2, y = side < 2 ? side : t; at(x, y, 1); at(x, y, 2); if (i) { const q = from + i * 2; three(q - 2, q - 1, q, q - 1, q + 1, q); } } });
    const vao = gl.createVertexArray()!, corners = gl.createBuffer()!, order = gl.createBuffer()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null);
    const made = { vao, count: ix.length, bufs: [corners, order] }; this.grids.set(k, made); return made;
  }
  use(k: string, given: Give = {}): void { const gl = this.gl, { p, u } = this.P[k], S = this.sheet, map: Give = { K: [S.w, S.h], org: [S.x0, S.y0], ...given }; gl.useProgram(p); let i = 0; for (const [n, v] of Object.entries(map)) { const at = u[n]; if (at === undefined) continue; if (v instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(at, i); i += 1; } else if (typeof v === 'number') gl.uniform1f(at, v); else if (v.length === 2) gl.uniform2fv(at, v); else if (v.length === 3) gl.uniform3fv(at, v); else gl.uniformMatrix4fv(at, false, v); } }
  pass(k: string, f: WebGLFramebuffer, w: number, h: number, map: Give, part?: Rect | null): void { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); if (part) { const S = this.sheet, x = Math.max(0, Math.floor((part[0] - S.x0) / S.w * w)), y = Math.max(0, Math.floor((part[1] - S.y0) / S.h * h)); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, Math.max(1, Math.min(w, Math.ceil((part[2] - S.x0) / S.w * w)) - x), Math.max(1, Math.min(h, Math.ceil((part[3] - S.y0) / S.h * h)) - y)); } this.use(k, map); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); if (part) gl.disable(gl.SCISSOR_TEST); }
  setLand(rgba: Float32Array): void { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.T.land); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.sheet.gw, this.sheet.gh, gl.RGBA, gl.FLOAT, rgba); this.ground = rgba; this.rose = null; this.stale = true; }
  // under the brush only a part of the land has changed: those rows go up, and only that part (and what its shade can reach) is worked out again
  setPart(rgba: Float32Array, x0: number, y0: number, x1: number, y1: number): void { this.ground = rgba; this.rose = null; const gl = this.gl, S = this.sheet, j0 = Math.max(0, Math.floor((y0 - S.y0) * GH) - 1), j1 = Math.min(S.gh, Math.ceil((y1 - S.y0) * GH) + 1); if (j1 <= j0) return; gl.bindTexture(gl.TEXTURE_2D, this.T.land); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, j0, S.gw, j1 - j0, gl.RGBA, gl.FLOAT, rgba.subarray(j0 * S.gw * 4, j1 * S.gw * 4)); this.part = [x0, y0, x1, y1]; }
  /** What stands on the land, and the ground it takes (`calm`: one byte for each of the land's points, 0 to 255). `part`: only there has the ground changed. */
  setParts(parts: Packed, calm?: Uint8Array, part?: Rect | null): void { const gl = this.gl; (this.models ??= new Models(this)).set(parts); if (!calm) return; gl.bindTexture(gl.TEXTURE_2D, this.T.towns); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.sheet.gw, this.sheet.gh, gl.RED, gl.UNSIGNED_BYTE, calm); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); if (part && !this.stale) this.part = this.part ? [Math.min(part[0], this.part[0]), Math.min(part[1], this.part[1]), Math.max(part[2], this.part[2]), Math.max(part[3], this.part[3])] : part; else this.stale = true; }
  setLines(canvas: HTMLCanvasElement): void { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.T.lines); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); this.stale = true; }
  work(): void { const gl = this.gl, T = this.T, P = this.stale ? null : this.part, by = (m: number): Rect | null => P && [P[0] - m, P[1] - m, P[2] + m, P[3] + m], l = Math.hypot(...this.sun), sun = this.sun.map((v) => v / l); this.sunN = sun; this.pass('shape', this.F.shape, this.tw, this.th, { land: T.land, lines: T.lines, towns: this.plain ? T.none : T.towns, gs: [this.sheet.gw, this.sheet.gh], seed: this.seed, rough: this.rough, gully: this.gully }, by(.075)); gl.bindTexture(gl.TEXTURE_2D, T.shape); gl.generateMipmap(gl.TEXTURE_2D);
    this.pass('seedj', this.F.a, this.jw, this.jh, { shape: T.shape, ts: [this.jw, this.jh] }); let from = 'a', to = 'b'; for (let hop = this.jw > 1024 || this.jh > 1024 ? 1024 : 512; hop >= 1; hop /= 2) { this.pass('flood', this.F[to], this.jw, this.jh, { was: T[from], ts: [this.jw, this.jh], hop }); [from, to] = [to, from]; }
    this.pass('light', this.F.light, this.tw, this.th, { shape: T.shape, near: T[from], sun, zs: this.zs }, by(.23)); this.stale = false; this.part = null; }
  /** where a sea chart's rose stands: in the widest open water, never touching a coast, the map's edge, a place or a name of hers; where several are as wide, the upper right. No water wide enough: none */
  private roseAt(): [number, number, number] {
    const g = this.ground, S = this.sheet, GW = S.gw, GH = S.gh, U = 200; if (!g) return [0, 0, 0];
    const far = new Float32Array(GW * GH), at = (x: number, y: number) => y * GW + x, one = 1 / U, two = one * Math.SQRT2;
    for (let y = 0; y < GH; y += 1) for (let x = 0; x < GW; x += 1) far[at(x, y)] = g[at(x, y) * 4] < 0 && x > 6 && y > 6 && x < GW - 7 && y < GH - 7 ? 9 : 0;
    const near = (x: number, y: number, dx: number, dy: number, d: number) => { const v = far[at(x + dx, y + dy)] + d; if (v < far[at(x, y)]) far[at(x, y)] = v; };
    for (let y = 1; y < GH - 1; y += 1) for (let x = 1; x < GW - 1; x += 1) if (far[at(x, y)]) { near(x, y, -1, 0, one); near(x, y, 0, -1, one); near(x, y, -1, -1, two); near(x, y, 1, -1, two); }
    for (let y = GH - 2; y > 0; y -= 1) for (let x = GW - 2; x > 0; x -= 1) if (far[at(x, y)]) { near(x, y, 1, 0, one); near(x, y, 0, 1, one); near(x, y, 1, 1, two); near(x, y, -1, 1, two); }
    const R = 0.085, REACH = 1.35;   // its north point stands out past its rings
    let best: [number, number, number] = [0, 0, 0], high = -1;
    for (let j = 2; j < GH; j += 4) for (let i = 2; i < GW; i += 4) {
      const x = (i + 0.5) / U + S.x0, y = (j + 0.5) / U + S.y0;
      let room = far[at(i, j)]; for (const [px, py] of this.clear) room = Math.min(room, Math.hypot(x - px, y - py) - 0.05);
      const r = Math.min(R, room / REACH); if (r < 0.04) continue;
      const rank = Math.round(r * 500) * 10 + x + y * 1.4; if (rank > high) { high = rank; best = [x, y, r]; }
    }
    return best;
  }
  // The camera. `pad` is what the page keeps clear at each side (in screen pixels), so that nothing lies over the map at rest.
  size(): [number, number] { const c = this.canvas; return [c.clientWidth || c.width, c.clientHeight || c.height]; }
  far(): number { const [W, H] = this.size(), p = this.pad, fw = (W - p.l - p.r) / W, fh = (H - p.t - p.b) / H; return .5 * 1.03 * Math.max(this.sheet.h / fh, this.sheet.w / (this.canvas.width / this.canvas.height * fw)) / this.cam.zoom / Math.tan(FOV / 2); }
  /** her zoom, as it would be called on a map of one plot: what is drawn by it (signs, names, her pen) keeps its size on the land while the sheet grows */
  near(): number { const [W, H] = this.size(), p = this.pad, fw = (W - p.l - p.r) / W, fh = (H - p.t - p.b) / H, a = this.canvas.width / this.canvas.height * fw; return this.cam.zoom * Math.max(1 / fh, ONE.w / a) / Math.max(this.sheet.h / fh, this.sheet.w / a); }
  /** the middle of the sheet */
  get mid(): [number, number] { const S = this.sheet; return [S.x0 + S.w / 2, S.y0 + S.h / 2]; }
  unit(): number { return 2 * this.far() * Math.tan(FOV / 2) / this.size()[1]; } // how much of the map one screen pixel is, at the middle of the view
  matrix(): Float32Array {
    const { canvas, cam, pad } = this, [W, H] = this.size(), asp = canvas.width / canvas.height, t = cam.tilt, [mx, my] = this.mid, cx = cam.x - mx, cy = cam.y - my, dist = this.far();
    const mul = (a: Float32Array, b: Float32Array) => { const o = new Float32Array(16); for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { let s = 0; for (let k = 0; k < 4; k += 1) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
    const n = dist * .1, f = dist * 6 + 4, q = 1 / Math.tan(FOV / 2), ct = Math.cos(-t), st = Math.sin(-t), cr = Math.cos(cam.turn), sr = Math.sin(cam.turn);
    const P = new Float32Array([q / asp, 0, 0, 0, 0, q, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
    const M = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -cx, -cy, 0, 1]), Z = new Float32Array([cr, sr, 0, 0, -sr, cr, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const X = new Float32Array([1, 0, 0, 0, 0, ct, st, 0, 0, -st, ct, 0, 0, 0, 0, 1]), D = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -dist, 1]);
    const m = mul(P, mul(D, mul(X, mul(Z, M)))), ox = (pad.l - pad.r) / W, oy = (pad.b - pad.t) / H; for (let i = 0; i < 16; i += 4) { m[i] += ox * m[i + 3]; m[i + 1] += oy * m[i + 3]; } return m;
  }
  // where the eye is, in the map's own measure (for hiding what stands behind a mountain)
  eye(): [number, number, number] { const { cam } = this, r = this.far(), s = -Math.sin(cam.tilt) * r; return [cam.x + Math.sin(cam.turn) * s, cam.y + Math.cos(cam.turn) * s, Math.cos(cam.tilt) * r]; }
  project(x: number, y: number, h = 0): [number, number] { const m = this.m ?? this.matrix(), [mx, my] = this.mid, X = x - mx, Y = y - my, Z = Math.max(h, 0) * this.up(), w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; return [(m[0] * X + m[4] * Y + m[8] * Z + m[12]) / w * .5 + .5, .5 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / w * .5]; }
  // the camera that shows the whole map inside the clear part of the page
  whole(tilt: number, turn: number): Camera { const was = { ...this.cam }, [W, H] = this.size(), p = this.pad, L = p.l, R = W - p.r, T = p.t, B = H - p.b, S = this.sheet, [mx, my] = this.mid; Object.assign(this.cam, { x: mx, y: my, zoom: 1, tilt, turn });
    for (let k = 0; k < 7; k += 1) { this.m = this.matrix(); const C = [[S.x0, S.y0, 0], [S.x0 + S.w, S.y0, 0], [S.x0, S.y0 + S.h, 0], [S.x0 + S.w, S.y0 + S.h, 0], [mx, S.y0 + S.h - .14, .6]].map(([x, y, h]) => this.project(x, y, h)), xs = C.map((c) => c[0] * W), ys = C.map((c) => c[1] * H), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys) + (tilt > .02 ? 26 : 0); const s = Math.max(.02, Math.min((R - L) / (x1 - x0), (B - T) / (y1 - y0))) /* a pane narrower than its own tools, for the moment before they are laid out: never a zoom under nothing */, px = (x1 - x0) / (2.2 * S.w / ONE.w); this.cam.zoom *= s * .985; const dx = ((x0 + x1) - (L + R)) / 2 / px, dy = ((y0 + y1) - (T + B)) / 2 / px * (1 / Math.max(.4, Math.cos(tilt))), c = Math.cos(turn), q = Math.sin(turn); this.cam.x += dx * c - dy * q; this.cam.y += -dx * q - dy * c; }
    const got = { ...this.cam }; Object.assign(this.cam, was); this.m = this.matrix(); return got; }
  /** From far off a lighthouse would be a speck. What stands on the map is drawn larger then, and comes down to its own size as she comes closer. */
  swell(): number { return Math.min(2.5, Math.max(1, 5.2 / (UNIT / this.unit()))); }
  up(): number { return this.relief * Math.min(1, this.cam.tilt / .5); }
  /** the picture, now. False: something is still being made ready (the look asked for, or everything), so ask again at the next frame */
  draw(time = 0): boolean {
    const gl = this.gl, c = this.canvas, want = `look${this.style}`; if (!this.P[want] && !this.making[want]) this.begin(want, VERT, `${HEAD}\nconst float style=${this.style}.;\n${WOODS[this.style].defs}\n${LOOK[this.style]}\n#define LOOKS_LIKE ${STYLES[this.style]}\n${MAIN}`);
    if (this.style === 7 && !this.P.prisms && !this.making.prisms) this.begin('prisms', PRISMS, `${HEAD}\nconst float style=7.;\n${WOODS[7].defs}\n${LOOK[7]}\n#define LOOKS_LIKE ${STYLES[7]}\n${MAIN}`);
    const base = ['shape', 'seedj', 'flood', 'light'].map((k) => this.made(k)).every(Boolean), there = this.made(want); if (!base || (!there && !this.stood)) return false; if (there) this.stood = want; if (this.stale || this.part) this.work(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); this.m = this.matrix();
    // so near that a wood is trees (forest.ts): the domes sink and the trees stand up out of them
    const near = Math.min(1, Math.max(0, ((this.spare ? 0.00036 : 0.00056) - this.unit()) / 0.00010)) * Math.min(1, Math.max(0, (this.cam.tilt - 0.12) / 0.3)), wood = near > 0 && this.style < 6 ? (this.forest ??= new Forest(this)) : null, planted = !wood || wood.ready(this.style), grown = wood && planted ? near : 0;
    const standing = this.style === 7 && this.up() > .004 && this.stood === want && this.made('prisms'), land: Give = { shape: this.T.shape, light: this.T.light, lines: this.T.lines, ts: [this.tw, this.th], sun: this.sunN, zs: this.zs, seed: this.seed, night: this.night, frame: this.frame, time, alive: this.alive, grown, mvp: this.m, up: this.up(), hexed: standing ? 1 : 0, rose: this.style === 6 ? (this.rose ??= this.roseAt()) : [0, 0, 0], floorz: this.cam.tilt > .01 ? (this.style === 5 || this.style === 6 ? -.021 : -.085) : 0 }; this.use(this.stood, land); const drawn = this.grid(this.coarse()); gl.bindVertexArray(drawn.vao); gl.drawElements(gl.TRIANGLES, drawn.count, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
    if (standing) { const S = this.sheet; this.use('prisms', { ...land, begin: [Math.floor(S.x0 * 1000 / 54) - 1, Math.floor((1 - S.y0 - S.h) * 1000 / HEX_ROW)] }); gl.bindVertexArray(this.empty); gl.drawArraysInstanced(gl.TRIANGLES, 0, 54, (Math.floor(this.sheet.w * 1000 / 54) + 3) * (Math.ceil(this.sheet.h * 1000 / HEX_ROW) + 2)); gl.bindVertexArray(null); }
    if (grown > 0) wood!.draw(this.style, this.m, { shape: this.T.shape, light: this.T.light, lines: this.T.lines, ts: [this.tw, this.th], up: this.up(), zs: this.zs, seed: this.seed, sun: this.sunN, night: this.night, grown, time, alive: this.alive }, this.up() * 0.7, this.spare || this.unit() > 0.00030);
    if (this.style === 7 && this.up() > .004 && !this.P.prisms) return false;
    const stand = Math.min(1, this.cam.tilt / .5); return ((!this.models || this.plain) && there && planted) || (!!this.models && !this.plain && this.models.draw(this.style, { shape: this.T.shape, light: this.T.light, lines: this.T.lines, up: this.up(), mvp: this.m, stand, swell: this.swell(), lean: .62 * (1 - stand), north: [Math.sin(this.cam.turn), Math.cos(this.cam.turn)], sun: this.sunN, zs: this.zs, night: this.night, time, alive: this.alive, hexed: this.style === 7 ? 1 : 0 }) && there && planted); }
}
