// more/deal-drawing.js: HAIR, how the dice deal a person of The Drawing Room. Two laws.
//   ONE HOUSE, ONE DECADE: the clothes bring a span of years, the dice take one year out of it, and hair, hat, whiskers, shoes, thing and seat are taken only from what was worn or used in that very year. A bonnet of 1815 never stands over a bustle of 1885.
//   SKINS AND STATIONS NEVER GO TOGETHER: a lady, an officer, a maid, a coachman are each dealt to every skin evenly (the skin has dice of its own, which know nothing of the clothes). And one figure is never dealt: a heavy woman of brown or black skin in a mob cap and a bib apron, an old and cruel stock figure. She is not made rare here, she cannot come about: over an apron such a woman gets no mob cap, no headwrap and no weight.
//   The street child in a man's torn jacket stands in no row: that child is only ever chosen.
//   drawing(who,seed,letter)   who: a person from roll() · letter: w, m or k as in cast.js. By choice anybody may be anything.
import {MORE} from './index.js'; import {ten} from './deal-ten.js';
const h32=n=>{ n=Math.imul(n^n>>>15,2246822519); n=Math.imul(n^n>>>13,3266489917); return ((n^n>>>16)>>>0)/4294967296; }, L=t=>t?t.split(' '):[], A=[1800,1890];
/** the years of what the kit had before this world; our own rows carry theirs (years:[from,to]) */
const OLDER={tophat:[1825,1890],bowler:[1850,1890],flatcap:[1858,1890],straw:A,bonnet:[1830,1858],flowers:A,captaincap:[1840,1890],
  chignon:[1838,1874],boundlow:[1838,1890],bun:[1866,1890],crownbraid:[1836,1862],twobraids:A,sidebraid:[1840,1890],halfup:[1850,1890],verylong:[1858,1890],shortcurls:A,short:[1840,1890],sidepart:[1838,1890],curtains:[1830,1862],thin:A,bald:A,receding:A,crop:A,cowlick:A,fringe:A,
  mustache:[1840,1890],full:[1850,1890],sideburns:[1815,1890],handlebar:[1860,1890],walrus:[1865,1890],vandyke:[1845,1890],long:[1850,1890],goatee:[1845,1890],
  slippers:A,barefoot:A,buttonboots:[1808,1890],lacedboots:A,dark:A,tall:A,boots:A,clogs:A,
  fan:A,parasol:A,muff:A,letter:[1841,1890],book:A,newspaper:A,umbrella:[1815,1890],pipe:A,violin:A,wineglass:A,oillamp:[1850,1890],basket:A,broom:A,bouquet:A,doll:A,shovel:A,hammer:A,spyglass:A,map:A,quill:[1800,1850],notebook:A,wood:A};
let ROWS=null; const rows=()=>{ if(!ROWS){ ROWS={}; for(const m of MORE) for(const q of [m.KIT,m.WEAR]) for(const g in q||{}) for(const r of q[g]) if(r.world==='drawing') ROWS[r.id]=r; } return ROWS; };
/** from when to when: a row's own word first, then the list above; what nobody dates belongs to every year */
export const years=id=>{ const r=rows()[id]; return r&&r.years||OLDER[id]||null; };
const was=(id,y)=>{ const q=years(id); return !!q&&q[0]<=y&&y<=q[1]; };

