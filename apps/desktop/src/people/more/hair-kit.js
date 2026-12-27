// hair-kit.js: what the heads of hair in more/hair-*.js share. Drawn by HAIR, in the lead's hand.
// Everything is in a head's own coordinates (see pieces.js): eye line near y 9, crown at -158, back of the skull at x -131, light from the upper right.
import {K,R,S,T,P,W,mix,parse,lumps} from '../pieces.js';
export {K,R,S,T,P,W,mix,parse,lumps};
export const len=s=>parse(s).length;
export const SHEEN=mix(K,[T,.62]);                                // the teal light on black coils
/** the way round an ear, from the sideburn to the nape */
export const EAR=' -58,20 -68,17 -71,-10 -82,-29 -99,-28 -110,-9 -108,14 -101,36 -103,52 ';

// ---------------------------------------------------------------- one body of hair
/** black ink stands alone; any other ink gets a black side, a dotted side and a contour. black, dots: shapes or lists of shapes */
export function mass(p,M,h,black=[],dots=[],{from=0,to=null,w=6,lo=.45,ta=0,tb=0,line=true}={}){
  p.flat(M,h.base,!h.black); if(h.black) return;
  p.clip(M); for(const q of [].concat(dots)) p.tone(q); for(const q of [].concat(black)) p.black(q); p.e();
  if(line) p.ink(M,from,to===null?len(M):to,w,{lo,ta,tb});
}
// ---------------------------------------------------------------- the way hair runs
const cr=(a,b,c,d,t)=>{ const u=t*t, v=u*t; return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*u+(3*b-a-3*c+d)*v); };
/** a path as n+1 points, evenly spaced */
export function even(st,n){
  const q=parse(st), P=[]; for(let i=0;i<q.length-1;i++){ const z=q[Math.max(0,i-1)], a=q[i], b=q[i+1], c=q[Math.min(q.length-1,i+2)]; for(let j=0;j<12;j++) P.push([cr(z[0],a[0],b[0],c[0],j/12),cr(z[1],a[1],b[1],c[1],j/12)]); } P.push([q[q.length-1][0],q[q.length-1][1]]);
  const L=[0]; for(let i=1;i<P.length;i++) L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const T_=L[L.length-1], O=[]; let k=0;
  for(let i=0;i<=n;i++){ const d=T_*i/n; while(k<P.length-2&&L[k+1]<d) k++; const t=(d-L[k])/(L[k+1]-L[k]||1); O.push([P[k][0]+(P[k+1][0]-P[k][0])*t,P[k][1]+(P[k+1][1]-P[k][1])*t]); } O.length_=T_; return O;
}
/** guides run from root to tip, side by side; a strand may lie anywhere between them: F(s, u), s across the guides 0..n-1, u along them 0..1 */
export function flow(...guides){
  const N=48, G=guides.map(s=>even(s,N)), m=G.length-1;
  const F=(s,u)=>{ s=Math.max(0,Math.min(m,s)); u=Math.max(0,Math.min(1,u)); const i=Math.min(m-1,Math.floor(s)), t=m?s-i:0, j=Math.min(N-1,Math.floor(u*N)), v=u*N-j, at=(g,k)=>{ const q=G[Math.max(0,Math.min(m,g))]; return q[j][k]+(q[j+1][k]-q[j][k])*v; }; if(!m) return [at(0,0),at(0,1)]; return [0,1].map(k=>cr(at(i-1,k),at(i,k),at(i+1,k),at(i+2,k),t)); };
  F.len=G.reduce((a,g)=>a+g.length_,0)/G.length; F.top=m; return F;
}
/** the same guide, waving from side to side: amp at the tip, turns in all, phase in turns; from: where along it the wave begins */
export function wavy(st,amp,turns,{phase=0,from=.15,grow=.6}={}){
  const E=even(st,40); return E.map((a,i)=>{ const u=i/40, b=E[Math.max(0,i-1)], c=E[Math.min(40,i+1)], d=Math.hypot(c[0]-b[0],c[1]-b[1])||1, t=Math.max(0,(u-from)/(1-from)), k=amp*Math.min(1,t*4)*(1-grow+grow*t)*Math.sin(2*Math.PI*(turns*t+phase)); return [a[0]-(c[1]-b[1])/d*k,a[1]+(c[0]-b[0])/d*k]; });
}
/** hair that falls: the outline between the first guide (at the face) and the last (the outside), ending in locks. Returns the shape and where each groove between two locks lies */
export function fall(F,{locks=5,jag=.07,seed=1,s0=0,s1=F.top,u0=0,n=Math.max(12,Math.round(F.len/26)),lean=0,ends=null}={}){
  const O=[], G=[], TI=[], P=(s,u,c)=>{ const q=F(s,Math.min(1,u)); O.push([q[0],q[1],NaN,!!c]); return q; }, w=(s1-s0)/locks, tip=j=>1-(ends?ends[j%ends.length]:jag*.9*rnd(j,seed)), val=j=>Math.min(tip(Math.max(0,j-1)),tip(Math.min(locks-1,j)))-jag*(.7+.6*rnd(j,seed+7)), a=tip(0)-jag*.8;
  for(let i=0;i<=n;i++) P(s0,u0+(a-u0)*i/n,i===0);
  for(let j=0;j<locks;j++){ const c=s0+w*(j+.5+lean+(rnd(j,seed+2)-.5)*.3), t=tip(j), v=val(j+1), e=s0+w*(j+1); P(c-w*.36,t-jag*.32); TI.push(P(c,t,true)); if(j<locks-1){ P(c+w*.34,t-jag*.36); P(e,v,true); G.push([e,v]); } else P(c+w*.36,t-jag*.4); }
  const z=tip(locks-1)-jag*.9; for(let i=n;i>=0;i--) P(s1,u0+(z-u0)*i/n,i===0); O.grooves=G; O.tips=TI; O.front=n; return O;
}
/** a stretch of a flow as a brush shape: between s0 and s1, from u0 to u1, pointed at both ends (blunt: at the first end wide) */
export function strip(F,s0,s1,u0,u1,{n=12,blunt=false,slant=0}={}){
  const A=[], B=[]; for(let i=0;i<=n;i++){ const t=i/n, k=blunt?Math.min(1,(1-t)*4):Math.min(1,Math.sin(Math.PI*Math.min(1,Math.max(0,t)))**.55), m=(s0+s1)/2, u=u0+(u1-u0)*t; A.push([...F(s1+(m-s1)*(1-k)*.9+slant*t,u),NaN,i===0||i===n]); if(i>0&&i<n||blunt&&i===0) B.push([...F(s0+(m-s0)*(1-k)+slant*t,u),NaN,blunt&&i===0]); } return A.concat(B.reverse());
}
/** strands along a flow: "s:from-to s:from-to ..."; w = the width in the middle; lean > 0 puts the weight nearer the root, < 0 nearer the tip */
export function strands(p,F,list,ink,w=5,{lean=0,thin=.18,drift=0}={}){
  for(const one of list.trim().split(/\s+/)){ const [a,b]=one.split(':'), [u0,u1]=(b||'0-1').split('-').map(Number), s=+a, n=Math.max(6,Math.min(26,Math.round((F.len||150)*(u1-u0)/24))), N=[];
    for(let i=0;i<=n;i++){ const t=i/n, e=lean?Math.pow(t,lean>0?1/(1+lean):1-lean):t, q=F(s+drift*t,u0+(u1-u0)*t), z=Math.sin(Math.PI*e); N.push([q[0],q[1],w*(thin+(1-thin)*Math.pow(z,.8))]); } p.b(N,ink); }
}
/** a loose strand: black, and in any other ink its own colour inside */
export function wisp(p,h,s,k=1){ for(const one of s.split('|')){ p.b(one,K,k); if(!h.black) p.b(one,h.base,.42*k,.5); } }
/** the same, thin: one hair of ink */
export const hairs=(p,h,s,k=1)=>p.b(s,h.black?K:K,k);

