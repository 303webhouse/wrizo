// written by tools/packs.mjs, not by hand
// every world at once, for a page that is one file
import {arrive} from './index.js';
import noir from './world-noir.js';
import road from './world-road.js';
import west from './world-west.js';
import space from './world-space.js';
import court from './world-court.js';
import drawing from './world-drawing.js';
import everywhere from './world-everywhere.js';
import yesterday from './world-yesterday.js';
arrive(noir,'noir'); arrive(road,'road'); arrive(west,'west'); arrive(space,'space'); arrive(court,'court'); arrive(drawing,'drawing'); arrive(everywhere,'everywhere'); arrive(yesterday,'yesterday');
