// face-eyes.js: eight more kinds of eyes, five more brows (LEAD)
import {K,mix,at,parse} from '../pieces.js';
const EYE_KINDS={
  crinkled:{up:-1.6,low:-4.6,y:.4,crinkle:1,drop:2},sunken:{up:-.4,low:1.6,y:.2,sunk:1,tired:1,brow:1},upturned:{up:1.8,low:-.6,y:.4,tilt:8.5},downturned:{up:-.4,low:.8,y:.4,tilt:-7.5,brow:-1},
  sharp:{up:-1.4,low:-3.2,y:.25,tilt:6,wing:1,size:.9,brow:2},sleepy:{up:-7.2,low:1,y:.1,lid:1,tilt:-2.5,tired:1,gaze:[-1,3],brow:-4},glassy:{up:3.6,low:1.8,y:.3,wet:1,size:1.08,brow:-2},blind:{up:.4,low:0,y:.4,cloud:1,gaze:[-1,-1]}
};
// a brow turns and arches with the mood: the same rule as in pieces.js
const turn=(st,a,b,i,o,c)=>parse(st).map(n=>{ const t=Math.max(-.2,Math.min(1.2,(n[0]-a)/(b-a))); return [n[0],n[1]+(o*(1-t)+i*t)-c*4*Math.max(0,t*(1-t)),n[2],n[3]]; });
const near=(p,st,h,i,o,a)=>{ const q=turn(st,-20,52,i,o,a); p.black(q); if(!h.black) p.flat(q.map(v=>[v[0]*.94+1,v[1]*.94-1.6]),h.base,false); }, far=(p,st,h,i,o,a)=>{ const q=turn(st,103,73,i,o,a); p.black(q); if(!h.black) p.flat(q.map(v=>[88+(v[0]-88)*.86,v[1]*.94-1.6]),h.base,false); };
const hairs=(p,st,A,B,i,o,a,c,k=1)=>{ for(const s of st.split('|')) p.b(turn(s,A,B,i,o,a),c,k); };
function bushy(pn,pf,h,i=0,o=0,a=0){
  near(pn,"55,-5 51,-21 34,-33 8,-34 -14,-27 -29,-11 -12,-12 6,-12 24,-11 42,-8",h,i,o,a); far(pf,"71,-8 78,-26 92,-29 107,-11 96,-12 84,-10",h,i,o,a);
  hairs(pn,"48,-18,3 52,-30,.5|38,-26,3 40,-40,.5|26,-30,3 25,-43,.5|13,-31,3 9,-43,.5|0,-30,3 -7,-40,.5|-12,-25,3 -22,-32,.5|-20,-17,2.8 -34,-20,.5",-20,52,i,o,a,K); hairs(pf,"80,-22,2.4 80,-34,.5|90,-26,2.4 94,-37,.5|99,-20,2.2 107,-27,.5",103,73,i,o,a,K);
  hairs(pn,"44,-14,2 34,-25,.5|30,-17,2 20,-29,.5|16,-18,2 5,-29,.5|1,-18,2 -10,-25,.5|-12,-16,1.8 -23,-18,.5",-20,52,i,o,a,h.light); hairs(pf,"83,-16,1.8 90,-25,.5|94,-17,1.6 101,-20,.5",103,73,i,o,a,h.light);
}
function none(pn,pf,h,i=0,o=0,a=0){ hairs(pn,"-10,-15,.4 14,-22,1.7 40,-17,.4",-20,52,i,o,a,K); hairs(pf,"77,-17,.4 88,-22,1.4 99,-14,.4",103,73,i,o,a,K); }
function scarred(pn,pf,h,i=0,o=0,a=0,sk){
  near(pn,"4,-25 2,-15 -3,-14 -21,-10 -16,-16 -8,-22",h,i,o,a); near(pn,"53,-6 46,-19 26,-27 15,-26.5 12,-16 18,-17 36,-12",h,i,o,a); far(pf,"73,-10 80,-22 93,-23 103,-10 93,-14 82,-13",h,i,o,a);
  hairs(pn,"14,-38,.6 9,-22,3.4 3,-6,.6",-20,52,i,o,a,sk?sk.scar:K); hairs(pn,"17,-36,.4 12.6,-22,1.5 7,-6,.4|7,-28,.4 12,-26,1.2|5,-14,.4 10,-13,1.2",-20,52,i,o,a,K); hairs(pn,"43,-14,2.2 31,-21,.6|-4,-17,2 -13,-18,.5",-20,52,i,o,a,h.light);
}
function joined(pn,pf,h,i=0,o=0,a=0){
  near(pn,"76,-9 70,-17 58,-19 45,-22 26,-29 2,-27 -21,-11 -3,-14 17,-17 36,-13 52,-9 64,-10",h,i,o,a); far(pf,"70,-10 79,-23 93,-25 104,-11 93,-14 82,-13",h,i,o,a);
  hairs(pn,"52,-18,2.2 55,-27,.4|60,-17,2.2 62,-26,.4|67,-16,2 71,-24,.4|44,-20,2.2 45,-30,.4",-20,52,i,o,a,K); hairs(pn,"62,-13,2 55,-17,.5|46,-14,2.2 34,-22,.6|27,-19,2.2 12,-24,.6|9,-18,2 -6,-19,.6",-20,52,i,o,a,h.light); hairs(pf,"83,-15,1.8 91,-20,.5",103,73,i,o,a,h.light);
}
function worried(pn,pf,h,i=0,o=0,a=0){ near(pn,"52,-29 45,-33 28,-30 7,-21 -15,-8 -25,1 -8,-6 11,-13 29,-20 44,-23",h,i,o,a); far(pf,"71,-28 79,-32 91,-22 104,-6 93,-13 82,-21",h,i,o,a); hairs(pn,"59,-18,.5 57,-27,2.4 60,-34,.5",-20,52,i,o,a,K); }
const B=f=>at('square',f,'bno','bni','bfi','bfo');
export const FACE={EYE_KINDS,BROWS:{bushy:B(bushy),none:B(none),scarred:B(scarred),joined:B(joined),worried:B(worried)}};
export const KIT={
  eyes:[{id:'crinkled',name:'Crinkled',roll:{w:1,m:1.4}},{id:'sunken',name:'Sunken',roll:{m:1}},{id:'upturned',name:'Upturned',roll:{w:3,m:1,k:1}},{id:'downturned',name:'Downturned',roll:{w:1,m:1.6,k:1}},{id:'sharp',name:'Sharp',roll:{w:1.4}},{id:'sleepy',name:'Sleepy',roll:{w:.6,m:1}},{id:'glassy',name:'Glassy'},{id:'blind',name:'Blind'}],
  brows:[{id:'bushy',name:'Bushy',roll:{m:1.6,o:1},grown:true},{id:'none',name:'None'},{id:'scarred',name:'Scarred',roll:{m:.5}},{id:'joined',name:'Joined',roll:{m:.7,w:.4}},{id:'worried',name:'Worried',roll:{w:.6,m:.8}}]
};
