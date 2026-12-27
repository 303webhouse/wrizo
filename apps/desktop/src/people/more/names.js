// more/names.js: names, read once more with a writer's eyes (LEAD). An id is for ever; a name is what a writer looks for, a note is what the thing is called by those who know. Rows of other files get theirs here when they come.
// list: { id: [name, note] }      only The Road and what is offered there; the other worlds have been read by those who made them
export const SAY={
  top:{robe:['Starry Robe','A wizard’s or a seer’s robe'],friar:['Friar’s Robe'],mail:['Chain Mail','Mail shirt'],plate:['Suit of Armor','Full plate'],gambeson:['Padded Jacket','Gambeson, worn under armor'],doublet:['Doublet','Slashed jacket of the 1500s'],jester:['Jester’s Costume','Motley'],hide:['Fur Tunic','Hide, with a fur over the shoulder']},
  coat:{tabard:['Knight’s Tabard','Worn over armor'],jerkin:['Leather Vest','Jerkin'],furmantle:['Cloak with Fur','Fur mantle'],kaftan:['Patterned Coat','Kaftan'],halfcape:['Shoulder Cape','Half cape, over one shoulder']},
  bottom:{pantaloons:['Baggy Striped Pants','Pantaloons'],hose:['Tights','Hose'],puffed:['Puffed Breeches','Trunk hose, with stockings'],apronskirt:['Skirt with an Apron']},
  shoes:{greaves:['Leg Armor','Greaves'],pointed:['Pointed Shoes','Poulaines']},
  held:{orb:['Crystal Ball','Orb'],pipe:['Tobacco Pipe'],mask:['Mask in the Hand']},
  extras:{helm:['Knight’s Helmet','Helm'],circlet:['Circlet','Narrow band with a stone'],plague:['Plague Doctor’s Mask'],bracers:['Arm Guards','Bracers'],scales:['Fish Scales']},
  hair:{monk:['Monk’s Tonsure'],fringe:['Short with Bangs'],curtains:['Curtain Cut'],bluntfringe:['Long, Blunt Bangs']},
  beard:{pencil:['Pencil Mustache'],handlebar:['Handlebar Mustache'],walrus:['Walrus Mustache']},
  pose:{heels:['Sitting on the Heels']},
  ear:{lobes:['Long Lobes'],fanear:['Fan-Finned']},
  skin:{foam:['Sea Foam']}
};
/** what belongs to every world, but not to this one: a phone in the hand of a knight. The rows stay where they are (a kept person keeps the phone), only this world does not offer them: row.not */
export const AWAY={road:{
  held:'phone cup case file lamp newspaper suitcase briefcase wrench guitar balloon umbrella walker tablet', extras:'sunglasses cateye squareglasses flatcap beret captaincap lipring blade', coat:'jacket', top:'bowtie', bottom:'jeans pencil shorts', shoes:'sneakers heels', hair:'swimcap', chair:'power'
}};
const NOT={}; for(const w in AWAY) for(const g in AWAY[w]) for(const id of AWAY[w][g].split(' ')){ const t=NOT[g]||(NOT[g]={}); (t[id]||(t[id]=[])).push(w); }
/** is this piece out of place in that world? */
export const away=(list,id,world)=>!!(NOT[list]&&NOT[list][id]&&NOT[list][id].includes(world));
/** a row as it is offered: its better name, its note, and one kind of apostrophe for all */
export const say=(list,o)=>{ const t=SAY[list]&&SAY[list][o.id]; if(t){ o.name=t[0]; if(t[1]&&!o.note) o.note=t[1]; } if(NOT[list]&&NOT[list][o.id]) o.not=NOT[list][o.id]; if(typeof o.name==='string'&&o.name.includes("'")) o.name=o.name.replace(/'/g,'’'); return o; };
