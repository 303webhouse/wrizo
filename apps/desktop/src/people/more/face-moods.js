// face-moods.js: six more moods (LEAD). A mood moves lids, brows, mouth and cheeks together, and with some the head bows or lifts its chin; nose, beard, marks, hair and the eyes' own shape stay who they are.
// what the numbers mean. up and low: the lids (see EYE_KINDS). fall: how far the upper lid comes down from where this person carries it, cap: never higher than this, up: never lower; press: how high the lower lid is pushed.
// brow: [inner end, outer end, arch], less is higher; far: the far brow, when it goes another way than the near one. nod: degrees, less than 0 bows the head. beard: [to the front, down, narrower] for whatever grows on the chin. calm: what stays of the lines of age on the forehead (2 all, 1 without the furrow, 0 none).
// less: the mood is laid over this person's own eyes, it does not replace them
import {K,R,T,P,W,mix,at,fmt,len} from '../pieces.js';
const M=f=>at('square',f,'mn','mf'), L_=f=>at('square',f), r1=v=>Math.round(v*10)/10;
const S=(t,...v)=>t.reduce((a,b,i)=>a+(typeof v[i-1]==='number'?r1(v[i-1]):v[i-1])+b);      // numbers in a path, rounded
const teeth=(p,ms,a,b,sk)=>{ if(ms.fangs) for(const s of [a,b]){ p.flat(s,W,false); p.ink(s,1,len(s),2.4,{lo:.6,ta:0,tb:0}); } };      // fangs stay in every mood

