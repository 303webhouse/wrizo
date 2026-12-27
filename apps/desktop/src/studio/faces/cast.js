// cast.js: the Graphic Novel cast, alive on a canvas. No libraries, no network.
//
//   draw(ctx, who, {x, y, k, light, only, seed})   a bust; x,y = the middle of the eye line, k = size (.8 = the size it was drawn at: a frame of 408 x 430)
//   toSVG(who, {w, h, k, light})                   the same strokes as text
//   places(who, {x, y, k})                         where a press lands: {nose:[x,y,r], ...}
//   roll(seed, held)                               a whole person; held = what she has chosen
//   settle(who)                                    any list of names, old or new, made complete (what draw really uses)
//
// A dense screen: scale the context (ctx.scale(3,3)) and keep k in page pixels, or multiply k; both give the same picture.
import * as B from './pieces.js';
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
  constructor(k,warp,seed,ops){ this.k=k; this.w=warp; this.ws=warp&&warp.size||1; this.lw=k**.6; this.r=chance(seed); this.ops=ops; this.st=[]; this.slip=Math.min(1,.45+k*.55); }
  t0(x,y){ x*=this.k; y*=this.k; return [x*COS-y*SIN,x*SIN+y*COS]; }
  t(x,y){ if(this.w)[x,y]=this.w(x,y); return this.t0(x,y); }
  nodes(s){ return parse(s).map(n=>{ const q=this.t(n[0],n[1]); return [q[0],q[1],(n[2]||0)*this.lw,!!n[3]]; }); }
  g(){ this.st.push(0); return this; }
  e(){ if(this.st.pop()) this.ops.push({u:1}); return this; }
  clip(s){ const l=new Line2(); this.shape(l,this.nodes(s),0,0); this.ops.push({c:l}); this.st.push(1); return this; }
  /** neighbours of one ink melt into one path; all run the same way round, so none cuts a hole in another */
  to(ink){ const o=this.ops[this.ops.length-1]; if(o&&o.l&&o.f&&o.f.key===ink.key) return o.l; const l=new Line2(); this.ops.push({f:ink,l}); return l; }
  shape(l,N,dx,dy){
    let H=handles(N,true), n=N.length, ar=0; for(let i=0;i<n;i++){ const a=N[i], b=N[(i+1)%n], h=H[i]; ar+=a[0]*h[1]-h[0]*a[1]+h[0]*h[3]-h[2]*h[1]+h[2]*b[1]-b[0]*h[3]; }
    const c=l.c; c.push(0,N[0][0]+dx,N[0][1]+dy);
    if(ar<=0) for(let i=0;i<n;i++){ const b=N[(i+1)%n], h=H[i]; c.push(3,h[0]+dx,h[1]+dy,h[2]+dx,h[3]+dy,b[0]+dx,b[1]+dy); }
    else for(let i=n-1;i>=0;i--){ const a=N[i], h=H[i]; c.push(3,h[2]+dx,h[3]+dy,h[0]+dx,h[1]+dy,a[0]+dx,a[1]+dy); }
    c.push(4);
  }
  flat(s,ink,off=true){ const o=off?this.slip:0; this.shape(this.to(ink),this.nodes(s),2.6*o,1.9*o); return this; }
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
const DAY={K:'#1A2233',R:'#B8432F',S:'#E4BC83',T:'#5B8785',P:'#F3ECDE',W:'#FBF7EC'};
export const LIGHTS={
  day:{I:DAY},
  moon:{I:{K:'#0F1830',R:'#71506F',S:'#9DB4CD',T:'#4B6F96',P:'#D3E1EE',W:'#EEF6FC'}},
  candle:{I:{K:'#2B1710',R:'#B33B1C',S:'#EDA74F',T:'#7D6B3B',P:'#FAE1AB',W:'#FFF0C6'}},
  noir:{I:DAY,only:['#0D0D0F','#8E8E92','#FAF9F6'],sk:{dark:{base:0,light:1,glow:2,lipu:1,lipl:1,scar:2},umber:{base:1,light:1,glow:2,lipu:0,lipl:1,scar:2,veil:3},brown:{base:1,light:2,glow:2,lipu:1,lipl:1,scar:2},sea:{base:1,light:2,glow:2,lipu:1,lipl:1,scar:2},tan:{base:2,light:2,glow:2,lipu:1,lipl:1,veil:3}}}
};
const lum=h=>{ const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255); return .3*v[0]+.59*v[1]+.11*v[2]; };

