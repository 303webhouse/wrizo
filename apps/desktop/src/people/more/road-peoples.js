// more/road-peoples.js: the peoples of The Road (LEAD): elf, dwarf, orc, goblin, faun, giant, sea folk, and a half of each. who.people = 'elf', nothing else: her own head, hair, eyes, years and weight stay hers, and become those of an elf.
// A people is not a mask over a face. It says how far it moves the bones of ANY head (head: its own middle one, from: the human one it was drawn from, keeps: how much of the difference between two heads stays), and what ears, colour, teeth, horns and measures it brings.
// Nobody here is a joke or a monster: each of them may be the one the story follows.
import {K,R,S,T,P,W,V,U,G,BRASS,mix,at,on,len,parse,skinOf} from '../pieces.js';
// 29 outline points and 19 seats, in the order of HEADS and SEATS in pieces.js. These heads are homes for what is drawn on them; they stand in no list
const HEADS={
  elf_:"84,-70 89,-46 84,-20 86,-4 95,12 93,30 85,52 78,74 73,96 69,119 62,140 52,152 40,152 21,142 -6,121 -34,96 -57,73 -71,53 -84,48 -99,44 -115,12 -125,-32 -119,-82 -93,-129 -49,-157 2,-163 45,-152 75,-126 85,-97",
  dwarf_:"108,-50 118,-27 109,-5 112,9 125,24 126,46 121,68 118,90 118,112 115,134 103,153 81,165 44,167 2,163 -44,153 -83,136 -102,109 -104,77 -107,58 -121,47 -140,16 -150,-24 -141,-68 -109,-106 -55,-128 6,-133 58,-125 92,-104 106,-78",
  orc_:"97,-52 113,-32 102,-7 104,7 115,24 113,45 111,68 115,92 122,117 122,143 109,166 78,178 36,179 -8,174 -52,160 -87,138 -105,108 -101,74 -100,56 -114,46 -132,14 -143,-26 -135,-66 -104,-101 -54,-122 2,-127 50,-119 82,-100 95,-76",
  goblin_:"97,-44 106,-20 98,2 100,14 112,28 110,46 100,65 90,84 81,103 71,122 59,137 47,144 35,142 16,130 -12,111 -42,91 -66,72 -84,57 -98,50 -112,42 -130,12 -140,-22 -131,-62 -101,-95 -53,-115 2,-120 48,-113 82,-95 96,-70",
  faun_:"92,-70 97,-44 93,-18 95,-3 102,13 100,33 93,55 87,76 83,97 78,118 69,135 57,145 43,145 24,136 -2,116 -31,93 -56,72 -71,53 -86,49 -103,44 -120,12 -130,-31 -124,-80 -97,-126 -51,-154 3,-160 49,-150 80,-126 91,-98",
  sea_:"90,-62 94,-40 92,-18 93,-2 99,16 100,36 96,57 91,77 86,96 79,114 69,127 56,135 39,136 16,131 -12,120 -42,103 -64,80 -75,56 -88,50 -103,44 -119,12 -129,-32 -124,-84 -98,-132 -52,-162 2,-169 48,-158 79,-131 90,-97",
  giant_:"97,-68 112,-42 97,-14 100,0 114,18 115,42 112,68 112,96 115,124 113,152 101,176 74,190 34,192 -6,186 -48,171 -82,148 -100,115 -99,78 -98,58 -112,47 -128,14 -138,-28 -131,-80 -102,-126 -54,-154 4,-160 52,-149 82,-124 95,-96"
};
const SEATS={
  elf_:"-10,6 41,11 71,10.5 91,5 -24,-18 50,-10 68,-12 98,-21 69,-10 78,64 97,52 53,55 37,104 70,100 85,103 -70,-16 -75,50 50,-104 -22,-84",
  dwarf_:"-12,15 40,15 82,15 103,14 -28,-1 54,0 79,-4 115,-3 80,-3 92,77 120,63 57,67 28,113 80,108 106,111 -82,-12 -92,60 58,-82 -30,-62",
  orc_:"-1,14 38,14 80,14 96,13 -20,1 54,5 78,0 118,0 80,1 88,70 110,57 50,62 30,114 80,108 108,111 -80,-12 -88,56 50,-76 -26,-60",
  goblin_:"-20,14 38,18 74,18 99,13 -32,-8 50,2 72,-1 108,-9 72,0 86,74 126,68 52,61 20,100 64,100 84,96 -80,-14 -84,50 50,-72 -28,-54",
  faun_:"-12,8 38,10 78,10 97,8 -24,-14 52,-12 74,-15 102,-15 75,-12 82,66 102,56 52,56 37,98 71,94 86,97 -71,-14 -77,49 54,-103 -23,-81",
  sea_:"-18,6 40,9 72,8.5 96,5 -26,-20 48,-18 68,-19 100,-21 70,-4 80,56 94,46 54,49 30,93 70,89 87,91 -70,-12 -76,50 50,-104 -24,-82",
  giant_:"-3,10 37,10 79,10 95,9 -20,-6 52,-5 76,-9 110,-8 77,-8 88,72 112,58 55,61 34,118 77,113 104,116 -74,-14 -82,56 53,-100 -25,-78"
};

