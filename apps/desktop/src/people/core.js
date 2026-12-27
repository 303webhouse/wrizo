// cast.js: the Graphic Novel cast, alive on a canvas. No libraries, no network.
//
//   draw(ctx, who, {x, y, k, light, hand, only, seed})   a bust; x,y = the middle of the eye line, k = size (.8 = the size it was drawn at: a frame of 408 x 430)
//   toSVG(who, {w, h, k, light, hand})             the same strokes as text. hand: 'novel' (left out), or another painter from more/: see handOf()
//   places(who, {x, y, k})                         where a press lands: {nose:[x,y,r], ...}
//   roll(seed, held)                               a whole person; held = what she has chosen. held.world: only clothes and hats of 'today', 'noir', 'road', 'west' or 'space', and what belongs everywhere. held.people: 'elf' or any other of KIT.people, or 'any': a mixed company
//   settle(who)                                    any list of names, old or new, made complete (what draw really uses)
//
// A dense screen: scale the context (ctx.scale(3,3)) and keep k in page pixels, or multiply k; both give the same picture.
import * as B from './pieces.js';
import {MORE,shelf,arrive,ready} from './more/index.js';
import {WORLDS} from './more/order.js';
import {away as strange} from './more/names.js';
import {PACK} from './more/packs.js';
import {WHERE} from './more/where.js';
import {HIDDEN} from './more/face-hidden.js';                     // measured by tools/hidden.py: under which hair no ear, and no lobe, can be seen
shelf({boxes:B,which:'FACE'});                                                 // the drawings of every other file, into the same boxes
const {K,parse}=B;
const RAD=Math.PI/180, LX=.62, LY=-.785, TILT=2*RAD, COS=Math.cos(TILT), SIN=Math.sin(TILT), HOME=.8, EYE=[43.5,8.5];

// ---------------------------------------------------------------- chance that comes from names: a piece that stays does not shiver
function hash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function chance(a){ return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const TAB=new Float32Array(2048); { const r=chance(7); for(let i=0;i<2048;i++) TAB[i]=r()*2-1; }
function noise(a,x){ const i=Math.floor(x); let u=x-i; u=u*u*(3-2*u); return TAB[(a+i)&2047]*(1-u)+TAB[(a+i+1)&2047]*u; }

// ---------------------------------------------------------------- bends
// thin plate: every seat of one head lands on the same seat of another. The hard half depends on the home head only and is kept.
const RING=[[-340,-60],[-255,-255],[-60,-360],[150,-335],[300,-190],[340,30],[275,255],[90,360],[-130,360],[-300,185]];      // far away nothing moves, so nothing outside the head runs wild
const PLATES={};
function plate(home){
  if(PLATES[home]) return PLATES[home];
  const s=seats(home).concat(RING), n=s.length, m=n+3, A=Array.from({length:m},()=>new Float64Array(2*m));
  for(let i=0;i<n;i++){ for(let j=0;j<n;j++){ const q=(s[i][0]-s[j][0])**2+(s[i][1]-s[j][1])**2; A[i][j]=q>0?q*Math.log(q):0; } A[i][i]+=200; A[i][n]=A[n][i]=1; A[i][n+1]=A[n+1][i]=s[i][0]; A[i][n+2]=A[n+2][i]=s[i][1]; }
  for(let i=0;i<m;i++) A[i][m+i]=1;
  for(let c=0;c<m;c++){ let p=c; for(let r=c+1;r<m;r++) if(Math.abs(A[r][c])>Math.abs(A[p][c])) p=r; [A[c],A[p]]=[A[p],A[c]]; const d=A[c][c]; for(let j=c;j<2*m;j++) A[c][j]/=d;
    for(let r=0;r<m;r++) if(r!==c){ const f=A[r][c]; if(f) for(let j=c;j<2*m;j++) A[r][j]-=f*A[c][j]; } }
  return PLATES[home]={s,n,inv:A.map(r=>r.slice(m))};
}
function bend(home,to){
  to=to.concat(RING);
  const {s,n,inv}=plate(home); let far=0; for(let i=0;i<n;i++) far=Math.max(far,Math.abs(s[i][0]-to[i][0]),Math.abs(s[i][1]-to[i][1])); if(far<1e-6) return null;
  const m=n+3, cx=new Float64Array(m), cy=new Float64Array(m); for(let i=0;i<m;i++){ let a=0,b=0; const r=inv[i]; for(let j=0;j<n;j++){ a+=r[j]*to[j][0]; b+=r[j]*to[j][1]; } cx[i]=a; cy[i]=b; }
  return (x,y)=>{ let a=cx[n]+x*cx[n+1]+y*cx[n+2], b=cy[n]+x*cy[n+1]+y*cy[n+2]; for(let i=0;i<n;i++){ const dx=s[i][0]-x, dy=s[i][1]-y, q=dx*dx+dy*dy; if(q>1e-12){ const u=q*Math.log(q); a+=u*cx[i]; b+=u*cy[i]; } } return [a,b]; };
}
// two seats: move, turn and size a feature without bending it
function carry(a,b,A,C){ const dx=b[0]-a[0], dy=b[1]-a[1], d=dx*dx+dy*dy, ex=C[0]-A[0], ey=C[1]-A[1], zr=(ex*dx+ey*dy)/d, zi=(ey*dx-ex*dy)/d; const f=(x,y)=>[A[0]+zr*(x-a[0])-zi*(y-a[1]),A[1]+zi*(x-a[0])+zr*(y-a[1])]; f.size=Math.hypot(zr,zi); f.key=[zr,zi,f(0,0)[0],f(0,0)[1]].map(v=>v.toFixed(3)).join(); return f; }
const IX={}; B.SEAT.forEach((n,i)=>IX[n]=29+i);
const seats=h=>parse(B.HEADS[h]).map(q=>[q[0],q[1]]).concat(parse(B.SEATS[h]).map(q=>[q[0],q[1]]));
function shift(P,d,k=1){ if(!k) return P; P=P.map(q=>q.slice()); for(const n in d){ const i=n in IX?IX[n]:+n; P[i][0]+=d[n][0]*k; P[i][1]+=d[n][1]*k; } return P; }

// ---------------------------------------------------------------- the brush
const unit=(x,y)=>{ const d=Math.hypot(x,y)||1e-9; return [x/d,y/d]; };
/** smooth curve through nodes [x,y,w,corner]: the two handles of every stretch */
function handles(N,closed){
  const n=N.length, m=closed?n:n-1, out=[];
  const inner=q=>(closed||q>0&&q<n-1)&&!N[q][3];
  const tang=i=>{ const a=N[(i-1+n)%n], p=N[i], b=N[(i+1)%n], da=Math.hypot(p[0]-a[0],p[1]-a[1])||1e-9, db=Math.hypot(b[0]-p[0],b[1]-p[1])||1e-9; return unit((p[0]-a[0])/da*db+(b[0]-p[0])/db*da,(p[1]-a[1])/da*db+(b[1]-p[1])/db*da); };
  const T=N.map((_,i)=>inner(i)?tang(i):null);
  for(let i=0;i<m;i++){
    const j=(i+1)%n, A=N[i], C=N[j], L=Math.hypot(C[0]-A[0],C[1]-A[1]), ch=unit(C[0]-A[0],C[1]-A[1]); let ta=T[i], tb=T[j];
    if(!ta&&!tb) ta=tb=ch;
    else if(!ta){ const k=2*(ch[0]*tb[0]+ch[1]*tb[1]); ta=[ch[0]*k-tb[0],ch[1]*k-tb[1]]; }
    else if(!tb){ const k=2*(ch[0]*ta[0]+ch[1]*ta[1]); tb=[ch[0]*k-ta[0],ch[1]*k-ta[1]]; }
    out.push([A[0]+ta[0]*L/3,A[1]+ta[1]*L/3,C[0]-tb[0]*L/3,C[1]-tb[1]*L/3,L]);
  }
  return out;
}
/** the same curve as samples [x,y,w]; at = the sample index of each node */
function sample(N,closed,step){
  const H=handles(N,closed), n=N.length, out=[], at=[];
  for(let i=0;i<H.length;i++){
    const A=N[i], C=N[(i+1)%n], [ax,ay,bx,by,L]=H[i], k=Math.max(3,Math.floor(L/step)+1), wa=A[2], wb=C[2]; at.push(out.length);
    for(let j=0;j<k;j++){ const u=j/k, v=1-u, a=v*v*v, b=3*v*v*u, c=3*v*u*u, d=u*u*u, e=u*u*(3-2*u)*.6+u*.4; out.push([a*A[0]+b*ax+c*bx+d*C[0],a*A[1]+b*ay+c*by+d*C[1],wa+(wb-wa)*e]); }
  }
  if(!closed){ at.push(out.length); const q=N[n-1]; out.push([q[0],q[1],q[2]]); }
  return [out,at];
}
/** a path as plain numbers: 0 move, 1 line, 2 bow, 3 curve, 4 close, 5 oval. Becomes a Path2D or text when somebody asks */
class Line2 {
  constructor(){ this.c=[]; this.p=null; }
  get path(){
    if(this.p) return this.p; const p=this.p=new Path2D(), c=this.c;
    for(let i=0;i<c.length;) switch(c[i]){
      case 0:p.moveTo(c[i+1],c[i+2]); i+=3; break; case 1:p.lineTo(c[i+1],c[i+2]); i+=3; break; case 2:p.quadraticCurveTo(c[i+1],c[i+2],c[i+3],c[i+4]); i+=5; break;
      case 3:p.bezierCurveTo(c[i+1],c[i+2],c[i+3],c[i+4],c[i+5],c[i+6]); i+=7; break; case 4:p.closePath(); i++; break;
      default:p.moveTo(c[i+1]+c[i+3]*COS,c[i+2]+c[i+3]*SIN); p.ellipse(c[i+1],c[i+2],c[i+3],c[i+4],TILT,0,Math.PI*2,true); p.closePath(); i+=5; }
    return p;
  }
  get text(){
    const c=this.c, f=v=>String(Math.round(v*10)/10); let s='';
    for(let i=0;i<c.length;) switch(c[i]){
      case 0:s+='M'+f(c[i+1])+' '+f(c[i+2]); i+=3; break; case 1:s+='L'+f(c[i+1])+' '+f(c[i+2]); i+=3; break; case 2:s+='Q'+[1,2,3,4].map(j=>f(c[i+j])).join(' '); i+=5; break;
      case 3:s+='C'+[1,2,3,4,5,6].map(j=>f(c[i+j])).join(' '); i+=7; break; case 4:s+='Z'; i++; break;
      default:{ const [,x,y,a,b]=c.slice(i,i+5), X=a*COS, Y=a*SIN, r=v=>String(Math.round(v*100)/100); s+='M'+r(x+X)+' '+r(y+Y)+'A'+r(a)+' '+r(b)+' 2 1 0 '+r(x-X)+' '+r(y-Y)+'A'+r(a)+' '+r(b)+' 2 1 0 '+r(x+X)+' '+r(y+Y)+'Z'; i+=5; } }
    return s;
  }
}
const SCREEN={key:'screen'};
/** the pen: draws in a head's own coordinates, remembers what it drew; nothing here knows a colour, only its recipe */
class Pen {
  constructor(k,warp,seed,ops,level=false){ this.co=level?1:COS; this.si=level?0:SIN; this.k=k; this.w=warp; this.ws=warp&&warp.size||1; this.lw=k**.6; this.r=chance(seed); this.ops=ops; this.st=[]; this.slip=Math.min(1,.45+k*.55); }
  t0(x,y){ x*=this.k; y*=this.k; return [x*this.co-y*this.si,x*this.si+y*this.co]; }
  t(x,y){ if(this.w)[x,y]=this.w(x,y); return this.t0(x,y); }
  nodes(s){ return parse(s).map(n=>{ const q=this.t(n[0],n[1]); return [q[0],q[1],(n[2]||0)*this.lw,!!n[3]]; }); }
  g(){ this.st.push(0); return this; }
  e(){ if(this.st.pop()) this.ops.push({u:1}); return this; }
  clip(s){ const l=new Line2(); this.shape(l,this.nodes(s),0,0); this.ops.push({c:l}); this.st.push(1); return this; }
  /** neighbours of one ink melt into one path; all run the same way round, so none cuts a hole in another */
  to(ink){ const o=this.ops[this.ops.length-1]; if(o&&o.l&&!o.solo&&o.f&&o.f.key===ink.key) return o.l; const l=new Line2(); this.ops.push({f:ink,l}); return l; }
  shape(l,N,dx,dy,back=false){
    let H=handles(N,true), n=N.length, ar=0; for(let i=0;i<n;i++){ const a=N[i], b=N[(i+1)%n], h=H[i]; ar+=a[0]*h[1]-h[0]*a[1]+h[0]*h[3]-h[2]*h[1]+h[2]*b[1]-b[0]*h[3]; }
    const c=l.c; c.push(0,N[0][0]+dx,N[0][1]+dy);
    if((ar<=0)!==back) for(let i=0;i<n;i++){ const b=N[(i+1)%n], h=H[i]; c.push(3,h[0]+dx,h[1]+dy,h[2]+dx,h[3]+dy,b[0]+dx,b[1]+dy); }
    else for(let i=n-1;i>=0;i--){ const a=N[i], h=H[i]; c.push(3,h[2]+dx,h[3]+dy,h[0]+dx,h[1]+dy,a[0]+dx,a[1]+dy); }
    c.push(4);
  }
  flat(s,ink,off=true){ const o=off?this.slip:0; this.shape(this.to(ink),this.nodes(s),2.6*o,1.9*o); return this; }
  /** the side of a shape that turns from the light: the shape, less itself moved d toward the light. Use inside a clip of the same shape */
  rim(s,d,ink=SCREEN){ const l=new Line2(), N=this.nodes(s), q=d*this.k; this.shape(l,N,0,0); this.shape(l,N,LX*q,LY*q,true); this.ops.push({f:ink,l,solo:true}); return this; }
  black(s,ink=K){ this.shape(this.to(ink),this.nodes(s),0,0); return this; }
  tone(s){ this.shape(this.to(SCREEN),this.nodes(s),0,0); return this; }
  dot(x,y,rx,ry=rx,ink=K){ const q=this.t(x,y), z=this.k*this.ws; this.to(ink).c.push(5,q[0],q[1],rx*z,ry*z); return this; }
  /** closed outline through the middles of its points, for shapes of many small points */
  round(l,X,Y){ const c=l.c, n=X.length; if(n<3) return; c.push(0,(X[n-1]+X[0])/2,(Y[n-1]+Y[0])/2); for(let i=0;i<n;i++){ const j=(i+1)%n; c.push(2,X[i],Y[i],(X[i]+X[j])/2,(Y[i]+Y[j])/2); } c.push(4); }
  blob(p,ink){ const q=p.map(a=>this.t(a[0],a[1])); let ar=0; q.forEach((a,i)=>{ const b=q[(i+1)%q.length]; ar+=a[0]*b[1]-b[0]*a[1]; }); if(ar>0) q.reverse(); this.round(this.to(ink),q.map(a=>a[0]),q.map(a=>a[1])); return this; }
  /** one living stroke with two edges */
  stroke(s,ink=K,rough=1){
    const r=this.r, a1=r()*2048|0, a2=r()*2048|0, m=s.length; if(m<3) return this; const X=[],Y=[],U=[],V=[], wob=.35*rough*Math.min(1,this.k+.3); let acc=0;
    for(let i=0;i<m;i++){
      const p=s[i], a=s[i?i-1:0], b=s[i<m-1?i+1:m-1]; let tx=b[0]-a[0], ty=b[1]-a[1]; const d=Math.hypot(tx,ty)||1e-9; tx/=d; ty/=d; if(i) acc+=Math.hypot(p[0]-a[0],p[1]-a[1]);
      const w=Math.max(0,p[2])*(1+.1*rough*noise(a1,acc/9)+.1*rough*noise(a2,(acc+50)/26))/2, o=wob*noise(a2,(acc+200)/26);
      X.push(p[0]-ty*(w+o)); Y.push(p[1]+tx*(w+o)); U.push(p[0]+ty*(w-o)); V.push(p[1]-tx*(w-o));
    }
    this.round(this.to(ink),X.concat(U.reverse()),Y.concat(V.reverse())); return this;
  }
  run(N,step,ink=K,rough=1){ return this.stroke(sample(this.nodes(N.map(a=>[a[0],a[1],a[2],a[3]||false])),false,step)[0],ink,rough); }
  b(s,ink=K,k=1,rough=1){ for(const one of typeof s==='string'?s.split('|'):[s]){ const N=this.nodes(one); if(k!==1) for(const a of N) a[2]*=k; this.stroke(sample(N,false,3.2)[0],ink,rough); } return this; }
  /** living contour: heavy away from the light, thin or gone where it falls */
  ink(s,i0,i1,w,{lo=.38,gap=0,ta=16,tb=16,c=K,pw=1.25}={}){
    const [q,at]=sample(this.nodes(s),true,3.2), n=q.length; let ar=0; for(let i=0;i<n;i++){ const a=q[i], b=q[(i+1)%n]; ar+=a[0]*b[1]-b[0]*a[1]; } const sg=ar>0?1:-1;
    const a=at[i0%at.length], b=at[i1%at.length], I=[]; if(b>a) for(let i=a;i<=b;i++) I.push(i); else { for(let i=a;i<n;i++) I.push(i); for(let i=0;i<=b;i++) I.push(i); }
    const L=[0]; for(let i=1;i<I.length;i++) L.push(L[i-1]+Math.hypot(q[I[i]][0]-q[I[i-1]][0],q[I[i]][1]-q[I[i-1]][1])); const tot=L[L.length-1], kk=Math.max(.35,this.k), out=[];
    I.forEach((i,j)=>{ const p=q[i], A=q[(i-2+n)%n], C=q[(i+2)%n], t=unit(C[0]-A[0],C[1]-A[1]), nx=t[1]*sg, ny=-t[0]*sg, sh=Math.max(0,(1-(nx*LX+ny*LY))/2); let f=lo+(1-lo)*sh**pw; if(gap){ const z=Math.max(0,Math.min(1,(sh-gap)/.14)); f*=z*z*(3-2*z); }
      const ea=ta?Math.min(1,(L[j]+.6)/(ta*kk)):1, eb=tb?Math.min(1,(tot-L[j]+.6)/(tb*kk)):1; out.push([p[0],p[1],w*this.lw*f*ea*(2-ea)*eb*(2-eb)]); });
    return this.stroke(out,c);
  }
  /** tapered strokes pulled out of a black */
  feather(edge,vx,vy,n,w,c=K,lo=.45,bow=.12){
    if(c&&c.lo!==undefined){ lo=c.lo; c=K; }
    const q=sample(this.nodes(edge),false,2)[0], r=this.r, [ex,ey]=this.t0(vx,vy);
    for(let i=0;i<n;i++){
      const u=(i+.5+r()*.5-.25)/n, p=q[Math.max(0,Math.min(q.length-1,Math.floor(u*q.length)))], z=(lo+r()*(1-lo))*(1-.35*Math.abs(u-.5)*2), dx=ex*z, dy=ey*z, W=w*this.lw*(.75+r()*.4);
      this.stroke(sample([[p[0]-dx*.12,p[1]-dy*.12,W],[p[0]+dx*.5-dy*bow,p[1]+dy*.5+dx*bow,W*.62],[p[0]+dx,p[1]+dy,.2]],false,3)[0],c);
    }
    return this;
  }
  /** short hairs scattered in a zone; their places are chosen once, on the home head, and move with it */
  fleck(zone,n,l,ang,w,c=K,spread=.35){
    const r=this.r, z=this.k, lw=this.lw;
    for(const [x0,y0,a,b] of scatter(zone,n,l)){ const t=ang*RAD+(a*2-1)*spread, dx=Math.cos(t)*l*z*(.6+.6*b)/2, dy=Math.sin(t)*l*z/2, [x,y]=this.t(x0,y0); this.stroke([[x-dx,y-dy,w*lw],[x,y,w*lw*.9],[x+dx,y+dy,.15]],c,.4); }
    return this;
  }
  /** one ringlet: a line that winds in on itself */
  curl(x,y,r,a0,turn,w,sq,rot,c=K){ const N=[], cr=Math.cos(rot*RAD), sr=Math.sin(rot*RAD); for(let i=0;i<11;i++){ const u=i/10, a=(a0+turn*u)*RAD, q=r*(1-.62*u), X=Math.cos(a)*q, Y=Math.sin(a)*q*sq; N.push([x+X*cr-Y*sr,y+X*sr+Y*cr,u<1?w*(.35+2.4*u*(1-u)):.3]); } return this.run(N,3,c,.6); }
}
const SCATTER=new Map();
function scatter(zone,n,l){
  const key=zone+n+','+l; let out=SCATTER.get(key); if(out) return out; out=[]; const q=sample(parse(zone).map(a=>[a[0],a[1],0,false]),true,4)[0], r=chance(hash(key)), X=q.map(a=>a[0]), Y=q.map(a=>a[1]), x0=Math.min(...X), x1=Math.max(...X), y0=Math.min(...Y), y1=Math.max(...Y), d=(l*.62)**2;
  const inside=(x,y)=>{ let c=false; for(let i=0,j=q.length-1;i<q.length;j=i++) if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0]) c=!c; return c; };
  for(let t=0;out.length<n&&t<n*60;t++){ const x=x0+r()*(x1-x0), y=y0+r()*(y1-y0); if(!inside(x,y)||out.some(a=>(a[0]-x)**2+(a[1]-y)**2<d)) continue; out.push([x,y,r(),r()]); }
  SCATTER.set(key,out); return out;
}

