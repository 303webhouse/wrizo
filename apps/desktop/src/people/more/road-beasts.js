// more/road-beasts.js: people of The Road with the head of a beast (LEAD). Worn with dignity: a wolf who reads, an owl who judges. Hands, clothes and bearing are everybody's.
// who.people = 'wolf', nothing else. The fur (feathers, scales) takes the hair's color; age, weight, mood, the eyes' color and the shape of the head go on meaning what they mean. Not used: hair, beard, brows, nose, mouth, ears of ours.
import {K,R,S,T,P,W,V,U,G,mix,at,on,len,parse,skinOf} from '../pieces.js';
import {tint} from './road-peoples.js';
const HEADS={
  wolf_:"88,-66 96,-40 94,-14 100,2 112,14 118,34 124,52 132,66 138,80 132,94 118,104 96,112 70,118 40,128 4,136 -34,130 -66,112 -86,84 -92,54 -104,44 -120,14 -128,-26 -122,-72 -94,-112 -50,-132 2,-136 48,-130 78,-112 88,-88",
  owl_:"104,-66 116,-40 120,-14 122,6 122,26 118,46 110,66 98,84 84,98 70,108 56,114 40,118 22,118 2,116 -22,110 -48,100 -76,84 -98,62 -110,44 -122,24 -130,-4 -132,-36 -122,-78 -96,-112 -54,-132 0,-140 52,-134 84,-114 98,-90",
  fox_:"88,-62 96,-38 95,-14 100,2 110,14 116,32 120,48 128,62 134,76 128,90 112,100 90,108 66,112 38,120 4,124 -30,116 -60,100 -80,76 -88,52 -100,44 -116,14 -124,-26 -118,-70 -92,-108 -50,-126 2,-130 46,-124 76,-106 86,-84",
  cat_:"100,-64 110,-40 112,-14 113,4 112,24 108,44 104,62 100,80 92,96 80,109 66,118 52,123 38,126 16,127 -8,124 -36,115 -64,101 -88,80 -98,60 -110,44 -120,14 -124,-26 -116,-68 -92,-104 -50,-124 2,-130 50,-124 82,-106 96,-84",
  lizard_:"84,-58 100,-36 106,-16 118,0 134,14 150,30 158,46 156,62 148,78 136,92 114,102 92,108 70,112 38,118 6,124 -30,122 -62,106 -86,82 -98,52 -106,40 -114,12 -114,-24 -106,-60 -84,-86 -46,-100 2,-104 40,-98 64,-86 76,-72"
};
const SEATS={
  wolf_:"-8,-2 36,14 71,11 93,-1 -20,-22 40,-6 70,-8 98,-20 62,-4 128,40 158,44 118,58 50,102 110,92 142,82 -70,-90 -74,40 48,-116 -20,-100",
  owl_:"-16,4 36,8 74,8 106,4 -26,-24 48,-8 66,-8 112,-22 58,4 68,50 74,56 58,40 50,66 68,66 80,64 -78,-70 -84,40 48,-116 -20,-100",
  fox_:"-10,-6 38,15 71,12 95,-6 -20,-24 40,-8 70,-10 100,-24 62,-4 128,38 158,42 116,54 50,96 110,86 142,78 -72,-88 -74,40 48,-112 -20,-98",
  cat_:"-16,-4 38,16 71,14 103,-4 -24,-26 46,-10 66,-10 108,-26 66,2 76,56 88,50 58,52 42,86 74,84 98,84 -78,-86 -82,44 50,-112 -20,-98",
  lizard_:"-8,-4 36,4 80,-16 100,-18 -22,-24 46,-14 78,-30 104,-34 66,-10 136,34 156,46 120,50 60,78 110,76 146,68 -78,-30 -80,40 34,-92 -20,-94"
};
/** which sort of ink it is: a drawing is kept under this letter, because the marks are not mixed alike. f fair (patches are dark on it), g going gray, t two-tone (tan where another is pale) */
const kin=ink=>/^(white|blond|iron|silver|ash)$/.test(ink)?'f':ink==='pepper'?'g':ink==='two'?'t':'', TAN=mix(P,[S,.92],[K,.04]);
/** the fur's inks out of the hair's: on black fur black lines must still be seen */
const fur=(p,h,ink='')=>{ const lino=p.hand==='lino', q=kin(ink), g=q==='g'; return {base:h.black&&!lino?mix(K,[T,g?.30:.36],[P,g?.16:.05]):h.base,light:h.black?g?mix(P,[K,.44],[T,.10]):mix(K,[T,.66],[P,.10]):h.light,
  pale:q==='t'?TAN:lino?g?mix(P,[K,.40],[T,.12]):P:h.black?g?mix(P,[K,.08]):mix(P,[K,.34],[T,.10]):mix(h.light,[P,.66]),dark:h.black?K:mix(h.base,[K,.42]),line:h.black?mix(K,[T,.66],[P,.10]):K,patch:q==='f'?mix(R,[S,.34],[K,.34]):q==='t'?TAN:mix(h.light,[P,.66]),black:h.black,lino,fair:q==='f'}; };
/** hands, throat and whatever else is bare have the fur's color too: made once for every color of hair, and for every step of its graying */
// going gray is a dark fur with a gray muzzle, two-tone a black one with tan where another is pale
const coat=(id,SK,w,H)=>{ const n='fur.'+w.hairInk+(w.fade?'.'+w.fade.join('.'):''); if(!SK[n]){ const i=H[w.hairInk], old=q=>w.fade?mix(q,[H.iron.base,w.fade[0]],[H.white.base,w.fade[1]]):q, g=w.hairInk==='pepper', b=i.black&&!w.fade?mix(K,[T,.36],[P,g?.15:.05]):old(i.base), l=i.two?mix(old(i.two.base||i.two),[P,.16]):g?mix(old(i.light),[P,.34]):i.black&&!w.fade?mix(K,[T,.60],[P,.14]):mix(old(i.light),[P,.20]); SK[n]={...skinOf(b,mix(b,[l,.5]),l,mix(b,[K,.4]),mix(b,[R,.3])),noir:{base:1,light:2,glow:2,lipu:0,lipl:1,scar:2}}; } return n; };
const strokes=(p,s,c,k=1)=>p.b(s,c,k,.8);
/** an edge of tufts: every point a corner */
const tufts=s=>s.replace(/(\d)(?=\s|$)/g,'$1c');
const turn=(s,x,y,deg,dx=0,dy=0)=>{ const c=Math.cos(deg*Math.PI/180), q=Math.sin(deg*Math.PI/180); return parse(s).map(a=>[x+(a[0]-x)*c-(a[1]-y)*q+dx,y+(a[0]-x)*q+(a[1]-y)*c+dy,a[2],a[3]]); };

/** eyes that look at you: the lids are the mood's (up, low), the color is the one she chose. Each eye: outer corner, inner corner, how high and how low it opens, iris */
function eyes(p,eo,E){
  p.g('eyes'); for(const e of E){ if(eo.only&&eo.only!==e.side) continue;
    const [ax,ay]=e.out, [bx,by]=e.in, mx=(ax+bx)/2, my=(ay+by)/2, kid=1+.26*(eo.kid||0), up=Math.max(2.4,(e.h+eo.up*.95*e.s)*kid), lo=Math.max(.8,(e.l+Math.min(4,eo.low)*.55*e.s)*kid), R_=e.r*(1+.20*(eo.kid||0)), dx=bx-ax, dy=by-ay, g=Math.sign(dx);
    const P_=(t,v)=>[ax+dx*t,ay+dy*t+v], eye=[[ax,ay,NaN,true],[...P_(.22,-up*.78),NaN],[...P_(.50,-up),NaN],[...P_(.80,-up*.60),NaN],[bx,by,NaN,true],[...P_(.76,lo*.74),NaN],[...P_(.46,lo),NaN],[...P_(.18,lo*.58),NaN]], rim=eye.map(([x,y,n,c],i)=>[x+(i===0?-6*g:i===4?8*g:0),y+(i===0?-3:i===4?7:i<4?-4:2.8),n,c]);
    p.black(rim); p.clip(eye); p.flat(eye,mix(eo.iris,[P,.16]),false);
    const gx=mx+eo.gaze[0]*.8+e.gx, gy=my+eo.gaze[1]*.8-1.4+(up<6?1:0), q=R_*(.42+.10*(eo.kid||0))*(eo.size<1?.72:1); p.flat([[ax-9,ay-60,NaN,true],[bx+9,by-60,NaN,true],[...P_(1.1,-up*.42),NaN],[...P_(.8,-up*.62+3.4),NaN],[...P_(.5,-up+4.2),NaN],[...P_(.2,-up*.78+4),NaN],[ax-9*g,ay,NaN,true]],mix(eo.iris,[K,.62]),false);
    p.dot(gx,gy,R_,R_,mix(eo.iris,[K,.10])); p.dot(gx,gy,q,q*1.06,K); p.dot(gx+q*.6+1,gy-q*.8-1,Math.max(1.3,e.r*.17),Math.max(1.2,e.r*.15),W); p.e(); if(eo.wet&&e.side==='near') tear(p,ax+(bx-ax)*.62,(ay+by)/2+lo+5); }
  p.e();
}
/** a tear, under the near eye */
const tear=(p,x,y)=>{ const s=`${x},${y} ${x+6},${y+11} ${x+5},${y+19} ${x-1},${y+22} ${x-6},${y+17} ${x-4},${y+9}`; p.flat(s,mix(W,[T,.16]),false); p.ink(s,0,6,2.8,{lo:.6,ta:0,tb:0}); };
/** brows of fur: a light tuft over each eye and the dark ridge under it. They go where the mood wants the brows */
function brows(p,c,w,E){
  p.g('brows'); for(const e of E){ const b=e.side==='far'&&w.browFar||w.brow, g=Math.sign(e.in[0]-e.out[0]), k=.62*e.s, I=[e.in[0],e.in[1]+b[0]*k], O=[e.out[0],e.out[1]+b[1]*k], m=[(I[0]+O[0])/2,(I[1]+O[1])/2-(e.arch||6)+(b[2]||0)*.5], t=e.thick||10;
    if(e.pale!==false) p.flat([[O[0]+4*g,O[1]-3,NaN,true],[m[0]-6*g,m[1]-t*.86,NaN],[m[0]+7*g,m[1]-t,NaN],[I[0]-1*g,I[1]-t*.7,NaN],[I[0]+2*g,I[1]-1,NaN,true],[m[0]+4*g,m[1]-1,NaN]],c.pale,false);
    p.b([[O[0]-3*g,O[1]+2,.8],[m[0]-5*g,m[1]+1,4.4*e.s],[m[0]+9*g,m[1]+1.6,4.8*e.s],[I[0]+3*g,I[1]+2,1]],c.black&&!c.lino?mix(K,[T,.1]):K); }
  p.e();
}

