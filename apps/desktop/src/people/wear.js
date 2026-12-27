// wear.js: the wardrobe of the Graphic Novel cast (imported by figure.js).
// Drawn for a grown person of middle height standing at 0,0 with the shoulders at y = -388, the belt at -268, facing right, light from the upper right.
// b.p is a pen bent to this body (its weight, height and posture); b.q is a straight pen for things that do not swell with a body: limbs, hands, shoes, what is held.
import {mix,K,R,S,T,P,W,BRASS,CLOTH,parse,lumps} from './pieces.js';
const len=s=>parse(s).length;
function fmt(s,...a){ let i=0; return s.replace(/%[gs]/g,()=>{ const v=a[i++]; return typeof v==='number'?String(Math.round(v*1000)/1000):v; }); }
export const SAND=mix(P,[S,.92],[K,.03]), DARK=mix(T,[K,.72]), OXBLOOD=mix(K,[R,.34]);

export const STEEL=mix(P,[T,.46],[K,.20]), LEATHER=mix(P,[S,1],[R,.42],[K,.46]);

// ---------------------------------------------------------------- limbs: joints in, a sleeve, a leg or a bare arm out
const lerp=(a,b,t)=>a+(b-a)*t;
/** J = three joints [x,y]; r = five widths along it (joint, middle, joint, middle, end). part = which stretch of it. -> outline, and at(t, s): t along 0..1, s across, +1 = the inner side of the bend */
export function limb(J,r,{from=0,to=1,cap=true,cut=true}={}){
  const [A,B,C]=J, c=.15, u=(p,q)=>{ const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1; return [(q[0]-p[0])/d,(q[1]-p[1])/d]; }, d1=u(A,B), d2=u(B,C), cross=d1[0]*d2[1]-d1[1]*d2[0], turn=Math.acos(Math.max(-1,Math.min(1,d1[0]*d2[0]+d1[1]*d2[1]))), side=Math.abs(cross)<.12?-1:Math.sign(cross);
  const P=t=>{ if(t<.5-c) return [lerp(A[0],B[0],t*2),lerp(A[1],B[1],t*2)]; if(t>.5+c) return [lerp(B[0],C[0],t*2-1),lerp(B[1],C[1],t*2-1)]; const a=[lerp(A[0],B[0],1-2*c),lerp(A[1],B[1],1-2*c)], b=[lerp(B[0],C[0],2*c),lerp(B[1],C[1],2*c)], v=(t-.5+c)/(2*c), w=1-v; return [w*w*a[0]+2*w*v*B[0]+v*v*b[0],w*w*a[1]+2*w*v*B[1]+v*v*b[1]]; };
  const R_=t=>{ const q=t*4, i=Math.min(3,Math.floor(q)), v=q-i, e=v*v*(3-2*v); return lerp(r[i],r[i+1],e); };
  const at=(t,s)=>{ const p=P(t), a=P(Math.max(0,t-.02)), b=P(Math.min(1,t+.02)), d=u(a,b), near=Math.max(0,1-Math.abs(t-.5)/.13), k=s>0?1-.5*near*Math.min(1,turn/1.7):1+.14*near*Math.min(1,turn/1.5), o=R_(t)*s*k*side; return [p[0]-d[1]*o,p[1]+d[0]*o]; };
  const T=[0,.12,.25,.37,.45,.5,.55,.63,.75,.88,1].filter(t=>t>from+.03&&t<to-.03), L=[from,...T,to], out=[]; const N=(t,s,k)=>{ const q=at(t,s); out.push([q[0],q[1],NaN,!!k]); };
  L.forEach((t,i)=>N(t,1,cut&&i===L.length-1||!cap&&i===0)); [...L].reverse().forEach((t,i)=>N(t,-1,cut&&i===0||!cap&&i===L.length-1));
  if(cap){ const p=P(from), d=u(p,P(from+.05)), q=R_(from)*.82; out.push([p[0]-d[0]*q,p[1]-d[1]*q,NaN,false]); }
  if(!cut){ const p=P(to), d=u(P(to-.05),p), q=R_(to)*.8; out.splice(L.length,0,[p[0]+d[0]*q,p[1]+d[1]*q,NaN,false]); }
  out.n=L.length;                                                // for a pen whose strokes run along the limb
  return {shape:out,at,R:R_,P,turn,n:L.length,open:!cap&&from>.3,end:u(P(.96),P(1))};
}
/** strokes that ride on a limb: "t,s,width ..." in hundredths; | starts a new one */
const ride=(L,s)=>s.split('|').map(q=>q.trim().split(/\s+/).map(v=>{ const [t,a,w]=v.split(',').map(Number), p=L.at(t/100,a/100); return [p[0],p[1],w]; }));
const FOLDS={                                                    // where cloth breaks: at the armpit, inside the elbow, above the cuff
  coat:"6,92,1 16,40,5 25,-10,1|50,96,2 44,40,6 37,-20,1|51,98,2 52,20,6.4 47,-50,1|52,96,2 60,36,5 66,-14,1|92,-80,1 86,-20,4 83,30,1",
  knit:"7,90,1 17,38,4 25,-6,.8|50,96,1.6 43,36,4.6 37,-14,.8|51,98,1.6 51,14,4.4 47,-40,.8|52,96,1.6 60,30,4 65,-10,.8|88,-84,.8 84,-24,3 81,16,.6",
  shirt:"6,92,.8 14,44,3 22,2,.6|11,-70,.6 20,-34,2.4 28,-26,.6|49,96,1.2 42,42,3.4 36,-4,.6|51,98,1.4 50,20,3.8 45,-50,.6|52,96,1.2 58,34,3.4 65,2,.6|54,-88,.6 59,-40,2.6 66,-30,.6|86,84,.6 82,20,2.6 78,-20,.6|91,-80,.6 87,-20,2.4 85,24,.6",
  // the same three cloths, broken in other places: no two garments crease alike (a sleeve's fold: 0, 1 or 2)
  coat0:"6,92,1 16,40,5 25,-10,1|50,96,2 44,36,5.6 36,-26,1|52,96,2 61,30,5 68,-20,1|92,-80,1 86,-20,4 83,30,1",
  coat1:"7,90,1 18,36,4.6 28,-6,1|50,97,2 47,28,6 41,-38,1|52,96,1.6 63,46,4 72,12,.8|90,-74,1 84,-10,3.6 82,40,1",
  coat2:"5,92,1 14,46,5 22,4,1|50,96,1.6 42,52,4.6 34,14,.8|51,97,2 54,22,6 53,-44,1|93,-80,1 88,-24,3.8 84,24,1",
  knit0:"7,90,1 17,38,4 25,-6,.8|50,96,1.6 43,34,4.6 36,-18,.8|52,96,1.6 60,28,4 66,-14,.8|88,-84,.8 84,-24,3 81,16,.6",
  knit1:"6,90,1 16,42,4 23,2,.8|50,97,1.6 47,26,4.8 42,-32,.8|52,96,1.4 62,44,3.4 70,14,.8|90,-80,.8 86,-20,2.8 82,20,.6",
  knit2:"8,90,1 18,34,3.8 27,-10,.8|50,96,1.4 42,50,3.8 35,16,.8|51,97,1.6 54,20,4.6 53,-36,.8|87,-84,.8 83,-26,3 80,12,.6",
  shirt0:"6,92,.8 14,44,3 22,2,.6|11,-70,.6 20,-34,2.4 28,-26,.6|49,96,1.2 42,38,3.6 35,-8,.6|52,96,1.2 59,30,3.4 66,-4,.6|54,-88,.6 59,-40,2.4 66,-30,.6|91,-80,.6 87,-20,2.4 85,24,.6",
  shirt1:"5,92,.8 13,48,3 20,8,.6|50,97,1.4 47,24,4 42,-40,.6|52,96,1.1 62,46,3 70,16,.6|13,-66,.6 23,-30,2.2 31,-22,.6|86,84,.6 82,20,2.6 78,-20,.6|72,-70,.6 78,-40,2 84,-34,.6",
  shirt2:"7,92,.8 15,40,3 24,-2,.6|49,96,1.1 41,52,3 34,18,.6|51,97,1.4 53,20,4 52,-42,.6|56,-86,.6 62,-42,2.4 69,-32,.6|88,84,.6 84,24,2.4 80,-14,.6|92,-80,.6 88,-20,2.4 86,24,.6"
};
/** the contour of a limb. An arm grows out of its shoulder: across the top there is only the thin line of a seam, the full line begins where the armpit does */
const round_=(p,L,w,lo)=>{ const n=L.shape.length; if(n!==2*L.n+1){ p.ink(L.shape,0,n,w,{lo,ta:0,tb:0}); return; } p.ink(L.shape,2,n-1,w,{lo,ta:26,tb:14}); p.ink(L.shape,n-1,2,w*.34,{lo:.9,ta:0,tb:0}); };
export function cloth(p,L,ink,kind,w=4.4,{dark=.36,dots=1.0,lo=.46}={}){      // one limb in cloth: flat, two shades, folds, a living contour
  const r=L.R(.4); p.flat(L.shape,ink); p.clip(L.shape); p.rim(L.shape,r*dots); if(dark) p.rim(L.shape,r*dark,K); if(FOLDS[kind]) for(const q of ride(L,FOLDS[kind])) p.b(q); p.e(); if(L.open){ p.ink(L.shape,0,L.n-1,w,{lo,ta:0,tb:0}); p.ink(L.shape,L.n,2*L.n-1,w,{lo,ta:0,tb:0}); } else round_(p,L,w,lo);
}
export function flesh(p,L,sk,w=3.4){ const r=L.R(.4); p.flat(L.shape,sk.base); p.clip(L.shape); if(sk.full) p.flat(L.shape.map(q=>[q[0]+r*1.25,q[1]-r*.5,NaN,q[3]]),sk.light,false); p.rim(L.shape,r*.8); p.e(); if(L.open){ p.ink(L.shape,0,L.n-1,w,{lo:.5,ta:0,tb:0}); p.ink(L.shape,L.n,2*L.n-1,w,{lo:.5,ta:0,tb:0}); } else round_(p,L,w,.5); }

