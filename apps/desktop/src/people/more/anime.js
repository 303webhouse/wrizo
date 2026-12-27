// more/anime.js: the third hand. The same pieces, drawn as for a film (LEAD).
//
// The novel hand prints: black, dots, a brush. This one paints: flat colour, one shadow with a hard edge (cooler, a little violet), a second one only under chin, hair and hat,
// a thin even line that opens where the light stands. What the pieces call black in a fold becomes shadow here; what they call light in hair becomes one broken band.
// Clothes, hats and things come through this painter as they are; faces have drawings of their own in anime-face.js.
import {K,mix,parse,TRAITS} from '../pieces.js';

// ---------------------------------------------------------------- colour, reckoned so that a step looks as large as it is
/** hair that is one round mass: it has an edge in the light instead of a band */
const ROUND=/^(hair\.(crop|greatafro|bigcurls|shortcurls|coils|twopuffs|hightop)|beard\.curly)(\/|$)/;
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4, gam=v=>v<=.0031308?12.92*v:1.055*Math.max(0,v)**(1/2.4)-.055, two=v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0');
export const lab=h=>{ const [r,g,b]=[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255)), l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b), m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b), s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b); return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]; };
export const hex=([L,a,b])=>{ const l=(L+.3963377774*a+.2158037573*b)**3, m=(L-.1055613458*a-.0638541728*b)**3, s=(L-.0894841775*a-1.291485548*b)**3; return '#'+two(gam(4.0767416621*l-3.3077115913*m+.2309699292*s))+two(gam(-1.2684380046*l+2.6097574011*m-.3413193965*s))+two(gam(-.0041960863*l-.7034186147*m+1.707614701*s)); };
export const toward=(a,b,t)=>{ const p=lab(a), q=lab(b); return hex(p.map((v,i)=>v+(q[i]-v)*t)); };
const alpha=(h,a)=>`rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join()},${a})`;