// ---------------------------------------------------------------- what only this head has
function elf(p,sk,w){ if((w.old||0)<.12) return; p.g('years'); p.b("-30,34,.4 -10,40,2 8,44,.5|-26,42,.4 -12,47,1.6 2,50,.4"); p.e(); }
function dwarf(p,sk){ p.g('brow'); p.b("-34,-14,.6 -8,-20,4 24,-20,4.6 56,-18,3.6 72,-16,.8"); p.b("-40,36,.6 -16,46,3.4 8,50,.8|96,40,.5 106,46,2.6 116,46,.5"); p.b("60,146,.6 62,155,3 60,163,.8"); p.e(); }
function orc(p,sk){ p.g('brow'); p.tone("-26,-12 20,-22 66,-20 94,-20 100,-13 92,-4 58,-2 20,0 -14,4"); p.b("-34,-10,.8 -8,-20,5.4 26,-22,6 58,-17,5 72,-14,1|76,-16,.8 96,-23,5 116,-22,1.4"); p.b("64,-8,.5 66,-18,3 64,-30,.6|74,-8,.5 75,-17,2.6 76,-26,.5"); p.b("16,134,.6 40,142,3.8 74,141,3.4 96,134,.8"); p.b("-46,44,.6 -20,52,3.6 6,54,.8|-62,100,.6 -46,118,4 -24,132,1.2"); p.e(); }
function goblin(p,sk){ p.g('folds'); p.b("-40,34,.5 -22,42,3 0,44,.6|-38,44,.5 -24,52,2.6 -8,54,.5"); p.b("56,-14,.4 60,-6,2.6 60,2,.5|66,-14,.4 67,-7,2.2 67,-1,.4"); p.b("-14,-34,.4 20,-42,2.6 56,-36,.6|-6,-46,.4 24,-52,2.2 54,-47,.5"); p.b("40,132,.5 46,126,2.6 54,132,.6"); p.e(); }
function faun(p,sk){ p.g('nose-bridge'); p.b("58,-18,.4 62,-8,2.4 63,4,.5"); p.b("66,68,.4 67,76,2.2 66,84,.5"); p.e(); }
function giant(p,sk){ p.g('brow'); p.b("-34,-16,.8 -6,-26,5 26,-27,5.4 58,-23,4.4 72,-19,.8|78,-22,.6 94,-28,4 108,-27,.8"); p.b("-44,40,.6 -18,50,3.6 8,53,.8|-48,56,.5 -26,64,3 -4,66,.6"); p.b("60,160,.6 62,172,3.6 60,184,.8|-66,112,.6 -46,132,4 -20,150,1"); p.e(); }

// ---------------------------------------------------------------- ears
const ear=(E,{inner,tone,lines,w=5.4,rim})=>({...at('square',(p,sk)=>{ p.g('ear'); p.flat(E,sk.base); p.clip(E); if(sk.full&&rim) p.flat(rim,sk.light,false); p.tone(tone); p.e(); p.black(inner); p.ink(E,0,len(E)-2,w,{lo:.5}); p.b(lines); p.e(); }),over:true});
const EARS={
  longear:ear("-70,-14 -80,-29 -100,-44 -134,-70 -186,-112c -164,-66 -142,-28 -118,8 -100,34 -86,52 -75,50 -69,30",{tone:"-60,-10 -96,-30 -140,-66 -190,-114 -160,-52 -120,14 -96,46 -70,60",inner:"-80,-6 -88,-12 -104,-24 -122,-38 -110,-18 -98,2 -90,22 -83,30 -78,18 -77,4",lines:"-80,-17,1 -96,-28,3.2 -122,-46,2.6 -152,-74,.6|-72,42,.6 -82,40,2.6 -90,28,.6",rim:"-84,-32 -100,-44 -134,-70 -180,-108 -150,-74 -118,-46 -96,-28"}),
  halfear:ear("-70,-14 -80,-28 -96,-38 -116,-52 -139,-70c -130,-38 -116,-4 -104,24 -94,44 -83,55 -74,50 -69,30",{tone:"-62,-6 -92,-14 -116,-32 -142,-74 -132,-30 -112,14 -96,46 -70,60",inner:"-81,-6 -89,-6 -97,-13 -104,-19 -99,-2 -93,14 -87,28 -79,25 -80,13 -76,4",lines:"-80,-16,1 -93,-24,3 -108,-34,2 -122,-50,.6|-72,42,.6 -82,41,2.4 -89,29,.6",rim:"-84,-30 -97,-39 -116,-52 -136,-66 -122,-50 -107,-37 -93,-25"}),
  goatear:ear("-70,-16 -84,-26 -104,-24 -134,-6 -164,22 -176,40c -150,38 -124,34 -104,28 -88,22 -76,12 -69,2",{tone:"-66,4 -90,14 -130,26 -180,42 -150,48 -90,40 -60,20",inner:"-82,-10 -98,-10 -120,4 -144,24 -124,22 -104,16 -88,8 -80,0",lines:"-76,-16,1 -98,-18,3 -124,-6,2.4 -148,14,.6"}),
  widear:ear("-70,-16 -84,-36 -112,-54 -152,-64 -204,-60c -186,-38 -170,-14 -150,8 -124,30 -100,46 -84,54 -74,48 -69,28",{tone:"-64,-6 -100,-20 -150,-34 -206,-62 -170,0 -120,40 -80,60",inner:"-82,-10 -98,-22 -124,-32 -154,-38 -138,-18 -116,4 -98,22 -86,32 -80,22 -79,6",lines:"-80,-22,1 -102,-38,3.4 -136,-49,3 -178,-54,.8|-98,38,.6 -112,28,2.4 -128,16,.6|-88,-2,.5 -106,-8,2.4 -126,-14,.5",w:5.8}),
  droopear:ear("-70,-14 -84,-24 -106,-22 -132,-4 -150,28 -160,72c -140,62 -120,52 -106,42 -92,46 -80,46 -72,30",{tone:"-60,-10 -96,-14 -130,6 -166,76 -120,60 -80,60",inner:"-81,-6 -94,-8 -112,2 -130,26 -140,50 -120,38 -102,26 -88,26 -79,18 -77,4",lines:"-79,-16,1 -100,-15,3.2 -124,2,2.6 -140,26,.6|-74,40,.6 -86,38,2.4 -94,30,.6"}),
  notchear:ear("-70,-14 -80,-30 -98,-40 -128,-62c -122,-42 -128,-34c -112,-28 -110,-8 -106,12 -98,34 -88,52 -76,52 -69,30",{tone:"-60,-90 -140,-90 -120,60 -60,60",inner:"-81,-6 -89,-2 -96,2 -96,16 -88,32 -79,27 -80,14 -76,4",lines:"-79,-17,1 -92,-27,3.2 -108,-42,.8",w:6})
};

