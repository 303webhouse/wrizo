// more/cloth.js: what the files of CLOTHES share. The lead's own tools are CUT in wear.js; here are the inks, the seams and the prints that go with them.
// A garment is cut for a grown person of middle height: shoulders at y = -388, belt -268, knee -125, ground 0; the front middle runs from 17,-370 down to 12,-250. Light from the upper right.
import {mix,K,R,S,T,P,W,BRASS,parse,lumps,drape,TOPS as FACES} from '../pieces.js';
import {CUT,arm,TOPS,BOTTOMS,STEEL,LEATHER,DARK,SAND,OXBLOOD} from '../wear.js';
export {mix,K,R,S,T,P,W,BRASS,parse,lumps,CUT,STEEL,LEATHER,DARK,SAND,OXBLOOD};
export const {len,fmt,lerp,limb,ride,cloth,flesh,local,HANDS,hand,feet,sheet,leg,lap,skirtSeat,tail,rolled,trousersSeat,legs,crotch,bars,rail,BARE,SKINLEG,own,gone,turned}=CUT;
/** cloth by its colour. Every one is mixed from the six inks, so each light has its own */
export const C={
  heather:mix(P,[T,.34],[K,.30]), ash:mix(P,[K,.20]), stone:mix(P,[S,.35],[K,.16]), slate:mix(T,[K,.34],[P,.12]), sea:mix(T,[P,.18]), mint:mix(P,[T,.28]), sky:mix(W,[T,.36]), denim:mix(T,[K,.42],[P,.06]), wash:mix(T,[K,.22],[P,.10]), navy:mix(K,[T,.30]), ink:mix(K,[T,.14]), coal:mix(K,[P,.12]), char:mix(K,[P,.24]),
  mustard:mix(S,[R,.18],[K,.08]), ochre:mix(S,[R,.34],[K,.10]), rust:mix(R,[S,.30]), brick:mix(P,[R,.97]), wine:mix(R,[K,.44]), plum:mix(K,[R,.42],[P,.10]), rose:mix(R,[P,.45]), blush:mix(P,[R,.22]), clay:mix(R,[S,.45],[K,.06]), yolk:mix(S,[R,.08]),
  olive:mix(S,[T,.48],[K,.30]), moss:mix(S,[T,.55],[K,.45]), sage:mix(P,[T,.40],[S,.30]), khaki:mix(S,[T,.20],[K,.14]), sand:SAND, drab:mix(P,[S,.62],[K,.46]), cream:mix(W,[S,.22]), butter:mix(P,[S,.62]), linen:mix(P,[S,.55]), white:W, paper:P
};
/** one piece of cloth: flat, print, two shades, folds, contour. open: from which to which node the contour runs */
export function piece(p,s,ink,{w=4.7,dots=26,dark=8,lo=.42,print,folds,light,more,from=0,to}={}){
  p.flat(s,ink); p.clip(s); if(print) print(p); if(dots) p.rim(s,dots); if(dark) p.rim(s,dark,K); if(folds) p.b(folds); if(light) p.b(light[0],light[1],1,.3); if(more) more(p); p.e(); if(w) p.ink(s,from,to===undefined?len(s):to,w,{lo,ta:0,tb:0});
}
/** a seam or a ribbon with its two edges: a black line and a coloured one inside it */
export const ribbon=(p,s,ink,k=1,c=.52)=>{ p.b(s,K,k,.4); p.b(s,ink,k*c,.3); };
export const button=(p,x,y,ink=BRASS,r=3.4)=>{ p.dot(x,y,r,r,K); p.dot(x+r*.18,y-r*.2,r*.56,r*.56,ink); };
/** the bare upper body: shoulders, collarbones, the shade of the jaw. What is cut low is laid over it */
export function bust(b){
  const p=b.p, sk=b.sk, s="-13,-409c -34,-402 -54,-387 -52,-350 -46,-300 -46,-262c 48,-262c 50,-300 57,-346 64,-387 46,-402 33,-409c"; p.g('bare'); p.flat(s,sk.base); p.clip(s); if(sk.full) p.flat("20,-400 50,-404 70,-380 60,-320 40,-300 24,-350",sk.light,false); p.rim(s,20); p.tone("-40,-416 -34,-398 -18,-387 4,-382 22,-384 35,-392 40,-406 34,-420"); p.e(); p.ink(s,0,5,4.4,{lo:.46,ta:0,tb:0}); p.ink(s,6,11,4.2,{lo:.46,ta:0,tb:0});
  p.b("-34,-385,.6 -16,-380,2 6,-377,.6|26,-376,.6 40,-381,1.8 53,-386,.5"); p.e();
}
/** a bare arm, shoulder and all: no line where it grows out of the body */
export const bareArm={shade:false,arm(q,J,b,which,o){
  const k=b.f.arm, sk=b.sk, L=limb(J,BARE.map(v=>v*k),{from:o.from,to:o.to,cap:!o.from}), n=L.n, r=L.R(.4), s=L.shape, far=which==='far'; q.flat(s,sk.base,false); q.clip(s); if(sk.full) q.flat(s.map(a=>[a[0]+r*1.25,a[1]-r*.5,NaN,a[3]]),sk.light,false); q.rim(s,r*.8); q.e();
  const a=o.from?0:2; q.ink(s,a,n-1,3.4,{lo:.5,ta:a?22:0,tb:0}); q.ink(s,n,o.from?2*n-1:2*n-1-(far?0:0),3.4,{lo:.5,ta:0,tb:o.from?0:14}); o.palm();
}};
// ---------------------------------------------------------------- prints. On the body they are drawn with the body's own pen, so they swell with it; on a sleeve they ride on the limb
const N=(a,b,n)=>[...Array(n+1)].map((_,i)=>a+(b-a)*i/n);
/** stripes round the body, between y0 and y1 */
export const hoops=(ink,gap,w,y0=-404,y1=-190,dip=7)=>p=>{ for(let y=y0;y<y1;y+=gap) p.b([[-90,y-dip*.4,w],[-30,y+dip*.6,w],[14,y+dip,w],[50,y+dip*.5,w],[96,y-dip*.4,w]],ink,1,.3); };
/** stripes down the body */
export const pins=(ink,gap,w,y0=-408,y1=-190,x0=-84,x1=90)=>p=>{ for(let x=x0;x<x1;x+=gap) p.b([[x,y0,w],[x+(x<10?-2:2),(y0+y1)/2,w],[x+(x<10?-5:5),y1,w]],ink,1,.3); };
/** broad stripes that swell with the body: [x, width] */
export const strips=(ink,xs,y0=-412,y1=-190)=>p=>{ for(const [x,w] of xs) p.flat([[x,y0,NaN,true],[x+w,y0,NaN,true],[x+w-1,(y0+y1)/2,NaN,false],[x+w-2,y1,NaN,true],[x-2,y1,NaN,true],[x-1,(y0+y1)/2,NaN,false]],ink,false); };
export const plaid=(A,B,{gap=22,w=7,y0=-410,y1=-190}={})=>p=>{ pins(A,gap,w,y0,y1)(p); hoops(A,gap,w,y0,y1)(p); pins(B,gap,1.3,y0,y1,-84+gap/2)(p); hoops(B,gap,1.3,y0+gap/2,y1)(p); };
/** scattered little marks: f(p,x,y,i) */
export const scatter=(f,{dx=22,dy=19,x0=-100,x1=110,y0=-400,y1=-100}={})=>p=>{ for(let y=y0,r=0,i=0;y<y1;y+=dy,r++) for(let x=x0+(r%2)*dx/2;x<x1;x+=dx) f(p,x,y,i++); };
/** the inside of a limb, a little smaller than its outline, so that a print never runs over the contour */
export const inside=(L,s=.86,a=0,z=1)=>[...N(a,z,7).map(t=>{ const q=L.at(t,s); return [q[0],q[1],NaN,t===a||t===z]; }),...N(z,a,7).map(t=>{ const q=L.at(t,-s); return [q[0],q[1],NaN,t===a||t===z]; })];
export const along=(L,s,w,a=0,z=1)=>N(a,z,8).map(t=>[...L.at(t,s),w]);
export const across=(L,t,w,bow=.02,s=1)=>[[...L.at(t-bow,-s),w],[...L.at(t+bow*.4,-s*.5),w],[...L.at(t+bow,0),w],[...L.at(t+bow*.4,s*.5),w],[...L.at(t-bow,s),w]];
/** a sleeve in the same print. to: how far down the arm it goes */
export const hoopSleeve=(ink,step,w,to=1)=>(q,L)=>{ q.clip(inside(L,.88,.01,to)); for(let t=.06;t<to;t+=step) q.b(across(L,t,w),ink,1,.3); q.e(); };
export const plaidSleeve=(A,B,to=1,k=1)=>(q,L)=>{ q.clip(inside(L,.86,.01,to)); for(const s of [-.62,0,.62]) q.b(along(L,s,5*k,0,to),A,1,.3); for(let t=.05;t<to;t+=.11) q.b(across(L,t,5*k),A,1,.3); for(const s of [-.31,.31]) q.b(along(L,s,1.2,0,to),B,1,.3); for(let t=.105;t<to;t+=.11) q.b(across(L,t,1.2),B,1,.3); q.e(); };
/** a belt with a buckle. y: its middle */
export function belt(p,ink=K,{y=-257,h=10,buckle=BRASS,x=19,lit=mix(K,[T,.5])}={}){ const d=h/2, s=[[-48,y-6-d,NaN,true],[0,y+4-d,NaN,false],[26,y+4-d,NaN,false],[51,y-5-d,NaN,true],[51,y-5+d,NaN,true],[26,y+4+d,NaN,false],[0,y+4+d,NaN,false],[-49,y-6+d,NaN,true]]; if(ink===K) p.black(s); else{ p.flat(s,ink); p.clip(s); p.rim(s,d); p.e(); p.ink(s,0,8,3.2,{lo:.7,ta:0,tb:0}); } if(lit) p.b([[-47,y-7,.6],[0,y+2.4,1.5],[26,y+2.4,1.5],[50,y-6,.6]],lit,1,.3);
  if(buckle){ const z=d+1.6; p.flat([[x-6.4,y+3.6-z,NaN,true],[x+6.4,y+3.4-z,NaN,true],[x+6.4,y+3.4+z,NaN,true],[x-6.4,y+3.6+z,NaN,true]],buckle,false); p.black([[x-3,y+3.6-z*.45,NaN,true],[x+3.4,y+3.4-z*.45,NaN,true],[x+3.4,y+3.4+z*.45,NaN,true],[x-3,y+3.6+z*.45,NaN,true]]); p.b([[x-6.4,y+3.6-z,1.6],[x+6.4,y+3.4-z,1.6],[x+6.4,y+3.4+z,1.8],[x-6.4,y+3.6+z,1.8],[x-6.4,y+2.6-z,1.4]]); } }