// ---------------------------------------------------------------- lights: four sets of inks
const DAY={K:'#1A2233',R:'#B8432F',S:'#E4BC83',T:'#5B8785',P:'#F3ECDE',W:'#FBF7EC',V:'#7C5F86',U:'#4C6E98',G:'#75894B'};
export const LIGHTS={
  day:{I:DAY},
  moon:{I:{K:'#0F1830',R:'#71506F',S:'#9DB4CD',T:'#4B6F96',P:'#D3E1EE',W:'#EEF6FC',V:'#6B639B',U:'#456BAE',G:'#4E7F86'}},
  candle:{I:{K:'#2B1710',R:'#B33B1C',S:'#EDA74F',T:'#7D6B3B',P:'#FAE1AB',W:'#FFF0C6',V:'#86484F',U:'#6A6A63',G:'#87873A'}},
  noir:{I:DAY,only:['#0D0D0F','#8E8E92','#FAF9F6'],sk:{dark:{base:0,light:1,glow:2,lipu:1,lipl:1,scar:2},umber:{base:1,light:1,glow:2,lipu:0,lipl:1,scar:2,veil:3},brown:{base:1,light:2,glow:2,lipu:1,lipl:1,scar:2},sea:{base:1,light:2,glow:2,lipu:1,lipl:1,scar:2},tan:{base:2,light:2,glow:2,lipu:1,lipl:1,veil:3}}}
};
const lum=h=>{ const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255); return .3*v[0]+.59*v[1]+.11*v[2]; };

// ---------------------------------------------------------------- a list of names, made complete
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ramp=(v,a,b)=>clamp((v-a)/(b-a),0,1), way=(v,...p)=>{ for(let i=0;i<p.length-2;i+=2) if(v<=p[i+2]) return p[i+1]+(p[i+3]-p[i+1])*ramp(v,p[i],p[i+2]); return p[p.length-1]; };
const MOODS=B.MOODS, HANGS=/^(full|goatee|vandyke|curly|long|forked|braided|wild|wispy)$/;      // beards long enough to hang; stubble is skin
const louder=(m,k)=>{ const o={...m}; for(const n in m.push){ const a=m.push[n]; o[n]=Array.isArray(a)?a.map((v,i)=>(m[n]?m[n][i]:0)+v*k):(m[n]||0)+a*k; } return o; };      // the numbers of a mood, pushed
const GROWN={hair:['thin','bald'],beard:['stubble','full','mustache'],brows:['wild'],top:['evening']};      // nobody under sixteen wears these. More of them come from rows with grown: true
const grown=(g,id)=>!!GROWN[g]&&GROWN[g].includes(id), cloth=h=>!!(B.HAIR[h]&&B.HAIR[h].cloth);      // cloth: what covers the hair has the hair's ink, but it does not go gray
const NATURAL={black:1,brown:1,brick:1,blond:1};            // these go gray with the years, unless who.gray says otherwise
const SAYS={laugh:'laugh',afraid:'gape',surprised:'gape',shout:'gape',angry:'snarl',fangs:'snarl',sad:'down',crying:'down',frown:'down',pout:'down',sly:'smile',smile:'smile',smirk:'smile'}, FITS=/^(glasses|patch|scar|necklace|pendant|choker|scarf)$/, BAREHEAD=/^(crown|circlet|flowers)$/, HORNED=/^(crown|circlet|flowers|browband|sweatband|sunvisor|walkmanphones|maidcap|sailorhat|ostrich)$/;      // what a muzzle says; what of all that is worn on a head also fits a beast's
/** horns, or a fin along the crown: only a few things can be worn there */
const SPIKY=w=>w.extras.some(n=>n==='crest'||(B.EXTRAS[n]||{}).slot==='horns'), HAT=n=>(B.EXTRAS[n]||{}).slot==='hat';
const FOLK=w=>w.people&&B.PEOPLES[w.people]||null, BOTH=new Map();
/** what a head decides, together with what its people decides */
const traits=(h,w)=>{ const t=B.TRAITS[h]||{}, F=w&&FOLK(w), q=F&&F.traits; if(!q) return t; const key=h+'/'+w.people; let o=BOTH.get(key); if(!o){ BOTH.set(key,o={...t,...q,neck:(t.neck||0)+(q.neck||0),frame:(t.frame||1)*(q.frame||1)}); for(const n of ['more','less']) if(q[n]) o[n]=(t[n]||1)*q[n]; for(const n of ['clear','older','jowl','hollow']) if(q[n]&&t[n]) o[n]=Math.max(t[n],q[n]); } return o; };
// ---------------------------------------------------------------- worlds come one by one
const LIES={}; for(const w in WHERE) for(const g in WHERE[w]){ const h=LIES[g]||(LIES[g]={}); for(const id of WHERE[w][g].split(' ')) h[id]=w; }
/** is this piece known, but its world not here yet? Then the person is drawn without it */
const away=(g,id)=>!!(id&&LIES[g]&&LIES[g][id])&&!ready(LIES[g][id]);
/** the worlds this person's pieces come from, in the order of WORLDS. What the common core has needs none. need(who).filter(w=>!has(w)) are those still to come */
export function need(who){ const W=new Set(), look=(g,id)=>{ const w=typeof id==='string'&&LIES[g]&&LIES[g][id]; if(w) W.add(w); }; for(const g in LIES) if(g!=='extras') look(g,who[g]); look('chair',who.held); for(const id of [].concat(who.extras||[])) look('extras',id); return Object.keys(PACK).filter(w=>W.has(w)); }
/** is this world here? The common core (Today, and everything that belongs to no world) always is */
export const has=world=>ready(world);
const COMING=new Map();
/** brings a world, or a list of them: load('road').then(...). Its drawings and rows are in their places when it answers. Asked twice it is brought once; if it cannot be fetched the promise is rejected, and one may ask again */
export function load(world){
  if(Array.isArray(world)) return Promise.all(world.map(load)); if(ready(world)) return Promise.resolve(world); if(!PACK[world]) return Promise.reject(new Error('there is no world named '+world));
  let p=COMING.get(world); if(!p) COMING.set(world,p=PACK[world]().then(m=>{ arrive(m.default,world); return world; },e=>{ COMING.delete(world); throw e; })); return p;
}