// ---------------------------------------------------------------- a list of names, made complete
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ramp=(v,a,b)=>clamp((v-a)/(b-a),0,1), way=(v,...p)=>{ for(let i=0;i<p.length-2;i+=2) if(v<=p[i+2]) return p[i+1]+(p[i+3]-p[i+1])*ramp(v,p[i],p[i+2]); return p[p.length-1]; };
const EYE_KINDS={                                              // y: how much of youth's wide lids this eye takes on
  tired:{up:-1,y:.45,tired:1},open:{up:1,y:.52},lashes:{up:3.2,y:.45,lash:1},wide:{up:6.4,low:2.2,y:.15,size:.92,brow:-3},narrow:{up:-4.2,low:-4,y:.12,drop:5},
  heavy:{up:-6.4,low:.6,y:.1,lid:1},smooth:{up:-2.4,low:-1.8,y:.3,crease:0,fold:1,tilt:3.6},deep:{up:-.6,y:.3,deep:1,brow:2}
};
const MOODS={
  laugh:{mouth:'laugh',cap:4,low:-7,gaze:[3,0],crease:0,brow:[-7,-9,3]},
  afraid:{mouth:'afraid',up:8,low:2,size:.8,gaze:[1.5,1],brow:[-19,-4,0]}
};
const GROWN={hair:['thin','bald'],beard:['stubble','full','mustache'],brows:['wild']};      // nobody under sixteen wears these
const NATURAL={black:1,brown:1,brick:1,blond:1};            // these go gray with the years, unless who.gray says otherwise
const NECKS={square:0,soft:16,round:18,long:6,young:20,child:12,heavy:-12,gaunt:12};
const SOFT={soft:1,round:1,young:1,child:1};
export function settle(who){
  const g=(n,d)=>who[n]===undefined?d:who[n], head=B.HEADS[g('head')]?who.head:'square', w={head}; let a=typeof who.age==='number'?clamp(who.age,0,1):null; if(head==='child') a=Math.min(a===null?0:a,.1);
  w.skin=B.SKINS[g('skin')]?who.skin:'pale'; w.hair=B.HAIR[g('hair')]?who.hair:'short'; if(a!==null&&a<.15&&GROWN.hair.includes(w.hair)) w.hair='short'; w.hairInk=g('hairInk',g('hair_ink','pepper')); if(!B.HAIR_INKS[w.hairInk]) w.hairInk='pepper'; w.browInk=g('browInk',g('brow_ink',w.hair==='scarf'?'black':w.hairInk==='blond'?'brown':w.hairInk)); if(!B.HAIR_INKS[w.browInk]) w.browInk=w.hairInk;
  w.nose=B.NOSES[g('nose')]?who.nose:'frank'; w.brows=B.BROWS[g('brows')]?who.brows:'heavy'; w.mouth=B.MOUTHS[g('mouth')]?who.mouth:'tired'; w.beard=B.BEARDS[g('beard')]?who.beard:null; w.coat=B.COATS[g('coat')]?who.coat:'trench'; w.ear=B.EARS[g('ear')]?who.ear:'plain'; w.earOver=!!g('ear_over',w.ear==='pointed');
  const ex=g('extras',[]); w.extras=(Array.isArray(ex)?ex:[ex]).filter(Boolean); w.mood=B.MOOD_SEATS[g('mood')]||MOODS[g('mood')]?who.mood:null; w.weight=clamp(+g('weight',0)||0,-1,1);
  if(a===null){                                                  // an old list: its own numbers, as they stand
    w.young=+g('young',0); w.old=+g('old',0); w.child=+g('child',0); w.hairline=+g('hairline',0); w.gray=g('gray',1)?1:0; w.thin=+g('thin',0); const y=g('years','fifty'); w.lines=B.LINES[y]?[[y,1]]:[]; w.cords=y==='eighty'?1:0; w.shade=B.SHADES[g('shade')]?who.shade:'side'; w.lids=[0,0]; w.browAge=[0,0,0]; w.bag=1; w.kid=0; w.way='old';
  }else{                                                         // age is one number
    w.way='new'; w.kid=1-ramp(a,0,.25); w.child=head==='child'?0:w.kid; w.bag=way(a,0,.3,.28,.36,.5,1); w.young=a<.25?a/.25:1-ramp(a,.25,.5); w.old=ramp(a,.5,1)**1.5; w.shade=B.SHADES[g('shade')]?who.shade:head==='child'||a<.12||head==='young'&&a<.45?'clear':SOFT[head]||a<.2?'soft':'side'; w.hairline=6*w.young;
    w.gray=g('gray',a>=.4?1:0)?1:0; if(NATURAL[w.hairInk]&&w.hair!=='scarf'&&who.gray===undefined){ const t=Math.round(ramp(a,.54,.78)*10)/10, u=Math.round(ramp(a,.8,.97)*10)/10; if(t) w.fade=[t,u]; }
    if(w.gray&&!w.fade){ if(w.hairInk==='black'&&w.hair!=='scarf') w.hairInk='pepper'; if(w.browInk==='black'&&who.browInk===undefined&&who.brow_ink===undefined) w.browInk='pepper'; } w.thin=g('thin',NECKS[head]+way(a,0,26,.25,8,.5,0,1,14)-(w.weight>0?30:16)*w.weight);
    const soft=w.shade!=='side', l=soft?a<.42?null:a<.82?['sixty',.4+.6*ramp(a,.42,.68)]:['eighty',.62+.3*ramp(a,.82,1)]:a<.34?null:a<.77?['fifty',.4+.6*ramp(a,.34,.5)]:['eighty',.66+.34*ramp(a,.77,1)];
    w.lines=l?[[l[0],Math.round(l[1]*20)/20]]:[]; w.cords=a>.77?Math.round((.5+.5*ramp(a,.77,1))*20)/20:0; w.lids=[way(a,0,4.6,.25,4.2,.5,0,1,-.5),way(a,0,0,.25,-1,.5,0,1,2)]; w.browAge=[-2*w.young,-3*w.young,0]; if(a<.15){ w.beard=null; if(GROWN.brows.includes(w.brows)) w.brows='heavy'; }
  }
  const m=MOODS[w.mood]||{}, old=who.eyes&&typeof who.eyes==='object', bs=g('brow_set',[0,0,0]), e={up:0,low:0,gaze:[0,0],size:1,lash:0,crease:1,iris:'gray'};
  if(old){ Object.assign(e,who.eyes); w.brow=[bs[0]||0,bs[1]||0,bs[2]||0]; }
  else{
    const kind=EYE_KINDS[who.eyes]||EYE_KINDS.tired; Object.assign(e,kind); e.up=clamp(e.up+w.lids[0]*(w.lids[0]>0?kind.y:1)+1.6*w.kid,-7,7.4); e.low+=w.lids[1]*(kind.up<-3?.5:1); const big=e.up>2;
    if(kind.tired) e.tired=a===null||w.lines.length?0:r2(.85*(1-ramp(a,.3,.36)));
    if(m.cap!==undefined) e.up=Math.min(e.up,m.cap); if(m.up!==undefined) e.up=Math.max(e.up,m.up); if(m.dup) e.up+=m.dup; if(m.low!==undefined) e.low=w.mood==='laugh'&&big?-4:m.low; if(m.gaze) e.gaze=m.gaze; if(m.size) e.size=m.size; if(m.crease!==undefined&&!kind.fold) e.crease=big?1:m.crease;
    const s=who.eye_set; if(s){ e.up+=s.up||0; e.low+=s.low||0; if(s.gaze) e.gaze=s.gaze; if(s.size) e.size*=s.size; } const q=m.brow||[0,0,0]; w.brow=[0,1,2].map(i=>q[i]+w.browAge[i]+(bs[i]||0)+(i<2&&kind.brow||0)); e.low=Math.max(e.low,-13.2-1.1*e.up);      // lids never cross
  }
  if(who.iris) e.iris=who.iris; w.eyes=e; w.mouthSet={gap:false,lips:1,...g('mouth_set',{})};
  if(!old&&m.mouth&&w.mouth!==m.mouth){ if(who.mouth_set===undefined||who.mouth_set.lips===undefined) w.mouthSet.lips=w.mouth==='tired'?.35:1; w.mouth=m.mouth; }
  w.jaw=B.MOOD_SEATS[w.mouth]?w.mouth:B.MOOD_SEATS[w.mood]?w.mood:null; if(old) w.jaw=B.MOOD_SEATS[w.mood]?w.mood:null;
  return w;
}