// ---------------------------------------------------------------- hands. Wrist at 0,0, fingers down, thumb toward +x; 34 long
const local=(pen,x,y,a=0,z=1,flip=1)=>{ const q=Object.create(pen), c=Math.cos(a)*z, s=Math.sin(a)*z; q.w=(u,v)=>[x+u*flip*c-v*s,y+u*flip*s+v*c]; q.ws=z; return q; };
const skinny=(p,sk,s,off)=>{ p.flat(s,sk.base,false); p.clip(s); p.rim(s,off||3.4); p.e(); };
export const HANDS={
  easy(p,sk){                                                    // at rest: four fingers, the first and the last a little apart from the two between them
    const TH="4.6,1 8.8,5.6 12,12 13,18.6 11.4,22.6 8.8,21 7,14", H="-5.6,-3c -7.4,5 -8.8,12 -9.6,19 -9.6,25 -8.2,29.4 -6,29.8 -4.6,27 -4.4,22c -4.3,28 -3.4,33.4 -1.2,35 .4,34.2 1.6,35.8 3.4,35.6 4.6,32.6 4.5,24c 5.2,29 6.2,32.2 8,31.8 9.2,28.6 9.2,21 8.4,13 7,6 5.6,-3c"; skinny(p,sk,TH,2.4); p.ink(TH,0,7,2.6,{lo:.6,ta:0,tb:0}); skinny(p,sk,H); p.ink(H,0,22,2.8,{lo:.6,ta:3,tb:3});
    p.b("-4.8,17,.4 -4.7,21,1.8 -4.2,26,2.5 -3.8,30,1.4|4.2,16.6,.4 4.4,21,1.9 4.7,27,2.6 5.2,31,1.4|.2,21,.4 .1,27,1.2 .4,33.6,.5");
  },
  fist(p,sk){                                                    // round a pole or a handle
    const H="-7,-5 -9.6,2 -9.4,10 -6,16.6 1,18.6 7.6,16.6 10.4,11 10,3.4 6.6,-2.4 1,-5.4", TH="-6,1 -1,-1.6 5,-.6 9.4,2.6 9.6,6.4 5,6.6 -1,5 -5.6,5"; skinny(p,sk,H,3); p.ink(H,0,10,3,{lo:.55,ta:0,tb:0}); p.b("-6.6,8.6,.5 0,9.8,1.5 9.6,8.6,.6|-6,12.6,.5 1,14,1.5 8.6,12.6,.6"); p.flat(TH,sk.base,false); p.ink(TH,0,8,2.4,{lo:.6,ta:0,tb:0});
  },
  hold(p,sk){                                                    // fingers closed round something in front: seen from the back of the hand, fingers to +x
    const H="-6,-4 -7.6,4 -5,12 2,16 9,15.4 12.6,17 20,17.6 26.4,16.4 27.6,12.6 25,9.6 27.4,7.6 26.6,4 23.6,2.4 25,-.4 23,-3.4 17,-5 12,-9.6 9.4,-14.4 5.6,-13.6 5,-8.6 1,-6"; skinny(p,sk,H,3); p.ink(H,0,20,2.8,{lo:.6,ta:0,tb:0}); p.b("12,12.4,.5 18,12.8,1.5 24.6,10.4,.6|12.4,7.6,.5 18,7.6,1.5 26,6,.6|12,3,.5 17,2.6,1.4 23,1.4,.6");
  },
  flat(p,sk){                                                    // lying on a thigh or an arm
    const H="-6,-3c -8,4 -8.6,12 -7.8,19 -8.2,28 -5.8,34.4 -3,33.6 -2.4,36.8 .6,37.4 2.2,35.4 4.6,35 6,30 6.4,22 9,20 12.4,22.6 14.4,20.4 12.6,14 8.4,7.4 5.8,-3c"; skinny(p,sk,H,3); p.ink(H,0,18,2.9,{lo:.55,ta:3,tb:3}); p.b("-3.6,20,.5 -3.6,27,1.6 -2.8,33,.5|1,20,.5 1.4,28,1.6 2,35,.5|5,17,.5 6.2,20,1.4 6.2,23,.5");
  },
  palm(p,sk){                                                    // turned up like a tray, fingers to +x: for what lies or floats on it
    const TH="3,-4 7,-9.6 13.6,-14 17.4,-13 15.6,-9 11.4,-5.4 9.6,-1", H="-6,-5c 2,-5.4 10,-3.4 18,-3 27,-5.4 34,-5 36.4,-3 33.6,-.4 29.6,.8 32.4,2.6 30,5.4 25.6,5.6 26.4,8 22,10 14,11.4 4,11 -6,6c"; skinny(p,sk,TH,2.2); p.ink(TH,0,7,2.4,{lo:.6,ta:0,tb:0}); skinny(p,sk,H,3); p.ink(H,0,17,2.9,{lo:.55,ta:3,tb:3}); p.b("29.6,.8,.5 23,1.4,1.4 18,1,.5|25.6,5.6,.5 20,5.8,1.3 15,5,.5");
  },
  point(p,sk){                                                   // the first finger out to +x, the others closed
    const H="-6,-5c 1,-8 8,-9.4 16,-8.6 27,-7.6 38,-7 41.4,-4.8 38.6,-2.6 27,-2 21.4,-1.4 23.4,2.4 22,6 22.4,9.4 18.6,12.4 12,14.4 3,13 -6,6.4c"; skinny(p,sk,H,3); p.ink(H,0,16,2.9,{lo:.55,ta:3,tb:3}); p.b("22,-1.6,.5 15.4,-1.6,1.5 11,-3.4,.5|22.6,3.4,.5 16.4,3.6,1.5 12.4,2.6,.5|21.6,8,.5 16,8.4,1.4 12.4,7.6,.5"); const TH="4,-4 10,-3.4 16.4,-1.4 18.4,1.4 15.6,3.4 9,2.4 3,1"; p.flat(TH,sk.base,false); p.ink(TH,0,6,2.3,{lo:.6,ta:0,tb:0});
  },
  open(p,sk){                                                    // fingers spread, thumb to +x
    const H="-6,-3c -7.6,4 -9.6,11 -12.4,20 -14.6,28.4 -11.6,29.6 -8.6,24 -6.6,20.4 -7,30 -6.8,36.4 -3.4,37 -2,31 -1,22.4 1,31.4 3.2,38 6.4,37 6.2,30.4 4.6,21.6 8,28 11.4,33 14,31 12.4,25.4 9,17 9.4,12.6 14,15.4 19.4,18 21,15 16.4,10 10.4,4.6 6,-3c"; skinny(p,sk,H,3); p.ink(H,0,31,2.7,{lo:.6,ta:3,tb:3}); p.b("-4,13,.5 1,16,1.5 6,14,.5|-2,7,.5 2,9,1.3 6,8,.5");
  },
  pinch(p,sk){                                                   // something thin between thumb and first finger, at about 22,-2
    const H="-6,-4 -7.6,4 -5,12 3,16.4 11,16.4 18,14.4 20.6,10.6 18,8.6 22.4,6.4 22.4,2.6 25.4,-.4 23.4,-4 17,-5.4 11,-7 5,-8.6 0,-6.4"; skinny(p,sk,H,3); p.ink(H,0,16,2.8,{lo:.6,ta:0,tb:0}); const TH="3,-5 9,-9.6 16,-10.4 23,-6.6 23.4,-3.4 16,-4.4 9,-2"; p.flat(TH,sk.base,false); p.ink(TH,0,7,2.3,{lo:.6,ta:0,tb:0}); p.b("20.4,2.8,.5 14.6,3,1.4 10,1.6,.5|18,8.8,.5 13,8.8,1.4 9,7.4,.5");
  }
};
// ---------------------------------------------------------------- made, not grown: metal hand, wooden leg, running blade. Always the near side
export const IRON={base:mix(P,[T,.34],[K,.10]),light:P,full:false}; const SHINE=mix(P,[W,.7]), OAK=mix(P,[S,1],[R,.26],[K,.08]);
const KNUCKLES={easy:[[-4.4,18.4],[-.2,19],[3.8,18.4]],fist:[[-5.6,8.4],[.4,9.8],[6.6,8.8]],hold:[[11.4,-1],[12,4.8],[12,10]],flat:[[-4.6,19],[-.6,20.4],[3.6,19]],palm:[[16,-1],[15,3],[14,7]],point:[[12,-5],[12,1.6],[12,6.6]],open:[[-6,19],[-1,20],[4.6,19]],pinch:[[11,-2],[10,3],[9,8.6]]};
const WRINKLES={easy:"-5.4,8,.4 -3,10,1.1 -1.4,14,.4|1,7,.4 2.4,10.6,1.1 2.6,15,.4|-5,16.6,.4 -3.4,17.6,1 -1.8,16.8,.4|-1,17,.4 .6,18,1 2.2,17,.4",flat:"-5,8,.4 -3.4,12,1.1 -3.2,17,.4|0,7,.4 1.4,12,1.1 1.6,17,.4|-5.6,18.4,.4 -3.8,19.4,1 -2.4,18.4,.4|-.4,18.8,.4 1.2,19.8,1 2.8,18.6,.4",hold:"-4,0,.4 0,3,1.1 5,4,.4|-3,6,.4 2,8,1.1 7,8,.4",fist:"-6,2,.4 -5,5,1 -3,7,.4|0,3,.4 1,5,1 3,7,.4",open:"-5,6,.4 -4,10,1.1 -4.6,15,.4|1,6,.4 2,10,1.1 1.6,15,.4",point:"-3,-2,.4 2,-.6,1.1 7,-2,.4|-3,4,.4 1,6,1.1 6,6,.4",palm:"-3,2,.4 3,4,1.1 9,4,.4"};
const plate=(p,n)=>{ for(const [x,y] of KNUCKLES[n]){ p.dot(x,y,2,2,K); p.dot(x+.3,y-.3,.9,.9,BRASS); } p.b(n==='hold'?"-4,2,.5 0,8,1.5 7,11,.5":"-5.4,5,.5 -6.4,11,1.5 -5.4,16,.5",SHINE,1,.3); if(n==='easy'||n==='flat') p.b("-6.6,26,.5 -4,27.4,1.6 -2.4,26.6,.5|-1.6,27.4,.5 1,28.6,1.6 3,27.4,.5|3,25.6,.5 5,26.4,1.4 6.6,25,.5"); p.b("-7.6,-2.6,4.6 0,-.6,5 7.6,-2.6,4.6"); p.b("-6.6,-2.7,2 0,-.9,2.4 6.6,-2.7,2",BRASS,1,.3); };
const WOODHAND={base:mix(P,[S,1],[R,.20],[K,.04]),light:P,full:false}, MADE={iron:IRON,wood:WOODHAND,hook:IRON}, grainOn=(p,n)=>{ for(const [x,y] of KNUCKLES[n]||[]) p.b([[x-2.4,y,.6],[x,y+.8,1.5],[x+2.4,y,.6]],K,1,.2); p.b(n==='hold'||n==='palm'||n==='point'||n==='pinch'?"-4,3,.4 3,5,1 9,4,.4|-3,9,.4 3,11,.9 8,10,.4":"-3.6,2,.4 -4.6,9,1 -4,15,.4|1,2,.4 .6,9,.9 1.4,15,.4",mix(P,[S,1],[R,.3],[K,.4]),1,.3); };
/** a steel hook in a brass cup, where the hand was */
const hookOn=(L,n)=>{ const turn=n==='hold'||n==='palm'||n==='point'||n==='pinch', p=Object.create(L), w=L.w, z=1.24; p.ws=(L.ws||1)*z; p.w=turn?(u,v)=>w(v*z,-u*z):(u,v)=>w(u*z,v*z); const s=[[0,7,6],[0,17,5.6],[4,27,5.4],[13,29,5],[18,22,4.2],[16,15,2.4]]; p.b(s,K,1.34,.2); p.b(s,STEEL,.78,.2); p.b([[-1.4,12,.6],[-1,20,1.6],[4,26.6,.6]],W,1,.2); const c="-8,-6c 8,-6c 7,5 4,10c -4,10c -7,5"; p.flat(c,BRASS); p.clip(c); p.rim(c,5); p.e(); p.ink(c,0,6,3,{lo:.6,ta:0,tb:0}); p.b("-7.6,-1,1.6 0,.6,2 7.4,-1,1.6"); };
/** Whoever faces left is a mirror picture. What has a side of its own (a badge on the left breast, a coat closed on one side, the upper layer of a kimono) is laid over to the other half of the chest first, so that it comes out right in the mirror. Facing right nothing happens. at: the middle of a small thing, which keeps its size; to: where it goes, if not to the same place on the other half */
const turned=(b,fn,{at,to}={})=>{ if(!b.f.left) return fn(); const p=b.p, w=p.w, c=17, far=x=>x<c?c+(c-x)*.62:c-(x-c)*1.62, m=at===undefined?0:to===undefined?far(at):to; p.w=(x,y)=>{ const X=at===undefined?far(x):m-(x-at); return w?w(X,y):[X,y]; }; fn(); p.w=w; };
/** a made hand, a made leg stay on their own side of the person: near when he faces right, far when he faces left */
const own=b=>b.f.left?'far':'near', gone=(b,n)=>!!b.f.stub&&n===own(b);
/** the hand of whoever it is, in skin, glove, metal, wood or a hook. L: a pen from local(); n: which hand */
function palmOf(b,L,n,which='near',G){ const m=which===own(b)&&b.f.iron||''; G=G||b.f.glove; if(m==='hook') return hookOn(L,n); (L.hands&&L.hands[n]||HANDS[n])(L,m?MADE[m]:G||b.sk); if(m==='iron') plate(L,n); else if(m==='wood') grainOn(L,n); else if(!G&&b.f.aged&&WRINKLES[n]) L.b(WRINKLES[n],K,1,.4); if(G&&G.over&&!m) G.over(L,n); }
/** a leg that ends at the knee and goes on in wood or carbon. k = the knee, a = where it stands */
export function stump(b,k,a){
  const q=b.q, zv=Math.hypot(a[0]-k[0],a[1]-k[1])/128, zu=b.f.leg*(b.f.seat?b.f.hs:1), t=Math.atan2(-(a[0]-k[0]),a[1]-k[1]), c=Math.cos(t), s=Math.sin(t), p=Object.create(q); p.w=(u,v)=>[k[0]+u*zu*c-v*zv*s,k[1]+u*zu*s+v*zv*c]; p.ws=zu; q.g('made-leg');
  if(b.f.stub==='blade'){ const B=[[-2,30,7,true],[-3,52,11],[-9,76,11.6],[-13,97,11],[-7,114,10],[7,122.6,8.6],[27,125,6.4,true]]; p.b(B,K,1.36,.2); p.b(B,mix(K,[T,.40]),.86,.2); p.b([[1,40,.8],[0,56,2.2],[-6,78,2.4],[-9.4,97,2],[-3,111,1.4],[8,118.6,.6]],STEEL,1,.3); p.b([[-2,121.4,2.4,true],[10,127,3.4],[28,128.4,3,true]],K,1,.2); }
  else{ const W_="-10,36c -9.4,60 -6.6,92 -5.8,121c 5.8,121c 6.6,92 9.4,60 10,36c"; p.flat(W_,OAK); p.clip(W_); p.rim(W_,8); p.rim(W_,3,K); p.b("2,46,.5 1.6,80,1.3 1,112,.5|5.6,50,.4 4.4,78,1 3.4,100,.4"); p.e(); p.ink(W_,0,8,3.4,{lo:.6,ta:0,tb:0}); const N="-12.4,46 -11.6,41.6 0,43 11.6,41.6 12.4,46 11.4,51 0,52.6 -11.4,51"; p.flat(N,OAK); p.clip(N); p.rim(N,6); p.e(); p.ink(N,0,8,2.8,{lo:.6,ta:0,tb:0}); const FE="-7,113c 7,113c 7.6,128c -7.6,128c"; p.flat(FE,BRASS); p.clip(FE); p.rim(FE,5); p.e(); p.ink(FE,0,4,2.8,{lo:.7,ta:0,tb:0}); p.b("-7.6,127.6,3 7.6,127.6,3"); }
  const C=b.f.stub==='blade'?"-18,-16c -20.6,4 -15,26 -9,36c 9,36c 15,26 20,4 17.6,-16c":"-18,-16c -20.6,4 -16,28 -12.6,39c 12.6,39c 16,28 20,4 17.6,-16c", I=b.f.stub==='blade'?mix(K,[T,.34]):LEATHER; p.flat(C,I); p.clip(C); p.rim(C,11); p.rim(C,5,K); p.e(); p.ink(C,0,8,3.8,{lo:.6,ta:0,tb:0}); if(b.f.stub!=='blade'){ p.b("-18.6,6,3.4 0,10,4.4 18.6,6,3.4"); p.b("-17.6,6,1.2 0,10,1.8 17.6,6,1.2",OAK,1,.3); p.dot(4,9.6,3.2,3.2,K); p.dot(4.3,9.3,1.7,1.7,BRASS); } else p.b("9,-8,.6 12,6,2 7,24,.6",STEEL,1,.3); q.e();
}
/** the cloth rolled up above it */
export function rolled(b,s,ink){ const q=b.q; q.flat(s,ink); q.clip(s); q.rim(s,8); q.rim(s,3.4,K); q.e(); q.ink(s,0,s.length,3.8,{lo:.6,ta:0,tb:0}); }
/** what an open neck shows: always skin, never the paper behind */
export function chest(b){ const p=b.p, s="-10,-407c 30,-407c 37,-394 34,-364 27,-338 18,-322 7,-338 -5,-366 -13,-392"; p.g('chest'); p.flat(s,b.sk.base,false); p.clip(s); if(b.sk.full) p.flat("22,-400 50,-404 46,-360 26,-326 18,-360",b.sk.light,false); p.tone("-24,-420 20,-396 24,-376 22,-346 12,-318 -8,-340 -24,-390"); p.b("-6,-387,.5 6,-381,1.8 16,-378,.5|24,-379,.6 31,-384,1.6 37,-391,.4"); p.e(); p.e(); }
export const hand=(b,name,x,y,a,flip=1)=>{ const L=local(b.q,x,y,a,b.f.hand,flip); (L.hands&&L.hands[name]||HANDS[name])(L,b.sk); };
// ---------------------------------------------------------------- the belted coat
const feet=(b,f)=>{ for(const q of b.feet) f(q); };
function darkShoes(b){ feet(b,p=>{ p.g('shoe'); const H="-50,-17c -53,-7 -51,1c -33,1c -31,-2 -18,1c 14,2 24,-1c 22,-8 8,-13 -6,-17 -14,-22c"; p.flat(H,OXBLOOD,false); p.clip(H); p.black("-60,-24 -36,-24 -30,-12 -10,-6 14,-4 26,-3 26,6 -60,6"); p.e(); p.ink(H,0,12,3.2,{lo:.7,ta:0,tb:0}); p.b("2,-12,.8 10,-9.5,2.6 17,-7,.8",mix(P,[R,.35]),1,.3); p.e(); }); }
function sneakers(b){ feet(b,p=>{ p.g('sneaker'); const U="-45,-31c -47,-14 -48,-3c 14,-3c 17,-10 7,-17 -7,-21 -14,-32c", O="-49,-6c -48,2c 15,2c 21,-2 18,-7c", C="0,-19 12,-14 18,-6 16,-3 -2,-3 -6,-11";
  p.flat(U,R); p.clip(U); p.rim(U,11); p.rim(U,4,K); p.flat(C,W,false); p.e(); p.flat(O,W); p.ink(U,0,8,3.4,{lo:.6,ta:0,tb:0}); p.ink(O,0,5,3,{lo:.7,ta:0,tb:0}); p.b("-1,-19,1 -6,-12,2.4 -2,-6,1|-18,-26,2.2 -10,-23,1.8|-14,-21,2.2 -6,-18.5,1.8|-44,-2.4,1 -18,-2,1.5 14,-2.4,1"); p.b("-17,-27,1.2 -10,-25,1|-13,-22.2,1.2 -6,-20,1",W,1,.3); p.e(); }); }
