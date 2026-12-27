// more/beards-drawing.js: HAIR, The Drawing Room: two kinds of whiskers with a bare chin. On the square head: ear lobe at -78,54, jaw from -68,103 over 38,161 to 95,108 (the ways of LEAD's face-beards.js)
//   sidewhiskers short ones brushed forward on the cheek (about 1810) · dundreary long ones, combed out to both sides (about 1865)
import {K,mix,at,len,parse} from '../pieces.js'; import {even,flow,strands} from './hair-kit.js';
const body=(p,M,h,{black,tone,from=0,to=null,w=6}={})=>{ p.flat(M,h.base,!h.black); if(!h.black){ p.clip(M); if(tone) p.tone(tone); if(black) p.black(black); p.e(); } p.ink(M,from,to===null?len(M):to,w,{lo:.5}); };
const tufts=(p,h,s)=>{ for(const q of s.split('|')) p.b(q,K,h.black?1:.62); };

function sidewhiskers(p,sk,h,st){ if(st!=='mass') return; p.g('beard');
  const M="-66,-12 -52,-4 -48,18 -40,38 -24,52 -4,60 12,70c -2,76 6,86c -14,88 -10,98c -34,96 -56,86 -72,64 -80,34 -78,4"; tufts(p,h,"-6,62,6 10,66,4.4 22,68,.5|-4,80,6 10,84,4.4 20,88,.5|-18,94,5.6 -4,100,4 4,104,.5");
  body(p,M,h,{tone:"-94,-14 -62,-10 -62,24 -52,50 -28,74 -20,96 -60,96 -94,60",black:"-94,-14 -68,-8 -70,26 -62,52 -40,80 -30,98 -70,92 -94,60",from:5,to:15});
  const F=flow("-58,-6 -56,14 -48,38 -30,54 0,66","-66,-4 -66,22 -58,46 -38,64 -4,80","-74,0 -75,30 -66,58 -46,80 -14,92"); if(!h.black) strands(p,F,".4:.04-.94 1:.02-.96 1.6:.05-.94",h.dark,3); if(h.black) strands(p,F,".3:.30-.78 1.25:.34-.80",h.light,2.2); else strands(p,F,".16:.18-.84 .7:.12-.80 1.3:.24-.88",h.light,3.6); p.feather("-48,14 -40,36 -24,51 -6,60",14,-8,11,4.2); p.e(); }

function dundreary(p,sk,h,st){ if(st!=='mass') return; p.g('beard');
  // the far one stands out beyond the cheek
  const Q="98,44 108,60 118,86 128,120c 118,124 126,158c 112,152 112,178c 96,158 88,132 90,104 94,74"; body(p,Q,h,{tone:"86,70 104,70 110,110 104,150 116,190 80,190",w:5}); const G=flow("104,60 112,90 120,124","99,70 106,110 118,154","95,84 98,124 108,168"); if(!h.black) strands(p,G,".5:.04-.9 1.4:.04-.92",h.dark,2.8); strands(p,G,h.black?".6:.2-.7":".1:.2-.8 .95:.16-.8",h.light,h.black?2:3);
  const M="-66,-12 -51,-2 -46,22 -36,44 -20,62 -6,86 0,118 -2,152c -14,150 -12,190c -28,182 -34,222c -52,200 -66,232c -76,200 -96,218c -94,180 -112,176c -98,140 -92,100 -86,60 -80,20"; tufts(p,h,"-4,140,6 4,158,4.4 6,172,.5|-20,178,6 -16,198,4.4 -20,214,.5|-94,170,6 -110,188,4.4 -122,196,.5");
  body(p,M,h,{tone:"-100,-14 -62,-10 -60,30 -46,70 -36,120 -44,170 -40,226 -70,236 -120,200 -100,100",black:"-100,-14 -68,-8 -68,30 -62,80 -66,130 -76,180 -70,236 -120,210 -104,100",from:7,to:23});
  const F=flow("-56,-4 -50,28 -30,60 -14,96 -8,146","-62,0 -60,40 -44,82 -30,128 -20,186","-68,2 -70,50 -60,100 -52,150 -46,212","-75,4 -80,60 -80,120 -88,204"); if(!h.black) strands(p,F,".45:.04-.95 1.05:.03-.96 1.6:.05-.95 2.2:.05-.95 2.7:.08-.94",h.dark,3.6); if(h.black) strands(p,F,".3:.20-.72 1.3:.26-.84 2.2:.36-.80",h.light,2.6); else strands(p,F,".16:.14-.86 .74:.10-.84 1.3:.16-.88 1.9:.24-.86 2.5:.4-.9",h.light,4.2); p.feather("-46,18 -38,40 -22,60 -8,82",15,-9,13,4.6); p.e(); }

export const FACE={BEARDS:{sidewhiskers:at('square',sidewhiskers),dundreary:at('square',dundreary)}};
// no roll: the dice of the older worlds leave them alone; in The Drawing Room deal-drawing.js deals them
export const KIT={beard:[{id:'sidewhiskers',name:'Side Whiskers',grown:true,world:'drawing',roll:{}},{id:'dundreary',name:'Long Side Whiskers',grown:true,world:'drawing',roll:{}}]};
/** the years a thing was worn or used, for the dice (deal-drawing.js) */
const YEARS={sidewhiskers:[1800,1850],dundreary:[1855,1885]}; for(const l of Object.values(KIT)) for(const r of l) r.years=YEARS[r.id];
