// MAP LOOKS: ONE DOOR FOR THE DRAWING (MAPS). A look's name, a land's ground and "2D or 3D" make a picture: red, green, blue and alpha, row by row. Pure, as the looks are: no screen, no canvas. The worker calls this;
// the check calls it without a browser.
import type { Ground } from '../ground';
import { inkwash } from './inkwash';
import type { Keep, LookName } from './names';
import { bytes } from './pen';

export { LOOKS, LOOK_COLOURS, isLook, type Keep, type LookName } from './names';

export interface RenderOpts { view?: '3d'; keep?: Keep[] }
export function render(name: LookName, g: Ground, opts: RenderOpts = {}): Uint8ClampedArray {
  return bytes(inkwash(g, opts));
}