function boots(b){ feet(b,p=>{ p.g('boot'); const H="-50,-46c -52,-22 -52,1c -34,1c -31,-2 -18,1c 16,2 27,-1c 27,-10 15,-17 -3,-20 -11,-28 -12,-47c", O="-53,-5c -52,2c -34,2c -31,-2 -18,2c 16,3 28,0c 28,-6c 6,-4 -18,-5 -30,-6"; p.flat(H,LEATHER); p.clip(H); p.rim(H,14); p.rim(H,6,K); p.e(); p.black(O); p.ink(H,0,12,3.6,{lo:.6,ta:0,tb:0});
  p.b("-51,-40,1.4 -30,-37,2.4 -12,-41,1.2|-24,-34,2 -13,-31,1.6|-23,-27,2 -11,-25,1.6|-20,-20,2 -5,-19.4,1.4"); p.b("-23,-35.4,1 -14,-33,.8|-22,-28.4,1 -12,-26.6,.8",SAND,1,.3); p.b("6,-13,.6 14,-10,1.8 20,-6.4,.6",mix(P,[S,.8],[R,.3]),1,.3); p.e(); }); }
function heels(b){ feet(b,p=>{ p.g('heel'); const FT="-41,-28 -42,-18 -34,-12 -18,-6 -2,-2 10,-3 8,-9 -6,-15 -19,-28"; p.flat(FT,b.sk.base,false); p.clip(FT); p.rim(FT,6); p.e(); p.ink(FT,0,9,2.6,{lo:.5,ta:0,tb:0}); const H="-44,-21c -46,-12 -44,1c -39.6,1c -38,-8 -30,-8 -16,-1 0,2.4 17,1.6 24,-.6c 21,-6 11,-8.6 4,-8.4 -4,-3.6 -20,-7.4 -34,-15"; p.flat(H,K,false); p.ink(H,0,12,2.2,{lo:.8,ta:0,tb:0}); p.b("9,-5.4,.6 15,-4,1.6 20,-2.2,.6|-42,-15,.5 -34,-10,1.4 -26,-6,.5",mix(K,[T,.6]),1,.3); p.e(); }); }
function tallBoots(b){ feet(b,p=>{ p.g('tall-boot'); const H="-55,-112c -53,-60 -50,-24 -52,1c -34,1c -31,-2 -18,1c 16,2 27,-1c 27,-9 15,-16 -3,-20 -11,-34 -9,-70 -4,-112c", C="-58,-120c -58,-96c -30,-90 -2,-97c -1,-120c -28,-113"; p.flat(H,LEATHER); p.clip(H); p.rim(H,17); p.rim(H,7,K); p.b("-40,-40,.8 -28,-34,3.4 -13,-38,1|-44,-30,.8 -30,-25,3 -12,-29,1"); p.e(); p.ink(H,0,13,4,{lo:.55,ta:0,tb:0}); p.black("-53,-4c -52,2c -34,2c -31,-2 -18,2c 16,3 28,0c 28,-5c 6,-3 -18,-4 -30,-5");
  p.flat(C,mix(LEATHER,[S,.25])); p.clip(C); p.rim(C,10); p.e(); p.ink(C,0,6,3.6,{lo:.6,ta:0,tb:0}); p.b("-52,-20,2.6 -30,-15,3 -9,-22,2.4"); p.b("6,-13,.6 14,-10,1.8 20,-6.4,.6",mix(P,[S,.8],[R,.3]),1,.3); p.e(); }); }
function trenchBody(b){
  let B1,B2,BE,BF,BK; const p=b.p;
  p.g('coat');
  B2="30,-408 52,-400 70,-384 70,-340 60,-300 56,-266 66,-220 78,-160 90,-102c 60,-95 34,-93c 26,-170 20,-262 22,-330"; B1="-24,-408 -52,-398 -74,-382 -76,-340 -66,-300 -62,-264 -74,-220 -88,-160 -100,-98c -66,-89 -20,-85 40,-89c 32,-170 24,-262 8,-318 -8,-372";
  p.flat(B2,SAND); p.clip(B2); p.tone("28,-262 34,-170 40,-90 58,-90 50,-170 42,-262"); p.black("50,-262 56,-200 66,-140 72,-94 62,-94 54,-150 48,-210"); p.e(); p.ink(B2,1,9,5,{lo:.45});
  p.flat(B1,SAND); p.clip(B1); p.tone("-80,-400 -46,-396 -42,-330 -36,-270 -44,-200 -52,-84 -110,-84"); p.tone("-66,-268 24,-262 26,-236 -20,-240 -70,-244");
  p.black("-60,-262 -72,-216 -86,-160 -100,-96 -78,-88 -72,-150 -62,-206 -50,-250"); p.black("-30,-248 -36,-200 -44,-150 -52,-86 -36,-86 -34,-150 -26,-204"); p.black("6,-246 4,-200 4,-150 0,-100 10,-140 12,-200"); p.feather("-70,-196 -76,-150 -84,-104",30,10,7,5.4); p.e();
  p.ink(B1,1,11,5.4,{lo:.42}); p.ink(B1,11,15,5,{lo:.6}); p.b("40,-250,.8 50,-190,3 58,-120,1");
  p.e();
  p.g('belt'); BE="-65,-280c -20,-270 24,-270 59,-279c 58,-262c 24,-252 -20,-252 -67,-262c"; p.flat(BE,mix(SAND,[K,.16],[R,.10])); p.clip(BE); p.tone("-70,-284 -30,-274 -28,-250 -70,-250"); p.e(); p.ink(BE,0,8,3.8,{lo:.6,ta:0,tb:0}); BF="31,-260c 43,-261c 51,-222 55,-196c 43,-191c 38,-220"; p.flat(BF,mix(SAND,[K,.16],[R,.10])); p.ink(BF,0,6,3.2,{lo:.6,ta:0,tb:0}); BK="14,-276c 32,-277c 32,-248c 14,-247c"; p.black(BK); p.flat("18,-271c 28,-272c 28,-253c 18,-252c",SAND,false); p.e();
  p.g('buttons'); for(const [x,y] of [[-26,-332],[-18,-300],[42,-334],[40,-302],[-14,-226]]){ p.dot(x,y,4.2,4.2,K); p.dot(x+.8,y-.9,1.4,1.4,SAND); } p.e();
}
function trenchArms(b){ let S1,S2; const p=b.p;
  p.g('sleeve-far'); S2="50,-402 70,-388 84,-352 96,-312 98,-288 86,-264 68,-246 54,-240 50,-250 64,-268 70,-290 64,-324 58,-362"; p.flat(S2,SAND); p.clip(S2); p.tone("48,-400 62,-380 72,-320 78,-290 60,-240 40,-240 40,-400"); p.black("60,-350 68,-320 74,-290 62,-262 50,-244 46,-256 62,-280 58,-320"); p.black("78,-300 88,-296 98,-286 86,-282 76,-288"); p.e(); p.ink(S2,0,9,5,{lo:.42}); p.e();
  p.g('sleeve-near'); S1="-48,-402 -74,-390 -92,-356 -106,-316 -110,-288 -98,-266 -76,-246 -54,-234 -44,-244 -58,-264 -70,-286 -66,-312 -56,-352 -46,-384"; p.flat(S1,SAND); p.clip(S1); p.tone("-120,-400 -74,-392 -84,-340 -88,-300 -80,-270 -50,-230 -120,-230"); p.black("-120,-360 -96,-350 -102,-312 -102,-290 -88,-266 -60,-240 -56,-228 -120,-228"); p.black("-70,-300 -84,-296 -92,-284 -80,-282 -66,-280"); p.feather("-100,-330 -100,-300 -92,-276",22,2,8,4.4); p.e(); p.ink(S1,0,15,5.4,{lo:.42,ta:6,tb:6}); p.b("-82,-256,1 -70,-262,3.4 -60,-274,1"); p.b("-72,-240,2 -52,-226,4 -36,-224,1.4"); p.e();
}
function trenchCollar(b){ let LA,LB,A1,A2; const p=b.p;
  p.g('collar'); LA="-22,-372 -48,-362c -34,-346 -6,-304 18,-274 14,-304 4,-338 -6,-358"; LB="34,-374 58,-364c 46,-346 28,-300 20,-276 20,-312 24,-346 28,-362"; p.flat(LA,SAND); p.ink(LA,0,8,4,{lo:.6,ta:0,tb:0}); p.flat(LB,SAND); p.ink(LB,0,8,4,{lo:.6,ta:0,tb:0});
  A1="-26,-426 -42,-412 -46,-392 -34,-374 -16,-356 -3,-350c -4,-370 -14,-390 -20,-410"; A2="34,-416 46,-404 48,-386 38,-368 27,-352c 24,-372 28,-394"; p.flat(A1,SAND); p.clip(A1); p.tone("-50,-430 -36,-420 -32,-380 -10,-350 -50,-350"); p.black("-24,-428 -14,-404 -2,-372 -4,-352 -14,-366 -24,-392"); p.e(); p.ink(A1,0,9,4.6,{lo:.55,ta:0,tb:0}); p.flat(A2,SAND); p.clip(A2); p.black("34,-418 34,-390 28,-356 20,-370 26,-400"); p.e(); p.ink(A2,0,7,4,{lo:.55,ta:0,tb:0}); p.e();
}
// ---------------------------------------------------------------- arms: a sleeve on its joints, and the hand at its end
const BARE=[11,10,8.8,8.6,6.3];
/** S: {ink, r, kind, cuff, to}. to < 1: a short sleeve on a bare arm */
export function arm(b,A,S,which,stage=''){                       // stage: '' the whole arm; 'fore' only from the elbow on; 'sleeve' without its hand; 'hand' only what the hand does
  const q=b.q, k=b.f.arm, J=[A.S,A.E,A.T], end=A.hidden?.98:1, start=stage==='fore'?.45:0, H=b.f.held&&HELD[b.f.held], z=b.f.hand, sat=b.f.seat, mine=!!H&&(H.mine?H.mine===which||H.mine==='both':H.at==='up'||H.at==='down'?which==='near':H.at==='stick'?which===(sat?'far':'near'):H.at==='pole'?which==='far':H.at==='crutches'&&!sat); q.g('arm-'+which); const inside_=stage==='sleeve'&&!sat; if(inside_) q.clip([[-66,-430],[-76,-370],[-84,-300],[-92,-210],[-96,-60],[260,-60],[260,-430]].map(([x,y])=>[...b.f.W(x,y),NaN,true]));      // under a cloak nothing stands out behind
  const palm=()=>{ if(A.hidden||A.late||stage==='sleeve') return; const at=local(q,A.T[0],A.T[1],A.a,z,1), n=A.hand||'easy', iron=b.f.iron&&which===own(b), L=local(q,A.T[0],A.T[1],A.a+(H&&mine&&H.turn||0),z,A.flip||1); if(mine&&H.f) H.f(H.at==='up'||H.at==='down'||H.local?at:q,b,which); palmOf(b,L,n,which,S.glove); };
  if(stage==='hand') palm(); else if(S.arm) S.arm(q,J,b,which,{from:start,to:end,hidden:A.hidden,palm,stage}); else if(S.to){ flesh(q,limb(J,BARE.map(v=>v*k),{from:start,to:end,cap:!start}),b.sk); if(b.f.iron&&which===own(b)&&!A.hidden){ const C=limb(J,BARE.map(v=>v*k*1.2),{from:.70,to:1,cap:false}); q.flat(C.shape,LEATHER); q.clip(C.shape); q.rim(C.shape,8*k); q.e(); q.ink(C.shape,0,C.shape.length,3.6,{lo:.6,ta:0,tb:0}); q.b(ride(C,"77,-100,2.4 78,0,3 77,100,2.4|88,-100,2.4 89,0,3 88,100,2.4")[0]); q.b(ride(C,"88,-100,2.4 89,0,3 88,100,2.4")[0]); } if(!start){ const L=limb(J,S.r.map(v=>v*k),{to:S.to}); if(S.f) S.f(q,L,b,which,stage); else cloth(q,L,S.ink,S.kind==='knit'?'knit':'',4.2,{dark:.3}); if(S.over) S.over(q,L,b,which,stage); } if(S.roll&&!start){ const L=limb(J,S.r.map(v=>v*k*1.1),{from:S.to-.10,to:S.to+.01,cap:false}); q.flat(L.shape,S.ink); q.clip(L.shape); q.rim(L.shape,7*k); q.e(); q.ink(L.shape,0,L.shape.length,3.4,{lo:.6,ta:0,tb:0}); } }
  else{
    const L=limb(J,S.r.map(v=>v*k),{from:start,to:end,cap:!start}); palm();
    if(S.f) S.f(q,L,b,which,stage); else cloth(q,L,S.ink,S.fold===undefined?S.kind:S.kind+S.fold,S.kind==='coat'?5:4.4,{dark:S.kind==='shirt'?.26:.36}); if(S.over) S.over(q,L,b,which,stage);
    if(!A.hidden){
      if(S.cuff==='rib'){ q.b(ride(L,"92,-104,1.4 92,0,3 92,104,1.4|94,-60,.6 99,-62,1.6|94,-20,.6 99,-20,1.8|94,24,.6 99,24,1.8|94,64,.6 99,66,1.6")[0]); for(const s of ride(L,"93,-60,.6 97,-61,1.6 100,-62,.6|93,-20,.6 97,-20,1.8 100,-20,.6|93,24,.6 97,24,1.8 100,24,.6|93,64,.6 97,65,1.6 100,66,.6")) q.b(s); }
      if(S.cuff==='shirt'||S.cuff==='white'){ const C=limb(J,S.r.map(v=>v*k*1.07),{from:.925,to:1.0,cap:false}); q.flat(C.shape,S.cuff==='white'?W:S.ink); q.clip(C.shape); q.rim(C.shape,6*k); q.e(); q.ink(C.shape,0,C.shape.length,3.2,{lo:.6,ta:0,tb:0}); }
      if(S.cuff==='turn'){ const C=limb(J,S.r.map(v=>v*k*1.12),{from:.83,to:1.0,cap:false}); q.flat(C.shape,S.trim||S.ink); q.clip(C.shape); q.rim(C.shape,13*k); q.rim(C.shape,5*k,K); q.e(); q.ink(C.shape,0,C.shape.length,4.2,{lo:.55,ta:0,tb:0}); }
      if(S.cuff==='strap'){ const C=ride(L,"84,-108,3 85,0,6.4 84,108,3"); q.b(C[0]); q.b(C[0],S.ink,.42); }
    }
  }
  if(S.to&&stage!=='hand') palm(); if(mine&&H.over&&(stage!=='fore'||b.f.arms.cape)) H.over(q,b,which);
  for(const o of b.f.worn||[]) if(o.arm&&stage!=='hand') o.arm(q,J,b,which,{from:start,to:end,hidden:A.hidden,S});
  if(A.hidden&&A.pocket) q.b(A.pocket); if(inside_) q.e(); q.e();
}