// push: what is added where a fringe, a brim, glasses or a beard hide the half of it (LOUD below; loud 0..1). rise: how much of the shade over a deep eye goes when the brow goes up
// ---------------------------------------------------------------- mouths. lips: 1, thin .35, full 1.25: her own, whatever the mood
function sad(p,sk,ms={}){
  const q=1-(ms.lips===undefined?1:ms.lips), d=ms.loud||0;
  p.g('mouth'); p.flat(S`35,107 47,${97+3.2*q} 62,${92+4.6*q} 73,${95+3.6*q} 81,${93+4.2*q} 92,103 83,101 72,102 58,100 46,103`,sk.lipu,false); p.flat(S`45,104 60,101 74,102.5 89,103 87,${112-4*q} 77,${117-6*q} 62,${117.5-6*q} 50,${112.5-4*q}`,sk.lipl,false); p.flat("58,105 72,106 79,107 72,110.4 61,110",mix(sk.lipl,[sk.glow,.5]),false);
  p.b(S`37,105,.5 47,${95.4+3.2*q},2.2 62,${90.2+4.6*q},2.4 73,${93.4+3.6*q},2 81,${91.2+4.2*q},2.2 91.5,100.6,.6`,sk.rim); p.b(S`${25-d},${121+8*d},1 ${30-d},${112+6*d},${5.2+d} 42,${103.4+1.6*d},${5.2+d} 58,${99.4-1.6*d},${4.8+d} 72,${101.8-1.4*d},${5.4+d} 83,${100.6-d},${4.8+d} 92,${105.6+3*d},${4+d} 97,${115+5*d},1`); p.b(S`50,${117.5-5*q},.8 62,${123-5.6*q},4.8 77,${122-5.6*q},4.2 86,${116-5*q},.8`); p.b(S`${19-2*d},${117-3*d},.6 ${17-3*d},129,${3.4+1.8*d} ${21-3*d},${141+3*d},.8`); p.b("50,136,.5 62,132.4,3 77,134.6,.6"); teeth(p,ms,"47,101 54.5,100.4 52,111c","82,101 89.4,103 86,112c",sk); p.e();
}
function angry(p,sk,ms={}){
  const q=1-(ms.lips===undefined?1:ms.lips), d=ms.loud||0;
  p.g('mouth'); p.flat(S`38,103 50,${96+2*q} 63,${93.4+2.6*q} 73,${95.6+2*q} 81,${94+2.4*q} 93,101 84,101 73,102.4 60,101 46,102`,sk.lipu,false); p.flat(S`44,103 60,102 74,103.6 89,102 87,${108.5-2*q} 77,${112-3*q} 62,${112.5-3*q} 50,${109.5-2*q}`,sk.lipl,false);
  p.b(S`${26-2*d},${115+9*d},1 ${31-d},${107+6*d},${5.6+1.2*d} 43,${102.6+d},${6+1.2*d} 60,${101.6-d},${5.4+1.2*d} 73,${103-d},${6.2+d} 85,${101-d},${5.6+d} 94,${104.4+3*d},${4.4+d} 98,${112+6*d},1`); p.b(S`46,${113-3*q},.8 60,${118-3.4*q},5.8 77,${116.8-3.4*q},5 88,${110.6-3*q},.8`); p.b("22,101,.6 18,110,4 21,122,1|29,122,.6 34,127,2.8 42,128,.5"); p.b("52,130,.6 64,127,3.2 77,129.4,.6"); teeth(p,ms,"47,101.6 55,101.4 52.4,112c","82,101.6 89.6,101.6 87,112c",sk); p.e();
}
// crying: lips that are held together, and tremble
function crying(p,sk,ms={}){
  const q=1-(ms.lips===undefined?1:ms.lips);
  p.g('mouth'); p.flat(S`34,107 47,${99+2.4*q} 61,${94.6+3*q} 72,${97.4+2.4*q} 81,${95+3*q} 92,104 86,103 78,100.6 69,103 60,100.6 51,104.6 43,104.4`,sk.lipu,false); p.flat(S`44,106 52,105 60,102 69,104.4 78,102 88,105 85,${112-2*q} 75,${116-3*q} 62,${116-3*q} 50,${112-2*q}`,sk.lipl,false);
  p.b("23,119,1 29,110.4,5 40,104,4.8 51,105,4.4 60,100.8,5 69,103.4,5.2 78,100.8,5 87,104,4.4 94,109,3.6 98,118,1"); p.b(S`47,${117-3*q},.8 60,${122-3.4*q},5 76,${121.4-3.4*q},4.6 87,${115.6-3*q},.8`); p.b("17,113,.6 14,125,3.8 18,138,1");
  p.b("51,131,.5 56,134.6,2.8 62,133,.5|66,136,.5 71,138.4,2.8 77,135.6,.5|57,142,.4 62.5,144.4,2.4 68,142.4,.4|76,128.6,.4 80.6,131,2.4 84,128,.4"); teeth(p,ms,"47,104 54.4,103 51,113c","82,102.4 89,105 85,113c",sk); p.e();
}
// sly: one corner knows something
function sly(p,sk,ms={}){
  const q=1-(ms.lips===undefined?1:ms.lips), d=ms.loud||0;
  p.g('mouth'); p.flat(S`31,91 45,${90.5+1.6*q} 61,${90+3*q} 73,${93.4+2.4*q} 81,${92.4+3*q} 91,100 80,100.6 68,100.4 52,98.6 40,96`,sk.lipu,false); p.flat(S`44,98.4 60,100.4 76,102 90,101 86,${108-3*q} 76,${112-4.4*q} 62,${111-4.4*q} 50,${105.4-3*q}`,sk.lipl,false); p.flat("58,102.6 70,103.4 77,104 70,106.6 60,106",mix(sk.lipl,[W,.36]),false);
  p.b(S`33,88.8,.5 46,${88.8+1.6*q},2 61,${88+3*q},2.4 73,${91.6+2.4*q},2 81,${90.4+3*q},2.2 91,98,.6`,sk.rim); p.b(S`${20-3*d},${79-9*d},1 ${25.4-2*d},${88-5*d},${5.6+d} 38,${95.4-d},${5.4+d} 54,98.8,${4.6+d} 70,100.8,${5+.6*d} 82,100.4,4.6 92,101.6,3.8 97,104.6,1`); p.b(S`54,${113.4-4*q},.8 65,${117-4.4*q},4.4 77,${115.6-4.4*q},3.6 86,${110.6-3*q},.8`); p.b(S`${17-2*d},${70-11*d},.6 ${10-4*d},${80-6*d},${4.2+1.6*d} ${12-2*d},${94-2*d},1`); teeth(p,ms,"41,96.4 48.6,98 45,107.6c","82,100.6 89,101.4 86,111c",sk); p.e();
}
// surprised: the lips have let go
function surprised(p,sk,ms={}){
  const q=1-(ms.lips===undefined?1:ms.lips), MO="57,108 60.4,98.4 67.6,93.8 74,94.6 81,93.6 87.4,98.6 90,108 88,119 81.6,126.6 72,128 63,124 58.4,116";
  p.g('mouth'); p.flat(S`50,109 54,${98+2*q} 63,${88.6+4*q} 74,${89.6+3.4*q} 84,${88.4+4*q} 92,${97.6+2*q} 95,108 90,110 86.4,100 80,96 73.6,97 68,96 61.4,100.4 58,110`,sk.lipu,false); p.flat(S`52,110 58.4,111 63,122 72,126.4 81,125 88,117 90,110 95,110 93,${123-3*q} 84,${133.4-4.4*q} 71,${135-4.4*q} 58,${128-3*q}`,sk.lipl,false);
  p.black(MO); p.clip(MO); p.flat("58,130 65,119.4 73,117.4 82,119 90,130",mix(R,[K,.28]),false); if(!ms.beard) p.flat("60,92 88,92 86,98.6 80,99.6 74,100.4 68,99.6 62,98.6",W,false); p.e();      // under a mustache the hairs would gnaw at the teeth
  p.b(S`51,107,.5 55,${96+2*q},2 64,${86.6+4*q},2.4 74,${87.8+3.4*q},2 84,${86.4+4*q},2.2 92,${95.4+2*q},.6`,sk.rim); p.b("55,111,1 57.4,103,3.4 62,96.6,3.4 68,93.6,3 74,94.6,3.2 81,93.4,3.2 87.6,98,3.8 91,107,2"); p.b("55,109,1 57.6,117,3.6 63,125,4.4 72,129,5 82,127.4,4.4 89,119.4,2.6 91,110,1"); p.b(S`58,${133-3*q},.8 70,${140-4.4*q},4.6 84,${137.4-4.4*q},.8`); p.b("44,96,.6 38,108,3.4 40,122,.8"); teeth(p,ms,"62,96 67.6,94.4 65.4,105c","81,94.6 86,97.4 84,106c",sk); p.e();
}
// proud: closed and level; it does not smile
function proud(p,sk,ms={}){
  const q=1-(ms.lips===undefined?1:ms.lips);
  p.g('mouth'); p.flat(S`37,100 49,${93+3*q} 63,${89.4+4.4*q} 73,${92+3.6*q} 81,${90+4.2*q} 93,99 82,99.6 73,100.8 60,99.4 46,99.6`,sk.lipu,false); p.flat(S`45,100.6 60,100 74,101.6 90,100 88,${109-3.6*q} 78,${114.4-5.4*q} 62,${115-5.4*q} 50,${109.6-3.6*q}`,sk.lipl,false); p.flat("58,103 71,103.6 79,104.4 72,108 61,107.6",mix(sk.lipl,[sk.glow,.55]),false);
  p.b(S`38,98.4,.5 49,${91.2+3*q},2.2 63,${87.6+4.4*q},2.4 73,${90.2+3.6*q},2 81,${88.2+4.2*q},2.2 92.6,97.2,.6`,sk.rim); p.b("29.6,102.4,1 36,101,5.2 49,99.4,5.2 63,99.2,4.8 73.4,100.8,5.4 84,99.4,5 93,100.4,3.8 97.4,102,1"); p.b(S`49,${114-4*q},.8 62,${119.4-4.8*q},4.8 77,${118.4-4.8*q},4.2 87,${112.4-4*q},.8`); p.b("26,102,.6 24.6,110,3.4 28.6,118,.8"); p.b("50,134,.5 64,130.4,3.4 78,133,.6"); teeth(p,ms,"47,99.6 54.6,99 52,110c","82,99.6 89.6,99.8 87,110c",sk); p.e();
}

