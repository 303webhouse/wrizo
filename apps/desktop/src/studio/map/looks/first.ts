// ARBOR'S FIRST LINES (MAPS; Fable, Dec 24, 7:22 am: "in Arbor a land being tried stands in white ink on dark for over a second before Arbor paints it: let those first lines stand in Arbor's own brown on its
// parchment"). The Board's line drawing (draw.ts) as it is, its colours swapped for Arbor's, layer by layer. Pure: a drawing in, a drawing out.
import { ARBOR_2D } from '../arbor/colours';
import type { Drawing } from '../draw';

const PARCHMENT = ARBOR_2D.paper, BROWN = ARBOR_2D.ink;
/** the fills are the parchment; the contours and the grid a paler brown, the sheet's figures between; every other line is Arbor's brown */
const IN: Record<string, string> = { land: PARCHMENT, sea: PARCHMENT, lakes: PARCHMENT, margin: PARCHMENT, trees: PARCHMENT, contours: '#C2A97D', thick: '#A08558', grid: '#C2A97D', letters: '#6E573A' };

export const inArborsBrown = (drawing: Drawing): Drawing => ({ ...drawing, layers: drawing.layers.map((layer) => ({ ...layer, color: IN[layer.name] ?? BROWN })) });
