// more/index.js: the door. The common core is here from the start; a world comes later, as one file (world-road.js ...), and everything in it finds its place: drawings in their boxes, rows in the lists, in the same order whatever comes first.
import {ORDER} from './order.js';
import {say} from './names.js';
import face from './list-face.js';      // LEAD: heads, eyes, brows, noses, mouths, ears, beards, skins, everything worn on the head
import hair from './list-hair.js';      // HAIR
import wear from './list-wear.js';      // CLOTHES
/** every file that is here, in the order they are offered. The list grows; read it when you need it */
export const MORE=[];
const RANK=new Map(ORDER.map((n,i)=>[n,i])), HERE=new Map(), SHELVES=[], PLACE=new WeakMap(), READY=new Set(['today']), byRank=(a,b)=>a.r-b.r;
/** drawings into their boxes. which: 'FACE' (the boxes of pieces.js) or 'BODY' (the boxes of wear.js). An id that is taken stops everything, so that nobody paints over another's piece */
function admit(boxes,which,files){
  for(const {m} of files){ const d=m[which]; if(d) for(const box in d){ if(!boxes[box]) throw new Error('no box named '+which+'.'+box); for(const id in d[box]){ if(id in boxes[box]) throw new Error(which+'.'+box+'.'+id+' is taken'); boxes[box][id]=d[box][id]; } } }
}
/** rows into the lists she chooses from, each at its own place. which: 'KIT' or 'WEAR' */
function enlist(lists,which,files){
  for(const {m,r} of files){ const R=m[which]; if(R) for(const g in R){ const L=lists[g]; if(!L) throw new Error('no list named '+which+'.'+g); R[g].forEach((o,i)=>{ if(L.some(q=>q.id===o.id)) throw new Error(which+'.'+g+' has '+o.id+' twice'); const p=r*1000+i; PLACE.set(o,p); say(g,o); let j=L.length; while(j>0&&(PLACE.has(L[j-1])?PLACE.get(L[j-1]):-1)>p) j--; L.splice(j,0,o); }); } }
}
/** hands: another painter for the same pieces. A file may export HANDS={lino:{make(T){...}, FACE:{MOUTHS:{tired:f}, EYES:f}, BODY:{TOPS:{mail:f}}}}: here the pieces with a drawing of their own for that hand get it, beside the first. A piece that is not here yet gets it when it comes */
function attach(boxes,which){
  for(const m of MORE) for(const n in m.HANDS||{}){ const d=m.HANDS[n][which]; if(d) for(const box in d){ const t=boxes[box], v=d[box]; if(!t) throw new Error('no box named '+which+'.'+box); if(typeof v==='function') t[n]=v; else for(const id in v) if(t[id]) t[id][n]=v[id]; } }
}
const stock=(s,files)=>{ if(s.boxes){ admit(s.boxes,s.which,files); attach(s.boxes,s.which); } if(s.lists) enlist(s.lists,s.which,files); if(s.then) s.then(); };
/** a shelf that is to be filled now and again with everything that comes later: {boxes, which} or {lists, which}, then: what has to be worked out anew */
export function shelf(s){ if(s.lists) for(const g in s.lists) for(const o of s.lists[g]) say(g,o); SHELVES.push(s); stock(s,[...HERE.values()].sort(byRank)); }
/** files that have come: {name: module}. world: whose they are, when that world is whole with them */
export function arrive(files,world){
  const fresh=[]; for(const n in files) if(!HERE.has(n)){ const e={m:files[n],r:RANK.has(n)?RANK.get(n):1e4+HERE.size}; HERE.set(n,e); fresh.push(e); } if(world) READY.add(world); if(!fresh.length) return;
  fresh.sort(byRank); MORE.splice(0,MORE.length,...[...HERE.values()].sort(byRank).map(e=>e.m)); for(const s of SHELVES) stock(s,fresh);
}
export const ready=world=>READY.has(world);
arrive({...face,...hair,...wear});
