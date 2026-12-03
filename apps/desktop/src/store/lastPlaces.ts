// THE PLACES OF THIS SESSION (POLISH; Nick, Dec 2, note A2: the back box offers "Last places": the last three other places she was in this session). In memory only: nothing is saved, and a reload
// forgets them. A "place" is a Page or a Board she had open (the router's /page/:id); the newest stands first and a place she returns to moves to the front.
const KEPT = 8;
let seen: string[] = [];

export function notePlace(id: string): void { seen = [id, ...seen.filter((x) => x !== id)].slice(0, KEPT); }

/** Where she has been, newest first, leaving out the places named (where she is, and where the box already goes). */
export function placesBut(...out: (string | null | undefined)[]): string[] { return seen.filter((id) => !out.includes(id)); }