/** what is worn: [station, for whom, coat, tops, bottom, shoes, what goes with it]. A list in one word is dealt from. With it: hair, hat (p: how many of a hundred wear one), thing, beard, age:[from,to], rare: how often its turn is passed over. '=': what the coat's own row says fits it. A garment that is not in the wardrobe yet is passed over */
export const RACK=[
  ['rich','w','','muslin sprigmuslin','','ribbonslippers',{hat:'pokebonnet silkbonnet tiedstraw mobcap:o',p:34,thing:'sealedletter smallbook fan teacup posy parasol candlestick embroidery sheetmusic'}],
  ['rich','m','cutaway claretcoat','regencyvest palevest','pantaloons10','hessians',{hat:'beaver',p:64,thing:'walkingstick pocketwatch sealedletter ridingcrop smallbook walkingstick'}],
  ['rich','w','','hoopgown plaidgown','','buttonboots',{hat:'spoonbonnet',p:34,thing:'teacup smallbook letter fan parasol posy embroidery sheetmusic'}],
  ['servant','m','greatcoat','regencyvest','pantaloons10','topboots',{hat:'coachhat',p:92,thing:'coachlantern coachlantern sealedletter',hair:'shortcurls forward crop:d thin:o',age:[.26,.8]}],
  ['servant','w','','parlormaid','','lacedboots',{hat:'maidcap',p:94,thing:'silvertray silvertray letter candlestick featherduster',hair:'boundlow bun chignon',age:[.15,.5]}],
  ['rich','w','kashmir','muslin sprigmuslin','','ribbonslippers',{hat:'pokebonnet silkbonnet tiedstraw',p:44,thing:'sealedletter smallbook parasol posy fan'}],
  ['rich','m','blackfrock morningcoat','ascot','striped','dark',{hat:'tophat',p:62,thing:'walkingstick pocketwatch furledumbrella letter newspaper smallbook furledumbrella'}],
  ['rich','w','','ballgown crimsonball','','ribbonslippers',{hat:'ostrich ostrich eveningturban',p:66,thing:'fan fan posy fan',age:[.15,.8]}],
  ['officer','m','redofficer','regencyvest palevest','pantaloons10','hessians',{hat:'shako bicorne bicorne',p:62,thing:'sealedletter walkingstick spyglass map',hair:'forward shortcurls crop:d',age:[.17,.72]}],
  ['rich','w','','bustledress navybustle','','buttonboots',{hat:'tiltedhat',p:62,thing:'operaglasses teacup parasol fan letter furledumbrella embroidery'}],
  ['servant','w','','housedress','','lacedboots',{hat:'mobcap maidcap',p:84,thing:'featherduster broom basket candlestick featherduster',hair:'boundlow bun chignon',age:[.15,.62]}],
  ['rich','m','eveningtails','whitetie','trousers','dark',{hat:'tophat',p:30,thing:'operaglasses violin walkingstick pocketwatch wineglass'}],
  ['rich','w','spencer winespencer','muslin sprigmuslin','','ribbonslippers buttonboots',{hat:'pokebonnet silkbonnet tiedstraw tiedstraw',p:78,thing:'parasol sealedletter posy smallbook basket'}],
  ['middle','m','inverness','tie','trousers','lacedboots',{hat:'bowler bowler flatcap',p:76,thing:'doctorbag doctorbag walkingstick furledumbrella'}],
  ['rich','w','','mourning','','buttonboots',{hat:'widowcap',p:84,thing:'smallbook letter candlestick furledumbrella',age:[.24,1]}],
  ['middle','w','','governess','','lacedboots',{hat:'bonnet',p:36,thing:'smallbook letter furledumbrella slate slate smallbook',hair:'chignon boundlow crownbraid',age:[.18,.75]}],
  ['rich','m','velvetjacket','ascot','striped','slippers',{hat:'smokingcap',p:46,thing:'pipe smallbook wineglass newspaper',age:[.24,1]}],
  ['rich','w','','eveninggown mauvegown','','ribbonslippers',{hat:'flowers',p:40,thing:'fan posy operaglasses fan sheetmusic',hair:'longringlets netted chignon',age:[.15,.75]}],
  ['rich','w','pelisse rosepelisse','muslin sprigmuslin','','buttonboots',{hat:'silkbonnet pokebonnet silkbonnet',p:84,thing:'muff muff parasol sealedletter'}],
  ['rich','w','','walkingdress graywalking','','buttonboots',{hat:'tiltedhat boater',p:84,thing:'furledumbrella parasol smallbook letter'}],
  ['rich','w','','hussarhabit','','topboots',{hat:'ridinghat',p:88,thing:'ridingcrop ridingcrop sealedletter',age:[.15,.75]}],
  ['rich','m','','regencyvest palevest','kneebreeches','buckleshoes',{thing:'candlestick sealedletter quill violin smallbook'}],
  ['servant','m','livery greenlivery','liveryvest','=','buckleshoes',{hair:'queue',beard:'-',thing:'silvertray silvertray candlestick sealedletter letter',age:[.17,.6]}],
  ['work','m','','workman','corduroys','boots',{hat:'flatcap flatcap straw',p:74,thing:'shovel hammer pipe basket shovel',hair:'shortcurls short crop:d curtains thin:o',age:[.16,.9]}],
  ['servant','w','','cook','','lacedboots',{hat:'mobcap',p:90,thing:'ladle loaf basket ladle',hair:'boundlow bun chignon',age:[.26,.8]}],
  ['middle','m','vicar','ascot','blackbreeches','buckleshoes',{hat:'tophat',p:18,thing:'smallbook teacup furledumbrella smallbook letter',beard:'- - - sideburns dundreary',age:[.26,1]}],
  ['middle','w','','wardnurse','','lacedboots',{hat:'nursecap',p:94,thing:'oillamp candlestick teacup oillamp',hair:'boundlow bun chignon',age:[.2,.66]}],
  ['middle','m','constable','ascot','trousers','boots',{hat:'policehelmet',p:94,thing:'truncheon notebook truncheon',hair:'short sidepart shortcurls crop:d',age:[.2,.62]}],
  ['work','w','millshawl','milldress','','clogs',{thing:'basket loaf flowerbasket flowerbasket letter',hair:'boundlow sidebraid bun',age:[.15,.7]}],
  ['officer','m','tunic1860','whitetie','=','dark',{hat:'shako',p:44,thing:'letter walkingstick spyglass map',hair:'oiled sidepart short crop:d',beard:'- mustache mustache sideburns handlebar full dundreary',age:[.18,.75]}],
  ['rich','w','cardinal graycloak','=','','buttonboots lacedboots',{hat:'pokebonnet bonnet',p:30,thing:'carpetbag sealedletter letter basket candlestick'}],
  ['rich','m','banyan bluebanyan','=','=','slippers',{hat:'nightcap smokingcap',p:56,thing:'candlestick smallbook pipe teacup letter sealedletter newspaper',age:[.28,1]}],
  ['work','w','','milldress','','clogs',{thing:'broom basket loaf flowerbasket',hair:'boundlow sidebraid bun',age:[.15,.7]}],
  ['work','w','','flowerseller','','boots',{hat:'bonnet straw',p:46,thing:'flowerbasket flowerbasket posy flowerbasket',hair:'boundlow bun chignon',age:[.13,.95]}],
  ['rich','m','','nightshirt','','slippers',{hat:'nightcap',p:84,thing:'candlestick candlestick smallbook',age:[.2,1],rare:.6}],
  ['rich','w','','nightdress','','slippers',{hat:'nightcap:o',p:30,thing:'candlestick candlestick smallbook letter',hair:'sidebraid verylong halfup',rare:.6}],
  ['work','m','','coster','=','boots',{hat:'flatcap flatcap bowler',p:84,thing:'basket basket newspaper pipe',hair:'shortcurls short crop:d thin:o',age:[.16,.9]}],
  ['rich','w','','tennis','','lacedboots',{hat:'boater',p:80,thing:'tennisracket tennisracket parasol letter',hair:'piled bun',age:[.13,.6]}],
  ['rich','m','','bathingsuit','','barefoot',{hat:'boater',p:40,hair:'oiled short crop:d',age:[.15,.8],rare:.75}],
  ['rich','w','','bathingdress','','barefoot',{hair:'boundlow sidebraid bun',age:[.15,.8],rare:.75}],
  ['child','k','','sailorsuit','kneepants','lacedboots',{hat:'sailorhat sailorhat boycap',p:62,thing:'hooptoy slate hooptoy smallbook',hair:'croppedcurls sidepart cowlick crop:d',age:[.03,.15]}],
  ['child','k','','frillpinafore','','buttonboots',{hat:'sailorhat',p:24,thing:'doll slate hooptoy posy smallbook',hair:'twobraids verylong longringlets halfup',age:[.03,.15]}],
  ['servant','m','','pageboy','=','=',{hat:'pillbox',p:88,beard:'-',thing:'letter silvertray sealedletter letter',hair:'sidepart croppedcurls crop:d',age:[.12,.24]}],
  ['rich','k','','nightdress','','slippers',{thing:'doll doll candlestick',hair:'twobraids croppedcurls sidebraid'}],
  ['rich','k','','muslin sprigmuslin','','ribbonslippers',{thing:'hooptoy doll posy smallbook'}],['rich','k','spencer winespencer','muslin sprigmuslin','','ribbonslippers',{hat:'pokebonnet tiedstraw',p:50,thing:'hooptoy posy doll'}]];
