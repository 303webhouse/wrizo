// more/deal-court.js: HAIR, how the dice deal a person of The Court. One rule: A GARMENT BRINGS ITS LAND, and hair, hat, shoes, thing and seat come from the same land or from what belongs to all three. By choice anybody may wear anything of any land; only the dice keep to this.
//   court(who,seed,letter)   who: a person from roll() (face, age, skin, weight are kept) · letter: w, m or k as in cast.js · gives the same person dressed for The Court: hair, coat, top, bottom, shoes, extras, held, pose, posture, chair
import {ten} from './deal-ten.js';
const h32=n=>{ n=Math.imul(n^n>>>15,2246822519); n=Math.imul(n^n>>>13,3266489917); return ((n^n>>>16)>>>0)/4294967296; }, L=t=>t?t.split(' '):[];
/** what is worn: [land, for whom, coat, tops, bottom, shoes, what goes with it]. A list in one word is dealt from; with it: hat (p: how many of a hundred wear one), hair and thing in place of the land's own, sword: how many of a hundred carry the two swords */
export const RACK=[
  ['jp','m','','kosode','hakama','waraji zori warajibare',{hat:'conehat browband browband',p:36,sword:60}],
  ['cn','m','','scholar','','clothboots',{hat:'wingcap',p:66}],
  ['jp','m','haori','kinagashi','','geta zori',{}],
  ['cn','m','','wanderer redwanderer','boundlegs','clothboots clothboots waraji',{hair:'highpony knotpin boundlow',hat:'conehat browband',p:34,thing:'jian jian longflute jian staff oilumbrella handscroll teabowl'}],
  ['kr','m','durumagi','jeogori','baji','waraji',{hat:'gat',p:78}],
  ['jp','mw','','lamellar bluelamellar','','waraji',{hair:{m:'chonmage topknot boundlow chonmage highpony',w:'highpony boundlow bun lowpony'},hat:'kabuto kabuto browband',p:62,sword:60,thing:'longbow longbow handscroll letterbranch paperlantern shutfan'}],
  ['jp','m','','koromo','','zori waraji warajibare',{hair:'shaved',hat:'conehat',p:30,thing:'staff broom teabowl handscroll inkbrush longflute paperlantern'}],
  ['cn','m','','changshan blackchangshan','','dark clothshoes',{hair:'sidepart short thin:o shaved crew',hat:'hat trilby',p:36,thing:'shutfan paintedfan teabowl handscroll oilumbrella newspaper inkbrush'}],
  ['jp','m','','kinagashi','','geta zori',{hat:'conehat',p:20}],
  ['jp','mw','','noragi','momohiki','waraji warajibare',{hair:{m:'topknot shaved boundlow thin:o',w:'bun boundlow lowpony'},hat:'conehat conehat conehat browband',p:78,thing:'basket staff paperlantern teabowl basket letterbranch longflute'}],
  ['cn','mw','','jiaoling winejiaoling','','clothboots clothshoes',{hair:'knotpin boundlow knotpin halfup:y'}],
  ['kr','m','','gugunbok','baji','clothboots',{hat:'gat',p:72,thing:'bow bow letterbranch handscroll shutfan'}],
  ['jp','m','','whitekosode','darkhakama','zori geta',{hat:'eboshi eboshi browband',p:64,thing:'longbow longbow shutfan longflute handscroll inkbrush letterbranch'}],
  ['jp','mw','','shinobi','','waraji',{hair:'boundlow highpony topknot lowpony',hat:'facescarf',p:82,sword:30,thing:'handscroll letterbranch rope longflute torch'}],
  ['cn','m','','saffronrobe','','waraji warajibare',{hair:'shaved',hat:'conehat',p:26,thing:'staff broom teabowl handscroll inkbrush letterbranch'}],
  ['jp','mw','','yukata waveyukata','','geta',{hair:{m:'chonmage topknot boundlow shaved thin:o bald:o',w:'bun chignon halfup lowpony bob twobraids:y'},thing:'paintedfan shutfan oilumbrella paperlantern teabowl longflute shamisen'}],
  ['cn','mw','','lamellarcoat','','clothboots',{hair:'knotpin topknot highpony knotpin',hat:'plumehelm',p:74,thing:'jian jian handscroll jian letterbranch'}],
  ['kr','m','','jeogori','baji','waraji',{hat:'browband conehat',p:34}],
  ['jp','m','haori','kosode','hakama','zori geta',{sword:60}],
  ['jp','w','','silkkimono wavekimono','','zori geta',{hair:'greatknot bun chignon greatknot halfup:y'}],
  ['cn','w','','ruqun stripedruqun','','clothshoes',{hat:'flowers',p:40}],
  ['kr','w','','hanbok jadehanbok','','clothshoes',{}],
  ['cn','w','','qipao blackqipao','','tstrap clothshoes',{hair:'bob waves set chignon bun fingerwaves',thing:'paintedfan oilumbrella teabowl shutfan letterbranch handscroll'}],
  ['jp','w','','furisode pinefurisode','','zori',{hair:'greatknot halfup bun greatknot verylong',hat:'flowers',p:40}],
  ['jp','w','','kosode','hakama','waraji zori',{hat:'browband',p:24,sword:50}],
  ['cn','w','','wanderer redwanderer','boundlegs','clothboots clothboots waraji',{hair:'highpony halfup knotpin boundlow',hat:'conehat browband',p:34,thing:'jian jian longflute jian staff oilumbrella handscroll teabowl'}],
  ['kr','w','durumagi','hanbok jadehanbok','','clothshoes',{}],
  ['cn','w','','scholar','','clothboots',{hair:'knotpin bun boundlow',hat:'wingcap',p:40}],
  ['jp','w','','whitekosode','darkhakama','zori geta',{hat:'browband',p:30,thing:'longbow longbow longflute handscroll inkbrush letterbranch paintedfan'}],
  ['kr','k','','hanbok jadehanbok','','clothshoes',{}],['jp','k','','kosode','hakama','geta warajibare',{hat:'conehat',p:30}],['kr','k','','jeogori','baji','waraji',{}],['jp','k','','yukata waveyukata','','geta',{}],['cn','k','','jiaoling winejiaoling','','clothshoes',{}],['jp','k','','furisode pinefurisode','','zori',{hat:'flowers',p:40}],['cn','k','','ruqun stripedruqun','','clothshoes',{}]];