// ---------------------------------------------------------------- one bust, as layers of remembered pieces
const MEMO=new Map(), BENDS=new Map(), MOST=2400;
function keep(map,key,make,most){ let v=map.get(key); if(v!==undefined){ map.delete(key); map.set(key,v); return v; } v=make(); map.set(key,v); if(map.size>most) map.delete(map.keys().next().value); return v; }
const r2=v=>Math.round(v*100)/100;
function build(w){                                               // where every seat of this head stands: with its years, and with its mood on top
  const f=[w.way,w.head,r2(w.young),r2(w.old),r2(w.weight),r2(w.child),r2(w.hairline)].join();
  return keep(BENDS,'='+f+w.jaw,()=>{
    // a child of ten is a blend toward the child's head; the jaw keeps a little more of its own
    let aged=shift(seats(w.head),B.YOUNG,w.young); aged=shift(aged,B.OLD,w.old); if(w.way==='old'){ aged=shift(aged,B.FAT,w.weight); aged=shift(aged,B.CHILD,w.child); } else{ aged=w.weight>0?shift(aged,B.HEAVY,w.weight*(w.head==='heavy'?.6:1)):shift(aged,B.THIN,-w.weight*(w.head==='long'||w.head==='gaunt'?.4:w.head==='child'?.6:1)); if(w.child&&B.HEADS.child){ const kid=seats('child'), t=i=>w.child*(i>3&&i<18?.77:.86); aged=aged.map((q,i)=>[q[0]+(kid[i][0]-q[0])*t(i),q[1]+(kid[i][1]-q[1])*t(i)]); } else if(w.child) aged=shift(aged,B.CHILD,w.child); }
    let now=w.jaw?shift(aged,B.MOOD_SEATS[w.jaw]):aged; if(w.hairline) now=shift(now,{h1:[4,w.hairline],h2:[8,w.hairline*.7]}); return {aged,now,key:f+','+w.jaw};
  },400);
}
const EDGE={tired:1,laugh:1,afraid:1,smile:0,full:-4.2}, cheek=(P,y)=>{ for(let i=3;i<12;i++){ const a=P[i], b=P[i+1]; if(a[1]<=y&&b[1]>=y) return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]||1); } return P[8][0]; };
const token=(tag,n,o)=>({key:tag+'.'+n,f:c=>o(c)[n].f(c)});
const SKT={rim:{key:'sk.rim',f:()=>null},front:{key:'sk.front',f:()=>null},veil:{key:'sk.veil',f:()=>null}}, HT={}, BHT={}; for(const n of ['base','light','glow','lipu','lipl','scar']) SKT[n]=token('sk',n,c=>c.sk); for(const n of ['base','light','dark']){ HT[n]=token('h',n,c=>c.h); BHT[n]=token('bh',n,c=>c.bh); }
const irisOf=v=>typeof v==='string'?(B.IRIS[v]||{key:v,f:()=>v}):v||B.IRIS.gray;
function layers(w,k,only,seed){
  const out=[], S=build(w), small=k<.5, sd=seed?'#'+seed:'', skin=B.SKINS[w.skin], ink=B.HAIR_INKS[w.hairInk], bink=B.HAIR_INKS[w.browInk], sk={...SKT,full:!!skin.full,deep:!!skin.deep}, h={...HT,black:!!ink.black&&!w.fade}, bh={...BHT,black:!!bink.black&&!(w.fade&&NATURAL[w.browInk])}, K_='|'+k+sd;
  const put=(id,name,args,warp,wk,f)=>{ out.push({id,ops:keep(MEMO,name+'|'+args+'|'+wk+K_,()=>{ const ops=[]; f(new Pen(k,warp&&warp(),hash(name+sd),ops),ops); return ops; },MOST)}); };
  const bendTo=home=>()=>keep(BENDS,home+'>'+S.key,()=>bend(home,S.now)||0,400)||null;
  const sx=r2(1-.17*w.kid+(w.weight>0?.12:.05)*(w.way==='old'?0:w.weight)), dy=r2(-16*w.kid), body=sx===1&&!dy?null:()=>(x,y)=>[16+(x-16)*sx,y+dy];
  const fit=(id,name,args,P,f)=>put(id,name,args,P.home?bendTo(P.home):body,P.home?S.key:body?sx+','+dy:'',f);                                          // bent to the head
  const to=S.aged, two=(P,i)=>{ const s=seats(P.home); return carry(s[IX[P.seats[i]]],s[IX[P.seats[i+1]]],to[IX[P.seats[i]]],to[IX[P.seats[i+1]]]); };    // moved and sized only
  const seat=(id,name,args,P,f)=>{ const a=two(P,0), b=P.seats.length>2?two(P,2):null; put(id,name,args,()=>a,a.key+(b?'/'+b.key:''),(p,ops)=>f(p,b&&new Pen(k,b,hash(name+'far'+sd),ops))); };
  const H=B.HAIR[w.hair], hn='hair.'+w.hair, ha=(h.black?'b':'c')+w.gray, C=B.COATS[w.coat], Bd=w.beard&&B.BEARDS[w.beard], bn='beard.'+w.beard, ba=h.black?'b':'c', has=n=>w.extras.includes(n);
  const Hat=has('hat')&&B.EXTRAS.hat, under=()=>Hat&&fit('under-hat','hat/under','',Hat,p=>Hat.f(p,sk,'under')), out_=()=>Hat&&out.push({id:'under-hat-end',ops:[{u:1}]});
  if(only!=='neck'){ under(); fit('hair-back',hn+'/back',ha,H,p=>H.f(p,sk,h,'back',{gray:w.gray})); out_(); }
  if(only!=='head'){
    if(!only) fit('coat-back','coat.'+w.coat+'/back','',C,p=>C.f(p,'back'));
    const up=r2(clamp(161-(S.now[11][1]+S.now[12][1])/2,-24,52)); put('neck','neck',r2(w.thin)+','+up,w.kid?()=>(x,y)=>[x+(y>110?0:Math.min(6,(110-y)/12))*w.kid,y-8*w.kid*Math.max(0,Math.min(1,(y-60)/80))]:null,'n'+r2(w.kid),p=>B.NECK.f(p,sk,w.thin,up));      // hangs from the nape and stands on the shoulders: never bent with the jaw
    if(w.cords) fit('neck-cords','cords',w.cords,B.CORDS,p=>{ p.lw*=w.cords; B.CORDS.f(p,sk); });
    { const j=r2((1-.55*w.kid)*Math.max(w.weight>.35?ramp(w.weight,.2,1):0,w.head==='heavy'?clamp(.5+.5*w.weight,0,1):0)); if(w.way==='new'&&j>.05) fit('jowl','jowl',j,B.JOWL,p=>B.JOWL.f(p,sk,j)); }
    if(!only) fit('coat','coat.'+w.coat+'/front','',C,p=>C.f(p,'front'));
  }
  if(only==='neck') return out;
  const shape=B.HEADS[w.head], HD={home:w.head};
  fit('head','head.'+w.head,'',HD,p=>{ p.flat(shape,sk.base); p.clip(shape); });
  fit('light','planes',sk.full?'full':'',B.PLANES,p=>B.PLANES.f(p,sk));
  const sh=B.SHADES[w.shade]; fit('shade','shade.'+w.shade,'',sh,p=>sh.f(p,sk));
  { const t=r2(Math.max(w.weight<-.35?ramp(-w.weight,.2,1):0,w.head==='gaunt'&&!w.kid?clamp(.7-.7*w.weight,0,1):0)); if(w.way==='new'&&t>.05&&w.kid<.35) fit('hollow','hollow',t,B.HOLLOW,p=>B.HOLLOW.f(p,sk,t)); }
  fit('hair-shadow',hn+'/shadow',ha,H,p=>H.f(p,sk,h,'shadow',{gray:w.gray}));
  if(Hat) fit('hat-shadow','hat/shadow','',Hat,p=>Hat.f(p,sk,'shadow'));
  if(Bd) fit('beard-skin',bn+'/skin','',Bd,p=>Bd.f(p,sk,h,'skin'));
  fit('head-line','headline.'+w.head,'',HD,(p,ops)=>{ ops.push({u:1}); p.ink(shape,27,10,7.6,{lo:.42,tb:0}); p.ink(shape,10,17,8.6,{lo:.42,ta:0}); p.ink(shape,18,28,6,{lo:.4}); });
  const E=B.EARS[w.ear], ear=()=>fit('ear','ear.'+w.ear,'',E,p=>E.f(p,sk)); if(!w.earOver) ear();
  const plump=w.weight>.3||w.head==='heavy'&&w.weight>-.5;
  for(const [n,s] of w.lines){ const L=B.LINES[n], calm=w.mood==='afraid'?0:w.mood==='laugh'?1:2; fit('lines','lines.'+n,calm+','+s+(plump?'p':''),L,p=>{ p.lw*=s; L.f(p,sk,calm===2?true:calm,plump); }); }
  const ML=B.MOOD_LINES[w.jaw||w.mood]; if(ML){ const s=w.child>.3||w.young>.7?.7:1; fit('mood-lines','mood.'+(w.jaw||w.mood),s,ML,p=>{ p.lw*=s; ML.f(p,sk); }); }
  if(Bd) fit('beard-lines',bn+'/lines',ba,Bd,p=>{ p.small=small; Bd.f(p,sk,h,'lines'); });
  if(Bd) fit('beard',bn+'/mass',ba,Bd,p=>Bd.f(p,sk,h,'mass'));
  const M=B.MOUTHS[w.mouth], ms=w.mouthSet; { const s=seats(M.home), mn=to[IX.mn], mf=to[IX.mf], a=carry(s[IX.mn],s[IX.mf],mn,[Math.min(mf[0],cheek(S.now,mf[1])-(EDGE[w.mouth]||0)),mf[1]]); put('mouth','mouth.'+w.mouth,(ms.gap?1:0)+','+ms.lips,()=>a,a.key,p=>M.f(p,sk,ms)); }
  if(Bd) fit('moustache',bn+'/moustache',ba,Bd,p=>Bd.f(p,sk,h,'moustache'));
  const N=B.NOSES[w.nose]; seat('nose','nose.'+w.nose,'',N,p=>N.f(p,sk));
  const e=w.eyes, eo={...e,bag:w.bag,only:has('patch')?'near':e.only||null,iris:irisOf(e.iris)}; seat('eyes','eyes',[r2(e.up),r2(e.low),e.gaze.join('/'),e.size,e.lash?1:0,e.crease?1:0,r2(w.bag),['tilt','fold','lid','deep','drop','tired'].map(n=>e[n]||0).join('/'),eo.only,eo.iris.key].join(),B.EYES,(a,b)=>B.EYES.f(a,b,sk,eo));
  if(has('scar')) fit('scar','scar','',B.EXTRAS.scar,p=>B.EXTRAS.scar.f(p,sk));
  const Br=B.BROWS[w.brows]; seat('brows','brows.'+w.brows,(bh.black?'b':'c')+w.brow.map(r2).join(),Br,(a,b)=>Br.f(a,b,bh,...w.brow));
  if(has('patch')) fit('patch','patch','',B.EXTRAS.patch,p=>B.EXTRAS.patch.f(p,sk));
  if(has('glasses')||has('brass')){ const br=has('brass'); fit('glasses','glasses',(sk.deep?1:0)+(br?'b':''),B.EXTRAS.glasses,p=>B.EXTRAS.glasses.f(p,sk,{brass:br})); }
  under(); fit('hair',hn+'/front',ha,H,p=>H.f(p,sk,h,'front',{gray:w.gray})); out_();
  if(w.earOver) ear();
  if(Hat) fit('hat','hat','',Hat,p=>Hat.f(p,sk));
  if(has('horns')&&!Hat){ fit('horns','horns','',B.EXTRAS.horns,p=>B.EXTRAS.horns.f(p,sk)); fit('horn-roots','roots','',B.EXTRAS.roots,p=>B.EXTRAS.roots.f(p,sk,h)); }
  return out;
}

