// figure.js: the same people on their feet (or seated), on top of cast.js. The head is the face kit's own head.
//
//   drawFigure(ctx, who, {x, y, k, light})     x,y = the ground between the feet; k = 1: a grown person of middle height is 700 units tall
//   figureToSVG(who, {w, h, k, light})         the same strokes as text
//   figurePlaces(who, {x, y, k})               where a press lands: {head:[x,y,r], ..., whole:[left,top,width,height]}
//   dress(seed, world, held)                   clothes for a person who has a face: world 'today' | 'noir' | 'road'
//   wardrobe(who)                              WEAR without what a child is not offered
//
// who = the face's own list, and: height 0..1, posture, pose, top, bottom, shoes, held; extras may hold 'hand', 'leg', 'blade'. chair: 'wheelchair' seats somebody in the modern chair and leaves the hands free for held. coat: null = no coat (then there is always a top).
import {INNER,KIT,roll} from './core.js';
import * as D from './wear.js';
import {MORE,shelf} from './more/index.js';
import {ten,line} from './more/deal-ten.js';                                          // inside one throw of ten nobody shares a garment or a thing
/** the hand by its name. One that paints a face by itself (person) brings a pen of its own for the whole figure, made when it is first asked for: wholeOf(the wardrobe) */
const handOf=n=>{ const h=INNER.handOf(n); return h.wholeOf?h.wholeOf(D):h; }, NO_HEAD=[{id:'hair-back',ops:[]},{id:'head',ops:[]}];      // a hand with a head of its own: the kit's need not be drawn
shelf({boxes:D,which:'BODY'});                                                 // garments, things held, chairs and poses of every other file
const {Pen,keep,MEMO,hash,layers,palette,screen,grain,SCREEN,settle,clamp,ramp,way,r2}=INNER;
const F=1.42, HEAD=.248;                                         // F: the drawings' unit against ours (they stand 493 tall); HEAD: a head against its body
const list=(...a)=>a.map(([id,name,more])=>({id,name,...more})), GROWN={held:['case'],shoes:['heels'],top:INNER.GROWN.top||[],coat:INNER.GROWN.coat||[],bottom:['pencil']}, PLAIN={top:'dress',coat:null,shoes:'sneakers',bottom:'skirt',held:null};      // not for a child, and what a child gets instead
export const WEAR={
  coat:KIT.coat, top:KIT.top, bottom:list(['trousers','Dark Trousers'],['jeans','Jeans'],['skirt','Skirt',{roll:'wk'}],['pencil','Pencil Skirt',{roll:'w'}],['long','Long Skirt',{roll:'w'}],['shorts','Shorts'],['breeches','Breeches']), shoes:list(['dark','Dark Shoes'],['sneakers','Sneakers'],['boots','Boots'],['heels','Heels',{roll:'w'}],['tall','Tall Boots']), held:list([null,'Nothing'],['phone','Phone'],['cup','Paper Cup'],['mug','Tin Mug'],['bag','Bag'],['case','Cigarette Case'],['file','File Folder'],['lamp','Flashlight'],['staff','Staff'],['lantern','Lantern'],['letter','Letter'],['cane','Cane'],['crutches','Crutches'],['wheelchair','Wheelchair']),
  pose:list(['standing','Standing'],['pockets','Hands in Pockets'],['folded','Arms Folded'],['holding','Holding'],['seated','Seated']), extras:list(['hand','Metal Hand'],['leg','Wooden Leg'],['blade','Running Blade']), posture:list(['upright','Upright'],['easy','Easy'],['slumped','Slumped'],['stooped','Stooped']),
  chair:list([null,'No Chair'],['wheelchair','Wheelchair'])
};
shelf({lists:WEAR,which:'WEAR',then(){ for(const g of ['bottom','shoes','held','coat','top']) for(const o of WEAR[g]) if(o.grown&&!GROWN[g].includes(o.id)) GROWN[g].push(o.id); }});
const POSE=id=>D.POSES[id]||null, chairOf=id=>id==='wheelchair'?'wheel':D.CHAIRS[id]&&id!=='wood'&&id!=='wheel'?id:null;

