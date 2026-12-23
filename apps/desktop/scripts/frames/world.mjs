// A PROBE'S PICTURE, NEVER MERGED (PRESETS-B, Dec 23): three Boards side by side as light panels, so their reading size at 1366 can be seen.
import { seed, META, AT, def } from './people.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const grid = (prefix, list, kind) => list.map((text, i) => card(`${prefix}${i}`, text, 0.03 + (i % 4) * 0.24, 0.05 + Math.floor(i / 4) * 0.16, kind ? { cardKind: kind } : {}));
const MAP = ['Varn\nPort town. A tide table in every kitchen.', 'The Anchor\nThe one pub that opens before light.', 'North Quay\nNine berths, two sound.', 'Salt Pans\nWhite to the horizon.', 'Ferry Stairs', 'The Cove', 'Lamp House\nUnmanned since the flood.', 'Old Mill', 'Harbour Office', 'The Narrows\nNo passing at low water.', 'Chapel Rock', 'Net Lofts'];
const PEOPLE = ['Maren Oake\nHarbourmaster of Varn.', 'Jonah\nAlways late.', 'Jory\nSails the salt barges.', 'Osse\nCoils lines that are already coiled.', 'Sela Varne\nSecond pilot.', 'Aldo\nSells ice.', 'Tess\nCounts the hulls.', 'Bree\nRuns the Anchor.'];
const PLACES = ['The Anchor\nA pub.', 'Varn\nPort town.', 'Lamp House\nStone, three floors.', 'North Quay\nNorth-facing stone.', 'Salt Pans', 'The Narrows'];

export default {
  'world-room': async (app, ctx) => {
    await seed(app, ctx, () => [['fr-w-map', 'Map', [...grid('m', MAP), META]], ['fr-w-people', 'People', [...grid('p', PEOPLE, 'person'), META, def('person', 'Person', [])]], ['fr-w-places', 'Places', [...grid('q', PLACES, 'studio-place'), META, def('studio-place', 'Place', [])]]]);
    await app.evalJs("location.hash = '#/world-probe?b=fr-w-map,fr-w-people,fr-w-places'; null");
    await app.waitFor("document.querySelectorAll('[data-world-panel] [data-split-box]').length >= 26", { label: 'three panels', timeout: 20000 });
    await sleep(1500);
  },
};
