// THE THREE MAPS ON PAPER, IN THE NEW ENGINE (MAPS; Fable, Dec 31): Ink and Wash (pen on her paper, a wash in the shade), Sea Chart (depths in rings, soundings and a rose, the land plain) and Hex (one tone to a
// hexagon, each standing at its own height). Drawn again from today's map/looks, for the graphics chip. Their paper is light by day and by night. Written for Wrizo; no package.
import { A } from './measure';

/** which hexagon a point is in, and how high it stands. The hexagons are today's (map/looks/hex.ts): 54 of the sheet's own units from side to side, points up, odd rows half a hex along, from the sheet's top left */
export const HEXES = `
const float HW=54., HS=54./1.7320508, HR=54./1.7320508*1.5;
vec2 hexMid(vec2 p){ vec2 s=vec2(p.x,1.-p.y)*1000., best=vec2(0.); float bd=1e12, near=floor(s.y/HR+.5);
  for(int k=-1;k<=1;k++){ float r=near+float(k), off=mod(r,2.)*HW*.5, c=floor((s.x-off)/HW+.5); vec2 m=vec2(c*HW+off,r*HR); float l=dot(s-m,s-m); if(l<bd){ bd=l; best=m; } }
  return vec2(best.x/1000.,1.-best.y/1000.); }
float level(float h){ return h<=0.?0.:floor(clamp(h,0.,1.)/.07)*.07+.012; }
float tileH(sampler2D s,vec2 p){ return level(textureLod(s,clamp(hexMid(p),vec2(.001),vec2(${A.toFixed(4)}-.001,.999))/vec2(${A.toFixed(4)},1.),5.).r); }`;

/** the three, as engine.ts's own looks are: a colour for each point. `rose` is where the chart's rose stands (x, y, its radius; 0 none) */
export const INKWASH = `
vec3 inkwash(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ float d=L.b, g=fbm(p*30.,3), lam=max(dot(n,sun),0.); vec3 paper=hex(0xF5EFE1), ink=hex(0x2B2320), c=paper;
  if(h>0.){ float e=clamp(h,0.,1.)+g*.035, s=clamp(1.-lam*mix(.45,1.,L.r)*1.18,0.,1.)+fbm(p*46.,3)*.07;
    c=mix(c,hex(0xD8CB93),.34*smoothstep(.000,.020,e)); c=mix(c,hex(0xE3C48C),.62*smoothstep(.095,.112,e)); c=mix(c,hex(0xC9A778),.42*smoothstep(.30,.33,e)); c=mix(c,paper,smoothstep(.62,.70,e));
    c=mix(c,hex(0x8D959E),.52*smoothstep(.36,.40,s)); c=mix(c,hex(0x6F7986),.50*smoothstep(.58,.62,s));
    float steep=smoothstep(.05,.30,1.-n.z); c=mix(c,ink,line(S.b+.20,1.15)*steep*.85); c=mix(c,ink,line(fract(dot(p,vec2(.62,.79))*430.+gn(p*44.)*.45)-.5,.8)*smoothstep(.52,.66,s)*.55);
    c=mix(c,ink,shore(S.b-.34,1.3)*steep*.6);
    if(S.a>.05){ float q=smoothstep(.15,.6,S.a+g*.4); float t=line(fract(p.y*430.)-.5,1.)*step(.25,gn(p*vec2(150.,40.))); c=mix(c,ink,t*q*.6); c=mix(c,hex(0x8FB0B4),q*.35); }
    float cover=smoothstep(.12,.75,S.g+fbm(p*14.,4)*.35)*(1.-smoothstep(.15,.34,1.-n.z)); vec4 tr=wood(p,cover*.95,150.,0.), sh=wood(p,cover*.95,150.,.55); if(sh.z>0.&&tr.z<=0.) c=mix(c,hex(0x7C8779),.55);
    if(tr.z>0.){ vec3 leaf=mix(hex(0x97A47C),hex(0x6D7C63),smoothstep(-.1,.5,-dot(tr.xy,sun.xy))); c=mix(hex(0xF1EBDA),leaf,.55+.35*tr.w); c=mix(c,ink,(1.-smoothstep(.06,.30,tr.z))*.85); } }
  else { float w=-d+g*.010; c=mix(paper,hex(0x8FB0B4),.20+.42*(1.-smoothstep(.028,.032,w))+.22*(1.-smoothstep(.009,.012,w)));
    float broke=smoothstep(.02,.20,gn(p*60.)); for(int k=1;k<4;k++) c=mix(c,hex(0x6F979F),line(-d-float(k)*float(k)*.0042-.002-g*.002,1.05)*broke*(1.-float(k)*.24)); }
  c=mix(c,hex(0x8FB0B4),smoothstep(.35,.60,ln.r)*step(0.,h)); c=mix(c,ink,smoothstep(.08,.35,ln.r)*(1.-smoothstep(.35,.6,ln.r))*.85*step(0.,h));
  c=mix(c,hex(0xC77F76),smoothstep(.02,.45,ln.b)*.45*step(0.,h)); c=mix(c,ink,smoothstep(.55,.8,ln.b)*.9*step(0.,h));
  c=mix(c,ink,shore(h,2.1)*.94); c*=1.+gn(p*vec2(420.,380.))*.050+gn(p*55.)*.030+gn(p*6.)*.030; return c; }`;