// ---------------------------------------------------------------- tops: body piece, and what kind of sleeve goes with it
const KNIT=CLOTH.knit, PALE=CLOTH.pale, SCRUB=T, TRIM=CLOTH.trim;
const torso=(p,s,ink,w=4.8,dots=26,dark=8)=>{ p.flat(s,ink); p.clip(s); p.rim(s,dots); p.rim(s,dark,K); p.e(); p.ink(s,0,len(s),w,{lo:.42,ta:0,tb:0}); };
function sweater(b){
  const p=b.p, B="-12,-408c -34,-401 -54,-386 -53,-350 -47,-300 -48,-256 -54,-214c -40,-204 -8,-199 28,-200 58,-210c 56,-256 51,-300 58,-346 65,-386 46,-401 32,-408c 26,-398 10,-391 -4,-397"; p.g('sweater'); torso(p,B,KNIT);
  p.clip(B); p.b("-60,-226,1 -10,-214,3 30,-214,3 64,-222,1"); for(let x=-48;x<60;x+=8.5) p.b([[x,-222+Math.abs(x-10)*-.08,.6],[x+.6,-213,1.8],[x+1,-202,.6]]); p.b("40,-334,.8 34,-316,3 20,-306,.8|-30,-262,.8 -10,-250,3.2 12,-250,.8|44,-262,.8 34,-248,3 22,-242,.8|-40,-300,.6 -28,-284,2.6 -12,-278,.6"); p.e();
  p.flat("-14,-412c -5,-402 8,-396 18,-397 28,-402 34,-412c 36,-404 28,-392 16,-387 2,-388 -12,-398",KNIT,false); p.ink("-14,-412c -5,-402 8,-396 18,-397 28,-402 34,-412c 36,-404 28,-392 16,-387 2,-388 -12,-398",0,11,3.2,{lo:.6,ta:0,tb:0}); p.b("-6,-402,.5 -7,-396,1.4 -7,-393,.5|4,-397,.5 3,-391,1.6 3,-388,.5|15,-396,.5 15,-391,1.6 15,-387,.5|25,-400,.5 26,-395,1.4 27,-392,.5"); p.e();
}
function collarFlaps(p,ink,w=3.4){ for(const [s,m] of [["34,-417 42,-404 35,-385 17,-370c 19,-387 26,-400",6],["-15,-418 -22,-404 -6,-384 14,-369c 14,-385 4,-399",6]]){ p.flat(s,ink); p.clip(s); p.rim(s,7); p.e(); p.ink(s,0,m,w,{lo:.6,ta:0,tb:0}); } }
function shirt(b){
  const p=b.p, B="-12,-408c -36,-400 -54,-386 -52,-350 -46,-300 -46,-246c 0,-240 30,-240 52,-248c 50,-300 57,-346 64,-386 46,-401 32,-408c 20,-396 4,-394"; p.g('shirt'); torso(p,B,PALE,4.4,24,5); p.clip(B);
  p.b("16,-372,1 20,-330,2.6 21,-290,2.4 19,-242,1|9,-370,.6 12,-330,1.2 12,-290,1.2 10,-242,.6"); p.b("-38,-268,.8 -24,-258,3 -12,-242,.8|40,-272,.8 34,-260,3 30,-242,.8|44,-336,.6 36,-322,2.6 26,-316,.6|-42,-316,.6 -30,-300,2.4 -16,-294,.6"); p.e();
  p.b("-34,-347,1.2 -9,-343,2.2c -10,-323,2c -22,-317,2.4c -34,-325,1.8c -34,-348,1.2|-34,-340,.6 -22,-337,1.2 -9,-336,.6"); for(const y of [-356,-328,-300,-272]) p.dot(16.4,y,2.1,2.1,K); collarFlaps(p,PALE); p.e();
}
function tieShirt(b){
  const p=b.p, B="-12,-408c -36,-400 -54,-386 -52,-350 -46,-300 -46,-246c 0,-240 30,-240 52,-248c 50,-300 57,-346 64,-386 46,-401 32,-408c 20,-396 4,-394"; p.g('shirt-and-tie'); torso(p,B,W,4.4,24,5); p.clip(B); p.b("-38,-268,.8 -24,-258,3 -12,-242,.8|44,-336,.6 36,-322,2.6 26,-316,.6|-42,-316,.6 -30,-300,2.4 -16,-294,.6");
  p.b("-26,-406,7 -30,-350,8 -26,-300,8 -22,-240,7|46,-404,6 44,-350,7 40,-300,7 38,-240,6",DARK,1,.3); p.b("-31,-404,.8 -35,-350,1.6 -31,-300,1.6 -26,-240,.8|-21,-404,.8 -25,-350,1.6 -21,-300,1.6 -17,-240,.8|42,-402,.8 40,-350,1.4 36,-300,1.4 34,-240,.8|50,-402,.8 48,-350,1.4 44,-300,1.4 42,-240,.8"); p.e();
  const T1="11,-366 21,-366 26,-320 29,-276 19,-258 9,-276 9,-320"; p.flat(T1,R); p.clip(T1); p.rim(T1,9); p.black("8,-368 24,-368 22,-352 10,-354"); p.e(); p.ink(T1,0,7,3.4,{lo:.6,ta:0,tb:0}); const TN="8,-378 23,-379 24,-368 16,-361 8,-367"; p.flat(TN,R); p.ink(TN,0,5,3.2,{lo:.6,ta:0,tb:0}); collarFlaps(p,W); p.e();
}
function scrubs(b){
  const p=b.p, B="-12,-408c -36,-400 -54,-386 -53,-350 -47,-300 -49,-252 -56,-204c -20,-195 26,-194 60,-201c 57,-252 51,-300 58,-346 65,-386 46,-401 32,-408c 26,-388 17,-366c 4,-386"; p.g('scrubs'); torso(p,B,SCRUB,4.8,26,8); p.clip(B);
  p.b("-40,-250,.8 -26,-232,3 -22,-204,.8|42,-262,.8 34,-240,3.2 36,-204,.8|42,-334,.6 34,-318,2.6 22,-312,.6|-8,-262,.6 0,-236,2.8 -2,-206,.6"); p.e(); p.b("-17,-408,3 2,-383,4.6 17,-360,4.6 28,-386,4 37,-408,3",TRIM,1,.3); p.b("-18.6,-407,1.4 1,-380.6,2 17,-356,2.2 30,-384,1.8 39,-407,1.2");
  p.b("23,-343,1.2 47,-346,2.2c 47,-320,2c 36,-313,2.2c 24,-318,1.8c 23,-344,1.2"); p.b("-10,-404,1.8 6,-352,2 14,-322,1.8|30,-404,1.8 24,-352,2 16,-322,1.8",R,1,.3); const C="9,-322c 23,-323c 24,-300c 10,-299c"; p.flat(C,W); p.ink(C,0,4,2.4,{lo:.7,ta:0,tb:0}); p.flat("12,-318c 18,-318c 18,-309c 12,-309c",TRIM,false); p.e();
}
function blouse(b){
  const p=b.p, B="-12,-408c -36,-400 -54,-386 -52,-350 -46,-300 -46,-246c 0,-240 30,-240 52,-248c 50,-300 57,-346 64,-386 46,-401 32,-408c 20,-396 4,-394"; p.g('blouse'); torso(p,B,W,4.4,24,5); p.clip(B); p.b("16,-372,.8 19,-330,1.8 20,-290,1.8 18,-242,.8|-38,-272,.8 -20,-262,2.6 -14,-242,.8|-22,-278,.6 -8,-262,2.4 -6,-242,.6|42,-274,.8 34,-262,2.6 32,-242,.8|44,-336,.6 36,-322,2.4 26,-316,.6"); p.e(); for(const y of [-346,-318,-290,-264]) p.dot(18,y,2,2,K);
  for(const s of ["32,-411 42,-401 41,-389 31,-381 19,-383c 24,-396","-13,-412 -21,-401 -17,-389 -2,-381 15,-383c 6,-397"]){ p.flat(s,W); p.clip(s); p.rim(s,8); p.e(); p.ink(s,0,len(s),3.4,{lo:.6,ta:0,tb:0}); } p.dot(17,-379,3.6,3.6,K); p.dot(17.4,-379.4,2.2,2.2,BRASS); p.e();
}
const TUNIC=CLOTH.tunic, PRINT=CLOTH.print;
function dressTop(p,ink,neck){ const B="-12,-408c -36,-400 -54,-386 -52,-350 -46,-300 -42,-262 -46,-250c 0,-242 30,-242 50,-250c 46,-262 50,-300 57,-346 64,-386 46,-401 32,-408c "+neck; torso(p,B,ink,4.6,24,7); return B; }
function dress(b){                                                // a day dress to the knee, short sleeves, small print
  const p=b.p; p.g('dress'); if(!b.f.seat){ const s="-45,-256c -60,-214 -74,-168 -86,-124c -30,-110 26,-110 84,-124c 70,-168 60,-214 49,-256c"; panel(p,s,PRINT); p.b("-26,-240,.8 -40,-180,4.4 -54,-116,1.6|4,-242,.8 2,-180,5 -4,-110,1.8|30,-242,.8 38,-180,4.4 48,-112,1.6"); for(let y=-236,r=0;y<-114;y+=19,r++) for(let x=-84+(r%2)*11;x<84;x+=22) p.b([[x-2.6,y-1,.5],[x,y+.4,2.8],[x+2.6,y-1,.5]],P,1,.3); p.e(); p.ink(s,0,len(s),4.6,{lo:.44,ta:0,tb:0}); }
  const B=dressTop(p,PRINT,"24,-386 16,-380 2,-386"); p.clip(B); for(let y=-388,r=0;y<-256;y+=19,r++) for(let x=-54+(r%2)*11;x<66;x+=22) p.b([[x-2.6,y-1,.5],[x,y+.4,2.8],[x+2.6,y-1,.5]],P,1,.3); p.b("-40,-290,.8 -22,-276,3 -10,-258,.8|46,-292,.8 36,-276,3 32,-258,.8|44,-336,.6 36,-322,2.6 24,-316,.6"); p.e();
  p.b("-46,-255,2 0,-246,5 50,-254,2"); p.b("-15,-409,2 4,-388,4.4 17,-381,4.6 27,-389,4 35,-409,2",W,1,.3); p.b("-17,-408,1 3,-385,1.6 17,-377.6,1.8 29,-386,1.4 37,-408,1"); p.e();
}
function evening(b){                                               // to the floor, cut on the bias
  const p=b.p, G=mix(T,[K,.38]); p.g('long-dress'); if(!b.f.seat){ const s="-45,-256c -58,-220 -58,-170 -54,-120 -66,-60 -82,-20c -36,-4 40,-4 92,-20c 76,-60 66,-120 64,-170 62,-220 49,-256c"; panel(p,s,G,{dots:30,dark:12}); p.b("-40,-226,1 -6,-196,4.6 40,-190,1|-46,-190,1 -4,-150,5 50,-132,1|-20,-120,.8 -30,-70,5 -44,-14,2|14,-116,.8 14,-70,5.4 10,-6,2|40,-112,.8 50,-70,4.6 64,-10,2"); p.b("-34,-236,.6 4,-206,2.4 46,-202,.6|-8,-120,.6 -14,-70,2.4 -22,-12,.6|28,-120,.6 32,-70,2.4 38,-10,.6",mix(T,[P,.25])); p.e(); p.ink(s,0,len(s),4.8,{lo:.44,ta:0,tb:0}); }
  const B=dressTop(p,G,"26,-372 16,-352 0,-372"); p.clip(B); p.b("-42,-300,.8 -14,-286,3.4 14,-262,1|46,-300,.8 32,-284,3 20,-262,1|-30,-396,.8 -14,-370,3 8,-350,1|44,-396,.8 36,-374,3 22,-352,1"); p.b("-34,-290,.6 -8,-276,2 12,-256,.5",mix(T,[P,.25])); p.e(); p.b("-46,-254,2 0,-246,4.4 50,-254,2"); p.dot(17,-250,6,5,K); p.dot(17.6,-250.6,4,3.4,BRASS); p.e();
}
function linen(b){                                                 // a loose laced shirt
  const p=b.p, C=mix(P,[S,.55]), B="-12,-408c -38,-400 -57,-386 -56,-350 -50,-300 -48,-246c 0,-238 30,-238 54,-248c 54,-300 61,-346 67,-386 48,-401 32,-408c 26,-380 18,-344c 4,-376"; p.g('linen-shirt'); torso(p,B,C,4.6,26,7); p.clip(B); p.b("18,-344,1 20,-300,2.4 16,-242,1|-40,-276,.8 -20,-264,3 -14,-242,.8|-20,-290,.6 -4,-270,2.8 -2,-242,.6|46,-280,.8 36,-264,3 32,-242,.8|-44,-326,.6 -28,-310,2.8 -12,-306,.6|48,-336,.6 38,-320,2.8 26,-314,.6"); p.e(); p.b("-15,-409,2 3,-378,4.4 18,-344,3 28,-380,4 35,-409,2"); p.b("6,-376,1.4 26,-366,1.8|8,-366,1.4 25,-376,1.8|11,-360,1.2 23,-354,1.6",LEATHER,1,.3); p.e();
}
function tunic(b){                                                 // over the hips, belted
  const p=b.p, C=TUNIC, s="-48,-262c -62,-220 -72,-172c -26,-160 26,-160 74,-172c 64,-220 52,-262c", B="-12,-408c -38,-400 -57,-386 -55,-350 -48,-300 -48,-252c 0,-244 30,-244 52,-252c 52,-300 60,-346 67,-386 48,-401 32,-408c 26,-384 18,-352c 4,-380"; p.g('tunic'); if(!b.f.seat){ panel(p,s,C,{dots:24,dark:10}); p.b("-30,-244,.8 -40,-206,4.4 -46,-166,1.4|0,-246,.8 0,-206,4.6 -4,-160,1.4|32,-246,.8 38,-206,4.4 46,-164,1.4"); p.b("-70,-182,1 -24,-171,3 26,-171,3 73,-182,1",mix(P,[S,.9]),1,.3); p.e(); p.ink(s,0,len(s),4.6,{lo:.44,ta:0,tb:0}); } torso(p,B,C,4.6,26,8);
  p.clip(B); p.b("-42,-288,.8 -22,-276,3 -12,-256,.8|46,-290,.8 36,-276,3 32,-256,.8|48,-336,.6 38,-320,2.8 26,-314,.6"); p.e(); p.b("-15,-409,4 4,-380,5 18,-351,4 27,-383,5 35,-409,4",mix(P,[S,.9]),1,.3); p.b("-19,-408,1.2 1,-377,2 18,-345,2.4 30,-380,1.8 39,-408,1.2|-12,-409,1 7,-382,1.4 18,-358,1.2 25,-385,1.2 32,-409,1"); belt(b,LEATHER); p.b("26,-244,3 30,-222,4.6 28,-202,3"); p.b("26.6,-243,1.4 30.4,-222,2.6 28.4,-205,1.4",LEATHER,1,.3); p.e();
}
export const TOPS={
  jumper:{f:sweater,sleeve:{ink:KNIT,r:[17.5,16,15,14.6,11],kind:'knit',cuff:'rib'}},
  shirt:{f:shirt,tucked:true,sleeve:{ink:PALE,r:[16.5,15.4,14.4,13.4,10.6],kind:'shirt',to:.60,roll:true}},
  tie:{f:tieShirt,tucked:true,sleeve:{ink:W,r:[16.5,15.6,14.8,13.8,10.4],kind:'shirt',cuff:'shirt'}},
  scrubs:{f:scrubs,sleeve:{ink:SCRUB,r:[17,17,16.6,16,16],kind:'',to:.34}},
  blouse:{f:blouse,tucked:true,sleeve:{ink:W,r:[16,15.4,15,14.6,10],kind:'shirt',fold:1,cuff:'shirt'}},
  dress:{f:dress,whole:true,lap:b=>skirtSeat(b,{ink:PRINT,hem:.20,wide:11,print:true}),sleeve:{ink:PRINT,r:[15.6,15.4,15,14,14],kind:'',to:.27}},
  evening:{f:evening,whole:true,lap:b=>skirtSeat(b,{ink:mix(T,[K,.38]),hem:.88,wide:12}),sleeve:{ink:mix(T,[K,.38]),r:[14.4,13,12,11.4,8.6],kind:'shirt',cuff:''}},
  linen:{f:linen,tucked:true,sleeve:{ink:mix(P,[S,.55]),r:[17.5,17,16.4,16,10.6],kind:'shirt',cuff:'shirt'}},
  tunic:{f:tunic,lap:b=>tail(b,{ink:TUNIC,over:.56,closed:true,trim:mix(P,[S,.9])}),sleeve:{ink:TUNIC,r:[17,16,15,14,11],kind:'knit',cuff:'strap'}}
};