export function settle(who){
  const g=(n,d)=>who[n]===undefined?d:who[n], head=B.HEADS[g('head')]?who.head:'square', w={head}; if(B.PEOPLES[who.people]) w.people=who.people; let a=typeof who.age==='number'?clamp(who.age,0,1):null; const F_=FOLK(w), Tr=traits(head,w); if(Tr.max!==undefined) a=Math.min(a===null?0:a,Tr.max); if(Tr.min!==undefined) a=Math.max(a===null?0:a,Tr.min); if(Tr.older&&a!==null) a=Math.min(1,a+Tr.older*ramp(a,.2,.4));
  // a skin may be two, 'tan/fern': her own, and the one she has as long as she is an orc
  const [skin_,own_]=String(g('skin','')).split('/'); w.skin=B.SKINS[skin_]?skin_:'pale'; w.hair=B.HAIR[g('hair')]?who.hair:'short'; if(a!==null&&a<.15&&grown('hair',w.hair)) w.hair='short'; w.hairInk=F_&&F_.beast?(B.HAIR_INKS[who.furInk]?who.furInk:F_.own||'iron'):g('hairInk',g('hair_ink','pepper')); if(!B.HAIR_INKS[w.hairInk]) w.hairInk='pepper'; w.browInk=g('browInk',g('brow_ink',cloth(w.hair)?'black':w.hairInk==='blond'?'brown':(B.HAIR_INKS[w.hairInk]||{}).brows||w.hairInk)); if(!B.HAIR_INKS[w.browInk]) w.browInk=w.hairInk;
  w.nose=B.NOSES[g('nose')]?who.nose:'frank'; w.brows=B.BROWS[g('brows')]?who.brows:'heavy'; w.mouth=B.MOUTHS[g('mouth')]?who.mouth:'tired'; w.beard=B.BEARDS[g('beard')]?who.beard:null; w.coat=who.coat===null?null:B.COATS[g('coat')]?who.coat:away('coat',who.coat)?null:'trench'; w.top=B.TOPS[g('top')]?who.top:w.coat?null:'jumper'; if(w.top&&grown('top',w.top)&&(a===null?+g('child',0)>.4:a<.15)) w.top='dress'; if(w.coat&&grown('coat',w.coat)&&(a===null?+g('child',0)>.4:a<.15)) w.coat=null,w.top=w.top||'jumper'; w.ear=B.EARS[g('ear')]?who.ear:'plain'; w.earOver=(B.HAIR[w.hair]||{}).ears!==false&&!!g('ear_over',!!(B.EARS[w.ear]||{}).over);      // a headscarf covers any ear
  const ex=g('extras',[]); w.extras=(Array.isArray(ex)?ex:[ex]).filter(Boolean); { const E=n=>B.EXTRAS[n], kid=a===null?+g('child',0)>.4:a<.15, bare=(B.HAIR[w.hair]||{}).hat===false; w.extras=w.extras.filter((n,i,all)=>!(bare&&E(n)&&E(n).slot==='hat')&&all.indexOf(n)===i&&!(E(n)&&(kid&&grown('extras',n)||all.slice(i+1).some(m=>m!==n&&E(m)&&(E(m).slot===E(n).slot||E(n).apart&&E(n).apart(E(m))||E(m).apart&&E(m).apart(E(n))))))); } w.mood=B.MOOD_SEATS[g('mood')]||MOODS[g('mood')]?who.mood:null; w.weight=clamp(+g('weight',0)||0,-1,1);
  if(a===null){                                                  // an old list: its own numbers, as they stand
    w.young=+g('young',0); w.old=+g('old',0); w.child=+g('child',0); w.hairline=+g('hairline',0); w.gray=g('gray',1)?1:0; w.thin=+g('thin',0); const y=g('years','fifty'); w.lines=B.LINES[y]?[[y,1]]:[]; w.cords=y==='eighty'?1:0; w.shade=B.SHADES[g('shade')]?who.shade:'side'; w.lids=[0,0]; w.browAge=[0,0,0]; w.bag=1; w.kid=0; w.way='old';
  }else{                                                         // age is one number
    w.way='new'; w.kid=1-ramp(a,0,.25); w.child=Tr.kid?0:w.kid; w.tiny=Tr.tiny||0; w.bag=way(a,0,.3,.28,.36,.5,1); w.young=a<.25?a/.25:1-ramp(a,.25,.5); w.old=ramp(a,.5,1)**1.5; w.shade=B.SHADES[g('shade')]?who.shade:a<.12||a<(Tr.clear||0)?'clear':Tr.soft||a<.2?'soft':'side'; w.hairline=6*w.young;
    w.gray=g('gray',a>=.4?1:0)?1:0; if((NATURAL[w.hairInk]||(B.HAIR_INKS[w.hairInk]||{}).natural)&&(!cloth(w.hair)||F_&&F_.beast)&&who.gray===undefined){ const t=Math.round(ramp(a,.54,.78)*10)/10, u=Math.round(ramp(a,.8,.97)*10)/10; if(t) w.fade=F_&&F_.beast?[r2(t*.28),r2(u*.22)]:[t,u]; } if(F_&&F_.beast&&!w.fade&&/^(iron|ash|silver)$/.test(w.hairInk)&&a>.6) w.fade=[0,r2(Math.round(ramp(a,.56,.95)*10)/10*.62)];
    if(w.gray&&!w.fade){ if(w.hairInk==='black'&&!cloth(w.hair)) w.hairInk='pepper'; if(w.browInk==='black'&&who.browInk===undefined&&who.brow_ink===undefined) w.browInk='pepper'; } w.thin=g('thin',(Tr.neck||0)+way(a,0,26,.25,8,.5,0,1,14)-(w.weight>0?30:16)*w.weight);
    const soft=w.shade!=='side', l=soft?a<.42?null:a<.82?['sixty',.4+.6*ramp(a,.42,.68)]:['eighty',.62+.3*ramp(a,.82,1)]:a<.34?null:a<.77?['fifty',.4+.6*ramp(a,.34,.5)]:['eighty',.66+.34*ramp(a,.77,1)];
    w.lines=l?[[l[0],Math.round(l[1]*20)/20]]:[]; w.cords=a>.77?Math.round((.5+.5*ramp(a,.77,1))*20)/20:0; w.lids=[way(a,0,4.6,.25,4.2,.5,0,1,-.5),way(a,0,0,.25,-1,.5,0,1,2)]; w.browAge=[-2*w.young,-3*w.young,0]; if(a<.15){ w.beard=null; if(grown('brows',w.brows)) w.brows='heavy'; }
  }
  const m0=MOODS[w.mood]||{}, had=(g,n)=>(B.LOUD[g]||{})[n]||0, loud=!m0.less?0:r2(Math.min(1,had('hair',w.hair)+had('beard',w.beard)+had('eyes',who.eyes)+had('head',w.head)+w.extras.reduce((t,n)=>t+had('extras',n),0))), m=loud&&m0.push?louder(m0,loud):m0, old=who.eyes&&typeof who.eyes==='object', bs=g('brow_set',[0,0,0]), e={up:0,low:0,gaze:[0,0],size:1,lash:0,crease:1,iris:'gray'};
  if(old){ Object.assign(e,who.eyes); w.brow=[bs[0]||0,bs[1]||0,bs[2]||0]; }
  else{
    const kind=B.EYE_KINDS[who.eyes]||B.EYE_KINDS.tired; Object.assign(e,kind); Object.defineProperty(e,'kind',{value:B.EYE_KINDS[who.eyes]?who.eyes:'tired'}); e.up=clamp(e.up+w.lids[0]*(w.lids[0]>0?kind.y:1)+1.6*w.kid,-7,7.4); e.low+=w.lids[1]*(kind.up<-3?.5:1); const big=e.up>2;
    if(kind.tired) e.tired=a===null||w.lines.length?0:r2(.85*(1-ramp(a,.3,.36)));
    if(m.fall) e.up-=m.fall; if(m.cap!==undefined) e.up=Math.min(e.up,m.cap); if(m.up!==undefined) e.up=Math.max(e.up,m.up); if(m.dup) e.up+=m.dup; if(m.low!==undefined) e.low=w.mood==='laugh'&&big?-4:m.low; if(m.press!==undefined) e.low=Math.min(e.low,m.press); if(m.gaze&&!(m.less&&kind.cloud)) e.gaze=m.gaze; if(m.size) e.size=m.less?m.size*e.size:m.size; if(m.wet) e.wet=1; if(m.lid) e.lid=1; if(m.rise&&e.deep) e.deep=1-m.rise; if(m.less) e.up=Math.max(e.up,-8); if(m.crease!==undefined&&!kind.fold) e.crease=big?1:m.crease;
    const s=who.eye_set; if(s){ e.up+=s.up||0; e.low+=s.low||0; if(s.gaze) e.gaze=s.gaze; if(s.size) e.size*=s.size; } const q=m.brow||[0,0,0]; const own=m.even&&m.even[w.brows]||[0,0,0], set=q=>[0,1,2].map(i=>q[i]+own[i]+w.browAge[i]+(bs[i]||0)+(i<2&&kind.brow||0)); w.brow=set(q); if(m.far) w.browFar=set(m.far); e.low=Math.max(e.low,-13.2-1.1*e.up);      // lids never cross
  }
  if(who.iris) e.iris=who.iris; w.eyes=e; w.mouthSet={gap:false,lips:1,...g('mouth_set',{})};
  if(!old&&m.mouth&&w.mouth!==m.mouth){ if(!who.mouth_set||who.mouth_set.lips===undefined) w.mouthSet.lips=w.mouth==='tired'?.35:m.less&&w.mouth==='full'?1.25:1; if(m.less&&w.mouth==='fangs') w.mouthSet.fangs=1; if(m.less&&w.beard) w.mouthSet.beard=1; if(loud) w.mouthSet.loud=w.loud=loud; w.mouth=m.mouth; }
  if(m.nod) w.nod=m.nod; if(m.beard&&HANGS.test(w.beard)) w.hang=m.beard;
  w.jaw=B.MOOD_SEATS[w.mouth]?w.mouth:B.MOOD_SEATS[w.mood]?w.mood:null; if(old) w.jaw=B.MOOD_SEATS[w.mood]?w.mood:null;
  // horns, tusks and fins are one choice each, though they are drawn among the extras: who.horns='ramhorns' takes the place of any other, 'none' takes them away; unsaid it is her extras, or what her people carries
  const said=new Set(); for(const g of ['horns','tusks','fins']) if(who[g]){ said.add(g); w.extras=w.extras.filter(n=>(B.EXTRAS[n]||{}).slot!==g); if((B.EXTRAS[who[g]]||{}).slot===g) w.extras.push(who[g]); }
  if(F_){                                                        // a people: its ears instead of ours, its colour over the skin she chose, and what it carries, unless something of hers is in that place
    if(F_.ears&&(who.ear===undefined||!F_.ears.includes(w.ear))) w.ear=F_.ears[0]; w.earOver=(B.HAIR[w.hair]||{}).ears!==false&&!!g('ear_over',!!(B.EARS[w.ear]||{}).over); if(own_&&B.SKINS[own_]&&(F_.skins||[]).includes(own_)) w.skin=own_; else if(F_.skin) w.skin=F_.skin(w.skin,B.SKINS,w,B.HAIR_INKS);
    if(F_.beast){ w.fur=(F_.furs||[]).includes(who.fur)?who.fur:F_.fur||'plain'; w.beard=null; w.jaw=null; w.hair='bald'; w.earOver=false; w.lines=[]; w.cords=0; w.says=SAYS[w.mood||who.mouth]||'shut'; w.extras=w.extras.filter(n=>!B.EXTRAS[n]||FITS.test(B.EXTRAS[n].slot)||BAREHEAD.test(n)); }
    for(const n of F_.extras||[]){ const E=B.EXTRAS[n]; if(E&&!said.has(E.slot)&&!(E.slot==='tusks'&&w.kid>.5)&&!w.extras.some(m=>m===n||(B.EXTRAS[m]||{}).slot===E.slot)) w.extras.push(n); }
    if(SPIKY(w)) w.extras=w.extras.filter(n=>!HAT(n)||HORNED.test(n));      // what does not go over horns is not drawn (and not offered)
  }
  return w;
}

