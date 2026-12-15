// TRUST Q5: THE ONLY THINGS THE ALPHA RECORD CAN NOTE (Fable, Dec 2, 10:24 pm: "your list (the six New doors and the rail's doors by id). Nothing else for now"). A door is one of these exact words; anything else a browser
// sends is dropped, so nothing she typed or named can get into the record. The desktop holds the same list (apps/desktop/src/store/alphaDoors.ts); scripts/harness/alpha-record-unit.mjs fails if they differ.
export const ALPHA_DOORS = [
  'new:blank', 'new:story', 'new:script', 'new:paper', 'new:work', 'new:guide',
  'rail:reorg-docs', 'rail:reorg-projects', 'rail:plan', 'rail:journal', 'rail:reorg-unfiled', 'rail:trash', 'rail:theme', 'rail:settings',
] as const;

// THE SECOND LIST, INERT (Fable, Dec 13, 8:35 pm: "the doors and modes tip (inert, the accepted list)"; the words are the ones Nick ruled on at Q14): which writing mode she opens (Free Write, Draft, Revise, Workshop, Publish) and five more doors (Search, Sources, Feedback, Ink Studio, Split Screen). NOTHING READS THIS LIST: the record, the app, the wall and the counts all take ALPHA_DOORS above. The turn-on tip, with Nick's yes to the longer notice, is what joins the two. Held by scripts/harness/alpha-doors-next.mjs.
export const ALPHA_DOORS_NEXT = [
  'mode:freewrite', 'mode:draft', 'mode:revise', 'mode:workshop', 'mode:publish',
  'top:search', 'back:sources', 'back:feedback', 'ink:studio', 'split:open',
] as const;
