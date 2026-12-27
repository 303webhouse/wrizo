// more/order.js: which files there are, in the order in which their rows are offered, and which of them belong to a world that comes later. Everything that is not in PACKS is the common core and is here from the start.
// A new world: put its files into ORDER at their place, add a line to PACKS and WORLDS, then run  node tools/packs.mjs  (it writes world-*.js, packs.js, all.js and where.js)
export const ORDER=('face-heads face-skin face-eyes face-noses face-mouths face-moods face-hats face-hats2 face-worn face-marks face-beards road-peoples road-beasts lino-own '+
  'hair-1 hair-2 hair-3 hair-4 hair-5 hair-6 hair-court hats-court held-court deal-court hair-drawing hats-drawing beards-drawing held-drawing deal-drawing hair-everywhere hats-everywhere held-everywhere held-everywhere-2 deal-everywhere hair-yesterday beards-yesterday hats-yesterday hats-yesterday-2 glasses-yesterday held-yesterday held-yesterday-2 deal-yesterday lino '+
  'wear-today wear-today-2 wear-road wear-road-2 wear-held-1 wear-held-2 wear-poses wear-west wear-west-2 wear-space wear-space-2 wear-noir wear-court wear-court-2 wear-drawing wear-drawing-2 wear-everywhere wear-everywhere-2 wear-everywhere-3 wear-everywhere-4 wear-everywhere-5 wear-everywhere-6 wear-yesterday wear-yesterday-2 wear-yesterday-3 wear-yesterday-4 wear-yesterday-5 wear-yesterday-6').split(' ');
/** the names of all worlds, in the order they are offered; known from the start, whether they are here or not */
export const WORLDS={today:'Today',noir:'Noir',road:'The Road',west:'The West',space:'Space',court:'The Court',drawing:'The Drawing Room',everywhere:'Today, Everywhere',yesterday:'Yesterday'};
export const PACKS={
  noir:'wear-noir', road:'road-peoples road-beasts wear-road wear-road-2', west:'wear-west wear-west-2', space:'wear-space wear-space-2',
  court:'hair-court hats-court held-court deal-court wear-court wear-court-2',
  drawing:'hair-drawing hats-drawing beards-drawing held-drawing deal-drawing wear-drawing wear-drawing-2',
  everywhere:'hair-everywhere hats-everywhere held-everywhere held-everywhere-2 deal-everywhere wear-everywhere wear-everywhere-2 wear-everywhere-3 wear-everywhere-4 wear-everywhere-5 wear-everywhere-6',
  yesterday:'hair-yesterday beards-yesterday hats-yesterday hats-yesterday-2 glasses-yesterday held-yesterday held-yesterday-2 deal-yesterday wear-yesterday wear-yesterday-2 wear-yesterday-3 wear-yesterday-4 wear-yesterday-5 wear-yesterday-6'
};