/** a fan of a fin: long ribs, skin between them */
function fan(p,sk){ const E="-70,-18 -88,-34 -110,-70c -118,-58 -148,-66c -142,-46 -174,-34c -154,-20 -176,8c -150,14 -156,44c -130,38 -116,58c -100,44 -84,50 -74,44 -68,22", lino=p.hand==='lino', c=lino?sk.base:mix(sk.base,[T,.30],[K,.10]); p.g('ear'); p.flat(E,c); p.clip(E); if(!lino) p.rim(E,18); p.flat("-66,-20 -84,-26 -96,-8 -96,16 -88,34 -72,46 -60,40",sk.base,false); p.e(); p.black("-80,-6 -88,2 -90,16 -84,28 -77,24 -78,12 -75,4"); p.ink(E,0,14,lino?6.4:5.6,{lo:.6}); p.b("-88,-20,4 -100,-42,3.2 -109,-66,.6|-92,-14,4 -118,-38,3.2 -145,-63,.6|-95,-4,4 -132,-20,3.2 -170,-33,.6|-96,6,4 -132,6,3.2 -171,8,.6|-94,16,4 -122,28,3.2 -152,42,.6|-90,26,3.6 -102,40,2.8 -114,54,.6"); p.b("-79,-18,1 -90,-14,3.2 -95,2,3.4 -91,24,1"); p.e(); }
EARS.fanear={...at('square',fan),over:true};

// ---------------------------------------------------------------- colour: every skin of ours has its own shade in every people, so that an orc too may be light or dark
const NB={base:1,light:2,glow:2,lipu:1,lipl:1,scar:2}, NU={base:1,light:1,glow:2,lipu:0,lipl:1,scar:2,veil:3};
const OURS=/^(pale|young|old|rose|fair|olive|tan|bronze|brown|umber|deep|dark)$/;
const HOW={pale:.86,fair:.90,young:.84,old:.84,rose:.78,olive:.66,tan:.54,bronze:.44,brown:.40,umber:.26,deep:.16,dark:.06};      // how light each of ours is
/** tint(name, ink, how much of it): this people's colour, as light or as dark as the skin she chose, with a little of that skin left in it. A skin that is nobody's of ours (Moss, Sea Green ...) stays as she chose it */
export const tint=(name,ink,a)=>(id,SK)=>{ if(!OURS.test(id)) return id; const n=name+'.'+id; if(!SK[n]){ const s=SK[id], l=HOW[id], hue=v=>v>=.5?mix(ink,[P,(v-.5)*1.24]):mix(ink,[K,(.5-v)*1.36]), m=(q,v)=>mix(q,[hue(v),a]), up=s.full?.22:.17; SK[n]={...s,...skinOf(m(s.base,l),m(s.light,l+up),m(s.glow,l+up*1.7),mix(m(s.lipu,l),[R,.20],[K,.14]),mix(m(s.lipl,l),[R,.26])),full:s.full,deep:s.deep,noir:s.full?NU:NB}; } return n; };
const GREEN=mix(G,[T,.30]), MOSSY=mix(G,[S,.42]), DEEPSEA=mix(T,[U,.34]), STONE=mix(P,[K,.42],[V,.12]);
const c_=mix(G,[T,.16],[K,.20]), l_=mix(T,[P,.36],[K,.32]), q_=mix(P,[K,.30],[V,.10]), o_=mix(P,[T,.14],[V,.10]);
/** a skin that is one people's own: its colour, how much paper in the light, how much ink in the lips */
const own=(c,{light=.26,glow=.46,lip=[R,.26],dark=.36,noir=NB,...more}={})=>({...skinOf(c,mix(c,[P,light]),mix(c,[P,glow]),mix(c,[K,dark],[R,.12]),mix(c,lip,[K,.05])),noir,...more});
const SKINS={
  dusk:own(mix(V,[K,.38],[T,.12]),{light:.20,glow:.40}),
  amberskin:own(mix(S,[R,.16],[P,.10]),{light:.34,glow:.52,noir:undefined}),
  clay:own(mix(R,[S,.44],[K,.14]),{light:.22,glow:.40,lip:[R,.40]}),
  coal:own(mix(K,[P,.24],[R,.06]),{light:.24,glow:.42,noir:NU}),
  rust:own(mix(R,[G,.44],[K,.22]),{light:.22,glow:.40}),
  ochre:own(mix(S,[G,.40],[K,.06]),{light:.30,glow:.48}),
  frost:own(mix(P,[U,.30],[T,.10]),{light:.42,glow:.62,noir:undefined}),
  foam:own(mix(T,[P,.54],[U,.10]),{light:.36,glow:.56}),
  abyss:own(mix(U,[K,.42],[T,.14]),{light:.22,glow:.40}),
  coral:own(mix(R,[P,.48],[S,.10]),{light:.34,glow:.54,lip:[R,.40]}),
  jade:own(mix(T,[G,.52]),{light:.28,glow:.48}),
  moonlight:skinOf(o_,mix(P,[W,.7]),mix(P,[W,.9]),mix(o_,[V,.40],[K,.10]),mix(o_,[V,.26],[R,.12])),
  fern:{...skinOf(c_,mix(G,[P,.26]),mix(G,[P,.44]),mix(c_,[K,.36],[R,.14]),mix(c_,[R,.32],[K,.06])),noir:NB},
  slate:{...skinOf(l_,mix(T,[P,.50],[K,.12]),mix(T,[P,.60]),mix(l_,[K,.34]),mix(l_,[R,.20],[K,.06])),noir:NB},
  stone:{...skinOf(q_,mix(P,[K,.12]),mix(P,[K,.05]),mix(q_,[K,.30],[R,.10]),mix(q_,[R,.22])),noir:NB}
};

