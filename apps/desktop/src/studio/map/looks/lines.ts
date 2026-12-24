// EVERY LOOK'S HAND FOR HER RIVERS, ROADS AND BORDERS (NOMAD, Dec 24). A look that draws them its own way is lent here, in one line; store/mapLines.ts has the plain ones for the rest. Loaded with the map's pictures (door.ts), so
// a Page never has it. MAPS, VISUAL-B: yours go here.
import { lendHand } from '../../../store/mapLines';
import { sandLine } from './sandLines';
import { inkLine } from './inkLines';
import { chartLine } from './chartLines';
import { hexLine } from './hexLines';

lendHand('sand', sandLine);
lendHand('ink', inkLine);
lendHand('chart', chartLine);
lendHand('hex', hexLine);
