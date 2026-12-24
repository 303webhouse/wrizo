// MAP LOOKS: WHICH THE WORKER CAN DRAW (MAPS). Each look is one pure function of the ground and her choices, in a file of its own here. MAPS's are imported; another lane's is taken as soon as its file is in the tree
// (others.ts), under the name and the choices that lane gave it. A look whose file is not there is not in the table, and the map keeps its lines. Pure.
import type { Ground } from '../ground';
import { chartPicture } from './chart';
import { hexPicture } from './hex';
import { inkPicture } from './ink';
import type { Choices, Colours, Drawn } from './names';
import { bytes, type Img } from './pen';

export type Draw = (g: Ground, c: Choices) => Uint8ClampedArray;

/** Nomad's five sand colours where its theme is not the one on the screen (nomad/nomad-world.css has them for the theme itself): by day and by night */
const SAND: Record<'day' | 'night', Colours> = {
  day: { lo: [169, 141, 94], mid: [230, 213, 174], hi: [250, 241, 216], top: [255, 253, 243], sea: [217, 199, 159] },
  night: { lo: [25, 8, 9], mid: [52, 20, 19], hi: [140, 58, 45], top: [216, 115, 90], sea: [36, 13, 14] },
};

export function drawsOf(found: Record<string, Record<string, unknown> | undefined>): Partial<Record<Drawn, Draw>> {
  const table: Partial<Record<Drawn, Draw>> = { ink: inkPicture, chart: chartPicture, hex: hexPicture };
  const sand = found['./sand.ts']?.sandPicture as ((g: Ground, look: { night: boolean; raised: boolean; sand: Colours }) => Uint8ClampedArray) | undefined;
  if (sand) table.sand = (g, c) => sand(g, { night: c.night, raised: c.view === '3d', sand: c.colours ?? SAND[c.night ? 'night' : 'day'] });
  const arbor = found['./arbor.ts']?.arborPicture as ((g: Ground, look: { raised: boolean }) => Uint8ClampedArray) | undefined;
  if (arbor) table.arbor = (g, c) => arbor(g, { raised: c.view === '3d' });
  const flux = found['./flux.ts']?.flux as ((g: Ground, opts: { view?: '3d' }) => Img) | undefined;
  if (flux) table.flux = (g, c) => bytes(flux(g, { view: c.view }));
  return table;
}