// ---------------------------------------------------------------- edges
/** a path set with points: every step a tip that leans; tall and step in the head's measure. closed: goes round. */
export function points(st,step,tall,{lean=.5,seed=1,closed=true,vary=.4,soft=false}={}){
  const q=parse(st), n=q.length, P=[]; const m=closed?n:n-1; for(let i=0;i<m;i++){ const z=q[(i-1+n)%n], a=q[i], b=q[(i+1)%n], c=q[(i+2)%n], za=closed||i>0?z:a, cb=closed||i<n-2?c:b; for(let j=0;j<8;j++) P.push([cr(za[0],a[0],b[0],cb[0],j/8),cr(za[1],a[1],b[1],cb[1],j/8)]); } if(!closed) P.push([q[n-1][0],q[n-1][1]]);
  let ar=0; if(closed) P.forEach((a,i)=>{ const b=P[(i+1)%P.length]; ar+=a[0]*b[1]-b[0]*a[1]; }); const sg=ar>=0?1:-1, L=[0], k=closed?P.length:P.length-1; for(let i=1;i<=k;i++){ const a=P[i-1], b=P[i%P.length]; L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1])); }
  const T_=L[k], cnt=Math.max(1,Math.round(T_/step)), at=d=>{ d=closed?((d%T_)+T_)%T_:Math.max(0,Math.min(T_,d)); let i=0; while(i<k-1&&L[i+1]<d) i++; const a=P[i], b=P[(i+1)%P.length], t=(d-L[i])/(L[i+1]-L[i]||1), l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l]; }, O=[];
  for(let i=0;i<cnt;i++){ const r=rnd(i,seed), h=tall*(1-vary+2*vary*r), d=i*T_/cnt, [x,y]=at(d), [a,b,tx,ty]=at(d+T_/cnt*(.45+.2*(r-.5))), nx=ty*sg, ny=-tx*sg; O.push([x,y,NaN,!soft]); O.push([a+nx*h+tx*h*lean,b+ny*h+ty*h*lean,NaN,!soft]); }
  if(!closed){ const e=at(T_); O.push([e[0],e[1],NaN,!soft]); } return O;
}
/** bristles: short strokes that stand up from an edge, leaning along it. l and w in the head's measure */
export function bristles(p,st,n,l,w,{lean=.3,ink=K,seed=1,sink=.3,vary=.35}={}){
  const E=even(st,n*2); for(let i=0;i<n;i++){ const j=Math.min(n*2-1,Math.max(1,Math.round((i+.5+(rnd(i,seed)-.5)*.7)*2))), a=E[j-1], b=E[j+1], q=E[j], d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, tx=(b[0]-a[0])/d, ty=(b[1]-a[1])/d, L=l*(1-vary+2*vary*rnd(i,seed+5)), k=lean+(rnd(i,seed+9)-.5)*.5, vx=ty+tx*k, vy=-tx+ty*k;
    p.b([[q[0]-vx*L*sink,q[1]-vy*L*sink,w],[q[0]+vx*L*.35,q[1]+vy*L*.35,w*.8],[q[0]+vx*L,q[1]+vy*L,.3]],ink,1,.4); }
}
export const rnd=(i,s=0)=>{ const v=Math.sin(i*12.9898+s*78.233+1.7)*43758.5453; return v-Math.floor(v); };
/** an outline whose edges bow: the third number of a point swells the edge that follows it, outward where a path runs clockwise (to the right along the top). Mark tips and valleys as corners */
export function bow(st){
  const q=parse(st), O=[]; q.forEach((a,i)=>{ O.push([a[0],a[1],NaN,a[3]]); const w=a[2]; if(w&&!Number.isNaN(w)){ const b=q[(i+1)%q.length], dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1; O.push([(a[0]+b[0])/2+dy/d*w,(a[1]+b[1])/2-dx/d*w,NaN,false]); } }); return O;
}
/** an outline of curls of different sizes (lumps in pieces.js makes them all alike): size and tall in the head's measure */
export function bumps(st,size,tall,{seed=1,vary=.45}={}){
  const E=even([...parse(st),parse(st)[0]],220), n=220, L=E.length_, O=[]; let ar=0; E.forEach((a,i)=>{ const b=E[(i+1)%(n+1)]; ar+=a[0]*b[1]-b[0]*a[1]; }); const sg=ar>0?1:-1, at=d=>{ const v=((d%L)+L)%L/L*n, i=Math.min(n-1,Math.floor(v)), t=v-i, a=E[i], b=E[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[1]-a[1])/l*sg,-(b[0]-a[0])/l*sg]; };
  const W=[]; let sum=0; for(let i=0;sum<L-size*.5;i++){ const w=size*(1-vary+2*vary*rnd(i,seed)); W.push(w); sum+=w; } let d=0; W.forEach((w0,i)=>{ const w=w0*L/sum, h=tall*(.45+.55*w0/size)*(.85+.3*rnd(i,seed+3)); for(const [f,k] of [[0,-.18],[.2,.7],[.5,1],[.8,.7]]){ const [x,y,nx,ny]=at(d+f*w); O.push([x+nx*h*k,y+ny*h*k]); } d+=w; }); return O;
}
/** a path as a band w wide (in the head's measure), thinner toward its end by taper: a shape to fill, clip or dot. off: moves it sideways, in half widths */
export function band(st,w,{taper=0,round=false,off=0,n=16,grow=1}={}){
  const E=even(st,n), A=[], B=[]; for(let i=0;i<=n;i++){ const a=E[Math.max(0,i-1)], b=E[Math.min(n,i+1)], d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, z=w*(1-taper*i/n)*(round&&i===n?.62:1)*Math.min(1,grow+(1-grow)*i/n/.3)/2, nx=-(b[1]-a[1])/d, ny=(b[0]-a[0])/d, ex=round&&i===n?(b[0]-a[0])/d*w*.18:0, ey=round&&i===n?(b[1]-a[1])/d*w*.18:0; A.push([E[i][0]+nx*z*(1+off)+ex,E[i][1]+ny*z*(1+off)+ey,NaN,!round&&(i===0||i===n)]); B.push([E[i][0]-nx*z*(1-off)+ex,E[i][1]-ny*z*(1-off)+ey,NaN,!round&&(i===0||i===n)]); } return A.concat(B.reverse());
}
/** lines from a row of points toward a middle: how the roots of tufts are drawn. from, to: how far of the way (negative: starts outside) */
export function rays(p,pts,[cx,cy],ink,w,{from=0,to=.4,vary=.3,seed=1,bend=0,skip=0}={}){
  parse(pts).forEach((a,i)=>{ if(skip&&rnd(i,seed+3)<skip) return; const k=to*(1-vary+2*vary*rnd(i,seed)), dx=cx-a[0], dy=cy-a[1], P=t=>[a[0]+dx*t-dy*bend*t*(1-t)*4*.1,a[1]+dy*t+dx*bend*t*(1-t)*4*.1]; p.b([[...P(from),w*.35],[...P(from+(k-from)*.4),w],[...P(k),.4]],ink); });
}
/** ringlets all over a shape, on a loose grid: black on a colour, light on black; more of them where the light falls */
export function ringlets(p,h,M,{step=24,r=9,w=3,seed=1,edge=8,lit=.3,turn=250,sq=.9,light=true,glow=(x,y)=>(x*.62-y*.78+60)/230}={}){
  const q=parse(M), x0=Math.min(...q.map(a=>a[0])), x1=Math.max(...q.map(a=>a[0])), y0=Math.min(...q.map(a=>a[1])), y1=Math.max(...q.map(a=>a[1])), ln=h.black?h.light:K; let n=0;
  for(let y=y0+step*.4,j=0;y<y1;y+=step*.86,j++) for(let x=x0+(j%2)*step*.5;x<x1;x+=step){ n++; const a=rnd(n,seed), b=rnd(n,seed+4), c=rnd(n,seed+8), X=x+(a-.5)*step*.5, Y=y+(b-.5)*step*.44; if(!within(M,X,Y,edge)) continue;
    const L=glow(X,Y), R_=r*(.8+.45*c), T_=c<.5?turn:-turn, a0=(h.black?-70:110)+a*90; if(h.black&&L<lit+b*.2) continue; p.curl(X,Y,R_,a0,T_,w*(h.black?.7+.5*Math.min(1,Math.max(0,L-.2)):1.15-.35*Math.min(1,Math.max(0,L))),sq,(b-.5)*50,ln); if(!h.black&&light&&L>.42+a*.3) p.curl(X+1.6,Y-1.6,R_*.62,a0-150,T_*.5,w*.8,sq,(b-.5)*50,h.light); }
}
/** the same shape, smaller about its middle */
export const inner=(M,s,dx=0,dy=0)=>{ const q=parse(M), cx=q.reduce((a,b)=>a+b[0],0)/q.length, cy=q.reduce((a,b)=>a+b[1],0)/q.length; return q.map(a=>[cx+(a[0]-cx)*s+dx,cy+(a[1]-cy)*s+dy,NaN,a[3]]); };
export const within=(st,x,y,r=0)=>{ const q=parse(st); let c=false, d=1e9; for(let i=0,j=q.length-1;i<q.length;j=i++){ const a=q[i], b=q[j]; if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) c=!c; if(r){ const t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2||1))); d=Math.min(d,Math.hypot(a[0]+(b[0]-a[0])*t-x,a[1]+(b[1]-a[1])*t-y)); } } return c&&d>=r; };

