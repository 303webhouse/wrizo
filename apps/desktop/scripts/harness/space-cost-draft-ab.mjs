// PROBE BRANCH ONLY: Draft's per-key work (Fable, Dec 4, 5:41 pm: which of the three, the meters, the word count or the page-break step). One run showed each of the three taking a key from ~52 to ~30 ms of browser work;
// here each stands beside "as it is", twice over, so a runner that drifts between two speeds is seen for what it is.
import { run } from '../space-cost-lib.mjs';

const AS = ['as it is', []];
const ONE = [['no word count', ['words']], ['no meters', ['meters']], ['no page breaks', ['breaks']]];
const SETUPS = [];
for (let pass = 0; pass < 2; pass += 1) for (const s of ONE) SETUPS.push(AS, s);
SETUPS.push(AS);
try {
  await run('drafting', SETUPS);
  console.log('SPACE-COST-DRAFT-AB VERIFY: PASS (a measurement)');
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); console.log('SPACE-COST-DRAFT-AB VERIFY: FAIL'); }