// ---------------------------------------------------------------- a body: how wide at every height, how tall, how bent
function smooth(X,Y){                                            // monotone curve through points: never overshoots
  const n=X.length, d=[], m=[]; for(let i=0;i<n-1;i++) d.push((Y[i+1]-Y[i])/(X[i+1]-X[i])); m[0]=d[0]; m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++){ if(d[i-1]*d[i]<=0) m[i]=0; else{ const a=X[i]-X[i-1], b=X[i+1]-X[i], w1=2*b+a, w2=b+2*a; m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]); } }
  return x=>{ if(x<=X[0]) return Y[0]; if(x>=X[n-1]) return Y[n-1]; let i=0; while(x>X[i+1]) i++; const h=X[i+1]-X[i], t=(x-X[i])/h, u=1-t; return (1+2*t)*u*u*Y[i]+t*u*u*h*m[i]+t*t*(3-2*t)*Y[i+1]-t*t*u*h*m[i+1]; };
}
const LV=[-520,-448,-408,-388,-330,-288,-268,-235,-160,-98,-14,10];
const THIN=[.76,.77,.77,.75,.73,.70,.66,.69,.71,.75,.86,.86], MID=[.92,.92,.93,.92,.91,.90,.89,.90,.90,.91,.96,.96], WIDE=[1.05,1.06,1.13,1.16,1.28,1.42,1.52,1.47,1.31,1.22,1.12,1.12], BELLY=[0,0,0,0,3,7,9,8,4,2,0,0];
const frame=(h,w)=>INNER.traits(h,w).frame||1;      // the head decides the frame: narrow necks have narrower shoulders
const LEAN={upright:-1.5,easy:2,slumped:12,stooped:27};
const POSES=['standing','pockets','folded','holding','seated'];
// arms: shoulders ride on the bent spine, wrists go where the pose wants them, elbows follow from the length of the bones
function reach0(S,T,a,b,side){ let x=T[0]-S[0], y=T[1]-S[1], d=Math.hypot(x,y)||1; const m=(a+b)*.996; if(d>m){ T=[S[0]+x/d*m,S[1]+y/d*m]; d=m; } const q=Math.atan2(y,x)+side*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)); return {S,E:[S[0]+Math.cos(q)*a,S[1]+Math.sin(q)*a],T}; }
function arms(f){
  const s=f.hs, w=Math.max(0,f.weight), up=(f.ink?92:97)*s*(1-.04*f.kid), low=(f.ink?79:84)*s*(1-.04*f.kid), N=f.W(-49,-377), F_=f.W(54,f.ink?-377.6:-379), h=Math.PI/180, A={near:null,far:null,behind:true}, reach=f.ink?(S,T,a,b,side)=>{ const q=Math.min(1.07,Math.max(1,Math.hypot(T[0]-S[0],T[1]-S[1])/((a+b)*.994))); return reach0(S,T,a*q,b*q,side); }:reach0;      // ink: arms a little shorter, and what lies just out of reach is still reached
  const hang=()=>{ if(f.ink){ const L=(up+low)*.9965; A.near=reach(N,[N[0]-3*s-7*w,N[1]+L],up,low,1); A.near.hand='easy'; A.near.a=-3*h; A.far=reach(F_,[F_[0]+4*s+6*w,F_[1]+L],up,low,-1); A.far.hand='easy'; A.far.a=-3*h; return; } A.near=reach(N,[N[0]-9*s-9*w,N[1]+176*s],up,low,1); A.near.hand='easy'; A.near.a=-4*h; A.far=reach(F_,[F_[0]+13*s+8*w,F_[1]+175*s],up,low,-1); A.far.hand='easy'; A.far.a=-6*h; };
  hang();
  if(f.pose==='pockets'){ A.near=reach(N,f.W(-38,-238),up,low,1); A.far=reach(F_,f.W(50,-240),up,low,-1); A.near.hidden=A.far.hidden=true; A.behind=false; const [a,b]=f.W(-37,-238), [c,d]=f.W(50,-240), z=f.arm; A.near.pocket=[[a-13*z,b-12*z,1.4],[a+1*z,b+1*z,5],[a+13*z,b+13*z,1.4]]; A.far.pocket=[[c+12*z,d-12*z,1.4],[c+1*z,d+1*z,5],[c-9*z,d+13*z,1.4]]; }
  if(f.pose==='folded'){ A.near=reach(N,f.W(30,-312),up,low,1); A.near.hidden=true; A.far=reach(F_,f.W(-24,-326),up,low,-1); A.far.hand='flat'; A.far.a=78*h; A.far.flip=-1; A.behind=false; A.cross=true; }
  if(f.pose==='holding'){ A.near=reach(N,f.ink&&!f.held?f.W(-4,-268):f.W(0,-306),up,low,1); A.near.hand='flat'; A.near.a=-92*h; }
  if(f.seat){ const t=27*f.sit.leg, a=f.sit.near[0], b=f.sit.far[0]; A.behind=false; A.near=reach(N,[a[0]+60*s,a[1]-t*1.02],up,low,1); A.near.hand='flat'; A.near.a=-74*h; A.far=reach(F_,[b[0]+(f.ink?46:62)*s,b[1]-t*.96],up,low,f.ink?-1:1); A.far.hand='flat'; A.far.a=-72*h; if(D.CHAIRS[f.sit.chair].rim){ A.near=reach(N,[-22*s,-167*s],up,low,1); A.near.hand='fist'; A.near.a=-18*h; } A.lapFar=true; }
  const CH=f.seat&&D.CHAIRS[f.sit.chair];
  const H_=f.held&&D.HELD[f.held], H=H_&&(H_.at||H_.arms)?H_:null, C=f.coat&&D.COATS[f.coat], tools={reach,up,low,N,F_,s,w,h,hang,H}, own=pz=>pz&&pz.arms&&pz.arms(f,A,tools);
  A.thrown=!!(C&&C.cape&&!f.seat&&(H&&(H.both||H.mine==='far')||f.poser&&f.poser.arms)); if(CH&&CH.arms) CH.arms(f,A,tools); own(f.poser);      // thrown: the cloak hangs back over the shoulders, so that the arms are free
  if(f.iron&&!f.seat&&f.left){ if(f.pose==='pockets'){ const o=A.near; hang(); A.near=o; A.behind=true; } } else if(f.iron&&!f.seat){ if(f.pose==='pockets'){ const o=A.far; hang(); A.far=o; A.behind=false; } if(f.pose==='folded'){ A.near=reach(N,f.W(36,-318),up,low,1); A.near.hand='flat'; A.near.a=-84*h; A.far=reach(F_,f.W(-8,-306),up,low,-1); A.far.hidden=true; A.cross=false; } }
  if(H&&f.seat){
    const t=27*f.sit.leg, top=f.sit.near[0][1]-t; if(H.at==='up'){ A.near=reach(N,f.W(10,-292),up,low,1); A.near.hand=H.hand||'hold'; A.near.a=-4*h; } if(H.at==='under'){ A.near=reach(N,f.W(-10,-232),up,low,1); A.near.hand='flat'; A.near.a=-66*h; }
    if(H.at==='down'){ A.near=reach(N,[f.sit.near[0][0]+(f.held==='bag'?62:76)*s,top-(f.held==='bag'?82:74)*s*f.hand],up,low,1); A.near.hand='fist'; A.near.a=0; } if(H.at==='pole'||H.at==='stick'){ A.far=reach(F_,[Math.max(f.sit.far[1][0],f.sit.near[1][0])+34*s,H.at==='pole'?-236*s:-182*s],up,low,1); A.far.hand='fist'; A.far.a=0; }
  }
  if(H&&!f.seat){
    if(f.pose==='folded'){ hang(); A.behind=true; A.cross=false; } const near=(T,hand,a)=>{ A.near=reach(N,T,up,low,1); A.near.hand=hand; A.near.a=a*h; };
    if(H.at==='up') near(f.W(8,-292),H.hand||'hold',-4); if(H.at==='down') near([N[0]-11*s-10*w,N[1]+172*s],'fist',0); if(H.at==='stick') near([N[0]-15*s-10*w,N[1]+165*s],'fist',0); if(H.at==='under'){ near(f.W(-14,-226),'flat',-62); }
    if(H.at==='pole'){ A.far=reach(F_,[f.W(f.coat&&D.COATS[f.coat].cape?108:96,-290)[0]+(f.coat&&D.COATS[f.coat].cape?5*s:0),-282*s-(f.up||0)],up,low,1); A.far.hand='fist'; A.far.a=0; A.behind=true; if(f.pose==='pockets') A.mixed=true; }
    if(H.at==='crutches'){ near([N[0]-24*s-12*w,N[1]+160*s],'fist',0); A.far=reach(F_,[F_[0]+26*s+10*w,F_[1]+160*s],up,low,-1); A.far.hand='fist'; A.far.a=0; A.behind=true; A.mixed=false; }
  }
  if(C&&C.cape&&!f.seat&&!A.thrown){                                          // under a cloak: arms stay inside; what is held comes through the opening
    A.cape=true; A.cross=false; const up_=H&&H.at==='up'||(f.pose==='holding'||f.iron&&!f.left)&&!H, down=H&&(H.at==='down'||H.at==='stick'), file=H&&H.at==='under'; if(file){ A.near=reach([N[0]+17*s,N[1]+4*s],f.W(12,-228),up,low,1); A.near.hand='flat'; A.near.a=-66*h; } A.near.show=!!(up_||down||file||H&&H.at==='crutches'); A.far.show=!!H&&(H.at==='pole'||H.at==='crutches');
    const M=[N[0]+17*s,N[1]+4*s]; if(up_){ A.near=reach(M,f.W(H?4:2,-296),up,low,1); A.near.hand=H?H.hand||'hold':'flat'; A.near.a=(H?-4:-86)*h; A.near.show=true; } if(down){ A.near=reach(M,f.W(8,-248),up,low,1); A.near.hand='fist'; A.near.a=0; A.near.show=true; }
  }
  if(C&&C.hides&&f.pose==='folded'&&!H&&!f.seat){ hang(); A.cross=false; A.behind=true; }      // folded arms do not show under a poncho
  own(H); if(A.cape&&H&&(H.at==='up'||H.at==='down')) A.near.show=true;                       // a thing held may set the arms itself
  { const T_=!f.seat&&!C&&D.TOPS[f.top]; if(T_&&T_.arms) T_.arms(f,A,tools); }                 // a gown may say where the idle hand lies: on the drapery of a bustle, not beside it
  A.over=!A.cape&&(A.cross||A.front||f.seat&&!!H||H&&(H.at==='up'||H.both)||f.pose==='holding'&&!H);
  f.arms=A;
}
/** a flat shoe seen from the side: drawn long and low, so it stands here a little shorter in front of the shin and higher over the instep */
const shoe_=(f,x,y)=>f.boot||f.shoes==='heels'?[x,y]:[x>-22?-22+(x+22)*.80:x,y<0?y*1.16:y];
function sit(f){                                                 // feet go where the ankles are: turned as the pose turns them, and what reaches above the ankle leans with the shin
  const z=1-.23*f.kid, tall=D.SHOES[f.shoes].boot==='tall', foot=(J,a)=>{ const [,Q,A]=J, set=a!==undefined, th=set?Math.atan2(Q[0]-A[0],A[1]-Q[1]):0, r=a||0, L=set?Math.min(1,Math.hypot(Q[0]-A[0],Q[1]-A[1])/(107*f.hs)):1; return (x,y)=>{ [x,y]=shoe_(f,x,y); const u=(x+30)*z*(1+.5*(f.hs-1)), v=(y+14)*f.hs*(tall&&!set?.88:1), t=clamp((-v/f.hs-2)/26,0,1), g=r+(th-r)*t*t*(3-2*t), c=Math.cos(g), q=Math.sin(g), h=v<0?v*(1+(L-1)*t):v; return [A[0]+u*c-h*q,A[1]+u*q+h*c]; }; };
  f.feet=[foot(f.sit.far,f.sit.farFoot),foot(f.sit.near,f.sit.nearFoot)];
}
export function body(who,hand,left=false){                                 // hand: another hand may ask for longer legs (hd.legs)
  const hd_=hand?handOf(hand):{}, w0=settle(who), Me=(INNER.B.PEOPLES[w0.people]||{}).body||null, me=(n,d=1)=>Me&&Me[n]||d, lg=(hd_.legs||1)*me('legs'), w=hd_.ink&&who.tint?Object.assign(Object.create(w0),{tint:who.tint}):w0, bd=hd_.build?hd_.build(who,w):null, ink_=!!hd_.ink, has=n=>who[n]!==undefined, h=has('height')?clamp(+who.height,0,1):.5, wt=w.weight, kid=w.way==='new'?w.kid:w.child, f={w,kid,weight:wt,height:h,left,ink:ink_};
  f.posture=LEAN[who.posture]!==undefined?who.posture:kid>.5?'upright':'easy'; f.pose=POSES.includes(who.pose)||POSE(who.pose)?who.pose:'pockets'; f.coat=who.coat===null?null:D.COATS[who.coat]?who.coat:w.coat===null?null:'trench'; const C=f.coat&&D.COATS[f.coat]; f.top=D.TOPS[who.top]?who.top:C?C.under:'jumper'; f.bottom=D.BOTTOMS[D.TOPS[f.top].own]?D.TOPS[f.top].own:D.BOTTOMS[who.bottom]?who.bottom:'trousers'; f.shoes=D.SHOES[who.shoes]?who.shoes:'dark'; if(kid>.4){ for(const g of ['top','coat','shoes','bottom']) if(GROWN[g].includes(f[g])) f[g]=PLAIN[g]; const o=D.TOPS[f.top].own; if(o&&D.BOTTOMS[o]) f.bottom=o; }      // the same rule as wardrobe(), also for a list that says otherwise
  f.wheel=chairOf(who.chair)||chairOf(who.held); f.held=D.HELD[who.held]&&!(kid>.4&&GROWN.held.includes(who.held))?who.held:chairOf(who.held)?who.held:null; let pz=POSE(f.pose); if(f.wheel&&pz&&pz.legs){ f.pose='seated'; pz=null; } f.poser=pz;                // on wheels: the arms of a pose, never its legs
  const tall=way(h,0,.86,.5,1,1,1.11), tiny=w.tiny||0, hs=f.hs=tall*me('tall')*(1-(bd?bd.small:.275)*kid-.185*tiny), ws=(1-(bd?bd.slim:.23)*kid-.12*tiny)*(1+.45*(tall-1))*me('wide'), fr=frame(w.head,w), mix=LV.map((y,i)=>{ const a=wt<0?MID[i]+(MID[i]-THIN[i])*wt:MID[i]+(WIDE[i]-MID[i])*wt; return a*ws*(1+(fr-1)*(y<=-330?1:y<=-268?.6:0))*(bd?bd.w[i]:1); });      // bd: another hand may give women, men and children a build of their own; span: how far apart the corners of their shoulders are
  if(bd&&bd.span){ const ar=bd.arm*way(wt,-1,.80,0,.93,1,1.26)*(1-.22*kid-.14*tiny)*(1+.3*(tall-1)), q=(bd.span-33*ar)/(103*mix[3]); mix[2]*=1+(q-1)*.8; mix[3]*=q; mix[4]*=1+(q-1)*.6; }
  const lg_=lg!==1&&!(f.pose==='seated'||f.wheel||pz&&pz.chair), fw=smooth(LV,mix), fd=smooth(LV,BELLY.map(v=>v*Math.max(0,wt)*ws)), HIP=-235*hs*(lg_?lg:1), mx=(LEAN[f.posture]+(pz&&pz.lean||0))*(1-.4*kid), drop=f.posture==='slumped'?5*hs:0;
  f.up=lg_?(lg-1)*235*hs:0;                                     // how much higher the hips stand than in the novel hand
  const spine=(u,v)=>{ const up=HIP-v; if(up<=0||!mx) return [u,v]; const t=Math.min(1.25,up/(190*hs))**1.6, a=mx*t*Math.PI/180; return [u*Math.cos(a)+up*Math.sin(a*.62),HIP-up*Math.cos(a*.62)+u*Math.sin(a)*.8+drop*Math.min(1,t)]; };
  f.leg=me('leg')*(bd?bd.leg:1)*way(wt,-1,.82,0,.96,1,1.34)*(1-.18*kid-.16*tiny)*(1+.3*(tall-1)); f.seat=!!(f.pose==='seated'||f.wheel||pz&&pz.chair); let sx=0, sy=(pz&&pz.drop||0)*hs;
  if(f.seat){ const ch=f.wheel||pz&&pz.chair||'wood', y=D.CHAIRS[ch].y*hs, up=(D.CHAIRS[ch].up||0)*hs, hip=y-25*f.leg*hs, kn=y-19*f.leg*hs; sx=(-7+9*Math.max(0,wt))*hs; sy=hip+235*hs; f.sit={chair:ch,y,leg:f.leg*hs,near:[[-24*hs+sx+5*hs,hip],[78*hs,kn],[84*hs,-17*hs-up]],far:[[14*hs+sx+5*hs,hip-3*hs],[104*hs,kn-4*hs],[117*hs,-20*hs-up]]}; if(pz&&pz.legs) Object.assign(f.sit,{free:true},pz.legs(f,{s:hs,leg:f.leg*hs,sx,hip,floor:true})); }
  const hem=pz&&pz.hem||0, sway=!f.seat&&pz&&pz.sway||0, ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }; f.W=(x,y)=>{ const x0=x; if(ink_&&y<-384){ const e=clamp((Math.abs(x-14)-20)/24,0,1), c=.86-.24*e*e*(3-2*e); y=y>-420?-384+(y+384)*c:y+36*(1-c); } if(hem&&!f.seat&&y>-262) x*=1+hem*(y+262)/262; if(f.seat&&y>-262) y=-262+(y+262)*.35; const c=clamp(y,-520,10), q=spine(x*fw(c)+fd(c),y<0?lg_?(y>-235?y*lg:y-235*(lg-1))*hs:y*hs:y); return [q[0]+sx+(sway&&y>-250?sway*hs*ease((y+250)/95)*ease((x0+14)/60):0),q[1]+sy]; };      // sway: how far the far side of a skirt goes along with the leg
  f.hz=HEAD*me('head')*(1-.065*kid-.085*tiny)*(1+.25*(tall-1)); const neck=f.W(11,ink_?-415.04:-410); f.head=[neck[0]+(f.posture==='stooped'?7:f.posture==='slumped'?5:1)*hs,neck[1]-38*f.hz/HEAD+(f.posture==='stooped'?9:f.posture==='slumped'?5:0)*hs]; f.nod=(f.posture==='stooped'?3:f.posture==='slumped'?5:f.posture==='easy'?1.5:0)*Math.PI/180+(pz&&pz.nod||0)*Math.PI/180; if(pz&&pz.nod){ f.head[0]+=pz.nod*.5*hs; f.head[1]+=pz.nod*.55*hs; }
  f.feet=[(x,y)=>{ const q=shoe_(f,x,y); return f.W(q[0]+86,q[1]); },(x,y)=>{ const q=shoe_(f,x,y); return f.W(q[0],q[1]); }]; { const o=D.SHOES[f.shoes]; f.boot=o.boot||null; f.boots=!!o.boot; f.nosock=!!o.nosock; } f.hand=me('hand')*(bd?bd.hand:1)*(.96-.17*kid-.17*tiny)*(1+.4*(tall-1))*(1+.06*wt); f.arm=me('arm')*(bd?bd.arm:1)*way(wt,-1,.80,0,.93,1,1.26)*(1-.22*kid-.14*tiny)*(1+.3*(tall-1)); const X=w.extras||[]; f.iron=X.includes('hook')?'hook':X.includes('woodhand')?'wood':X.includes('hand')?'iron':''; f.worn=X.filter(n=>D.WORN[n]).map(n=>({n,...D.WORN[n]})); f.glove=(f.worn.filter(o=>o.glove).pop()||{}).glove||null; f.aged=(w.old||0)>.5; f.hose=(f.worn.filter(o=>o.hose).pop()||{}).hose||null; f.stub=[...X].reverse().find(x=>x==='leg'||x==='blade')||null; if(f.seat) sit(f); else if(pz&&pz.legs){ f.step=pz.legs(f,{s:hs,leg:f.leg,W:f.W}); if(f.step){ if(lg_) for(const j of ['near','far']){ const J=f.step[j]; if(!J) continue; const [H,,A]=J, q=Math.min(lg+.03,Math.max(lg,1+f.up/(A[1]-H[1]||1))); f.step[j]=J.map(a=>[H[0]+(a[0]-H[0])*q,H[1]+(a[1]-H[1])*q]); } f.sit={chair:null,y:0,leg:f.leg*hs,free:true,...f.step}; sit(f); } } arms(f);
  f.key=[hs,ws,wt,fr,kid,...(lg_?[lg]:[]),...(bd?[bd.id]:[])].map(r2).join()+(Me?'|'+w.people:'')+f.posture+(f.seat?'|'+f.sit.chair:'')+(f.stub?'|'+f.stub:'')+(f.poser?'|'+f.pose:'')+(f.left?'<':''); return f;
}