// what a fur may show. Drawn on the head before eyes and muzzle; the same marks sit on a wolf, a fox and a cat
const STRIPES="44,-34,1 38,-58,7.4 40,-84,7 34,-108,1.4|58,-36,1 60,-60,7 58,-86,6.6 52,-110,1.4|28,-40,1 12,-56,7 2,-80,7 -4,-106,1.4|10,-46,1 -12,-58,6.4 -30,-76,6.4 -40,-98,1.4|74,-38,1 80,-58,6 80,-80,5.4 74,-102,1.2|-12,-46,1 -40,-52,5.6 -64,-64,5 -84,-82,1|-28,0,1 -54,-4,6.4 -82,-2,6 -112,6,1.2|-26,16,1 -52,20,6.4 -78,28,5.6 -106,42,1.2|-20,32,1 -42,42,5 -66,54,4.6 -90,70,1|106,-6,.8 110,2,3.4 115,8,.8|104,14,.8 110,22,3.4 116,28,.8";
const SPOTS=[[-8,-66,6],[16,-82,6],[42,-90,5.4],[66,-80,5],[-34,-70,6.4],[-60,-60,6],[4,-98,5],[-22,-92,5.4],[84,-64,4.6],[24,-56,4.6],[60,-56,4.4],[-44,-44,5.6],[-72,-34,6.4],[-50,-16,6],[-80,-8,6.6],[-56,10,6],[-86,20,6.4],[-60,34,6],[-96,-42,5.4],[-92,46,5.6],[-40,26,5],[104,-10,4]];
const dark_=c=>c.black&&!c.lino?mix(K,[T,.10]):K;
/** the same strokes, moved a little */
const parseAll=(t,dx,dy)=>t.split('|').map(o=>o.split(' ').map(q=>{ const [x,y,w]=q.split(','); return (+x+dx)+','+(+y+dy)+','+w; }).join(' ')).join('|');
const CALM="-20,-104 16,-112 40,-109 62,-102 82,-88 94,-68 98,-44 92,-30 72,-20 56,-10 36,-20 10,-34 -20,-36 -44,-22 -40,10 -30,28 -50,44 -70,60 -96,54 -108,40 -104,6 -104,-26 -96,-54 -76,-78 -48,-94";
function markings(p,c,kind,cut=true){                                // cut: in the linocut stripes and spots need quiet ground, fur that is not cut
  if(kind==='plain'||!kind) return; p.g('fur-marks'); const night=c.black&&c.lino, ink=night?P:dark_(c); if(c.lino&&!night&&(kind==='spotted'||kind==='striped'&&cut)){ p.flat(CALM,mix(c.base,[P,.06]),false); }
  if(kind==='striped') p.b(STRIPES,ink,night?.6:c.lino?1.15:1);
  if(kind==='spotted') for(const [x,y,r0] of SPOTS){ const r=r0*1.25; if(r>6.8){ p.b([[x-r*1.2,y+r*.3,1.4],[x-r*.7,y-r*.9,3.8],[x+r*.5,y-r*1.1,3.6],[x+r*1.3,y-r*.2,1.4]],ink,1,.8); p.b([[x-r*.9,y+r*.9,1.2],[x+r*.1,y+r*1.3,3.4],[x+r*1.1,y+r*.7,1.2]],ink,1,.8); } else p.dot(x,y,r*.9,r*.76,ink); }
  if(kind==='masked'){ const M="-62,2 -46,-22 -22,-38 8,-36 34,-22 54,-14 72,-20 92,-32 106,-24 108,-4 98,12 82,18 68,16 58,26 42,34 24,28 0,24 -26,26 -48,20"; p.flat(M,c.black?(c.lino?K:mix(K,[T,.12])):c.lino?K:mix(c.dark,[K,.46]),false); strokes(p,"-50,0,.6 -68,2,4 -84,10,.6|-42,14,.6 -58,22,4 -72,34,.6|-38,-24,.6 -56,-32,3.6 -72,-34,.6|8,-34,.6 4,-50,3.6 -4,-64,.6|94,-30,.6 102,-40,3 106,-50,.5",c.black&&!c.lino?mix(K,[T,.12]):K); }
  if(kind==='patched'){ const A="-44,-50 -20,-66 12,-62 34,-40 42,-12 38,14 22,30 -6,32 -36,24 -58,2 -60,-26", B_="62,-108 82,-94 95,-72 98,-52 82,-56 66,-72 56,-92"; const spot=c.black||c.lino&&!c.fair?c.pale:c.patch; for(const q of [A,B_]) p.flat(q,spot,false); strokes(p,"-40,-46,.6 -54,-58,3.6 -66,-66,.6|-54,-22,.6 -72,-26,3.6 -86,-26,.6|-54,6,.6 -70,12,3.6 -82,20,.6|-12,-60,.6 -18,-76,3.4 -26,-88,.6|14,-58,.6 14,-74,3.2 10,-88,.6",spot); }
  p.e();
}
/** the near ear comes last, over the arm of a pair of glasses and the band of a patch */
function nearEar(p,c,E,I,hair,tip){ p.g('ear'); p.flat(E,c.base); p.black(I); strokes(p,hair,c.pale); if(tip) p.b(tip,K); p.ink(E,0,len(E)-1,6.8,{lo:.5}); p.e(); }