// ---------------------------------------------------------------- what the mood draws round the eyes and on the cheeks. o: {kid, only: 'near' or 'far' when a patch covers the other eye}
const FOLD="-13,7,.5 2,-4,2.8 20,-12,3.6 38,-17,3.2 49,-26,.5|100,3,.5 92,-10,2.8 82,-16,2.6 75,-26,.4";      // the lid hangs from the raised inner end of the brow
function lines_sad(p,sk,o){
  p.g('mood-lines'); if(o.loud) p.b(S`51,56,.5 42,67,${3.6*o.loud} 34,80,${3.4*o.loud} 29,93,.5`); p.b(FOLD); p.b("58,-30,.8 61,-39,3.4 58,-48,.5"); if(!o.kid) p.b("22,-64,.4 38,-73,3.2 53,-69,2.8 65,-72,.5|30,-82,.4 43,-88,2.6 56,-84,.4"); p.b("43,23,.8 31,31,4 13,34,4 -4,26,.8"); p.b("80,24,.6 87,28.6,3 95,22,.6"); p.e();
}
function lines_angry(p,sk,o){
  p.g('mood-lines'); p.lw*=1+.4*o.loud; if(!o.cut){ p.tone("-20,-4 -2,-14 24,-14 50,-6 60,4 58,14 46,12 36,2 18,-3 2,2 -10,10 -18,8"); p.tone("70,4 76,-8 92,-14 102,-6 98,4 90,0 82,2 75,10"); }      // (cut: in the linocut a tone is black, and here it would be a black eye)
  p.black("55,13 49,4 38,-3 22,-7 6,-7 24,-12 44,-8 57,1 60,10"); p.black("75,12 77,3 82,-3 90,-6 82,-9 75,-3 72,6"); p.b("57,-10,1 61,-24,5.2 57,-37,.8|67,-9,.8 70,-22,4.2 68,-33,.6"); p.b("59,7,.6 65,3,3 73,5,.5"); p.b("43,24,.6 31,29,3.6 12,30,3.8 -7,22,.8"); p.b(o.kid?"47,60,.6 40,68,3 34,78,3 31,88,.6":"51,54,1 41,65,5 31,78,5.4 27,93,1"); p.b("-33,82,.6 -24,96,4 -22,112,3.2 -29,126,.6"); p.e();
}
const TEAR=mix(W,[T,.14]);
function lines_crying(p,sk,o){
  p.g('mood-lines'); p.b(FOLD); p.b("58,-32,.8 61,-41,3.6 58,-50,.5"); if(!o.kid) p.b("22,-66,.4 38,-75,3.2 53,-71,2.8 65,-74,.5"); p.b("46,18,.8 38,25,3.6 31,28,.6|20,30,.6 8,29,4 -8,20,1"); p.b("79,20,.6 82,24,2.4 84,25,.4|91,25,.4 94,22,2.4 97,17,.6");
  if(o.only!=='far'){ p.flat("37,9 34,16.6 30,22.6 29,34 30.2,46 30.4,56 32.6,64 32.6,72.4 27.6,78 21.8,77.4 18.2,71.8 19.4,64 23.6,56 24.8,46 23.6,34 22,23.6 17.4,17 13,11.6 25,13",TEAR,false); p.b("35,16,.5 30.4,22.6,1.9 29.4,34,2.1 30.6,46,2.3 30.8,56,2.1 33,64,2.7 32.8,72.6,3.3 27.6,78.4,3.7 21.6,77.8,3.1 17.8,71.8,2.1 19.2,63.6,1.3 23.4,55.8,1 24.6,46,.9 23.4,34,.9 21.8,24,.4"); p.dot(23.2,70,1.7,2.8,W); }
  if(o.only!=='near'){ p.flat("91,10 89.6,17 88.6,26 90,36 90.4,44 92.8,51 92,58.4 87.8,61 83.4,58.4 83.4,51 86.4,44 86,36 84.4,26 83,17 80.4,11 86,12.6",TEAR,false); p.b("90,17,.4 89,26,1.8 90.4,36,2 90.8,44,1.9 93.2,51,2.5 92.2,58.6,2.9 87.8,61.4,3.1 83.2,58.6,2.3 83.1,51,1.2 86.2,44,.9 85.8,36,.8 84.2,26,.4"); p.dot(86.4,55,1.4,2.2,W); }
  p.e();
}
function lines_sly(p,sk,o){
  p.g('mood-lines'); if(o.loud) p.b(S`${44},26,.5 30,${33},${3.4*o.loud} 10,${34},${3.4*o.loud} -8,${27},.5|-21,16,${2.8*o.loud} -36,24,.4`); if(!o.kid) p.b("-10,-52,.4 10,-64,3.4 32,-62,3 48,-53,.5|4,-74,.3 20,-79,2.4 36,-76,.4"); p.b("63,-14,.6 66,-25,3.4 64,-34,.5"); p.b("43,20,.8 31,26,4 12,27,4 -7,20,.8"); p.b("-19,4,3 -33,-1,.4|-20,10,2.8 -35,12,.4"); p.e();
}
function lines_surprised(p,sk,o){
  p.g('mood-lines'); if(!o.kid) p.b("-6,-64,.4 16,-73,3.6 42,-72,3.4 62,-68,2.6 84,-66,.5|2,-81,.4 24,-88,3 48,-86,2.6 70,-82,.4"); p.b("40,26,.6 29,31,3 12,31,3 0,26,.6"); p.e();
}
function lines_proud(p,sk,o){
  p.g('mood-lines'); p.b("42,22,.6 30,27.4,3 12,28,3 -4,22,.6"); if(!o.kid) p.b("-14,-54,.4 6,-68,3 30,-66,2.6 46,-56,.4"); p.e();
}