// ---------------------------------------------------------------- gills, scales, small horns
const MARINE=o=>/^(half)?sea$/.test(((o||{}).w||{}).people||'');
// on somebody who is not of the sea they are the thing one sees first: the side of the neck comes out of the shadow, and in it are three slits like brackets
const SLITS=[[-58,141],[-37,146],[-16,151]], COVER="-72,150 -62,137 -44,134 -20,139 4,146 12,158 14,178 10,196 -8,207 -34,204 -56,194 -68,174c";
function slits(p,sk,st,o,cut){ p.g('gills'); const lip=mix(sk.light,[R,.10],[W,.14]), deep=mix(R,[K,.58]); p.flat(COVER,sk.base,false); for(const [x,y] of SLITS){ const at=(d,k)=>[[x+16+d,y,.7],[x+5+d,y+11,4.6*k],[x+d,y+24,7*k],[x+4+d,y+38,5.4*k],[x+17+d,y+50,.7]]; if(!cut) p.b(at(4.6,.62),lip,1,.3); p.b(at(0,1),K,1,.3); if(!cut) p.b(at(.7,.3),deep,1,.2); } p.e(); }
function gills(p,sk,st,o){ if(!MARINE(o)) return slits(p,sk,st,o); p.g('gills'); const c=sk.full?sk.light:sk.base; for(const s of ["-84,104,.6 -70,120,4.4 -50,130,4 -30,132,.8","-84,124,.6 -70,140,4.6 -48,150,4.2 -26,152,.8","-82,145,.6 -68,160,4.4 -47,169,4 -26,171,.8"]) p.b(s,c); p.e(); }
const SC=[[-34,-64],[-22,-72],[-44,-52],[-30,-50],[-40,-38],[-52,-34],[-46,-22],[-56,-14],[-44,30],[-34,40],[-46,46],[-24,50],[-36,58],[-22,66],[-8,58],[92,34],[88,46],[80,58],[20,-86],[34,-92],[48,-90],[62,-86],[27,-78],[42,-82],[56,-78]];
// the same for the scales: roof tiles, green as the sea, from the hair at the temple over the cheekbone, and some at the side of the neck. [x, y, size], the lower ones first
const TILES={lines:[[13,68,5],[0,68,6.4],[-15,64,8],[-31,60,9.4],[-46,54,9],[-7,55,7],[-23,50,9],[-39,44,10],[-54,37,9],[-14,38,6.4],[-31,32,8.8],[-47,26,10],[-61,18,8.4],[-37,14,7.4],[-53,8,9.4],[-65,0,8],[-44,-3,7.6],[-57,-10,9],[-47,-20,8.4],[-60,-28,8],[-49,-37,9],[-36,-34,6.6],[-43,-54,9],[-29,-52,7.4],[-35,-70,8.8],[-20,-68,7.4],[-9,-82,7],[-24,-84,8]],
  neck:[[-40,210,6.4],[-34,197,7.4],[-49,195,7.4],[-42,183,8.4],[-28,185,7.6],[-56,180,8],[-50,167,9],[-35,170,9],[-20,173,7.8],[-65,164,8],[-59,151,8.8],[-44,154,9.2],[-28,158,8.8],[-13,162,7.6]]};
const SEA=[mix(T,[P,.50]),mix(T,[P,.30]),mix(T,[P,.40],[G,.24])], SHINE=mix(P,[T,.16]);
const shield=(x,y,s,f=1)=>[[-s,-s*.72],[-s*.94,s*.16],[-s*.5,s*.72],[0,s],[s*.5,s*.72],[s*.94,s*.16],[s,-s*.72]].map(([a,b])=>[x+a*f,y+b*f,NaN,false]);
const under=(st,o)=>st==='neck'&&!!(o&&o.has&&o.has('gills'));      // where the gills are, there are no scales
function tiles(p,sk,st,o){ if(under(st,o)) return; p.g('scales'); TILES[st].forEach(([x,y,s],i)=>{ p.flat(shield(x,y,s),SEA[(i*5)%3],false); p.b([[x-s,y-s*.7,.9],[x-s*.86,y+s*.34,2.6],[x,y+s,3.2],[x+s*.86,y+s*.34,2.6],[x+s,y-s*.7,.9]],K,1,.3); if(s>7) p.b([[x-s*.56,y+s*.02,.6],[x-s*.24,y+s*.48,1.9],[x+s*.26,y+s*.5,.6]],SHINE,1,.2); }); p.e(); }
// cut in wood a scale is a black tile with its color let into it: a small field of color with a line around it would close up to black
const tilesCut=(p,sk,st,o)=>{ if(MARINE(o)) return scales(p,sk,st,o); if(under(st,o)) return; p.g('scales'); for(const [x,y,s] of TILES[st]) p.black(shield(x,y+1,s*1.12)); TILES[st].forEach(([x,y,s],i)=>{ if(s<6) return; p.b([[x-s*.62,y-s*.5,s*.16],[x-s*.2,y-s*.02,s*.86],[x+s*.24,y+s*.12,s*.84],[x+s*.6,y-s*.36,s*.16]],SEA[(i*5)%3],1,.4); }); p.e(); };
function scales(p,sk,st,o){ if(!MARINE(o)) return tiles(p,sk,st,o); if(st==='neck') return; p.g('scales'); for(const [x,y] of SC) p.b([[x-6,y-2,.8],[x-3,y+4,2.4],[x+3,y+4,2.4],[x+6,y-2,.8]],mix(sk.base,[K,.44]),1,.3); p.e(); }
function smallhorns(p,sk,st,o){
  if(st==='roots'){ p.g('horn-roots'); p.b("-22,-112,3 -16,-126,6 -12,-136,.6|-8,-114,3 -3,-128,6 -2,-138,.6|34,-120,3 38,-133,6 38,-143,.6|46,-118,3 49,-132,5.4 47,-142,.6",o.h.base); p.e(); return; }
  p.g('small-horns'); const c=mix(P,[S,.40],[K,.34]), hi=mix(P,[S,.24],[K,.06]);
  for(const [H,l] of [["30,-118 26,-138 28,-160 40,-177 57,-181c 53,-170 52,-156 53,-140 53,-120","33,-132,1.2 42,-135,2.4 52,-133,1|32,-146,1.2 42,-149,2.4 52,-146,1|36,-161,1 45,-162,2 53,-158,.8"],["-26,-110 -36,-132 -36,-158 -24,-179 -4,-187c -7,-174 -8,-158 -4,-138 -1,-114","-33,-125,1.2 -18,-131,2.6 -4,-128,1|-37,-142,1.2 -22,-147,2.6 -7,-143,1|-34,-160,1 -20,-163,2.4 -8,-158,.8"]]){ p.flat(H,c); p.clip(H); p.rim(H,12); p.flat(parse(H).map(q=>[q[0]+14,q[1]-3,NaN,q[3]]),hi,false); p.e(); p.b(l); p.ink(H,0,len(H),6,{lo:.5,ta:0,tb:0}); } p.e(); }