// ---------------------------------------------------------------- hair cut to nothing
/** hair so short that the skin comes through: the gray of a day's beard, and the hairs themselves. thick: a place where they stand closer */
export function shorn(p,sk,h,zone,{n=160,l=7,ang=100,w=2,veil=.55,dots=null,thick=null,m=0,spread=.35}={}){
  p.flat(zone,h.black?mix(sk.base,[T,.20],[K,.32]):mix(sk.base,[h.base,veil],[K,.06]),false); if(dots){ p.clip(zone); for(const q of [].concat(dots)) p.tone(q); p.e(); }
  p.fleck(zone,n,l,ang,w,K,spread); if(thick) p.fleck(thick,m||Math.round(n*.5),l*1.15,ang,w*1.35,K,spread); p.fleck(zone,Math.round(n*(h.black?.22:.4)),l,ang,w*1.1,h.black?sk.light:h.light,spread);
}
/** a pen for hair that hangs below the shoulders: the head's bend is felt down to y = 330 and then only carried along */
export const hanging=p=>{ const w=p.w; if(!w) return p; const q=Object.create(p); q.w=(x,y)=>{ if(y<=330) return w(x,y); const a=w(x,330); return [a[0],y+a[1]-330]; }; q.w.size=w.size; return q; };
/** a ringlet that hangs: a ribbon wound round itself along a path. w: how wide; every: length of one turn in widths */
export function corkscrew(p,h,st,w,{every=1.05,taper=.35,seed=1,dim=0,line=1}={}){
  const E=even(st,80), L=E.length_, turns=Math.max(2,Math.round(L/(w*every))), W=u=>w*(1-taper*u*u)*(u<.06?.55+u*7.5:1)*(u>.94?1-(u-.94)*9:1)/2, at=(u,k)=>{ const v=Math.max(0,Math.min(1,u))*80, i=Math.min(79,Math.floor(v)), t=v-i, a=E[Math.max(0,i-1)], b=E[Math.min(80,i+2)], d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, q=[E[i][0]+(E[i+1][0]-E[i][0])*t,E[i][1]+(E[i+1][1]-E[i][1])*t], z=W(Math.max(0,Math.min(1,u)))*k; return [q[0]-(b[1]-a[1])/d*z,q[1]+(b[0]-a[0])/d*z]; };
  const side=(k,o,g)=>{ const O=[]; for(let i=0;i<=turns*4;i++){ const u=i/(turns*4); O.push(at(u,k*(.80+.24*Math.cos(2*Math.PI*(u*turns+o)))*g)); } return O; }, A=g=>side(1,0,g).concat(side(-1,.5,g).reverse()).map(a=>[a[0],a[1]]);
  const B=A(1), g=1+2.6/w; p.blob(A(g+.12),K); if(!h.black){ p.blob(B.map(a=>a),h.base); if(dim){ p.clip(B); if(dim>1) p.tone(B); else p.tone(side(E[80][1]>=E[0][1]?1:-1,0,1.1).concat(side(1,0,.05).reverse())); p.e(); } }
  for(let i=0;i<turns;i++){ const u=(i+.06)/turns, d=1/turns, S=[[...at(u-.10*d,-.92),.7],[...at(u+.06*d,-.35),h.black?2:3.2],[...at(u+.34*d,.35),h.black?2:3.2],[...at(u+.56*d,.94),.7]]; p.b(S.map(a=>[a[0],a[1],a[2]*line]),h.black?h.light:K,1,.5);
    if(!h.black&&dim<2) p.b([[...at(u+.30*d,-.62),.5],[...at(u+.42*d,-.1),w*.13],[...at(u+.66*d,.5),.5]],h.light,1,.5); }
}
/** one rope: w wide; dim: it hangs in the shade of the others */
export function loc(p,h,s,w,seed=1,{taper=.16,dim=0,every=1.5,grow=1,far=true}={}){
  const n=Math.max(16,Math.round(even(s,4).length_/18)), O=band(s,w*1.28,{taper,round:true,grow,n}), I=band(s,w*.94,{taper,round:true,grow,n}), E=even(s,40), m=Math.max(2,Math.round(E.length_/(w*every*(h.black?2:1)))); p.black(O); if(!h.black){ p.flat(I,h.base,false); if(dim){ p.clip(I); if(dim>1) p.tone(I); else p.tone(band(s,w*.94,{taper,grow,n,off:Math.sign(E[40][1]-E[0][1])>=0?.9:-.9})); p.e(); } }
  for(let i=0;i<m;i++){ const u=(i+.6+(rnd(i,seed)-.5)*.7)/m, j=Math.min(37,Math.max(2,Math.round(u*40))), A=E[j-2], B=E[j+2], c=E[j], l=Math.hypot(B[0]-A[0],B[1]-A[1])||1, tx=(B[0]-A[0])/l, ty=(B[1]-A[1])/l, r=w*(1-taper*u)*.45, nx=-ty, ny=tx, k=rnd(i,seed+2)<.5?1:-1;      // where the rope was turned: a short bow from one edge, never quite to the other
    p.b([[c[0]-nx*r*k-tx*r*.7,c[1]-ny*r*k-ty*r*.7,.6],[c[0]-nx*r*k*.1+tx*r*.25,c[1]-ny*r*k*.1+ty*r*.25,h.black?1.25:2.5],[c[0]+nx*r*k*.7+tx*r*.3,c[1]+ny*r*k*.7+ty*r*.3,.4]],h.black?h.light:K,1,.4); }
  const lit=(x,y)=>x*.62-y*.78>0?1:-1, H=[]; for(let i=6;i<=34;i+=4){ const A=E[i-2], B=E[i+2], l=Math.hypot(B[0]-A[0],B[1]-A[1])||1, nx=-(B[1]-A[1])/l, ny=(B[0]-A[0])/l, k=lit(nx,ny), r=w*(1-taper*i/40)*(h.black?.40:.26)*k; H.push([E[i][0]+nx*r,E[i][1]+ny*r,Math.sin((i-6)/28*Math.PI)*(h.black?2.9:3)+.4]); } if(!dim||h.black&&far) p.b(H,h.light,dim?.6:1,.6);
}
/** a braid of three: every strand comes from the outside, crosses the middle and goes under. w: its width; every: the length of one crossing in widths */
export function plait(p,h,st,w,{every=.62,taper=.3,line=4,seed=1,dim=0,from=0,to=1}={}){
  const E=even(st,90), L=E.length_, n=Math.max(3,Math.round(L/(w*every))), W=u=>w/2*(1-taper*u), at=(u,k)=>{ const v=Math.max(0,Math.min(1,u))*90, i=Math.min(89,Math.floor(v)), t=v-i, a=E[Math.max(0,i-2)], b=E[Math.min(90,i+3)], d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, tx=(b[0]-a[0])/d, ty=(b[1]-a[1])/d, z=W(u)*k, e=(u>1?u-1:u<0?u:0)*L; return [E[i][0]+(E[i+1][0]-E[i][0])*t-ty*z+tx*e,E[i][1]+(E[i+1][1]-E[i][1])*t+tx*z+ty*e]; };
  const LEAF=[[-.16,-1.02],[-.66,-.80],[-1.04,-.20],[-.92,.36],[-.42,.86],[.24,1.20],[.16,.62],[0,-.1]], lit=E[90][1]>E[0][1]?1:-1; if(h.black){ const O=[]; for(let i=0;i<=n*2;i++) O.push(at(i/n/2,-(.86+.12*Math.cos(i*Math.PI)))); for(let i=n*2;i>=0;i--) O.push(at(i/n/2,.86-.12*Math.cos(i*Math.PI))); p.blob(O,K); }
  for(let i=0;i<n*2;i++){ const c=(i*.5+.5)/n, k=i%2?-1:1, d=1/n; if(c<from||c>to) continue; const P=(s,t)=>at(c+t*d*.72,-s*k), M=LEAF.map(([s,t],j)=>[...P(s,t),NaN,j===5]); 
    if(h.black){ p.blob(M.map(a=>[a[0],a[1]]),K); if(dim<2){ const right=(k*lit>0)===false; p.b([[...P(-.26,-.76),.5],[...P(-.72,-.30),w*.082],[...P(-.60,.22),w*.082],[...P(-.10,.76),.5]],h.light,right?1:.66,.5); if(right) p.b([[...P(-.20,-.40),.4],[...P(-.36,0),w*.05],[...P(-.06,.50),.4]],h.light,1,.5); } continue; }
    p.flat(M,h.base); if(dim||k*lit>0&&!dim){ p.clip(M); if(dim) p.tone(M); else p.tone([P(-1.2,-.9),P(-1.2,.6),P(-.2,1.1),P(.3,1.2),P(-.35,.45),P(-.62,-.2),P(-.5,-.9)]); p.e(); } p.ink(M,0,8,line,{lo:.6,ta:0,tb:0});
    p.b([[...P(-.36,-.62),.5],[...P(-.62,-.08),line*.55],[...P(-.32,.52),.5]],h.dark,1,.5); if(!dim) p.b([[...P(-.20,-.70),.4],[...P(-.36,-.10),line*.62],[...P(-.02,.62),.4]],h.light,1,.5); }
}
/** a tie across a tail or a braid: where, which way the hair runs there, how wide */
export function tie(p,[x,y],[dx,dy],w,ink=K,t=8){ const d=Math.hypot(dx,dy)||1, tx=dx/d, ty=dy/d, nx=-ty, ny=tx, q=(a,b)=>[x+nx*a+tx*b,y+ny*a+ty*b,NaN,false], S=[q(-w/2,-t/2),q(0,-t*.34),q(w/2,-t/2),q(w*.56,0),q(w/2,t/2),q(0,t*.66),q(-w/2,t/2),q(-w*.56,0)]; p.black([q(-w/2-2,-t/2-2),q(0,-t*.34-2),q(w/2+2,-t/2-2),q(w*.56+2.4,0),q(w/2+2,t/2+2.4),q(0,t*.66+2.4),q(-w/2-2,t/2+2.4),q(-w*.56-2.4,0)]); if(ink!==K) p.flat(S,ink,false); p.b([[...q(-w*.3,-t*.05).slice(0,2),.4],[...q(w*.05,t*.12).slice(0,2),1.6],[...q(w*.34,-t*.08).slice(0,2),.4]],ink===K?mix(K,[T,.6]):W,1,.3); }
/** one lock by itself: thin at the root, widest before the middle, drawn out to a point. dim 1: dotted on its shaded side, 2: all over */
export function tuft(p,h,st,w,{dim=0,root=.45,peak=.35,line=4.6,inks=1,seed=1,n=18}={}){
  const E=even(st,n), prof=u=>u<peak?root+(1-root)*Math.sin(u/peak*Math.PI/2):Math.pow(Math.cos((u-peak)/(1-peak)*Math.PI/2),.8), at=(i,k)=>{ const a=E[Math.max(0,i-1)], b=E[Math.min(n,i+1)], d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, z=w/2*prof(i/n)*k; return [E[i][0]-(b[1]-a[1])/d*z,E[i][1]+(b[0]-a[0])/d*z]; };
  const A=[], B=[]; for(let i=0;i<n;i++){ A.push([...at(i,1),NaN,false]); B.push([...at(i,-1),NaN,false]); } A[0][3]=B[0][3]=true; const M=A.concat([[E[n][0],E[n][1],NaN,true]],B.reverse()); p.flat(M,h.base,!h.black);
  if(!h.black){ if(dim){ p.clip(M); if(dim>1) p.tone(M); else{ const s=E[n][1]>E[0][1]?1:-1, C=[]; for(let i=0;i<=n;i++) C.push(at(i,s*1.1)); for(let i=n;i>=0;i--) C.push(at(i,s*.05)); p.tone(C); } p.e(); } p.ink(M,0,n,line,{lo:.5,ta:0,tb:4}); p.ink(M,n,2*n,line,{lo:.5,ta:4,tb:0}); }
  const L=(k,a,b,z,ink)=>{ const N=[]; for(let j=0;j<=6;j++){ const i=Math.round((a+(b-a)*j/6)*n), q=at(Math.min(n-1,Math.max(0,i)),k); N.push([q[0],q[1],.4+z*Math.sin(Math.PI*j/6)]); } p.b(N,ink); }; const lit=E[n][1]>E[0][1]?-1:1;
  if(!h.black&&inks) L(-lit*(.1+.3*rnd(seed,1)),.06+.1*rnd(seed,2),.7+.2*rnd(seed,3),w*.13+1,h.dark); if(dim<2) L(lit*.42,.16,.62+.2*rnd(seed,4),w*.09+1.2,h.light);
}
/** an outline of uneven locks along a path: long and short, wide and narrow, all pulled down a little. closed */
export function shag(st,{step=26,tall=18,down=8,seed=1,vary=.5,bulge=.16}={}){
  const E=even([...parse(st),parse(st)[0]],260), n=260, L=E.length_; let ar=0; E.forEach((a,i)=>{ const b=E[(i+1)%(n+1)]; ar+=a[0]*b[1]-b[0]*a[1]; }); const sg=ar>0?1:-1, at=d=>{ const v=((d%L)+L)%L/L*n, i=Math.min(n-1,Math.floor(v)), t=v-i, a=E[i], b=E[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[1]-a[1])/l*sg,-(b[0]-a[0])/l*sg]; };
  const W=[]; let sum=0; for(let i=0;sum<L-step*.5;i++){ const w=step*(1-vary+2*vary*rnd(i,seed)); W.push(w); sum+=w; } const O=[], V=[], T_=[]; let d=0; W.forEach((w0,i)=>{ const w=w0*L/sum, h=tall*(.5+.9*rnd(i,seed+3)), lean=(rnd(i,seed+6)-.35)*.9, a=at(d), m=at(d+w*(.5+lean*.4)), b=at(d+w), t=[m[0]+m[2]*h,m[1]+m[3]*h+down*(m[3]<.2?1:.2)], A=[(a[0]+t[0])/2+m[2]*h*bulge*(lean>0?1:-.6),(a[1]+t[1])/2+m[3]*h*bulge*(lean>0?1:-.6)], B=[(b[0]+t[0])/2+m[2]*h*bulge*(lean>0?-.6:1),(b[1]+t[1])/2+m[3]*h*bulge*(lean>0?-.6:1)]; O.push([a[0],a[1],NaN,true],[...A,NaN,false],[...t,NaN,true],[...B,NaN,false]); V.push([a[0],a[1]]); T_.push(t); d+=w; }); O.valleys=V; O.tips=T_; return O;
}
/** a drop of water about to fall */
export const drop=(p,x,y,r)=>{ const s=[[x,y-r*1.9,NaN,true],[x+r*.75,y-r*.2,NaN,false],[x+r*.55,y+r*.85,NaN,false],[x-r*.55,y+r*.85,NaN,false],[x-r*.75,y-r*.2,NaN,false]]; p.black(s.map(a=>[x+(a[0]-x)*1.5,y+(a[1]-y)*1.36-r*.1,NaN,a[3]])); p.flat(s,mix(W,[T,.24]),false); p.dot(x+r*.2,y-r*.1,r*.2,r*.3,W); };
/** a drawing of hair for one head; stages: back (behind everything), shadow (on the skin), front */
export const on=(home,f)=>({home,f,seats:null});
