// lino-own.js: pieces that need a drawing of their own in the linocut (LEAD). A dot screen is soft, a cut is black: where the Graphic Novel lays half a face or a whole neck in dots, the knife would make a young woman old.
//   young: 1 at twenty-five and under, 0 from fifty on. What is drawn in dots here is what the knife turns into black with cuts in it.
import {parse,fmt} from '../pieces.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), young=w=>w?clamp(Math.max(w.young||0,w.kid||0)):0, tiny=p=>p.k<.42?1:0;
/** the edge of a shade, drawn back toward the ear and the jaw */
const back=(t,by)=>parse(t).map(([x,y,v,c])=>[x>-60?x-by*(y<-104?0:y<-60?(y+104)/44:y<84?1:y<140?1-(y-84)/70:.2):x,y,v,c]);
const SIDE="-140,-150 -40,-118 -26,-100 -18,-80 -20,-56 -26,-38 -22,-18 -22,2 -16,20 -2,32 0,46 -8,60 -8,74 2,90 9,106 8,122 18,137 32,150 44,170 -140,170", SOFT="-140,-150 -40,-118 -30,-96 -26,-70 -32,-44 -34,-18 -32,4 -30,24 -24,44 -22,62 -14,82 -4,102 4,120 18,137 32,150 44,170 -140,170";
const mid=(a,b,t)=>a+(b-a)*t, blend=(A,B,t)=>A.map((a,i)=>a.map((v,j)=>mid(v,B[i][j],t)));
// where the black of the cheek ends: at fifty, and at twenty-five
const FIFTY=[[-52,-118],[-44,-96],[-44,-70],[-50,-44],[-52,-18],[-46,8],[-34,30],[-27,50],[-28,70],[-20,90],[-7,110],[10,130],[32,150],[44,172]], TWENTY=[[-66,-118],[-64,-96],[-64,-70],[-66,-44],[-67,-18],[-67,8],[-65,30],[-60,50],[-51,70],[-38,90],[-20,111],[2,131],[30,151],[44,172]];
/** light thrown back by the collar: one long thin cut along the jaw and a short one after it. It parts the head from the neck where both are black */
const jaw=(p,sk,w=1)=>p.b(fmt("-71,72,.3 -66,93,%g -54,111,%g -36,125,.3|-28,129,.3 -10,138,%g 12,147,.3|-58,82,.3 -52,96,%g -41,108,.3",3.8*w,4.4*w,3.6*w,2.4*w),sk.base);
/** teeth of black along that edge, side by side: long and short by turns, longest in the middle, each lying the way the cheek turns there and ending in a point. a..b: from which point of the edge to which; dir: the way the first and the last one point */
function teeth(p,edge,a,b,n,len,w,dir,bow=.1){
  const at=u=>{ const v=a+(b-a)*u, i=Math.min(edge.length-2,Math.floor(v)), f=v-i; return [mid(edge[i][0],edge[i+1][0],f),mid(edge[i][1],edge[i+1][1],f)]; }, out=[];
  for(let i=0;i<n;i++){ const u=(i+.5)/n, [x,y]=at(u), l=len*(.5+.5*Math.sin(Math.PI*(.12+.76*u)))*(i%2?.62:1)*(i%3===2?.86:1), t=mid(dir[0],dir[1],u)*Math.PI/180, c=Math.cos(t), s=Math.sin(t), W=w*(i%2?.8:1);
    out.push(fmt('%g,%g,%g %g,%g,%g %g,%g,%g %g,%g,.3',x-c*7,y-s*7,W,x+c*l*.3-s*l*bow*.7,y+s*l*.3+c*l*bow*.7,W*.86,x+c*l*.66-s*l*bow,y+s*l*.66+c*l*bow,W*.5,x+c*l,y+s*l)); }
  p.b(out.join('|'));
}
function side(p,sk,w){
  const y=young(w), s=tiny(p), old=w&&w.old>.35; p.g('shade');
  if(old){ p.tone(SIDE); p.tone("44,-8 40,-20 22,-26 0,-23 -20,-10 -22,6 -8,4 6,-6 20,-9 34,-5"); p.black("-100,-70 -62,-66 -52,-34 -52,-4 -55,20 -58,40 -65,58 -73,68 -90,54"); p.feather("-52,-20 -52,2 -55,24 -59,42 -68,62",31,14,15,5.6); p.feather("-73,70 -66,98 -48,120",22,-7,9,4.6); p.e(); return; }
  const E=blend(FIFTY,TWENTY,Math.min(1,y+.25*s)); p.black([[-140,-150],...E,[-140,172]].map(a=>[a[0],a[1],NaN,false]));
  if(!s){ teeth(p,E,1.2,4.6,Math.round(mid(7,4,y)),mid(24,11,y),mid(6.4,4.6,y),[6,20]); teeth(p,E,5,9.6,Math.round(mid(9,6,y)),mid(34,17,y),mid(7,5.4,y),[26,8]); jaw(p,sk); }
  p.e();
}
function soft(p,sk,w){
  const y=young(w), s=tiny(p); p.g('shade'); p.black([[-140,-150],...TWENTY,[-140,172]].map(a=>[a[0],a[1],NaN,false])); if(!s){ teeth(p,TWENTY,5.4,9.4,5,13,4.8,[24,6]); jaw(p,sk,.8); } p.e();
}
/** what thinness draws under a cheekbone: one blade of black that runs out toward the mouth, shorter in the young */
function hollow(p,sk,t,w){
  if(w&&w.old>.35){ p.g('hollow'); p.tone("-58,20 -40,30 -20,34 0,42 14,56 16,74 6,66 -8,58 -24,56 -36,62 -44,80 -56,76"); p.feather("-55,30 -52,46 -46,62",30,9,5,3.6+1.8*t); p.b(fmt("-26,29,.5 -6,36,%g 10,40,.6",1.6+1.2*t)); p.e(); return; }
  const f=(.45+.55*t)*(1-.4*young(w)), N=NaN; p.g('hollow'); p.black([[-68,12,N],[-50,26,N],[-30,34,N],[mid(-32,-8,f),mid(42,46,f),N],[mid(-20,14,f),mid(54,70,f),N,true],[mid(-34,-10,f),mid(52,58,f),N],[mid(-42,-28,f),mid(58,60,f),N],[-46,74,N],[-54,88,N],[-70,88,N]]); p.e();
}
/** the neck: the shadow of the chin is one clean shape with a knife's edge, the side away from the light is dark, and two or three single strokes run down from it. (In dots it was the whole neck; cut, that became a comb: tendons on a child, a beard on a woman.) Only the old keep the whole neck in lines */
function neck(p,sk,thin=0,up=0,w){
  const t=thin, m=Math.max(0,Math.min(20,t)), u=(...v)=>v.map(([y,f])=>y-up*f), NK=fmt("%g,26 %g,68 %g,110 %g,160 -60,206 0,240 56,242 %g,198 72,150 60,110 -30,34",-98-m*.35,-96+t*.12,-91+t*.55,-93+t,80-t*.3), full=w&&w.old>.35, L=-93+t;
  p.g('neck'); p.flat(NK,sk.base); p.clip(NK); p.flat(fmt("40,%g 58,%g 74,%g 84,196 70,240 40,240 34,214",...u([170,1],[176,1],[176,1])),sk.light,false);
  if(full){ p.tone(fmt("-110,20 -120,210 40,250 34,214 52,200 60,%g 100,%g 100,60 0,60",...u([176,1],[170,1]))); p.black(fmt("-116,20 -118,%g -78,%g -60,%g -44,%g -24,%g 2,%g 28,%g 54,%g 70,%g 84,%g 70,60 -30,20",...u([170,.4],[166,.5],[154,.6],[146,.7],[150,.8],[166,.9],[178,1],[181,1],[172,1],[140,1]))); p.feather(fmt("-66,%g -40,%g -14,%g 14,%g 46,%g",...u([158,.6],[147,.7],[156,.85],[172,.95],[180,1])),-5,26,10,4.6); }
  else{ p.black(fmt("-126,20 -126,214 %g,228 %g,206 %g,%g %g,%g -36,%g -12,%g 14,%g 40,%g 60,%g 74,%g 84,%g 70,60 -30,20",L+4,L+15,L+17,...u([184,.3]),L+22,...u([164,.6],[152,.7],[157,.82],[170,.92],[180,1],[180,1],[170,1],[140,1])));
    p.b(fmt("%g,%g,3.4 %g,%g,3 %g,%g,.4|%g,%g,2.8 %g,%g,2.2 %g,%g,.4",L+27,170-up*.6,L+30,192-up*.4,L+38,212,-22+t*.2,160-up*.75,-18+t*.2,180-up*.6,-9+t*.2,196-up*.3)); }
  p.e(); p.b(fmt("%g,60,3 %g,110,5 %g,160,4 %g,190,2",-96+t*.12,-91+t*.55,L,-96+t)); p.e();
}
/** a fin for an ear: clean skin between black ribs. (With a rim of dots it was black on black hair) */
function finned(p,sk){ const E="-70,-16 -84,-32 -110,-62 -150,-78c -139,-48c -168,-34c -141,-14c -157,12c -126,14c -122,36c -100,38 -86,53 -75,48 -69,26"; p.g('ear'); p.flat(E,sk.base); p.b("-86,-16,4.6 -114,-46,3.6 -146,-75,.6|-90,-5,4.6 -126,-20,3.6 -163,-33,.6|-91,8,4.6 -122,9,3.4 -153,11.4,.6|-88,22,4 -106,29,3 -120,35,.6"); p.black("-80,-6 -88,2 -90,16 -84,28 -77,24 -78,12 -75,4"); p.ink(E,0,12,6.4,{lo:.75}); p.b("-79,-18,1 -89,-14,3.4 -94,2,3.8 -90,24,1"); p.e(); }
export const HANDS={lino:{FACE:{SHADES:{side,soft},NECK:neck,HOLLOW:hollow,EARS:{finned}}}};