// ---------------------------------------------------------------- the wolf: broad and heavy, a ruff like a collar, a blunt deep muzzle, small ears far apart
const EARN="-106,-54 -121,-86 -123,-120 -112,-158c -86,-147 -60,-126 -42,-102 -52,-84 -78,-62", EARN_IN="-97,-68 -108,-96 -109,-122 -103,-143c -84,-133 -68,-117 -57,-101 -67,-89 -82,-77";
const EARF="58,-104 63,-128 80,-157c 99,-142 111,-118 112,-90 96,-82 76,-90", EARF_IN="70,-98 74,-119 83,-141c 95,-126 102,-106 101,-90 86,-90";
const SKULL="-46,-102 -16,-113 14,-117 44,-114 72,-104 94,-86 107,-60 111,-34 109,-14 116,2 124,28 132,64 130,102c 146,132c 113,136c 128,165c 80,154c 88,190c 36,166c 44,205c -8,172c -2,213c -52,164c -54,206c -92,144c -108,183c -122,112c -150,147c -138,74c -176,101c -146,32c -186,54c -136,-10c -174,8c -122,-42c -154,-34c -108,-64c -98,-78 -76,-92";
const CHEEK="22,78 0,58 -30,52 -58,56c -46,70c -86,74c -60,90c -98,106c -64,108c -84,140c -50,128c -54,166c -28,142c -16,178c 4,146c 24,172c 38,138c 54,130 48,108 30,94";
const MUZZLE="40,10 57,-4 75,2 93,9 113,13 133,15 149,17 161,27 167,43 165,60 158,74 154,90 138,103 114,112 86,117 58,119 34,112 19,94 14,66 24,32";
const BRIDGE="36,-10 62,-18 80,-2 96,6 116,11 136,14 140,30 118,33 94,32 72,31 52,25 40,12";
const JAW="149,92 147,110 128,125 98,135 64,140 36,136 33,114 60,113 88,111 118,105";
const LINES={shut:"147,80,1 133,90,4.2 111,98,5 86,102,5.4 62,103,5.6 45,102,4.6 35,97,1",smile:"147,80,1 133,90,4.2 111,98,5 86,103,5.4 60,103,5.6 42,95,5 32,82,1",down:"147,80,1 133,90,4.2 111,97,5 86,100,5.4 62,103,5.6 46,113,4.8 38,126,1"};
const SIGHT=[{side:'near',out:[-12,-5],in:[33,14],h:12.4,l:7.6,s:1,r:12.4,gx:1},{side:'far',out:[97,-5],in:[74,10],h:10,l:6,s:.8,r:9.8,gx:0}], RIDGE=[{side:'near',in:[36,-9],out:[-20,-23],s:1,thick:15,arch:7},{side:'far',in:[76,-10],out:[103,-24],s:.76,thick:12,arch:5}];
function muzzle(p,c,m,Z){ const v=Z.dy||0;                                         // Z: the forms of one kind of dog
  const deg={laugh:17,gape:9,snarl:8}[m]||0, J=deg?turn(Z.jaw,40,104,deg):Z.jaw; p.g('muzzle');
  p.flat(J,c.pale); p.clip(J); if(!c.lino) p.tone("20,112 70,122 110,112 150,90 170,170 20,170"); p.e(); p.ink(J,0,5,6,{lo:.5});
  if(deg){ const H=[[40,102,NaN,true],[60,108],[88,106],[114,100],[138,91],[148,84,NaN,true],...turn("142,92 126,104 98,112 66,116 44,112",40,104,deg,0,v)].map(q=>[q[0],q[1],NaN,!!q[3]]); p.black(H); p.clip(H);
    p.flat(turn("60,116 84,102 112,96 134,92 136,101 112,111 84,118",40,104,deg,0,v),mix(R,[P,.18],[K,.06]),false); p.e(); const tooth=(s,d=0)=>{ const q=turn(s,40,104,d,0,v); p.flat(q,W,false); p.ink(q,0,len(q),2.6,{lo:.7,ta:0,tb:0}); };
    tooth("139,97 134,104 130,93c",deg); tooth("134,90 131,108c 124,95"); tooth("116,98 112,107c 107,101"); if(m!=='gape') tooth("100,101 96,109c 91,103"); if(m==='snarl') tooth("146,85 143,94c 139,89"); }
  else p.black(Z.under||"34,112 60,107 88,105 116,98 142,86 134,99 112,107 86,113 60,117 40,121");
  p.flat(Z.muzzle,Z.lip?c.base:c.pale); if(Z.lip){ p.clip(Z.muzzle); p.flat(Z.lip,c.pale,false); p.e(); } else p.flat(Z.bridge,c.base,false);
  if(!c.lino){ p.clip(Z.muzzle); p.tone("16,100 50,96 84,96 112,90 134,82 152,72 152,88 114,110 60,118 18,114"); p.e(); }
  strokes(p,"56,6,.6 74,18,3.4 96,27,.6|50,18,.6 68,30,3.2 88,36,.6|98,28,.5 112,33,2.6 126,36,.5",c.line); p.ink(Z.muzzle,2,Z.edge||8,6.4,{lo:.5});
  if(m==='snarl') strokes(p,"80,19,.6 88,27,4 87,39,.6|93,23,.6 101,31,4 100,43,.6|107,27,.5 114,35,3.6 113,46,.5|60,40,.6 74,52,3.6 78,68,.6|44,44,.6 54,62,3.6 54,80,.6",K);
  const N=Z.nose; p.black(N); p.b("139,34,.6 150,31,3 160,37,.6",mix(K,[P,.5])); p.dot(154,50,3.6,2.5,mix(K,[P,.30])); p.b("149,60,1 149,70,3.6 146,80,1");
  p.b(turn(deg?"147,81,1 134,91,4.4 112,99,5.2 86,105,5.4 60,107,5.4 42,102,4.6 31,90,1":LINES[m]||LINES.shut,0,0,0,0,Z.dy||0)); if(Z.tear) p.b("38,18,.8 52,30,4 64,46,3.4 70,62,.6|72,14,.6 82,24,2.8 90,32,.5",c.black&&!c.lino?mix(K,[T,.10]):K); if(m==='down') p.b("30,108,.6 26,122,3.4 30,136,.6"); if(m==='laugh'||m==='smile') p.b("26,70,.6 20,84,3.6 24,98,.6");
  for(const [x,y] of [[104,70],[115,76],[121,66],[93,78]]) p.dot(x,y,2,1.8,K); p.b("38,42,.5 31,58,3 31,76,.6"); p.e();
}
const WOLF={lip:"6,100 22,74 46,60 74,56 104,52 128,52 146,58 162,56 174,70 166,108 112,130 14,132",jaw:JAW,muzzle:MUZZLE,bridge:BRIDGE,under:"30,121 60,117 88,114 118,107 148,94 138,108 114,116 86,122 60,126 36,130",nose:"130,20 146,12 163,19 173,35 166,52 150,60 136,51 127,33",dy:9,edge:12};
const SADDLE="-46,-102 -16,-113 14,-117 44,-114 72,-104 92,-86 88,-62 78,-44 72,-22 64,-6 54,-4 46,-20 30,-42 6,-58 -20,-68 -46,-80";
function wolf(p,sk,h,stage,o){
  const c=fur(p,h,o&&o.w&&o.w.hairInk);
  if(stage==='neck'){ const N="-108,40 -124,90c -108,96c -132,150c -110,156c -128,214c -100,216c -92,256 0,262 112,250 124,206c 104,196c 112,160c 88,150c 74,120 40,100 -40,80"; p.g('fur-neck'); p.flat(N,c.base); p.clip(N); p.black("-150,20 -140,260 -60,262 -66,224c -52,196c -40,214c -24,176c -8,204c 12,170c 32,196c 52,162c 74,184c 92,140c 130,150 130,120 40,90 -60,60"); p.e(); strokes(p,"10,190,.6 4,214,4 -8,242,.6|34,196,.6 32,218,4 24,244,.6|60,186,.6 62,210,4 56,240,.6|-26,212,.6 -36,230,4 -46,252,.6|84,180,.6 88,202,3.6 84,230,.6",c.line); p.ink(N,0,len(N)-3,6.4,{lo:.5}); p.e(); return; }
  if(stage==='head'){
    p.g('fur'); p.flat(EARF,c.base); p.flat(SKULL,c.base); if(!c.lino) p.flat(SADDLE,c.black?mix(K,[T,.22]):mix(c.base,[K,c.fair&&/white|silver/.test(o.w.hairInk)?.16:.27]),false);
    p.clip(SKULL); p.black("-200,-80 -116,-70 -108,-48c -140,-36c -112,-16c -158,2c -112,24c -164,46c -108,60c -154,90c -92,92c -128,130c -70,122c -92,166c -40,140c -42,186c -4,150c 2,194c 30,150c 46,186c 66,142c 86,172c 98,134c 122,150 150,110 170,240 -200,240"); if(!c.lino) p.tone("-150,-90 -84,-88 -80,-58 -96,-26 -80,4 -92,34 -74,56 -104,92 -170,60"); p.e();
    p.flat(CHEEK,c.pale); p.black(EARF_IN); strokes(p,"79,-97,.8 81,-113,3.8 83,-130,.6|90,-95,.6 91,-107,3.2 91,-120,.5",c.pale);
    strokes(p,"60,-20,.6 57,-46,3.6 49,-78,.6|46,-24,.6 37,-52,4 24,-84,.6|71,-24,.6 74,-50,3.4 71,-82,.6|32,-44,.6 16,-68,4 -6,-94,.6|14,-46,.6 -8,-67,4 -36,-86,.6|-4,-42,.6 -32,-58,3.8 -62,-70,.6|-24,-32,.6 -54,-42,3.8 -88,-50,.6|-30,-14,.6 -60,-18,3.8 -98,-20,.6|-28,6,.6 -58,6,3.6 -96,10,.6|-24,22,.6 -52,26,3.4 -84,36,.6|87,-36,.5 90,-56,2.8 86,-78,.5|60,-62,.5 54,-84,3 44,-104,.5|8,-86,.5 -8,-99,2.8 -28,-108,.5",c.line);
    strokes(p,"53,-24,.6 47,-54,3.2 38,-86,.6|39,-36,.6 26,-62,3.4 10,-90,.6|23,-46,.6 4,-68,3.4 -22,-92,.6|5,-46,.6 -20,-64,3.4 -50,-80,.6|-14,-40,.6 -44,-52,3.2 -76,-62,.6|-28,-24,.6 -58,-30,3.2 -94,-36,.6|65,-24,.6 65,-52,3 61,-84,.6|-30,-4,.6 -58,-6,3 -96,-6,.6|79,-34,.5 82,-58,2.8 79,-86,.5",c.black?mix(K,[T,.5]):c.light);
    strokes(p,"6,50,.6 -18,48,3.2 -48,58,.6|10,64,.6 -16,68,3.4 -58,86,.6|16,80,.6 -8,90,3.4 -44,112,.6|26,94,.6 10,110,3.2 -10,132,.6|38,106,.5 32,120,2.8 24,136,.5",K);
    p.ink(EARF,0,5,6,{lo:.5}); p.ink(SKULL,0,len(SKULL)-3,7,{lo:.5}); strokes(p,"-36,-108,1 -42,-97,4.4 -54,-87,.8|56,-110,1 60,-99,4.4 72,-91,.8",K); p.e(); return; }
  if(stage==='fur') return markings(p,c,o.fur);
  if(stage==='ear') return nearEar(p,c,EARN,EARN_IN,"-84,-82,.8 -91,-104,4.8 -99,-131,.6|-73,-88,.8 -79,-106,4.4 -87,-125,.6|-64,-95,.6 -67,-105,3.2 -73,-115,.5");
  if(stage==='eyes') return eyes(p,o.eo,SIGHT);
  if(stage==='brows') return brows(p,c,o.w,RIDGE);
  if(stage==='muzzle') return muzzle(p,c,o.says,WOLF);
}