// ---------------------------------------------------------------- one figure as groups of remembered strokes; each group stands somewhere
const FALLS=new Set('trousers jeans cargo track chinos overall-legs pajama-legs turnout-legs soldier-legs stripe-legs striped flight-legs jumpsuit-legs mechanics-legs flightpants pinstriped widetrousers widepants sailor-legs chaps hazard-legs baji'.split(' '));
function groups(f,b,seed=0,hand){
  // the hand that draws: its pen, and for a garment, a chair, a thing held its own version of some parts (row.lino={f:...,sleeve:...}), if it has one
  const hd=handOf(hand), hk=hd.name==='novel'?'':'|'+hd.name, _boot=f.bootH=hd.bootH?hd.bootH(f.shoes,f):0, own_=X=>{ const o=hk&&X&&X[hd.name]; return !o?X:typeof o==='function'?(typeof X==='function'?o:{...X,f:o}):{...X,...o}; };
  const {w}=f, out=[], sd=seed?'#'+seed:'', ground=[]; let cur=ground; out.push({at:[0,0],turn:0,ops:ground});
  const skin=INNER.SKINS[w.skin], B0={...INNER.SKT,full:!!skin.full,deep:!!skin.deep};
  const put=(name,args,fn,key=f.key)=>cur.push(...keep(MEMO,'fig.'+name+'|'+args+'|'+key+'|'+b+sd+hk+(hk&&hd.tag?hd.tag(w):''),()=>{ const ops=[]; ops.f=f; const P0=new hd.Pen(b,f.W,hash(name+sd),ops,true), chair=new hd.Pen(b,(x,y)=>[x*f.hs,y*f.hs],hash(name+'c'+sd),ops,true), foot=w=>{ const q=Object.create(P0); q.w=w; return q; }, B={f,sk:B0,p:P0,feet:(f.stub&&!f.seat&&!f.step?f.left?f.feet.slice(1):f.feet.slice(0,1):f.feet).map(foot),c:chair,q:new hd.Pen(b,null,hash(name+'q'+sd),ops,true)}; for(const q of [P0,chair,B.q]) q.piece='fig.'+name; fn(B); return hd.done?hd.done(ops,{k:b,w,name:'fig.'+name}):ops; },4000));
  const bh=Math.max(.06,r2(f.hz*b)), at=[f.head[0]*b,f.head[1]*b], face=(only)=>hd.head?(only==='head'?NO_HEAD:[]):layers(w,bh,only,seed,hd), put2=L=>{ const ops=[]; for(const l of L) ops.push(...l.ops); out.push({at,turn:f.nod,ops}); cur=[]; out.push({at:[0,0],turn:0,ops:cur}); };
  put('shadow','',B=>B.q.tone(shadowOf(f))); const extra=when=>{ for(const [n,o] of [['held.'+f.held,f.held&&own_(D.HELD[f.held])],['pose.'+f.pose,f.poser],['top.'+f.top,own_(D.TOPS[f.top])],['coat.'+f.coat,f.coat&&own_(D.COATS[f.coat])]]) if(o&&o[when]) put(n+'.'+when,'|'+f.pose+'|'+(f.held||'')+f.w.skin,B=>o[when](B)); }; const on=when=>{ for(const o of f.worn) if(o[when]) put('worn.'+o.n+'.'+when,'|'+f.pose+'|'+(f.coat||'')+'|'+f.top,B=>o[when](B)); }; extra('behind'); on('behind'); extra('ground');
  const H=hd.ink&&hd.figure?[{id:'head',ops:[]}]:face('head'), cut=H.findIndex(l=>l.id==='head'); put2(H.slice(0,cut));
  const T=own_(D.TOPS[f.top]), C=f.coat&&own_(D.COATS[f.coat]), A=f.arms, ak='|'+f.pose+'|'+(f.held||'')+f.worn.filter(o=>o.arm||o.glove).map(o=>o.n)+(f.aged?'old':''), drawn=C&&C.pocketArms&&f.pose==='pockets'&&!f.held&&!f.iron, SL=C&&C.sleeve||T.sleeve, sleeve=(n,st='')=>put('arm.'+n+'.'+(C?C.sleeve?f.coat:f.coat+'+'+f.top:f.top)+st,ak+(B0.deep?1:0)+f.w.skin+(n===own?f.iron:''),B=>D.arm(B,A[n],SL,n,st));
  const own=f.left?'far':'near', CUT=f.left?"-600,-600c 600,-600c 600,-122c 5,-122c 6,-60 14,60c -600,60c":"-600,-600c 600,-600c 600,60c 14,60c 6,-60 5,-122c -600,-122c", cut_=fn=>f.stub?B=>{ B.p.clip(CUT); fn(B); B.p.e(); }:fn, made=()=>put('made-leg','',B=>f.left?D.stump(B,f.W(37,-126),[f.W(50,-40)[0],1]):D.stump(B,f.W(-27,-126),[f.W(-28,-40)[0],1]));
  // long loose trousers fall over a flat shoe; stockings, leggings and what is tied at the ankle go into it. A later row says it itself: falls:true
  const falls_=Q=>!f.boot&&(Q.falls||FALLS.has(f.bottom));
  // legs on joints: for everybody who sits, and for a pose that sets its own legs (f.step)
  const side=(s,i)=>{ const Q=own_(D.BOTTOMS[f.bottom]), S=T.whole?{}:Q.sit||{}, bare=T.whole||Q.legs, name=T.whole?f.top:f.bottom, over=!T.whole&&(Q.over||!Q.legs&&f.boot==='ankle'||falls_(Q)), gone=f.stub&&s===own; if(bare){ put('sit.bare.'+s,f.w.skin+hk_,B=>D.seatBare(hs_(B),s)); if(f.hose&&f.hose.sit&&!gone) put('sit.hose.'+s,hk_,B=>f.hose.sit(B,s)); } const split=gone&&f.seat&&f.sit.free&&S[s]; if(split) put('sit.'+name+'.'+s+'.lap','',B=>S[s]({...B,part:'lap'})); if(gone) put('made-leg','',B=>D.stump(B,D.limb(f.sit[s],[20,20,20,20,20]).P(.6),[f.sit[s][2][0]-2*f.hs,f.sit[s][2][1]+16*f.hs])); if(!T.whole&&Q.socks&&!f.boots&&!f.nosock&&!gone) put('sit.socks.'+s,'',B=>D.seatSocks(B,s)); const shoe=()=>gone||put('sit.shoe.'+f.shoes+s,f.w.skin+(bare?hk_+'b':'')+(!T.whole&&Q.socks?'s':'')+(!T.whole&&Q.over?'low':''),B=>shod({...(bare?hs_(B):B),feet:[B.feet[i]]},!T.whole&&Q.over)), cloth=()=>S[s]&&put('sit.'+name+'.'+s,f.bootH?f.shoes:'',split?B=>S[s]({...B,part:'leg'}):S[s]); if(over||f.bootH){ shoe(); if(f.bootH&&bare) put('sit.bare.'+s+'.in',f.w.skin+hk_+f.shoes,B=>D.seatBare(hs_(B),s)); cloth(); } else{ cloth(); shoe(); } };
  const low=()=>{                                               // Q.over: a garment that falls over boots of any height
    const Q0=own_(D.BOTTOMS[f.bottom]); if(f.step){ side('far',0); if(!T.whole&&!Q0.skirt) put('bottom.'+f.bottom,'hips',B=>{ B.p.clip("-400,-620c 400,-620c 400,-231c 62,-231c 34,-216 4,-205 -28,-216 -60,-231c -400,-231c"); Q0.f(B); B.p.e(); }); side('near',1); if(!T.whole&&Q0.skirt) put('bottom.'+f.bottom,f.shoes,Q0.f); return; }
    const Q=f.stub&&Q0.ink?{...Q0,f:B=>{ cut_(Q0.f)(B); D.rolled(B,(f.left?[[7,-132],[36,-128],[64,-132],[63,-114],[36,-110],[9,-114]]:[[-57,-132],[-28,-128],[3,-132],[4,-114],[-27,-110],[-56,-114]]).map(([x,y])=>[...f.W(x,y),NaN,true]),Q0.ink); }}:Q0, bare=T.whole||Q.legs, cloth=(a='')=>!T.whole&&put('bottom.'+f.bottom,a,Q.f), shoes=()=>put('shoes.'+f.shoes,f.w.skin+(bare?hk_+'b':'')+(!T.whole&&Q.socks?'s':'')+(!T.whole&&Q.over?'low':''),B=>shod(bare?hs_(B):B,!T.whole&&Q.over));
    const low_=f.ink&&(!T.whole&&Q.bareFrom||hd.legsFrom&&hd.legsFrom(f))||0, bareLegs_=B=>{ B.p.ops.skinFrom=low_; if(low_) B.p.clip(`-400,${low_}c 400,${low_}c 400,60c -400,60c`); D.bareLegs(hs_(B)); if(f.hose&&f.hose.stand) f.hose.stand(B); if(low_) B.p.e(); B.p.ops.skinFrom=0; }, rim=hd.bootTop&&hd.bootTop(f.shoes,f); if(rim){ const inside=(name,a,fn)=>put(name,a+'in',B=>{ B.p.clip(`-400,-700c 400,-700c 400,${rim}c -400,${rim}c`); fn(B); B.p.e(); }); shoes(); if(bare&&!(low_&&!T.whole&&Q.bareFrom)) inside('legs',f.w.skin+hk_+low_,cut_(bareLegs_)); if(f.stub) made(); if(!T.whole) Q.skirt||Q.over||Q.gather?cloth(f.shoes+'in'):inside('bottom.'+f.bottom,f.shoes,Q.f); return; }
    if(bare) put('legs',f.w.skin+hk_+low_,cut_(bareLegs_)); if(f.stub) made(); if(!T.whole&&Q.socks&&!f.boots&&!f.nosock) put('socks','',cut_(D.socks));
    if(f.boot==='tall'){ const o=Q.skirt||Q.over, top=D.SHOES[f.shoes].top||-104; if(!o) Q.broad?put('bottom.'+f.bottom,f.shoes+'cut',B=>{ B.p.clip(`-400,-700c 400,-700c 400,${top}c -400,${top}c`); Q.f(B); B.p.e(); }):cloth(f.shoes); shoes(); if(o) cloth(f.shoes); } else if((hd.shoesFirst||falls_(Q))&&!Q.legs&&!T.whole){ shoes(); cloth(f.shoes); } else{ if(!Q.legs&&!f.boots) cloth(); shoes(); if(Q.legs) cloth(f.shoes); else if(f.boots){ cloth(); if(!T.whole) shoes(); } }
  };
  // trousers that fall over boots of any height: of the boot only the foot is seen
  const shod=(B,low)=>{ const F_=own_(D.SHOES[f.shoes]); if(!low||!f.boot) return F_(B); for(const q of B.feet){ q.clip('-300,-34c 300,-34c 300,80c -300,80c'); F_({...B,feet:[q]}); q.e(); } };
  const hs_=B=>f.hose?{...B,sk:{...B.sk,base:f.hose.base,light:f.hose.light||f.hose.base,full:!!f.hose.light}}:B, hk_=f.hose?'|hose'+f.hose.id:'';      // stockings
  const bare_=()=>put(T.bare?'bare':'chest',f.w.skin,T.bare||D.chest), chest_=()=>put2(hd.ink&&hd.figure?[]:face('chest'));      // what is worn on the chest: a pendant, a scarf
  const far=!A.cape||A.far.show||f.seat, near=!A.cape||A.near.show||f.seat, item=f.held&&own_(D.HELD[f.held]), fores=()=>{ if(item&&item.body){ put('held.'+f.held+'.body',ak+f.w.skin,B=>item.body(B)); if(!A.behind) sleeve('far','fore'); sleeve('near','fore'); return true; } }, under=item&&item.at==='under'&&near;
  if(f.seat){                                                    // far leg, body, near leg, what lies over the lap, wheel, arms, head
    const ch=own_(D.CHAIRS[f.sit.chair]), S=T.whole?{}:own_(D.BOTTOMS[f.bottom]).sit||{}, name=T.whole?f.top:f.bottom, late=ch.rim||ch.late;      // late: its near side stands before the coat
    const top=()=>{ bare_(); put2(hd.ink&&hd.figure?[]:face('neck')); put('top.'+f.top,f.w.skin,T.f); chest_(); }, upper=(n,fn)=>put('coat.'+f.coat+'.'+n,'',B=>{ B.p.clip(C.tail||C.lap?"-400,-620c 400,-620c 400,-262c -400,-262c":"-400,-620c 400,-620c 400,-250c -400,-250c"); fn(B); B.p.e(); });
    put('chair.'+f.sit.chair,'back',ch.back); if(!late) put('chair.'+f.sit.chair,'front',ch.front); if(item&&item.at==='crutches') put('crutches','',D.crutchesBeside);
    side('far',0); if(T.tucked) top(); side('near',1); if(!T.tucked) top(); if(S.over) put('sit.'+name+'.over','',S.over); if(T.lap) put('sit.'+f.top+'.lap','',T.lap); on('under');
    if(C){ upper('body',C.body); if(C.lap) put('coat.'+f.coat+'.lap','',C.lap); else if(C.tail) put('coat.'+f.coat+'.tail','',B=>D.tail(B,C.tail)); } on('body'); if(late) put('chair.'+f.sit.chair,'front',ch.front); if(under) put('held.'+f.held,'',B=>item.f(B.p,B));
    sleeve('far'); sleeve('near'); if(C&&C.collar) put('coat.'+f.coat+'.collar','|'+f.pose+'|'+(f.held||''),C.collar); if(!fores()&&C&&A.over){ sleeve('far','fore'); sleeve('near','fore'); } put2(H.slice(cut)); extra('front'); on('front'); return hd.figure?hd.figure(out,{f,k:b,w}):out;
  }
  if(C&&C.back) put('coat.'+f.coat+'.back','',C.back);
  if(A.behind&&!drawn&&far) sleeve('far'); if(!T.tucked) low(); bare_(); put2(hd.ink&&hd.figure?[]:face('neck')); put('top.'+f.top,f.w.skin,T.f); chest_(); if(T.tucked) low(); on('under');
  if(under&&A.cape) put('held.'+f.held,'cape',B=>item.f(B.p,B)); if(A.cape&&near) sleeve('near','sleeve');
  if(C){ if(!A.thrown) put('coat.'+f.coat+'.body',T.whole||/hakama/.test(f.bottom)?'w':'',C.body); if(drawn) put('coat.'+f.coat+'.arms','',C.pocketArms); }
  on('body');
  if(under&&!A.cape) put('held.'+f.held,'',B=>item.f(B.p,B));
  if(!drawn){ if(!A.behind&&!A.cross&&far) sleeve('far'); if(near&&!A.cape) sleeve('near'); if(A.cross&&far) sleeve('far'); }
  if(C&&C.collar) put('coat.'+f.coat+'.collar','|'+f.pose+'|'+(f.held||''),C.collar); if(A.cape&&near) sleeve('near',item&&item.at==='crutches'?'fore':'hand'); if(!fores()&&C&&A.over){ if(A.fore) sleeve('far','fore'); sleeve('near','fore'); if(A.cross) sleeve('far','fore'); }
  put2(H.slice(cut)); extra('front'); on('front'); return hd.figure?hd.figure(out,{f,k:b,w}):out;
}
const shadowOf=f=>{ if(f.seat){ const s=f.hs; return [[150*s,-1],[60*s,-6*s],[-40*s,-8*s],[-120*s,-7*s],[-140*s,-3*s],[-90*s,3*s],[10*s,4.4*s],[140*s,3*s]]; } const a=f.W(-62,-14)[0], c=f.W(110,-14)[0], s=f.hs; return [[c+12,-2],[c-30,-6*s],[(a+c)/2-20,-8*s],[a-38*s,-7*s],[a-58*s,-3*s],[a-20,2.4*s],[(a+c)/2,4*s],[c-6,3*s]]; };