const EVEN={arched:[0,0,-13],fine:[0,0,-6],young:[0,0,-5],heavy:[0,0,-3],wild:[0,0,-3],bushy:[0,0,-3],none:[0,0,-3],scarred:[0,0,-3],joined:[0,0,-3],worried:[14,-6,0]};      // what a brow must lose of its own shape before it can turn: an arched one stays arched in anger and only looks clever
const DROP={6:[-2,2],7:[-1,6],8:[-1,9],9:[-1,11],10:[-2,12],11:[0,12],12:[0,12],13:[2,11],14:[3,7],15:[2,2]};      // the jaw lets go
// measured in the Graphic Novel (how much of the brows is still seen) and guessed from sixty heads: where somebody read a mood wrongly, it was hidden
const LOUD={hair:{wavybangs:.5,fringe:.5,wild:.4,bigcurls:.4,sidebraid:.4,sideswept:.4,pixie:.3,wet:.3},beard:{full:.5,curly:.6,long:.5,wild:.6,forked:.5,braided:.5,walrus:.7,handlebar:.4,mustache:.4,wispy:.3,stubble:.2},eyes:{deep:.2,narrow:.3,smooth:.2,sleepy:.2,heavy:.2,sunken:.2},head:{baby:.3,child:.1},
  extras:{sunglasses:1,goggles:1,halfmask:.8,cateye:.5,squareglasses:.5,glasses:.3,brass:.3,monocle:.3,straw:.6,helm:.5,witch:.5,tophat:.5,cowboy:.6,pith:.5,wizard:.5,trilby:.5,hat:.5,bowler:.5,hood:.3,hunter:.3,fascinator:.3}};