export const SEACHART = `
vec3 seachart(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ float d=L.b, g=fbm(p*26.,3), lam=max(dot(n,sun),0.); vec3 paper=hex(0xF6F4EA), ink=hex(0x1F2428), mag=hex(0xA23468), c;
  if(h>0.){ c=hex(0xE9DAB2); float cover=smoothstep(.12,.75,S.g+fbm(p*14.,4)*.35)*(1.-smoothstep(.15,.34,1.-n.z)); c=mix(c,hex(0xC9CFA4),smoothstep(.35,.5,cover));
    vec4 tr=wood(p,cover*.75,130.,0.); if(tr.z>0.) c=mix(c,hex(0x8C7448),(1.-smoothstep(.05,.30,tr.z))*.75);
    float near=1.-smoothstep(.030,.085,d), steep=smoothstep(.05,.28,1.-n.z); c=mix(c,hex(0x8C7448),line(S.b+.12,1.1)*steep*(.25+.70*near)); c*=1.-.16*near*steep*(1.-lam);
    c=mix(c,hex(0x8C7448),line(d-.0042,.9)*.55);
    if(S.a>.05){ float q=smoothstep(.15,.6,S.a+g*.4); c=mix(c,ink,line(fract(p.y*380.)-.5,.9)*step(.3,gn(p*vec2(130.,30.)))*q*.55); } }
  else { float w=-d+g*.006; c=mix(paper,hex(0xDDECEB),1.-smoothstep(.0445,.0455,w)); c=mix(c,hex(0xBCDADF),1.-smoothstep(.0175,.0185,w));
    float along=(p.x-p.y)+gn(p*9.)*.01; float r1=step(.45,fract(along*520.)), r2=step(.34,fract(along*150.)), r3=step(.24,fract(along*70.));
    c=mix(c,ink,line(w-.009,.9)*r1*.62); c=mix(c,ink,line(w-.018,1.)*r2*.60); c=mix(c,ink,line(w-.045,1.)*r3*.55); c=mix(c,ink,line(w-.078,.9)*.34*step(.12,fract(along*40.))); c=mix(c,ink,line(w-.118,.9)*.26);
    vec2 cell=floor(p*34.), at=(cell+.2+h2(ivec2(cell)+91)*.6)/34.; if(w>.024&&h2(ivec2(cell)+17).x<.55){ float r=length(p-at); c=mix(c,ink,(1.-smoothstep(.0011,.0011+pix*1.2,r))*.75); c=mix(c,ink,(1.-smoothstep(0.,pix*1.4,abs(r-.0034)))*.40*step(.5,h2(ivec2(cell)+53).y)); }
    if(rose.z>0.){ vec2 v=p-rose.xy; float a=atan(v.y,v.x); c=mix(c,mag,line(fract(a*16./6.2831853)-.5,.7)*.22*smoothstep(rose.z,rose.z*1.2,length(v))*step(.012,w)); } }
  if(rose.z>0.){ vec2 v=(p-rose.xy)/rose.z; float r=length(v); if(r<1.35){ float a=atan(v.y,v.x), x=max(fwidth(r),1e-4); if(r<1.05&&h<=0.) c=mix(c,paper,.85);
      c=mix(c,mag,(1.-smoothstep(x*.6,x*1.8,abs(r-1.0)))*.95); c=mix(c,mag,(1.-smoothstep(x*.4,x*1.4,abs(r-.84)))*.8); c=mix(c,mag,line(fract(a*72./6.2831853)-.5,.8)*step(.84,r)*step(r,1.)*.75);
      float four=mix(.10,.80,pow(abs(cos(2.*a)),9.)), eight=mix(.08,.50,pow(abs(sin(2.*a)),9.)), star=max(four,eight); if(r<star){ float half_=step(0.,sin(4.*a)); c=mix(ink,paper,half_*.82); } c=mix(c,ink,(1.-smoothstep(x*.5,x*1.6,abs(r-star)))*.9);
      float north=(v.y-.72)/.56; if(north>0.&&north<1.&&abs(v.x)<.11*(1.-north)) c=mag; c=mix(c,mag,1.-smoothstep(.07,.07+x*1.5,r)); } }
  c=mix(c,hex(0xBCDADF),smoothstep(.35,.60,ln.r)*step(0.,h)); c=mix(c,ink,smoothstep(.08,.35,ln.r)*(1.-smoothstep(.35,.6,ln.r))*.85*step(0.,h)); c=mix(c,mag,smoothstep(.45,.75,ln.b)*.9*step(0.,h));
  c=mix(c,ink,shore(h,1.8)*.96); c*=1.+gn(p*vec2(360.,300.))*.030+gn(p*7.)*.020; return c; }`;