// ---------------------------------------------------------------- the fox: narrower, white to under the eyes, ears twice as attentive
const FEARN="-78,-70 -98,-110 -103,-150 -92,-188c -58,-168 -26,-140 -8,-106 -22,-82 -52,-70", FEARN_IN="-68,-84 -84,-118 -85,-164c -58,-148 -34,-126 -21,-100 -36,-88 -54,-80", FEARF="36,-108 40,-142 54,-181c 80,-160 96,-126 97,-84 76,-80 52,-90", FEARF_IN="50,-102 52,-134 59,-164c 76,-146 86,-120 89,-90 68,-88";
const FSKULL="-8,-106 16,-114 38,-111 62,-104 82,-90 95,-70 100,-46 99,-24 107,-6c 124,6c 114,16c 127,32c 110,40c 115,58c 94,70c 74,104c 58,122c 44,114c 30,142c 14,122c -4,146c -14,122c -42,140c -46,114c -80,124c -78,96c -112,94c -100,70c -134,58c -114,40c -146,18c -118,6c -140,-20c -112,-26c -120,-52c -100,-54 -92,-66 -76,-78 -46,-94";
const FCHEEK="34,40 14,34 -10,26 -34,32 -56,48c -44,56c -80,64c -56,74c -86,90c -56,90c -72,112c -42,106c -46,132c -20,116c -10,142c 8,122c 26,138c 36,116c 46,108 42,96 32,80";
const FOX={lip:"14,92 24,66 40,46 58,40 84,44 112,48 138,52 152,58 160,54 174,66 160,96 110,114 20,118",jaw:"142,78 139,90 122,102 94,111 66,116 44,114 40,100 62,98 88,96 114,90",muzzle:"42,16 56,4 72,10 90,20 112,28 134,33 150,36 160,43 161,53 153,62 149,74 134,84 112,92 86,98 60,101 40,96 26,82 22,60 30,36",nose:"137,33 148,28 161,33 166,43 159,54 148,58 139,51 134,42",dy:-6.5,tear:1};
const FSIGHT=[{side:'near',out:[-14,-8],in:[39,17],h:12.6,l:8.4,s:1,r:13,gx:1},{side:'far',out:[97,-8],in:[71,13],h:10.4,l:6.4,s:.8,r:10.4,gx:0}], FRIDGE=[{side:'near',in:[41,-8],out:[-18,-26],s:1,thick:10,arch:6,pale:false},{side:'far',in:[73,-9],out:[101,-26],s:.76,thick:9,arch:4,pale:false}];
function fox(p,sk,h,stage,o){
  const c=fur(p,h,o&&o.w&&o.w.hairInk);
  if(stage==='neck') return wolf(p,sk,h,'neck',o);
  if(stage==='head'){
    p.g('fur'); p.flat(FEARF,c.base); p.flat(FSKULL,c.base);
    p.clip(FSKULL); p.black("-150,-70 -108,-52 -100,-24c -124,-8c -100,8c -126,32c -94,44c -114,70c -80,76c -94,104c -60,104c -62,130c -32,122c -28,152c -6,130c 14,154c 26,130c 46,140c 54,116c 80,94 66,176 -150,176"); if(!c.lino) p.tone("-140,-80 -78,-84 -76,-54 -88,-24 -76,6 -86,34 -68,50 -96,84 -150,60"); p.e();
    p.flat(FCHEEK,c.pale); p.black(FEARF_IN); strokes(p,"58,-96,.8 58,-120,4 58,-146,.6|72,-94,.6 72,-112,3.6 69,-132,.5",c.pale);
    p.b("44,-150,.8 50,-168,5.4 55,-179,1.2|58,-178,1 70,-164,5 82,-146,.8",K);      // dipped in ink
    strokes(p,"60,-20,.6 58,-46,3.6 50,-76,.6|46,-24,.6 38,-52,3.8 25,-82,.6|72,-24,.6 75,-50,3.2 72,-80,.6|32,-40,.6 16,-64,3.8 -4,-90,.6|14,-42,.6 -8,-63,3.8 -34,-82,.6|-4,-38,.6 -32,-54,3.6 -62,-66,.6|-24,-30,.6 -54,-40,3.6 -88,-48,.6|-30,-12,.6 -60,-16,3.6 -98,-18,.6|-30,6,.6 -60,6,3.4 -98,10,.6|88,-36,.5 91,-54,2.8 87,-74,.5",c.line);
    strokes(p,"53,-24,.6 48,-52,3.2 39,-82,.6|39,-34,.6 27,-58,3.4 12,-86,.6|23,-42,.6 4,-64,3.4 -20,-88,.6|5,-42,.6 -20,-60,3.4 -50,-76,.6|-14,-36,.6 -44,-48,3.2 -76,-58,.6|-28,-22,.6 -58,-28,3.2 -94,-34,.6|65,-24,.6 65,-50,3 62,-80,.6|-32,-3,.6 -60,-5,3 -98,-4,.6|80,-34,.5 83,-56,2.8 80,-82,.5",c.black?mix(K,[T,.5]):c.light);
    strokes(p,"4,40,.6 -18,42,3 -44,52,.6|10,56,.6 -16,62,3.2 -58,78,.6|16,72,.6 -8,84,3.2 -48,104,.6|26,88,.6 10,104,3.2 -12,126,.6|38,100,.5 32,114,2.8 24,130,.5",K);
    p.ink(FEARF,0,5,5.8,{lo:.5}); p.ink(FSKULL,0,len(FSKULL)-3,6.6,{lo:.5}); strokes(p,"-6,-106,1 -12,-96,4 -24,-86,.8|36,-108,1 42,-97,4 56,-91,.8",K); p.e(); return; }
  if(stage==='fur') return markings(p,c,o.fur);
  if(stage==='ear') return nearEar(p,c,FEARN,FEARN_IN,"-62,-90,.8 -70,-116,5 -78,-146,.6|-47,-92,.8 -54,-114,5 -62,-136,.6|-34,-94,.6 -38,-108,3.6 -44,-120,.5","-102,-120,1 -103,-150,7 -93,-184,1.4|-90,-184,1 -70,-172,6 -50,-156,.8");
  if(stage==='eyes') return eyes(p,o.eo,FSIGHT);
  if(stage==='brows') return brows(p,c,o.w,FRIDGE);
  if(stage==='muzzle') return muzzle(p,c,o.says,FOX);
}

