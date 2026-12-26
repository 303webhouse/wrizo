import { NEW_LAND } from './newLand';

// THE FIFTEEN SIGNS: ONE WORD TURNS THEM ON (Fable, Dec 25, 1:38 pm: "Wire them so that one commit turns them on the day he says yes"). Off, nothing changes: every rule of styles/nomad-signs.css waits for the attribute.
// Nick sees a glyph before the app does; ?signs=1 in the address shows them for a look.
export const SIGNS_ATTR = 'data-nomad-signs';
const ON = false;
export const SIGNS: boolean = NEW_LAND && (ON || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('signs') === '1'));