/** hair by land and letter; y: only for the young, o: only past fifty */
export const HAIRS={jp:{m:'chonmage topknot boundlow chonmage highpony shaved thin:o bald',w:'bun chignon boundlow halfup highpony lowpony verylong',k:'topknot lowpony bob twobraids'},cn:{m:'knotpin topknot knotpin boundlow',w:'greatknot doubleloops:y greatknot bun halfup chignon',k:'doubleloops twopuffs topknot'},kr:{m:'topknot',w:'daenggi:y chignon daenggi:y bun',k:'daenggi sidebraid'}};
/** hair that belongs to nobody's court and fits every one: somebody whom roll() gave it may keep it */
const ALL=L('short coils greatafro locs shortlocs braids twopuffs straight verylong waves bun topknot chignon highpony lowpony halfup crownbraid sidebraid');
const WOOL=/coils|afro|locs|puffs|^braids$/;
/** one order for everybody, so that neighbors differ; what belongs most of all to The Court stands in it twice */
const HEADS=L('chonmage greatknot knotpin bun boundlow daenggi topknot chignon doubleloops chonmage halfup thin highpony knotpin greatknot shaved lowpony verylong chonmage twobraids bald boundlow twopuffs bob sidebraid');
const THINGS={jp:'paintedfan shutfan oilumbrella teabowl teatray paperlantern handscroll inkbrush letterbranch shamisen longflute longbow',cn:'paintedfan shutfan oilumbrella teabowl teatray paperlantern handscroll inkbrush letterbranch longflute',kr:'paintedfan teabowl teatray paperlantern handscroll inkbrush letterbranch longflute shutfan'};
const EVERY=L('paintedfan shutfan oilumbrella teabowl teatray paperlantern handscroll inkbrush letterbranch longflute jian shamisen longbow');      // 13, and 13 and 4 have nothing in common
/** what a pose lets the hands do with a thing */
const POSES={teabowl:'holding standing seated heels heels',teatray:'standing walking holding',paintedfan:'holding standing seated heels',shutfan:'standing holding seated heels walking',oilumbrella:'standing walking',paperlantern:'standing walking holding',inkbrush:'heels heels standing seated',handscroll:'standing seated heels heels',letterbranch:'standing holding seated heels walking',jian:'standing walking standing',longbow:'standing hips standing',shamisen:'heels crosslegged seated',longflute:'standing walking seated',
  staff:'standing walking standing',broom:'standing',basket:'standing walking',fishingrod:'standing',bow:'standing',rope:'standing',torch:'standing walking',newspaper:'standing seated'}, FREE=L('standing walking hips folded heels seated holding raised crosslegged kneeling heels standing');