// ---------------------------------------------------------------- the cat
const CEARN="-86,-70 -100,-116 -98,-168c -64,-154 -34,-132 -14,-106 -26,-84 -54,-72", CEARN_IN="-76,-84 -86,-118 -85,-148c -60,-138 -40,-120 -26,-100 -40,-90 -58,-82", CEARF="44,-108 57,-138 82,-166c 96,-138 104,-106 106,-68 88,-76 64,-90", CEARF_IN="60,-102 68,-126 82,-148c 91,-126 97,-102 98,-80 82,-88";
const CSKULL="-8,-110 16,-117 40,-114 64,-107 86,-91 102,-68 110,-40 113,-12 116,12c 128,26c 113,34c 122,52c 106,60 98,84 82,104 62,118 40,126 16,128 -10,124 -38,118c -58,130c -62,106c -90,110c -86,86c -114,84c -102,66c -130,54c -110,40c -136,20c -114,8c -130,-14c -118,-30 -116,-52 -106,-72 -90,-90 -64,-102 -34,-108";
const CPADS="22,72 28,54 44,44 62,44 76,42 92,44 107,52 113,68 108,85 94,93 92,107 78,117 62,116 53,105 50,93 34,90 24,82";
const CSIGHT=[{side:'near',x:12,y:6,rx:27,ry:23,tilt:-.12},{side:'far',x:89,y:5,rx:17,ry:21,tilt:.12}];
function cat(p,sk,h,stage,o){
  const c=fur(p,h,o&&o.w&&o.w.hairInk);
  if(stage==='neck') return wolf(p,sk,h,'neck',o);
  if(stage==='head'){
    p.g('fur'); p.flat(CEARF,c.base); p.flat(CSKULL,c.base);
    p.clip(CSKULL); p.black("-150,-60 -112,-52 -108,-26c -126,-10c -104,6c -122,24c -96,40c -116,58c -86,66c -100,86c -70,86c -74,108c -46,106c -44,124c -18,114 10,118 40,116 64,106 86,86 104,52 130,60 120,170 -150,170"); if(!c.lino) p.tone("-140,-80 -88,-86 -84,-50 -92,-16 -82,14 -84,42 -62,72 -36,94 -80,120 -150,60"); p.e();
    p.flat("-20,30 4,34 22,46 20,70 26,92 50,98 54,112 40,122 14,122 -6,112 -26,96c -18,84c -44,84c -34,70c -58,66c -40,54c -52,44c -34,38",c.pale); p.flat("108,30 113,46 108,64 112,52 116,40",c.pale);
    p.black(CEARF_IN); strokes(p,"72,-100,.8 76,-116,4 82,-136,.6|86,-94,.6 88,-108,3.4 87,-122,.5",c.pale);
    strokes(p,"51,-34,.6 49,-60,3 48,-90,.6|36,-38,.6 26,-60,3.2 20,-90,.6|19,-44,.6 0,-62,3.2 -14,-88,.6|66,-36,.6 70,-60,2.8 68,-88,.6|-4,-46,.6 -30,-60,3 -56,-78,.6|-30,-14,.6 -58,-18,3 -96,-22,.6|-28,8,.6 -54,8,3 -92,16,.6|-24,24,.6 -48,32,2.8 -78,44,.6",c.black?mix(K,[T,.5]):c.light);
    strokes(p,"0,60,.6 -16,68,2.8 -34,82,.6|8,78,.6 -4,92,3 -14,110,.6|20,92,.6 14,106,2.8 12,122,.6",K);
    p.ink(CEARF,0,6,5.8,{lo:.5}); p.ink(CSKULL,0,len(CSKULL)-4,6.6,{lo:.5}); strokes(p,"-10,-108,1 -16,-97,4 -28,-88,.8|44,-110,1 52,-99,4 66,-92,.8",K); p.e(); return; }
  if(stage==='fur') return markings(p,c,o.fur,o.fur!=='striped');
  if(stage==='ear') return nearEar(p,c,CEARN,CEARN_IN,"-68,-88,.8 -74,-108,5 -80,-134,.6|-52,-88,.8 -57,-106,5 -66,-126,.6|-38,-92,.6 -42,-104,3.8 -50,-116,.5");
  if(stage==='eyes'){
    const eo=o.eo; p.g('eyes'); for(const e0 of CSIGHT){ const kz=1+.14*(eo.kid||0), e={...e0,rx:e0.rx*kz,ry:e0.ry*kz}; if(eo.only&&eo.only!==e.side) continue; const g=e.side==='near'?1:-1, up=clamp_(1+eo.up*.055,.30,1.16), lo=clamp_(.86+Math.min(3,eo.low)*.05,.26,1), a=e.tilt, C=Math.cos(a), Q=Math.sin(a), at_=(x,y)=>[e.x+x*C*g-y*Q*0+0,e.y+y+x*-a*.9,NaN];
      const E=[[...at_(-e.rx,-1).slice(0,2),NaN,true],at_(-e.rx*.56,-e.ry*.82*up),at_(0,-e.ry*up),at_(e.rx*.60,-e.ry*.70*up),[...at_(e.rx*1.02,7).slice(0,2),NaN,true],at_(e.rx*.52,e.ry*.80*lo+2),at_(-.04*e.rx,e.ry*.92*lo),at_(-e.rx*.62,e.ry*.66*lo)]; const rim=E.map(([x,y,n,q],i)=>[x+(i===0?-6*g:i===4?7*g:0),y+(i===0?-3:i===4?6:i<4?-4:3),n,q]);
      p.black(rim); p.clip(E); p.flat(E,mix(eo.iris,[P,.14]),false); const gx=e.x+eo.gaze[0]*g*.9*(g>0?1:-1)+2, gy=e.y+eo.gaze[1]*.8; p.flat([[e.x-40,e.y-50,NaN,true],[e.x+40,e.y-50,NaN,true],[e.x+40,e.y-e.ry*up+5,NaN,true],[e.x,e.y-e.ry*up+6,NaN],[e.x-40,e.y-e.ry*up+5,NaN,true]],mix(eo.iris,[K,.5]),false);
      const w=(eo.size<1?.13:eo.up>4?.42:.24)*e.rx; p.flat([[gx,gy-e.ry*.82,NaN,true],[gx+w,gy-e.ry*.2,NaN],[gx+w,gy+e.ry*.2,NaN],[gx,gy+e.ry*.80,NaN,true],[gx-w,gy+e.ry*.2,NaN],[gx-w,gy-e.ry*.2,NaN]],K,false); p.dot(gx+w+2.4,gy-e.ry*.36,2.6,2.4,W); p.e(); if(eo.wet&&g>0) tear(p,e.x+6,e.y+e.ry*.92*lo+6); }
    p.e(); return; }
  if(stage==='brows') return brows(p,c,o.w,[{side:'near',in:[44,-12],out:[-18,-24],s:1,thick:9,arch:8},{side:'far',in:[72,-13],out:[107,-25],s:.74,thick:8,arch:5}]);
  if(stage==='muzzle'){
    const m=o.says, open={laugh:1,gape:.8,snarl:.75}[m]||0, y=m==='smile'||m==='laugh'?-7:m==='down'?8:0, j=open*17; p.g('muzzle');
    if(open){ const J=[[50,90,NaN],[52,104+j,NaN],[62,116+j,NaN],[78,117+j,NaN],[92,106+j,NaN],[97,88,NaN]]; p.flat(J,c.pale); p.ink(J,0,5,5.6,{lo:.6,ta:4,tb:4}); const H=[[48,86,NaN],[75,80,NaN],[100,85,NaN],[91,100+j*.8,NaN],[77,107+j,NaN],[62,105+j,NaN],[53,98+j*.7,NaN]]; p.black(H); p.clip(H); p.flat([[60,101+j*.7,NaN],[76,95+j*.7,NaN],[90,100+j*.7,NaN],[80,112+j,NaN],[64,112+j,NaN]],mix(R,[P,.22]),false); p.e(); for(const s of ["56,88 63,90 58,101c","88,89 95,86 91,99c"]){ p.flat(s,W,false); p.ink(s,0,3,2.4,{lo:.7,ta:0,tb:0}); } }
    p.flat(open?"22,72 28,54 44,44 62,44 76,42 92,44 107,52 113,68 108,83 96,90 84,88 76,80 66,90 48,94 32,89 24,82":CPADS,c.pale); if(!c.lino&&!open){ p.clip(CPADS); p.tone("20,86 44,92 56,104 74,106 90,100 104,86 116,80 110,120 50,124 20,100"); p.e(); }
    p.flat("60,43 76,39 92,43 86,54 77,61 68,55",mix(R,[P,.24],[K,.10])); p.ink("60,43 76,39 92,43 86,54 77,61 68,55",0,6,5,{lo:.7,ta:0,tb:0}); p.dot(70,51,2.6,1.8,K); p.dot(84,50,2.2,1.6,K); p.b("77,60,1 77,70,3.6 76,78,1");
    p.b([[76,77,1],[66,88,4.4],[50,91+y*.4,4.6],[34,84+y,1]]); p.b([[76,77,1],[86,87,4],[98,87+y*.3,3.8],[110,79+y*.7,1]]); if(m==='smile'||m==='laugh') p.b("22,64,.5 17,76,3 22,88,.6"); if(m==='snarl') strokes(p,"58,30,.6 64,36,3.4 72,37,.6|80,36,.6 88,34,3 94,28,.6|40,50,.6 50,58,3.2 54,70,.6",K);
    for(const [x,q] of [[44,64],[36,70],[48,72],[40,78],[100,64],[104,71],[97,73]]) p.dot(x,q,1.8,1.6,K);
    const wh="40,68,1.2 2,58,2.2 -46,60,.4|38,75,1.2 -2,76,2.2 -52,86,.4|42,82,1.2 8,94,2.2 -34,114,.4|102,66,1 128,58,1.9 156,56,.4|104,73,1 130,74,1.9 158,82,.4|100,80,1 122,90,1.8 146,104,.4"; p.b(wh,K,1,.4); if(!c.lino) p.b(wh,W,.5,.4); p.e(); return; }
}