// ---------------------------------------------------------------- hands: who holds the pen. 'novel' is this file's own; others come from more/ and are made when first asked for
const HANDS={novel:{name:'novel',Pen}}; for(const m of MORE) for(const n in m.HANDS||{}) if(m.HANDS[n].make) HANDS[n]={name:n,make:m.HANDS[n].make};
export function handOf(n){ if(n&&typeof n==='object') return n; const h=HANDS[n]||HANDS.novel; if(h.make){ const m=h.make; delete h.make; Object.assign(h,{Pen},m(INNER)); } return h; }
export const hands=()=>Object.keys(HANDS);
/** one more hand, brought by whoever has loaded it: addHand('name', a module with HANDS.name, or that object: {make(T){...}}). Before that nobody draws in it and hands() does not name it; bringing it twice does nothing */
export function addHand(name,h){ const o=h&&(h.HANDS&&h.HANDS[name]||h.make&&h); if(!o||!o.make) throw new Error('addHand: there is no hand named '+name+' in this'); if(!HANDS[name]) HANDS[name]={name,make:o.make}; return HANDS[name]; }
/** one piece drawn by this hand: by its own drawing for it, or by the first one */
const by_=hd=>(P,...a)=>((hd.name!=='novel'&&P[hd.name])||P.f).apply(P,a);