/** a thing that grows out of a line and gets thinner: x,y,width ... -> its outline, pointed at the end */
function tube(L){ const P_=[], n=L.length, cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t); for(let i=0;i<n-1;i++) for(let j=0;j<4;j++){ const q=k=>L[Math.max(0,Math.min(n-1,i+k))], t=j/4; P_.push([0,1,2].map(c=>cr(q(-1)[c],q(0)[c],q(1)[c],q(2)[c],t))); } P_.push(L[n-1]); const A=[], B=[], m=P_.length; P_.forEach((q,i)=>{ const a=P_[Math.max(0,i-1)], b=P_[Math.min(m-1,i+1)], x=b[0]-a[0], y=b[1]-a[1], d=Math.hypot(x,y)||1, w=q[2]/2, c=i===0||i===m-1; A.push([q[0]-y/d*w,q[1]+x/d*w,NaN,c]); if(i<m-1) B.push([q[0]+y/d*w,q[1]-x/d*w,NaN,c]); }); const O=A.concat(B.reverse()); O.mid=P_; return O; }
const HORN=mix(P,[S,.44],[K,.30]), HORN_=mix(P,[S,.24],[K,.05]);
/** one horn: ridges across it, more of them where it is thick */
function horn(p,L,{c=HORN,hi=HORN_,every=2}={}){ const O=tube(L), M=O.mid; p.g('horn'); p.flat(O,c); p.clip(O); p.rim(O,Math.max(5,L[0][2]*.30)); p.b(M.map((q,i)=>[q[0]+q[2]*.20,q[1]-q[2]*.20,Math.min(4.4,q[2]*.20)*(i===0||i===M.length-1?.2:1)]),hi,1,.4); p.e(); for(let i=1;i<M.length-3;i+=every){ const q=M[i], a=M[i-1], b=M[i+1], x=b[0]-a[0], y=b[1]-a[1], d=Math.hypot(x,y)||1, w=q[2]*.48, k=q[2]*.12; p.b([[q[0]-y/d*w,q[1]+x/d*w,.9],[q[0]+x/d*k,q[1]+y/d*k,Math.min(3.6,1.4+q[2]*.07)],[q[0]+y/d*w,q[1]-x/d*w,.9]]); } p.ink(O,0,O.length,6.4,{lo:.5,ta:0,tb:0}); p.e(); }
/** hair that lies against the root of a horn. x: where the roots stand */
const roots=(p,o,l)=>{ p.g('horn-roots'); for(const [x,y,w] of l) for(const t of [-.8,-.3,.2,.7]) p.b([[x+t*w-2,y+6,2.6],[x+t*w*.9,y-7,5.6],[x+t*w*.7,y-17,.6]],o.h.base); p.e(); };
function ramhorns(p,sk,st,o){ if(st==='roots') return roots(p,o,[[0,-116,17],[46,-124,12]]);
  horn(p,[[48,-128,25],[64,-154,27],[90,-160,24],[110,-142,20],[114,-116,14],[104,-98,3]],{every:2}); horn(p,[[2,-120,34],[-12,-154,37],[-50,-178,36],[-98,-166,33],[-130,-126,29],[-134,-78,25],[-112,-42,20],[-80,-36,15],[-64,-54,10],[-74,-72,2]],{every:2}); }
function longhorns(p,sk,st,o){ if(st==='roots') return roots(p,o,[[-6,-118,15],[44,-126,11]]);
  horn(p,[[46,-122,22],[40,-148,22],[20,-168,20],[-12,-180,15],[-46,-184,9],[-76,-179,2]]); horn(p,[[-6,-114,30],[-22,-144,30],[-54,-166,27],[-96,-176,22],[-138,-174,14],[-172,-160,2]]); }
function brokenhorn(p,sk,st,o){ if(st==='roots') return roots(p,o,[[-10,-114,14],[43,-122,10]]);
  horn(p,[[42,-122,23],[38,-150,21],[46,-174,14],[62,-184,2]]); const H="-26,-110 -36,-132 -39,-154c -30,-149c -25,-161c -17,-150c -8,-157c -4,-138 -1,-114"; p.g('stump'); p.flat(H,HORN); p.clip(H); p.rim(H,10); p.e(); p.b("-33,-126,1.2 -18,-131,2.6 -4,-128,1|-37,-142,1.2 -22,-147,2.6 -7,-143,1"); p.b("-34,-151,.6 -28,-158,2 -20,-154,.5",HORN_); p.ink(H,0,len(H),6,{lo:.5,ta:0,tb:0}); p.e(); }