export const HEXLAND = `
vec3 hexland(vec2 p,float h,vec4 L,vec3 n,vec4 S,vec4 ln){ vec2 mid=clamp(hexMid(p),vec2(.001),K-.001), q=vec2(p.x-mid.x,mid.y-p.y)*1000.; vec4 T=textureLod(shape,mid/K,5.); float md=texture(light,mid/K).b, hm=T.r; bool solid=up>.004;
  float inner=27.-max(abs(q.x),max(abs(q.x*.5+q.y*.8660254),abs(q.x*.5-q.y*.8660254))), px=pix*1000.;
  int kind= md<=0.?(md<-.060?0:1) : T.a>.30?7 : T.g>.34?6 : hm>.44?5 : hm>.24?4 : hm>.11?3 : 2;
  vec3 flat_[8]=vec3[8](hex(0xA8C9CE),hex(0xC4DCDC),hex(0xEEE5C8),hex(0xDECA9C),hex(0xCDB186),hex(0xB99A6E),hex(0xBCC49A),hex(0xCFD6B8));
  vec3 wood_[8]=vec3[8](hex(0x5E8E9B),hex(0x8DB5BB),hex(0xE2D3A6),hex(0xD0B37E),hex(0xB48C5A),hex(0xEDE6D6),hex(0x8E9C68),hex(0xB0B98C));
  vec3 ink=hex(0x2C2A24), c=solid?wood_[kind]:flat_[kind];
  if(h>0.&&kind<2) c=solid?wood_[2]:flat_[2]; if(h<=0.&&kind>=2) c=solid?wood_[1]:flat_[1];
  if(h>0.){ if(kind>=3&&kind<=5) c=mix(c,ink,line(S.b+.22,1.)*smoothstep(.07,.30,1.-n.z)*.45);
    if(kind==6){ vec4 tr=wood(p,.62,100.,0.); if(tr.z>0.) c=mix(c,hex(0x5F6E45),.42+.40*(1.-smoothstep(.05,.30,tr.z))); }
    if(kind==7) c=mix(c,ink,line(fract(p.y*300.)-.5,.9)*step(.3,gn(p*vec2(120.,30.)))*.45); }
  else c=mix(c,hex(0xF5F1E4),line(-L.b-.006,1.)*.55);
  c=mix(c,hex(0x5C5138),(1.-smoothstep(px*.5,px*1.7,inner))*.62);
  c=mix(c,hex(0x7FB0BB),smoothstep(.35,.60,ln.r)*step(0.,h)); c=mix(c,hex(0x3A4A48),smoothstep(.08,.35,ln.r)*(1.-smoothstep(.35,.6,ln.r))*.8*step(0.,h)); c=mix(c,hex(0x8A3B2C),smoothstep(.45,.75,ln.b)*.9*step(0.,h));
  c=mix(c,ink,shore(h,2.0)*.92);
  if(solid){ float top=level(T.r)*up*smoothstep(.026,.060,min(min(p.x,K.x-p.x),min(p.y,1.-p.y))); float off=abs(wp.z-top);
    if(off>.0016){ vec3 side_=kind==5?hex(0xC9BB9E):kind==0?hex(0x3E6470):kind==1?hex(0x54808C):wood_[kind]*.55; vec3 m=normalize(cross(dFdx(wp),dFdy(wp))); c=side_*(.62+.55*abs(dot(m.xy,normalize(sun.xy)))); }
    else c*=(.86+.24*sun.z)*mix(.72,1.,L.r);
    c*=1.+gn(vec2(p.x*60.,p.y*700.))*.070; }
  c*=1.+gn(p*vec2(360.,300.))*.025; return c; }`;