/** hair by letter; y: only for the young, o: only past fifty, e: only the young, and only before 1818, when ladies cut their hair short, d: for skin from brown on, whose hair coils */
export const HAIRS={w:'grecian sidecurls longringlets netted chignon piled piled crownbraid bun boundlow croppedcurls:e',m:'forward shortcurls curtains oiled oiled sidepart short crop:d crop:d thin:o receding:o bald:o',k:'croppedcurls twobraids longringlets cowlick croppedcurls halfup sidebraid'};
/** whiskers by the year: before 1840 nobody but a sailor lets more grow than what stands before his ears */
const BEARDS=y=>L(y<1838?'- - sidewhiskers sidewhiskers sidewhiskers sideburns':y<1856?'- sidewhiskers sideburns - mustache goatee':'- mustache full dundreary sideburns handlebar walrus vandyke mustache full long:o -');
const POSES={sealedletter:'holding standing seated standing',letter:'holding standing seated',smallbook:'seated standing holding seated',teacup:'seated holding seated standing',fan:'holding standing seated',parasol:'standing walking standing',umbrella:'standing walking',muff:'standing walking standing',posy:'holding standing',operaglasses:'holding standing seated',candlestick:'standing walking holding',walkingstick:'standing walking standing',pocketwatch:'standing holding',ridingcrop:'standing hips standing',coachlantern:'standing walking standing',silvertray:'standing walking standing',featherduster:'standing holding',broom:'standing',basket:'standing walking',ladle:'standing holding',truncheon:'standing walking',doctorbag:'standing walking standing',newspaper:'seated standing',pipe:'seated standing seated',wineglass:'standing seated holding',violin:'standing seated',hooptoy:'standing walking',doll:'standing holding seated',spyglass:'standing',map:'standing seated',quill:'seated standing',slate:'standing holding seated',oillamp:'standing walking',furledumbrella:'standing walking standing',loaf:'standing holding',flowerbasket:'standing walking standing',carpetbag:'standing walking walking',embroidery:'seated seated holding',sheetmusic:'standing holding standing',tennisracket:'standing walking standing'};
const FREE={w:L('standing holding seated standing walking folded seated'),m:L('standing pockets folded seated hips thinking walking leaning'),k:L('standing seated walking hips holding')};
const OUTDOOR=/^(beaver|tophat|bowler|coachhat|shako|bicorne|boater|flatcap|policehelmet|pokebonnet|silkbonnet|tiedstraw|spoonbonnet|bonnet|ridinghat)$/, INDOOR=/^(teacup|silvertray|candlestick|violin|wineglass|quill|pipe|featherduster|embroidery|sheetmusic)$/;
export const SKINS=L('pale fair rose olive tan bronze brown umber deep dark'), DARK=/^(tan|bronze|brown|umber|deep|dark)$/; const COILS=/^(brown|umber|deep|dark)$/, FAIR=/^(pale|fair|rose)$/;