/** who may not kneel, and not carry what needs both sleeves free */
const STIFF=/lamellar/, SEAT={jp:'campstool',cn:'roundchair',kr:'roundchair'};
/** a: how often other clothes (g) or another thing (t) have to be found because somebody near has them, deal-ten.js */
export function court(who,seed,l,a={g:0,t:0}){
  let n=Math.imul(seed+977+a.g*7919,2654435761)>>>0; const r=()=>h32(n=(n+0x9E3779B9)>>>0), any=a=>a[Math.floor(r()*a.length)], turn=(a,k,c=0)=>a[((seed*k+Math.floor(seed/a.length)+c)%a.length+a.length)%a.length], age=who.age, may=p=>r()*100<(p||0);
  const [land,,coat,tops,bottom,shoes,own]=turn(RACK.filter(q=>q[1].includes(l)),l==='k'?1:15,a.g), top=any(L(tops)), stiff=STIFF.test(top), o={...who,coat:coat||null,top,bottom:bottom||'trousers',shoes:any(L(shoes)),held:null,chair:null};
  /** hair and things go round in one order for everybody, so that neighbors do not hold the same: the first one from the seed's own place on that this person may have */
  const round=(ok,all,step=4,salt=0)=>{ const N=all.length, k=Math.floor(seed/N), Q=all.map((t,i)=>[h32(Math.imul((k+salt*131)*64+i+31,2654435761)>>>0),t]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]), at=((seed%N)+N)%N; for(let j=0;j<N;j++){ const t=Q[(at+j*step)%N]; if(ok.includes(t)) return t; } return ok[0]; };
  const fit=t=>L(typeof t==='string'?t:t[l]||t.m).map(q=>q.split(':')).filter(([,w])=>!w||(w==='y'?age<.42:age>.55)).map(q=>q[0]), keep=own.hair!=='shaved'&&ALL.includes(who.hair)&&r()<.30; if(!keep) o.hair=own.hair?any(fit(own.hair)):round(fit(HAIRS[land][l]),HEADS,7,9);
  if(face(who,seed,l).eyes&&WOOL.test(o.hair)){ const q=fit(HAIRS[land][l]).filter(t=>!WOOL.test(t)&&t!=='bald'); o.hair=q[(((seed*3)%q.length)+q.length)%q.length]; }      // coils, puffs and locs stay with those who keep the face they came with
  o.extras=(who.extras||[]).filter(x=>/^(freckles|mole|birthmark|vitiligo|scar|twoscars|burn|earrings|hoops|glasses|halfmoon|brass)$/.test(x)); const hat=may(own.p)?any(L(own.hat)):null; if(hat) o.extras.push(hat); if(hat==='gat') o.hair='topknot'; if(hat==='eboshi'&&/greatafro|verylong|straight/.test(o.hair)) o.hair='topknot';
  if(l!=='k'&&may(own.sword)) o.extras.push('daisho');
  if(r()<.66){ const T=L(own.thing||THINGS[land]).filter(t=>!(l==='k'&&/shamisen|longbow|teatray|jian|torch|staff/.test(t))&&!(stiff&&/teatray|teabowl|paintedfan|inkbrush|shamisen|oilumbrella/.test(t))&&!(t==='longbow'&&!/hakama/.test(bottom)&&!stiff)); o.held=own.thing?any(T):round(T,EVERY); { const q=[...new Set(T)]; if(a.t&&o.held) o.held=a.t>=q.length?null:q[(q.indexOf(o.held)+a.t)%q.length]; } if(o.held==='oilumbrella') o.extras=o.extras.filter(x=>!/^(conehat|eboshi|wingcap|gat|hat|trilby)$/.test(x)); if(o.held==='bow') o.extras.push('quiver'); }
  o.pose=o.held?any(L(POSES[o.held])):turn(FREE,5); if(stiff&&/heels|crosslegged|kneeling/.test(o.pose)) o.pose='standing'; if(/qipao/.test(top)&&/heels|crosslegged|kneeling/.test(o.pose)) o.pose='seated'; o.posture=age>.8?any(['slumped','easy']):any(['upright','easy','upright','easy']);
  if(/seated|heels|crosslegged/.test(o.pose)) o.extras=o.extras.filter(x=>x!=='conehat');      // the straw cone stays at the door
  if(o.pose==='seated') o.chair=stiff&&land==='cn'?'campstool':SEAT[land];
  if(o.pose==='heels'){ o.extras.push('cushion'); if(o.held==='inkbrush'||o.held==='handscroll') o.extras.push('lowtable'); else if(o.held==='teabowl'||!o.held&&r()<.4) o.extras.push('teaset'); } return o; }
