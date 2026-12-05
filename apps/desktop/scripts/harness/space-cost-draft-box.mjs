// PROBE BRANCH ONLY, never merged: Draft's per-key work on the box (Fable, Dec 4, 7:51 pm): as it is, the count lane held, the page walk off, and the page walk run AFTER the frame. Three rounds, in turn. "frame" is the key to the first frame
// drawn after it; "task" is all the browser's work for the key, the after-frame walk included. A 50,000-word Draft page, Arbor night.
import { run } from '../space-cost-lib.mjs';

const ROUND = [['as it is', []], ['count lane held', ['lanehold']], ['page walk off', ['keyframe']], ['page walk after the frame', ['walkafter']]];
try {
  await run('drafting', [...ROUND, ...ROUND, ...ROUND]);
  console.log('SPACE-COST-DRAFT-BOX VERIFY: PASS (a measurement)');
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); console.log('SPACE-COST-DRAFT-BOX VERIFY: FAIL'); }