/** a: how often other clothes (g) or another thing (t) have to be found because somebody near has them, deal-ten.js */
export function drawing(who,seed,l,a={g:0,t:0}){
  let n=Math.imul(seed+1811+a.g*7919,2654435761)>>>0, z=Math.imul(seed+50021,2246822519)>>>0; const r=()=>h32(n=(n+0x9E3779B9)>>>0), any=a=>a[Math.floor(r()*a.length)], mod=(a,b)=>((a%b)+b)%b, may=p=>r()*100<(p||0), age=who.age, R_=rows(), here=id=>!!(R_[id]||OLDER[id]||id==='tie'||id==='trousers'||id==='striped');
  // the skin: dice of its own, nothing about the clothes goes into it
  const skin=SKINS[Math.floor(h32(z=(z+0x9E3779B9)>>>0)*SKINS.length)], deep=COILS.test(skin), ink=(t=>t[Math.floor(h32(z=(z+0x9E3779B9)>>>0)*t.length)])(L(deep?'black black black black brown':FAIR.test(skin)?'brown brown brown black black auburn brick blond blond ash':'black black black brown brown auburn')), iris=deep||DARK.test(skin)&&h32(z+5)<.8?'brown':who.iris&&who.iris!=='brown'&&!/gold|violet|red|clear/.test(who.iris)?who.iris:L('brown brown hazel blue gray green')[Math.floor(h32(z+9)*6)];
  // the clothes go round, neighbors never have the same ones (the letters repeat every 36 seeds, so blocks of 36 are counted); whoever is too young or too old for a row takes the next
  const all=RACK.filter(q=>q[1]===l&&(q[3]==='='||L(q[3]).some(here))&&(!q[2]||L(q[2]).some(c=>R_[c]))&&(!q[4]||q[4]==='='||here(q[4]))), [B_,A_]=[7,5,11,13,3,17].filter(k=>all.length%k), at=mod(B_*mod(seed,36)+A_*Math.floor(seed/36)+a.g,all.length), seldom=r(), row=all.find((_,i)=>{ const {age:q,rare}=all[(at+i)%all.length][6]; return (!q||age>=q[0]&&age<=q[1])&&!(rare&&seldom<rare); }), own_=all[(at+Math.max(0,all.indexOf(row)))%all.length], [station,,coats,tops,pants,shoes,own]=own_;
  const coat=any(L(coats).filter(c=>R_[c]))||null, fits=coat&&R_[coat].fits||{}, top=tops==='='||L(tops).includes(fits.top)&&r()<.6?fits.top:any(L(tops).filter(here)), fits2=(R_[top]||{}).fits||{}, bottom=pants==='='?fits.bottom||fits2.bottom:pants, span=[coat,top,bottom].map(q=>q&&years(q)).filter(Boolean).reduce((a,b)=>[Math.max(a[0],b[0]),Math.min(a[1],b[1])],A), y=Math.round(span[0]+(span[1]-span[0])*r());
  const word=t=>L(t).map(q=>q.split(':')).filter(([id,w])=>was(id,y)&&(!w||(w==='y'?age<.36:w==='o'?age>.52:w==='e'?y<1818&&age<.4:deep))).map(q=>q[0]), o={skin,hairInk:ink,iris,weight:who.weight,coat,top,bottom:bottom||'trousers',shoes:shoes==='='?fits2.shoes||'dark':any(word(shoes))||L(shoes)[0],held:null,chair:null};
  o.hair=any(word(own.hair).length?word(own.hair):word(HAIRS[l]))||(l==='m'?'shortcurls':l==='k'?'croppedcurls':'chignon'); if(l==='m'&&deep&&!/thin|bald|receding|queue/.test(o.hair)&&r()<.5) o.hair='crop';
  o.beard=l==='m'&&age>.19&&own.beard!==''?(q=>q==='-'?null:q)(any(own.beard?word(own.beard):BEARDS(y).map(q=>q.split(':')).filter(([id,w])=>id==='-'||was(id,y)&&(!w||age>.55)).map(q=>q[0]))||'-'):null;
  o.extras=(who.extras||[]).filter(x=>/^(mole|birthmark|vitiligo|scar|burn|earrings|pearls|pendant|glasses|halfmoon|brass)$/.test(x)||x==='freckles'&&!deep).filter(x=>station==='rich'||!/pearls|pendant/.test(x));
  for(const x of ((R_[top]||{}).fits||{}).extras||[]) if(!o.extras.includes(x)) o.extras.push(x);
  // the one figure that is never dealt
  const apron=!!(R_[top]&&R_[top].apron), guard=l==='w'&&apron&&DARK.test(skin); if(guard) o.weight=Math.min(o.weight||0,.1);
  let hat=may(own.p)?any(word(own.hat).filter(h=>!(guard&&/mobcap|headwrap|kerchief|bandana/.test(h)))):null; if(guard&&!hat&&own.p>70&&was('maidcap',y)) hat='maidcap';
  const T=word(own.thing); o.held=T.length&&r()<.68?any(T):null; { const q=[...new Set(T)]; if(a.t&&o.held) o.held=a.t>=q.length?null:q[(q.indexOf(o.held)+a.t)%q.length]; } if(hat&&OUTDOOR.test(hat)&&o.held&&INDOOR.test(o.held)) hat=null;
  o.pose=o.held?any(L(POSES[o.held]||'standing')):any(FREE[l]); if(station==='servant'&&/seated|hips|pockets|leaning/.test(o.pose)) o.pose=o.held?'standing':any(['standing','holding','walking','standing']); if(/hoopgown|plaidgown|eveninggown|mauvegown/.test(top)&&/folded|hips/.test(o.pose)) o.pose='standing';
  if(o.pose==='seated'){ if(l==='m'&&hat&&OUTDOOR.test(hat)) hat=null; o.chair=l==='k'||/work|servant/.test(station)?null:o.held==='violin'?'pianostool':age>.56&&/smallbook|newspaper|pipe|teacup/.test(o.held||'')?'wingstool':any(word('wingchair sabrechair sabrechair balloonchair balloonchair')); if(o.chair&&!was(o.chair,y)) o.chair='wingchair'; if(/eveninggown|mauvegown/.test(top)&&!o.held) o.chair='pianostool'; }
  if(hat) o.extras.push(hat); o.posture=age>.8?any(['slumped','easy']):any(['upright','easy','upright','upright']); return {...o,year:y,station}; }
/** what figure.js asks. The year is said back (dress(...).year), so that a page may show it softly beside a name; it is not enumerable, so {...dress(...)} never puts it into a record: it is only how the dice think */
const dealt=(who,seed,l,a)=>{ const {year,station,...o}=drawing(who,seed,l,a); return Object.defineProperty(o,'year',{value:year}); };
export const DEAL={drawing(who,seed,l){ return ten('drawing',dealt,who,seed,l); }};