const IVORY=mix(W,[S,.16]), BONE_=mix(P,[S,.40],[K,.38]);
const tusk=(p,s,l)=>{ p.flat(s,IVORY); p.clip(s); p.rim(s,5); p.e(); p.ink(s,0,len(s),4.6,{lo:.6,ta:0,tb:0}); if(l) p.b(l,BONE_,1,.4); }, LIP="34,112,.8 44,117,4 56,112,1", FAR="84,107 80,100 86,92 92,80 95,66c 102,80 102,94 96,104 90,109", NEAR="40,110 30,104 26,90 30,74 36,62c 38,76 42,88 52,98 56,106 50,112";
function shorttusks(p){ p.g('tusks'); tusk(p,"41,110 33,104 31,94 35,81c 40,90 46,97 53,102 55,108 49,112"); tusk(p,"85,107 82,101 87,94 92,84c 97,93 97,100 93,105 89,108"); p.b(LIP); p.e(); }
function brokentusk(p){ p.g('tusks'); tusk(p,"40,110 30,104 26,93 27,84c 33,88c 37,81c 42,90 52,98 56,106 50,112","33,98,.6 34,92,1.8 34,88,.5"); tusk(p,FAR,"94,92,.5 96,84,1.6 96,76,.5"); p.b(LIP); p.e(); }
function ringedtusks(p){ p.g('tusks'); tusk(p,NEAR,"36,78,.6 36,72,1.8 36,68,.4"); tusk(p,FAR,"96,80,.5 96,75,1.6 96,71,.4"); for(const [s,l] of [["26,95 27,85 34,86 45,90 48,97 35,97","30,91,.6 36,90,1.8 43,93,.5"],["84,96 88,89 95,88 102,89 101,96 92,97","89,93,.5 94,91,1.6 99,92,.4"]]){ p.flat(s,BRASS); p.ink(s,0,len(s),3.4,{lo:.8,ta:0,tb:0}); p.b(l,mix(BRASS,[W,.6]),1,.3); } p.b(LIP); p.e(); }
/** a fin along the crown, seen behind hair and head */
function crest(p,sk){ const E="70,-128 62,-160 56,-190c 34,-176 14,-212c -8,-188 -38,-214c -50,-184 -86,-200c -88,-168 -124,-170c -116,-138 -150,-128c -132,-104 -160,-80c -136,-64 -150,-34c -128,-34 -100,-40 0,-90", c=p.hand==='lino'?sk.base:mix(sk.base,[T,.30],[K,.10]); p.g('crest'); p.flat(E,c); p.clip(E); if(p.hand!=='lino') p.tone("-160,-30 -160,-90 -128,-120 -104,-146 -60,-166 -10,-172 40,-160 70,-140 70,-100 -100,-20"); p.e(); p.b("50,-140,4.4 54,-166,3.4 56,-186,.6|10,-150,4.6 12,-184,3.6 14,-207,.6|-28,-150,4.6 -34,-184,3.6 -38,-209,.6|-66,-138,4.6 -78,-172,3.6 -85,-195,.6|-96,-112,4.6 -112,-144,3.6 -122,-166,.6|-114,-82,4.6 -134,-106,3.6 -147,-126,.6|-122,-52,4.4 -142,-68,3.4 -157,-79,.6"); p.ink(E,0,16,6.2,{lo:.6,ta:0}); p.e(); }
function cheekfins(p,sk){ const E="-52,58 -72,50 -92,54 -122,56c -108,68 -128,86c -108,88 -112,112c -92,102 -84,124c -70,108 -56,96 -46,80", c=p.hand==='lino'?sk.base:mix(sk.base,[T,.30],[K,.10]); p.g('cheek-fins'); p.flat(E,c); p.clip(E); if(p.hand!=='lino') p.rim(E,14); p.e(); p.b("-60,64,4 -90,62,3 -118,58,.6|-62,72,4 -94,78,3 -124,86,.6|-60,80,4 -86,94,3 -109,109,.6|-56,86,3.6 -70,102,2.8 -83,120,.6"); p.ink(E,1,11,5.6,{lo:.6}); p.e(); }

