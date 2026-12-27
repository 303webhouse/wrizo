// more/lino.js: the second hand. The same pieces, cut in linoleum (drawn by HAIR).
//
// The novel hand paints a call as it comes. This one only writes it down: flat, dots, black, line, feather, curl. When a piece is finished
// it knows all its shapes, how light falls on them and which way they run, and then it cuts the whole block at once:
//   1. what lies where, and how much light it has       (a small map of cells)
//   2. which way the form runs there                     (from the piece's own contours, folds and strands)
//   3. the cuts: long, pointed at both ends, lying along the form, never touching; wide where it is light, none where it is dark
//   4. ink, black, cuts, and what is left of the block as line
// A piece that needs a drawing of its own in this hand has lino: f beside its f. Nothing here knows a colour, only its recipe.
import {K,R,S,T,P,W,V,U,mix} from '../pieces.js';
const LX=.62, LY=-.785;                                          // where the light comes from: upper right, as in the novel hand
const die=a=>{ a=a>>>0; return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
const clamp=(v,a,b)=>v<a?a:v>b?b:v, ramp=(v,a,b)=>clamp((v-a)/(b-a),0,1), ease=v=>v*v*(3-2*v);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), hex=v=>'#'+v.map(q=>Math.round(clamp(q,0,255)).toString(16).padStart(2,'0')).join('');
const hyp=(x,y,z=0)=>Math.sqrt(x*x+y*y+z*z);                    // Math.hypot makes an array each time
const lum=h=>{ const v=rgb(h); return (.3*v[0]+.59*v[1]+.11*v[2])/255; };

// ---------------------------------------------------------------- inks on the block
const DAY={K:'#17201C',R:'#BC4F35',S:'#D3A14A',T:'#6E9283',P:'#F1E7D2',W:'#F6EEDD',V:'#7A5C80',U:'#45688C',F:'#DDAE84',G:'#7D9150'};
export const LIGHTS={
  day:{I:DAY},
  moon:{I:{K:'#0F1931',R:'#7E5B79',S:'#A6BBD1',T:'#5A80A6',P:'#DCE7F0',W:'#EDF4FA',V:'#6E67A0',U:'#4A73B5',F:'#A9BAD1',G:'#568A90'}},
  candle:{I:{K:'#25130D',R:'#BA431F',S:'#E9A244',T:'#8B7A45',P:'#FBE2AE',W:'#FFF0C9',V:'#8C4C53',U:'#726F63',F:'#F0B36C',G:'#92913F'}},
  noir:{I:DAY,two:['#10110F','#F3EDE0']}
};
/** an ink light enough to be seen when it is cut out of black */
const lift=(ink,to=.44)=>({key:'cut'+to+'('+ink.key+')',f:c=>{ let h=ink.f(c), y=lum(h); if(y>=to) return h; h=hex(rgb(h).map(v=>v*Math.min(1.7,to/Math.max(.05,y)))); y=lum(h); if(y>=to-.02) return h; const p=c.I.P, a=(to-y)/Math.max(.05,lum(p)-y); return mix({key:'',f:()=>h},[{key:'',f:()=>p},clamp(a,0,1)]).f(c); }});      // its own colour first, then a little paper

// ---------------------------------------------------------------- what a recipe is for
const SKIN_L=[.80,.60,.36], HAIR_L=[.10,.30,.50,.72,.93], stub=v=>({f:()=>{ const n=Math.round(v*255).toString(16).padStart(2,'0'); return '#'+n+n+n; }});
function split(key){                                             // '(base+K0.3+(P+S1)0.2)' -> base and tints
  if(key[0]!=='(') return [key,[]]; let d=0, s='', O=[]; for(let i=1;i<key.length-1;i++){ const c=key[i]; if(c==='(') d++; if(c===')') d--; if(c==='+'&&!d){ O.push(s); s=''; } else s+=c; } O.push(s);
  return [O[0],O.slice(1).map(t=>{ const m=/^(.*?)(\d*\.?\d+)$/.exec(t); return m?[m[1],+m[2]]:[t,0]; })];
}
const KINDS=new Map();
function kindOf(ink){
  const key=ink.key; let q=KINDS.get(key); if(q) return q; const [b,t]=split(key), has=n=>t.reduce((a,[k,v])=>k===n||k.startsWith(n)?a+v:a,0); let kind='cloth';
  if(key==='screen') kind='tone'; else if(key==='K'||key==='h.dark'||key==='bh.dark'||key==='h2.dark') kind='black'; else if(key.startsWith('h.')||key.startsWith('h2.')) kind=key.endsWith('light')?'strand':'hair'; else if(key.startsWith('bh.')) kind=key.endsWith('light')?'strand':'brow';
  else if(key==='sk.base') kind='skin'; else if(key==='sk.light'||key==='sk.glow') kind='plane'; else if(key==='sk.lipu'||key==='sk.lipl') kind='lip'; else if(key==='sk.rim'||key==='sk.front'||key==='sk.veil') kind=key.slice(3);
  else if(b==='sk.light'||b==='sk.glow') kind='plane';
  else if(b==='h.base'&&has('h.light')+has('W')+has('P')>=.3&&!has('K')) kind='gleam';
  else if(b==='sk.base'&&(has('R')>=.15||has('P')+has('W')>=.5)) kind='patch';
  else if(b.startsWith('sk.')){ const dark=has('K')+has('T')+has('h.'), light=has('W')+has('P')+has('sk.light')+has('sk.glow'); kind=light>dark?'plane':b!=='sk.base'?'lip':dark>.24||has('h.')>.2?'shorn':'skin'; }
  q={kind,base:b,tints:t,sheen:b==='K'&&(has('T')>=.4||has('P')>=.28||has('W')>=.28)}; KINDS.set(key,q); return q;
}