// ---------------------------------------------------------------- one bust, as layers of remembered pieces
const MEMO=new Map(), BENDS=new Map(), MOST=2400;
function keep(map,key,make,most){ let v=map.get(key); if(v!==undefined){ map.delete(key); map.set(key,v); return v; } v=make(); map.set(key,v); if(map.size>most) map.delete(map.keys().next().value); return v; }
const r2=v=>Math.round(v*100)/100;
function build(w){                                               // where every seat of this head stands: with its years, and with its mood on top
  const f=[w.way,w.head,r2(w.young),r2(w.old),r2(w.weight),r2(w.child),r2(w.hairline),...(w.people?[w.people,r2(w.kid||0)]:[])].join();
  return keep(BENDS,'='+f+w.jaw+(w.loud||''),()=>{
    // a child of ten is a blend toward the child's head; the jaw keeps a little more of its own
    let aged=shift(seats(w.head),B.YOUNG,w.young); aged=shift(aged,B.OLD,w.old); if(w.way==='old'){ aged=shift(aged,B.FAT,w.weight); aged=shift(aged,B.CHILD,w.child); } else{ aged=w.weight>0?shift(aged,B.HEAVY,w.weight*(traits(w.head,w).more||1)):shift(aged,B.THIN,-w.weight*(traits(w.head,w).less||1)); if(w.child&&B.HEADS.child){ const kid=seats('child'), t=i=>w.child*(i>3&&i<18?.77:.86); aged=aged.map((q,i)=>[q[0]+(kid[i][0]-q[0])*t(i),q[1]+(kid[i][1]-q[1])*t(i)]); } else if(w.child) aged=shift(aged,B.CHILD,w.child); }
    // the bones of a people, laid over any head; a child of theirs is a child first
    const Fk=FOLK(w), kid_=w.way==='new'?w.kid:w.child; if(Fk&&Fk.head){ const own=seats(w.head), its=seats(Fk.head), ref=seats(Fk.from||'soft'), u=Fk.k*(1-(Fk.beast?.40:.54)*kid_), v=(1-Fk.keeps)*(1-kid_); aged=aged.map((q,i)=>{ const z=kid_&&Fk.beast&&(i<4||i>18&&i<29||i===IX.et||i>=IX.h1)?Fk.k:u*(kid_&&(i>3&&i<18||i>=IX.nb&&i<=IX.mf)?1-(Fk.beast?.40:.56)*kid_:1); return [q[0]+z*(its[i][0]-ref[i][0]-v*(own[i][0]-ref[i][0])),q[1]+z*(its[i][1]-ref[i][1]-v*(own[i][1]-ref[i][1]))]; }); }      // jaw, nose and muzzle grow last
    let now=w.jaw?shift(aged,B.MOOD_SEATS[w.jaw],1+.8*(w.loud||0)):aged; if(w.hairline) now=shift(now,{h1:[4,w.hairline],h2:[8,w.hairline*.7]}); return {aged,now,key:f+','+w.jaw+(w.loud?'*'+w.loud:'')};
  },400);
}
const EDGE={tired:1,laugh:1,afraid:1,smile:0,full:-4.2,sad:3,angry:3,crying:3,sly:2,surprised:-8,proud:3}, cheek=(P,y)=>{ for(let i=3;i<12;i++){ const a=P[i], b=P[i+1]; if(a[1]<=y&&b[1]>=y) return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]||1); } return P[8][0]; };
const token=(tag,n,o)=>({key:tag+'.'+n,f:c=>o(c)[n].f(c)});
const SKT={rim:{key:'sk.rim',f:()=>null},front:{key:'sk.front',f:()=>null},veil:{key:'sk.veil',f:()=>null}}, HT={}, BHT={}, HT2={}; for(const n of ['base','light','glow','lipu','lipl','scar']) SKT[n]=token('sk',n,c=>c.sk); for(const n of ['base','light','dark']){ HT[n]=token('h',n,c=>c.h); BHT[n]=token('bh',n,c=>c.bh); HT2[n]=token('h2',n,c=>c.h2); }
// with some moods the head bows (less than 0) or lifts its chin, about the place where it sits on the neck. What hangs below the chin (long hair, a long beard, a veil) hangs straight down from there, and comes to lie on the shoulders where it always lay
const BOW=[-30,70], bow=(a,f,low)=>{ const c=Math.cos(a*RAD), s=Math.sin(a*RAD), g=(x,y)=>{ if(f)[x,y]=f(x,y); const v=Math.min(y,low), X=BOW[0]+(x-BOW[0])*c+(v-BOW[1])*s, Y=BOW[1]-(x-BOW[0])*s+(v-BOW[1])*c; if(y<=low) return [X,Y]; const t=Math.min(1,(y-low)/190), k=t*t*(3-2*t); return [X+(x-X)*k,Y+(y-low)+(low-Y)*k]; }; if(f&&f.size) g.size=f.size; return g; };
const MUTE=new Proxy({},{get:()=>()=>MUTE});                       // a pen without ink
const irisOf=v=>typeof v==='string'?(B.IRIS[v]||{key:v,f:()=>v}):v||B.IRIS.gray;
function layers(w,k,only,seed,hand){
  const hd=handOf(hand), by=by_(hd);
  const S0=build(w), S=hd.shape?keep(BENDS,'~'+hd.name+S0.key,()=>hd.shape(S0,w),400):S0, colour=!!hd.colour;      // a hand may give every head its own measure; colour: black hair is a colour like any other
  const out=[], small=k<.5, sd=seed?'#'+seed:'', skin=B.SKINS[w.skin], ink=B.HAIR_INKS[w.hairInk], bink=B.HAIR_INKS[w.browInk], sk={...SKT,full:!!skin.full,deep:!!skin.deep}, h={...HT,black:!colour&&!!ink.black&&!w.fade}, bh={...BHT,black:!colour&&!!bink.black&&!(w.fade&&NATURAL[w.browInk])}, K_='|'+k+sd+(hd.name==='novel'?'':'|'+hd.name);
  const yo=r2(Math.max(w.young||0,w.kid||0))+(w.old>.35?'o':'');      // how young: cheek and neck ask
  const nod=w.nod?(f=>bow(w.nod,f,Math.max(S.now[10][1],S.now[11][1],S.now[12][1],S.now[13][1])+6)):null;                          // own: a piece of the body, which stays when the head bows
  const put=(id,name,args,warp,wk,f,own)=>{ out.push({id,ops:keep(MEMO,name+'|'+args+'|'+wk+(nod&&!own?'^'+w.nod:'')+K_,()=>{ const ops=[], g=warp&&warp(), p=new hd.Pen(k,nod&&!own?nod(g):g,hash(name+sd),ops); p.piece=name; f(p,ops); if(p.done) p.done(ops); return ops; },MOST)}); };
  const bendTo=(home,o)=>()=>keep(BENDS,home+'>'+S.key+(o?'#':''),()=>bend(home,o?S.frame:S.now)||0,400)||null, outer=name=>!!S.frame&&(name.startsWith('hair.')||name.startsWith('two.')||!!Hat&&name.startsWith(Hat.n+'/'));      // hair and hats follow the skull, not the eyes
  const sx=r2(1-.17*w.kid-.13*(w.tiny||0)+(w.weight>0?.12:.05)*(w.way==='old'?0:w.weight)), dy=r2(-16*w.kid-20*(w.tiny||0)), body=sx===1&&!dy?null:()=>(x,y)=>[16+(x-16)*sx,y+dy];
  const fit=(id,name,args,P,f)=>put(id,name,args,P.home?bendTo(P.home,outer(name)):body,P.home?S.key:body?sx+','+dy:'',f,!P.home);                                          // bent to the head
  const to=S.aged, two=(P,i)=>{ const s=seats(P.home); return carry(s[IX[P.seats[i]]],s[IX[P.seats[i+1]]],to[IX[P.seats[i]]],to[IX[P.seats[i+1]]]); };    // moved and sized only
  // a beard hangs lower in grief and is pushed forward in anger: [to the front, down, narrower]. Nothing moves above the lip, all of it from the chin on
  const grows=!w.hang?fit:(id,name,args,P,f)=>{ const N=S.now, y0=N[IX.mn][1]-26, y1=(N[11][1]+N[12][1])/2, x0=(N[11][0]+N[12][0])/2, [dx,dy,nr]=w.hang; put(id,name,args,()=>{ const g=bendTo(P.home,false)(); return (x,y)=>{ if(g)[x,y]=g(x,y); const t=clamp((y-y0)/(y1-y0),0,1.3), u=t*t*(3-2*Math.min(1,t)); return [x+dx*u+(x0-x)*nr*u,y+dy*u]; }; },S.key+'~'+w.hang,f); };
  const seat=(id,name,args,P,f)=>{ const a=two(P,0), b=P.seats.length>2?two(P,2):null; put(id,name,args,()=>a,a.key+(b?'/'+b.key:''),(p,ops)=>{ const q=b&&new hd.Pen(k,nod?nod(b):b,hash(name+'far'+sd),ops); if(q) q.piece=name+'/far'; f(p,q); }); };
  const end=()=>hd.finish&&hd.finish(out,{w,k,only,S,sk,put,fit,seat,by})||out;                                                      // a hand may add layers of its own, round the whole head
  const Be=(FOLK(w)||{}).beast, hb=(h.black?'b':'c')+w.gray+(Be&&Be.kin?Be.kin(w.hairInk):''), H=B.HAIR[w.hair], hn='hair.'+w.hair, ha=(h.black?'b':'c')+w.gray, C=w.coat&&B.COATS[w.coat], Bd=w.beard&&!w.extras.some(n=>(B.EXTRAS[n]||{}).hides&&B.EXTRAS[n].hides.includes('beard'))&&B.BEARDS[w.beard], bn='beard.'+w.beard, ba=h.black?'b':'c', X=w.extras.filter(n=>B.EXTRAS[n]).map(n=>({n,...B.EXTRAS[n]})), Hat=X.find(e=>e.slot==='hat'), eyeOnly=X.find(e=>e.eye), hides=n=>X.some(e=>e.hides&&e.hides.includes(n)), noEar=HIDDEN.ear.includes(w.hair)||!!(Hat&&Hat.covers);
  const o_=n=>({h,k,w,hat:!!Hat,small,has:m=>w.extras.includes(m)}), now=stage=>{ for(const e of X) if(e.on.includes(stage)&&!(e.ear&&noEar)&&!(Hat&&!Hat.open&&(e.slot==='horns'||e.nohat))) fit(e.n+(stage===e.on[0]?'':'-'+stage),e.n+'/'+stage,(sk.deep?1:0)+(h.black?'b':'c')+(e.args?e.args(w):''),e,p=>by(e,p,sk,stage,o_())); };
  const under=(up=0)=>Hat&&Hat.on.includes('under')&&fit('under-hat',Hat.n+'/under',up||'',Hat,p=>{ if(up){ const v=p.w; p.w=(x,y)=>{ const q=v?v(x,y):[x,y]; return [q[0]+(Hat.covers?up*.9:0),q[1]-up]; }; } by(Hat,p,sk,'under',o_()); }), out_=()=>Hat&&Hat.on.includes('under')&&out.push({id:'under-hat-end',ops:[{u:1}]});
  // where a hat cuts the hair off, the cut gets a line: the same hair in black, a little higher, under the hair itself
  const cut_=stage=>{ if(!Hat||!Hat.on.includes('under')||h.black) return; under(4.4); fit('hair-edge',hn+'/'+stage,'edge',H,p=>by(H,p,{...sk,base:K,light:K,glow:K,rim:K},{base:K,light:K,dark:K,black:true},stage,{gray:w.gray})); out_(); };
  const h2={...HT2,black:!colour&&!!(ink.two&&ink.two.black)}, two_=stage=>{ if(!ink.two||H.cloth||w.fade) return; const Z={home:ink.home||'square'}; fit('two-tone','two.'+w.hairInk+'/'+stage,w.hair,Z,p=>{ p.clip(typeof ink.where==='function'?ink.where(w.hair,stage):ink.where); }); fit('two-tone-hair',hn+'/'+stage,'two'+(h2.black?'b':'c')+w.gray,H,p=>by(H,p,sk,h2,stage,{gray:w.gray})); out.push({id:'two-tone-end',ops:[{u:1}]}); };
  if(only!=='neck'&&only!=='chest'){ now('back'); cut_('back'); under(); if(Be) fit('hair-back','hair.'+w.people+'/back',hb,Be,p=>by(Be,p,sk,h,'back',{w})); else{ fit('hair-back',hn+'/back',ha,H,p=>by(H,p,sk,h,'back',{gray:w.gray})); two_('back'); } out_(); }
  if(only==='chest'){ now('chest'); return end(); }
  if(only!=='head'){
    if(!only){ if(C) fit('coat-back','coat.'+w.coat+'/back','',C,p=>by(C,p,'back',sk)); if(!C) fit('coat-back','top.'+w.top+'/back','',B.TOPS[w.top],p=>by(B.TOPS[w.top],p,'back',sk)); const tid=C&&!w.top?C.under:w.top, Sh=B.TOPS[tid]; if(Sh&&Sh.bare) fit('chest','top.'+tid+'/skin',sk.full?'full':'',Sh,p=>by(Sh,p,'skin',sk)); else if(!C||C.open||w.top&&w.top!==C.under) fit('chest','chest',sk.full?'full':'',B.CHEST,p=>by(B.CHEST,p,sk)); }
    if(Be) fit('neck','hair.'+w.people+'/neck',hb,{},p=>by(Be,p,sk,h,'neck',{w})); else{ const low=i=>nod?nod()(...S.now[i])[1]:S.now[i][1], up=r2(clamp(161-(low(11)+low(12))/2,-24,52)); put('neck','neck',r2(w.thin)+','+up+(yo?','+yo:''),w.kid?()=>(x,y)=>[x+(y>110?0:Math.min(6,(110-y)/12))*w.kid,y-8*w.kid*Math.max(0,Math.min(1,(y-60)/80))]:null,'n'+r2(w.kid),p=>by(B.NECK,p,sk,w.thin,up,w),true); }      // hangs from the nape and stands on the shoulders: never bent with the jaw
    if(w.cords&&!Be) fit('neck-cords','cords',w.cords,B.CORDS,p=>{ p.lw*=w.cords; by(B.CORDS,p,sk); });
    { const j=r2((1-.55*w.kid)*Math.max(w.weight>.35?ramp(w.weight,.2,1):0,traits(w.head,w).jowl?clamp(traits(w.head,w).jowl+.5*w.weight,0,1):0)); if(w.way==='new'&&j>.05&&!Be) fit('jowl','jowl',j,B.JOWL,p=>by(B.JOWL,p,sk,j)); }
    now('neck');
    if(!only){ if(C&&(!w.top||w.top===C.under)) fit('top','coat.'+w.coat+'/under',sk.full?'full':'',C,p=>by(C,p,'under',sk)); else fit('top','top.'+w.top,sk.full?'full':'',B.TOPS[w.top],p=>by(B.TOPS[w.top],p,undefined,sk)); now('chest'); if(C) fit('coat','coat.'+w.coat+'/front',sk.full?'full':'',C,p=>by(C,p,'front',sk)); }
    now('collar');
  }
  if(only==='neck') return end();
  if(Be){                                                        // the head of a beast: its own drawing from the skull to the muzzle; eyes, lids and mouth go with the mood like everybody's
    const eo={...w.eyes,old:r2(w.old),kid:r2(w.kid),only:eyeOnly?eyeOnly.eye:w.eyes.only||null,iris:irisOf(w.eyes.iris)}, says=w.says, a=hb+(w.old>.3?'o'+r2(w.old):''), part=(id,stage,args='',o={})=>fit(id,(stage==='eyes'?'eyes.':stage==='fur'?'marks.':'hair.')+w.people+'/'+stage,a+args,Be,p=>by(Be,p,sk,h,stage,{w,says,eo,...o}));
    const inside=f=>{ if(Be.skull) fit('within','within.'+w.people,'',Be,p=>{ p.clip(Be.skull); }); f(); if(Be.skull) out.push({id:'within-end',ops:[{u:1}]}); };      // a band ends where the skull ends
    part('head','head'); part('fur','fur',w.fur,{fur:w.fur}); now('ground'); now('lines'); if(!hides('eyes')) part('eyes','eyes',[r2(eo.up),r2(eo.low),eo.gaze.join('/'),eo.size,eo.only,eo.iris.key,eo.kid,eo.wet?1:0].join()); part('brows','brows',w.brow.map(r2).join()+(w.browFar?'/'+w.browFar.map(r2).join():'')); if(!hides('nose')) part('nose','muzzle',says); now('eyes'); inside(()=>now('brows')); now('glasses'); if(hd.name!=='lino') now('shadow'); if(w.extras.includes('circlet')) inside(()=>now('hat')); else now('hat'); part('ear','ear'); now('mask'); now('ears'); now('front'); return end();
  }
  const shape=B.HEADS[w.head], HD={home:w.head};
  fit('head','head.'+w.head,'',HD,p=>by(B.FACEFLAT,p,sk,shape));
  fit('light','planes',sk.full?'full':'',B.PLANES,p=>by(B.PLANES,p,sk));
  now('ground');
  const sh=B.SHADES[w.shade]; fit('shade','shade.'+w.shade,yo,sh,p=>by(sh,p,sk,w));
  { const t=r2(Math.max(w.weight<-.35?ramp(-w.weight,.2,1):0,traits(w.head,w).hollow&&!w.kid?clamp(traits(w.head,w).hollow-.7*w.weight,0,1):0)); if(w.way==='new'&&t>.05&&w.kid<.35) fit('hollow','hollow',t+(yo?','+yo:''),B.HOLLOW,p=>by(B.HOLLOW,p,sk,t,w)); }
  fit('hair-shadow',hn+'/shadow',ha,H,p=>by(H,p,sk,h,'shadow',{gray:w.gray}));
  now('skin'); now('shadow');
  if(Bd) grows('beard-skin',bn+'/skin','',Bd,p=>by(Bd,p,sk,h,'skin'));
  fit('head-line','headline.'+w.head,'',HD,(p,ops)=>{ ops.push({u:1}); by(B.FACELINE,p,sk,shape); });;
  const E=B.EARS[w.ear], ear=()=>{ fit('ear','ear.'+w.ear,'',E,p=>by(E,p,sk)); now('ring'); }; if(!w.earOver) ear();
  const plump=w.weight>.3||traits(w.head,w).plump&&w.weight>-.5;
  for(const [n,s] of w.lines){ const L=B.LINES[n], calm=(MOODS[w.mood]||{calm:2}).calm; fit('lines','lines.'+n,calm+','+s+(plump?'p':''),L,p=>{ p.lw*=s; by(L,p,sk,calm===2?true:calm,plump); }); }
  const HM=B.MARKS[w.head]; if(HM&&(w.kid<.4||traits(w.head,w).kid)) fit('head-marks','marks.'+w.head,(plump?'p':'')+r2(w.old),HM,p=>by(HM,p,sk,w));
  { const F=FOLK(w), M=F&&F.marks; if(M&&w.kid<.4) fit('people-marks','people.'+F.is,(plump?'p':'')+r2(w.old)+','+F.k,M,p=>{ p.lw*=.4+.6*F.k; by(M,p,sk,w); }); }
  const ML=B.MOOD_LINES[w.jaw||w.mood]; if(ML){ const s=w.child>.3||w.young>.7?.7:1; const only=eyeOnly?eyeOnly.eye:w.eyes.only||''; fit('mood-lines','mood.'+(w.jaw||w.mood),s+only+(w.kid>.4?'k':'')+(w.loud?'l'+w.loud:''),ML,p=>{ p.lw*=s; by(ML,p,sk,{kid:s<1||w.kid>.4,only,loud:w.loud||0}); }); }
  if(Bd) grows('beard-lines',bn+'/lines',ba,Bd,p=>{ p.small=small; by(Bd,p,sk,h,'lines'); });
  if(Bd) grows('beard',bn+'/mass',ba,Bd,p=>by(Bd,p,sk,h,'mass'));
  now('lines');
  const M=B.MOUTHS[w.mouth], ms=w.mouthSet; { const s=seats(M.home), mn=to[IX.mn], mf=to[IX.mf], a=carry(s[IX.mn],s[IX.mf],mn,[Math.min(mf[0],cheek(S.now,mf[1])-(EDGE[w.mouth]||0)),mf[1]]); if(!hides('mouth')) put('mouth','mouth.'+w.mouth,(ms.gap?1:0)+','+ms.lips+(ms.fangs?'f':'')+(ms.beard?'b':'')+(ms.loud||''),()=>a,a.key,p=>by(M,p,sk,ms)); }
  if(Bd) grows('moustache',bn+'/moustache',ba,Bd,p=>by(Bd,p,sk,h,'moustache'));
  const N=B.NOSES[w.nose]; if(!hides('nose')) seat('nose','nose.'+w.nose,'',N,p=>by(N,p,sk));
  now('domino');
  const e=hd.name==='lino'&&w.mood==='laugh'&&w.old>.45?{...w.eyes,up:Math.min(w.eyes.up,-4.6),low:Math.min(w.eyes.low,-6.4)}:w.eyes, eo={...e,kind:w.eyes.kind,old:r2(w.old),kid:r2(w.kid),soft:traits(w.head,w).soft?1:0,bag:w.bag,only:eyeOnly?eyeOnly.eye:e.only||null,iris:irisOf(e.iris)}; if(!hides('eyes')) seat('eyes','eyes',[r2(e.up),r2(e.low),e.gaze.join('/'),e.size,e.lash?1:0,e.crease?1:0,r2(w.bag),['tilt','fold','lid','deep','drop','tired'].map(n=>e[n]||0).join('/'),['crinkle','sunk','wing','wet','cloud','mono'].map(n=>e[n]||0).join('/'),eo.only,eo.iris.key,...(hd.name==='novel'?[]:[eo.kind,eo.old,eo.kid,eo.soft])].join(),B.EYES,(a,b)=>by(B.EYES,a,b,sk,eo));
  now('eyes');
  const Br=B.BROWS[w.brows]; if(!hides('brows')) seat('brows','brows.'+w.brows,(bh.black?'b':'c')+w.brow.map(r2).join()+(w.browFar?'/'+w.browFar.map(r2).join():''),Br,(a,b)=>{ if(!w.browFar) by(Br,a,b,bh,...w.brow,sk); else{ by(Br,a,MUTE,bh,...w.brow,sk); by(Br,MUTE,b,bh,...w.browFar,sk); } });       // one brow up, the other down: each is drawn alone
  now('brows'); now('glasses'); now('mask');
  cut_('front'); under(); fit('hair',hn+'/front',ha,H,p=>by(H,p,sk,h,'front',{gray:w.gray})); two_('front'); out_();
  if(w.earOver&&!(Hat&&Hat.covers)) ear();                       // under a hood or a helm no tip of an ear comes out behind
  now('ears'); now('horns'); now('roots'); now('hat'); now('front');
  return end();
}