// ---------------------------------------------------------------- the peoples. body: tall and wide against a human of the same height and weight, legs: how long for that height, head, hand, arm, leg: how thick or big
const WHOLE={
  elf:{head:'elf_',keeps:.62,traits:{neck:12,soft:1,clear:.55,less:.7,frame:.95},marks:at('elf_',elf),ears:['longear','halfear','droopear','pointed'],skins:['moonlight','amberskin','dusk'],body:{tall:1.05,wide:.95,legs:1.04,head:.97,hand:.97}},
  dwarf:{head:'dwarf_',keeps:.62,traits:{neck:-22,more:.7,plump:1,frame:1.14},marks:at('dwarf_',dwarf),skins:['clay','stone','coal'],body:{tall:.80,wide:1.02,legs:.80,head:1.0,hand:1.0,arm:1.14,leg:1.18}},
  orc:{head:'orc_',keeps:.55,traits:{neck:-26,more:.7,frame:1.14},marks:at('orc_',orc),ears:['notchear','pointed','halfear','torn'],skins:['fern','moss','slate','rust','ash'],skin:tint('orc',GREEN,.86),extras:['tusks'],body:{tall:1.07,wide:1.12,legs:.97,head:1.03,hand:1.14,arm:1.18,leg:1.10}},
  goblin:{head:'goblin_',keeps:.55,traits:{neck:22,less:.7,frame:.86},marks:at('goblin_',goblin),ears:['widear','longear','droopear','goatear'],skins:['ochre','moss','fern','rust'],skin:tint('goblin',MOSSY,.84),body:{tall:.64,wide:.72,legs:.86,head:.92,hand:.92,arm:.80,leg:.78}},
  faun:{head:'faun_',keeps:.70,traits:{neck:6,less:.8,frame:.97},marks:at('faun_',faun),ears:['goatear','droopear','pointed'],extras:['smallhorns'],body:{tall:.94,wide:.95,head:1.0}},
  sea:{head:'sea_',keeps:.60,traits:{neck:10,soft:1,clear:.5,less:.7,frame:.96},ears:['finned','fanear'],skins:['sea','foam','coral','abyss','blue'],skin:tint('sea',DEEPSEA,.84),extras:['gills','scales'],body:{tall:1.0,wide:.94,legs:1.03}},
  giant:{head:'giant_',keeps:.60,traits:{neck:-20,more:.8,frame:1.12},marks:at('giant_',giant),skins:['stone','frost','clay','coal'],skin:tint('giant',STONE,.42),body:{tall:1.34,wide:1.40,legs:1.02,head:1.16,hand:1.42,arm:1.44,leg:1.42}}
};
const HALF={elf:{k:.68,ears:['halfear','pointed']},dwarf:{},orc:{ears:['notchear','halfear','pointed','plain','large'],skin:tint('halforc',GREEN,.46),extras:['shorttusks']},goblin:{ears:['longear','pointed','widear'],skin:tint('halfgoblin',MOSSY,.44)},faun:{ears:['pointed','goatear'],extras:['smallhorns']},sea:{ears:['finned','fanear','pointed'],skin:tint('halfsea',DEEPSEA,.40),extras:['gills']},giant:{skin:tint('halfgiant',STONE,.21)}};
// ---------------------------------------------------------------- the dice: what is likely among them. w: a person as dealt; p(.3): three times in ten; one(...): one of these; l: w m k. Nobody of theirs is a type: each has its many exceptions
const LONG=['verylong','halfup','lowpony','twobraids','sidebraid','braids','locs','waves'], nohats=w=>{ w.extras=(w.extras||[]).filter(n=>!/^(hat|flatcap|tophat|cowboy|beret|beanie|ballcap|straw|bowler|bonnet|captaincap|pith|helm|witch|wizard|hood|hunter|hardhat|trilby)$/.test(n)); };
const TASTE={
  elf(w,{l,p,one}){ if(l==='m'&&w.beard&&p(.85)) w.beard=null; if(/^(bald|thin|receding|monk|crew|buzzed|shaved|mohawk|spikes|greatafro|mullet|wild|short|sidepart)$/.test(w.hair)&&p(.85)) w.hair=one(...LONG); if(w.age>.12&&p(.34)) w.hairInk=one('silver','white','blond','black','ash'); if(/^(bulbous|broad|flat|wide|frank|crooked)$/.test(w.nose)&&p(.75)) w.nose=one('straight','narrow','long'); if(p(.5)) w.eyes=one('smooth','upturned','lashes','narrow'); w.ear=p(.74)?'longear':w.age>.6&&p(.6)?'droopear':'halfear'; if(p(.22)) w.skin=one('moonlight','amberskin','dusk'); if(w.skin==='dusk'&&/^(white|silver|blond)$/.test(w.hairInk)) w.hairInk=one('black','auburn','ash'); if(p(.25)) w.iris=one('violet','green','gold','clear'); },
  dwarf(w,{l,p,one}){ if(l==='m'&&w.age>.2&&p(.86)) w.beard=one('full','braided','long','forked','curly','braided','full'); if(l==='w'&&p(.6)) w.hair=one('crownbraid','twobraids','braids','sidebraid','bun','set'); if(p(.7)) w.nose=one('bulbous','wide','broad','bumped','frank'); if(l==='m'&&p(.7)) w.brows=one('bushy','heavy','wild'); if(p(.4)) w.ear='large'; if(p(.3)) w.hairInk=one('brick','auburn','blond'); if(p(.16)) w.skin=one('clay','stone','coal'); if(w.weight<0) w.weight=-w.weight; },
  orc(w,{l,p,one}){ if(p(.62)) w.hair=l==='m'?one('topknot','mohawk','shaved','braids','undercut','locs','verylong','wild','bald'):one('topknot','braids','bun','verylong','undercut','sidebraid','locs','bob'); if(w.hair==='bald'&&w.age<.4) w.hair='shaved'; if(p(.7)) w.nose=one('flat','broad','wide','frank'); w.tusks=l==='k'?'none':l==='w'?one('shorttusks','shorttusks','tusks','ringedtusks'):one('tusks','tusks','shorttusks','ringedtusks','brokentusk'); if(p(.26)) w.skin=one('fern','moss','slate','rust','ash'); w.ear=p(.7)?'notchear':one('pointed','torn','halfear'); },
  goblin(w,{l,p,one}){ if(w.weight>0&&p(.8)) w.weight=-w.weight; if(p(.72)) w.nose=one('beak','long','hooked','bulbous','bumped'); if(p(.6)) w.eyes=one('open','wide','lashes','sharp'); w.ear=p(.76)?'widear':one('droopear','longear'); if(p(.3)&&!w.extras.includes('earrings')) w.extras=[...w.extras,'hoops']; if(p(.24)) w.skin=one('ochre','moss','fern','rust'); if(p(.3)) w.iris=one('gold','amber','red'); },
  faun(w,{l,p,one}){ if(p(.6)) w.hair=one('shortcurls','waves','crop','cowlick','bigcurls','shortlocs'); if(l==='m'&&w.age>.16&&p(.62)) w.beard=one('goatee','goatee','vandyke','soul','chinstrap'); w.horns=l==='k'?'smallhorns':one('smallhorns','smallhorns','longhorns','ramhorns','ramhorns','brokenhorn'); w.ear=p(.84)?'goatear':'droopear'; if(p(.3)&&!w.extras.includes('freckles')) w.extras=[...w.extras,'freckles']; if(p(.4)) w.iris=one('amber','gold','hazel'); nohats(w); },
  sea(w,{l,p,one}){ if(w.beard&&p(.8)) w.beard=null; if(w.age>.1&&p(.56)) w.hairInk=one('teal','teal','silver','violet','black','white'); if(p(.6)) w.brows=one('fine','none','arched'); if(p(.5)) w.eyes=one('lashes','open','heavy','smooth'); if(p(.5)) w.iris=one('violet','gold','clear','green'); w.ear=p(.6)?'finned':'fanear'; if(p(.28)){ w.fins='crest'; nohats(w); if(p(.6)) w.hair='shaved'; } else if(p(.2)) w.fins='cheekfins'; if(p(.42)) w.skin=one('sea','foam','coral','abyss','blue'); },
  giant(w,{l,p,one}){ if(l==='m'&&w.age>.2&&p(.6)) w.beard=one('full','long','wild','full'); if(p(.5)) w.nose=one('broad','wide','bulbous','straight','frank'); if(l==='m'&&p(.5)) w.brows=one('bushy','heavy'); if(p(.26)) w.skin=one('stone','frost','clay'); if(w.height!==undefined) w.height=Math.max(.35,w.height); }
};
TASTE.halfelf=(w,o)=>{ const b=w.beard; TASTE.elf(w,o); w.beard=b; w.ear='halfear'; w.skin=o.skin; };
TASTE.halforc=(w,o)=>{ TASTE.orc(w,o); if(o.l!=='k') w.tusks='shorttusks'; w.skin=o.skin; };
const PEOPLES={}, mid=(v,d=1)=>d+(v-d)*.5;
for(const n in WHOLE){ const w=WHOLE[n]; PEOPLES[n]={is:n,k:1,taste:TASTE[n],...w}; const t=w.traits, half={}; for(const q in t) half[q]=q==='neck'?t[q]/2:q==='frame'||q==='more'||q==='less'?mid(t[q]):t[q]; if(half.clear) half.clear*=.6; delete half.plump; PEOPLES['half'+n]={is:n,k:.5,head:w.head,skins:w.skins,keeps:.85,marks:w.marks,traits:half,body:Object.fromEntries(Object.entries(w.body).map(([q,v])=>[q,mid(v)])),...HALF[n],taste:TASTE['half'+n]||TASTE[n]}; }
const ofSea=w=>MARINE({w})?'s':'n';
export const FACE={HEADS,SEATS,PEOPLES,EARS,SKINS,EXTRAS:{gills:{...on(at('square',gills),'gills','neck'),args:ofSea},scales:{...on(at('square',scales),'scales','lines','neck'),args:w=>ofSea(w)+(w.extras.includes('gills')?'g':'')},smallhorns:on(at('square',smallhorns),'horns','horns','roots'),ramhorns:on(at('square',ramhorns),'horns','horns','roots'),longhorns:on(at('square',longhorns),'horns','horns','roots'),brokenhorn:on(at('square',brokenhorn),'horns','horns','roots'),
  shorttusks:on(at('square',shorttusks),'tusks','eyes'),brokentusk:on(at('square',brokentusk),'tusks','eyes'),ringedtusks:on(at('square',ringedtusks),'tusks','eyes'),crest:on(at('square',crest),'fins','back'),cheekfins:on(at('square',cheekfins),'fins','ears')}};