/** THE FACE. Four in five of the people the dice deal get one that is at home here; in every five seeds one keeps the face roll() gave him. Its dice are its own, so that clothes, hair and things stay what they were. No slanted lines, nothing of a cartoon: smooth lids, brown eyes, black hair that goes gray with the years */
const EYES=L('smooth smooth smooth smooth smooth smooth smooth narrow narrow hooded'), NOSES=L('small straight flat snub button wide narrow bumped'), SKINS=L('fair olive pale tan rose olive fair'), BROWS=L('straight fine young arched');
export function face(who,seed,l){
  let n=Math.imul(seed+4111,2246822519)>>>0; const r=()=>h32(n=(n+0x9E3779B9)>>>0), any=a=>a[Math.floor(r()*a.length)], mod=(a,b)=>((a%b)+b)%b, turn=(a,k)=>a[mod(seed*k+Math.floor(seed/a.length),a.length)], block=Math.floor(seed/5); if(mod(seed,5)===Math.floor(h32(Math.imul(block+77,2654435761)>>>0)*5)) return {};
  const a=who.age, old=a>.72, man=l==='m', bronze=r()<.08, bushy=r()<(man?1:.34), beard=man&&a>.2&&r()<1/3;
  return {eyes:(e=>e==='hooded'?a<.55?'heavy':'crinkled':e)(any(EYES)),iris:'brown',hairInk:a<.6?'black':a<.7?'pepper':a<.85?'iron':'white',skin:bronze?'bronze':turn(SKINS,3),nose:turn(NOSES,3),brows:old&&bushy?'bushy':turn(BROWS,1),beard:beard?any(L(a<.34?'wispy soul mustache goatee':a<.56?'goatee mustache soul wispy':'long goatee wispy long mustache')):null}; }
/** what figure.js asks: dress(seed,'court',held) gives the clothes AND the hair, hat, face, face marks and seat that go with them; whatever is in held stays. Every world may bring such a rule of its own; a world without one is dealt from OUTFITS and HAND as before */
const dealt=(who,seed,l,a)=>{ const o=court(who,seed,l,a), f=face(who,seed,l), q={}; for(const n of ['hair','coat','top','bottom','shoes','extras','held','pose','posture','chair']) q[n]=o[n]; if(f.eyes) q.extras=q.extras.filter(x=>x!=='freckles'); return {...q,...f}; };
export const DEAL={court(who,seed,l){ return ten('court',dealt,who,seed,l); }};