// ---------------------------------------------------------------- colours of one person in one light
const PALS=new Map();
function palette(w,light){
  const L=LIGHTS[light]||LIGHTS.day; return keep(PALS,[light,w.skin,w.hairInk,w.browInk,w.fade].join(),()=>{
    const H=B.HAIR_INKS, old=n=>{ const i=H[n]; if(!w.fade||!NATURAL[n]) return i; const [t,u]=w.fade, o={dark:i.dark}; for(const q of ['base','light']) o[q]=B.mix(i[q],[H.iron[q],t],[H.white[q],u]); return o; };
    const c={I:L.I,sk:B.SKINS[w.skin],h:old(w.hairInk),bh:old(w.browInk)}, seen=new Map();
    const own=L.sk&&L.sk[w.skin]||{}, get=t=>{ let v=seen.get(t.key); if(v===undefined){ const n=t.key.startsWith('sk.')?t.key.slice(3):''; if(n==='rim') v=L.only&&own.base===0?L.only[2]:null; else if(n==='front') v=L.only&&own.base===0?L.only[1]:null; else if(n==='veil') v=own.veil?'screen':null; else if(n in own) v=L.only[own[n]]; else{ v=t.f(c); if(L.only){ const y=lum(v); v=L.only[y<.33?0:y<.66?1:2]; } } seen.set(t.key,v); } return v; }; get.black=get(K); return get;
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

export function draw(ctx,who,{x=0,y=0,k=HOME,light='day',only=null,seed=0}={}){
  const w=settle(who), m=ctx.getTransform?ctx.getTransform():null, s=m?Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1:1, [b,z]=sizes(k*s), L=layers(w,b,only,seed), pal=palette(w,light);
  ctx.save(); ctx.translate(x,y); ctx.scale(k/b,k/b); ctx.translate(-(EYE[0]*COS-EYE[1]*SIN)*b,-(EYE[0]*SIN+EYE[1]*COS)*b);
  const pat=screen(ctx,grain(b),z,pal.black);
  for(const {ops} of L) for(const o of ops){ if(o.l){ let col=o.f===SCREEN?pat:pal(o.f); if(col==='screen') col=pat; if(col){ ctx.fillStyle=col; ctx.fill(o.l.path); } } else if(o.c){ ctx.save(); ctx.clip(o.c.path); } else ctx.restore(); }
  ctx.restore();
}

export function toSVG(who,{w=408,h=430,k=w/510,light='day',x=w*.61,y=h*.462,only=null,seed=0,ground=null}={}){
  const q=settle(who), [b]=sizes(k), L=layers(q,b,only,seed), pal=palette(q,light), z=k/b, f=v=>String(Math.round(v*1000)/1000), p=grain(b), defs=[]; let body='', n=0;
  const tag=hash(JSON.stringify(q)+k+light).toString(36), ox=x-(EYE[0]*COS-EYE[1]*SIN)*k, oy=y-(EYE[0]*SIN+EYE[1]*COS)*k;
  for(const {id,ops} of L){ let s=''; const open=[]; for(const o of ops){ if(o.l){ if(o.f===SCREEN||pal(o.f)) s+=`<path fill="${o.f===SCREEN||pal(o.f)==='screen'?`url(#dots-${tag})`:pal(o.f)}" d="${o.l.text}"/>`; } else if(o.c){ const i=`c${++n}-${tag}`; defs.push(`<clipPath id="${i}"><path d="${o.c.text}"/></clipPath>`); s+=`<g clip-path="url(#${i})">`; } else s+='</g>'; }
    body+=id==='head'||id==='under-hat'?`<g id="${id}">`+s:id==='head-line'||id==='under-hat-end'?s+'</g>\n':s?`<g id="${id}">${s}</g>\n`:''; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><pattern id="dots-${tag}" width="${f(p)}" height="${f(p)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${f(p/2)}" cy="${f(p/2)}" r="${f(p*.287)}" fill="${pal.black}"/></pattern>${defs.join('')}</defs>${ground?`<rect width="${w}" height="${h}" fill="${ground}"/>`:''}<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(z)})">\n${body}</g></svg>`;
}

// ---------------------------------------------------------------- what she can choose, in the order it is offered. who[group] = id (extras: a list of ids)
const list=(...a)=>a.map(([id,name])=>({id,name}));
export const KIT={
  head:list(['square','Square'],['young','Young'],['child','Child'],['soft','Oval'],['round','Round'],['long','Long'],['heavy','Heavy'],['gaunt','Gaunt']),
  hair:list(['short','Swept Back'],['waves','Waves'],['set','Pinned Rolls'],['straight','Long Straight'],['bob','Bob'],['braids','Braids'],['crop','Close Coils'],['coils','Tied-Up Coils'],['scarf','Headscarf'],['thin','Thinning'],['bald','Bald Crown']),
  hairInk:list(['black','Black'],['brown','Brown'],['brick','Red'],['blond','Blond'],['pepper','Going Gray'],['iron','Gray'],['white','White']),
  beard:list([null,'Clean Shaven'],['stubble','Stubble'],['mustache','Mustache'],['full','Full Beard']),
  brows:list(['heavy','Heavy'],['straight','Straight'],['young','Soft'],['fine','Fine'],['arched','Arched'],['wild','Wild']),
  eyes:list(['tired','Tired'],['open','Clear'],['wide','Wide'],['lashes','Long Lashes'],['smooth','Smooth Lids'],['narrow','Narrow'],['heavy','Heavy Lids'],['deep','Deep Set']),
  nose:list(['frank','Broken Nose'],['broad',"Boxer's Nose"],['small','Small Nose'],['turned','Turned Up'],['long','Long Nose'],['hooked','Aquiline']),
  mouth:list(['tired','Tight Lips'],['smile','Soft Smile'],['full','Full Lips'],['laugh','Laughing'],['afraid','Open Mouth']),
  ear:list(['plain','Plain'],['pointed','Pointed']),
  skin:list(['pale','Pale'],['rose','Rosy'],['olive','Olive'],['tan','Tan'],['brown','Brown'],['umber','Umber'],['dark','Dark'],['sea','Sea Green']),
  coat:list(['trench','Belted Coat'],['wool','Wool Coat'],['parka','Winter Coat'],['captain','High Collar']),
  extras:list(['glasses','Glasses'],['brass','Brass Glasses'],['hat','Brimmed Hat'],['patch','Eye Patch'],['scar','Scar'],['horns','Horns']),
  mood:list([null,'At Rest'],['laugh','Laughing'],['afraid','Afraid'])
};

/** KIT for this person: without what a child does not wear */
export function offers(who){ const w=settle(who); if(w.kid<.4) return KIT; return {...KIT,hair:KIT.hair.filter(o=>!GROWN.hair.includes(o.id)),beard:KIT.beard.filter(o=>!o.id),brows:KIT.brows.filter(o=>!GROWN.brows.includes(o.id))}; }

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
export function places(who,{x=0,y=0,k=HOME}={}){
  const w=settle(who), P=build(w).now, at=(px,py)=>[x+((px-EYE[0])*COS-(py-EYE[1])*SIN)*k,y+((px-EYE[0])*SIN+(py-EYE[1])*COS)*k], s=n=>P[IX[n]], mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], put=(p,r)=>[...at(p[0],p[1]),r*k];
  const eyes=mid(s('eno'),s('efo')), brows=mid(s('bno'),s('bfo')), mouth=mid(s('mn'),s('mf')), chin=mid(P[11],mouth,.35), ear=mid(s('et'),s('eb'));
  return {nose:put(mid(s('nr'),s('nt'),.62),26),mouth:put(mouth,28),eyes:put([eyes[0],eyes[1]+2],30),brows:put([brows[0],brows[1]-14],24),beard:put([chin[0]-14,chin[1]+4],28),ear:put([ear[0]-14,ear[1]-4],28),hair:put([P[25][0]+8,P[25][1]+26],52),skin:put([ear[0]+56,ear[1]+44],26),coat:put([-20,290],70)};
}

// ---------------------------------------------------------------- one whole person
// Seeds in a row (7, 8, 9 ...) are dealt like cards: neighbours never share skin, hair or head; of every nine at least three read as women, one is a child or past seventy, one laughs.
const shuffle=(a,r)=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const row=(tag,cards,i)=>shuffle(cards,chance(hash(tag)))[((i%cards.length)+cards.length)%cards.length];      // the same order for ever: no card twice within one round
function deal(tag,cards,i){ const n=cards.length, t=Math.floor(i/n), hand=u=>shuffle(cards,chance(hash(tag+u))), d=hand(t); if(n>2&&d[0]===hand(t-1)[n-1]) [d[0],d[1]]=[d[1],d[0]]; return d[((i%n)+n)%n]; }
const have=(box,...ids)=>ids.filter(i=>i in box), mod=(a,n)=>((a%n)+n)%n;
const WOMEN={head:have(B.HEADS,'young','soft','round','long'),hair:have(B.HAIR,'straight','bob','braids','crop','waves','coils','set','scarf')};
const MEN={head:have(B.HEADS,'square','long','heavy','gaunt','round'),hair:have(B.HAIR,'short','waves','crop'),old:have(B.HAIR,'short','thin','bald','waves')}, KIDS=have(B.HAIR,'bob','braids','crop','straight','short','waves');
function first(s){                                               // who stands at this seed, before he or she looks left and right
  const r=chance(hash('first'+s)), kind=mod(s,3), woman=kind===0||kind===2&&r()<.45, edge=mod(s,9)===4, kid=edge&&mod(Math.floor(s/9),2)===0&&'child' in B.HEADS, n=2*Math.floor(s/3)+(kind===2?1:0);
  const age=kid?r2(r()*.06):edge?r2(.88+r()*.12):r2(deal('age',woman?[.2,.24,.28,.33,.4,.52,.66]:[.22,.3,.38,.46,.54,.62,.74],s)+r()*.03), hairs=kid?KIDS:woman?WOMEN.hair:age>.5?MEN.old:MEN.hair, heads=kid?['child']:woman?WOMEN.head:MEN.head;
  return {r,woman,kid,age,hairs,heads,head:row('head'+woman,heads,n+Math.floor(n/heads.length)),hair:row('hair'+woman+kid,hairs,n)};
}
export function roll(seed,held={}){
  const s=Number.isInteger(seed)?seed:hash(String(seed))%100003, q=first(s), {r,woman,kid}=q, w={head:q.head,hair:q.hair,age:q.age}, any=a=>a[Math.floor(r()*a.length)], odds=o=>{ let t=0; for(const k in o) t+=o[k]; t*=r(); for(const k in o) if((t-=o[k])<=0) return k==='null'?null:k; return null; };
  if(mod(s,2)){                                                  // every other one gives way: to both neighbours, and to whoever has the same skin seven places off
    const [a,b,y,z]=[-1,1,-7,7].map(d=>first(s+d)), no=(l,n,...o)=>l.filter(v=>v!=='child'&&!o.some(p=>p[n]===v));
    if([a,b,y,z].some(p=>p.hair===w.hair)) w.hair=any(no(q.hairs,'hair',a,b,y,z))||any(no(q.hairs,'hair',a,b))||any(no(have(B.HAIR,'waves','crop','short','straight'),'hair',a,b));
    if(!kid){ const far=[y,z].filter(p=>p.hair===w.hair); if([a,b,...far].some(p=>p.head===w.head)) w.head=any(no(q.heads,'head',a,b,...far))||any(no(have(B.HEADS,'square','soft','round','long'),'head',a,b,...far)); }
  }
  w.skin=row('skin',KIT.skin.slice(0,-1).map(k=>k.id),s); const deep=['brown','umber','dark'].includes(w.skin);
  w.hairInk=deep?odds({black:7,brown:2}):w.skin==='pale'||w.skin==='rose'?odds({black:2,brown:4,brick:2,blond:3}):odds({black:5,brown:4}); w.brows=kid?'young':woman?odds({fine:3,young:3,arched:2}):w.age>.8?'wild':odds({heavy:5,straight:3,young:2}); w.eyes=kid?odds({open:3,wide:1,smooth:1}):woman?odds({lashes:5,open:2,smooth:2,deep:1,heavy:1}):odds({tired:4,open:2,narrow:2,heavy:2,deep:2,smooth:1.4});
  w.nose=kid?any(have(B.NOSES,'small','turned')):woman?any(have(B.NOSES,'small','small','long','turned','hooked')):any(have(B.NOSES,'frank','broad','long','hooked','small')); w.mouth=woman||kid?odds({full:4,smile:4}):odds({tired:5,full:2,smile:2}); w.beard=woman||kid?null:odds({null:4,stubble:3,full:2,...(B.BEARDS.mustache?{mustache:1.6}:{})});
  w.iris=deep?'brown':odds({gray:3,brown:4,clear:2}); w.coat=deal('coat',KIT.coat.map(k=>k.id),s); w.ear='plain'; w.extras=r()<(w.age>.8?.4:.18)?['glasses']:!kid&&r()<.05?['scar']:[]; w.mood=mod(s,9)===7?'laugh':null; w.weight=kid?r2(r()*.4-.2):deal('weight',[-.9,-.4,0,0,.3,.6,1],s);
  return {...w,...held};
}