// ---------------------------------------------------------------- the owl
const OWL="-30,-132 -50,-140 -72,-164 -96,-198c -104,-168 -106,-134 -112,-104 -130,-70 -138,-30 -134,8 -122,42 -104,72 -78,98 -46,116 -10,128 24,132 58,126 88,110 112,82 128,46 132,10 128,-28 118,-64 114,-100 124,-134 126,-172c 106,-152 88,-136 74,-130 44,-122 6,-122";
const DISCN="38,-22 24,-46 -4,-58 -36,-56 -62,-38 -76,-8 -76,26 -62,58 -36,80 -4,90 26,86 46,70 54,48 56,20 50,-2", DISCF="70,-22 80,-46 98,-54 114,-42 122,-14 122,20 114,52 98,76 80,80 70,64 66,40 66,10";
const BEAK="52,14 61,4 73,9 83,25 85,46 75,70c 63,63 54,46 50,29";
const OSEE=[{side:'near',x:-4,y:10,rx:29,ry:29},{side:'far',x:96,y:8,rx:18,ry:26}];
function owlEyes(p,eo,c){
  p.g('eyes'); for(const e0 of OSEE){ const kz=1+.12*(eo.kid||0), e={...e0,rx:e0.rx*kz,ry:e0.ry*kz}; if(eo.only&&eo.only!==e.side) continue; const N=20, ring=k=>[...Array(N)].map((_,i)=>[e.x+Math.cos(i/N*6.2832)*e.rx*k,e.y+Math.sin(i/N*6.2832)*e.ry*k,NaN]), eye=ring(1), z=eo.size<1?.8:1;
    p.black(ring(1.18)); p.clip(eye); p.flat(eye,mix(eo.iris,[P,.10]),false); p.dot(e.x,e.y,e.rx,e.ry,mix(eo.iris,[P,.10])); const gx=e.x+eo.gaze[0]*1.4+1.5, gy=e.y+eo.gaze[1]*1.2; p.dot(gx,gy,e.rx*.54*z,e.ry*.54*z,K); p.dot(gx+e.rx*.24,gy-e.ry*.30,e.rx*.16,e.ry*.13,W); p.dot(gx-e.rx*.20,gy+e.ry*.24,e.rx*.07,e.ry*.06,W);
    const t=clamp_(.21-eo.up*.046,.02,.62), b=clamp_(-eo.low*.044,0,.40), y0=e.y-e.ry+2*e.ry*t, y1=e.y+e.ry-2*e.ry*b, s=(eo.tiltLid||0);
    p.flat([[e.x-e.rx*1.3,e.y-e.ry*1.4,NaN,true],[e.x+e.rx*1.3,e.y-e.ry*1.4,NaN,true],[e.x+e.rx*1.2,y0+s,NaN,true],[e.x,y0-e.ry*.10,NaN],[e.x-e.rx*1.2,y0-s,NaN,true]],c.dark,false); p.b([[e.x-e.rx*1.1,y0-s,2],[e.x,y0-e.ry*.10,4.4],[e.x+e.rx*1.1,y0+s,2]],K);
    if(b>.03){ p.flat([[e.x-e.rx*1.3,e.y+e.ry*1.4,NaN,true],[e.x+e.rx*1.3,e.y+e.ry*1.4,NaN,true],[e.x+e.rx*1.2,y1+2,NaN,true],[e.x,y1-e.ry*.12,NaN],[e.x-e.rx*1.2,y1+2,NaN,true]],c.dark,false); p.b([[e.x-e.rx*1.1,y1+2,1.6],[e.x,y1-e.ry*.12,3.6],[e.x+e.rx*1.1,y1+2,1.6]],K); } p.e(); if(eo.wet&&e.side==='near') tear(p,e.x+4,e.y+e.ry*1.2); }
  p.e();
}
const clamp_=(v,a,b)=>Math.max(a,Math.min(b,v));
const RAYN=(()=>{ const o=[]; for(let i=0;i<26;i++){ const a=i/26*6.2832+.1; if(Math.cos(a)>.72&&Math.sin(a)>-.5&&Math.sin(a)<.6) continue; const x=Math.cos(a), y=Math.sin(a), r1=39, r2=58+10*Math.abs(x)+(i%2?0:-9); o.push([[-4+x*r1,10+y*r1,.6],[-4+x*(r1+r2)/2*1.02+y*2,12+y*(r1+r2)/2*1.02,3.4],[-6+x*r2,14+y*r2*1.04,.5]]); } return o; })();
const RAYF=(()=>{ const o=[]; for(let i=0;i<16;i++){ const a=i/16*6.2832+.2; if(Math.cos(a)<-.62) continue; const x=Math.cos(a), y=Math.sin(a), r1=1.34, r2=i%2?1.95:1.72; o.push([[96+x*18*r1,8+y*26*r1,.5],[96+x*18*(r1+r2)/2,9+y*26*(r1+r2)/2,2.8],[96+x*15*r2,11+y*28*r2,.5]]); } return o; })();
const FEATHERS=[[-112,-20],[-104,-50],[-92,-78],[-72,-102],[-46,-116],[-16,-114],[16,-108],[46,-108],[74,-110],[98,-90],[-94,-28],[-84,-54],[-66,-78],[-40,-92],[-12,-90],[14,-84],[38,-84],[62,-86],[86,-78],[-60,-60],[-30,-74],[0,-66],[24,-62],[48,-62],[72,-62],[-116,14],[-106,42],[-92,64],[-96,8],[-90,36],[36,-40],[60,-40],[-70,86],[-44,102],[-14,112],[18,116],[48,112],[76,98],[100,74]];
function owl(p,sk,h,stage,o){
  const c=fur(p,h,o&&o.w&&o.w.hairInk);
  if(stage==='neck'){ const N="-104,60 -118,120 -124,180 -122,240 -60,262 0,264 90,254 122,220 122,160 104,100 40,90 -40,86"; p.g('feather-neck'); p.flat(N,c.base); p.clip(N); p.black("-150,40 -150,260 -84,262 -86,206 -72,160 -40,146 0,156 44,158 84,144 120,110 40,90 -60,60"); p.e(); for(let r=0;r<4;r++) for(let i=0;i<9;i++){ const x=-86+i*25+(r%2)*12, y=178+r*21; if(x>104) continue; p.b([[x-10,y-6,.8],[x-6,y+6,3],[x,y+10,3.4],[x+6,y+6,3],[x+10,y-6,.8]],c.line); } p.ink(N,0,3,6.4,{lo:.5}); p.ink(N,6,9,6.4,{lo:.5}); p.e(); return; }
  if(stage==='head'){
    p.g('feathers'); p.flat(OWL,c.base); p.clip(OWL); p.black("-150,-60 -120,-60 -116,-10 -110,34 -92,68 -62,92 -20,110 24,116 70,106 104,80 124,40 150,40 140,160 -150,160"); if(!c.lino) p.tone("-150,-150 -98,-120 -100,-60 -96,0 -86,44 -60,84 -120,90 -150,40"); p.e();
    for(const [x,y] of FEATHERS){ const a=Math.atan2(y+20,x-20), s=.9; p.b([[x-7,y+3,.6],[x-3,y-4,3*s],[x+3,y-4,3*s],[x+7,y+3,.6]],c.line); p.b([[x-3,y+5,.5],[x,y+1,2.4],[x+3,y+5,.5]],c.black?mix(K,[T,.5]):c.light); }
    p.flat(DISCF,c.pale); p.flat(DISCN,c.pale); if(!c.lino){ p.clip(DISCN); p.tone("-90,-70 -50,-50 -62,-20 -62,24 -46,56 -16,76 20,80 20,100 -90,100"); p.e(); }
    for(const r of RAYN) p.b(r,K); for(const r of RAYF) p.b(r,K); p.ink(DISCN,0,len(DISCN),5.4,{lo:.6,ta:0,tb:0}); p.ink(DISCF,0,len(DISCF)-3,4.8,{lo:.6});
    p.ink(OWL,0,len(OWL),7,{lo:.5,ta:0,tb:0}); strokes(p,"-56,-138,.8 -76,-150,4 -92,-178,.6|-64,-124,.8 -86,-138,4 -98,-160,.6|-78,-112,.6 -96,-122,3.4 -102,-138,.5|92,-126,.6 108,-142,3.6 118,-162,.5|102,-112,.6 114,-124,3 118,-140,.5",c.line); p.e(); return; }
  if(stage==='fur'){ const k=o.fur; if(k==='plain'||!k) return; p.g('feather-marks');
    const dk=dark_(c), bars="-112,-96,1 -70,-108,6 -20,-110,6.4 40,-104,6 100,-112,1|-124,-66,1 -84,-82,6 -36,-84,6 14,-78,5 62,-80,5 112,-84,1|-132,-32,1 -108,-44,5.6 -88,-50,.8|-134,4,1 -110,-2,5.6 -92,-4,.8|-122,38,1 -100,36,5.6 -82,42,.8|-98,72,1 -76,72,5.4 -56,82,.8|-60,106,1 -40,100,5 -20,106,.8|112,-52,1 122,-40,4 128,-24,.8|116,64,1 104,76,4.4 90,88,.8|60,112,1 40,116,4.6 14,116,.8";
    if(k==='striped'){ p.b(bars,c.pale,1.1,.6); p.b(parseAll(bars,0,9),dk,1,.6); }
    if(k==='spotted') for(const [x,y] of FEATHERS){ p.dot(x,y+3,5.6,4.6,c.pale); p.b([[x-7,y,.6],[x-2,y-5,2.6],[x+5,y-4,2.4],[x+8,y+1,.6]],dk,1,.4); }
    if(k==='masked'){ const m=c.black?(c.lino?K:mix(K,[T,.12])):c.lino?K:mix(c.dark,[K,.40]); p.flat(DISCF,m,false); p.flat(DISCN,m,false); for(const r of RAYN) p.b(r,c.lino?P:c.light); for(const r of RAYF) p.b(r,c.lino?P:c.light); p.ink(DISCN,0,len(DISCN),5.4,{lo:.6,ta:0,tb:0}); }
    p.e(); return; }
  if(stage==='eyes') return owlEyes(p,{...o.eo,tiltLid:clamp_((o.w.brow[0]-o.w.brow[1])*.5,-9,9)},c);
  if(stage==='brows'){ const b=o.w.brow, f=o.w.browFar||b, i=clamp_(b[0]*.55,-9,8), u=clamp_(b[1]*.5,-6,8), j=clamp_(f[0]*.55,-9,8), v=clamp_(f[1]*.5,-6,8); p.g('brows'); const A=[[58,8,NaN,true],[44,-12+i,NaN],[20,-28+i*.7,NaN],[-14,-38+(i+u)/2,NaN],[-52,-44+u,NaN],[-84,-62+u,NaN,true],[-56,-60+u,NaN],[-12,-58+(i+u)/2,NaN],[26,-46+i*.6,NaN],[50,-24+i,NaN]], B=[[62,8,NaN,true],[72,-14+j,NaN],[88,-26+j*.7,NaN],[108,-34+v,NaN],[126,-50+v,NaN,true],[112,-48+v,NaN],[90,-44+j*.6,NaN],[70,-28+j,NaN]]; p.flat(B,c.pale); p.ink(B,0,len(B),4.6,{lo:.5,ta:0,tb:0}); p.flat(A,c.pale); p.ink(A,0,len(A),5,{lo:.5,ta:0,tb:0}); strokes(p,[[40,-20+i,.5],[24,-34+i*.7,2.4],[0,-46+(i+u)/2,.5]],K); strokes(p,[[4,-44+(i+u)/2,.5],[-20,-50+u*.8,2.4],[-46,-54+u,.5]],K); p.e(); return; }
  if(stage==='muzzle'){ const m=o.says, deg=m==='laugh'?1:m==='gape'?.8:m==='snarl'?.55:0; p.g('beak'); const bk=mix(S,[K,.30]), lit=mix(S,[P,.34],[K,.04]);
    if(deg){ const L=`${56},${46} ${62},${58+10*deg} ${70},${68+14*deg} ${78},${60+10*deg} ${80},${46}`; p.flat(L,bk); p.ink(L,0,len(L),5,{lo:.6,ta:0,tb:0}); p.black(`58,44 63,${54+7*deg} 70,${60+10*deg} 77,${55+7*deg} 80,42`); p.flat(`64,${56+7*deg} 70,${52+4*deg} 76,${56+7*deg} 70,${61+9*deg}`,mix(R,[P,.2]),false); }
    p.flat(BEAK,bk); p.clip(BEAK); p.flat("62,10 74,14 82,30 82,46 76,60 72,44 68,26",lit,false); p.e(); p.ink(BEAK,0,len(BEAK),6,{lo:.6,ta:0,tb:0}); p.b("60,24,.6 63,27,3 66,25,.6"); strokes(p,"48,60,.6 42,76,3.4 30,92,.6|56,70,.6 54,86,3.4 46,102,.6|66,76,.6 68,90,3.2 66,106,.6|78,70,.5 84,82,3 86,96,.5",K); if(m==='down') p.b("40,54,.6 34,66,3 34,78,.6"); p.e(); return; }
}
// ---------------------------------------------------------------- the lizard: an iguana's crest and shield, a very old way of looking. The skin is the skin she chose, in green; the crest has the hair's color
const LSKULL="70,-46c 60,-66 38,-80 8,-90 -28,-92 -64,-82 -94,-58 -110,-24 -112,14 -103,50 -86,80 -62,104 -30,120 6,125 44,118 78,110 60,60 66,0";
const LCREST="44,-84 38,-116c 22,-94c 12,-130c -4,-97c -22,-134c -32,-94c -56,-128c -62,-84c -90,-108c -88,-62c -118,-76c -106,-34c -138,-38c -114,2c -146,8c -112,32c -138,48c -98,62c -60,40 -60,-60 0,-80";
const LSNOUT="50,-26 60,-42 72,-36 90,-20 112,-8 134,6 153,23 162,41 160,57 148,68 118,75 84,80 48,80 14,68 10,48 34,30 46,6";
const LJAW="150,70 146,84 128,96 100,104 66,110 30,114 0,108 -20,84 -14,58 16,72 48,82 84,83 118,78";
const LFLAP="34,112 58,112 76,114c 66,130 72,142c 58,150 62,164c 48,168 48,184c 34,184 28,198c 12,188 -2,166 -4,140 0,120";
const ROWS=[[64,-24],[84,-8],[62,-8],[82,-6],[102,0],[56,10],[76,10],[94,14],[114,16],[62,26],[82,30],[104,32],[126,30],[42,32],[32,50],[52,46],[72,48],[94,50],[116,50],[136,48]], PLATES=[[34,-66,9],[14,-74,9],[-8,-76,9],[-32,-72,9],[-54,-60,9],[22,-54,8],[0,-56,8],[-24,-52,8],[-46,-40,8],[-70,-36,8],[-62,-16,8],[-84,-10,8],[-40,-22,7],[-78,14,8],[-58,6,7]];
const scale=(p,x,y,s,c,k=1)=>p.b([[x-s,y-s*.5,.6],[x-s*.5,y+s*.42,2.6*k],[x+s*.5,y+s*.42,2.6*k],[x+s,y-s*.5,.6]],c,1,.4);
function lizard(p,sk,h,stage,o){
  const lino=p.hand==='lino', pale=lino?P:mix(sk.light,[P,.44]), dk=sk.deep&&!lino?mix(sk.light,[K,.22]):K, q_=kin(o&&o.w&&o.w.hairInk), crest=q_==='g'?mix(P,[K,.46],[T,.10]):h.black&&!lino?mix(K,[T,.36],[P,.05]):h.base;
  if(stage==='neck'){ const N="-100,30 -108,90 -114,150 -120,240 -60,262 20,262 96,250 104,190 92,140 60,100 -40,70"; p.g('scaled-neck'); p.flat(N,sk.base); p.clip(N); p.flat("20,120 52,110 78,140 92,190 90,260 14,264 16,200",pale,false); p.black("-150,20 -150,262 -92,262 -86,200 -66,164 -34,150 4,150 36,158 60,150 86,128 40,90 -60,50"); for(const y of [176,196,216,236]) p.b([[22,y+4,1],[46,y+9,3.6],[72,y+5,3],[92,y-3,.8]],K); p.e(); for(let r=0;r<4;r++) for(let i=0;i<5;i++) scale(p,-74+i*22+(r%2)*11,178+r*20,8,dk); p.ink(N,0,4,6.4,{lo:.5}); p.ink(N,7,9,6,{lo:.5}); p.e(); return; }
  if(stage==='head'){
    p.g('scales'); p.flat(LCREST,crest); p.ink(LCREST,0,len(LCREST)-4,6,{lo:.6}); for(const [a,b] of [[[30,-94],[36,-110]],[[4,-100],[11,-122]],[[-26,-100],[-23,-124]],[[-54,-90],[-56,-116]],[[-82,-72],[-90,-98]],[[-104,-44],[-116,-68]],[[-116,-8],[-134,-34]],[[-116,28],[-140,8]]]) { if(q_!=='t'){ p.b([[...a,2.8],[...b,.5]],q_==='g'?K:h.black?h.light:K); continue; } const x=b[0]-a[0], y=b[1]-a[1], m=Math.hypot(x,y); p.flat([[a[0]-y/m*5.4,a[1]+x/m*5.4],[a[0]+x*.62-y/m*2.6,a[1]+y*.62+x/m*2.6],[a[0]+x*.98,a[1]+y*.98],[a[0]+x*.62+y/m*2.6,a[1]+y*.62-x/m*2.6],[a[0]+y/m*5.4,a[1]-x/m*5.4]].map(v=>[...v,NaN,true]),TAN,false); }
    p.flat(LFLAP,pale); p.ink(LFLAP,2,len(LFLAP)-1,5.6,{lo:.55}); strokes(p,"22,124,.6 30,146,3 26,172,.6|40,122,.6 48,140,2.8 44,162,.6|8,128,.6 12,150,2.8 14,170,.6",K);
    p.flat(LSKULL,sk.base); p.clip(LSKULL); p.black("-130,-40 -98,-30 -98,14 -90,48 -72,78 -44,100 -10,112 30,110 60,104 60,140 -130,140"); if(!lino) p.tone("-130,-90 -84,-76 -80,-40 -84,0 -76,40 -58,70 -30,90 0,98 -20,130 -130,100"); p.e();
    for(const [x,y,s] of PLATES) scale(p,x,y,s,dk);
    p.flat("-52,44 -40,30 -22,26 -6,34 0,50 -8,66 -26,72 -44,64",pale,false); p.ink("-52,44 -40,30 -22,26 -6,34 0,50 -8,66 -26,72 -44,64",0,8,4.6,{lo:.6,ta:0,tb:0}); strokes(p,"-40,42,.6 -30,36,2.6 -16,36,.6",K); for(const [x,y,s] of [[-64,30,7],[-66,48,6],[-54,76,6],[-34,86,6],[-14,82,6]]) scale(p,x,y,s,dk,.9);
    p.flat("68,-34 74,-54 90,-60 106,-48 110,-30 102,-12 84,-10",sk.base); p.ink("68,-34 74,-54 90,-60 106,-48 110,-30 102,-12 84,-10",0,5,5.4,{lo:.6}); p.ink(LSKULL,0,8,6.8,{lo:.5}); p.ink(LSKULL,8,14,6.8,{lo:.5}); p.e(); return; }
  if(stage==='muzzle'){
    const m=o.says, deg={laugh:13,gape:9,snarl:8}[m]||0, J=deg?turn(LJAW,-10,66,deg):LJAW; p.g('snout'); p.flat(J,pale); p.clip(J); if(!lino) p.tone("-30,96 40,106 100,98 156,80 160,130 -20,140"); p.e(); p.ink(J,0,7,6.2,{lo:.5});
    if(deg){ const H=[[-8,64,NaN,true],[16,74,NaN],[48,84,NaN],[84,84,NaN],[118,79,NaN],[150,70,NaN,true],...turn("146,76 118,86 84,92 48,90 16,80",-10,66,deg)]; p.black(H); p.clip(H); p.flat(turn("20,80 60,78 104,78 132,78 118,90 80,97 40,95",-10,66,deg),mix(R,[P,.24]),false); p.e(); for(let i=0;i<7;i++){ const x=66+i*12, y=82-i*1.9; p.flat([[x-4,y-1,NaN,true],[x+4,y-2,NaN,true],[x,y+7,NaN,true]],W,false); } }
    p.flat(LSNOUT,sk.base); p.clip(LSNOUT); p.flat("8,56 50,66 88,66 122,62 156,50 166,60 150,74 84,86 20,76",pale,false); if(!lino){ p.tone("30,34 48,20 46,40 34,54 40,70 14,74 0,50"); p.flat("62,-36 74,-34 92,-18 114,-6 136,10 148,24 130,20 104,8 80,-6",sk.light,false); } p.e();
    for(const [x,y] of ROWS) scale(p,x,y,7.6,dk,.9); for(let i=0;i<9;i++){ const x=26+i*13.4, y=70-(i>4?(i-4)*(i-4)*.55:0); p.b([[x,y-3,.8],[x+1,y+3,2.8],[x-1,y+9,.8]],K,1,.4); }
    p.ink(LSNOUT,1,9,6.6,{lo:.5}); p.b("52,-28,1 60,-41,4 70,-37,.8",K); p.dot(146,33,4,3,K); p.b("138,28,.6 146,26,2.8 154,31,.6");
    p.b(deg?"152,68,1 120,77,4.6 84,83,5.2 48,83,5 14,71,4.4 -12,58,1":{down:"152,68,1 120,77,4.6 84,82,5.2 48,82,5 18,80,4.8 -8,86,1",smile:"152,68,1 120,77,4.6 84,83,5.2 46,82,5.2 10,66,5 -14,44,1"}[m]||"152,68,1 120,77,4.6 84,83,5.2 48,83,5 14,73,4.6 -10,62,1"); if(m==='smile'||m==='laugh') p.b("-20,36,.6 -26,48,3 -20,60,.6"); if(m==='snarl') strokes(p,"96,8,.6 104,20,3.6 104,34,.6|112,20,.6 120,30,3.4 120,42,.6",K); p.e(); return; }
  if(stage==='fur'){ const k=o.fur; if(k==='plain'||!k) return; p.g('skin-marks'); const m=lino?K:mix(sk.base,[K,.52]);
    if(k==='striped') p.b("30,-84,1 22,-62,8 8,-46,1|-2,-90,1 -14,-66,9 -26,-46,1|-38,-88,1 -48,-62,9 -52,-38,1|-68,-76,1 -76,-46,9 -76,-18,1|-94,-52,1 -98,-22,8 -92,8,1|-108,-10,1 -102,26,8 -88,56,1|-92,60,1 -76,82,7 -52,98,1",m,1,.6);
    if(k==='spotted') for(const [x,y,r] of [[14,-72,7],[-12,-74,8],[-38,-68,8.4],[-62,-54,8],[-84,-30,8],[-58,-26,6.4],[-94,6,7.4],[-70,8,6.4],[-82,40,7],[-66,68,6.6],[-40,94,6],[-28,-44,5.4],[34,-58,5.4]]){ p.dot(x,y,r,r*.8,m); p.dot(x+r*.1,y-r*.1,r*.5,r*.38,lino?sk.base:mix(sk.light,[S,.4])); }
    if(k==='masked') p.b("-106,-4,1 -72,-12,13 -34,-14,15 -8,-10,1",m,1,.5);
    p.e(); return; }
  if(stage==='eyes'){
    const eo=o.eo; p.g('eyes'); for(const e0 of [{side:'near',x:14,y:-4,rx:23,ry:19},{side:'far',x:92,y:-34,rx:10,ry:13}]){ const kz=1+.16*(eo.kid||0), e={...e0,rx:e0.rx*kz,ry:e0.ry*kz}; if(eo.only&&eo.only!==e.side) continue; const N=16, ring=k=>[...Array(N)].map((_,i)=>[e.x+Math.cos(i/N*6.2832)*e.rx*k,e.y+Math.sin(i/N*6.2832)*e.ry*k,NaN]), eye=ring(1), t=clamp_(.24-eo.up*.045,.04,.62), b=clamp_(.08-eo.low*.05,.02,.46), y0=e.y-e.ry+2*e.ry*t, y1=e.y+e.ry-2*e.ry*b, lid=mix(sk.base,[K,.30]);
      p.black(ring(1.20)); p.clip(eye); p.flat(eye,mix(eo.iris,[P,.10]),false); const gx=e.x+eo.gaze[0]*.9+2, gy=e.y+eo.gaze[1]*.8, w=e.rx*(eo.size<1?.12:eo.up>4?.34:.20); p.flat([[gx,gy-e.ry*.86,NaN,true],[gx+w,gy,NaN],[gx,gy+e.ry*.86,NaN,true],[gx-w,gy,NaN]],K,false); p.dot(gx+w+2,gy-e.ry*.34,2.4,2.2,W);
      p.flat([[e.x-40,e.y-40,NaN,true],[e.x+40,e.y-40,NaN,true],[e.x+e.rx*1.2,y0+3,NaN,true],[e.x,y0-1,NaN],[e.x-e.rx*1.2,y0-1,NaN,true]],lid,false); p.b([[e.x-e.rx*1.1,y0-1,2],[e.x,y0-1,4.4],[e.x+e.rx*1.1,y0+3,2]],K); p.flat([[e.x-40,e.y+40,NaN,true],[e.x+40,e.y+40,NaN,true],[e.x+e.rx*1.2,y1-1,NaN,true],[e.x,y1+1,NaN],[e.x-e.rx*1.2,y1-1,NaN,true]],lid,false); p.b([[e.x-e.rx*1.1,y1-1,1.6],[e.x,y1+1,3.2],[e.x+e.rx*1.1,y1-1,1.6]],K); p.e();
      if(e.side==='near'){ for(const [x,y] of [[-14,-22],[-18,-6],[-13,12],[2,22],[20,22]]) p.dot(x,y,2.6,2.2,dk); if(eo.wet) tear(p,20,20); } }
    p.e(); return; }
  if(stage==='brows'){ const b=o.w.brow, i=clamp_(b[0]*.55,-9,8), u=clamp_(b[1]*.5,-6,8), f=(o.w.browFar||b)[0]*.4; p.g('brows'); const B_=[[48,-12+i,NaN,true],[34,-26+i*.8,NaN],[12,-32+(i+u)/2,NaN],[-12,-27+u,NaN],[-28,-16+u,NaN,true],[-24,-30+u,NaN],[-6,-42+u*.8,NaN],[18,-45+(i+u)/2,NaN],[42,-36+i*.8,NaN],[54,-22+i,NaN]]; p.flat(B_,sk.base); p.ink(B_,0,len(B_),5,{lo:.6,ta:0,tb:0}); for(const [x,y] of [[-10,-34+u*.8],[6,-38+(i+u)/2],[22,-37+(i+u)/2],[37,-30+i*.8]]) p.b([[x-2,y-5,.6],[x+1,y,2.6],[x,y+5,.6]],dk,1,.4); p.b([[72,-44+f,1],[88,-53+f*.8,4.6],[106,-46,1]],K); p.e(); return; }
}
const LGREEN=mix(G,[S,.12]);

