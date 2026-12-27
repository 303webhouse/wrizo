// written by tools/packs.mjs, not by hand
// each world is one file, and comes when it is asked for
export const PACK={
  noir:()=>import('./world-noir.js'),
  road:()=>import('./world-road.js'),
  west:()=>import('./world-west.js'),
  space:()=>import('./world-space.js'),
  court:()=>import('./world-court.js'),
  drawing:()=>import('./world-drawing.js'),
  everywhere:()=>import('./world-everywhere.js'),
  yesterday:()=>import('./world-yesterday.js')
};
