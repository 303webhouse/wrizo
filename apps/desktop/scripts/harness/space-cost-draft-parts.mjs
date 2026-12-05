// PROBE BRANCH ONLY: Draft's per-key work, finer: the Arbor rhizome, the count lane, and the page breaks' per-key walk (which only picks the page-turn sound), each beside "as it is".
import { run } from '../space-cost-lib.mjs';

const AS = ['as it is', []];
try {
  await run('drafting', [AS, ['no rhizome', ['rhizome']], AS, ['no count lane', ['lane']], AS, ['no per-key page walk', ['keyframe']], AS, ['no rhizome, no per-key walk', ['rhizome', 'keyframe']], AS]);
  console.log('SPACE-COST-DRAFT-PARTS VERIFY: PASS (a measurement)');
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); console.log('SPACE-COST-DRAFT-PARTS VERIFY: FAIL'); }