const mid=f=>f.seat?(f.poser&&f.poser.mid!==undefined?f.poser.mid:-25)*f.hs:0;                                     // somebody who sits: chair and feet together stand over x
const base=(k,s)=>{ const q=k*F*s, b=q>=F?F:Math.max(.08,Math.round(q*50)/50); return b; };
const lit=(f,light)=>{ f.light=light; return f; };
export function drawFigure(ctx,who,{x=0,y=0,k=1,light='day',hand='novel',seed=0,face}={}){
  const left=face==='left', f=lit(body(who,hand,left),light), m=ctx.getTransform?ctx.getTransform():null, s=m?Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1:1, b=base(k,s), z=k*F/b, G=groups(f,b,seed,hand), pal=palette(f.w,light,handOf(hand)), pat=screen(ctx,grain(f.hz*b),z*s,pal.black);
  ctx.save(); if(left){ ctx.translate(x-mid(f)*k*F,y); ctx.scale(-z,z); } else{ ctx.translate(x+mid(f)*k*F,y); ctx.scale(z,z); }
  for(const {at,turn,ops} of G){
    if(!ops.length) continue; ctx.save(); if(at[0]||at[1]) ctx.translate(at[0],at[1]); if(turn) ctx.rotate(turn);
    for(const o of ops){ if(o.l){ let c=o.f===SCREEN?pat:pal(o.f); if(c==='screen') c=pat; if(c){ ctx.fillStyle=c; ctx.fill(o.l.path); } } else if(o.c){ ctx.save(); ctx.clip(o.c.path); } else ctx.restore(); }
    ctx.restore();
  }
  ctx.restore();
}

