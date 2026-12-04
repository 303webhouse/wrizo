// TRUST Q5: THE ONLY THINGS THE ALPHA RECORD CAN NOTE (Fable, Dec 2, 10:24 pm: "your list (the six New doors and the rail's doors by id). Nothing else for now"). The server holds the same list (apps/server/src/alphaDoors.ts) and
// drops anything else; scripts/harness/alpha-record-unit.mjs fails if the two differ.
export const ALPHA_DOORS = [
  'new:blank', 'new:story', 'new:script', 'new:paper', 'new:work', 'new:guide',
  'rail:reorg-docs', 'rail:reorg-projects', 'rail:plan', 'rail:journal', 'rail:reorg-unfiled', 'rail:trash', 'rail:theme', 'rail:settings',
] as const;