// ---------------------------------------------------------------- four lights. A colour is first found as it is by day; then the light falls on it, and every ink says which side of a form it paints
const DAY={K:'#2C2438',R:'#D5523E',S:'#F1C884',T:'#5D9EA3',P:'#FBF1E2',W:'#FFFFFF',V:'#8E6DA8',U:'#5787C2'};
const step=L=>L<.36?.27:L<.50?.43:L<.64?.60:L<.80?.78:.965;
const FALL={
  // blue, and one cold rim where the moon stands
  moon:{line:'#0D1130',dusk:[.004,-.03],eye:'#CBDCF6',veil:.36,rim:'#DDEEFF',
    fall:(h,r)=>{ const [L,a,b]=lab(h), t={shade:-.105,deep:-.165,lit:.10,light:.12,shine:.20,iris:.10}[r]||0; return hex([Math.max(.20,.165+.565*L+t*(.55+.6*L)),a*.30-.010,b*.26-.070+.022*Math.max(0,.5-L)-(t<0?.012:0)]); }},
  // a flame below on the left: what is shadow by day is what it reaches, under the chin most of all
  candle:{line:'#2B0E14',dusk:[.03,.006],eye:'#FFE2AE',veil:['#FFB65C',.30],
    fall:(h,r)=>{ const [L,a,b]=lab(h); if(r==='shade'||r==='deep'){ const k=r==='deep'?.035:0; return hex([Math.min(.94,.295+.635*L+k),a*.80+.034,b*.72+.082+k*.6]); } const t={lit:.03,light:.08,shine:.13,iris:.10}[r]||0; return hex([.115+.645*L+t,a*.74+.030+.004*(1-L),b*.62+.042]); }},
  // ink, paper and what lies between them in steps; only what is truly red stays red
  noir:{skin:L=>.50+Math.round((Math.min(.90,Math.max(.40,L))-.40)*.93/.0775)*.0775,line:'#0F0D13',dusk:[0,0],eye:'#FFFFFF',veil:.46,noir:true,
    fall:(h,r,B0)=>{ const [L,a,b]=lab(h); if(!B0&&a>.10&&b>.03&&L<.75){ const k={shade:-.16,deep:-.24,lit:.05,light:.08,shine:.14}[r]||0; return hex([.56+k,.185+k*.3,.098+k*.2]); } const B=B0||step(L), t={shade:-(.14+.27*B),deep:-(.18+.38*B),lit:.09,light:.12,shine:.26,iris:.02}[r]||0; return hex([Math.min(.98,Math.max(.155,B+t)),.004,-.010]); }}
};
// ---------------------------------------------------------------- inks that only this hand knows. f gets the whole box of one person in one light
export const ink=(key,f)=>({key:'an.'+key,f,an:true});
export const LINE=ink('line',c=>c.line), LASH=ink('lash',c=>toward(c.line,'#120A18',.45)), DARK=ink('dark',c=>c.put(c.I.K)), WHITE=ink('eye',c=>c.eye), WHITE2=ink('eye2',c=>shade(c.eye,{dusk:c.dusk},.86)), GLINT=ink('glint',c=>c.rim?'#F3F9FF':'#FFFFFF');
export const RIM=ink('rim',c=>c.rim||null);
export const SKIN={shade:ink('sk.shade',c=>c.sk.shade.f()),deep:ink('sk.deep',c=>c.sk.deep.f()),line:ink('sk.line',c=>c.sk.line.f()),blush:ink('sk.blush',c=>c.sk.blush.f()),blush2:ink('sk.blush2',c=>c.sk.blush2.f()),lit:ink('sk.lit',c=>c.sk.lit.f())};
export const HAIR={shade:ink('h.shade',c=>c.h.shade.f()),deep:ink('h.deep',c=>c.h.deep.f()),line:ink('h.line',c=>c.h.line.f()),lit:ink('h.lit',c=>c.h.lit.f()),shine:ink('h.shine',c=>c.h.shine.f()),gray:ink('h.gray',c=>c.h.gray.f())};
const SHEEN=ink('sheen',c=>{ const h=toward(c.I.K,'#8E98CE',.36); return c.fall?c.fall(h,'light'):h; }), onBlack=i=>/^\(K\+T/.test(i.key);      // the light on black hair
const WRAP=/^(hair|two)\.(scarf|turban|headwrap|durag|veil|kerchief|loosescarf|swimcap)\b/;      // cloth round a head: it has folds and does not shine
const VEIL=ink('veil',c=>Array.isArray(c.veil)?alpha(...c.veil):alpha(c.line,c.veil||.24));
const SHADES=new Map();
/** the shadow of an ink */
export const shadeOf=i=>{ let v=SHADES.get(i.key); if(!v){ const k=i.key; v=k==='sk.base'?SKIN.shade:k==='h.base'?HAIR.shade:k==='bh.base'?ink('bh.shade',c=>c.bh.shade.f()):k==='h2.base'?ink('h2.shade',c=>c.h2.shade.f()):ink('sh('+k+')',c=>shade(clear(i.f(c),k),c)); SHADES.set(k,v); } return v; };
/** darker, cooler, a little violet: never gray */
function shade(h,c,k=.815){ if(c.fall) return c.fall(h,'shade'); const [L,a,b]=lab(h), d=c.dusk; return hex([L*(L<.4?k-.05:k)-.004,a*.94+d[0],b*.84+d[1]]); }
/** a printed colour made clear: a little lighter, a little fuller */
function clear(h,key=''){ if(/^\(?(sk|h|bh|h2)\./.test(key)||key.startsWith('an.')) return h; const [L,a,b]=lab(h); return hex([L+.085*(1-L)*(1-L)+.012,a*1.14,b*1.12]); }

// ---------------------------------------------------------------- one person's box in one light
const at=v=>({f:()=>v});
function skinBox(s,c0){                                            // mixed from a warm dark, not from the violet one: brown skin stays brown
  const c={...c0,I:{...c0.I,K:toward(c0.I.K,'#3A2722',.70),R:toward(c0.I.R,'#C2683A',.26)}}, base0=s.base.f(c), lit0=s.light.f(c), m=lab(toward(base0,lit0,.06+.44*Math.min(1,Math.max(0,(lab(base0)[0]-.44)/.22)))), base=hex([m[0]+.006,m[1]*1.08,m[2]*1.06]), [L,a,b]=lab(base), d=c.dusk, dark=1-Math.min(1,Math.max(0,(L-.42)/.40));
  const sh=hex([L-.086-.004*dark,a*(1.08-.10*dark)+d[0]*(.9-.5*dark),b*(.80-.10*dark)+d[1]*(.40+.1*dark)]), S=lab(sh), dp=hex([S[0]-.066,S[1]*.98+d[0]*.3,S[2]*.84+d[1]*.35]), warm=c0.I.R, f=c.fall, n=(h,r)=>f?f(h,r,c.skin&&h===base?c.skin(L):0):h;
  if(f){ const B=n(base,'base'), D=n(base,c.noir?'shade':'base'), H=c.noir?null:n(warm,'base'), G=lab(B)[0]<.36?toward(B,'#FFFFFF',.26):toward(D,c.line,.66); return {base:at(B),light:at(n(base,'light')),glow:at(n(base,'light')),lit:at(n(base,'lit')),shade:at(n(base,'shade')),deep:at(n(base,'deep')),line:at(G),blush:at(H&&!c.rim?alpha(H,.05):null),blush2:at(H?alpha(H,.16):null),lipu:at(toward(toward(B,H||n(base,'deep'),.42),c.line,.18)),lipl:at(toward(B,H||n(base,'shade'),.34)),scar:at(toward(B,'#FFFFFF',.24))}; }
  return {base:at(base),light:at(toward(base,lit0,.4)),glow:at(toward(base,'#FFFFFF',.28)),lit:at(toward(base,'#FFFFFF',.34)),shade:at(sh),deep:at(dp),line:at(toward(dp,c.line,.62)),blush:at(alpha(toward(warm,base,.06),L>.7?.042:.05)),blush2:at(alpha(toward(warm,base,.12),L>.7?.20:.22)),
    lipu:at(toward(toward(base,warm,.40),c.line,.16)),lipl:at(toward(base,warm,.32)),scar:at(toward(toward(base,warm,.26),'#FFFFFF',.16))};
}
/** hair as it is, not as six printing inks can say it */
const HAIRS={black:'#322D47',brown:'#6F4B3D',brick:'#B5562F',blond:'#EDC67E',pepper:'#3B3749',iron:'#99A2AE',white:'#EDF1F7',ash:'#CDBA9C',auburn:'#8B4733',silver:'#C5CEDA',pink:'#E89CB6',teal:'#4B999C',violet:'#8567AB',two:'#322D47'};
const hairOf=(n,c,fade)=>{ let h=HAIRS[n]; if(!h) return null; if(fade&&['black','brown','brick','blond','ash','auburn'].includes(n)) h=toward(toward(h,HAIRS.iron,fade[0]*.92),HAIRS.white,fade[1]); return h; };
function hairBox(i,c,own){
  if(!i) return null; const b0=i.base.f(c), l0=i.light.f(c), [L]=lab(b0); let base=own||clear(b0); if(!own&&L<.34){ const k=lab(b0); base=hex([.30+.12*Math.max(0,L-.24),k[1]*.6+.006,k[2]*.6-.018]); }
  if(c.fall){ const f=c.fall, g=c.graying&&lab(l0)[0]-lab(b0)[0]>.3, B=f(base,'base'), D=f(base,'shade'), dark=lab(B)[0]<.38; return {gray:at(g?toward(B,f(clear(l0),'base'),.55):null),base:at(B),light:at(f(base,'light')),dark:at(toward(B,c.line,.6)),shade:at(D),deep:at(f(base,'deep')),line:at(c.noir&&dark?'#0F0D13':toward(B,c.line,.72)),lit:at(c.rim?toward(B,c.rim,.62):f(base,'lit')),shine:at(f(base,'shine'))}; }
  const [Q,a,b]=lab(base), d=c.dusk, sh=hex([Q*.81-.010,a*.96+d[0]*.35,b*.90+d[1]*.4]), dp=hex([Q*.64-.010,a*.86+d[0]*.4,b*.74+d[1]*.45]);
  const graying=c.graying&&lab(l0)[0]-lab(b0)[0]>.3;                // black that goes gray keeps its gray strands; everything else has none
  return {gray:at(graying?toward(base,clear(l0),.52):null),base:at(base),light:at(toward(base,clear(l0),.6)),dark:at(toward(dp,c.line,.55)),shade:at(sh),deep:at(dp),line:at(toward(dp,c.line,.6)),lit:at(toward(base,Q<.42?'#8E9CCB':'#FFF4DC',Q<.42?.24:.26)),shine:at(toward(base,Q<.42?'#93A0D0':'#FFF8E6',Q<.42?.46:.56))};
}
function palette(get,{w,light,L,c}){
  const A=FALL[light]||{line:'#3C2634',dusk:[.016,-.024],eye:'#FFFEFC'}, C={I:DAY,...A,light,put:h=>A.fall?A.fall(h,'base'):h,graying:w.hairInk==='pepper'||!!w.fade&&w.fade[0]>.05&&w.fade[1]<.6,tint:h=>A.fall?A.fall(h,'iris'):h}; C.sk=skinBox(c.sk,C); C.h=hairBox(c.h,C,hairOf(w.hairInk,C,w.fade)); C.bh=hairBox(c.bh,C,hairOf(w.browInk,C,w.fade))||C.h; C.h2=hairBox(c.h2,C)||C.h;
  const G={}, C2=A.fall?{...C,I:G}:C; if(A.fall) for(const n in DAY) G[n]=A.noir?A.fall(DAY[n],'base',step(lab(DAY[n])[0])):A.fall(DAY[n],'base');
  const seen=new Map(), g=t=>{ let v=seen.get(t.key); if(v===undefined){ const k=t.key; v=k==='screen'||k==='sk.rim'||k==='sk.front'||k==='sk.veil'?null:t.an?t.f(C):k==='K'?C.put(C.I.K):A.fall&&!/^\(?(sk|h|bh|h2)\./.test(k)?A.fall(clear(t.f(C),k),'base'):A.fall?t.f(C2):clear(t.f(C),k); seen.set(k,v); } return v; }; g.black=C.line; return g;
}

// ---------------------------------------------------------------- the measure of a head: eyes larger and lower, skull higher, jaw clearer. Everybody keeps his own kind of head, his years and his weight
const N={eno:29,eni:30,efi:31,efo:32,bno:33,bni:34,bfi:35,bfo:36,nr:37,nb:38,nt:39,nw:40,mn:41,mc:42,mf:43,et:44,eb:45,h1:46,h2:47};
/** how tall an eye stands: 1 a girl of twenty, .4 a man with a hard face, 0 an old one */
export const tall=(soft,old,kid)=>Math.min(1,(.46+.46*soft)*(1-old)+.16*kid);
/** how much larger the eyes are than in life */
export const eyes=w=>{ const t=TRAITS[w.head]||{}, soft=t.soft?1:.34; return .985+.125*soft*(1-.75*w.old)+.04*(w.kid?1:w.young)*(1-.4*(1-soft))+(t.kid?.02:.07)*w.kid; };
function shape(S0,w){
  const t=TRAITS[w.head]||{}, soft=t.soft?1:.34, fat=Math.max(0,w.weight), E=eyes(w), H=tall(t.soft?1:0,w.old,w.kid), dy=4+3*soft+2*w.kid-2*w.old, R_=(.09+.15*soft)*(1-.4*w.old)*(1-.55*fat), L_=(.05+.08*soft)*(1-.4*w.old)*(1-.55*fat), up=2+5*soft-2*w.old;
  const phi=([x,y])=>{ let X=x, Y=y; if(y<-10){ const s=-10-y; Y=y-.07*s; X=-14+(x+14)*(1+.012*Math.min(1,s/80)); } else if(y>18){ const q=Math.min(1.15,(y-18)/142), e=q**1.3, c=55; X=c+(x-c)*(1-(x>c?R_:L_)*e); Y=y-up*q*q; } return [X,Y]; };
  const face=P=>{ const O=P.map(phi), s=(n,x,y)=>{ O[N[n]]=[x,y]; }, p=n=>P[N[n]];
    { const a=p('eno'), b=p('eni'), wd=Math.hypot(b[0]-a[0],b[1]-a[1]), X=b[0]+1; s('eni',X,b[1]+dy); s('eno',X-wd*E,a[1]+dy); const u=p('efi'), v=p('efo'), wf=Math.hypot(v[0]-u[0],v[1]-u[1]); s('efo',v[0]-1.6,v[1]+dy); s('efi',v[0]-1.6-wf*E*1.10,u[1]+dy); }
    { const r=2+(E-1)*44-dy*.3+4.6*H, wd=p('eni')[0]-p('eno')[0]; s('bno',p('bno')[0]-wd*(E-1)*.75,p('bno')[1]-r*.9); s('bni',p('bni')[0]-1,p('bni')[1]-r); s('bfi',p('bfi')[0]-1,p('bfi')[1]-r); s('bfo',p('bfo')[0]-1.5*soft,p('bfo')[1]-r*.9); }
    { const u=1+3*soft; s('nr',p('nr')[0]-1.4,p('nr')[1]+dy*.5); for(const n of ['nb','nt','nw']) s(n,p(n)[0]-1-3.4*soft,p(n)[1]-u); }
    { const a=p('mn'), b=p('mf'), c=(a[0]+b[0])/2, k=1-.07*soft, u=1+3*soft; for(const n of ['mn','mf']) s(n,c-1-2.6*soft+(p(n)[0]-c)*k,p(n)[1]-u); s('mc',p('mc')[0]-1-2.6*soft,p('mc')[1]-u); }
    s('et',p('et')[0],p('et')[1]+4); s('eb',p('eb')[0],p('eb')[1]+3); O[1]=[O[1][0]+.4,O[1][1]+1]; O[2]=[O[2][0]-.4,O[2][1]+5]; O[3]=[O[3][0]-.6,O[3][1]+6]; O[4]=[O[4][0]+1.8,O[4][1]+8]; O[5]=[O[5][0]+1.4,O[5][1]+6]; return O; };
  return {aged:face(S0.aged),now:face(S0.now),frame:S0.now.map(phi),key:'~'+S0.key};
}

// ---------------------------------------------------------------- the painter
export const HANDS={anime:{make(T){
  const {Pen,GEO,SCREEN}=T, {sample,LX,LY}=GEO, isK=i=>i===K||i.key==='K', isDark=i=>isK(i)||i.key==='h.dark'||i.key==='bh.dark'||i.key==='h2.dark', isLight=i=>i.key==='h.light'||i.key==='bh.light'||i.key==='h2.light';
  const side=(N,x,y)=>{ let c=false, d=1e9; for(let i=0,j=N.length-1;i<N.length;j=i++){ const a=N[i], b=N[j]; if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) c=!c; const ex=b[0]-a[0], ey=b[1]-a[1], t=Math.max(0,Math.min(1,((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey||1))); d=Math.min(d,Math.hypot(a[0]+ex*t-x,a[1]+ey*t-y)); } return [c,d]; };
  const alike=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.length>1&&a.every((q,i)=>Array.isArray(q)&&Math.abs(q[0]-b[i][0])<1.6&&Math.abs(q[1]-b[i][1])<1.6);
  const SIZE={bigcurls:30,shortcurls:23,greatafro:19,coils:20,twopuffs:15,crop:14,hightop:12,curly:16};
  const wide=N=>N.reduce((a,q)=>Math.max(a,q[2]),0), long=N=>{ let l=0; for(let i=1;i<N.length;i++) l+=Math.hypot(N[i][0]-N[i-1][0],N[i][1]-N[i-1][1]); return l; };
  // along the outline: which stretches look at the moon with nothing between; each becomes a band that runs out thin at both ends
  const moonrim=(N,{k,kd,fig,over,self})=>{ const P=sample(N,true,5*k)[0], n=P.length, c=[]; if(n<8) return c; let ar=0; for(let i=0;i<n;i++){ const a=P[i], b=P[(i+1)%n]; ar+=a[0]*b[1]-b[0]*a[1]; } const sg=ar>0?1:-1, far=(kd==='cloth'?70:170)*k, on=[], nr=[];
    for(let i=0;i<n;i++){ const a=P[(i-1+n)%n], b=P[(i+1)%n], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, nx=(b[1]-a[1])/l*sg, ny=-(b[0]-a[0])/l*sg; nr.push([nx,ny]); let v=nx*LX+ny*LY>.22&&(kd!=='beard'||nx>.6); if(v&&!fig&&(kd==='cloth'&&P[i][1]>60*k||kd==='beard')&&Math.abs(P[i][0]*LY-P[i][1]*LX)<112*k) v=false; if(v&&over) for(const M of over) if(M!==self&&side(M,P[i][0]+LX*5*k,P[i][1]+LY*5*k)[0]) v=false; for(let t=9*k;v&&t<far;t*=1.6) if(side(N,P[i][0]+LX*t,P[i][1]+LY*t)[0]) v=false; on.push(v); }
    for(let i=0;i<n;i++) if(!on[i]&&on[(i+n-1)%n]&&on[(i+1)%n]) on[i]=true; let s=on.indexOf(false); if(s<0) s=0;
    for(let m=0;m<n;){ const i=(s+m)%n; if(!on[i]){ m++; continue; } let e=0; while(m+e<n&&on[(s+m+e)%n]) e++; const L=e*5*k; if(L>26*k){ const A=[], B=[], w=(kd==='cloth'?5.6:5)*k+.6; for(let j=0;j<e;j++){ const q=P[(s+m+j)%n], [nx,ny]=nr[(s+m+j)%n], z=w*Math.min(1,Math.sin(Math.PI*(j+.5)/e)*Math.min(3,L/(60*k)))*Math.min(1,.45+.75*(nx*LX+ny*LY)); A.push([q[0]+nx*.3,q[1]+ny*.3]); B.push([q[0]-nx*z,q[1]-ny*z]); } const Q=A.concat(B.reverse()), z=Q.length; c.push(0,(Q[z-1][0]+Q[0][0])/2,(Q[z-1][1]+Q[0][1])/2); for(let j=0;j<z;j++){ const u=Q[j], v=Q[(j+1)%z]; c.push(2,u[0],u[1],(u[0]+v[0])/2,(u[1]+v[1])/2); } c.push(4); } m+=e; }
    return c; };
  class Film extends Pen{
    constructor(k,warp,seed,ops,level=false){ super(k,warp,seed,ops,level); this.hand='anime'; this.Q={cb:null,last:null,bs:[],lb:null,ld:null,shine:[],flats:new Map(),mass:[]}; }
    /** what kind of thing this piece is */
    get kind(){ const p=this.piece||''; if(this.Q.kp===p) return this.Q.kd; this.Q.kp=p; return this.Q.kd=/\/(shadow|ground|skin)$/.test(p)?'face':p.startsWith('hair.')||p.startsWith('two.')?'hair':p.startsWith('beard.')?'beard':p.startsWith('brows')?'brow':/^(neck|ear\.|chest|cords|jowl|hollow|lines|mood|marks|nose|mouth|head|shade|planes|eyes|scar|twoscars|burn|mole|birthmark|freckles|vitiligo|fig\.(legs|chest|sit\.bare|hand))/.test(p)?'face':'cloth'; }
    // groups and clips: inside a clip of a shape just painted, shadow is the shadow of that colour
    g(){ this.Q.bs.push(this.Q.cb); return super.g(); }
    e(){ this.Q.cb=this.Q.bs.pop()||null; return super.e(); }
    /** hair beside a hat without a brim: it is cut along a curve that falls off at both ends, no corner stands out */
    fallen(s){ if(!/^-[\d.]+,700c /.test(s)) return s; const N=parse(s).map(a=>a.slice()), e=N.filter(a=>a[1]<200), l=Math.min(...e.slice(5).map(a=>a[0])), r=Math.max(...e.slice(0,-4).map(a=>a[0])); if(e.length<11) return s; for(const a of N) if(a[1]<400){ a[1]-=9; if(l>-160&&a[0]<-128) a[1]+=(-128-a[0])**1.4*.62; if(r<150&&a[0]>112) a[1]+=(a[0]-112)**1.4*.5; } return N; }
    clip(s){ if(typeof s==='string'&&/\/under$/.test(this.piece)) s=this.fallen(s); const q=this.Q; q.bs.push(q.cb); const fi=q.last&&q.last.s===s?q.last.ink:q.flats.get(s), own=!!fi; q.cb=own?{ink:fi,print:false}:q.cb?{...q.cb}:null; super.clip(s); if(own&&q.cb.ink.key==='h.base'&&ROUND.test(this.piece)){ const l=this.to(HAIR.lit), N=this.nodes(s), d=17*this.k; this.shape(l,N,0,0); this.shape(l,N,-LX*d,-LY*d,true); } return this; }
    /** the ink that shadow has here */
    dusk(deep){ const c=this.Q.cb, k=this.kind; if(k==='face') return deep?SKIN.deep:SKIN.shade; if(!c) return k==='hair'||k==='beard'?HAIR.shade:VEIL; return c.print?VEIL:shadeOf(c.ink); }
    flat(s,i,off){ const q=this.Q; if(onBlack(i)&&q.cb&&this.kind==='hair') i=SHEEN; if(q.pb&&i.key==='h.base'&&typeof s!=='string'&&ROUND.test(this.piece)){ q.last={s,ink:i}; q.flats.set(s,i); return this.woolly(i); } if(this.kind==='face'&&(this.piece||'').startsWith('beard.')) i=STUBBLE; if(this.kind==='face'&&(i.key==='sk.light'||i.key==='sk.glow')) return this; if(q.cb&&i.key!==q.cb.ink.key) q.cb.print=true; q.last={s,ink:i}; q.flats.set(s,i); q.lb=q.ld=null; const N=this.nodes(s); if(this.kind==='hair'&&/sk\./.test(i.key)){ const X=N.map(a=>a[0]), Y=N.map(a=>a[1]), A=(Math.max(...X)-Math.min(...X))*(Math.max(...Y)-Math.min(...Y)); if(!q.bare||A>q.bare.A) q.bare={N,A}; } if(!q.cb&&i.key==='h.base'&&(this.kind==='hair'||this.kind==='beard')) q.mass.push(N); this.shape(this.to(i),N,0,0); if(!q.cb) this.rimmed(N,i); return this; }
    /** by moonlight every large form has one cold edge where the moon stands. Reckoned only when somebody asks for that light */
    rimmed(N,i){ const kd=this.kind, p=this.piece||''; if(kd==='face'?!p.startsWith('head')||i.key!=='sk.base':kd==='brow'||i.an||/^(held|chair)/.test(p)) return; let x0=1e9, x1=-1e9, y0=1e9, y1=-1e9; for(const a of N){ if(a[0]<x0) x0=a[0]; if(a[0]>x1) x1=a[0]; if(a[1]<y0) y0=a[1]; if(a[1]>y1) y1=a[1]; } const k=this.k; if(Math.min(x1-x0,y1-y0)<34*k||(x1-x0)*(y1-y0)<5200*k*k) return;
      const l=new GEO.Line2(), fig=p.startsWith('fig.'), M=N.map(a=>a.slice()), O={k,kd,fig,over:kd==='hair'?this.Q.mass:null,self:N}; let C=null; Object.defineProperty(l,'c',{get:()=>C||(C=moonrim(M,O)),configurable:true}); this.ops.push({f:RIM,l,solo:true}); }
    tone(s){ if((this.piece||'').startsWith('lines.')) return this; this.Q.lb=this.Q.ld=null; if(this.Q.sh) return this.cloud(s); this.shape(this.to(this.dusk()),this.nodes(s),0,0); return this; }
    black(s,i=K){ if(!isK(i)) return this.flat(s,i); const k=this.kind, p=this.piece||''; this.Q.lb=this.Q.ld=null; if(typeof s!=='string'&&!this.Q.cb&&ROUND.test(p)) return this.blob(s,K); if(this.Q.sh&&this.Q.cb) return this.cloud(s);
      if(p.endsWith('/shadow')) return this.shape(this.to(SKIN.deep),this.nodes(s),0,0), this; if(k==='brow') return this.shape(this.to(BROW),this.nodes(s),0,0), this; if(this.Q.cb||k==='face') return this.shape(this.to(this.dusk(k==='face'&&!this.Q.cb)),this.nodes(s),0,0), this;
      const D=(k==='hair'||k==='beard')&&!WRAP.test(p)?HAIR.deep:DARK; this.shape(this.to(D),this.nodes(s),0,0); this.Q.last={s,ink:D}; this.Q.flats.set(s,this.Q.last.ink); return this; }
    rim(s,d,i=SCREEN){ if(i!==SCREEN) return this; const l=this.to(this.dusk()), N=this.nodes(s), q=d*this.k*1.12; this.shape(l,N,0,0); this.shape(l,N,LX*q,LY*q,true); return this; }
    feather(){ return this; }
    ink(s,i0,i1,w,o={}){ const c=o.c&&!isK(o.c)?o.c:this.kind==='hair'||this.kind==='beard'?HAIR.line:LINE, W=Math.min(3.3,1.75+w*.15); this.Q.lb=this.Q.ld=null; return super.ink(s,i0,i1,W,{lo:.66,gap:o.open===false?0:.02,ta:o.ta===undefined?12:Math.min(o.ta,12),tb:o.tb===undefined?12:Math.min(o.tb,12),c,pw:1}); }
    stroke(s,i=K,rough=1){ return super.stroke(s,isK(i)?LINE:i,rough*.2); }
    b(s,i=K,k=1,rough=1){
      const list=typeof s==='string'?s.split('|'):[s], q=this.Q, kd=this.kind; q.ld=null; if(onBlack(i)) i=SHEEN;
      if(isDark(i)){
        const last=this.ops[this.ops.length-1], len=last&&last.l?last.l.c.length:0; for(const one of list){ const N=this.nodes(one), m=wide(N)*k/this.lw; let col=LINE, f=v=>Math.min(2.2*this.lw,v*k*.30+.42*this.lw);
          if(kd==='hair'||kd==='beard'){ col=HAIR.line; if(m>2.5) this.wedge(this.under(N,k*.62),k*(kd==='hair'?1.42:1.1),HAIR.shade); f=v=>Math.min(1.9*this.lw,v*k*.22+.35*this.lw); }
          else if(kd==='face'){ col=SKIN.line; f=v=>Math.min(1.9*this.lw,v*k*.30+.32*this.lw); }
          else if(kd==='brow') col=BROW, f=v=>v*k*.8;
          else if(q.cb&&m>3.2){ this.wedge(N,k*.92,this.dusk()); f=v=>Math.min(1.5*this.lw,v*k*.16+.2*this.lw); }
          if(/whitecane/.test(this.piece)) f=v=>v*k*.92;                    // white on any ground: it needs its dark edge
          for(const a of N) a[2]=a[2]<=.001?0:f(a[2]); this.stroke(sample(N,false,3.2)[0],col,rough); }
        q.lb={s,k,col:kd==='hair'?HAIR.line:LINE,op:last,len,n:this.ops.length}; return this;
      }
      if(isLight(i)&&kd==='brow') return this; if(isLight(i)&&kd==='hair'&&WRAP.test(this.piece)){ for(const one of list) this.wedge(this.nodes(one),k*1.15,HAIR.lit); return this; } if(isLight(i)&&(kd==='hair'||kd==='beard')){ for(const one of list){ const N=this.nodes(one); this.stroke(sample(N.map(a=>[a[0],a[1],a[2]*.62,a[3]]),false,3.2)[0],HAIR.gray,rough); if(!/^beard\.(wispy|curly)/.test(this.piece)) q.shine.push(N); } return this; }
      if(q.lb&&alike(q.lb.s,s)){ const e=2.1*this.lw; for(const one of list){ const N=this.nodes(one); for(const a of N) a[2]=a[2]*k+e; this.stroke(sample(N,false,3.2)[0],q.lb.col,rough); } }      // a ribbon with its two edges
      q.lb=null; for(const one of list){ const N=this.nodes(one); for(const a of N) a[2]*=k; this.stroke(sample(N,false,3.2)[0],i,rough); } if(q.cb) q.cb.print=true; return this;
    }
    /** a line with the widths it says, in this ink */
    line(s,i=LINE,k=1){ this.Q.lb=this.Q.ld=null; for(const one of s.split('|')){ const N=this.nodes(one); for(const q of N) q[2]*=k; super.stroke(sample(N,false,2.4)[0],i,.12); } return this; }
    contour(s,i0,i1,w){ super.ink(s,i0,i1,w,{lo:.74,gap:0,ta:6,tb:6,c:LINE,pw:1}); return this; }
    /** the same strand, moved to the side away from the light: one lock lies over the next */
    under(N,k){ return N.map((a,i)=>{ const b=N[Math.max(0,i-1)], c=N[Math.min(N.length-1,i+1)], l=Math.hypot(c[0]-b[0],c[1]-b[1])||1; let nx=-(c[1]-b[1])/l, ny=(c[0]-b[0])/l; if(nx*LX+ny*LY>0){ nx=-nx; ny=-ny; } return [a[0]+nx*a[2]*k,a[1]+ny*a[2]*k,a[2],a[3]]; }); }
    wedge(N,k,i){ this.stroke(sample(N.map(a=>[a[0],a[1],a[2]*k,a[3]]),false,3.2)[0],i,.4); }
    dot(x,y,rx,ry=rx,i=K){ const q=this.Q, ld=q.ld; if(!isK(i)&&ld&&ld.op===this.ops[this.ops.length-1]&&Math.hypot(ld.x-x,ld.y-y)<ld.rx*.6&&rx<ld.rx){ ld.op.l.c.length=ld.len; if(!ld.len) this.ops.pop(); const e=1.5*this.lw/(this.k*this.ws); super.dot(x,y,rx+e,ry+e,LINE); q.ld=null; return super.dot(x,y,rx,ry,i); }
      if(isK(i)){ const l=this.ops[this.ops.length-1], j=this.kind==='hair'?HAIR.line:DARK, same=l&&l.l&&!l.solo&&l.f&&l.f.key===j.key, len=same?l.l.c.length:0; super.dot(x,y,rx,ry,j); q.ld={x,y,rx,ry,op:this.ops[this.ops.length-1],len}; return this; } q.ld=null; if(q.cb) q.cb.print=true; return super.dot(x,y,rx,ry,i); }
    run(N,step,i=K,rough=1){ const f=/^(brass|halfmoon|monocle|goggles|glasses|squareglasses|cateye)\b/.test(this.piece||'')?.9:.62; return super.run(isK(i)?N.map(a=>[a[0],a[1],a[2]*f,a[3]]):N,step,isK(i)?this.kind==='hair'?HAIR.line:LINE:i,rough); }
    curl(x,y,r,a0,turn,w,sq,rot,c=K){
      const q=this.Q; if(q.sh&&isLight(c)&&/^beard/.test(this.piece)){ const [X,Y]=this.t(x,y); if(this.r()<.58||q.sh.some(N=>side(N,X,Y)[0])) return this; }
      if(q.sh&&isDark(c)&&ROUND.test(this.piece)){ const [X,Y]=this.t(x,y), z=r*this.k*this.ws, f=this.r(); let ins=false, d=1e9; for(const N of q.sh){ const s=side(N,X,Y); if(s[0]) ins=true; d=Math.min(d,s[1]); }      // rings only here and there, and none on the edge of the shadow, which is made of curls itself
        if(d<z*1.15||f<(ins?.52:.36)) return this; return super.curl(x,y,r*1.12,a0,turn*.86,w*.92,sq,rot,ins?HAIR.deep:HAIR.shade); }
      return super.curl(x,y,r,a0,turn,w*(isDark(c)?.62:.78),sq,rot,isDark(c)?(this.kind==='hair'||this.kind==='beard'?HAIR.line:LINE):isLight(c)?HAIR.shine:c); }
    blob(p,i){ const q=this.Q, h=this.kind==='hair'||this.kind==='beard'; if(!h) return super.blob(p,isK(i)?DARK:i);
      if(isK(i)){ const l=this.to(HAIR.line), at=l.c.length; super.blob(p,HAIR.line); q.pb={p,l,at}; return this; } if(!q.pb||i.key!=='h.base') return super.blob(p,i); return this.woolly(i); }
    /** shadow on a mass of curls: its edge is a row of curls as large as this head has them */
    cloud(s){ const q=this.Q, N=this.nodes(s), p=this.piece||''; q.sh.push(N); const size=(SIZE[(/\.(\w+)/.exec(p)||[])[1]]||14)*this.k*this.ws, P=sample(N,true,size*.25)[0], n=P.length; if(n<6) return this; let ar=0; for(let i=0;i<n;i++){ const a=P[i], b=P[(i+1)%n]; ar+=a[0]*b[1]-b[0]*a[1]; } const sg=ar>0?1:-1, T=[P[0]]; let l=0, want=size*(.75+.5*this.r()); for(let i=1;i<n;i++){ l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); if(l>=want){ T.push(P[i]); l=0; want=size*(.75+.5*this.r()); } } if(T.length<4) return this;
      const c=this.to(this.dusk()).c, m=T.length; c.push(0,T[0][0],T[0][1]); for(let i=0;i<m;i++){ const a=T[i], b=T[(i+1)%m], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, nx=(b[1]-a[1])/L*sg, ny=-(b[0]-a[0])/L*sg, h=L*.52; c.push(3,a[0]+nx*h,a[1]+ny*h,b[0]+nx*h,b[1]+ny*h,b[0],b[1]); } c.push(4); return this; }
    /** a mass of curls: the black under it is taken back, the mass itself is painted, gets its edge in the light and a thin line that goes round every curl */
    woolly(i){ const q=this.Q, {p,l,at}=q.pb; l.c.length=at; q.pb=null; q.sh=[]; let D=p.map(a=>this.t(a[0],a[1])), ar=0; D.forEach((a,j)=>{ const b=D[(j+1)%D.length]; ar+=a[0]*b[1]-b[0]*a[1]; }); if(ar>0) D.reverse(); const X=D.map(a=>a[0]), Y=D.map(a=>a[1]), d=15*this.k;
      this.round(this.to(i),X,Y); const c=new GEO.Line2(); this.round(c,X,Y); this.ops.push({c}); const e=this.to(HAIR.lit); this.round(e,X,Y); this.round(e,X.map(v=>v-LX*d).reverse(),Y.map(v=>v-LY*d).reverse()); this.ops.push({u:1});
      const w=2.2*this.lw; super.stroke(D.concat(D.slice(0,2)).map(a=>[a[0],a[1],w]),HAIR.line,.3); return this; }
    fleck(z,n,l,a,w,c=K,sp=.35){ const h=this.kind==='hair'||this.kind==='beard'; if(this.Q.sh) return this; if(!isDark(c)) return this; const L=this.Q.bare, inn=h&&L; if(inn){ const k=new GEO.Line2(); this.shape(k,L.N,0,0); this.ops.push({c:k}); } super.fleck(z,Math.max(4,Math.round(n*(h?.34:.5))),l,a,w*.62,h?HAIR.line:LINE,sp); if(inn) this.ops.push({u:1}); return this; }      // stubble stays on the shaved side
    // hair is finished: one band of light, broken by the locks. It lies where a strand runs across the light: the strand is laid on a round skull (below the ears on a round neck) and followed until it turns
    done(){
      const q=this.Q; if(!q.shine.length) return; const [cx,cy]=this.t(-14,-34), z=this.k*this.ws, R=132*z, H=[.27,-.40,.875], O=[];
      for(const N of q.shine){ const P=sample(N,false,2.4)[0], n=P.length, w=wide(N); if(n<8) continue; let best=1e9, at=-1; const V=[];
        for(let i=0;i<n;i++){ const a=P[Math.max(0,i-2)], b=P[Math.min(n-1,i+2)], low=P[i][1]>cy+30*z, nx=(P[i][0]-cx)/R, ny=low?0:(P[i][1]-cy)/R, nz=Math.sqrt(Math.max(.05,1-nx*nx-ny*ny)), tx=b[0]-a[0], ty=b[1]-a[1], tz=-(tx*nx+ty*ny)/nz, v=Math.abs(tx*H[0]+ty*H[1]+tz*H[2])/(Math.hypot(tx,ty,tz)||1); V.push(v); if(v<best&&i>2&&i<n-3){ best=v; at=i; } }
        if(at<0||best>.24) continue; let i0=at, i1=at; const T=.36+.14*this.r(); while(i0>0&&V[i0-1]<T) i0--; while(i1<n-1&&V[i1+1]<T) i1++; const step=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])||1, most=Math.round((38+26*this.r())*z/step), least=Math.round(20*z/step); if(i1-i0>most){ const m=(at*2+i0+i1)/4; i0=Math.max(0,Math.round(m-most/2)); i1=Math.min(n-1,i0+most); } if(i1-i0<least){ i0=Math.max(0,at-(least>>1)); i1=Math.min(n-1,at+(least>>1)); }
        const S=P.slice(i0,i1+1); if(S.length>4&&(S.length-1)*step>2.6*(w*2.1+2*this.lw)) O.push(S.map((a,i)=>[a[0],a[1],Math.max(.2,(w*2.1+2*this.lw)*Math.max(0,Math.sin(Math.PI*i/(S.length-1)))**.62)])); }
      if(!O.length) return; if(q.mass.length){ const l=new GEO.Line2(); for(const N of q.mass) this.shape(l,N,0,0); this.ops.push({c:l}); } for(const S of O) super.stroke(S,HAIR.shine,.12); if(q.mass.length) this.ops.push({u:1}); q.shine=[];
    }
  }
  const STUBBLE=ink('stubble',c=>toward(c.sk.base.f(),c.h.line.f(),c.noir?.34:.20)), BROW=ink('brow',c=>c.bh.line.f());
  return {name:'anime',Pen:Film,palette,shape,colour:true,legs:1.1};
}}};