// ---------------------------------------------------------------- colours of one person in one light
const PALS=new Map();
function palette(w,light,hand){
  const L=LIGHTS[light]||LIGHTS.day, hd=handOf(hand); return keep(PALS,[light,w.skin,w.hairInk,w.browInk,w.fade].join()+(hd.name==='novel'?'':'|'+hd.name),()=>{
    const H=B.HAIR_INKS, old=n=>{ const i=H[n]; if(!w.fade||!(NATURAL[n]||i.natural)) return i; const [t,u]=w.fade, o={dark:i.dark}; for(const q of ['base','light']) o[q]=B.mix(i[q],[H.iron[q],t],[H.white[q],u]); return o; };
    const c={I:L.I,sk:B.SKINS[w.skin],h:old(w.hairInk),bh:old(w.browInk),h2:(B.HAIR_INKS[w.hairInk]||{}).two||null}, seen=new Map();
    const own=L.sk&&(L.sk[w.skin]||B.SKINS[w.skin].noir)||{}, get=t=>{ let v=seen.get(t.key); if(v===undefined){ const n=t.key.startsWith('sk.')?t.key.slice(3):''; if(n==='rim') v=L.only&&own.base===0?L.only[2]:null; else if(n==='front') v=L.only&&own.base===0?L.only[1]:null; else if(n==='veil') v=own.veil?'screen':null; else if(n in own) v=L.only[own[n]]; else{ v=t.f(c); if(L.only){ const y=lum(v); v=L.only[y<.33?0:y<.66?1:2]; } } seen.set(t.key,v); } return v; }; get.black=get(K); return hd.palette?hd.palette(get,{w,light,L,c}):get;
  },200);
}
const TILES=new Map();
function screen(ctx,per,q,color){                                // the dot screen: 45 degrees, one tile, as sharp as the glass allows
  const Q=Math.round(q*8)/8||.125; return keep(TILES,per.toFixed(2)+Q+color,()=>{
    const c=per*Math.SQRT2, n=Math.max(1,Math.round(64/(c*Q))), N=Math.max(4,Math.round(n*c*Q)), u=N/n, r=per*.287*u/c, cv=typeof document!=='undefined'?Object.assign(document.createElement('canvas'),{width:N,height:N}):new OffscreenCanvas(N,N), g=cv.getContext('2d'); g.fillStyle=color; g.beginPath();
    for(let i=0;i<=n;i++) for(let j=0;j<=n;j++) for(const o of [0,.5]){ g.moveTo((i+o)*u+r,(j+o)*u); g.arc((i+o)*u,(j+o)*u,r,0,Math.PI*2); } g.fill();
    const p=ctx.createPattern(cv,'repeat'); p.setTransform(new DOMMatrix([c/u,0,0,c/u,0,0])); return p;
  },60);
}
const grain=k=>k>=HOME?5.4:5.4*Math.sqrt(k/HOME);                 // dots shrink slower than the head: a small print still has a screen
const sizes=k=>{ const b=k>=HOME-1e-6?HOME:Math.max(.06,Math.round(k*50)/50); return [b,k/b]; };

/** what figure.js builds on; not for pages */
export const INNER={addHand:(n,h)=>addHand(n,h),get GROWN(){ return GROWN; },get KIT(){ return KIT; },B,handOf,by:by_,GEO:{Line2,unit,handles,sample,noise,parse,LX,LY,seats,build:w=>build(w)},LIGHTS,TRAITS:B.TRAITS,traits,SKINS:B.SKINS,Pen,keep,MEMO,hash,chance,layers,palette,screen,grain,SCREEN,SKT,settle,clamp,ramp,way,r2,EYE,COS,SIN,shuffle:(a,r)=>shuffle(a,r),dealtTo:(part,id,l)=>dealtTo(part,id,l),letter:s=>{ const q=first(Number.isInteger(s)?s:hash(String(s))%100003); return q.kid?'k':q.woman?'w':'m'; }};      // letter: whom roll(seed) makes, w m or k

export function draw(ctx,who,{x=0,y=0,k=HOME,light='day',hand='novel',only=null,seed=0,near=false}={}){
  const self=handOf(hand); if(self.person) return self.draw(ctx,who,{x,y,k,light,only,seed,near});                // a hand that paints the whole person by itself
  const w=settle(who), m=ctx.getTransform?ctx.getTransform():null, s=m?Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1:1, [b,z]=sizes(k*s), L=layers(w,b,only,seed,hand), pal=palette(w,light,hand);
  ctx.save(); ctx.translate(x,y); ctx.scale(k/b,k/b); ctx.translate(-(EYE[0]*COS-EYE[1]*SIN)*b,-(EYE[0]*SIN+EYE[1]*COS)*b);
  const pat=screen(ctx,grain(b),z,pal.black);
  for(const {ops} of L) for(const o of ops){ if(o.l){ let col=o.f===SCREEN?pat:pal(o.f); if(col==='screen') col=pat; if(col){ ctx.fillStyle=col; ctx.fill(o.l.path); } } else if(o.c){ ctx.save(); ctx.clip(o.c.path); } else ctx.restore(); }
  ctx.restore();
}