// ---------------------------------------------------------------- bottoms, standing
const NEAR="-46,-262c -52,-226 -53,-180 -50,-130 -47,-70 -46,-34 -46,-13c -11,-12c -9,-40 -7,-80 -2,-130 4,-180 7,-208 10,-262c", FAR="2,-262c 6,-206 10,-170 16,-130 26,-72 35,-36 40,-13c 73,-14c 69,-42 60,-80 55,-130 54,-180 54,-228 49,-262c";
function legs(b,near,far,ink,{w=4.4,dark=9,dots=20}={}){ const p=b.p; for(const s of [far,near]){ p.flat(s,ink); p.clip(s); p.rim(s,dots); p.rim(s,dark,K); p.e(); p.ink(s,1,len(s)-1,w,{lo:.44,ta:6,tb:6}); } }
const crotch="10,-214,1 2,-204,4 -8,-196,1.2|10,-262,1.4 11,-234,2.6 8,-206,1.4";
function slacks(b){ const p=b.p; p.g('trousers'); legs(b,NEAR,FAR,DARK,{dark:12}); p.b("-28,-250,.6 -27,-180,1.6 -28,-100,1.8 -28,-24,.8|42,-240,.6 45,-170,1.6 50,-90,1.6 56,-24,.8",mix(DARK,[T,.45])); p.b(crotch+"|-42,-30,.8 -30,-26,3 -16,-31,1|44,-32,.8 56,-28,3 69,-34,1"); belt(b); p.e(); }
function belt(b,ink=K){ const p=b.p, B="-47,-263c 0,-253 26,-253 50,-262c 50,-252c 26,-243 0,-243 -48,-253c"; p.black(B); p.b("-46,-258,.6 0,-249,1.6 26,-249,1.6 49,-257,.6",mix(K,[T,.5])); p.flat("13,-255c 25,-255c 25,-242c 13,-242c",BRASS,false); p.black("16,-252c 22,-252c 22,-245c 16,-245c"); p.b("13,-255,1.6 25,-255,1.6 25,-242,1.8 13,-242,1.8 13,-256,1.4"); }
const DENIM=mix(T,[K,.42],[P,.06]), STITCH=mix(P,[S,.8]);
const JN="-45,-262c -50,-226 -49,-180 -45,-130 -43,-88 -43,-50 -45,-24c -14,-22c -13,-52 -11,-90 -5,-130 3,-180 7,-208 10,-262c", JF="2,-262c 6,-206 10,-170 17,-130 27,-88 37,-48 43,-23c 71,-25c 66,-52 57,-92 53,-130 53,-180 53,-228 48,-262c";
function jeans(b){
  const p=b.p; p.g('jeans'); legs(b,JN,JF,DENIM,{dark:7,dots:17}); p.b(crotch+"|-44,-132,.6 -30,-124,3 -14,-128,.8|-42,-118,.6 -28,-112,2.4 -12,-116,.6|18,-134,.6 34,-126,3 50,-130,.8|22,-118,.6 36,-112,2.4 52,-117,.6"); p.b("-46,-250,.6 -30,-240,1.4 -20,-226,1.2 -18,-254,.6|30,-254,.6 34,-236,1.4 46,-232,.8|8,-250,.5 14,-226,1.3 8,-210,.6",STITCH,1,.4);
  for(const C of ["-46,-30c -13,-28c -12,-13c -47,-15c","40,-29c 71,-32c 74,-17c 43,-14c"]){ p.flat(C,mix(P,[T,.42])); p.clip(C); p.rim(C,10); p.e(); p.ink(C,0,4,3.6,{lo:.6,ta:0,tb:0}); } belt(b); p.e();
}
const LN="-37,-226 -42,-180 -39,-130 -42,-96 -40,-62 -39,-30 -39,-12c -21,-12c -20,-32 -15,-62 -11,-96 -12,-130 -2,-180 6,-226", LF="6,-226 12,-180 18,-130 20,-96 29,-60 40,-30 46,-12c 63,-12c 61,-32 57,-62 51,-98 48,-130 52,-180 50,-226";
function bareLegs(b){ const p=b.p; p.g('legs'); for(const s of [LF,LN]){ p.flat(s,b.sk.base); p.clip(s); if(b.sk.full) p.flat(parse(s).map(q=>[q[0]+17,q[1]-4,NaN,q[3]]),b.sk.light,false); p.rim(s,12); p.e(); p.ink(s,0,len(s),3.4,{lo:.46,ta:0,tb:0}); } p.b("-34,-124,.6 -26,-119,2.2 -17,-122,.6|24,-126,.6 32,-121,2.2 42,-124,.6"); p.e(); }
function socks(b){ const p=b.p; for(const [s,l] of [["28,-66c 40,-32 45,-11c 65,-11c 63,-34 60,-68c","29,-59,2.4 44,-57,2.8 60,-61,2.4"],["-42,-66c -41,-34 -41,-11c -19,-11c -18,-34 -14,-66c","-42,-59,2.4 -28,-56,2.8 -14,-59,2.4"]]){ p.flat(s,W); p.clip(s); p.rim(s,10); p.e(); p.ink(s,0,6,3.2,{lo:.6,ta:0,tb:0}); p.b(l,R,1,.3); } }
const panel=(p,s,ink,{w=4.6,dots=26,dark=10}={})=>{ p.flat(s,ink); p.clip(s); p.rim(s,dots); p.rim(s,dark,K); };
const OCHRE=mix(R,[K,.30]);
function skirt(b){ const p=b.p, s="-46,-262c -58,-216 -70,-170 -80,-120c -30,-107 24,-107 78,-120c 66,-170 58,-216 49,-262c"; p.g('skirt'); panel(p,s,OCHRE); p.b("-28,-240,.8 -40,-180,4.4 -52,-112,1.6|2,-244,.8 0,-180,5 -6,-106,1.8|28,-244,.8 36,-180,4.4 44,-108,1.6"); p.e(); p.ink(s,0,len(s),4.6,{lo:.44,ta:0,tb:0}); belt(b); p.e(); }
function pencil(b){ const p=b.p, s="-46,-262c -56,-222 -56,-180 -46,-112c -12,-104 24,-104 52,-112c 58,-180 60,-222 49,-262c"; p.g('pencil-skirt'); panel(p,s,DARK,{dark:12}); p.b("-34,-228,.8 -12,-216,3.4 14,-222,.8|-40,-206,.8 -18,-196,3 6,-200,.8|40,-228,.8 28,-214,3 10,-210,.8"); p.e(); p.ink(s,0,len(s),4.6,{lo:.44,ta:0,tb:0}); p.b("22,-140,.8 24,-124,2.6 24,-108,1.6"); p.b("-46,-253,1.4 0,-244,2.4 49,-252,1.4",mix(DARK,[T,.5])); p.e(); }
function longSkirt(b){ const p=b.p, s="-46,-262c -60,-210 -76,-130 -92,-24c -44,-6 44,-6 100,-24c 86,-130 64,-210 49,-262c"; p.g('long-skirt'); panel(p,s,mix(T,[K,.30]),{dots:30,dark:12}); p.b("-30,-244,.8 -46,-150,5.4 -62,-18,2|-8,-246,.8 -14,-150,6 -22,-10,2.2|16,-246,.8 22,-150,6 24,-9,2.2|34,-244,.8 48,-150,5 66,-14,2"); p.b("-90,-38,1 -44,-21,3 44,-21,3 98,-38,1",mix(P,[S,.7]),1,.4); p.e(); p.ink(s,0,len(s),4.8,{lo:.44,ta:0,tb:0}); belt(b); p.e(); }
function shorts(b){ const p=b.p; p.g('shorts'); const N="-46,-262c -52,-216 -56,-150c -32,-143 -6,-147c -2,-180 7,-208 10,-262c", Q="2,-262c 6,-206 12,-180 16,-148c 40,-144 60,-152c 58,-205 54,-228 49,-262c"; for(const s of [Q,N]){ panel(p,s,mix(T,[K,.50]),{dots:18,dark:8}); p.e(); p.ink(s,0,len(s),4.4,{lo:.46,ta:0,tb:0}); } p.b(crotch+"|-50,-240,1.4 -36,-230,2.6 -30,-218,1|50,-240,1.4 38,-230,2.6 32,-218,1"); p.b("-54,-157,1 -30,-150,1.6 -6,-154,1|16,-155,1 40,-151,1.6 59,-159,1",P,1,.4); belt(b); p.e(); }
function breeches(b){ const p=b.p; p.g('breeches'); const N="-46,-262c -56,-220 -60,-170 -52,-124 -50,-98c -12,-96c -6,-124 4,-170 7,-208 10,-262c", Q="2,-262c 6,-206 8,-170 14,-124 22,-97c 54,-99c 58,-124 64,-170 58,-220 49,-262c"; for(const s of [Q,N]){ panel(p,s,mix(P,[S,.62],[K,.46]),{dots:22,dark:9}); p.e(); p.ink(s,0,len(s),4.4,{lo:.44,ta:0,tb:0}); } p.b(crotch+"|-54,-150,.8 -36,-138,3.4 -14,-142,1|20,-152,.8 38,-140,3.4 60,-146,1"); belt(b,K); p.e(); }
// ---------------------------------------------------------------- seated. b.f.sit = {near:[hip,knee,ankle], far:[...], y: the seat, leg: how thick}
const LEGFOLDS={cloth:"4,96,1 13,50,5.4 26,18,1|2,30,.8 9,4,3.6 20,-14,.8|46,94,1.6 41,40,4.6 35,0,.8|51,96,1.8 51,26,4.6 48,-24,.8|53,94,1.4 60,36,4 66,-4,.8|94,-80,.8 91,-10,3 90,60,.8",denim:"4,96,1 12,50,4.4 22,18,.8|46,94,1.4 41,44,3.6 35,4,.6|51,96,1.6 51,34,3.6 48,-14,.6|53,94,1.2 59,40,3.2 64,2,.6"};
/** a hand that draws the boot first: where on this leg the boot ends (1 = no boot) */
const intoBoot=(b,side)=>{ const h=b.f.bootH, J=b.f.sit[side]; return h?Math.max(.55,1-h/(2*Math.hypot(J[1][0]-J[2][0],J[1][1]-J[2][1]))):1; };
function leg(b,side,S){ if(b.part==='lap') return; const q=b.q, J=b.f.sit[side], k=b.f.sit.leg, slim=b.f.ink&&b.f.step, r=S.r.map((v,i)=>v*k*(slim?[.70,.90,1,1,1][i]:1)), cut=gone(b,side), L=limb(J,r,{to:b.f.bootH&&!cut?Math.min(S.to||1,intoBoot(b,side)):cut?Math.min(S.to||1,.585):S.to||(S.broad&&b.f.boot==='tall'?.53+.0045*(125+(SHOES[b.f.shoes].top||-104)):1),cap:true}), R1=L.R(.3); q.flat(L.shape,S.ink); q.clip(L.shape); if(S.print) S.print(q,L,b,side); q.rim(L.shape,R1*.95); q.rim(L.shape,R1*(S.dark||.36),K); if(LEGFOLDS[S.kind]) for(const s of ride(L,LEGFOLDS[S.kind])) q.b(s); if(S.crease) for(const s of ride(L,"14,-24,.6 34,-26,1.7 47,-46,.6|56,-34,.6 74,-22,1.7 97,-20,.8")) q.b(s,S.crease); q.e(); if(b.f.sit.free&&side==='near'){ const bent=L.at(0,1)[0]<=L.P(0)[0]; q.ink(L.shape,bent?0:1,bent?2*L.n-2:2*L.n-1,4.4,{lo:.44,ta:bent?6:16,tb:bent?16:6}); } else q.ink(L.shape,0,L.shape.length,4.4,{lo:.44,ta:0,tb:0}); if(S.over) S.over(q,L,b,side);
  if(cut&&!S.to||cut&&S.to>.585){ rolled(b,limb(J,r.map(v=>v*1.07),{from:.545,to:.605,cap:false}).shape,S.cuff||S.ink); return; }
  if(S.cuff&&!(b.f.bootH&&intoBoot(b,side)<.95)){ const C=limb(J,r.map(v=>v*1.06),{from:.90,to:1,cap:false}); q.flat(C.shape,S.cuff); q.clip(C.shape); q.rim(C.shape,9*k); q.e(); q.ink(C.shape,0,C.shape.length,3.4,{lo:.6,ta:0,tb:0}); } if(S.hem) q.b(ride(L,Math.round((S.to||1)*100-3)+",-98,1 "+Math.round((S.to||1)*100-2)+",0,1.8 "+Math.round((S.to||1)*100-3)+",98,1")[0],S.hem,1,.3); }
