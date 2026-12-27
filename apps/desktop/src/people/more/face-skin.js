// face-skin.js: more skins, more eyes, and what skin can carry (LEAD)
import {K,R,S,T,P,W,V,U,mix,at,on,skinOf} from '../pieces.js';
const f_=mix(P,[S,.26],[R,.10]), z_=mix(P,[S,1],[R,.44],[K,.28]), d_=mix(P,[S,1],[R,.50],[K,.52]), a_=mix(P,[T,.42],[K,.20]), m_=mix(S,[T,.62],[K,.16]), v_=mix(V,[P,.26]), b_=mix(U,[P,.30]);
const NB={base:1,light:2,glow:2,lipu:1,lipl:1,scar:2}, NU={base:1,light:1,glow:2,lipu:0,lipl:1,scar:2,veil:3};
const SKINS={
  fair:skinOf(f_,mix(f_,[W,.40]),mix(f_,[W,.40]),mix(f_,[R,.52],[K,.03]),mix(f_,[R,.40])),
  bronze:{...skinOf(z_,mix(P,[S,1],[R,.40],[K,.10]),mix(P,[S,1],[R,.30]),mix(z_,[R,.52],[K,.10]),mix(z_,[R,.46])),noir:NB,deepHair:true},
  deep:{...skinOf(d_,mix(P,[S,1],[R,.46],[K,.29]),mix(P,[S,1],[R,.36],[K,.10]),mix(d_,[R,.44],[K,.04]),mix(P,[S,1],[R,.60],[K,.30])),full:true,noir:NU,deepHair:true},
  ash:{...skinOf(a_,mix(P,[T,.24],[K,.08]),mix(P,[T,.12]),mix(a_,[V,.34],[K,.20]),mix(a_,[V,.30])),noir:NB},
  moss:{...skinOf(m_,mix(S,[T,.42],[P,.20]),mix(S,[T,.26],[P,.34]),mix(m_,[K,.34],[R,.16]),mix(m_,[R,.24],[K,.10])),noir:NB},
  violet:{...skinOf(v_,mix(V,[P,.50]),mix(V,[P,.68]),mix(V,[K,.30],[R,.20]),mix(V,[R,.34],[P,.10])),noir:NB},
  blue:{...skinOf(b_,mix(U,[P,.54]),mix(U,[P,.72]),mix(U,[K,.34],[V,.30]),mix(U,[V,.50],[P,.10])),noir:NB}
};
const IRIS={blue:U,green:mix(T,[S,.34],[K,.10]),hazel:mix(S,[K,.34],[T,.22]),gold:mix(S,[R,.10],[P,.10]),violet:mix(V,[P,.06]),red:mix(R,[P,.04])};
const dark=(sk,a=.34,b=.12)=>mix(sk.base,[R,a],[K,b]);
/** freckles: thick over the nose, thinner on the cheeks, none in the same place twice */
const FR=[[58,22],[67,30],[74,20],[62,38],[50,30],[44,38],[52,46],[36,32],[29,42],[38,49],[21,37],[24,51],[13,44],[14,33],[5,40],[6,51],[31,60],[17,61],[-4,46],[-9,38],[4,62],[47,57],[90,26],[94,36],[88,40],[97,45],[91,52],[84,31],[79,40],[40,-30],[52,-38],[26,-40],[60,-28],[14,-34],[-14,54],[-19,45],[-6,60]];
function freckles(p,sk,st,o){ p.g('freckles'); FR.forEach(([x,y],i)=>{ if(o.small&&i%2) return; const r=(o.small?2.7:1.9)*(i%3===0?1.15:i%3===1?.8:1); p.dot(x,y,r,r*.82,dark(sk,.42,sk.full?.30:.10)); }); p.e(); }
function mole(p,sk){ p.g('mole'); p.dot(26,84,3.6,3.3,mix(sk.base,[K,.72])); p.dot(27,83,1,.9,sk.light); p.e(); }
function birthmark(p,sk){ p.g('birthmark'); const c=mix(sk.base,[R,.50],[V,.10]), s="-62,-44 -40,-52 -18,-40 -10,-22 -16,-8 -26,2 -20,16 -2,26 10,38 6,54 -8,62 -12,78 -28,86 -38,74 -54,72 -58,54 -50,42 -60,30 -66,8 -72,-20"; p.flat(s,c,false); for(const [x,y,a,b] of [[14,66,6,5],[4,86,5,4],[-2,-34,5,4],[-16,98,6,4]]) p.dot(x,y,a,b,c); p.e(); }
/** vitiligo: skin without its colour, round the eyes, at the mouth, on the brow and the neck */
function vitiligo(p,sk,st){ const c=mix(sk.base,[P,sk.full?.70:.62],[R,.05]); p.g('vitiligo');
  if(st==='neck') for(const q of ["-60,182 -40,176 -24,190 -8,196 -2,212 -18,222 -36,214 -52,206","26,214 42,206 58,216 56,232 38,236"]) p.flat(q,c,false);
  else for(const q of ["-24,-14 -8,-26 12,-28 34,-26 50,-22 58,-8 56,10 48,24 30,32 10,34 -8,28 -22,18 -28,2","24,92 36,82 52,80 66,82 78,80 92,84 100,96 96,110 82,120 74,132 58,134 46,124 34,118 24,106","-10,-84 4,-94 22,-90 28,-78 18,-66 2,-66 -10,-72","66,-22 76,-32 90,-30 100,-18 96,-4 84,-2 72,-8","-44,62 -28,56 -18,66 -22,80 -36,86 -48,76","84,60 94,58 100,68 92,76 84,70"]) p.flat(q,c,false); p.e(); }
export const FACE={SKINS,IRIS,EXTRAS:{freckles:on(at('square',freckles),'freckles','lines'),mole:on(at('square',mole),'mole','lines'),birthmark:on(at('square',birthmark),'birthmark','ground'),vitiligo:on(at('square',vitiligo),'vitiligo','neck','ground')}};
export const KIT={
  skin:[{id:'fair',name:'Fair',roll:1},{id:'bronze',name:'Bronze',roll:1},{id:'deep',name:'Deep Brown',roll:1},{id:'ash',name:'Ash'},{id:'moss',name:'Moss'},{id:'violet',name:'Violet'},{id:'blue',name:'Blue'}],
  iris:[{id:'blue',name:'Blue',roll:2},{id:'green',name:'Green',roll:2},{id:'hazel',name:'Hazel',roll:2},{id:'gold',name:'Gold'},{id:'violet',name:'Violet'},{id:'red',name:'Red'}],
  extras:[{id:'freckles',name:'Freckles',sort:'Marks'},{id:'mole',name:'Mole',sort:'Marks'},{id:'birthmark',name:'Birthmark',sort:'Marks'},{id:'vitiligo',name:'Vitiligo',sort:'Marks'}]
};
