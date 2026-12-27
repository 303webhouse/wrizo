// more/index.js: the door. Three lists, one for each artist; nobody writes into another's. How it works: ../notes.md
import face from './list-face.js';      // LEAD: heads, eyes, brows, noses, mouths, ears, beards, skins, everything worn on the head
import hair from './list-hair.js';      // HAIR
import wear from './list-wear.js';      // CLOTHES
export const MORE=[...face,...hair,...wear];
/** drawings into their boxes. which: 'FACE' (the boxes of pieces.js) or 'BODY' (the boxes of wear.js). An id that is taken stops everything, so that nobody paints over another's piece */
export function admit(boxes,which){
  for(const m of MORE){ const d=m[which]; if(d) for(const box in d){ if(!boxes[box]) throw new Error('no box named '+which+'.'+box); for(const id in d[box]){ if(id in boxes[box]) throw new Error(which+'.'+box+'.'+id+' is taken'); boxes[box][id]=d[box][id]; } } }
}
/** rows into the lists she chooses from. which: 'KIT' or 'WEAR' */
export function enlist(lists,which){
  for(const m of MORE){ const r=m[which]; if(r) for(const g in r){ if(!lists[g]) throw new Error('no list named '+which+'.'+g); for(const o of r[g]){ if(lists[g].some(q=>q.id===o.id)) throw new Error(which+'.'+g+' has '+o.id+' twice'); lists[g].push(o); } } }
}
/** hands: another painter for the same pieces. A file may export HANDS={lino:{make(T){...}, FACE:{MOUTHS:{tired:f}, EYES:f}, BODY:{TOPS:{mail:f}}}}: here the pieces with a drawing of their own for that hand get it, beside the first */
export function attach(boxes,which){
  for(const m of MORE) for(const n in m.HANDS||{}){ const d=m.HANDS[n][which]; if(d) for(const box in d){ const t=boxes[box], v=d[box]; if(!t) throw new Error('no box named '+which+'.'+box); if(typeof v==='function') t[n]=v; else for(const id in v){ if(!t[id]) throw new Error(which+'.'+box+'.'+id+' is not there, so it has no '+n); t[id][n]=v[id]; } } }
}