const body={tall:1.05,wide:1.12,hand:1.08,head:1.10};
// the dice: which colors a fur has, how they look at you
const taste=(inks,iris,furs)=>(w,{p,one})=>{ w.furInk=w.age>.62&&p(.25)?'white':one(...inks); w.iris=one(...iris); w.fur=one(...furs); if(/^(blind|glassy|tired|sunken)$/.test(w.eyes)) w.eyes=one('open','smooth','upturned','narrow'); w.extras=(w.extras||[]).filter(n=>!/^(freckles|mole|birthmark|vitiligo|burn|nosering|lipring|necktattoo|earrings|hoops|hearing)$/.test(n)); };
const TASTE={wolf:taste(['iron','iron','iron','black','pepper','white','brown','ash'],['gold','amber','blue','gold','green'],['plain','plain','plain','masked','patched']),
  fox:taste(['brick','brick','brick','brick','auburn','white','black'],['amber','gold','green','hazel'],['plain','plain','plain','masked']),
  cat:taste(['blond','blond','brown','iron','black','white','two','ash'],['green','gold','amber','blue','green'],['striped','striped','plain','spotted','patched','masked']),
  owl:taste(['brown','brown','ash','white','auburn','iron'],['gold','amber','gold','brown'],['plain','striped','spotted','masked']),
  lizard:(w,o)=>{ taste(['brick','black','teal','blond','brown','violet'],['gold','amber','red','gold'],['plain','plain','striped','spotted','masked'])(w,o); if(o.p(.4)) w.skin=o.one('fern','jade','sea','ochre','coral','blue'); }};