const r=(id,name,more)=>({id,name,world:'road',...more});
export const KIT={
  people:[['elf','Elf'],['dwarf','Dwarf'],['orc','Orc'],['goblin','Goblin'],['faun','Faun'],['giant','Giant'],['sea','Sea Folk'],['halfelf','Half-Elf'],['halforc','Half-Orc']].map(([id,name])=>r(id,name)),      // the halves of the others (halfdwarf halfgoblin halffaun halfsea halfgiant) are drawn too, but not offered
  ear:[r('longear','Long Pointed'),r('halfear','Short Pointed'),r('droopear','Drooping'),r('notchear','Notched'),r('widear','Wide'),r('goatear','Goat’s Ears'),r('fanear','Fan Fins')],
  skin:[r('moonlight','Moonlight'),r('amberskin','Amber'),r('dusk','Dusk'),r('clay','Clay'),r('stone','Stone'),r('coal','Coal'),r('frost','Frost'),r('fern','Fern'),r('slate','Slate'),r('rust','Rust'),r('ochre','Ochre'),r('foam','Foam'),r('coral','Coral'),r('abyss','Deep Water'),r('jade','Jade')],
  horns:[r('none','None'),r('smallhorns','Small Horns'),r('longhorns','Long Horns'),r('ramhorns','Ram’s Horns'),r('horns','Curved Horns'),r('antlers','Antlers'),r('brokenhorn','Broken Horn')],
  tusks:[r('none','None'),r('shorttusks','Short Tusks'),r('tusks','Long Tusks'),r('ringedtusks','Ringed Tusks'),r('brokentusk','Broken Tusk')],
  fins:[r('none','None'),r('crest','Crest'),r('cheekfins','Cheek Fins')],
  extras:[r('gills','Gills',{sort:'Not Human'}),r('scales','Scales',{sort:'Not Human'})]
};
export const HANDS={lino:{FACE:{EXTRAS:{scales:tilesCut,gills:(p,sk,st,o)=>MARINE(o)?gills(p,sk,st,o):slits(p,sk,st,o,true)}}}};      // a pale lip beside each slit became, cut in wood, a string of teeth
