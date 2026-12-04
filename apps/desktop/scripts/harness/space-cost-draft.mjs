// PROBE BRANCH ONLY: Draft (see ../space-cost-lib.mjs).
import { run } from '../space-cost-lib.mjs';

try {
  await run('drafting', [['as it is', []], ['nothing above the editor', ['page']], ['no word count', ['words']], ['no meters', ['meters']], ['no page breaks', ['breaks']], ['no dash check', ['emdash']],
    ['no undo step', ['undo']], ['no toolbar read', ['toolbar']], ['no scroll to caret', ['reveal']], ['no row reveal', ['selrev']], ['as it is again', []]]);
  console.log('SPACE-COST-DRAFT VERIFY: PASS (a measurement)');
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); console.log('SPACE-COST-DRAFT VERIFY: FAIL'); }