const PEOPLES={
  lizard:{is:'lizard',own:'brick',taste:TASTE.lizard,furs:['plain','striped','spotted','masked'],skins:['fern','jade','sea','ochre','coral','blue','coal'],words:{furInk:'Crest Color',fur:'Scales'},k:1,head:'lizard_',keeps:.35,beast:{...at('lizard_',lizard),kin},skin:(id,SK)=>tint('lizard',LGREEN,.88)(id,SK),traits:{frame:1.0},body:{tall:1.02,wide:.98,head:1.12}},
  fox:{is:'fox',own:'brick',taste:TASTE.fox,furs:['plain','masked','patched','striped'],words:{furInk:'Fur Color',fur:'Fur'},k:1,head:'fox_',keeps:.45,beast:{...at('fox_',fox),kin,skull:FSKULL},skin:coat,traits:{frame:.94},body:{tall:.98,wide:.89,arm:.95,head:1.05}},
  cat:{is:'cat',own:'blond',taste:TASTE.cat,furs:['striped','plain','spotted','masked','patched'],fur:'striped',words:{furInk:'Fur Color',fur:'Fur'},k:1,head:'cat_',keeps:.40,beast:{...at('cat_',cat),kin,skull:CSKULL},skin:coat,traits:{frame:.96},body:{tall:.96,wide:.94,head:1.10}},
  wolf:{is:'wolf',own:'iron',taste:TASTE.wolf,furs:['plain','masked','spotted','striped','patched'],words:{furInk:'Fur Color',fur:'Fur'},k:1,head:'wolf_',keeps:.45,beast:{...at('wolf_',wolf),kin,skull:SKULL},skin:coat,traits:{frame:1.08},body},
  owl:{is:'owl',own:'brown',taste:TASTE.owl,furs:['plain','striped','spotted','masked'],words:{furInk:'Feather Color',fur:'Feathers'},k:1,head:'owl_',keeps:.35,beast:{...at('owl_',owl),kin},skin:coat,traits:{frame:1.02},body:{tall:.96,wide:1.0,head:1.12}}
};
export const FACE={HEADS,SEATS,PEOPLES};
const r=(id,name,more)=>({id,name,world:'road',...more});
export const KIT={people:[['wolf','Wolf'],['fox','Fox'],['cat','Cat'],['lizard','Lizard'],['owl','Owl']].map(([id,name])=>r(id,name)),
  fur:[r('plain','Plain'),r('striped','Striped'),r('spotted','Spotted'),r('masked','Masked'),r('patched','Patched')]};