const SKINLEG=[25,20,15,14.4,8.4];
export function seatBare(b,side){ const q=b.q, L=limb(b.f.sit[side],SKINLEG.map(v=>v*b.f.sit.leg),{to:gone(b,side)?.60:Math.min(.99,intoBoot(b,side))}), r=L.R(.3); q.g('leg'); q.flat(L.shape,b.sk.base); q.clip(L.shape); if(b.sk.full) q.flat(L.shape.map(a=>[a[0]+r*.7,a[1]-r*.8,NaN,a[3]]),b.sk.light,false); q.rim(L.shape,r*.8); q.e(); q.ink(L.shape,0,L.shape.length,3.6,{lo:.46,ta:0,tb:0}); q.e(); }
export function seatSocks(b,side){ const q=b.q, L=limb(b.f.sit[side],SKINLEG.map(v=>v*b.f.sit.leg*1.16),{from:.80,to:1,cap:false}); q.flat(L.shape,W); q.clip(L.shape); q.rim(L.shape,9); q.e(); q.ink(L.shape,0,L.shape.length,3.2,{lo:.6,ta:0,tb:0}); q.b(ride(L,"84,-90,2.2 85,0,2.8 84,90,2.2")[0],R,1,.3); }
/** the lap between waist and thigh, in the bottom's own cloth */
function lap(b,ink,o={}){ if(!b.f.seat||b.part==='leg') return; if(b.f.sit.lap) return b.f.sit.lap(b,ink); const q=b.q, f=b.f, [H,Q]=f.sit.near, [G]=f.sit.far, t=27*f.sit.leg, a=f.W(-47,-262), c=f.W(50,-262), s=[[a[0],a[1],NaN,true],[H[0]-t*.98,H[1]-t*.3],[H[0]-t*.9,H[1]+t*.75],[H[0]+t*.4,H[1]+t*.9],[H[0]+t*1.7,H[1]+t*.2],[G[0]+t*1.7,G[1]-t*.55],[c[0]+4,(c[1]+G[1]-t)/2],[c[0],c[1],NaN,true],[(a[0]+c[0])/2,a[1]+8*f.hs]]; q.flat(s,ink); q.clip(s); q.rim(s,20); q.rim(s,8,K); q.e(); q.ink(s,0,2,4.4,{lo:.5,ta:0,tb:6}); q.ink(s,5,7,4,{lo:.5,ta:6,tb:0}); q.b([[H[0]+t*.1,H[1]-t*1.02,1],[H[0]+t*.8,H[1]-t*.62,4],[H[0]+t*1.7,H[1]-t*.5,1]]); }
/** a skirt over both knees. hem: how far down the shin (0 knee, 1 ankle) */
function skirtSeat(b,S){
  if(b.f.sit.skirt) return b.f.sit.skirt(b,S);
  const q=b.q, f=b.f, [H,Q,A]=f.sit.near, [G,U,V]=f.sit.far, t=27*f.sit.leg, r=20*f.sit.leg, s=f.hs, y=S.hem*(A[1]-Q[1])+Q[1], a=f.W(-46,-260), c=f.W(49,-260), out=S.wide||6;
  const N=[[a[0],a[1],NaN,true],[H[0]-t*1.02,H[1]-t*.3],[H[0]-t*.95,H[1]+t*.86],[H[0]+t*.6,H[1]+t*1.0],[Q[0]-r*1.6,Q[1]+r*1.05],[Q[0]-r*1.05-out*.4*s,(Q[1]+y)/2+6*s],[Q[0]-r*1.0-out*s,y,NaN,true],[(Q[0]+V[0])/2+2*s,y+7*s],[U[0]+r*1.05+out*s,y-3*s,NaN,true],[U[0]+r*1.22,(U[1]+y)/2-2*s],[U[0]+r*.95,U[1]-r*.62],[U[0]-r*.6,U[1]-r*1.12],[G[0]+t*.9,G[1]-t*1.0],[c[0],c[1],NaN,true],[(a[0]+c[0])/2,a[1]+8*s]];
  q.g('skirt'); q.flat(N,S.ink); q.clip(N); q.rim(N,26*s); q.rim(N,10*s,K); if(typeof S.print==='function') S.print(q,b); else if(S.print) for(let v=-240,k=0;v<0;v+=19,k++) for(let x=-90+(k%2)*11;x<170;x+=22) q.b([[(x-2.6)*s,(v-1)*s,.5],[x*s,(v+.4)*s,2.8],[(x+2.6)*s,(v-1)*s,.5]],P,1,.3);
  q.b([[H[0]+t*.2,H[1]-t*.9,1],[H[0]+t*1.4,H[1]-t*.35,4.6],[Q[0]-r*.6,Q[1]-r*.3,1]]); q.b([[G[0]+t*.6,G[1]-t*.7,.8],[(G[0]+U[0])/2,G[1]-t*.42,3.6],[U[0]-r*.2,U[1]-r*.3,.8]]);
  for(const [k,wd] of [[.12,4.4],[.36,5.4],[.6,5],[.84,4]]){ const x0=lerp(Q[0]-r*.7,U[0]+r*.7,k), x1=lerp(Q[0]-r*1.0-out*s,U[0]+r*1.05+out*s,k); q.b([[x0,Q[1]-r*(.1+k*.3),.8],[(x0+x1)/2-2*s,(Q[1]+y)/2,wd],[x1,y+3*s,1.6]]); }
  if(S.edge) q.b([[Q[0]-r-out*s,y-9*s,1],[(Q[0]+V[0])/2,y-3*s,2.8],[U[0]+r+out*s,y-12*s,1]],S.edge,1,.4); q.e(); q.ink(N,0,N.length,4.8,{lo:.44,ta:0,tb:0}); q.e();
}
/** the tail of a coat or tunic over a seated hip: it lies on the thighs and hangs beside the chair as far as hem */
export function tail(b,S){
  if(b.f.sit.tail) return b.f.sit.tail(b,S);
  const q=b.q, f=b.f, [H,Q]=f.sit.near, [G,U]=f.sit.far, t=29*f.sit.leg, s=f.hs, cp=!!(f.coat&&COATS[f.coat]&&COATS[f.coat].cape), a=f.W(cp?-88:-60,-262), m=f.W(12,-256), c=f.W(58,-262), y=f.sit.chair==='wheel'?f.sit.y-2*s:lerp(f.sit.y,0,S.hang||0), L=S.over||.62, e=lerp(H[0],Q[0],L), hang=y>f.sit.y+4;
  const F1=[[m[0]-2,m[1]-6*s],[c[0],c[1]-4*s],[c[0]+7*s,(c[1]+G[1])/2],[lerp(G[0],U[0],L*.9)+6*s,G[1]-t*1.02,NaN,true],[lerp(G[0],U[0],L*.9)+10*s,G[1]-t*.2,NaN,true],[e,H[1]-t*.9]], N=[[a[0],a[1]-6*s],...(cp?[[Math.min(a[0]-3*s,H[0]-t*1.7),H[1]-t*.3],[Math.min(a[0]-6*s,H[0]-t*1.8),(H[1]+y)/2]]:[[H[0]-t*1.12,H[1]-t*.4],[H[0]-t*1.12,f.sit.y]]),...(hang?[[cp?Math.min(a[0]-9*s,H[0]-t*2):H[0]-t*1.3,y,NaN,true],[H[0]+t*.1,y+5*s,NaN,true],[H[0]+t*.34,H[1]+t*.92]]:[[H[0]-t*.6,H[1]+t*1.02]]),[e+4*s,H[1]+t*.66,NaN,true],[e+7*s,H[1]-t*.94,NaN,true],[H[0]+t*.9,H[1]-t*1.12],[m[0]+7*s,m[1]-6*s]];
  q.g('coat-tail'); if(!S.closed){ q.flat(F1,S.ink); q.clip(F1); q.rim(F1,14*s); q.e(); q.ink(F1,1,5,4.2,{lo:.5,ta:0,tb:0}); } q.flat(N,S.ink); q.clip(N); if(typeof S.print==='function') S.print(q,b); q.rim(N,28*s); q.rim(N,11*s,K); q.b([[H[0]-t*.2,H[1]-t*.94,1],[H[0]+t*.5,H[1]-t*.4,5],[e-8*s,H[1]-t*.1,1]]); q.b([[H[0]-t*.7,H[1]-t*.8,1],[H[0]-t*.5,H[1]+t*.1,5],[H[0]-t*.2,y,1.6]]); if(S.trim) q.b([[e+3*s,H[1]-t*.94,2.6],[e+1*s,H[1]+t*.6,2.6]],S.trim,1,.3); q.e(); q.ink(N,1,N.length-1,4.8,{lo:.46,ta:4,tb:4}); q.e();
}
const bars=(p,s,k=1)=>{ p.b(s,K,k,.2); p.b(s,STEEL,.46*k,.2); }, WOOD=mix(P,[S,1],[R,.34],[K,.26]), rail=(p,s,k=1)=>{ p.b(s,K,k,.4); p.b(s,WOOD,.54*k,.4); };
const wheelRing=(p,cx,cy,rx,ry,w,c=K,a0=0,a1=360,n=36)=>{ const N=[]; for(let i=0;i<=n;i++){ const a=(a0+(a1-a0)*i/n)*Math.PI/180; N.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,w]); } p.run(N,3,c,.25); };
const wheel=(p,cx,cy,rx,ry,near)=>{ for(let i=0;i<16;i++){ const t=i*Math.PI/8+.1; p.b([[cx+Math.cos(t)*6,cy+Math.sin(t)*6,1.2],[cx+Math.cos(t)*rx*.5,cy+Math.sin(t)*ry*.5,1.4],[cx+Math.cos(t)*rx*.94,cy+Math.sin(t)*ry*.94,1.6]]); } wheelRing(p,cx,cy,rx,ry,near?8.4:6.6); wheelRing(p,cx,cy,rx-1,ry-1,1.6,mix(K,[T,.6]),-80,20); if(near){ wheelRing(p,cx-4,cy,rx*.86,ry*.86,5); wheelRing(p,cx-4,cy,rx*.86,ry*.86,2.2,STEEL); } p.dot(cx,cy,9,10,K); p.dot(cx,cy,5.4,6,STEEL); };
export const CHAIRS={                                          // y: the seat. up: how high the feet rest. rim: the near hand lies on the wheel
  wood:{y:-112,back(b){ const p=b.c; p.g('chair'); rail(p,"-26,-112,8 -30,-8,7"); rail(p,"74,-112,8 82,-6,7"); rail(p,"-30,-114,8 -42,-190,8 -46,-262,7"); rail(p,"-62,-112,9 -76,-190,9 -82,-270,8"); rail(p,"-84,-266,10 -64,-276,11 -44,-262,10"); rail(p,"-80,-226,6 -62,-232,6.4 -44,-224,6"); rail(p,"-74,-182,6 -58,-187,6.4 -40,-181,6"); const s="-68,-119c 66,-122c 84,-110c 84,-103c -56,-101c -68,-110c"; p.flat(s,WOOD); p.clip(s); p.rim(s,7); p.e(); p.ink(s,0,6,4,{lo:.6,ta:0,tb:0}); p.e(); },
    front(b){ const p=b.c; p.g('chair-front'); rail(p,"-60,-104,9 -70,0,8"); rail(p,"58,-103,9 64,0,8"); rail(p,"-66,-48,5.4 0,-46,5.4 61,-48,5.4"); p.e(); }},
  wheel:{y:-131,up:17,rim:true,back(b){ const p=b.c; p.g('wheelchair-far'); wheel(p,34,-82,64,76,false); wheelRing(p,112,-17,11,15,6); bars(p,"104,-34,7 118,-60,7 92,-132,7"); bars(p,"-72,-120,8 -76,-196,8 -82,-262,8 -108,-268,8"); p.b("-108,-268,11 -92,-265,11",K,1,.2); p.b("-70,-250,1 -64,-200,9 -58,-140,1"); p.b("-66,-131,15 0,-130,15 66,-132,14",K,1,.3); p.b("-60,-134,3 0,-133.5,4 60,-135,3",mix(K,[T,.55]),1,.3); p.e(); },
    front(b){ const p=b.c; p.g('wheelchair-near'); bars(p,"-72,-126,8 0,-122,8 66,-124,8"); bars(p,"66,-124,8 84,-70,8 92,-14,8"); bars(p,"76,-12,8 104,-9,8 146,-13,8"); bars(p,"-74,-186,8 -30,-190,9 20,-188,9 27,-174,8 26,-124,7"); wheelRing(p,64,-19,14,18,7); p.dot(64,-19,4,5,K); bars(p,"60,-120,7 64,-40,7"); wheel(p,-26,-84,72,82,true); p.e(); }}
};
export const crutchesBeside=b=>{ const p=b.c; p.g('crutches'); for(const d of [0,13]){ const s=[[-118+d,0,6,true],[-108+d,-100,6,true],[-97+d,-206,5.4,true]]; p.b(s,K,1.5,.2); p.b(s,STEEL,.84,.2); p.b([[-114+d,-150,7],[-92+d,-152,7]],K,1,.2); wheelRing(p,-97+d,-206,8,5,3.4); } p.e(); };
const C_=S=>({far:b=>leg(b,'far',S),near:b=>{ lap(b,S.ink); leg(b,'near',S); }});
export {bareLegs,socks};
export const BOTTOMS={
  trousers:{f:slacks,ink:DARK,sit:C_({ink:DARK,r:[29,23.4,20,18,16.6],kind:'cloth',crease:mix(DARK,[T,.45]),dark:.42})},
  jeans:{f:jeans,ink:mix(P,[T,.42]),sit:C_({ink:DENIM,r:[28,21.6,18,16,14.4],kind:'denim',cuff:mix(P,[T,.42])})},
  skirt:{f:skirt,legs:true,skirt:true,sit:{over:b=>skirtSeat(b,{ink:OCHRE,hem:.22,wide:10})}},
  pencil:{f:pencil,legs:true,skirt:true,sit:{over:b=>skirtSeat(b,{ink:DARK,hem:.16,wide:-3})}},
  shorts:{f:shorts,legs:true,socks:true,sit:C_({ink:mix(T,[K,.50]),r:[29,27,24.6,24,24],to:.43,hem:P})},
  long:{f:longSkirt,legs:true,skirt:true,sit:{over:b=>skirtSeat(b,{ink:mix(T,[K,.30]),hem:.86,wide:16,edge:mix(P,[S,.7])})}},
  breeches:{f:breeches,legs:true,ink:mix(P,[S,.62],[K,.46]),sit:C_({ink:mix(P,[S,.62],[K,.46]),r:[30,27,21,19.4,17],to:.70,kind:'cloth'})}
};
// a shoe is one function; boot: 'ankle' or 'tall' (over trousers, under skirts); nosock: worn on the bare foot
export const SHOES={dark:darkShoes,sneakers,boots:Object.assign(boots,{boot:'ankle'}),heels:Object.assign(heels,{nosock:true}),tall:Object.assign(tallBoots,{boot:'tall'})};
// ---------------------------------------------------------------- more coats: near panel, far panel, collar. Whatever top is worn shows between them
const front=(p,s,ink,o={})=>{ const {folds,w=5,dots=28,dark=11}=o; p.flat(s,ink); p.clip(s); p.rim(s,dots); p.rim(s,dark,K); if(folds) p.b(folds); if(o.more) o.more(p); p.e(); p.ink(s,0,len(s),w,{lo:.42,ta:0,tb:0}); };
const lapel=(p,s,ink,w=4.2,dots=12,dark=0)=>{ p.flat(s,ink); p.clip(s); p.rim(s,dots); if(dark) p.rim(s,dark,K); p.e(); p.ink(s,0,len(s),w,{lo:.55,ta:0,tb:0}); };
const WOOL=mix(P,[T,.95],[K,.10]), WOOL2=mix(T,[K,.34]);
function woolBody(b){
  const p=b.p; p.g('wool-coat'); front(p,"38,-410 54,-400 70,-382 67,-330 60,-284 68,-214 86,-120c 52,-108 16,-110c 18,-240 22,-318c 31,-360",WOOL,{folds:"60,-262,1 64,-200,4.6 72,-122,2|34,-240,.8 38,-180,3.6 40,-112,1.6",dark:0});
  front(p,"-20,-410 -52,-400 -70,-382 -66,-330 -57,-284 -68,-214 -92,-118c -36,-102 32,-108c 32,-240 30,-300 20,-314c 2,-352 -12,-388",WOOL,{folds:"-52,-262,1 -60,-200,5.4 -76,-114,2.2|-24,-246,1 -26,-180,5.4 -34,-106,2|8,-240,.8 10,-180,4 8,-106,1.6|-52,-300,.8 -34,-286,3.4 -14,-284,.8"});
  p.b("-54,-232,2 -36,-226,4.4 -18,-228,1.6|-54,-232,1.6 -56,-222,2.4 -36,-215,2.8 -19,-218,1.6 -18,-228,1.4"); for(const y of [-304,-264,-224]){ p.dot(19,y,6.4,6.4,K); p.dot(20.2,y-1.2,3.6,3.6,WOOL2); p.dot(18.2,y,1,1,K); p.dot(21.4,y,1,1,K); } p.e();
}
function woolCollar(b){ const p=b.p; p.g('wool-collar'); lapel(p,"38,-420 56,-406 58,-384 46,-354 22,-316c 22,-342 30,-372 32,-398",WOOL2,4.4,10); lapel(p,"-22,-426 -42,-412 -48,-390 -36,-362 -10,-334 20,-314c 22,-336 12,-362 -2,-388 -12,-410",WOOL2,4.8,16,6); p.e(); }
const RED=mix(P,[R,.97]), FLEECE=mix(P,[W,.6]);
function parkaBack(b){ const p=b.p; p.g('coat-inside'); p.black("-40,-392c 40,-392c 58,-330 56,-176c 0,-168 -60,-172c -56,-330"); p.e(); }
function parkaBody(b){
  const p=b.p; p.g('winter-coat'); front(p,"32,-410 56,-402 74,-382 73,-330 68,-270 74,-214 78,-168c 56,-158 34,-160c 34,-240 33,-330 24,-376c",RED,{folds:"62,-300,.8 54,-284,3.4 44,-282,.8|66,-240,.8 66,-200,4 70,-164,1.6",dark:0}); front(p,"-14,-410 -54,-402 -74,-382 -74,-330 -69,-270 -76,-214 -80,-164c -40,-152 -6,-156c -4,-220 2,-290 4,-340 -2,-382",RED,{folds:"-58,-300,.8 -40,-284,4.4 -20,-284,.8|-60,-240,.8 -62,-196,5 -68,-158,2|-30,-196,.8 -30,-176,3.4 -34,-154,1.4"});
  p.b("-62,-236,1.8 -44,-229,4.6 -24,-231,1.6|-62,-236,1.8 -64,-202,2.6 -44,-194,3 -24,-198,1.8 -24,-231,1.6|44,-234,1.6 58,-230,3.4 70,-236,1.4"); p.b("4,-342,1.6 -1,-280,2.6 -3,-160,2|33,-340,1.4 34,-280,2.2 34,-162,1.8",STEEL,1,.3); p.b("-78,-176,1 -40,-164,2.6 -7,-168,1|36,-172,.8 56,-170,2.2 77,-179,.8"); p.e();
}
function fleeceBits(p,s,st){ const E=lumps(s,9,3.6,3); p.flat(E,FLEECE); p.clip(E); p.rim(E,12); p.e(); p.ink(E,0,E.length,3.4,{lo:.5,ta:0,tb:0}); for(const [x,y,a] of st) p.curl(x,y,3.4,a,250,1.7,.9,0,K); }
function parkaCollar(b){ const p=b.p; p.g('fleece'); fleeceBits(p,"36,-416 52,-422 68,-406 72,-382 62,-356 46,-340 34,-356 38,-382 34,-402",[[52,-408,0],[60,-392,60],[50,-384,120],[56,-368,30],[45,-356,200]]); fleeceBits(p,"-12,-424 -34,-430 -56,-414 -64,-388 -56,-358 -36,-334 -14,-330 -10,-350 -20,-376 -18,-400",[[-30,-416,0],[-46,-404,70],[-34,-396,140],[-52,-386,20],[-38,-376,200],[-48,-364,90],[-32,-356,10],[-22,-342,160]]); p.e(); }
const NAVY=mix(K,[T,.30]), PLANE=mix(K,[T,.62]), y9=s=>parse(s).map(q=>[q[0],q[1]*.9,q[2],q[3]]);
function captainBack(b){ const p=b.p, s=y9("-40,-300 -62,-210 -90,-128 -116,-78 -140,-50c -108,-38 -80,-42 -50,-58 0,-52 40,-56 78,-70 70,-140 46,-300"); p.g('coat-lining'); p.flat(s,R,false); p.clip(s); p.rim(s,30); p.black(y9("-36,-300 -50,-200 -58,-130 -70,-84 -50,-60 0,-46 90,-50 90,-300")); p.b(y9("-60,-170,1 -84,-110,5 -112,-62,2")); p.e(); p.ink(s,1,9,5,{lo:.55}); p.e(); }
function captainBody(b){
  const p=b.p; p.g('sash'); const SA="-44,-284 -4,-275 48,-283 50,-258 6,-249 -46,-260", ST="16,-258 34,-260 44,-222 48,-186c 34,-180c 24,-214"; lapel(p,ST,R,3.8,9,4); lapel(p,SA,R,3.8,10); p.b("-40,-272,.8 -10,-265,2.6 20,-267,.8"); p.e();
  p.g('high-coat'); const C2=y9("30,-452 50,-446 70,-428 72,-390 60,-340 56,-300 62,-240 76,-170 92,-110 108,-70c 80,-61 62,-68c 56,-130 50,-210 42,-300 42,-370 34,-420"), C1=y9("-20,-452 -46,-448 -66,-430 -70,-390 -58,-340 -52,-300 -58,-236 -76,-170 -98,-112 -122,-72 -142,-50c -112,-50 -78,-64 -52,-88c -40,-150 -34,-220 -30,-300 -20,-370 -14,-420");
  for(const [s,lit] of [[C2,"66,-396 66,-340 60,-290 68,-230 84,-160 98,-100 104,-72 96,-72 80,-140 64,-220 54,-290 58,-340"],[C1,"-34,-436 -44,-400 -40,-340 -38,-290 -44,-220 -56,-150 -72,-110 -58,-96 -44,-140 -36,-220 -32,-300 -24,-370 -20,-420"]]){ p.flat(s,NAVY,false); p.clip(s); p.flat(y9(lit),PLANE,false); p.rim(s,8,K); p.e(); p.ink(s,0,len(s),4.8,{lo:.5,ta:0,tb:0}); }
  p.b(y9("36,-420,2.8 43,-370,2.8 43,-300,2.8 51,-210,2.8 57,-130,2.8 63,-70,2.6"),BRASS,1,.4); p.b(y9("-15,-420,2.8 -21,-370,2.8 -31,-300,2.8 -35,-220,2.8 -41,-150,2.8 -53,-90,2.6"),BRASS,1,.4); for(const y of [-344,-318,-292]) { p.dot(-34+(y+344)*-.08,y,4.4,4.4,K); p.dot(-33.2+(y+344)*-.08,y-.8,3,3,BRASS); }
  p.b("-68,-390,2.4 -52,-399,2.8 -34,-404,2.4",BRASS,1,.4); p.e();
}
function captainCollar(b){ const p=b.p; p.g('high-collar'); const K2="28,-420 44,-436c 54,-422 52,-398 42,-370 30,-352 26,-372 30,-396", K1="-26,-438c -40,-430 -52,-408 -52,-384 -38,-360 -14,-342 0,-346 -4,-372 -14,-404"; p.flat(K2,R,false); p.clip(K2); p.rim(K2,8); p.rim(K2,4,K); p.e(); p.b("28,-420,2.6 44,-436,2.8c 54,-422,3 52,-398,3 42,-370,2.8 30,-352,2.4",BRASS,1,.3); p.flat(K1,NAVY,false); p.clip(K1); p.flat("-30,-432 -18,-404 -8,-374 -4,-350 -12,-352 -24,-376 -34,-406",PLANE,false); p.rim(K1,7,K); p.e(); p.ink(K1,1,6,4.4,{lo:.55}); p.b("-26,-438,2.6 -14,-404,3 -4,-372,3 1,-346,2.6",BRASS,1,.3); p.e(); }
const CHALK=CLOTH.chalk;
function jacketBody(b){
  const p=b.p; p.g('suit-jacket'); const pin=(x0,x1)=>q=>{ for(let x=x0;x<x1;x+=9) q.b([[x,-404,.7],[x+(x<10?-3:3),-300,.9],[x+(x<10?-6:7),-196,.7]],mix(CHALK,[T,.7]),1,.3); };
  front(p,"34,-410 56,-402 70,-382 67,-330 59,-284 64,-236 68,-200c 46,-190 24,-196c 22,-240 18,-290c 26,-340 36,-380",CHALK,{dark:0,more:pin(20,72)}); front(p,"-16,-410 -54,-402 -70,-382 -65,-330 -56,-284 -64,-236 -70,-196c -30,-184 8,-188 22,-198c 24,-240 20,-288c 6,-330 -10,-380",CHALK,{folds:"-50,-300,.8 -32,-286,3.6 -8,-284,.8|16,-286,.8 -4,-276,3 -22,-262,.8",more:pin(-70,22)});
  p.b("-56,-236,2 -38,-230,4 -20,-232,1.6|-56,-228,1 -38,-222,1.6 -21,-224,.8|44,-234,1.4 56,-232,3 66,-236,1.2"); for(const y of [-282,-252]){ p.dot(16,y,4,4,K); p.dot(16.8,y-.8,2.2,2.2,mix(CHALK,[T,.6])); } turned(b,()=>{ p.flat("46,-352c 58,-356c 58,-342 52,-346 48,-341c",W); p.b("44,-342,1 52,-342,2.4 60,-346,1"); },{at:52,to:-47}); p.e();
}
function jacketCollar(b){ const p=b.p; p.g('lapels'); lapel(p,"36,-418 50,-408 50,-394 62,-384c 50,-346 20,-288c 24,-330 32,-372 32,-398",CHALK,4,8); lapel(p,"-18,-420 -36,-408 -38,-392 -52,-380c -36,-344 -8,-308 19,-286c 14,-322 -4,-362 -10,-398",CHALK,4.4,13,5); p.b("50,-394,1.2 42,-392,2 36,-396,.8|-38,-392,1.4 -28,-388,2.4 -16,-394,.8"); p.e(); }
const CAPE=CLOTH.cape;
function cloakBack(b){ const p=b.p, s="-50,-390 -96,-240 -120,-110 -130,-44c -60,-24 60,-24 124,-46c 112,-120 90,-250 60,-390"; p.g('cloak-inside'); p.flat(s,mix(R,[K,.45])); p.clip(s); p.rim(s,40); p.black("-60,-390 60,-390 70,-200 60,-60 20,-40 -30,-40 -60,-120"); p.e(); p.ink(s,1,6,4.6,{lo:.5}); p.e(); }
function cloakBody(b){
  const p=b.p; if(b.f.seat){ p.g('cloak'); front(p,"26,-404 58,-398 80,-374 88,-330 84,-286 76,-256 58,-236c 52,-290 46,-330 38,-352 20,-392",CAPE,{dark:0,folds:"66,-360,1 76,-310,4.4 70,-262,1.6|46,-330,.8 60,-290,3.6 62,-250,1.4"}); front(p,"4,-404 -44,-398 -76,-374 -88,-330 -88,-286 -80,-236c -26,-236c -20,-290 -8,-344 14,-392",CAPE,{dots:34,dark:12,folds:"-56,-350,1 -70,-300,5.6 -70,-246,2.2|-34,-340,1 -46,-290,5.4 -50,-240,2"}); p.e(); return; } p.g('cloak'); front(p,"26,-404 58,-398 80,-372 94,-300 104,-210 116,-120 124,-50c 96,-36 66,-40c 62,-140 54,-250 38,-340 20,-392",CAPE,{dark:0,folds:"72,-340,1 82,-220,5 92,-46,2.2|48,-300,1 66,-180,4.4 78,-44,2"}); front(p,"4,-404 -44,-398 -74,-372 -92,-300 -104,-210 -120,-110 -132,-44c -90,-26 -44,-28 -18,-36c -16,-140 -8,-250 2,-330 14,-392",CAPE,{dots:36,dark:14,folds:"-56,-350,1 -74,-220,6.4 -96,-36,2.6|-34,-340,1 -46,-200,6.4 -60,-30,2.6|-14,-320,1 -26,-190,5 -32,-34,2.2"}); p.b("-16,-60,.8 -13,-160,2 -5,-260,2 4,-340,1|64,-62,.8 58,-160,2 48,-260,2 34,-340,1",mix(P,[S,.8]),1,.4); p.e();
}
function cloakCollar(b){ const p=b.p; p.g('hood'); lapel(p,"30,-414 54,-412 74,-394 70,-372 46,-366 22,-374c 26,-394",CAPE,4.2,10); lapel(p,"-14,-418 -44,-416 -72,-396 -78,-370 -52,-354 -16,-358 18,-372c 10,-392 -2,-402",CAPE,4.8,18,7); p.b("-60,-384,.8 -34,-372,3.6 2,-376,1|62,-392,.8 50,-382,2.8 34,-380,.8"); p.dot(19,-370,7.6,7.6,K); p.dot(20,-371,5.4,5.4,BRASS); p.dot(20,-371,2,2,K); p.e(); }

