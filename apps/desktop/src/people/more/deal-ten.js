// more/deal-ten.js: HAIR, one law for the dice of every world: INSIDE ONE THROW OF TEN NOBODY SHARES A GARMENT OR A THING IN THE HAND.
// A page throws ten seeds in a row (n*31, n*31+1, ...). So people are dealt in rounds of thirty-one, one after the other, and each looks at the nine before; the last nine of a round look, too, at the first nine of the next one. Ten in a row are ten different ones wherever they begin.
// Whoever has nobody's garment or thing stays exactly who they were without this law. Where a world has too few garments for ten (children in The Drawing Room), the one that was seen longest ago comes again.
//   ten(name,deal,who,seed,letter)   deal(who,seed,letter,{g,t}): the world's own rule; g: how often it has to deal other clothes, t: how often another thing, before nobody near has them (0,0: as it always was)
import {roll,INNER,KIT} from '../core.js'; import {MORE} from './index.js';
const ROUND=31, NEAR=9, KEPT=new Map(), mod=(a,b)=>((a%b)+b)%b;
/** what counts as somebody's garment: the coat, and where there is none what is worn without it */
export const garment=o=>o.coat||o.top;
export function ten(name,deal,who,seed,l,kin=g=>g){      // kin: two colors of one garment count as one (a world may say which)
  const own=roll(seed), held={}; for(const k in who) if(JSON.stringify(who[k])!==JSON.stringify(own[k])) held[k]=who[k];      // what the writer has chosen goes for the whole throw
  const tag=name+JSON.stringify(held), round=m=>{ let P=KEPT.get(tag+m); if(!P){ KEPT.set(tag+m,P=[]); if(KEPT.size>80) KEPT.delete(KEPT.keys().next().value); } return P; };
  const one=(m,i)=>{ const P=round(m); while(P.length<=i){ const j=P.length, s=m*ROUND+j, G=new Map(), T=new Map(), see=(o,d)=>{ const g=kin(garment(o)); if(!(G.get(g)<d)) G.set(g,d); if(o.held&&!(T.get(o.held)<d)) T.set(o.held,d); };
      for(let d=1;d<=NEAR&&j-d>=0;d++) see(P[j-d],d); for(let d=ROUND-j;d<=NEAR;d++) see(one(m+1,j+d-ROUND),d);
      const w=s===seed?who:{...roll(s),...held}, q=INNER.letter(s), l_=s===seed?l:w.age<.15?'k':q==='k'?(mod(s,2)?'w':'m'):q; let best=null, far=-1;
      for(let g=0;g<26&&far<99;g++){ let o=deal(w,s,l_,{g,t:0}); for(let t=1;t<14&&o.held&&T.has(o.held);t++) o=deal(w,s,l_,{g,t}); const a=G.get(kin(garment(o)))||50, b=o.held&&T.get(o.held)||50, f=a===50&&b===50?99:Math.min(a,b); if(f>far){ best=o; far=f; } }
      P.push(best); } return P[i]; };
  const o=one(Math.floor(seed/ROUND),mod(seed,ROUND)), q={...o}; for(const k of ['year','place']) if(o[k]) Object.defineProperty(q,k,{value:o[k]}); Object.defineProperty(q,'line',{value:line(q)}); if(o.extras) q.extras=o.extras.slice(); return q; }
/** a line of words for the page, under the person: year, place · clothes · thing: "1965, Bombay · Bus Conductor, Khaki · Newspaper". What helps somebody to walk or to see is not named, and a year in a garment's name is left out: the year of the person stands in front */
const PLAIN={phone:'Phone',cup:'Paper Cup',mug:'Tin Mug',bag:'Bag',case:'Cigarette Case',file:'File',lamp:'Flashlight',staff:'Staff',lantern:'Lantern',letter:'Letter'}, AID=/^(wheelchair|activechair|orangechair|wicker|power|whitecane|crutches|cane|walker|walkingstick)$/;
let NAMES=null, SEEN=0; const nameOf=id=>{ if(!NAMES||SEEN!==MORE.length){ SEEN=MORE.length; NAMES={...PLAIN}; for(const m of MORE) for(const g in m.WEAR||{}) for(const r of m.WEAR[g]) if(g==='held') NAMES[r.id]=r.name; for(const g of ['top','coat']) for(const r of KIT[g]||[]) if(r.id) NAMES[r.id]=r.name; } return NAMES[id]?NAMES[id].replace(/,? (1[89]\d\d)$/,''):null; };
export const line=(o,year=o.year,place=o.place)=>{ const say=id=>{ const n=nameOf(id); return n&&place&&n.endsWith(', '+place)?n.slice(0,-place.length-2):n; }; return [[year,place].filter(Boolean).join(', '),say(o.coat||o.top),o.held&&!AID.test(o.held)?say(o.held):null].filter(Boolean).join(' · '); };