export function figureToSVG(who,{w=400,h=760,k=h/790,light='day',x=w/2,y=h*.95,hand='novel',seed=0,ground=null,face}={}){
  const left=face==='left', f=lit(body(who,hand,left),light), b=base(k,1), z=k*F/b, hd=handOf(hand), G=groups(f,b,seed,hd), pal=palette(f.w,light,hd), v=q=>String(Math.round(q*1000)/1000), p=grain(f.hz*b), tag=hash(JSON.stringify(who)+k+light+'f'+(hd.name==='novel'?'':hd.name)+(left?'<':'')).toString(36), defs=[]; let s='', n=0;
  for(const {at,turn,ops} of G){
    if(!ops.length) continue; s+=`<g transform="translate(${v(at[0])} ${v(at[1])})${turn?` rotate(${v(turn*180/Math.PI)})`:''}">`;
    for(const o of ops){ if(o.l){ const c=o.f===SCREEN?'screen':pal(o.f); if(c) s+=`<path fill="${c==='screen'?`url(#dots-${tag})`:c}" d="${o.l.text}"/>`; } else if(o.c){ const i=`f${++n}-${tag}`; defs.push(`<clipPath id="${i}"><path d="${o.c.text}"/></clipPath>`); s+=`<g clip-path="url(#${i})">`; } else s+='</g>'; }
    s+='</g>\n';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><pattern id="dots-${tag}" width="${v(p)}" height="${v(p)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${v(p/2)}" cy="${v(p/2)}" r="${v(p*.287)}" fill="${pal.black}"/></pattern>${defs.join('')}</defs>${ground?hd.ground?hd.ground(w,h,ground):`<rect width="${w}" height="${h}" fill="${ground}"/>`:''}<g transform="translate(${v(x+(left?-1:1)*mid(f)*k*F)} ${v(y)}) scale(${left?`-${v(z)} ${v(z)}`:v(z)})">\n${s}</g></svg>`;
}

// how far the ink really goes, hat, staff and elbows included: read off the strokes (not the shadow, not what is cut away)
const boxOf=l=>{ if(l.box) return l.box; const c=l.c, o=[1e9,1e9,-1e9,-1e9], N=[2,2,4,6,0], put=(x,y,r=0)=>{ if(x-r<o[0]) o[0]=x-r; if(y-r<o[1]) o[1]=y-r; if(x+r>o[2]) o[2]=x+r; if(y+r>o[3]) o[3]=y+r; }; for(let i=0;i<c.length;){ const n=N[c[i]]; if(n===undefined){ put(c[i+1],c[i+2],Math.max(c[i+3],c[i+4])); i+=5; } else{ for(let j=1;j<n;j+=2) put(c[i+j],c[i+j+1]); i+=n+1; } } return l.box=o; };
function extent(G){
  const e=[1e9,1e9,-1e9,-1e9]; let deep=0; G.forEach(({at,turn,ops},n)=>{ if(!n) return; const c=Math.cos(turn), s=Math.sin(turn); for(const o of ops){ if(o.c) deep++; else if(!o.l) deep--; else if(!deep){ const q=boxOf(o.l); if(q[0]>q[2]) continue; for(const [u,v] of [[q[0],q[1]],[q[2],q[1]],[q[0],q[3]],[q[2],q[3]]]){ const X=at[0]+u*c-v*s, Y=at[1]+u*s+v*c; if(X<e[0]) e[0]=X; if(Y<e[1]) e[1]=Y; if(X>e[2]) e[2]=X; if(Y>e[3]) e[3]=Y; } } } }); return e;
}
const REACH=new Map(), extentOf=(who,left,make)=>{ const key=JSON.stringify(who)+left; let e=REACH.get(key); if(!e){ REACH.set(key,e=make()); if(REACH.size>300) REACH.delete(REACH.keys().next().value); } return e; };      // a person in ink is measured once
export function figurePlaces(who,{x=0,y=0,k=1,hand,face}={}){
  const left=face==='left', f=body(who,hand,left), q=k*F, x0=x; x+=mid(f)*q; const at=([a,c],r)=>[x+a*q,y+c*q,r*q], s=f.hs, seat=f.sit, b=f.ink?.12:base(k,1), E=f.ink?extentOf(who,left,()=>extent(groups(lit(f,'day'),b,0,hand))):extent(groups(f,b,0,hand)), z=q/b;
  const N=f.arms.near.T, G=f.arms.far.T, item=f.held&&D.HELD[f.held], out={head:at([f.head[0]+8*f.hz,f.head[1]-8*f.hz],140*f.hz),bottom:at(seat?[seat.near[1][0]-14*s,seat.near[1][1]+14*s]:f.W(6,-150),26*s),shoes:at(seat?[seat.near[2][0]+22*s,-10*s]:f.W(30,-8),24*s),whole:[x+E[0]*z,y+E[1]*z,(E[2]-E[0])*z,(E[3]-E[1])*z]};
  if(f.held) out.held=at(f.held==='wheelchair'?[-26*s,-84*s]:item.at==='up'?[N[0]+14*s,N[1]-10*s]:item.at==='down'?[N[0],N[1]+52*s]:item.at==='pole'?[G[0],G[1]-60*s]:item.at==='under'?f.W(-24,-290):item.at==='crutches'?[N[0]-6*s,-90*s]:[(seat?G:N)[0]+4*s,-90*s],26*s);
  if(f.wheel) out.chair=at([-26*s,-84*s],40*s); out[f.coat?'coat':'top']=at(f.W(2,-318),44*s); if(left) for(const n in out) out[n][0]=2*x0-out[n][0]-(n==='whole'?out[n][2]:0); return out;
}

// whole outfits, so that what is worn together belongs together. Nobody's rack: any of them on anybody.
export const OUTFITS={
  today:[{top:'jumper',bottom:'jeans',shoes:'boots'},{top:'shirt',bottom:'jeans',shoes:'sneakers'},{top:'scrubs',bottom:'trousers',shoes:'sneakers'},{top:'dress',shoes:'sneakers'},{top:'jumper',bottom:'skirt',shoes:'boots'},{top:'shirt',bottom:'trousers',shoes:'dark'},{top:'dress',shoes:'boots'},{coat:'parka',top:'scrubs',bottom:'trousers',shoes:'sneakers'},{coat:'wool',top:'blouse',bottom:'jeans',shoes:'boots'},{coat:'parka',top:'jumper',bottom:'jeans',shoes:'boots'}],
  noir:[{coat:'trench',top:'tie',bottom:'trousers',shoes:'dark'},{top:'tie',bottom:'trousers',shoes:'dark'},{top:'blouse',bottom:'pencil',shoes:'heels'},{top:'evening',shoes:'heels'},{coat:'jacket',top:'tie',bottom:'trousers',shoes:'dark'},{coat:'wool',top:'blouse',bottom:'pencil',shoes:'heels'},{coat:'trench',top:'blouse',bottom:'pencil',shoes:'heels'},{coat:'jacket',top:'blouse',bottom:'pencil',shoes:'heels'}],
  road:[{top:'tunic',bottom:'breeches',shoes:'tall'},{top:'linen',bottom:'long',shoes:'boots'},{coat:'cloak',top:'tunic',bottom:'breeches',shoes:'tall'},{coat:'captain',top:'linen',bottom:'breeches',shoes:'tall'},{top:'linen',bottom:'breeches',shoes:'tall'},{top:'tunic',bottom:'long',shoes:'boots'},{coat:'cloak',top:'linen',bottom:'long',shoes:'boots'}]
};
/** WEAR for this person: a child is not offered the cigarette case, heels, the pencil skirt or the long dress */
export function wardrobe(who){ const w=settle(who); if(!(w.way==='new'?w.kid>.4:w.child>.4)) return WEAR; const out={...WEAR}; for(const g in GROWN) out[g]=WEAR[g].filter(o=>!GROWN[g].includes(o.id)); return out; }
const HANDS={today:['phone','bag','cup','phone','bag','cup','wheelchair','crutches','cane'],noir:['case','file','lamp','case','file','lamp','cane'],road:['staff','lantern','letter','mug','staff','lantern','mug','cane']};
const own_=B=>Object.fromEntries(Object.entries(B).map(([w,l])=>[w,l.slice()])), OWN=[[OUTFITS,own_(OUTFITS),'OUTFITS'],[HANDS,own_(HANDS),'HAND']];
shelf({then(){ for(const [B,own,name] of OWN){ for(const w in B) B[w].length=0; for(const w in own) B[w].push(...own[w]); for(const m of MORE) for(const w in m[name]||{}) (B[w]||(B[w]=[])).push(...m[name][w]); } }});      // laid out anew with every world that comes, in the order of the files
// whom the dice give a thing to: row.roll, letters as in cast.js (w women, m men, k children); '-' = nobody: it is only ever chosen. By choice anybody wears anything
const gives=(g,id,l)=>{ const o=id&&WEAR[g].find(o=>o.id===id), r=o&&o.roll; return !r||(l?typeof r==='string'?r.includes(l):!!r[l]:r!=='-'); }, PARTS=['coat','top','bottom','shoes'];
/** clothes for a face: neighbouring seeds never wear or do the same. held = what she has chosen (it may carry age: a child gets a child's clothes). Give it the seed that roll() had, and a woman's dress goes to a woman */
// A world may bring a rule of its own (export const DEAL={court(who,seed,letter){...}} in one of its files): then hair, hat, seat and what lies about come with the clothes, so that everything is of one land. Every other world is dealt from OUTFITS and HAND
/** what the dice know beside the person, for a page to show and never to keep: the year, the place, and a line of words with what is worn and held. (decade is a word to the dice of Yesterday and no part of a person) */
const said=(o,d)=>{ delete o.decade; for(const k of ['year','place']) if(d[k]) Object.defineProperty(o,k,{value:d[k]}); return Object.defineProperty(o,'line',{value:line(o,d.year,d.place)}); };
export function dress(seed,world='today',held={}){
  for(const m of MORE) if(m.DEAL&&m.DEAL[world]){ const s=Number.isInteger(seed)?seed:hash(String(seed))%100003, who={...roll(s),...held}, q=INNER.letter(s), d=m.DEAL[world](who,s,who.age<.15?'k':q==='k'?(s%2?'w':'m'):q), o={...d,...held}; return said(o,d); }
  const s=Number.isInteger(seed)?seed:hash(String(seed))%100003, W=OUTFITS[world]&&OUTFITS[world].length?world:'today'; const d=ten(W,(who,s,l,a)=>plain(s,W,held,a),{...roll(s),...held},s,'w'); return said({...d,...held},d);
}
/** the five older worlds, dealt from OUTFITS and HAND. a: how often other clothes (g) or another thing (t) have to be found because somebody near has them */
function plain(s,W,held,a={g:0,t:0}){
  const kid=typeof held.age==='number'&&held.age<.15, l=kid?'k':(q=>q==='k'?null:q)(INNER.letter?INNER.letter(s):null), can=o=>(!o.coat||D.COATS[o.coat])&&D.TOPS[o.top]&&(!o.bottom||D.BOTTOMS[o.bottom])&&D.SHOES[o.shoes]&&PARTS.every(g=>gives(g,o[g],null)), row=(tag,a,i=s)=>{ const q=INNER.shuffle(a,INNER.chance(hash(tag+W))); return q[((i%q.length)+q.length)%q.length]; };
  const all=OUTFITS[W].filter(can), fits=o=>!l||PARTS.every(g=>gives(g,o[g],l)&&!(kid&&GROWN[g].includes(o[g]))), at=i=>row('outfit',all,i); let it=at(s+a.g*7); if(!fits(it)){ const q=all.filter(o=>fits(o)&&o!==at(s-1)&&o!==at(s+1)); if(q.length) it=q[(((s*7+a.g)%q.length)+q.length)%q.length]; }
  const o={coat:null,bottom:W==='road'?'breeches':'jeans',...it}; if(kid){ o.coat=o.coat==='parka'||o.coat==='cloak'?o.coat:null; if(['tie','blouse','evening'].includes(o.top)) o.top=W==='road'?'linen':'shirt'; if(o.shoes==='heels') o.shoes='sneakers'; if(W!=='road'&&!D.TOPS[o.top].whole) o.bottom=W==='west'?(s%3?'knickers':'breeches'):W==='space'?'flightpants':s%3?'shorts':'jeans'; if(W!=='road') o.shoes=W==='west'?(s%2?'boots':'buttonboots'):W==='space'?'deckboots':'sneakers'; for(const g in PLAIN) if(g!=='held'&&GROWN[g].includes(o[g])) o[g]=PLAIN[g]; }
  if(W==='road'&&/^(heels|sneakers)$/.test(o.shoes)) o.shoes=o.shoes==='heels'?'pointed':'softboots';
  const third=((s%3)+3)%3===1, things=(HANDS[W]||[]).filter(h=>(chairOf(h)||D.HELD[h])&&gives('held',h,l)); o.held=third?a.t<things.length?row('hand',things,Math.floor(s/3)+a.t):null:null; if(kid&&GROWN.held.includes(o.held)) o.held=W==='noir'?'lamp':null; o.pose=row('pose',['standing','pockets','folded','seated','hips','walking','standing','thinking','pockets','holding','leaning','folded'].filter(p=>POSES.includes(p)||D.POSES[p])); if(o.held&&!chairOf(o.held)&&['folded','hips','thinking','pockets','raised'].includes(o.pose)){ const H=D.HELD[o.held]||{}; o.pose=row('holds',H.at==='down'||H.at==='stick'||H.at==='pole'?['standing','walking','standing','leaning']:H.both?['standing','seated','standing']:['holding','seated','holding','standing','leaning']); } o.posture=row('posture',['easy','upright','easy','slumped','easy','upright','easy','upright']);
  return o;
}