// ---------------------------------------------------------------- in the hand. up: held before the chest (local to the wrist). down: hangs from the fist. the rest stand or are tucked
const sheet=(p,s,ink,o=9,w=3)=>{ p.flat(s,ink,false); p.clip(s); p.rim(s,o); p.e(); p.ink(s,0,len(s),w,{lo:.6,ta:0,tb:0}); };
export const HELD={
  phone:{at:'up',f(p){ sheet(p,"2,-31c 21,-36c 31,10c 12,15c",K,0,3); p.b("5,-28,.8 14,10,1.8",mix(K,[T,.7]),1,.3); p.dot(9,-26,2.6,2.6,STEEL); p.dot(9.4,-26,1.3,1.3,K); p.dot(15,-27.6,1.7,1.7,STEEL); }},
  cup:{at:'up',f(p){ const C="1,-27c 33,-30c 28,22c 7,23c"; sheet(p,C,W,11); p.clip(C); p.flat("0,-14c 36,-17c 34,8c 0,10c",SAND,false); p.rim(C,11); p.b("1,-14,1.4 34,-17,1.8|3,9,1.4 31,7,1.8"); p.e(); p.ink(C,0,4,3,{lo:.6,ta:0,tb:0}); sheet(p,"-2,-33c 35,-36c 35.6,-28c -1,-25c",W,5,2.8); }},
  mug:{at:'up',f(p){ const M="5,-25c 37,-29.6c 39,9c 11,14c", TIN=mix(STEEL,[P,.28]); sheet(p,M,TIN,11,3.2); p.clip(M); p.b("7,-13,1.2 38,-17.6,1.6|9,3,1.2 39,-1.4,1.6"); p.b("30,-24,.6 32,-8,2.2 32.6,4,.6",mix(STEEL,[W,.8]),1,.3); p.e(); const R_="5,-25 12,-29.6 24,-31.6 34,-31.4 37,-29.4 31,-25 18,-22.6 8,-22.8"; p.flat(R_,mix(K,[R,.24]),false); p.ink(R_,0,8,2.6,{lo:.7,ta:0,tb:0}); p.b("16,-37,.5 13,-43,1.8 18,-49,2 15,-56,.5|26,-39,.5 24,-45,1.6 28.6,-51,1.8 26,-57,.5",mix(P,[K,.30]),1,.4); }},
  letter:{at:'up',f(p){ const L="-8,-46c 30,-54c 41,8c 4,16c"; sheet(p,L,W,8); p.b("0,-38,.5 26,-43.6,1.6|2,-30,.5 27,-35.4,1.6|3,-22,.5 24,-26.4,1.6|5,-13,.5 30,-18.4,1.6"); p.b("-3,-15,.6 18,-19,1.2 36,-23,.6",mix(P,[K,.35]),1,.3); }},
  case:{at:'up',f(p){ const LID="-7,-66c 27,-73c 34,-40c 0,-33c", TRAY="0,-33c 34,-40c 42,6c 8,13c", LT=mix(STEEL,[P,.5]); sheet(p,LID,LT,7,3.2); p.b("0,-60,.6 22,-64.6,1.4 28,-41,.6|2,-54,.5 20,-57.6,1.1|3.4,-48,.5 21,-51.6,1.1",mix(STEEL,[K,.35]),1,.3); sheet(p,TRAY,STEEL,6,3.2); const IN="4,-30c 32,-35.6c 38,2c 10,8c"; p.flat(IN,mix(K,[T,.4])); p.clip(IN); for(let k=0;k<6;k++){ const x=5+k*4.7, y=-29.4-k*.96; p.b([[x,y+1,3.6,true],[x+6,y+36,3.6,true]],W,1,.2); } p.b("4,-14,3 37,-20.6,3",mix(P,[S,1],[R,.3]),1,.3); p.e(); }},
  lamp:{at:'up',hand:'fist',turn:-Math.PI/2,f(p){ sheet(p,"-20,-1c 26,-5c 27,8c -20,12c",STEEL,6); p.b("-16,3,.6 0,1,1.6 22,-1,.6",mix(STEEL,[W,.7]),1,.3); sheet(p,"25,-9c 41,-15c 43,17c 27,12c",mix(STEEL,[K,.3]),7); sheet(p,"40,-15c 46,-9 47,10 42.6,17c",W,0,2.6); }},
  bag:{at:'down',f(p){ p.b("-15,30,3 -14,10,3.4 0,1,3.6 14,10,3.4 16,30,3",LEATHER,1.3,.3); p.b("-18,30,1.4 -17,9,1.6 0,-2,1.8 17,9,1.6 19,30,1.4"); const B="-36,31c -28,24 28,24 37,31c 44,84c 0,90 -43,84c"; sheet(p,B,LEATHER,16,4.2); p.clip(B); p.rim(B,6,K); p.b("-40,50,1 0,56,3 42,50,1"); p.b("-34,36,.6 0,31,1.6 33,36,.6",mix(LEATHER,[S,.6]),1,.3); p.e(); p.dot(0,55,5,5,K); p.dot(.6,54.4,3.4,3.4,BRASS); }},
  lantern:{at:'down',f(p){ p.b("-13,33,2.4 -12,14,2.6 0,3,2.8 12,14,2.6 13,33,2.4"); sheet(p,"-15,40c -11,30 0,25 11,30 15,40c",mix(K,[T,.4]),5,3.2); const G="-14,40c 14,40c 17,70c -17,70c"; p.flat(G,mix(P,[S,.9]),false); p.flat("-5,66 -6,56 0,46 6,56 5,66",W,false); p.ink(G,0,4,3,{lo:.7,ta:0,tb:0}); p.b("-6,41,1.6 -7,69,1.8|6,41,1.4 7,69,1.6"); sheet(p,"-19,70c 19,70c 21,79c -21,79c",mix(K,[T,.4]),6,3.2); p.b("-26,46,1.2 -34,42,.4|-27,58,1.4 -37,59,.4|26,46,1.2 34,42,.4|27,58,1.4 37,59,.4",mix(P,[S,1],[R,.2]),1,.3); }},
  file:{at:'under',f(p0,b){ const p=Object.create(p0); if(b.f.arms.cape) p.w=(x,y)=>p0.w(x+24,y); sheet(p,"-46,-318c 20,-306c 12,-222c -52,-232c",W,0,2.6); sheet(p,"-50,-312c 14,-300c 6,-216c -57,-226c",mix(P,[S,1],[R,.10],[K,.10]),14,3.8); p.b("-52,-296,1.4 -20,-289,2.6 11,-284,1.4",R,1,.3); p.b("-16,-311,.8 -22,-262,1.2 -26,-222,.8",R,1,.3); }},
  staff:{at:'pole',f(p,b){ const s=b.f.hs, x=b.f.arms.far.T[0], st=[[x-6*s,3,8],[x-1*s,-200*s,9],[x-4*s,-380*s,9.4],[x+4*s,-470*s,11],[x-1*s,-502*s,12]]; p.b(st,K,1.25,.8); p.b(st,LEATHER,.72,.8); p.b(st.slice(1,4).map(q=>[q[0]+1.6,q[1],q[2]*.2]),mix(LEATHER,[S,.6]),1,.8); }},
  cane:{at:'stick',f(p,b,side){ const s=b.f.hs, [x,y]=b.f.arms[side||'near'].T, a=x+2*s, st=[[a,y+8*s,6],[a+2*s,(y+0)*.5,6],[a+5*s,1,5.4]], C=mix(P,[S,1],[R,.36],[K,.36]); p.b(st,K,1.35,.3); p.b(st,C,.72,.3); p.b([[a+5*s-.6,-9*s,8],[a+5*s,1.6,8]],K,1,.2); const h=[[a-15*s,y+6*s,7],[a-10*s,y-1*s,8],[a,y-2.6*s,8.4],[a+2*s,y+10*s,7]]; p.b(h,K,1.3,.2); p.b(h,C,.7,.2); }},
  crutches:{at:'crutches',f(p,b,side){ const s=b.f.hs, A=b.f.arms[side], [x,y]=A.T, a=x+(side==='near'?-3:3)*s, dx=(side==='near'?-10:9)*s, up=[lerp(A.E[0],A.T[0],.12),lerp(A.E[1],A.T[1],.12)], st=[[up[0],up[1],5,true],[a,y+6*s,6,true],[a+dx*.5,(y+6*s)*.5,6,true],[a+dx,2,5.4,true]]; p.b(st,K,1.45,.2); p.b(st,STEEL,.8,.2); p.b([[a-11*s,y+7*s,8],[a+11*s,y+7*s,8]],K,1.1,.2); p.b([[a+dx-1,-8*s,9],[a+dx,2.4,10]],K,1,.2); },over(p,b,side){ const s=b.f.hs, A=b.f.arms[side], t=.2, c=[lerp(A.E[0],A.T[0],t),lerp(A.E[1],A.T[1],t)], r=17*b.f.arm; p.b([[c[0]-r,c[1]-3*s,5],[c[0],c[1]+4*s,7],[c[0]+r,c[1]-1*s,5]],K,1.2,.2); p.b([[c[0]-r,c[1]-3*s,5],[c[0],c[1]+4*s,7],[c[0]+r,c[1]-1*s,5]],STEEL,.62,.2); }}
};
export const COATS={wool:{under:'blouse',tail:{ink:WOOL,hang:.5,over:.7},body:woolBody,collar:woolCollar,sleeve:{ink:WOOL,r:[19,18,17,16.4,14],kind:'coat',cuff:'turn',trim:WOOL2}},parka:{under:'scrubs',tail:{ink:RED,hang:0,over:.42},back:parkaBack,body:parkaBody,collar:parkaCollar,sleeve:{ink:RED,r:[21,20.4,19.4,18.6,14.6],kind:'coat',cuff:'turn',trim:FLEECE}},
  captain:{under:'linen',tail:{ink:NAVY,hang:.62,over:.46,trim:BRASS},back:captainBack,body:captainBody,collar:captainCollar,sleeve:{ink:NAVY,r:[18.4,17,16,15.4,13],kind:'coat',cuff:'turn',trim:R}},jacket:{under:'tie',tail:{ink:CHALK,hang:0,over:.24},body:jacketBody,collar:jacketCollar,sleeve:{ink:CHALK,r:[18,16.8,15.6,14.6,12],kind:'coat',cuff:''}},cloak:{under:'tunic',tail:{ink:CAPE,hang:.7,over:.5},back:cloakBack,body:cloakBody,collar:cloakCollar,cape:true},
trench:{under:'tie',tail:{ink:SAND,hang:.5,over:.66},body:trenchBody,pocketArms:trenchArms,collar:trenchCollar,sleeve:{ink:SAND,r:[19,18,17,16,13.6],kind:'coat',cuff:'strap'}}};

// ---------------------------------------------------------------- poses from other files: {arms(f,A,t), legs(f,t), chair, hem, lean}. See notes.md
export const POSES={};
/** worn on the body over whatever somebody has on: {behind(b), under(b) over the top and below the coat, body(b) over the coat, front(b), arm(q,J,b,which,o), glove:{base}}. Rows in WEAR.extras */
export const WORN={};
/** for files in more/: the tools the wardrobe is cut with */
export const CUT={own,gone,turned,palmOf,skirtSeat,leg,len,fmt,lerp,limb,ride,FOLDS,cloth,flesh,local,HANDS,hand,feet,torso,panel,front,lapel,collarFlaps,belt,sheet,lap,tail,rolled,stump,trousersSeat:C_,NEAR,FAR,JN,JF,LN,LF,legs,crotch,bars,rail,wheel,wheelRing,BARE,SKINLEG,IRON,SHINE};