export function toSVG(who,{w=408,h=430,k=w/510,light='day',x=w*.61,y=h*.462,hand='novel',only=null,seed=0,ground=null}={}){
  if(handOf(hand).person) return handOf(hand).toSVG(who,{w,h,k,light,x,y,only,seed,ground});
  const hd=handOf(hand), q=settle(who), [b]=sizes(k), L=layers(q,b,only,seed,hd), pal=palette(q,light,hd), z=k/b, f=v=>String(Math.round(v*1000)/1000), p=grain(b), defs=[]; let body='', n=0;
  const tag=hash(JSON.stringify(q)+k+light+(hd.name==='novel'?'':hd.name)).toString(36), ox=x-(EYE[0]*COS-EYE[1]*SIN)*k, oy=y-(EYE[0]*SIN+EYE[1]*COS)*k;
  for(const {id,ops} of L){ let s=''; const open=[]; for(const o of ops){ if(o.l){ if(o.f===SCREEN||pal(o.f)) s+=`<path fill="${o.f===SCREEN||pal(o.f)==='screen'?`url(#dots-${tag})`:pal(o.f)}" d="${o.l.text}"/>`; } else if(o.c){ const i=`c${++n}-${tag}`; defs.push(`<clipPath id="${i}"><path d="${o.c.text}"/></clipPath>`); s+=`<g clip-path="url(#${i})">`; } else s+='</g>'; }
    body+=id==='head'||id==='under-hat'?`<g id="${id}">`+s:id==='head-line'||id==='under-hat-end'?s+'</g>\n':s?`<g id="${id}">${s}</g>\n`:''; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><pattern id="dots-${tag}" width="${f(p)}" height="${f(p)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${f(p/2)}" cy="${f(p/2)}" r="${f(p*.287)}" fill="${pal.black}"/></pattern>${defs.join('')}</defs>${ground?hd.ground?hd.ground(w,h,ground):`<rect width="${w}" height="${h}" fill="${ground}"/>`:''}<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(z)})">\n${body}</g></svg>`;
}

// ---------------------------------------------------------------- what she can choose, in the order it is offered. who[group] = id (extras: a list of ids)
const list=(...a)=>a.map(([id,name,more])=>({id,name,...more}));      // more: sort, world, grown, roll (whom roll() deals it to: w women, m men, k children, o men past fifty; a word or weights)
export const KIT={
  people:list([null,'Human']), horns:[], tusks:[], fins:[], fur:[],      // who.horns ... : one choice each; the peoples of The Road fill them
  head:list(['square','Square',{roll:'m'}],['young','Young',{roll:'w'}],['child','Child',{roll:'k'}],['soft','Oval',{roll:'w'}],['round','Round',{roll:'wm'}],['long','Long',{roll:'wm'}],['heavy','Heavy',{roll:'m'}],['gaunt','Gaunt',{roll:'m'}]),
  hair:list(['short','Swept Back',{sort:'Short',roll:'mok'}],['waves','Waves',{sort:'Short',roll:'wmok'}],['set','Pinned Rolls',{sort:'Tied',roll:'w'}],['straight','Long Straight',{sort:'Long',roll:'wk'}],['bob','Bob',{sort:'Short',roll:'wk'}],['braids','Braids',{sort:'Long',roll:'wk'}],['crop','Close Coils',{sort:'Short',roll:'wmk'}],['coils','Tied-Up Coils',{sort:'Tied',roll:'w'}],['scarf','Headscarf',{sort:'Covered',roll:'w'}],['thin','Thinning',{sort:'None',roll:'o',grown:true}],['bald','Bald Crown',{sort:'None',roll:'o',grown:true}]),
  hairInk:list(['black','Black'],['brown','Brown'],['brick','Red'],['blond','Blond'],['pepper','Going Gray'],['iron','Gray'],['white','White']),
  beard:list([null,'Clean Shaven',{roll:{m:4}}],['stubble','Stubble',{roll:{m:3},grown:true}],['mustache','Mustache',{roll:{m:1.6},grown:true}],['full','Full Beard',{roll:{m:2},grown:true}]),
  brows:list(['heavy','Heavy',{roll:{m:5}}],['straight','Straight',{roll:{m:3}}],['young','Soft',{roll:{w:3,m:2,k:1}}],['fine','Fine',{roll:{w:3}}],['arched','Arched',{roll:{w:2}}],['wild','Wild',{roll:{o:1},grown:true}]),
  eyes:list(['tired','Tired',{roll:{m:4}}],['open','Clear',{roll:{w:2,m:2,k:3}}],['wide','Wide',{roll:{k:1}}],['lashes','Long Lashes',{roll:{w:5}}],['smooth','Smooth Lids',{roll:{w:2,m:1.4,k:1}}],['narrow','Narrow',{roll:{m:2}}],['heavy','Heavy Lids',{roll:{w:1,m:2}}],['deep','Deep Set',{roll:{w:1,m:2}}]),
  iris:list(['gray','Gray',{roll:3}],['clear','Blue Gray',{roll:2}],['brown','Brown',{roll:4}],['amber','Amber']),
  nose:list(['frank','Broken Nose',{roll:'m'}],['broad',"Boxer's Nose",{roll:'m'}],['small','Small Nose',{roll:{w:2,m:1,k:1}}],['turned','Turned Up',{roll:'wk'}],['long','Long Nose',{roll:'wm'}],['hooked','Aquiline',{roll:'wm'}]),
  mouth:list(['tired','Tight Lips',{roll:{m:5}}],['smile','Soft Smile',{roll:{w:4,m:2,k:4}}],['full','Full Lips',{roll:{w:4,m:2,k:4}}],['laugh','Laughing'],['afraid','Open Mouth']),
  ear:list(['plain','Plain'],['pointed','Pointed']),
  skin:list(['pale','Pale',{roll:1}],['rose','Rosy',{roll:1}],['olive','Olive',{roll:1}],['tan','Tan',{roll:1}],['brown','Brown',{roll:1}],['umber','Umber',{roll:1}],['dark','Dark',{roll:1}],['sea','Sea Green']),
  coat:list([null,'No Coat'],['trench','Belted Coat',{world:'noir'}],['wool','Wool Coat'],['parka','Winter Coat',{world:'today'}],['captain','Captain’s Coat',{world:'road'}],['jacket','Suit Jacket'],['cloak','Cloak',{world:'road'}]),
  top:list(['jumper','Sweater',{roll:'wmk'}],['shirt','Shirt',{roll:'wmk'}],['blouse','Blouse',{roll:'wm'}],['tie','Loosened Tie',{roll:'wm',world:'noir'}],['scrubs','Scrubs',{roll:'wmk',world:'today'}],['dress','Dress',{roll:'wk'}],['evening','Long Dress',{roll:'w',world:'noir',grown:true}],['linen','Laced Shirt',{roll:'wm',world:'road'}],['tunic','Tunic',{roll:'wmk',world:'road'}]),
  extras:list(['glasses','Glasses',{sort:'Glasses'}],['brass','Brass Glasses',{sort:'Glasses'}],['hat','Brimmed Hat',{sort:'Hats'}],['patch','Eye Patch',{sort:'Worn'}],['scar','Scar',{sort:'Marks'}],['horns','Horns',{sort:'Not Human',part:'horns'}]),
  mood:list([null,'At Rest'],['laugh','Laughing'],['sad','Sad'],['angry','Angry'],['afraid','Afraid'],['surprised','Surprised'],['crying','Crying'],['sly','Sly'],['proud','Proud'])
};
KIT.furInk=KIT.hairInk;      // the color of a fur is chosen from the same inks, but it is a field of its own: who.furInk. Unsaid a wolf is gray and a fox is red, and her hair keeps its color for the day when she is human again
/** WORLDS: what the worlds are called, in the order they are offered; a row says world: 'noir'. All of them are named from the start (more/order.js), here or not */
const FIRST=['today','noir','road','west','space'];      // when no world is asked for, a face gets its clothes from these five: a world that comes later must not change who a number is
export {WORLDS};
/** does this row belong to that world? Rows without a world belong to every one; also:['noir'] is a second home; not:['road'] says where it is out of place (more/names.js) */
export const inWorld=(row,world)=>!(row.not&&row.not.includes(world))&&(!row.world||!world||row.world===world||!!row.also&&row.also.includes(world));
shelf({lists:KIT,which:'KIT',then(){                                // the rows of every other file, and what has to be known of them
  for(const o of KIT.hair){ const h=B.HAIR[o.id]; if(h){ if(o.cloth) h.cloth=true; if(o.ears===false||o.ears==='covered') h.ears=false; if(o.nohat) h.hat=false; } }
  for(const g in KIT) for(const o of KIT[g]) if(o.grown){ const G=GROWN[g]||(GROWN[g]=[]); if(!G.includes(o.id)) G.push(o.id); }
}});

/** KIT for this person: without what a child does not wear, without hats where the hair (or what covers it) takes none */
export function offers(who){
  const w=settle(who), out={...KIT}, H=B.HAIR[w.hair], Fk=FOLK(w); if(w.way==='new'?w.kid>=.4:w.child>.4) for(const g in GROWN) out[g]=KIT[g].filter(o=>!GROWN[g].includes(o.id));
  const E=o=>B.EXTRAS[o.id]||{}, hat=w.extras.map(n=>B.EXTRAS[n]||{}).find(e=>e.slot==='hat'), wrapped=!!(hat&&hat.covers), noEar=wrapped||HIDDEN.ear.includes(w.hair), noLobe=wrapped||HIDDEN.lobe.includes(w.hair);
  if(H.hat===false) out.extras=out.extras.filter(o=>E(o).slot!=='hat'); if(noLobe) out.extras=out.extras.filter(o=>E(o).slot!=='earring'); if(noEar){ out.extras=out.extras.filter(o=>!E(o).ear); out.ear=out.ear.filter(o=>o.id==='plain'||(B.EARS[o.id]||{}).over&&!wrapped); } if(hat&&!hat.open) out.extras=out.extras.filter(o=>E(o).slot!=='horns');
  if(Fk&&Fk.ears) out.ear=noEar?[]:Fk.ears.map(n=>KIT.ear.find(o=>o.id===n)).filter(Boolean); if(Fk&&Fk.skins&&!Fk.beast||Fk&&Fk.skins&&w.skin.startsWith('lizard')){ const own=Fk.skins.map(n=>KIT.skin.find(o=>o.id===n)).filter(Boolean), theirs=o=>o.world==='road'||/^(sea|ash|moss|violet|blue)$/.test(o.id); out.skin=[...own,...KIT.skin.filter(o=>!theirs(o)),...KIT.skin.filter(o=>theirs(o)&&!own.includes(o))]; }      // a people's own skins first, then ours in its colour, then the others'
  if(SPIKY(w)) out.extras=out.extras.filter(o=>!HAT(o.id)||HORNED.test(o.id)); else if(w.extras.some(n=>HAT(n)&&!HORNED.test(n))){ out.horns=out.horns.filter(o=>o.id==='none'); out.fins=out.fins.filter(o=>o.id!=='crest'); }
  if(!Fk||Fk.is!=='sea') out.fins=[]; out.fur=Fk&&Fk.beast?(Fk.furs||[]).map(n=>KIT.fur.find(o=>o.id===n)).filter(Boolean):[]; out.furInk=Fk&&Fk.beast?KIT.hairInk:[]; if(Fk&&Fk.beast) out.horns=out.tusks=[]; if(Fk&&Fk.beast){ for(const g of ['hair','hairInk','beard','brows','nose','mouth','ear',...(w.skin.startsWith('fur.')?['skin']:[])]) out[g]=[]; out.extras=out.extras.filter(o=>FITS.test(E(o).slot)||BAREHEAD.test(o.id)); }      // an empty list: this part is not for them
  return out;
}

/** what a part is called for this person, where it is not what it is called for us: {furInk:'Fur Color', fur:'Fur'} for a wolf, Feathers for an owl, {} for a human */
export const words=who=>({...((B.PEOPLES[who&&who.people]||{}).words||{})});

const FRANK={head:'square',skin:'pale',hair:'short',hairInk:'black',nose:'frank',eyes:'tired',brows:'heavy',mouth:'tired',beard:'stubble',coat:'trench',ear:'plain',extras:[],mood:null,age:.5,weight:0};
const but=o=>({...FRANK,...o});
export const TWELVE=[
  {name:'Frank Teller',who:FRANK},
  {name:'His hair',who:but({hair:'waves',hairInk:'brick',gray:0})},
  {name:'His beard',who:but({beard:'full'})},
  {name:'Twenty-five',who:but({age:.25,skin:'young',eyes:'open',beard:null,iris:'clear'})},
  {name:'Eighty',who:but({age:1,skin:'old',hair:'thin',hairInk:'white',brows:'wild',beard:null})},
  {name:'His nose',who:but({nose:'broad'})},
  {name:'Laughing',who:but({mood:'laugh'})},
  {name:'Afraid',who:but({mood:'afraid'})},
  {name:'His skin',who:but({skin:'dark'})},
  {name:'His sister, sixty',who:but({head:'soft',age:.7,skin:'rose',hair:'set',hairInk:'iron',brows:'fine',browInk:'black',eyes:'lashes',mouth:'smile',beard:null,coat:'wool'})},
  {name:'Another head',who:but({head:'round',age:.3,skin:'brown',hair:'coils',nose:'small',brows:'young',eyes:'lashes',iris:'brown',mouth:'full',mouth_set:{gap:true},beard:null,coat:'parka',extras:['glasses'],mood:'laugh'})},
  {name:'Not human, and hurt',who:but({head:'long',age:.3,skin:'sea',hair:'waves',nose:'long',eyes:'tired',iris:'amber',brow_set:[4,-3,0],mouth:'full',beard:null,coat:'captain',ear:'pointed',extras:['patch','scar','horns']})},
  {name:'Broad beard',who:but({head:'round',skin:'brown',hair:'set',nose:'broad',beard:'full'})},
  {name:'Coils and glasses',who:but({head:'long',skin:'dark',hair:'coils',beard:null,mouth:'smile',coat:'wool',extras:['glasses']})},
  {name:'Eighty, in a parka',who:but({head:'soft',age:1,skin:'rose',hair:'thin',hairInk:'white',beard:null,mouth:'smile',coat:'parka'})},
  {name:'Old captain',who:but({head:'round',skin:'sea',hair:'waves',hairInk:'iron',beard:'full',coat:'captain',extras:['patch','horns']})},
  {name:'Coils and a beard',who:but({hair:'coils',beard:'full',coat:'parka',extras:['glasses'],mood:'laugh'})},
  {name:'A fright',who:but({head:'long',age:1,hair:'set',hairInk:'white',nose:'small',brows:'wild',beard:null,coat:'wool',mood:'afraid'})},
  {name:'Red and young',who:but({head:'round',age:.27,skin:'young',hairInk:'brick',nose:'long',weight:1})},
  {name:'White hair, dark skin',who:but({head:'soft',age:.62,skin:'dark',hair:'waves',hairInk:'white',brows:'fine',mouth:'full',beard:null,ear:'pointed',extras:['scar','glasses']})},
  {name:'Twenty, long hair',who:but({head:'young',age:.2,skin:'rose',hair:'straight',hairInk:'brown',nose:'small',eyes:'lashes',brows:'fine',mouth:'full',beard:null,coat:'wool'})},
  {name:'Ten years old',who:but({head:'child',age:0,skin:'brown',hair:'crop',nose:'small',eyes:'open',iris:'brown',brows:'young',mouth:'smile',beard:null,coat:'parka'})},
  {name:'Headscarf',who:but({head:'young',age:.28,skin:'olive',hair:'scarf',hairInk:'brick',nose:'small',eyes:'lashes',iris:'brown',brows:'fine',mouth:'smile',beard:null,coat:'wool'})},
  {name:'Braids',who:but({head:'young',age:.24,skin:'umber',hair:'braids',nose:'small',eyes:'lashes',iris:'brown',brows:'young',mouth:'full',beard:null,coat:'captain'})},
  {name:'A bob and glasses',who:but({head:'round',age:.33,skin:'pale',hair:'bob',hairInk:'black',nose:'small',eyes:'lashes',iris:'brown',brows:'fine',mouth:'full',beard:null,coat:'trench',extras:['glasses']})},
  {name:'Ten, with braids',who:but({head:'child',age:0,skin:'dark',hair:'braids',nose:'small',eyes:'open',iris:'brown',brows:'young',mouth:'full',beard:null,coat:'wool'})},
  {name:'Seventy, close coils',who:but({head:'soft',age:.86,skin:'umber',hair:'crop',nose:'broad',eyes:'open',iris:'brown',brows:'fine',mouth:'smile',beard:null,coat:'wool',extras:['glasses']})},
  {name:'Fifteen',who:but({head:'round',age:.13,skin:'tan',hair:'waves',nose:'small',eyes:'open',iris:'brown',brows:'young',mouth:'tired',beard:null,coat:'parka'})}
];

// ---------------------------------------------------------------- where a press lands
export function places(who,{x=0,y=0,k=HOME,hand='novel',seed=0}={}){                // hand: only needed for a hand with bones of its own
  if(handOf(hand).person) return handOf(hand).places(who,{x,y,k,seed});
  const w=settle(who), P=build(w).now, at=(px,py)=>[x+((px-EYE[0])*COS-(py-EYE[1])*SIN)*k,y+((px-EYE[0])*SIN+(py-EYE[1])*COS)*k], s=n=>P[IX[n]], mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], put=(p,r)=>[...at(p[0],p[1]),r*k];
  const eyes=mid(s('eno'),s('efo')), brows=mid(s('bno'),s('bfo')), mouth=mid(s('mn'),s('mf')), chin=mid(P[11],mouth,.35), ear=mid(s('et'),s('eb'));
  const out={nose:put(mid(s('nr'),s('nt'),.62),26),mouth:put(mouth,28),eyes:put([eyes[0],eyes[1]+2],30),brows:put([brows[0],brows[1]-14],24),beard:put([chin[0]-14,chin[1]+4],28),ear:put([ear[0]-14,ear[1]-4],28),hair:put([P[25][0]+8,P[25][1]+26],52),skin:put([ear[0]+56,ear[1]+44],26),coat:put([-20,290],70),top:put([50,262],34)}, Fk=FOLK(w); if(Fk){ out.people=put(mid(mid(s('nr'),s('nt'),.7),mouth,.3),30); if(Fk.beast) for(const n of ['nose','mouth','brows','beard','ear','skin']) delete out[n]; } return out;
}

// ---------------------------------------------------------------- one whole person
// Seeds in a row (7, 8, 9 ...) are dealt like cards: neighbours never share skin, hair or head; of every nine at least three read as women, one is a child or past seventy, one laughs.
const shuffle=(a,r)=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const row=(tag,cards,i)=>shuffle(cards,chance(hash(tag)))[((i%cards.length)+cards.length)%cards.length];      // the same order for ever: no card twice within one round
function deal(tag,cards,i){ const n=cards.length, t=Math.floor(i/n), hand=u=>shuffle(cards,chance(hash(tag+u))), d=hand(t); if(n>2&&d[0]===hand(t-1)[n-1]) [d[0],d[1]]=[d[1],d[0]]; return d[((i%n)+n)%n]; }
const have=(box,...ids)=>ids.filter(i=>i in box), mod=(a,n)=>((a%n)+n)%n;
const DECKS=new Map(), have_ear={large:2,stuck:2,lobes:1}, POOLS=new Map(), pool=(g,l)=>keep(POOLS,g+l,()=>{ const o={}; for(const q of KIT[g]){ const r=q.roll, v=!r?0:typeof r==='number'?r:typeof r==='string'?+r.includes(l):r[l]||0; if(v) o[q.id]=v; } return o; },400), ids=(g,l)=>Object.keys(pool(g,l)).map(k=>k==='null'?null:k);
shelf({then(){ DECKS.clear(); POOLS.clear(); }});                    // what the dice are dealt from grows with every world
const WOMEN={head:ids('head','w'),hair:ids('hair','w')}, MEN={head:ids('head','m'),hair:ids('hair','m'),old:ids('hair','o'),both:[...new Set([...ids('hair','o'),...ids('hair','m')])]}, KIDS=ids('hair','k');
// Heads and hair are dealt in rounds of twenty, without looking at any other round: a round with an even number deals from one half of the box, the next one from the other half.
// So among nine people in a row no hair comes twice (counted: once in four thousand times), wherever the nine begin, and neighbours never have the same head.
const ROUND=20, HALF=new Map(); for(const g of ['head','hair']) KIT[g].forEach((o,i)=>HALF.set(g+o.id,i%2));
function person(s){                                              // who stands at this seed, before head and hair are dealt
  const r=chance(hash('first'+s)), kind=mod(s,3), woman=kind===0||kind===2&&r()<.45, edge=mod(s,9)===4, kid=edge&&mod(Math.floor(s/9),2)===0&&'child' in B.HEADS;
  const age=kid?r2(r()*.06):edge?r2(.88+r()*.12):r2(deal('age',woman?[.2,.24,.28,.33,.4,.52,.66]:[.21,.27,.33,.41,.49,.58,.72],s)+r()*.03); return {r,woman,kid,age};
}
const round=b=>keep(DECKS,'round'+b,()=>{
  const half=(g,l)=>{ const q=l.filter(v=>HALF.get(g+v)===mod(b,2)); return q.length?q:l; }, hairs=[], heads=[], r=chance(hash('round'+b));
  const take=(g,l,used,gap)=>{ let q=half(g,l), free=q.filter(v=>!used.includes(v)); if(!free.length) free=half(g,MEN.both).filter(v=>!used.includes(v)); if(!free.length) free=q.filter(v=>!used.slice(-gap).includes(v)); if(!free.length) free=q; return free[Math.floor(r()*free.length)]; };
  return [...Array(ROUND)].map((_,i)=>{ const p=person(b*ROUND+i), hair=take('hair',p.kid?KIDS:p.woman?WOMEN.hair:p.age>.75?MEN.old:p.age>.5?MEN.both:MEN.hair,hairs,8); hairs.push(hair); let head='child'; if(!p.kid){ const l=half('head',p.woman?WOMEN.head:MEN.head), near=heads.slice(-3), free=l.filter(v=>!near.includes(v)); head=(free.length?free:l.filter(v=>v!==near[near.length-1]))[Math.floor(r()*(free.length||l.length-1))]; } heads.push(head); return {head,hair}; });
},200);
const first=s=>({...person(s),...round(Math.floor(s/ROUND))[mod(s,ROUND)]});
/** a row may say whom the dice give it to (roll: letters, as for hair); by choice anybody may wear it */
const dealtTo=(part,id,l)=>{ const o=(KIT[part]||[]).find(o=>o.id===id); return !o||!o.roll||(typeof o.roll==='string'?o.roll.includes(l):!!o.roll[l]); };
// Would a writer keep this person? What the dice put together must belong together, so that a dealt face looks like somebody. Most people pass as they are; the others are changed in one or two things, by dice of their own.
const COILY=/^(coils|greatafro|hightop|shortlocs|locs|twopuffs|durag|crownbraid)$/, BIGHAIR=/^(greatafro|bigcurls|wild|verylong|wavybangs|fringe|locs|loosescarf|curtains|mullet)$/, GIRLISH=/^(twopuffs|pigtails|twobraids|highpony)$/, BIGHEAD=/^(heavy|jowled|broad|boxer)$/, MARKS=['vitiligo','birthmark','burn','twoscars','scar','freckles','mole'];
/** the skin at this seed: tightly coiled hair is seldom dealt to the palest. Neighbours still never share a skin: odd and even numbers draw from different lists */
function skinAt(s,hair){ const l=ids('skin'), b=row('skin',l,s); if(!COILY.test(hair)||!/^(pale|rose|fair|olive)$/.test(b)||hash('kept'+s)%(b==='olive'?3:14)===0) return b; const c=(mod(s,2)?['umber','dark','tan']:['brown','deep','bronze']).filter(v=>v!==row('skin',l,s-1)&&v!==row('skin',l,s+1)); return c[hash('skin'+s)%c.length]; }
function liked(w,s,l,world,deep){
  const r=chance(hash('liked'+s)), p=q=>r()<q, one=a=>a[Math.floor(r()*a.length)], m=l==='m', big=BIGHEAD.test(w.head), near=g=>{ const o=[]; for(let i=-8;i<9;i++) if(i&&(g==='hair'||Math.abs(i)<3)) o.push(first(s+i)[g]); return o; }, other=(g,a)=>{ const n=near(g), q=a.filter(v=>!n.includes(v)); return one(q.length?q:a); };
  // a face older than its years; a girl's hair on a woman of fifty; a boy's fringe over a heavy face; pink on a bald man or in a beard
  if(w.head==='weathered'&&w.age<.32) w.head=other('head',['square','long','bony','diamond','narrow']);
  if(l==='w'&&w.age>.45&&GIRLISH.test(w.hair)) w.hair=other('hair',['bun','chignon','lowpony','halfup','crownbraid','waves']);
  if(m&&big&&w.age>.36&&/^(curtains|fringe|spikes|cowlick|locs|wild|mullet)$/.test(w.hair)) w.hair=other('hair',['short','sidepart','crew','buzzed','receding','crop']);
  if(m&&w.age>.5&&/^(hightop|spikes|mohawk|cowlick)$/.test(w.hair)) w.hair=other('hair',['crop','shortcurls','buzzed','receding']);
  if(/^(pink|teal|violet|two)$/.test(w.hairInk)&&(/^(receding|thin|bald|crew)$/.test(w.hair)||m&&w.beard&&w.beard!=='stubble')) w.hairInk=deep?'black':'brown';
  // one heavy thing is enough; and a big head has a nose of its own size
  if(big&&w.weight>.3&&p(m?.7:.35)) w.weight=.3; if(m&&big&&/^(small|snub|button|narrow|turned)$/.test(w.nose)) w.nose=one(['broad','straight','bumped','frank','wide']);
  // eyes that hold their own under much hair; not everything in a face looks down
  if(w.age<.62&&BIGHAIR.test(w.hair)&&/^(heavy|narrow|sleepy|deep|sunken|tired)$/.test(w.eyes)) w.eyes=one(m?['open','upturned','downturned']:['lashes','upturned','open','smooth']);
  if(/^(heavy|bushy|joined|wild|worried)$/.test(w.brows)&&/^(tired|heavy|narrow|sunken|deep|downturned)$/.test(w.eyes)&&/^(tired|frown|pout)$/.test(w.mouth)&&p(.5)) w.mouth=one(['smile','full','smirk']);
  if(/^(overbite|missing)$/.test(w.mouth)&&p(l==='w'?.7:.4)) w.mouth=one(['smile','full']);
  // one mark on the skin tells a story, three are a map; and what is worn belongs to the time and to the wearer
  const mark=MARKS.find(n=>w.extras.includes(n)); w.extras=w.extras.filter(n=>(!MARKS.includes(n)||n===mark)&&!(/^(nosering|lipring|necktattoo)$/.test(n)&&(world&&world!=='today'&&world!=='space'||w.age>.45||/^(mustache|handlebar|walrus|full|curly|long|wild|forked|braided)$/.test(w.beard)))&&!(n==='flowers'&&m)&&!(n==='sunglasses'&&world==='road')); return w;
}
// THE ROAD is walked by others than humans: in every three seeds one is of another people, somewhere among the three. Fourteen peoples in two halves that take turns, each half shuffled anew every time:
// so in ten seeds in a row (three or four of them are not human) no people comes twice, wherever the ten begin. held.people overrules it: 'orc' makes all of them orcs, null all of them human, 'any' brings this mixture into any other world
const OTHERS=['elf orc sea wolf halfelf cat goblin'.split(' '),'dwarf faun giant fox halforc owl lizard'.split(' ')];
const folkAt=s=>{ const j=Math.floor(s/3); if(mod(s,3)!==hash('who'+j)%3) return null; const t=Math.floor(j/7), id=shuffle(OTHERS[mod(t,2)],chance(hash('folk'+t)))[mod(j,7)]; return B.PEOPLES[id]?id:null; };
/** what a people brings by itself stands in no record: ear, horns, tusks, fins and fur are written only where they are something else than what this people carries. Her own skin stays hers; one of her people's own is written behind it ('tan/fern'). So Human is human again, whatever she was */
function brief(w,F,skin){
  const by=slot=>(F.extras||[]).find(n=>(B.EXTRAS[n]||{}).slot===slot)||'none', kid=w.age<.125; if(F.beast||F.ears&&(w.ear===F.ears[0]||!F.ears.includes(w.ear))) delete w.ear;
  for(const g of ['horns','tusks','fins']) if(w[g]===undefined||w[g]===(g==='tusks'&&kid?'none':by(g))||F.beast) delete w[g]; if(!F.beast||w.fur===(F.fur||'plain')) delete w.fur; if(!F.beast||w.furInk===(F.own||'iron')) delete w.furInk;
  if(w.skin!==skin) w.skin=(F.skins||[]).includes(w.skin)?skin+'/'+w.skin:skin;
}
/** what this person has where a part of a people is concerned, chosen or carried: {ear, horns, tusks, fins, fur, furInk, skin}. For a page: the tile that is on */
export function carries(who){ const w=settle(who), F=FOLK(w), slot=s=>w.extras.find(n=>(B.EXTRAS[n]||{}).slot===s)||'none', [a,b]=String(who.skin||'').split('/'); return {ear:w.ear,horns:slot('horns'),tusks:slot('tusks'),fins:slot('fins'),fur:w.fur||null,furInk:F&&F.beast?B.HAIR_INKS[who.furInk]?who.furInk:F.own||'iron':null,skin:F&&b&&(F.skins||[]).includes(b)?b:B.SKINS[a]?a:'pale'}; }
export function roll(seed,held={}){
  const s=Number.isInteger(seed)?seed:hash(String(seed))%100003, q=first(s), {r,woman,kid}=q, w={head:q.head,hair:q.hair,age:q.age}, any=a=>a[Math.floor(r()*a.length)], odds=o=>{ let t=0; for(const k in o) t+=o[k]; t*=r(); for(const k in o) if((t-=o[k])<=0) return k==='null'?null:k; return null; };
  w.skin=skinAt(s,w.hair); const deep=['brown','umber','dark'].includes(w.skin)||!!B.SKINS[w.skin].deepHair, l_=kid?'k':woman?'w':'m';
  const fair=!deep&&['pale','rose','fair'].includes(w.skin), have_=o=>{ const q={}; for(const n in o) if(n in B.HAIR_INKS) q[n]=o[n]; return q; }; w.hairInk=odds(have_(deep?{black:7,brown:2}:fair?{black:2,brown:4,brick:1.3,auburn:1.3,blond:2,ash:1.4}:{black:5,brown:4,auburn:.5})); if(w.age>.12&&w.age<.42&&r()<.07) w.hairInk=odds(have_({pink:1,teal:1,violet:1,silver:.8,two:1.2}))||w.hairInk; w.brows=odds(pool('brows',l_==='m'&&w.age>.8?'o':l_)); if(w.brows==='joined'&&hash('joined'+s)%8>4) w.brows=woman?'young':'straight'; w.eyes=odds(pool('eyes',l_));
  w.nose=odds(pool('nose',l_)); w.mouth=odds(pool('mouth',l_)); w.beard=l_==='m'?odds(pool('beard','m')):null;
  w.iris=deep?'brown':odds(pool('iris')); w.ear=kid||r()>.13?'plain':odds(have_ear);
  // clothes: every coat and every top once round before one comes again. A child takes what a child may wear, and never what stands beside it
  // a row with rule:'everywhere' is dealt by that rule alone (DEAL in more/), and never changes who a number is here
  const W=held.world||null, fits=o=>!o.world||(W?o.world===W:FIRST.includes(o.world)), deck=keep(DECKS,W||'*',()=>[...KIT.coat,...KIT.top].filter(o=>o.id&&!o.rule&&fits(o)).map(o=>[KIT.coat.includes(o)?'coat':'top',o.id]),60), worn=i=>deal('clothes'+(W||''),deck,i); const ok=q=>!(kid&&grown(...q))&&dealtTo(q[0],q[1],l_); let c=worn(s); if(!ok(c)){ const l=deck.filter(q=>ok(q)&&q!==worn(s-1)&&q!==worn(s+1)); c=l[mod(s*7,l.length)]; } w.coat=null; w[c[0]]=c[1];
  // and now and then something on the head, round the neck, on the skin
  const X=[], old=w.age>.8, give=(rate,...l)=>{ if(r()<rate){ const id=any(l.filter(n=>n in B.EXTRAS)); if(id) X.push(id); else r(); } }, hats=keep(DECKS,'hats'+(W||''),()=>KIT.extras.filter(o=>o.sort==='Hats'&&!o.rule&&(W?fits(o):!o.world||o.world==='today'||o.world==='noir')).map(o=>o.id),60);
  give(kid?.12:old?.42:.2,...(kid?['glasses']:old?['glasses','halfmoon','squareglasses','brass']:['glasses','squareglasses','brass',woman?'cateye':'glasses','sunglasses'])); give(kid?.08:woman?.34:.06,'earrings','hoops'); give(fair?.14:.05,'freckles'); give(.05,'mole'); give(.024,'birthmark','vitiligo'); give(kid?.01:.05,'scar','twoscars','burn'); give(kid||!woman?.02:.12,'pearls','pendant','choker'); give(.05,'scarf','bandana'); give(w.age>.15&&w.age<.4?.09:.005,'nosering','lipring','necktattoo'); give(old?.12:.01,'hearing'); give(.13,...hats.filter(n=>!(kid&&grown('extras',n)))); w.extras=X; w.mood=mod(s,9)===7?'laugh':null; w.weight=kid?r2(r()*.4-.2):deal('weight',[-.9,-.4,0,0,.3,.6,1],s); w.height=deal('height',[.05,.25,.4,.5,.6,.75,1],s);      // height: only the whole figure shows it
  if(W&&w.extras.some(n=>strange('extras',n,W))) w.extras=w.extras.map(n=>/^(cateye|squareglasses)$/.test(n)&&strange('extras',n,W)?'brass':n).filter((n,i,a)=>!strange('extras',n,W)&&a.indexOf(n)===i);      // no captain's cap on a knight; glasses are made of brass there
  const out=liked(w,s,l_,W,deep), folk=held.people===undefined?W==='road'?folkAt(s):null:held.people==='any'?folkAt(s):held.people, F=B.PEOPLES[folk];
  if(F){ out.people=folk; const q=chance(hash('taste'+s)); const skin=out.skin; if(F.taste) F.taste(out,{l:l_,p:v=>q()<v,one:(...a)=>a[Math.floor(q()*a.length)],kid,skin}); brief(out,F,skin); Object.assign(out,held,{people:folk}); } else{ Object.assign(out,held); if(held.people!==undefined){ if(folk) out.people=folk; else delete out.people; } } return out;      // a people has a taste of its own: what grows on an orc, what an owl looks like. Whoever is human is who that number always was
}