export const FACE={
  LOUD,
  MOODS:{
    sad:{mouth:'sad',less:1,fall:3,cap:-1.2,gaze:[1.4,4.6],lid:1,crease:0,brow:[-19,5,-2],even:EVEN,calm:0,nod:-6,beard:[-3,13,.10],push:{brow:[-6,2,0],nod:-3,beard:[0,7,.03],fall:.6}},
    angry:{mouth:'angry',less:1,fall:1.6,cap:-.6,press:-3.4,gaze:[2.6,-.4],crease:0,brow:[14,-5,-1],even:EVEN,calm:0,nod:-4,beard:[6,-3,-.06],push:{brow:[8,8,0],nod:-2.4,beard:[3,-1,-.03],press:-.8}},
    crying:{mouth:'crying',less:1,fall:1.6,cap:.6,press:-4.2,gaze:[.6,2.2],wet:1,crease:0,brow:[-21,4,-2],even:EVEN,calm:0,nod:-5,beard:[-2,8,.06]},
    sly:{mouth:'sly',less:1,fall:2.6,cap:-1.8,press:-4.2,gaze:[-7.4,.6],brow:[-9,-14,4],far:[8,0,0],calm:1,nod:-3,beard:[0,0,0],push:{brow:[-3,-3,1],gaze:[-1.8,0],press:-1.2,nod:-3}},
    surprised:{mouth:'surprised',less:1,up:6.8,gaze:[.6,.4],size:.82,brow:[-16,-15,3],calm:0,nod:2,rise:.5},
    proud:{mouth:'proud',less:1,fall:4.2,cap:-3.6,gaze:[1.8,3.4],lid:1,brow:[-7,-13,5],calm:1,nod:12.5,rise:.5,push:{brow:[-4,-4,0],nod:2}}
  },
  MOUTHS:{sad:M(sad),angry:M(angry),crying:M(crying),sly:M(sly),surprised:M(surprised),proud:M(proud)},
  MOOD_SEATS:{sad:{mn:[-3,9],mf:[1,6]},angry:{13:[-2,1],14:[-3,1],15:[-3,0],mn:[-2,3],mf:[1,2]},crying:{mn:[-4,8],mf:[1,6]},sly:{mn:[-4,-8],mf:[0,1]},surprised:{...DROP,mn:[6,-9],mf:[-4,-9]},proud:{mn:[-1,0],mf:[1,0]}},
  MOOD_LINES:{sad:L_(lines_sad),angry:{...L_(lines_angry),lino:(p,sk,o)=>lines_angry(p,sk,{...o,cut:1})},crying:L_(lines_crying),sly:L_(lines_sly),surprised:L_(lines_surprised),proud:L_(lines_proud)}
};
// (their names and their order in the kit stand in cast.js, KIT.mood)