/** a turned-down collar, two flaps meeting at x,y */
export function collar(p,ink,{y=0,w=3.4,wide=0,edge}={}){ for(const [s,m] of [[`34,-417 ${42+wide},-404 ${35+wide},${-385+y} 17,${-370+y}c 19,-387 26,-400`,6],[`-15,-418 ${-22-wide},-404 ${-6-wide},${-384+y} 14,${-369+y}c 14,-385 4,-399`,6]]){ p.flat(s,ink); p.clip(s); p.rim(s,7); if(edge) p.rim(s,3.6,edge); p.e(); p.ink(s,0,m,w,{lo:.6,ta:0,tb:0}); } }
/** walk round a closed shape: every step gives a point and the way out */
function walk(st,step){
  const q=parse(st), n=q.length, P=[]; for(let i=0;i<n;i++){ const a=q[i], b=q[(i+1)%n], z=q[(i-1+n)%n], c=q[(i+2)%n]; for(let j=0;j<8;j++){ const t=j/8, u=t*t, v=u*t; P.push([.5*(2*a[0]+(b[0]-z[0])*t+(2*z[0]-5*a[0]+4*b[0]-c[0])*u+(3*a[0]-z[0]-3*b[0]+c[0])*v),.5*(2*a[1]+(b[1]-z[1])*t+(2*z[1]-5*a[1]+4*b[1]-c[1])*u+(3*a[1]-z[1]-3*b[1]+c[1])*v)]); } }
  let ar=0; P.forEach((a,i)=>{ const b=P[(i+1)%P.length]; ar+=a[0]*b[1]-b[0]*a[1]; }); const sg=ar>0?1:-1, L=[0]; for(let i=1;i<=P.length;i++){ const a=P[i-1], b=P[i%P.length]; L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1])); }
  const T_=L[P.length], m=Math.max(6,Math.round(T_/step)); return [...Array(m)].map((_,k)=>f=>{ const d=(((k+f)*T_/m)%T_+T_)%T_; let i=0; while(L[i+1]<d) i++; const a=P[i%P.length], b=P[(i+1)%P.length], t=(d-L[i])/(L[i+1]-L[i]||1), l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[1]-a[1])/l*sg,-(b[0]-a[0])/l*sg]; });
}
/** fur: an outline of tufts that fall downward, and a few hairs inside. hairs: x,y and where they lie */
export function fur(p,s,ink,{size=11,tall=6,seed=2,w=4,hairs=[],o=14,lit}={}){
  if(p.pelt) return p.pelt(s,ink,{size,tall,seed});               // a hand may have a fur of its own
  const E=[]; walk(s,size).forEach((at,i)=>{ const h=tall*(.65+.7*Math.abs(Math.sin(i*2.4+seed))), a=at(0), b=at(.34), c=at(.62); E.push([a[0],a[1],NaN,true],[b[0]+b[2]*h*.62,b[1]+b[3]*h*.62+h*.1,NaN,false],[c[0]+c[2]*h,c[1]+c[3]*h+h*.45,NaN,true]); });
  p.flat(E,ink); p.clip(E); p.rim(E,o); p.rim(E,o*.36,K); p.e(); p.ink(E,0,E.length,w,{lo:.5,ta:0,tb:0}); for(const [x,y,u=2,v=9] of hairs){ p.b([[x,y,.4],[x+u*.4,y+v*.5,2.2],[x+u,y+v,.4]]); if(lit) p.b([[x+5,y-3,.4],[x+5+u*.4,y-3+v*.4,1.5],[x+5+u,y-3+v*.8,.4]],lit,1,.3); }
}
/** are the legs bare below? then a shoe shows the ankle, else the hem of the trousers lies on it */
export const bareLeg=b=>!!(TOPS[b.f.top]&&TOPS[b.f.top].whole||BOTTOMS[b.f.bottom]&&BOTTOMS[b.f.bottom].legs);
export const socked=b=>!(TOPS[b.f.top]||{}).whole&&!!(BOTTOMS[b.f.bottom]||{}).socks;
/** a patch pocket. x,y: its upper left corner */
export function pocket(p,x,y,w,h,{flap=0,ink,lit}={}){
  const q=[[x,y,1.2],[x-.2,y+h-3,2.2,true],[x+w*.5,y+h+.8,2.2],[x+w+.2,y+h-4.4,1.8,true],[x+w,y-1.5,1]]; if(ink) p.flat(q.map(a=>[a[0],a[1],NaN,true]),ink,false); p.b(q); if(!flap){ p.b([[x,y,1.8],[x+w*.5,y+.4,2.4],[x+w,y-1.5,1.6]]); return; }
  const f=[[x-1.4,y-1,1.6,true],[x-1,y+flap-3,2.2,true],[x+w*.5,y+flap+1.4,2.6,true],[x+w+1,y+flap-4.4,2,true],[x+w+1.4,y-2.6,1.4,true],[x-1.4,y-1,1.4]]; if(ink) p.flat(f.slice(0,5).map(a=>[a[0],a[1],NaN,true]),ink,false); p.b(f); button(p,x+w*.5,y+flap-3.4,lit||P,2.2);
}
/** a wide sleeve that hangs: from the shoulder it follows the arm, on the outer side of the bend it falls. open: how far it stands off at the wrist, drop: how far it hangs, square: a bag with corners (kimono) instead of a bell */
export const wide=({ink,r=[18,18,18,17,14],open=16,drop=18,square=false,end=.93,trim,print,lit,dark=.3,folds=true,lining})=>({ink,r,arm(q,J,b,which,o){
  const k=b.f.arm, s=b.f.hs, L=limb(J,r.map(v=>v*k),{cap:true}), h=Math.min(1,Math.abs(L.end[0])*1.15), g=(t,e)=>{ const [x,y]=L.at(t,-1), [u,v]=L.at(t,1), d=Math.hypot(x-u,y-v)||1, n=open*k*(square?1-.8*h:1), f=square?drop+open*h:drop; return [x+(x-u)/d*n*e,y+(y-v)/d*n*e+f*s*e]; }, z=o.hidden?.98:end, from=o.from, T1=[.12,.25,.38,.5,.62,.75,.87].filter(t=>t>from+.03), E=square?t=>t<.3?0:t<.42?(t-.3)/.12:1:t=>t**1.8;
  const head=L.at(from,1), out=[], A=L.at(z,1), B=g(z,1), m=[(A[0]+B[0])/2,(A[1]+B[1])/2], u=L.end, bow=square?1:7*k; if(o.stage==='hand') return o.palm();
  for(const t of [from,...T1]) out.push([...L.at(t,1),NaN,!!from&&t===from]); out.push([...A,NaN,true]); if(!square) out.push([m[0]+u[0]*bow,m[1]+u[1]*bow,NaN,false]); out.push([...B,NaN,true]); const n0=out.length;
  for(const t of [...T1].reverse()) if(!square||t<.3||t>.8){ if(!square||t<.3) out.push([...g(t,E(t)),NaN,false]); } if(square){ const a=L.at(.42,-1), c=g(.42,1), t=.2+.8*h; out[n0-1][0]+=u[0]*15*k*(1-h); out[n0-1][1]+=u[1]*15*k*(1-h); out.splice(n0,0,[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,NaN,h>.5]); } out.push([...g(Math.max(from,.02),0),NaN,!!from]); if(!from){ const [x,y]=J[0], a=J[1], d=Math.hypot(a[0]-x,a[1]-y)||1; out.push([x-(a[0]-x)/d*r[0]*k*.82,y-(a[1]-y)/d*r[0]*k*.82,NaN,false]); }
  if(!from){ out.A=out.slice(0,n0-1); out.B=out.slice(n0-1,out.length-1).reverse(); }      // the two sides from the shoulder to the wrist, for a hand whose sleeves grow out of the shoulder
  if(!o.hidden&&o.stage!=='sleeve'){ const I=[[...L.at(z-.09,1),NaN,true],[A[0]+u[0]*3*k,A[1]+u[1]*3*k,NaN,false],[m[0]+u[0]*(bow+6*k),m[1]+u[1]*(bow+6*k),NaN,false],[B[0]+u[0]*2*k,B[1]+u[1]*2*k,NaN,true],[...g(z-.12,E(z-.12)),NaN,true]]; if(!square){ q.flat(I,lining||mix(ink,[K,.55]),false); q.ink(I,0,4,3,{lo:.6,ta:0,tb:0}); } o.palm(); }
  q.flat(out,ink); q.clip(out); if(print) print(q,L,b); q.rim(out,r[1]*k*1.05); if(dark) q.rim(out,r[1]*k*dark,K); if(folds) for(const f of ride(L,square?"8,60,.8 18,-10,4 30,-70,1":"8,70,.8 20,10,4.2 36,-50,1|44,60,.8 60,-20,4.4 84,-120,1.4|58,80,.6 74,20,3.4 92,-40,1")) q.b(f,lit?lit:K,lit?.6:1,1); if(trim){ const N=[A,m.map((v,i)=>v+u[i]*bow*.86),B].map(a=>[a[0]-u[0]*5*k,a[1]-u[1]*5*k,6*k]); q.b(N,K,1,.3); q.b(N,trim,.6,.3); } q.e(); q.ink(out,0,out.length,4.8,{lo:.46,ta:0,tb:0});
}});
/** where the collar begins: on the bust the near sleeve and the second layer go in here, below it */
export const seam=b=>{ if(b.seam) b.seam(); };
/** a front panel, a lapel: as the lead cuts them */
export const front=CUT.front, lapel=CUT.lapel;
/** the line where a pocket opens: x0..x1 at y, slanting by d */
export const slit=(p,x0,x1,y,d=0,w=3.4)=>p.b([[x0,y,1],[(x0+x1)/2,y+d/2+1.4,w],[x1,y+d,1]]);
// ---------------------------------------------------------------- the same garment on the bust: the figure's own drawing, four times as large. One seam, one colour, one cut for both
const Z=1/.248, FLAT=.72, UP=97, LOW=84, near=[[-43,-374],[-52,-289],[-52,-201]], far=[[54,-379],[70,-292],[67,-204]];
const nape=(p,ink)=>{ const s="-97,124 -74,110 -20,102 40,104 92,118 108,134 116,170 96,220 0,230 -90,190"; p.g('nape'); p.flat(s,ink,false); p.b("-99,125,1.4 -74,110,3.6 -20,102,3.4 40,104,3.4 92,118,4 109,135,3.4 114,156,1.4"); p.e(); };
const onBust=(x,y)=>{ const Y=(y+448)*Z, t=Math.max(0,Math.min(1,(Y-150)/244)), X0=(x-12)*Z*(1-.29*t**.7), u=Math.exp(-(((X0-88)/52)**2+((Y-165)/40)**2)), v=Math.exp(-(((X0+106)/60)**2+((Y-165)/44)**2)); return [X0+17*u+6*v,Y-19*u-34*v]; };
function bench(p,sk){                                            // a pen that thinks it draws a figure and draws a bust
  const q=Object.create(p), z=Z*FLAT; q.k=p.k*z; q.lw=p.lw*1.72; q.ws=1.2; q.w=(x,y)=>{ const [X,V]=onBust(x,y), a=p.w?p.w(X,V):[X,V]; return [a[0]/z,a[1]/z]; };
  const A=J=>({S:J[0],E:J[1],T:J[2],hidden:true,a:0}), f={arm:1.03,hand:.96,hs:1,leg:.96,weight:0,kid:0,seat:false,held:null,iron:false,stub:null,large:true,left:!!sk.left,arms:{near:A(near),far:A(far),behind:true}}; return {p:q,q,c:q,sk,f,feet:[]};
}
/** the second layer a garment needs at this size: dots, the black seam of the near sleeve, folds at the armpit (the lead's drape, inside our own outline) */
function shade(p,S){
  const r=S.r||[17,16,16,15,12], N=limb(near,r.map(v=>v*1.03)), F=limb(far,r.map(v=>v*1.03)), cap=L=>L.shape[L.shape.length-1], to=q=>{ const [x,y]=onBust(q[0],q[1]); return [x,y,NaN,false]; };
  const out=[[-14,-410],[-30,-404],cap(N),N.at(0,-1),N.at(.08,-1),N.at(.18,-1),N.at(.32,-1),[-66,-340],[72,-340],F.at(.32,-1),F.at(.18,-1),F.at(.08,-1),F.at(0,-1),cap(F),[46,-403],[34,-411]].map(to), seam=[.0,.07,.15,.24,.36].map(t=>to(N.at(t,.97)).slice(0,2)); drape(p,out,{seam}); p.clip(out); p.black([...seam.map((a,i)=>[a[0]+[2,5,7,6,3][i],a[1],NaN,i===0]),...seam.slice(1).reverse().map((a,i)=>[a[0]-[15,11,7,3][i],a[1],NaN,i===0])]); p.e();
}
/** T: a top or a coat of this folder -> the row for FACE. T.round: what goes round behind the neck, a ring, a stiff collar. inner: the colour behind the neck. plain: no second layer (steel, fur) */
export function large(T,{inner,open=true,plain=false}={}){
  const coat=!!T.body, ink=inner||mix(T.sleeve&&T.sleeve.ink||T.ink||C.ash,[K,.42]);
  return {home:null,seats:null,...(coat?{open,under:T.under}:{}),...(T.bare?{bare:true}:{}),f(p,stage,sk){
    if(stage==='back'){ nape(p,ink); if(T.round) T.round(bench(p,sk||SKT())); return; } if(stage==='under'){ const u=FACES[T.under]; if(u) u.f(p,undefined,sk); return; } const b=bench(p,sk||SKT()); if(stage==='skin') return T.bare(b); const S=T.sleeve, sleeve=n=>S&&arm(b,b.f.arms[n],S,n);
    let done=false; b.seam=()=>{ if(done) return; done=true; sleeve('near'); if(S&&!plain&&S.shade!==false) shade(p,S); }; sleeve('far'); if(coat) T.body(b); else T.f(b); b.seam(); if(coat&&T.collar) T.collar(b); if(T.neck) T.neck(b); if(T.front) T.front(b);
  }};
}
const tok=n=>({key:'sk.'+n,f:c=>c.sk[n].f(c)}), TOK={base:tok('base'),light:tok('light'),glow:tok('glow')}, SKT=()=>TOK;      // the skin of whoever wears it
/** on the bust a low neckline sits a little higher, so that the cloth is in the picture */
export const higher=(b,d)=>{ const p=b.p; if(!b.f.large) return p; const q=Object.create(p); q.w=(x,y)=>p.w(x,y-d); return q; };
/** the legs of a garment in one piece: whoever stands shows them only from below the hips, so that no seam runs across; whoever strides or sits shows them whole */
export const oneLegs=(b,y,fn)=>{ if(b.f.step||b.f.seat||b.f.stub){ fn(); return; } b.p.clip(`-400,${y}c 400,${y}c 400,200c -400,200c`); fn(); b.p.e(); };
/** and its upper part: drawn on far below the hips and cut off there, so that no shade gathers where the legs go on. fn gets the y where the shape ends */
export const oneTop=(b,fn)=>{ if(b.f.step||b.f.seat||b.f.large){ fn(-243); return; } b.p.clip("-400,-640c 400,-640c 400,-213c 24,-213c 8,-203 -8,-213c -400,-213c"); fn(-150); b.p.e(); };
/** the cap of a shoulder in another cloth, down to t */
export const shoulder=(q,L,ink,t=.1,w=2)=>{ const [x,y]=L.P(0), [u,v]=L.P(.05), d=Math.hypot(u-x,v-y)||1, r=L.R(0)*.82, s=[[...L.at(t,1),NaN,true],[...L.at(t*.5,1),NaN,false],[...L.at(0,1),NaN,false],[x-(u-x)/d*r,y-(v-y)/d*r,NaN,false],[...L.at(0,-1),NaN,false],[...L.at(t*.5,-1),NaN,false],[...L.at(t,-1),NaN,true],[...L.at(t+.012,0),NaN,false]]; q.flat(s,ink,false); q.ink(s,1,7,4.2,{lo:.5,ta:0,tb:0}); if(w) q.b([[...L.at(t,-1),w],[...L.at(t+.012,0),w*1.2],[...L.at(t,1),w]]); };
/** every garment its own creases: gives each sleeve of cloth, wool or linen one of three ways to break */
export const creases=rows=>{ let i=0; for(const [id,r] of Object.entries(rows)){ const S=r.sleeve; i++; if(S&&['coat','knit','shirt'].includes(S.kind)&&S.fold===undefined) S.fold=([...id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)+i)%3; } return rows; };
