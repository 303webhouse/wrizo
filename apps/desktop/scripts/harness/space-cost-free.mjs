// PROBE BRANCH ONLY: Free Write (see ../space-cost-lib.mjs).
import { run } from '../space-cost-lib.mjs';

try {
  await run('journal', [['as it is', []], ['no whole-page restyle', ['decorate']], ['no page append', ['append']], ['no caret re-anchor', ['caret']], ['nothing above the editor', ['page']],
    ['no word count', ['words']], ['no meters', ['meters']], ['no page breaks', ['breaks']], ['no Typewriter step', ['typewriter']], ['no restyle, no append', ['decorate', 'append']], ['as it is again', []]]);
  console.log('SPACE-COST-FREE VERIFY: PASS (a measurement)');
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); console.log('SPACE-COST-FREE VERIFY: FAIL'); }