// ---------------------------------------------------------------- the painter that writes down
function make(E){                                                 // E: INNER, the engine's own parts
  const {Pen,B:BOX}=E, SCREEN=E.SCREEN;
  function flatten(c,step){
    const q=[]; let x=0, y=0; for(let i=0;i<c.length;){ if(c[i]===0){ x=c[i+1]; y=c[i+2]; q.push([x,y]); i+=3; } else if(c[i]===3){ const a=c[i+1], b=c[i+2], d=c[i+3], e=c[i+4], X=c[i+5], Y=c[i+6], n=Math.max(1,Math.min(40,Math.ceil((hyp(a-x,b-y)+hyp(d-a,e-b)+hyp(X-d,Y-e))/step))); for(let j=1;j<=n;j++){ const t=j/n, u=1-t, p=u*u*u, r=3*u*u*t, s=3*u*t*t, w=t*t*t; q.push([p*x+r*a+s*d+w*X,p*y+r*b+s*e+w*Y]); } x=X; y=Y; i+=7; } else i+=c[i]===4?1:3; }
    if(q.length>1){ const a=q[0], b=q[q.length-1]; if(hyp(a[0]-b[0],a[1]-b[1])<.01) q.pop(); } return q;
  }
  class Cutter extends Pen{
    constructor(k,warp,seed,ops,level=false){ super(k,warp,seed,ops,level); this.hand='lino'; if(!ops.pen){ ops.pen=this; ops.seed=seed; } }
    q(s){ const l={c:[]}; super.shape(l,this.nodes(s),0,0); return flatten(l.c,3); }
    put(o){ this.ops.push(o); return this; }
    clip(s){ super.clip(s); const o=this.ops[this.ops.length-1]; o.q=flatten(o.c.c,3); return this; }
    flat(s,ink,off=true){ return this.put({m:'flat',q:this.q(s),ink,off}); }
    black(s,ink=K){ return this.put({m:'flat',q:this.q(s),ink,off:false}); }
    tone(s){ return this.put({m:'flat',q:this.q(s),ink:SCREEN,off:false}); }
    rim(s,d,ink=SCREEN){ const e=d*this.k; return this.put({m:'flat',q:this.q(s),ink,off:false,less:[LX*e,LY*e]}); }
    blob(p,ink){ return this.put({m:'flat',q:p.map(a=>this.t(a[0],a[1])),ink,off:false}); }
    dot(x,y,rx,ry=rx,ink=K){ const q=this.t(x,y), z=this.k*this.ws; return this.put({m:'dot',x:q[0],y:q[1],rx:rx*z,ry:ry*z,ink}); }
    stroke(s,ink=K){ return s.length<2?this:this.put({m:'line',p:s,ink,kind:this.kind||'line'}); }
    as(kind,f){ const o=this.kind; this.kind=kind; f(); this.kind=o; return this; }
    ink(...a){ return this.as('edge',()=>super.ink(...a)); }
    feather(...a){ return this.as('feather',()=>super.feather(...a)); }
    fleck(...a){ return this.as('fleck',()=>super.fleck(...a)); }
    curl(...a){ return this.as('curl',()=>super.curl(...a)); }
  }

  // ---------------------------------------------------------------- the block
  const MANY=64; let CNT=new Int32Array(1024), XS=new Float64Array(1024*MANY);
  /** the cells of a map that lie inside an outline, row by row: put(first, last) */
  function scan(G,q,put){
    const n=q.length, g=G.g, gx=G.x, gy=G.y; let lo=1e9, hi=-1e9; for(let i=0;i<n;i++){ const y=q[i][1]; if(y<lo) lo=y; if(y>hi) hi=y; }
    const j0=Math.max(0,Math.ceil((lo-gy)/g-.5)), j1=Math.min(G.h-1,Math.floor((hi-gy)/g-.5)), m=j1-j0+1; if(m<1) return; if(m>CNT.length){ CNT=new Int32Array(m*2); XS=new Float64Array(m*2*MANY); } CNT.fill(0,0,m);
    for(let i=0;i<n;i++){ let a=q[i], b=q[i+1<n?i+1:0]; if(a[1]===b[1]) continue; if(a[1]>b[1]){ const t=a; a=b; b=t; } const ax=a[0], ay=a[1], s=(b[0]-ax)/(b[1]-ay), r0=Math.max(j0,Math.ceil((ay-gy)/g-.5)), r1=Math.min(j1,Math.ceil((b[1]-gy)/g-.5)-1); for(let j=r0;j<=r1;j++){ const c=CNT[j-j0]; if(c<MANY){ XS[(j-j0)*MANY+c]=ax+(gy+(j+.5)*g-ay)*s; CNT[j-j0]=c+1; } } }
    for(let j=0;j<m;j++){ const c=CNT[j], o=j*MANY; if(c<2) continue; for(let i=o+1;i<o+c;i++){ const v=XS[i]; let k=i-1; for(;k>=o&&XS[k]>v;k--) XS[k+1]=XS[k]; XS[k+1]=v; } const row=(j+j0)*G.w; for(let k=0;k+1<c;k+=2){ const a=Math.max(0,Math.ceil((XS[o+k]-gx)/g-.5)), b=Math.min(G.w-1,Math.floor((XS[o+k+1]-gx)/g-.5)); if(b>=a) put(row+a,row+b); } }
  }
  const box=(b,q)=>{ let x0=b[0], y0=b[1], x1=b[2], y1=b[3]; for(let i=0,n=q.length;i<n;i++){ const a=q[i], x=a[0], y=a[1]; if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; } b[0]=x0; b[1]=y0; b[2]=x1; b[3]=y1; return b; };

  const SK={key:'sk.base',f:c=>c.sk.base.f(c)}, WOOD={key:'noir.wood',f:()=>null}, BARE={key:'noir.cut',f:()=>null}, LINE={key:'noir.not',f:()=>null}, SKCUT={key:'noir.skin',f:()=>null}, PAPER=P, HAIRCUT={key:'h.cut',f:c=>{ const a=c.h.base.f(c), b=c.h.light.f(c), y=lum(a), dark=y<.42, up=dark?hex(rgb(a).map(v=>v*Math.min(1.8,.40/Math.max(.05,y)))):a; return mix({key:'',f:()=>up},[{key:'',f:()=>b},dark?.38:.5]).f(c); }};
  // the way a face runs, for shade that brings no line of its own: round the brow, from the ear down over the cheek, along the jaw (on the square head)
  const FACE=["-96,-72 -44,-88 14,-93 66,-86 96,-70","-104,-48 -52,-60 4,-66 60,-64 97,-52","-96,-22 -52,-22 -8,-14 24,-8","-86,12 -44,20 -6,34 18,54","-80,40 -44,54 -12,74 6,100","-68,76 -40,98 -4,120 34,138 72,142","-60,98 -30,122 8,144 50,154 78,150"];
  const FRONT=/^(shade|hair|hat|beard|hollow|lines|mood|planes|jowl|cords)/;

  // the workbench: large arrays are kept and wiped, not made anew for every piece
  const SLATE={}; let SPANS=new Int32Array(4096);
  const slate=(name,Kind,n,v)=>{ let a=SLATE[name]; if(!a||a.length<n) a=SLATE[name]=new Kind(Math.ceil(n*1.25)); a.fill(v,0,n); return a; };
  /** steps to the edge of a cell's own form */
  function edges(F,D,w,h){
    for(let j=1;j<h-1;j++) for(let i=j*w+1,e=i+w-2;i<e;i++){ const f=F[i]; if(f<0||F[i-1]!==f||F[i+1]!==f||F[i-w]!==f||F[i+w]!==f){ D[i]=0; continue; } let v=D[i-1]+1, t=D[i-w]+1; if(t<v) v=t; t=D[i-w-1]+1.41; if(t<v) v=t; t=D[i-w+1]+1.41; if(t<v) v=t; D[i]=v; }
    for(let j=h-2;j>0;j--) for(let i=j*w+w-2,e=j*w;i>e;i--){ let v=D[i]; if(v===0) continue; let t=D[i+1]+1; if(t<v) v=t; t=D[i+w]+1; if(t<v) v=t; t=D[i+w+1]+1.41; if(t<v) v=t; t=D[i+w-1]+1.41; if(t<v) v=t; D[i]=v; }
  }
  /** distance to the cells that hold 0 */
  function chamfer(D,w,N){
    for(let i=w+1;i<N-w-1;i++){ let v=D[i], t=D[i-1]+1; if(t<v) v=t; t=D[i-w]+1; if(t<v) v=t; t=D[i-w-1]+1.41; if(t<v) v=t; t=D[i-w+1]+1.41; if(t<v) v=t; D[i]=v; }
    for(let i=N-w-2;i>w;i--){ let v=D[i], t=D[i+1]+1; if(t<v) v=t; t=D[i+w]+1; if(t<v) v=t; t=D[i+w+1]+1.41; if(t<v) v=t; t=D[i+w-1]+1.41; if(t<v) v=t; D[i]=v; }
  }
  function toward(F,L,DT,DL,orphan,w,h){
    for(let j=1;j<h-1;j++) for(let i=j*w+w-2,e=j*w;i>e;i--){ const f=F[i]; if(f<0) continue; if(L[i]>=1){ DT[i]=0; continue; } DL[i]=0; const o=orphan[f]===1; let q=i+1, a=F[q], v=a===f?DT[q]+1:o&&a<0?1:1e5, t; q=i-w; a=F[q]; t=a===f?DT[q]+1:o&&a<0?1:1e5; if(t<v) v=t; q=i-w+1; a=F[q]; t=a===f?DT[q]+1.41:o&&a<0?1.41:1e5; if(t<v) v=t; q=i+w+1; a=F[q]; t=a===f?DT[q]+1.6:o&&a<0?1.6:1e5; if(t<v) v=t; DT[i]=v; }
  }
  function thick(F,L,DT,TH,skin,w,h){
    for(let j=h-2;j>0;j--) for(let i=j*w+1,e=i+w-2;i<e;i++){ const f=F[i]; if(f<0||L[i]>=1||skin[f]===0) continue; let v=TH[i]; if(DT[i]>v) v=DT[i]; TH[i]=v; let q=i+1; if(F[q]===f&&L[q]<1&&TH[q]<v) TH[q]=v; q=i-w; if(F[q]===f&&L[q]<1&&TH[q]<v) TH[q]=v; q++; if(F[q]===f&&L[q]<1&&TH[q]<v) TH[q]=v; }
  }
  function around(F,L,D,w,h){
    for(let j=1;j<h-1;j++) for(let i=j*w+1,e=i+w-2;i<e;i++){ const f=F[i]; if(f<0||L[i]<1) continue; let v=D[i], t; if(F[i-1]===f&&(t=D[i-1]+1)<v) v=t; if(F[i-w]===f&&(t=D[i-w]+1)<v) v=t; if(F[i-w-1]===f&&(t=D[i-w-1]+1.41)<v) v=t; if(F[i-w+1]===f&&(t=D[i-w+1]+1.41)<v) v=t; D[i]=v; }
    for(let j=h-2;j>0;j--) for(let i=j*w+w-2,e=j*w;i>e;i--){ const f=F[i]; if(f<0||L[i]<1) continue; let v=D[i], t; if(F[i+1]===f&&(t=D[i+1]+1)<v) v=t; if(F[i+w]===f&&(t=D[i+w]+1)<v) v=t; if(F[i+w+1]===f&&(t=D[i+w+1]+1.41)<v) v=t; if(F[i+w-1]===f&&(t=D[i+w-1]+1.41)<v) v=t; D[i]=v; }
  }
  function round(F,D,swell,N){ for(let i=0;i<N;i++){ const f=F[i]; if(f<0) continue; const R=swell[f], u=1-Math.min(1,D[i]/R); D[i]=Math.sqrt(1-u*u)*R*.62; } }
  function smooth(F,A,Q,w,h,t){ const N=w*h; for(;t>0;t--){ Q.set(A.subarray(0,N)); for(let j=1;j<h-1;j++) for(let i=j*w+1,e=i+w-2;i<e;i++){ const f=F[i]; if(f<0) continue; let s=Q[i]*2, n=2; if(F[i-1]===f){ s+=Q[i-1]; n++; } if(F[i+1]===f){ s+=Q[i+1]; n++; } if(F[i-w]===f){ s+=Q[i-w]; n++; } if(F[i+w]===f){ s+=Q[i+w]; n++; } A[i]=s/n; } } }

  // the loops that run over every cell stand alone: a small function is compiled once and stays fast
  const andMask=(S,n,M,m)=>{ for(let t=0;t<n;t+=2) for(let a=S[t],e=S[t+1];a<=e;a++) m[a]=M?M[a]:1; }, orMask=(M,I,N)=>{ for(let i=0;i<N;i++) I[i]|=M[i]; };
  /** shade over the cells: they keep their form and lose light. Bare cells become the form with this id; says whether there were any */
  function shadeCells(S,n,M,less,F,L,last,v,id,now){ let bare=false; for(let t=0;t<n;t+=2) for(let a=S[t],e=S[t+1];a<=e;a++){ if(M&&M[a]===0||less&&less[a]===1) continue; let f=F[a]; if(f<0){ F[a]=f=id; bare=true; } if(L[a]>v) L[a]=v; last[f]=now; } return bare; }
  function inkCells(S,n,M,less,F,L,id,v){ for(let t=0;t<n;t+=2) for(let a=S[t],e=S[t+1];a<=e;a++){ if(M&&M[a]===0||less&&less[a]===1) continue; F[a]=id; if(v>=1) L[a]=1; else if(L[a]>v) L[a]=v; } }
  const COUNT=new Int32Array(6*512);                              // per form: cells, cells in shade, first and last column, first and last row
  function countCells(F,L,w,h,nf){ const C=COUNT; for(let f=0;f<nf;f++){ const o=f*6; C[o]=0; C[o+1]=0; C[o+2]=w; C[o+3]=-1; C[o+4]=h; C[o+5]=-1; } for(let j=0,i=0;j<h;j++) for(let x=0;x<w;x++,i++){ const f=F[i]; if(f<0) continue; const o=f*6; C[o]++; if(L[i]<1) C[o+1]++; if(x<C[o+2]) C[o+2]=x; if(x>C[o+3]) C[o+3]=x; if(j<C[o+4]) C[o+4]=j; C[o+5]=j; } }
  function centre(F,w,f){ let x=0, y=0, n=0; for(let j=f.y0;j<=f.y1;j++) for(let i=f.x0;i<=f.x1;i++) if(F[j*w+i]===f.id){ x+=i; y+=j; n++; } f.cx=x/(n||1); f.cy=y/(n||1); f.rad=Math.max(4,Math.sqrt(n)*.62); }
  /** how much light each cell has: mode 1 shorn, 2 cloth, 3 paper, 4 hair, 5 skin with a roundness of its own, 0 skin that knows only the piece's shade */
  function lightCells(F,L,DT,DE,DS,GL,B,w,h,mode,deep,form,hy,dz,low){
    for(let j=1;j<h-1;j++) for(let i=j*w+1,e=i+w-2;i<e;i++){ const f=F[i]; if(f<0) continue; const v=L[i], m=mode[f]; let y=1; if(v<1) y=v<=0?(m===4?low:-.12):v<.4?.2:.70-.60*Math.min(1,DT[i]/deep[f]);
      if(m===1){ if(v>=1){ y=.42+.55*(((i-j*w-form[f*3])*LX+(j-form[f*3+1])*LY)/form[f*3+2]); y=y<.12?.12:y>.96?.96:y; } }
      else if(m>0){ const a=DE[i]; let x=(F[i+1]===f?DE[i+1]:a)-(F[i-1]===f?DE[i-1]:a), t=(F[i+w]===f?DE[i+w]:a)-(F[i-w]===f?DE[i-w]:a); x*=.5; t*=.5; const T=(-x*.50+t*.56+.66)/Math.sqrt(1+x*x+t*t); let e=(T-.16)/(m===2?.50:.44); e=e<-.1?-.1:e>1?1:e;
        if(m===5){ GL[i]=T; if(v<1&&v>0&&DT[i]>9e4) y=.10+.62*e; } else if(m===4){ const d=DS[i]*dz, u=hy+.62*e+(d<6?.30*Math.exp(-d):0); if(u<y) y=u; } else{ GL[i]=T; if(e<y) y=e; } } B[i]=y; }
  }
  /** directions known here and there, spread over the whole piece: halved until it is one spot, then filled in on the way back */
  function spread(P0,lay0){
    const Y=[P0]; while(Y[Y.length-1][3]>4||Y[Y.length-1][4]>4){ const a=Y[Y.length-1], n=lay0(Math.ceil(a[3]/2)+1,Math.ceil(a[4]/2)+1); halve(a[0],a[1],a[2],a[3],a[4],n[0],n[1],n[2],n[3]); Y.push(n); }
    for(let l=Y.length-1;l>=0;l--){ const a=Y[l], u=Y[l+1]; fill(a[0],a[1],a[2],a[3],a[4],u?u[0]:null,u?u[1]:null,u?u[3]:0,u?u[4]:0); }
  }
  function halve(C,S,W,w,h,c,s,q,nw){ for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x, t=(y>>1)*nw+(x>>1); c[t]+=C[i]; s[t]+=S[i]; q[t]+=W[i]; } }
  function fill(C,S,W,w,h,c,s,uw,uh){ for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const q=y*w+x, W_=W[q]; let a=1, b=0; if(W_>0){ a=C[q]/W_; b=S[q]/W_; } if(c!==null){ const fx=Math.max(0,(x-.5)/2), fy=Math.max(0,(y-.5)/2), i=Math.min(uw-2,fx|0), j=Math.min(uh-2,fy|0), u=fx-i, v=fy-j, e=j*uw+i, p=(1-u)*(1-v), g=u*(1-v), t=(1-u)*v, d=u*v, k=Math.min(1,W_*.9); a=a*k+(c[e]*p+c[e+1]*g+c[e+uw]*t+c[e+uw+1]*d)*(1-k); b=b*k+(s[e]*p+s[e+1]*g+s[e+uw]*t+s[e+uw+1]*d)*(1-k); } C[q]=a; S[q]=b; } }

  function disc(A,w,h,i,j,R){ const rr=R*R, cj=j<0?0:j>h-1?h-1:j|0, ci=i<0?0:i>w-1?w-1:i|0; A[cj*w+ci]=1; const b0=Math.max(0,Math.ceil(j-R-.5)), b1=Math.min(h-1,Math.floor(j+R-.5)); for(let b=b0;b<=b1;b++){ const y=b+.5-j, t=rr-y*y; if(t<0) continue; const d=Math.sqrt(t), a0=Math.max(0,Math.ceil(i-d-.5)), a1=Math.min(w-1,Math.floor(i+d-.5)), o=b*w; for(let a=a0;a<=a1;a++) A[o+a]=1; } }
  // one cut is one array: x, y and half its width, point after point
  let SEEDS=new Float64Array(4096); const WALK=[new Float64Array(2048),new Float64Array(2048)], LANE=new Float64Array(6144), BACK=new Float64Array(32768), fr=Math.fround;
  /** a line as what is left of the block: its two edges are cut one after the other */
  function stand(c,p,z,grow,add,min,r){
    const n=p.length; let m=0; for(let s=1;s>-2;s-=2){ let i=0; for(;;){ const a=p[i?i-1:0], b=p[i<n-1?i+1:n-1], x=b[0]-a[0], y=b[1]-a[1], d=Math.sqrt(x*x+y*y)||1, o=p[i], t=Math.max(min*z,o[2]*grow+add*z), w=i===0||i===n-1?(o[2]<1.3*z?.2:t):t*(.92+.16*r()), X=o[0]+-y/d*w/2*s, Y=o[1]+x/d*w/2*s; if(s>0) c.push(i?1:0,X,Y); else{ BACK[m++]=X; BACK[m++]=Y; } if(i===n-1) break; i=Math.min(n-1,i+(n<8?1:1+Math.floor(r()*2.6))); } }
    for(m-=2;m>=0;m-=2) c.push(1,BACK[m],BACK[m+1]); c.push(4);
  }
  /** an edge cut with a knife: long and short straight runs instead of one smooth curve; corners stay */
  function knife(c,q,dx,dy,z,r){
    const n=q.length; let m=0, d=0, next=0; for(let i=0;i<n;i++){ const a=q[i?i-1:n-1], b=q[i], e=q[i+1<n?i+1:0], u=b[0]-a[0], v=b[1]-a[1], s=e[0]-b[0], t=e[1]-b[1], l0=Math.sqrt(u*u+v*v), l=Math.sqrt(s*s+t*t), sharp=(u*s+v*t)<.86*l0*l; d+=l0; if(!sharp&&d<next) continue; const j=sharp?0:.4*z; BACK[m++]=b[0]+dx+(r()-.5)*j; BACK[m++]=b[1]+dy+(r()-.5)*j; d=0; next=z*(r()<.7?3.4+3*r():7+6*r()); }
    if(m<6){ m=0; for(let i=0;i<n;i++){ BACK[m++]=q[i][0]+dx; BACK[m++]=q[i][1]+dy; } } if(m<6) return; let ar=0; for(let i=0;i<m;i+=2){ const k=i+2<m?i+2:0; ar+=BACK[i]*BACK[k+1]-BACK[k]*BACK[i+1]; }
    if(ar>0) for(let i=m-2;i>=0;i-=2) c.push(i===m-2?0:1,BACK[i],BACK[i+1]); else for(let i=0;i<m;i+=2) c.push(i?1:0,BACK[i],BACK[i+1]); c.push(4);
  }
  /** a cut out of its lane into the path: pointed at both ends, both edges a little uneven */
  function carve(c,p,r){
    const n=p.length/3, s=n<7?1:n<14?2:n<30?3:4; let m=0; if(n<3) return;
    for(let i=0;i<n;i=i===n-1?n:Math.min(n-1,i+s)){ const a=(i?i-1:0)*3, b=(i<n-1?i+1:n-1)*3, o=i*3, x=p[b]-p[a], y=p[b+1]-p[a+1], d=Math.sqrt(x*x+y*y)||1, tip=i===0||i===n-1, h=tip?0:p[o+2]*(.94+.12*r()), e=tip?0:p[o+2]*(.94+.12*r()); c.push(i?1:0,p[o]-y/d*h,p[o+1]+x/d*h); if(!tip){ BACK[m++]=p[o]+y/d*e; BACK[m++]=p[o+1]-x/d*e; } }
    for(m-=2;m>=0;m-=2) c.push(1,BACK[m],BACK[m+1]); c.push(4);
  }

  const PATS=new Map(), pat=ink=>{ let q=PATS.get(ink.key); if(!q) PATS.set(ink.key,q={key:'pat('+ink.key+')',f:ink.f,pat:true}); return q; };
  // sleeves, collars and tails follow the body of their garment: whether that is black in Noir is known when everything has been cut, so it is asked when the ink is mixed
  const BLUSH=new Map(), blush=ink=>{ if(!kindOf(ink).tints.some(([n,v])=>n==='R'&&v>=.15)) return ink; let q=BLUSH.get(ink.key); if(!q) BLUSH.set(ink.key,q={key:'blush('+ink.key+')',f:ink.f,blush:true}); return q; };      // a red mark on the skin (a birthmark, a flush): in black and paper it would be a hole in the face, so there it is left out
  const NIGHT=new Set(), PARTS=new Map(), night=([part,ink])=>{ for(const s of ['','fore','sleeve','hand']) if(part.endsWith(s)&&NIGHT.has(part.slice(0,part.length-s.length)+'|'+ink)) return true; return false; };
  const partOf=(ink,part)=>{ const key='of('+part+'|'+ink.key+')'; let q=PARTS.get(key); if(!q) PARTS.set(key,q={key,f:ink.f,of:[part,ink.key]}); return q; };
  const LITS=new Map(), litOf=(part,ink)=>{ const key='lit('+part+'|'+ink.key+')'; let q=LITS.get(key); if(!q) LITS.set(key,q={key,f:()=>null,lit:[part,ink.key]}); return q; };      // the cuts on such cloth: paper in Noir, nothing by day
  const VOID={c:[]}, EMPTY=new E.GEO.Line2();
  /** ops: what was written down. -> what is printed */
  function cut(ops,k,tag,noir){
    for(const o of ops){ o.role=o.form=o.show=o.cut=o.free=undefined; if(o.p0) o.p=o.p0; }                 // the same piece may be cut again for other hair
    // a knife leaves out what a pen can still say: the finest wrinkles, and on a small face the smaller ones too
    if(ops.pen&&/^(lines|hollow|planes|cords|eyes)/.test(ops.pen.piece||'')){ const u=k/.8, tiny=k<.42, eye=/^eyes/.test(ops.pen.piece); ops=Object.assign(ops.filter(o=>{ if(tiny&&o.m==='flat'&&o.ink===SCREEN&&/^lines/.test(ops.pen.piece)) return false; if(o.m!=='line') return true; let w=0; for(const a of o.p) if(a[2]>w) w=a[2]; const a=o.p[0], b=o.p[o.p.length-1], l=hyp(b[0]-a[0],b[1]-a[1])/u; w/=u; return eye?!(tiny&&w<4.6):!(w<1.75&&l<17||tiny&&w<3.2&&l<36); }),{pen:ops.pen,seed:ops.seed}); }
    const all=ops, out=[], pen=new Pen(k,null,1,out,true), z=(k/.8)**.6, n_=ops.length; let r=die((ops.seed||1)^0x51ed);
    const ctx={I:DAY,sk:new Proxy({},{get:()=>stub(SKIN_L[tag.skin])}),h:{base:stub(HAIR_L[tag.hair]),light:stub(Math.min(.95,HAIR_L[tag.hair]+.2)),dark:stub(.1)},bh:{base:stub(.3),light:stub(.5),dark:stub(.1)},h2:{base:stub(.7),light:stub(.85),dark:stub(.1)}}, light=i=>lum(i.f(ctx));
    const REG=[1.6*z,-1.25*z], piece=(ops.pen&&ops.pen.piece)||'', hairy=/^(hair|beard)/.test(piece), garment=/^(coat|top|fig)/.test(piece), fur=/fur(coat|stole|mantle|boots)|\.hide|muff/.test(piece), glass=/^space/.test(piece), printed=!/^(eyes|mouth|nose|brows|lines|ear|beard|hair)/.test(piece), floor=/^fig.shadow/.test(piece), wound=/^hair\.(swimcap|durag|kerchief|loosescarf|headwrap|veil|hijab)/.test(piece)&&!(tag.hair===0&&/^hair\.hijab/.test(piece)||/^hair\.hijabblack/.test(piece))||tag.hair>2&&/^hair\.(feathered|curlers|bantuknots|flattop|flattop55|sidepony)(\/|$)/.test(piece)||tag.hair>0&&/^hair\.libertyspikes(\/|$)/.test(piece)||tag.hair>2&&k<.34&&/^hair\.(softcrop|wolfcut|coils|locs|topknot|set|twists|crop|hardpart|shortlocs|crew|bigcurls|messybun|manbun|buzzed)$|^hair\.(softcrop|wolfcut|coils|locs|topknot|set|twists|crop|hardpart|shortlocs|crew|bigcurls|messybun|manbun|buzzed)\//.test(piece);      // fair hair of many small locks, when it is small: color with black lines in it, else the lines close up and the old man is young again

    // ------------------------------------------------------------ the knife
    // Two inks exist in Noir alone. By day they are only a promise: the piece is cut once more, with them, when the first of them is asked for
    let now=0, late=null; const kept=noir?new Map():null, asked=new Set(), promise=key=>{ const get=()=>{ if(!late) late=(all.late&&all.late[tag.key])||((all.late||(all.late={}))[tag.key]=cut(all,k,tag,true)); return late.get(key)||EMPTY; }; return {c:[],get path(){ return get().path; },get text(){ return get().text; }}; };
    const to=ink=>{ if(ink!==WOOD&&ink!==BARE) return pen.to(ink); const key=now+ink.key; if(noir){ let l=kept.get(key); if(!l) kept.set(key,l=new E.GEO.Line2()); return l; } if(!asked.has(key)){ asked.add(key); out.push({f:ink,l:promise(key),solo:true}); } return VOID; };
    const lay=(ink,q)=>{ const n=q.length; if(n<3) return; const c=to(ink).c; if(c===VOID.c) return; let ar=0; for(let i=0;i<n;i++){ const a=q[i], b=q[i+1<n?i+1:0]; ar+=a[0]*b[1]-b[0]*a[1]; } if(ar>0) q.reverse(); c.push(0,q[0][0],q[0][1]); for(let i=1;i<n;i++) c.push(1,q[i][0],q[i][1]); c.push(4); };
    const laid=(ink,q,dx=0,dy=0)=>{ if(q.length<3) return; const c=to(ink).c; if(c!==VOID.c) knife(c,q,dx,dy,z,r); };
    /** a shade drawn in from the side away from the light */
    const slim_=(q,d)=>{ const n=q.length; let ar=0; for(let i=0;i<n;i++){ const a=q[i], b=q[i+1<n?i+1:0]; ar+=a[0]*b[1]-b[0]*a[1]; } const s=ar>0?1:-1; return q.map((p,i)=>{ const a=q[i?i-1:n-1], b=q[i+1<n?i+1:0], x=b[0]-a[0], y=b[1]-a[1], m=hyp(x,y)||1, f=Math.max(0,-(y/m*s*LX-x/m*s*LY)); return [p[0]+LX*d*Math.min(1,f*1.3),p[1]+LY*d*Math.min(1,f*1.3)]; }); };
    const ridge=(p,ink,grow=1.1,add=.3,min=0)=>{ if(p.length>1) stand(to(ink).c,p,z,grow,add,min,r); };
    /** a cut: pointed at both ends. p: its middle line, H: half its width there */
    const lens=(ink,p,H,fine)=>{ const n=p.length, q=[], back=[], s=fine||n<7?1:n<14?2:n<30?3:4; for(let i=0;i<n;i=i===n-1?n:Math.min(n-1,i+s)){ const a=p[i?i-1:0], b=p[i<n-1?i+1:n-1], x=b[0]-a[0], y=b[1]-a[1], d=hyp(x,y)||1, tip=i===0||i===n-1, h=tip?0:H[i]*(.94+.12*r()), e=tip?0:H[i]*(.94+.12*r()); q.push([p[i][0]-y/d*h,p[i][1]+x/d*h]); if(!tip) back.push([p[i][0]+y/d*e,p[i][1]-x/d*e]); } lay(ink,q.concat(back.reverse())); };

    // ------------------------------------------------------------ 1. what lies where: a map of small cells
    const b=[1e9,1e9,-1e9,-1e9]; { const st=[]; for(const o of ops){ const u=st[st.length-1]; if(o.c){ const c=o.q?box([1e9,1e9,-1e9,-1e9],o.q):[-1e9,-1e9,1e9,1e9]; st.push(u?[Math.max(u[0],c[0]),Math.max(u[1],c[1]),Math.min(u[2],c[2]),Math.min(u[3],c[3])]:c); } else if(o.u) st.pop(); else if(o.m==='flat'){ if(o.ink.key==='sk.veil'&&!noir) continue; const c=box([1e9,1e9,-1e9,-1e9],o.q); if(u){ c[0]=Math.max(c[0],u[0]); c[1]=Math.max(c[1],u[1]); c[2]=Math.min(c[2],u[2]); c[3]=Math.min(c[3],u[3]); } if(c[2]>c[0]&&c[3]>c[1]) box(b,[[c[0],c[1]],[c[2],c[3]]]); } else if(o.m==='line'&&hairy&&!u&&o.p[0][2]>5*z) box(b,o.p); } }
    const any=b[2]>b[0], pad=12*z, W_=any?b[2]-b[0]+2*pad:4, H_=any?b[3]-b[1]+2*pad:4, fine=noir||ops.some(o=>o.m==='flat'&&(o.less||!/^(skin|lip|brow|patch|plane|front|rim|veil)$/.test(kindOf(o.ink).kind))), g=Math.max(W_*H_<9000*z*z?.95*z:2*z,.8,Math.sqrt(W_*H_/(fine?24000:700))),      // bare skin and planes of light have no shade: nothing to look for
       w=Math.ceil(W_/g), hh=Math.ceil(H_/g), N=w*hh, G={g,x:any?b[0]-pad:0,y:any?b[1]-pad:0,w,h:hh}, forms=[];
    const F=slate('F',Int16Array,N,-1), L=slate('L',Float32Array,N,1), IN=slate('IN',Uint8Array,N,0), LAST=slate('LAST',Int32Array,512,-1), seen=new Set();
    const deep=tag.skin===2;
    const skin_=()=>{ let f=forms.find(f=>f.orphan); if(!f){ f={id:forms.length,ink:SK,kind:'skin',orphan:true,lum:SKIN_L[tag.skin],last:-1}; forms.push(f); } return f; };
    { const st=[null], ids=[-1]; let n2=0; const span=(a,b)=>{ if(n2+2>SPANS.length){ const S=new Int32Array(SPANS.length*2); S.set(SPANS); SPANS=S; } SPANS[n2++]=a; SPANS[n2++]=b; };
      for(let n=0;n<n_;n++){ const o=ops[n], M=st[st.length-1];
        if(o.c){ const m=slate('M'+st.length,Uint8Array,N,o.q?0:1); if(o.q){ n2=0; scan(G,o.q,span); andMask(SPANS,n2,M,m); } st.push(m); ids.push(n); continue; }
        if(o.u){ if(st.length>1){ st.pop(); ids.pop(); } continue; } if(o.m!=='flat') continue;
        const q=kindOf(o.ink), kind=wound&&(q.kind==='hair'||q.kind==='strand'||q.kind==='shorn'&&tag.hair>2)?'cloth':q.kind; if(kind==='veil'&&tag.skin&&!noir){ o.role='face'; o.form={}; continue; }
        if(kind==='veil'&&tag.skin){ const f={id:forms.length,ink:SK,kind:'skin',face:true,lum:SKIN_L[tag.skin],last:-1,op:n}, id=f.id; forms.push(f); o.role='face'; o.form=f; scan(G,o.q,(a,b)=>F.fill(id,a,b+1)); continue; }
        if(kind==='plane'||kind==='front'||kind==='rim'||kind==='veil'||kind==='shorn'&&/^beard.stubble/.test(piece)||kind==='gleam'){ o.role=kind==='plane'||kind==='gleam'?kind:'none'; continue; }
        let less=null; if(o.less){ less=slate('less',Uint8Array,N,0); scan(G,o.q.map(a=>[a[0]+o.less[0],a[1]+o.less[1]]),(a,b)=>less.fill(1,a,b+1)); }
        n2=0; scan(G,o.q,span);
        if(kind==='tone'||kind==='black'||less&&light(o.ink)<.4){ const old=forms.find(f=>f.orphan), bare=shadeCells(SPANS,n2,M,less,F,L,LAST,kind==='tone'?.5:0,old?old.id:forms.length,n), id=ids[ids.length-1]; if(bare&&!old) skin_(); if(bare&&!seen.has(id)){ seen.add(id); if(M) orMask(M,IN,N); else IN.fill(1,0,N); } o.role='shade'; continue; }
        const up=q.tints.length&&forms.find(f=>q.base===f.ink.key&&!f.orphan); if(up&&q.tints.every(([t])=>t==='K')){ inkCells(SPANS,n2,M,less,F,L,up.id,.3); LAST[up.id]=n; o.role='shade'; continue; }
        const y=light(o.ink), mid=n2>1?F[SPANS[(n2>>2)*2]+SPANS[(n2>>2)*2+1]>>1]:-1, f={id:forms.length,ink:o.ink,kind:kind==='cloth'&&y>.86?'paper':kind,lum:y,last:-1,op:n}, id=f.id; if(mid>=0&&kind==='cloth'&&forms[mid].kind==='cloth'&&y-forms[mid].lum>.28) forms[mid].marks=(forms[mid].marks||0)+1; if(mid>=0&&kind==='cloth'&&/cloth|paper/.test(forms[mid].kind)&&forms[mid].lum-y>.10&&!wound&&printed) f.on=forms[mid].lum; forms.push(f); o.role='form'; o.form=f; LAST[id]=-1; inkCells(SPANS,n2,M,less,F,L,id,1); } }
    const nf=forms.length; countCells(F,L,w,hh,nf); for(const f of forms){ const o=f.id*6; f.cells=COUNT[o]; f.dim=COUNT[o+1]; f.x0=COUNT[o+2]; f.x1=COUNT[o+3]; f.y0=COUNT[o+4]; f.y1=COUNT[o+5]; f.last=LAST[f.id]; }
    const apart=f=>{ let n=0; for(const o of ops) if(o.kind==='curl'){ const a=o.p[o.p.length>>1], i=((a[1]-G.y)/g|0)*w+((a[0]-G.x)/g|0); if(F[i]===f.id) n++; } return n>7; };      // smooth hair with a frizzed fringe: only the fringe is cut as rings
    let curls=0, inked=false; for(const o of ops) if(o.kind==='curl'){ curls++; if(kindOf(o.ink).kind==='black') inked=true; }
    const surer=/^(eyes|mouth|nose)/.test(piece)?2600:520; for(const f of forms){ f.px=f.cells*g*g/(z*z); f.small=f.px<surer; f.full=f.kind==='hair'||f.kind==='shorn'||f.kind==='cloth'&&f.lum<(garment?.34:.26)&&(!wound||/^hair.veil/.test(piece))&&!f.small||(f.fur=fur&&f.kind==='cloth'&&f.lum<.5&&f.px>1500&&kindOf(f.ink).base!=='R'); f.rings=f.kind==='hair'&&(/^hair\.piled/.test(piece)?apart(f):curls>7); if(f.last<f.op) f.last=f.op; f.cuts=[]; f.left=[]; f.show=f.kind==='brow'?(tag.hair<3?pat(f.ink):f.ink):f.kind==='patch'?blush(f.ink):/^sunglasses/.test(piece)&&f.lum<.5?pat(f.ink):f.kind==='hair'?(tag.hair===0?PAPER:HAIRCUT):f.kind==='shorn'?(tag.hair>2?HAIRCUT:SK):f.kind==='paper'?PAPER:f.kind==='cloth'?(wound&&f.ink.key==='h.base'?HAIRCUT:f.full?lift(f.ink):f.on&&(f.px<2600||f.px<.2*(Math.max(f.x1-f.x0,f.y1-f.y0)*g/z)**2)?pat(f.ink):f.ink):f.ink;
      f.cut=!(f.small&&f.kind!=='hair'||f.kind==='brow'||f.kind==='lip'||f.kind==='patch'||f.rings||f.kind==='hair'&&tag.hair===0||f.kind==='skin'&&!f.dim); if(f.orphan&&/^eyes/.test(piece)&&f.dim*g*g/(z*z)>420) f.cut=f.hollow=true; }
    if(floor) for(const f of forms) f.cut=false; else if(/^fig/.test(piece)) for(const f of forms) if(f.orphan) f.cut=false;
    if(glass) for(const f of forms) if(f.orphan){ f.glass=true; f.cut=f.dim>0; }
    if(tag.skin) for(const f of forms) if(f.kind==='skin'&&!f.orphan&&f.px>240&&!/^(head|mouth|eyes)/.test(piece)){ f.dark=deep&&!/^(nose|neck$|chest)/.test(piece); f.wood=[]; if(!noir) continue; f.tone=[0,.44,.68][tag.skin]; f.bare=!f.cut; f.cut=true; }
    const todo=forms.filter(f=>f.cut), lit=forms.filter(f=>f.cut||f.rings), strand=ops.some(o=>o.m==='line'&&kindOf(o.ink).kind!=='black'), cell=(x,y)=>{ const i=(x-G.x)/g|0, j=(y-G.y)/g|0; return i<1||j<1||i>=w-1||j>=hh-1?-1:j*w+i; };

    // ------------------------------------------------------------ 2. light. The form is swollen from its outline and lit from the upper right; the piece's own shade lies on it and grows deeper with every step away from the light
    const n1=lit.length?N:0, n2=n1||strand&&hairy?N:0, B=slate('B',Float32Array,N,1), DE=slate('DE',Float32Array,n2,0), E0=slate('E0',Float32Array,n2,0), DT=slate('DT',Float32Array,n1,1e5), DL=slate('DL',Float32Array,n1,1e5), GL=slate('GL',Float32Array,n1,0), DS=slate('DS',Float32Array,n1,1e5), TH=slate('TH',Float32Array,n1,0), Q=slate('Q',Float32Array,n1,0);
    if(n2){ edges(F,DE,w,hh); E0.set(DE.subarray(0,N)); }
    if(lit.length){
      const any=k=>lit.some(f=>f.kind===k), orphan=new Uint8Array(nf), skin=new Uint8Array(nf), mode=new Uint8Array(nf), deep=new Float32Array(nf), swell=new Float32Array(nf), form=new Float32Array(nf*3); for(const f of forms){ orphan[f.id]=f.orphan?1:0; skin[f.id]=f.kind==='skin'?1:0; mode[f.id]=f.kind==='shorn'?1:f.kind==='cloth'?2:f.kind==='paper'?3:f.kind==='hair'?4:f.kind==='skin'&&!f.orphan&&f.px<9000?5:0; deep[f.id]=(f.kind==='skin'?54:f.kind==='hair'?60:50)*z/g; swell[f.id]=(f.kind==='hair'?62:f.kind==='skin'?22:46)*z/g; if(f.kind==='shorn'){ centre(F,w,f); form[f.id*3]=f.cx; form[f.id*3+1]=f.cy; form[f.id*3+2]=f.rad; } }
      // DT: how far a shaded cell is from the light, looking toward the light only. TH: how thick the shade is there. DL: how far a lit cell is from shade, all round. DS: how far from a strand
      toward(F,L,DT,DL,orphan,w,hh); if(any('skin')) thick(F,L,DT,TH,skin,w,hh); if(any('cloth')||any('paper')) around(F,L,DL,w,hh);
      if(any('hair')){ for(const o of ops) if(o.m==='line'&&kindOf(o.ink).kind==='strand') for(const a of o.p){ const q=cell(a[0],a[1]); if(q>=0) DS[q]=0; } chamfer(DS,w,N); }
      if(lit.some(f=>mode[f.id]>1)){ round(F,DE,swell,N); smooth(F,DE,Q,w,hh,3); }
      lightCells(F,L,DT,DE,DS,GL,B,w,hh,mode,deep,form,.16+(tag.hair>2?.14:0),g/(9*z),tag.hair>2?.2:-.12);
      smooth(F,B,Q,w,hh,2);
    }

    // ------------------------------------------------------------ 3. which way the form runs: from its own contours, folds and strands
    const cs=8*z, cw=Math.ceil(w*g/cs)+3, ch=Math.ceil(hh*g/cs)+3, lay0=(a,b)=>[new Float32Array(a*b),new Float32Array(a*b),new Float32Array(a*b),a,b], P0=lay0(cw,ch);
    const way=(p,wt)=>{ const n=p.length; for(let i=0;i<n-1;){ let j=i+1, d=0; while(j<n&&d<6*z){ d+=hyp(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]); j++; } const a=p[i], b=p[j-1], x=b[0]-a[0], y=b[1]-a[1], m=x*x+y*y; i=j-1; if(m<.4) continue; const u=((a[0]+b[0])/2-G.x)/cs+1, v=((a[1]+b[1])/2-G.y)/cs+1, iu=u|0, iv=v|0; if(iu<0||iv<0||iu>=cw-1||iv>=ch-1) continue; const C=(x*x-y*y)/m*wt, S=2*x*y/m*wt, fu=u-iu, fv=v-iv; for(let e=0;e<4;e++){ const t=(e&1?fu:1-fu)*(e&2?fv:1-fv), q=(iv+(e>>1))*cw+iu+(e&1); P0[0][q]+=C*t; P0[1][q]+=S*t; P0[2][q]+=wt*t; } } };
    if(todo.length||ops.some(o=>o.role==='plane'||o.role==='gleam')) for(const o of ops) if(o.m==='line'){ const bh=kindOf(o.ink).base.startsWith('bh'); let t=bh?2.4:o.kind==='edge'?.8:o.kind==='feather'?(garment&&!fur?0:2):o.kind==='curl'?0:o.kind==='fleck'?.5:1.6; if(t===1.6){ const a=o.p[0], b=o.p[o.p.length-1]; if(hyp(b[0]-a[0],b[1]-a[1])<22*z) t=0; } if(t) way(o.p,t); } else if(o.role==='form'&&!o.form.small) way(o.q.concat([o.q[0]]),.35);
    const ask=todo.length||ops.some(o=>o.role==='plane'||o.role==='gleam'); if(ask&&ops.pen&&ops.pen.w&&FRONT.test(piece)) for(const s of FACE) way(even_(ops.pen,s),.5);
    if(ask) spread(P0,lay0);
    const FC=P0[0], FS=P0[1], D=[0,0], dir=(x,y)=>{ const u=(x-G.x)/cs+1, v=(y-G.y)/cs+1, i=clamp(u|0,0,cw-2), j=clamp(v|0,0,ch-2), a=u-i, b=v-j, q=j*cw+i, p=(1-a)*(1-b), s=a*(1-b), t=(1-a)*b, d=a*b, C=FC[q]*p+FC[q+1]*s+FC[q+cw]*t+FC[q+cw+1]*d, S=FS[q]*p+FS[q+1]*s+FS[q+cw]*t+FS[q+cw+1]*d, m=Math.sqrt(C*C+S*S)||1; D[0]=Math.sqrt(Math.max(0,(1+C/m)/2)); D[1]=(S<0?-1:1)*Math.sqrt(Math.max(0,(1-C/m)/2)); };

    // ------------------------------------------------------------ 4. the cuts: they grow along the form, side by side, and never touch
    const busy=todo.length>0, n3=busy?N:0, O1=slate('O1',Uint8Array,n3,0), O2=slate('O2',Uint8Array,n3,0), at=cell;
    const stamp=(A,x,y,R)=>{ if(busy||A===BK) disc(A,w,hh,(x-G.x)/g,(y-G.y)/g,R/g); };
    const h=2.2*z;
    /** sep: how far apart; len: how long; open(b,i): how much of its lane a cut takes in this light; ok(i): where it may go; start(i): where one may begin; keep: how many of them are cut at all */
    const lanes=({f,sep,len,open,ok,start=ok,keep=1,min=5,slim=.11,turn=.9,vary=.35,run,blunt=1})=>{
      const done=[], s=Math.max(1,Math.round(sep*.5/g)); let ns=0; for(let j=Math.floor(f.y0/s)*s;j<=f.y1;j+=s) for(let i=(j/s&1)*(s>>1)+Math.floor(f.x0/s)*s;i<=f.x1;i+=s){ const q=j*w+i; if(F[q]===f.id&&!O2[q]&&start(q)){ if(ns===SEEDS.length){ const S=new Float64Array(ns*2); S.set(SEEDS); SEEDS=S; } SEEDS[ns++]=Math.round((4-B[q]-(r()-.5)*.6)*1048576)*1048576+q; } } const S=SEEDS.subarray(0,ns).sort();      // the lightest places first
      let light=0; const walk=(W,x,y,sg,max)=>{ let n=0; light=0; dir(x,y); let u=D[0]*sg, v=D[1]*sg, d=0, lit=0; while(d<max&&n<2000){ x+=u*h; y+=v*h; const q=at(x,y); if(q<0||O1[q]) break; if(!ok(q)){ if(run&&run(q)&&u*LX+v*LY>.2){ for(let j=0;j<4;j++){ W[n++]=x; W[n++]=y; x+=u*h; y+=v*h; const e=at(x,y); if(e<0||!run(e)) break; } light=1; } break; } if(run&&run(q)&&u*LX+v*LY>.2&&++lit>3){ light=1; break; } dir(x,y); let a=D[0], b=D[1]; if(a*u+b*v<0){ a=-a; b=-b; } if(a*u+b*v<turn) break; u=a; v=b; W[n++]=x; W[n++]=y; d+=h; } return n/2; };
      for(let z_=0;z_<ns;z_++){ const q0=S[z_]%1048576; if(O2[q0]) continue; const x=G.x+(q0%w+.2+.6*r())*g, y=G.y+((q0/w|0)+.2+.6*r())*g, max=len[0]+(len[1]-len[0])*(r()*r()*.8+.2*r()), t=.3+.4*r(), na=walk(WALK[0],x,y,1,max*t), lz=light, np=walk(WALK[1],x,y,-1,max*(1-t)), la=light, n=na+np+1;
        if((n-1)*h<min*z){ O2[q0]=1; continue; } const p=LANE; let m=0; for(let i=np-1;i>=0;i--,m+=3){ p[m]=WALK[1][i*2]; p[m+1]=WALK[1][i*2+1]; } p[m]=x; p[m+1]=y; m+=3; for(let i=0;i<na;i++,m+=3){ p[m]=WALK[0][i*2]; p[m+1]=WALK[0][i*2+1]; }
        const sp=sep*(1-vary/2+vary*r()), e1=la?.3:(.22+.3*r())*n*(lz?1.5:1), e2=lz?.3:(.18+.26*r())*n*(la?1.5:1); let top=0; for(let i=0,o=0;i<n;i++,o+=3){ const q=at(p[o],p[o+1]); let v=Math.sin(Math.min(1,(i+.3)/e1)*1.571)*Math.sin(Math.min(1,(n-.7-i)/e2)*1.571); if(blunt!==1) v=v**blunt; v*=open(B[q],q)*sp*.5; p[o+2]=fr(v); if(v>top) top=v; }
        const cap=la||lz?1:Math.min(1,slim*(n-1)*h/(top||1)); if(r()<keep&&top*cap>.4){ for(let o=0;o<n*3;o+=3){ let v=fr(p[o+2]*cap); if(!f.orphan){ const q=at(p[o],p[o+1]), e=Math.max(.4*z,(q<0?0:E0[q]*g)-.2*z); if(v>e) v=fr(e); } p[o+2]=v; } done.push(p.slice(0,n*3)); } for(let i=0;i<n;i=i===n-1?n:Math.min(n-1,i+2)){ stamp(O1,p[i*3],p[i*3+1],sp*.64); stamp(O2,p[i*3],p[i*3+1],sp*.94); } }
      return done; };

    const BK=slate('BK',Uint8Array,N,0); if(hairy) for(const o of ops) if(o.m==='line'&&kindOf(o.ink).kind==='black') for(const a of o.p) if(a[2]>5*z) stamp(BK,a[0],a[1],a[2]*.5);
    const black_=hairy&&tag.hair===0; let slim=black_?Math.min(1,(k/.40)**.58):1;      // black hair stays black when it is small: a line's width shrinks more slowly than the head, so its gleams would close up to white
    if(slim<1){ let a=0, h=0; for(const o of ops) if(o.m==='line'&&o.kind!=='curl'&&(kindOf(o.ink).kind==='strand'||kindOf(o.ink).sheen)){ let l=0, w=0; for(let i=0;i<o.p.length;i++){ if(i) l+=hyp(o.p[i][0]-o.p[i-1][0],o.p[i][1]-o.p[i-1][1]); if(o.p[i][2]>w) w=o.p[i][2]; } a+=l*w; } for(const f of forms) if(f.kind==='hair') h+=f.cells*g*g; if(a>0&&h>0){ const t=.24*h/(a*slim); if(t<1) slim*=Math.max(.45,t); } }      // and where they lie dense, all of them together cover no more than a quarter of it
    const ropes=hairy&&ops.reduce((n,o)=>n+(o.m==='line'&&kindOf(o.ink).kind==='strand'&&hyp(o.p[o.p.length-1][0]-o.p[0][0],o.p[o.p.length-1][1]-o.p[0][1])>50*z?1:0),0)>5;
    // the piece's own strokes first: what it draws in light is a cut, what it draws in black is left standing
    for(const o of ops) if(o.m==='line'&&o.kind!=='fleck'&&o.kind!=='feather'&&o.kind!=='curl'){ const c=kindOf(o.ink).kind; if(c==='black'){ const a=o.p[0], b=o.p[o.p.length-1]; if(hairy&&hyp(b[0]-a[0],b[1]-a[1])<15*z) continue; for(let i=0;i<o.p.length;i+=2){ const a=o.p[i]; if(a[2]>1.2*z) stamp(O1,a[0],a[1],Math.max(g*.7,a[2]*.6)); } } else if((c==='strand'||kindOf(o.ink).sheen||hairy&&c==='cloth'&&light(o.ink)>.55)&&!kindOf(o.ink).base.startsWith('bh')){ const n=o.p.length, b=tag.hair===0||c!=='strand'; o.show=b?PAPER:HAIRCUT; const tick=hyp(o.p[n-1][0]-o.p[0][0],o.p[n-1][1]-o.p[0][1])<15*z; if(ropes&&tick&&r()<.5){ o.free=2; continue; } const wool=kindOf(o.ink).sheen, on=o.p.map(a=>{ const q=cell(a[0],a[1]), f=q>=0?F[q]:-1; return q>=0&&BK[q]||f>=0&&E0[q]*g>=(wool||tick?0:Math.min(a[2]*.5+.8*z,3*z))&&(wool||/hair|shorn|brow/.test(forms[f].kind)||L[q]<=.01); }); let a0=0, a1=-1; for(let i=0,s=0;i<=n;i++) if(i===n||!on[i]){ if(i-s>a1-a0+1){ a0=s; a1=i-1; } s=i+1; } if((a1-a0+1)<n*.45||a1-a0<3){ o.free=true; continue; } if(a0>0||a1<n-1){ o.p0=o.p; o.p=o.p.slice(a0,a1+1); } const n2=o.p.length; const thin=black_&&(c==='strand'||kindOf(o.ink).sheen)?slim:1; o.cut=o.p.map((a,i)=>i===0||i===n2-1?0:Math.max(.5*thin,(Math.min(1,i/3,(n2-1-i)/3)*a[2]*(b?.74:.66)+(b?.25*z:0))*thin)); for(let i=0;i<o.p.length;i++){ const a=o.p[i]; stamp(O1,a[0],a[1],Math.max(2.4*z,a[2]*1.0)); stamp(O2,a[0],a[1],Math.max(3.4*z,a[2]*1.4)); } } }
    const base1=slate('base1',Uint8Array,n3,0); base1.set(O1.subarray(0,n3)); const again=()=>{ O1.set(base1.subarray(0,N)); O2.fill(0,0,N); };
    // in Noir a dark face is ruled: line beside line round the whole head, high over the brow and low under the mouth, so close that they make its tone. They grow thin where a plane catches the light and round eyes and mouth, and the shade swallows them. So it stays dark, and stays a face
    const NEAR=[[17,5,36,20],[86,5,18,18],[60,103,38,15]], ruled=(f,most,less)=>{ const P=ops.pen, u=k<.42?Math.min(2.3,1.3+2.8*k)/k:(deep?8.6:7.4)*z/k, O=[]; for(let y0=-150;y0<260;y0+=u){ let q=[]; const end=()=>{ const n=q.length; if(n>4) O.push(new Float64Array(q.flatMap((a,i)=>[a[0],a[1],a[2]*Math.min(1,(i+.5)/3,(n-.5-i)/3)]))); q=[]; };
        for(let x=-134;x<=118;x+=4){ const y=y0+(y0-12)*.24*(1-((x-34)/120)**2), a=P.t(x,y), i=at(a[0],a[1]); if(i<0||F[i]!==f.id){ end(); continue; } let v=1; for(const [cx,cy,a,b] of NEAR) v=Math.min(v,((x-cx)/a)**2+((y-cy)/b)**2); q.push([a[0],a[1],u*k*.5*(most-less(i)-.10*ramp(x,-20,100))*(.66+.34*Math.sqrt(v))*(.92+.16*r())]); } end(); } return O; };
    for(const f of todo) if(f.tone){ const id=f.id, t=f.tone, r0=r; r=die((ops.seed||1)^0x3ade^id); if(f.face){ const near=slate('near',Float32Array,N,1e5), c=g/z; for(const o of ops) if(o.role==='plane') scan(G,o.q,(a,b)=>near.fill(0,a,b+1)); chamfer(near,w,N);
        f.wood=ruled(f,deep?.74:.46,i=>(deep?.30:.24)*(1-ramp(near[i]*c,0,16))); }
      else if(/^nose/.test(piece)) f.wood=ruled(f,deep?.62:.40,i=>(deep?.34:.28)*ramp(GL[i],.6,.9));
      else if(/^(neck$|chest)/.test(piece)) f.wood=ruled(f,deep?.76:.50,i=>.22*ramp(GL[i],.5,.9));
      else if(deep){ f.wood=lanes({f,sep:6*z,len:[26*z,150*z],open:(b,i)=>.10+.80*ramp(GL[i],.54,.90),ok:i=>F[i]===id&&E0[i]*g>1.5*z&&L[i]>=1,min:7,vary:.5,slim:.16}); }
      else f.wood=lanes({f,sep:5.4*z,len:[24*z,140*z],open:(b,i)=>t*(.30+.95*(1-ramp(GL[i],.50,.94))),ok:i=>F[i]===id&&E0[i]*g>1.2*z,min:6,vary:.5,slim:.2}); again(); r=r0; }
    for(const f of todo){ if(f.face||f.bare) continue; const id=f.id, rim=1.5*z/g, own=i=>F[i]===id&&E0[i]>=rim;
      if(f.glass){ f.left=lanes({f,sep:8.5*z,len:[40*z,170*z],open:()=>.36,ok:i=>F[i]===id&&L[i]>.1,keep:.8,slim:.03,min:12,vary:.7}); continue; }
      if(f.hollow) f.cuts=lanes({f,sep:5.4*z,len:[18*z,80*z],open:()=>.66,ok:i=>F[i]===id&&L[i]>.1,min:6});
      else if(f.kind==='skin') f.cuts=lanes({f,sep:7*z,len:[26*z,88*z],open:b=>.84*ease(ramp(b,.02,.62))+.62*ramp(b,.46,.69),ok:f.orphan?i=>F[i]===id:own,start:i=>B[i]>.08&&B[i]<.9&&TH[i]*g>12*z,run:f.orphan?i=>IN[i]&&(F[i]<0||L[i]>=1):i=>F[i]===id&&L[i]>=1&&B[i]>.8});
      else if(f.kind==='hair'){ const o=[.30,.72,.84,.92,.97][tag.hair]; const fair=tag.hair>2; f.cuts=lanes({f,sep:(fair?8*z:7.4*z),len:fair?[34*z,230*z]:[26*z,150*z],open:b=>o*ease(ramp(b,.0,fair?.72:.9)),ok:own,blunt:fair?.8:1,slim:fair?.10:.10,min:fair?18:13}); }
      else if(f.kind==='shorn') f.cuts=lanes({f,sep:5.2*z,len:[6*z,14*z],open:b=>.84*ease(ramp(b,-.1,.7)),ok:own,min:3,slim:.2});
      else if(f.fur) f.cuts=lanes({f,sep:6.6*z,len:[12*z,46*z],open:b=>.86*ramp(b,.04,.85)**.9,ok:own,vary:.7,min:7,slim:.17});
      else if(f.full) f.cuts=lanes({f,sep:9.6*z,len:[26*z,210*z],open:b=>(.26+1.25*f.lum)*ramp(b,.10,1)**1.35,ok:own,vary:.8,keep:.9,min:9});
      else f.cuts=lanes({f,sep:9.5*z,len:[28*z,120*z],open:b=>.88*ease(ramp(b,.02,.8))+.6*ramp(b,.5,.85),ok:i=>own(i)&&B[i]<.985,start:i=>own(i)&&B[i]>.05&&B[i]<.95,run:i=>own(i)&&B[i]>=.93});
      if(!f.full&&f.kind!=='skin'){ again(); const far=80*z; f.left=lanes({f,sep:10.5*z,len:[20*z,150*z],open:(b,i)=>.40*(1-.62*ramp(DL[i]*g,0,far)),ok:i=>own(i)&&B[i]>=.95,keep:f.kind==='paper'?.6:.86,slim:.034,vary:.8}); if(f.kind==='cloth'&&f.px>2600) { O1.set(base1.subarray(0,N)); for(const p of f.left) for(let i=0;i<p.length;i+=3) stamp(O1,p[i],p[i+1],2.6*z); f.glints=lanes({f,sep:10.5*z,len:[30*z,130*z],open:()=>.46,ok:i=>own(i)&&B[i]>=.95&&GL[i]>.66,start:i=>own(i)&&GL[i]>.74,keep:.6,slim:.045,min:16}); } } else if(f.kind==='cloth'&&f.px>2600) again(); }

    // ------------------------------------------------------------ 5. print
    // a form's cuts are printed when the last clip that shaded it is closed: they keep to their own cells and need none
    const shut=new Int32Array(n_); { let d=0; const D_=ops.map(o=>{ if(o.c) d++; else if(o.u) d--; return d; }); let n=n_-1; for(let i=n_-1;i>=0;i--){ if(D_[i]<=0) n=i; shut[i]=n; } }
    { const st=[]; for(let n=0;n<n_;n++){ const o=ops[n]; if(o.c){ st.push(o.c); continue; } if(o.u){ st.pop(); continue; } if(o.m!=='line'&&o.m!=='dot'||o.kind&&o.kind!=='line') continue; const c=kindOf(o.ink); if(c.kind!=='cloth'||c.sheen) continue; const y=light(o.ink); for(const a of o.m==='dot'?[[o.x,o.y]]:o.p){ const q=at(a[0],a[1]), f=q>=0&&F[q]>=0?forms[F[q]]:null; if(!f||!f.cuts.length||f.full||n<=f.op||n>f.last||y>=f.lum-.07) continue; const P=f.print||(f.print=[]), g=P[P.length-1]; if(g&&g.st.length===st.length&&g.st.every((v,i)=>v===st[i])) g.ops.push(o); else P.push({st:st.slice(),ops:[o]}); break; } } }
    const after=new Map(); for(const f of forms){ const n=shut[Math.max(0,f.last)]; if(!after.has(n)) after.set(n,[]); after.get(n).push(f); }
    const ringOf=o=>{ const p=o.p, n=p.length; let x=0, y=0; for(const a of p){ x+=a[0]; y+=a[1]; } x/=n; y/=n; let R=0; for(const a of p) R=Math.max(R,hyp(a[0]-x,a[1]-y)); const q=at(x,y), f=q>=0&&F[q]>=0?forms[F[q]]:null, b=q>=0?B[q]:.5, full=tag.hair===0?.8:[0,.9,1.1,1.5,2][tag.hair], lit=(f&&f.rings?clamp(.45+.6*b,0,1):1)*full; R*=tag.hair===4?1.42:1.28; const arc=(R,a0,a1,t)=>{ const m=Math.max(9,Math.round(Math.abs(a1-a0)*R/(2*z))), P=[], H=[]; for(let i=0;i<=m;i++){ const u=i/m, a=a0+(a1-a0)*u; P.push([x+Math.cos(a)*R,y+Math.sin(a)*R*.92]); H.push(i===0||i===m?0:t*Math.sin(Math.PI*Math.min(1,u*1.1))); } return [P,H]; }; const s=-.9+(r()-.5)*.9; if(tag.hair>2){ const P=[], H=[], m=26, a0=s+2.2+r()*.8, d=r()<.5?1:-1; for(let i=0;i<=m;i++){ const u=i/m, a=a0+d*u*(7.6+r()*.02), q=R*(.90-.66*u); P.push([x+Math.cos(a)*q,y+Math.sin(a)*q*.94]); H.push(i===0||i===m?0:R*(tag.hair===4?.165:.15)*Math.min(1,u*6)*(1-.35*u)*(f&&f.rings?clamp(.35+.8*b,.3,1):1)); } const b2=f&&f.rings?b:.6; if(tag.hair===4&&b2>.3){ const C=[], c=1.02+.12*r(); for(let i=0;i<14;i++){ const a=i/14*6.283; C.push([x+Math.cos(a)*R*c*(.95+.1*r()),y+Math.sin(a)*R*c*.94*(.95+.1*r())]); } return {f,disc:C,arcs:[[P,H.map(v=>v*.92)]]}; } return {f,arcs:[[P,H.map(v=>v*1.25)]]}; } return {f,arcs:[arc(R*.82,s-1.6-.5*r(),s+1.6+.6*r(),R*.2*lit),arc(R*.36,s+1.7,s+4.2+.5*r(),R*.13*lit)]}; };
    /** a plane that catches the light: two or three cuts side by side, lying the way the form runs; never twice in one place */
    const lit_=[], planes=(o,wide,ink=BARE)=>{ const q=o.q, n=q.length; let x=0, y=0, x0=1e9, y0=1e9, x1=-1e9, y1=-1e9; for(const a of q){ x+=a[0]; y+=a[1]; x0=Math.min(x0,a[0]); x1=Math.max(x1,a[0]); y0=Math.min(y0,a[1]); y1=Math.max(y1,a[1]); } x/=n; y/=n; const size=Math.sqrt((x1-x0)*(y1-y0)); if(size<(wide?7:11)*z||size>(ink===HAIRCUT?400:120)*z||lit_.some(p=>hyp(p[0]-x,p[1]-y)<(p[2]+size)*.36)) return; lit_.push([x,y,size]);
      dir(x,y); const c=D[0], s=D[1]; let b0=1e9, b1=-1e9; const P=q.map(a=>{ const u=(a[0]-x)*c+(a[1]-y)*s, v=-(a[0]-x)*s+(a[1]-y)*c; b0=Math.min(b0,v); b1=Math.max(b1,v); return [u,v]; }), m=wide?clamp(Math.round((b1-b0)/(7*z)),2,4):clamp(Math.round((b1-b0)/(9*z)),1,3), bend=.04+.05*r();
      for(let i=0;i<m;i++){ const v=b0+(b1-b0)*(i+.5+(r()-.5)*.2)/m, X=[]; for(let j=0;j<P.length;j++){ const p=P[j], e=P[j+1<P.length?j+1:0]; if((p[1]>v)!==(e[1]>v)) X.push(p[0]+(v-p[1])*(e[0]-p[0])/(e[1]-p[1])); } if(X.length<2) continue; X.sort((a,b)=>a-b); const l=X[X.length-1]-X[0], in_=wide?.02:.05, vy=wide?.12:.22, u0=X[0]+l*(in_+vy*r()), u1=X[X.length-1]-l*(in_+vy*r()), k=Math.max(5,Math.round((u1-u0)/(5*z))), L_=[], H=[]; if(u1-u0<8*z) continue; for(let j=0;j<=k;j++){ const e=j/k, u=u0+(u1-u0)*e, vv=v-bend*(u1-u0)*Math.sin(Math.PI*e); L_.push([x+u*c-vv*s,y+u*s+vv*c]); H.push(wide?Math.sin(Math.PI*(.04+.92*e))**.55*(b1-b0)/m*.40*(.88+.24*r()):Math.sin(Math.PI*Math.min(1,e*1.08))**.8*Math.min(1.7*z,(u1-u0)*.045+.4*z)*(.8+.4*r())); } lens(wide?ink:PAPER,L_,H,wide); } };
    // On a dark face in Noir whatever is drawn in black has a thin cut along its lit side, and the lips are wood with a narrow light on them
    const dark=deep&&/^(lines|nose|eyes|mouth|mood|brows|hollow|jowl|scar|glasses|brass|squareglasses|cateye|halfmoon|monocle|goggles|patch|nosering|lipring|headline|head-line)/.test(piece), e_=[1.15*z*LX/.785,1.15*z*LY/.785];
    const edgeCut=(p,w)=>{ const n=p.length; if(n>2) lens(BARE,p.map(a=>[a[0]+e_[0]*(.4+w*.42/z),a[1]+e_[1]*(.4+w*.42/z)]),p.map((a,i)=>Math.min(w*.5,1.25*z)*Math.sin(Math.PI*Math.min(1,(i+.6)/n))+.35*z)); };
    const lipCut=o=>{ const q=o.q, n=q.length; let x=0, y=0, x0=1e9, x1=-1e9; for(const a of q){ x+=a[0]; y+=a[1]; if(a[0]<x0) x0=a[0]; if(a[0]>x1) x1=a[0]; } x/=n; y/=n; const low=/lipl/.test(kindOf(o.ink).base), wood=deep||!low; if(wood) lay(WOOD,q.slice()); const l=(x1-x0)*(low?.27:.24); if(l<2*z) return; const cuts=low?(deep?[[.3,-.12,1],[-.1,.5,.6]]:[]):[[.1,.1,.55]]; for(const [u,v,s] of cuts){ const L_=[], H=[]; let h0=1e9, h1=-1e9; for(const a of q) if(Math.abs(a[0]-x)<l){ if(a[1]<h0) h0=a[1]; if(a[1]>h1) h1=a[1]; } const t=(h1-h0)*.5; for(let i=0;i<=6;i++){ const e=i/6; L_.push([x+u*l+(e-.5)*2*l*s,y+v*t+Math.sin(Math.PI*e)*t*(low?.16:-.16)]); H.push(Math.sin(Math.PI*e)*Math.max(.5*z,t*.24)*(.7+.3*s)); } lens(BARE,L_,H,1); } };
    /** the ink of a mark on cloth: in Noir it is black if it is darker than the cloth under it */
    const mark=(o,x,y)=>{ const c=kindOf(o.ink); if(c.kind==='patch') return blush(o.ink); if(c.kind==='hair'&&tag.hair<3&&/^beard/.test(piece)){ const q=at(x,y); return q>=0&&F[q]>=0&&forms[F[q]].kind==='hair'?o.ink:pat(o.ink); } if(!printed) return o.ink; if(c.kind!=='cloth'||c.sheen) return o.ink; const q=at(x,y), f=q>=0&&F[q]>=0?forms[F[q]]:null; return f&&!f.full&&/cloth|paper/.test(f.kind)&&f.lum-light(o.ink)>.10?pat(o.ink):o.ink; };
    // cloth of a middle tone that carries a light pattern is the black in Noir, so that the pattern stays
    if(printed){ for(const o of ops) if((o.m==='line'||o.m==='dot')&&(!o.kind||o.kind==='line')){ const c=kindOf(o.ink); if(c.kind!=='cloth') continue; const a=o.m==='dot'?[o.x,o.y]:o.p[o.p.length>>1], q=at(a[0],a[1]), f=q>=0&&F[q]>=0?forms[F[q]]:null; if(f&&f.kind==='cloth'&&light(o.ink)-f.lum>.28) f.marks=(f.marks||0)+1; } for(const f of forms) if(f.kind==='cloth'&&!f.full&&!f.on&&f.lum<.56){ const m=/^fig\.(?:top|coat|sit|arm\.(?:near|far))\.([a-z+]+)/.exec(piece), part=m?m[1].split('+').pop():''; if(f.marks>3&&f.px>900){ f.show=pat(f.ink); if(part&&!/^fig\.arm/.test(piece)) NIGHT.add(part+'|'+f.ink.key); } else if(part){ f.show=partOf(f.ink,part); if(!f.marks) f.lit=litOf(part,f.ink); } } }
    const browed=forms.find(f=>f.kind==='brow'), browing=browed&&/^brow/.test(piece);
    ops.forEach((o,n)=>{ now=n;
      if(o.c) out.push({c:o.c}); else if(o.u) out.push({u:1});
      else if(o.m==='flat'){
        if(o.role==='plane') planes(o); else if(o.role==='gleam') planes(o,true,HAIRCUT);
        else if(o.role==='face'){ if(!noir) to(WOOD); for(const q of o.form.wood||[]) carve(to(WOOD).c,q,r); }
        else if(o.role==='shade'&&glass&&o.ink===SCREEN){} else if(o.role==='shade'){ if(dark&&o.ink!==SCREEN&&!o.less) laid(BARE,o.q,e_[0]*1.2,e_[1]*1.2); if(o.less){ const l=pen.to({key:'~'+n}); out.pop(); const side=(q,rev)=>{ let ar=0; for(let i=0;i<q.length;i++){ const a=q[i], b=q[(i+1)%q.length]; ar+=a[0]*b[1]-b[0]*a[1]; } const Q=(ar>0)!==rev?q.slice().reverse():q; l.c.push(0,Q[0][0],Q[0][1]); for(let i=1;i<Q.length;i++) l.c.push(1,Q[i][0],Q[i][1]); l.c.push(4); }; side(o.q,false); side(o.q.map(a=>[a[0]+o.less[0],a[1]+o.less[1]]),true); out.push({f:K,l,solo:true}); } else laid(K,o.ink===SCREEN&&/^nose/.test(piece)?slim_(o.q,4.6*z):o.q); }
        else if(o.role==='form'){ const f=o.form; if(dark&&f.kind==='brow') laid(BARE,o.q,e_[0]*1.2,e_[1]*1.2); if(!f.full||f.px>9000&&f.kind==='cloth') laid(f.kind==='lip'?o.ink:f.show,o.q,o.off?REG[0]:0,o.off?REG[1]:0); if(f.full) laid(K,o.q); if(f.wood){ const keep=r; r=die(n^0x2b1); if(f.dark) laid(WOOD,o.q); to(f.dark?BARE:WOOD); for(const q of f.wood) carve(to(f.dark?BARE:WOOD).c,q,r); r=keep; } if(tag.skin&&f.kind==='lip') lipCut(o); if(/^(neck|jowl)/.test(piece)&&f.kind==='skin'){ let x0=1e9, x1=-1e9; for(const a of o.q){ if(a[0]<x0) x0=a[0]; if(a[0]>x1) x1=a[0]; } const L=o.q.filter(a=>a[0]<x0+(x1-x0)*(piece==='neck'?.24:.13)).sort((a,b)=>a[1]-b[1]); if(L.length>4) ridge(L.map((a,i)=>[a[0],a[1],Math.min(1,(i+1)/3)*4.6*k/.8]),K,1.1,.2); } }
      }
      else if(o.m==='dot') pen.to(mark(o,o.x,o.y)).c.push(5,o.x,o.y,o.rx,o.ry);
      else if(o.m==='line'){ const c=kindOf(o.ink).kind; let fine=false; if(dark&&c==='black'&&o.kind!=='fleck'&&o.kind!=='feather'){ let w=0; for(const a of o.p) if(a[2]>w) w=a[2]; fine=/^(lines|hollow|mood)/.test(piece)&&w<(k<.42?99:3.3)*z||/^eyes/.test(piece)&&k<.42; if(fine) ridge(o.p,/^eyes/.test(piece)?K:LINE,1.12,.3); else if(w>2*z) edgeCut(o.p,w); }
        if(fine||o.kind==='feather'||c==='rim'){} else if(browing&&kindOf(o.ink).base.startsWith('bh')){ const n=o.p.length; if(r()<.7) lens(K,o.p,o.p.map((a,i)=>a[2]*.34*Math.sin(Math.PI*Math.min(1,(i+.6)/n)))); } else if(o.kind==='curl'){ const R=ringOf(o), light=c==='strand'||kindOf(o.ink).sheen; if(light&&(!R.f||!R.f.rings)){ const ink=tag.hair===0||c!=='strand'?PAPER:HAIRCUT; if(R.disc) lay(ink,R.disc); for(const a of R.arcs) lens(R.disc?K:ink,...a,1); } else if(R.f&&R.f.rings){ if(light!==inked){ if(R.disc) lay(R.f.show,R.disc); for(const a of R.arcs) lens(R.disc?K:R.f.show,...a,1); } } else ridge(o.p,c==='black'?K:o.ink); } else if(o.cut) lens(o.show,o.p,o.cut); else if(o.free){ if(o.free!==2) ridge(o.p,K,.8,.2); } else if(o.kind==='fleck'){ if(c==='hair'||c==='strand'){ const a=o.p[o.p.length>>1], q=at(a[0],a[1]), f=q>=0&&F[q]>=0?forms[F[q]]:null, on=f&&(f.kind==='hair'||f.kind==='shorn'||L[q]<.2); if(on){ if(!f.cuts.length) lens(f.kind==='hair'?f.show:HAIRCUT,o.p,o.p.map(a=>a[2]*.6+.2*z)); } else if(r()<.5) ridge(o.p,K,.85,.1); } else ridge(o.p,c==='black'?K:kindOf(o.ink).base==='W'?SK:o.ink,1.25,.2); } else if(/^eyes/.test(piece)) ridge(o.p,c==='black'?K:o.ink,k<.42?.80:1,k<.42?.05:.15); else ridge(o.p,c==='black'?K:mark(o,o.p[o.p.length>>1][0],o.p[o.p.length>>1][1]),o.kind==='edge'?1.2:1.12,o.kind==='edge'?.5:.3,o.kind==='edge'?1.2:0); }
      const A=after.get(n); if(A) for(const f of A){ const few=deep&&f.kind==='skin'&&(f.dark||/^(shade|hollow|jowl|lines|eyes|hair|hat|two|neck|chest)/.test(piece)); for(const q of f.left) carve(to(K).c,q,r); for(const q of f.cuts) carve(to(few?SKCUT:f.show).c,q,r); if(f.lit){ const r2=die(n^0x5a17^f.id); for(const q of f.cuts) if(r2()<.7) carve(to(f.lit).c,q,r2); for(const q of f.glints||[]) if(r2()<.8) carve(to(f.lit).c,q,r2); } if(f.print) for(const g of f.print){ for(const c of g.st) out.push({c}); for(const o of g.ops) if(o.m==='dot') pen.to(mark(o,o.x,o.y)).c.push(5,o.x,o.y,o.rx,o.ry); else { const m=o.p[o.p.length>>1]; ridge(o.p,mark(o,m[0],m[1])); } for(const c of g.st) out.push({u:1}); } if(f.glints) for(const q of f.glints) carve(to(PAPER).c,q,r); }
    });
    return noir?kept:out;
  }
  /** a string in the head's own measure, as points where this pen would put them */
  const even_=(p,s)=>{ const N=p.nodes(s), O=[]; for(let i=0;i<N.length-1;i++) for(let j=0;j<8;j++) O.push([N[i][0]+(N[i+1][0]-N[i][0])*j/8,N[i][1]+(N[i+1][1]-N[i][1])*j/8]); O.push(N[N.length-1]); return O; };

  // ---------------------------------------------------------------- round the whole: where the ground was cleared a ridge was missed here and there. Each stands alone, long, thin and straight as the gouge went, now and then broken in two, and all lean one way; never two side by side (that reads as trembling), none above the crown (an idea), no pair left and right (a shine)
  const IDS=new WeakMap(), STRAY=new Map(); let ids=0; const idOf=o=>{ let i=IDS.get(o); if(!i) IDS.set(o,i=++ids); return i; };
  /** shapes: outlines of what was printed. where: angles at which a few may stand. reach: how far from the lower edge none stand */
  function around_(shapes,k,seed,{where,reach,mid=.42}){
    const z=(k/.8)**.6, g=4*z, b=[1e9,1e9,-1e9,-1e9], out=[], pen=new Pen(k,null,1,out,true); for(const q of shapes) box(b,q); if(b[2]<b[0]) return out; const pad=34*z, G={g,x:b[0]-pad,y:b[1]-pad,w:Math.ceil((b[2]-b[0]+2*pad)/g),h:Math.ceil((b[3]-b[1]+2*pad)/g)}, N=G.w*G.h, w=G.w, D=slate('D',Float32Array,N,1e5);
    for(const q of shapes) scan(G,q,(a,b)=>D.fill(0,a,b+1)); chamfer(D,w,N);
    const r=die(seed), at=(x,y)=>{ const i=(x-G.x)/g|0, j=(y-G.y)/g|0; return i<1||j<1||i>=w-1||j>=G.h-1?-1:j*w+i; }, slope=(x,y)=>{ const q=at(x,y); if(q<0) return null; const u=D[q+1]-D[q-1], v=D[q+w]-D[q-w], m=hyp(u,v); return m?[u/m,v/m]:null; };
    const cx=(b[0]+b[2])/2, R=Math.max(b[2]-b[0],b[3]-b[1]), q=[], n=9; for(const [t,h] of where){ if(r()<.46) continue; const a=t+(r()-.5)*.5, cy=b[1]+(b[3]-b[1])*(h===undefined?mid:h+(r()-.5)*.1); let d=R, x, y; for(;d>0;d-=g){ x=cx+Math.cos(a)*d; y=cy+Math.sin(a)*d; const i=at(x,y); if(i>=0&&D[i]*g<9*z) break; } if(d<=0||y>b[3]-reach) continue;
      const want=(9+7*r())*z; for(let t=0;t<14;t++){ const i=at(x,y), s=slope(x,y); if(i<0||!s) break; const h=(want-D[i]*g)*.6; x+=s[0]*h; y+=s[1]*h; } const s=slope(x,y); if(!s) continue; if(q.some(p=>Math.abs(p[0][0][1]-y)<36*z)) continue; const l=(20+26*r())*z, m=.10+.14*r(), ux=s[1]+s[0]*m, uy=-s[0]+s[1]*m, bend=(r()-.5)*.10*l, W=(.6+.5*r())*z, gap=r()<.4?3+Math.floor(r()*2):-1; let L=[], H=[]; const close=()=>{ const c=L.length; if(c>2) q.push([L,H.map((v,i)=>v*Math.sin(Math.PI*i/(c-1)))]); L=[]; H=[]; };
      for(let t=0;t<n;t++){ const f=t/(n-1), o=bend*Math.sin(Math.PI*f), u=x+ux*l*f-uy*o, v=y+uy*l*f+ux*o, i=at(u,v); if(i<0||D[i]*g<5*z) break; if(t===gap){ close(); continue; } L.push([u,v]); H.push(W*(.75+.5*r())); } close(); }
    for(const [L,H] of q){ const A=[], B_=[], e=L.length-1; L.forEach((p,i)=>{ const a=L[i?i-1:0], b=L[i<e?i+1:e], x=b[0]-a[0], y=b[1]-a[1], d=hyp(x,y)||1; A.push([p[0]-y/d*H[i],p[1]+x/d*H[i]]); if(i&&i<e) B_.push([p[0]+y/d*H[i],p[1]-x/d*H[i]]); }); const c=pen.to(K).c, S=A.concat(B_.reverse()); c.push(0,S[0][0],S[0][1]); for(let i=1;i<S.length;i++) c.push(1,S[i][0],S[i][1]); c.push(4); }
    return out;
  }
  const keepStray=(key,f)=>{ let v=STRAY.get(key); if(!v){ if(STRAY.size>300) STRAY.delete(STRAY.keys().next().value); STRAY.set(key,v=f()); } return v; };
  function strays(layers,k){
    const P=layers.filter(l=>l.ops.pen&&/^(hair|head|hat|coat|top|horn|antler|space)/.test(l.id)); return keepStray(P.map(l=>idOf(l.ops)).join()+'|'+k,()=>{ const S=[]; for(const l of P){ let deep=0; for(const o of l.ops){ if(o.c) deep++; else if(o.u) deep--; else if(o.m==='flat'&&deep<=0&&o.off!==undefined) S.push(o.q); } } return around_(S,k,(P[0]?P[0].ops.seed:1)^0x2f,{where:[[-2.75],[-2.2],[-.8],[-.3],[.12],[3.0]],reach:60*(k/.8)**.6}); });
  }
  /** a whole figure: groups of printed strokes, each standing somewhere. A few strays beside it, as a first group */
  function figure(groups,{f,k}){
    const key='f'+groups.map(g=>g.ops.length?g.ops.length+'.'+idOf(g.ops[0])+'.'+idOf(g.ops[g.ops.length-1]):'').join()+'|'+k+'|'+groups.map(g=>g.at.map(Math.round)+','+(g.turn||0).toFixed(2)).join(); const ops=keepStray(key,()=>{ const S=[]; groups.forEach((g,n)=>{ if(!n) return; const co=Math.cos(g.turn||0), si=Math.sin(g.turn||0); let deep=0; for(const o of g.ops){ if(o.c) deep++; else if(o.u) deep--; else if(o.l&&!o.solo&&!deep){ const c=o.l.c; let q=null; for(let i=0;i<c.length;){ const t=c[i]; if(t===0||t===1){ if(t===0){ if(q&&big(q)) S.push(q); q=[]; } const x=c[i+1], y=c[i+2]; q.push([g.at[0]+x*co-y*si,g.at[1]+x*si+y*co]); i+=3; } else i+=t===4?1:t===3?7:t===2?5:5; } if(q&&big(q)) S.push(q); } } }); const own=groups.map(g=>g.ops.length+','+g.at.map(Math.round)+','+(g.turn||0).toFixed(2)).join('|');      // the marks belong to the person, not to the order in which people were drawn
      return around_(S,k,E.hash(own),{where:[r2_(own)?[-2.4,.1]:[-.8,.1],[3.14,.3],[0,.32],[3.14,.5],[0,.52],[3.14,.7],[0,.74]],reach:70*(k/.8)**.6,mid:.1}); });
    return ops.length?[groups[0],{at:[0,0],turn:0,ops},...groups.slice(1)]:groups;
  }
  const r2_=k=>E.hash(k+'x')%2===0;
  const big=q=>{ let a=1e9, b=1e9, c=-1e9, d=-1e9; for(const p of q){ if(p[0]<a) a=p[0]; if(p[0]>c) c=p[0]; if(p[1]<b) b=p[1]; if(p[1]>d) d=p[1]; } return c-a>9&&d-b>9; };
  // ---------------------------------------------------------------- the ground: one flat ink, with a faint speckle where the roller missed
  const ground=(w,h,ink)=>`<defs><pattern id="speck" width="160" height="160" patternUnits="userSpaceOnUse"><path d="${SPECK}" fill="${DAY.P}" fill-opacity=".34"/></pattern></defs><rect width="${w}" height="${h}" fill="${ink}"/><rect width="${w}" height="${h}" fill="url(#speck)"/>`;

  // ---------------------------------------------------------------- which paper for whom
  const RAW={name:'lino-raw',Pen:Cutter}, CLOTH=new Map(), far=(a,b)=>{ const p=rgb(a), q=rgb(b); return hyp(p[0]-q[0],p[1]-q[1],p[2]-q[2]); };
  /** the ink of what this person wears uppermost: the largest flat of the coat, or of the top */
  function clothOf(who){
    const w=E.settle(who), key=(w.coat||'')+'|'+(w.top||''); let v=CLOTH.get(key); if(v!==undefined) return v; v=null; let most=0; const sum=new Map();
    for(const l of E.layers(w,.3,null,0,RAW)) if(/^(coat|top)/.test(l.id)) for(const o of l.ops) if(o.m==='flat'&&kindOf(o.ink).kind==='cloth'){ let a=0; const q=o.q; for(let i=0;i<q.length;i++){ const p=q[i], n=q[i+1<q.length?i+1:0]; a+=p[0]*n[1]-n[0]*p[1]; } a=Math.abs(a)+(sum.get(o.ink.key)||0); sum.set(o.ink.key,a); if(a>most){ most=a; v=o.ink; } }
    if(v) try{ v=lift(v).f({I:DAY}); }catch(e){ v=null; } CLOTH.set(key,v); return v;
  }
  /** a paper for one person: always the same for the same key (left out: id, name, or the face), none of those in not (the neighbours'), and not the colour of their own coat */
  function paper(who,{light='day',not=[],key=null}={}){
    const P=PAPERS[light]||PAPERS.day, no=[].concat(not||[]), h=E.hash(String(key!==null?key:who.id!==undefined?who.id:who.name||[who.head,who.skin,who.nose,who.eyes].join())), c=P.length>1&&clothOf(who), L=P.map((_,i)=>(i+h)%P.length), free=L.filter(i=>!no.includes(P[i])), good=free.filter(i=>!c||far(c,PAPERS.day[i])>62);
    return P[good.length?good[0]:free.length?free[0]:L[0]];
  }
  /** papers for a page of people in rows of cols: nobody has the paper of the one before or the one above */
  const papers=(list,{light='day',cols=1e9,key=null}={})=>{ const out=[]; list.forEach((w,i)=>out.push(paper(w,{light,key:key?key(w,i):null,not:[i%cols?out[i-1]:null,out[i-cols]].filter(Boolean)}))); return out; };

  // ---------------------------------------------------------------- the door
  const DONE=new WeakMap(), TAGS=new Map();
  /** what a cut has to know of a person: how dark the skin is, how dark the hair */
  const tagOf=w=>{ const key=[w.skin,w.hairInk,w.fade].join(); let t=TAGS.get(key); if(t) return t; const sk=BOX.SKINS[w.skin], hi=BOX.HAIR_INKS[w.hairInk], c={I:DAY,sk}, ys=lum(sk.base.f(c)), yh=w.fade?(w.fade[1]>.5?.95:.7):lum(hi.base.f(c)); t={skin:sk.deep||ys<.40?2:ys<.62?1:0,hair:hi.black&&!w.fade?0:yh>.84?4:yh>.6?3:yh>.36?2:1}; t.key=''+t.skin+t.hair; TAGS.set(key,t); return t; };
  /** a piece that was written down, cut; remembered with the piece itself */
  const done=(ops,{k,w})=>{ if(!ops.pen) return ops; const tag=tagOf(w); let m=DONE.get(ops); if(!m) DONE.set(ops,m={}); return m[tag.key]||(m[tag.key]=cut(ops,k,tag)); };
  return {Pen:Cutter,done,tag:w=>tagOf(w).key,
    finish:(layers,{w,k,only})=>{ const out=layers.map(l=>({id:l.id,ops:done(l.ops,{k,w})})); if(!only) out.unshift({id:'strays',ops:strays(layers,k)}); return out; }, figure, ground, paper, papers, PAPERS, paintGround,
    palette:(get,{light,c})=>{ const L=LIGHTS[light]||LIGHTS.day, C={...c,I:L.I,sk:skinOf(c.sk)}, seen=new Map(), g=t=>{ let v=seen.get(t.key); if(v===undefined){ if(t.key==='sk.rim'||t.key==='sk.front'||t.key==='sk.veil'||t.key==='screen') v=null; else if(t.key==='noir.wood') v=L.two?L.two[0]:null; else if(t.key==='noir.cut') v=L.two?L.two[1]:null; else if(t.lit) v=L.two&&night(t.lit)?L.two[1]:null; else if(L.two&&t.blush) v=null; else if(L.two&&(t.pat||t.of&&night(t.of))) v=L.two[0]; else if(t.key==='noir.not') v=L.two?null:K.f(C); else if(t.key==='noir.skin') v=L.two?null:C.sk.base.f(C); else{ v=t.f(C); if(L.two&&v) v=L.two[lum(v)<.22?0:1]; } seen.set(t.key,v); } return v; }; g.black=g(K); return g; }
  };
}
/** the papers a linocut is printed on: ochre, green, red and sand; the same four by moonlight and by candle; Noir is black and paper alone */
export const PAPERS={day:['#CF9C43','#7F9C88','#BF5439','#D9C9A3'],moon:['#55708F','#3F587A','#6C6286','#7C93AE'],candle:['#B4702F','#7D6838','#9E4324','#C8954E'],noir:['#F3EDE0']};
/** the skins of the first hand, for a block: as many steps as there are, but the darkest stands clear of the black, and pale is near the paper */
const SKINS=new WeakMap(), flesh=i=>({key:'f:'+i.key,f:c=>i.f({...c,I:{...c.I,S:c.I.F}})});
function skinOf(sk){ let q=SKINS.get(sk); if(q) return q; const day={I:DAY,sk}, base=flesh(sk.base), y=lum(base.f(day)), ink=y<.42?lift(flesh(sk.light),.40):y>.68?mix(base,[P,.10]):base; q={...sk,base:ink,light:P,glow:P,lipu:flesh(sk.lipu),lipl:flesh(sk.lipl)}; SKINS.set(sk,q); return q; }
const SPECK=(()=>{ const r=die(91), O=[]; for(let i=0;i<620;i++){ const x=r()*160, y=r()*160, l=.4+1.7*r()*r()*r(), a=r()*6.28, b=.25+.4*r(); O.push('M'+[x-Math.cos(a)*l,y-Math.sin(a)*l].map(v=>v.toFixed(1)).join(' ')+'L'+[x-Math.sin(a)*b,y+Math.cos(a)*b].map(v=>v.toFixed(1)).join(' ')+'L'+[x+Math.cos(a)*l,y+Math.sin(a)*l].map(v=>v.toFixed(1)).join(' ')+'L'+[x+Math.sin(a)*b,y-Math.cos(a)*b].map(v=>v.toFixed(1)).join(' ')+'Z'); } return O.join(''); })();
/** the ground for a page that paints on a canvas: one ink with a faint speckle where the roller missed. The speckle is one tile, made once for every sharpness */
const TILES=new Map();
export function paintGround(ctx,x,y,w,h,ink,paper=DAY.P){
  ctx.save(); ctx.fillStyle=ink; ctx.fillRect(x,y,w,h); const m=ctx.getTransform?ctx.getTransform():null, s=Math.min(4,Math.max(1,Math.ceil(m?Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1:1))), key=s+paper; let t=TILES.get(key);
  if(!t){ const n=160*s; t=typeof OffscreenCanvas==='undefined'?Object.assign(document.createElement('canvas'),{width:n,height:n}):new OffscreenCanvas(n,n); const g=t.getContext('2d'); g.scale(s,s); g.globalAlpha=.34; g.fillStyle=paper; g.fill(new Path2D(SPECK)); TILES.set(key,t); }
  const p=ctx.createPattern(t,'repeat'); if(p){ if(p.setTransform) p.setTransform(new DOMMatrix([1/s,0,0,1/s,x,y])); ctx.fillStyle=p; ctx.fillRect(x,y,w,h); } ctx.restore();
}
export const HANDS={lino:{make}};
