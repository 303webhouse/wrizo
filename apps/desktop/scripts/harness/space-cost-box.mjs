// PROBE BRANCH ONLY: Free Write, as it is against the whole-page rebuild switched off, three times each, alternating (see ../space-cost-lib.mjs). The box's own number.
import { run } from '../space-cost-lib.mjs';

try {
  await run('journal', [['as it is', []], ['no whole-page restyle', ['decorate']], ['as it is', []], ['no whole-page restyle', ['decorate']], ['as it is', []], ['no whole-page restyle', ['decorate']]]);
  console.log('SPACE-COST-BOX VERIFY: PASS (a measurement)');
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); console.log('SPACE-COST-BOX VERIFY: FAIL'); }
