// frames only (not a check, never merged): the narrow Page in the three themes, a worded one and a drawing-only one.
// Frames: $RUNNER_TEMP/suite/visual-b-frames/NARROW-<theme>-<worded|sketch>.png
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'visual-b-frames');
mkdirSync(FRAMES, { recursive: true });

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.emulateDpr(1, 900, 768);
  for (const theme of ['machina', 'flux', 'plateau']) {
    for (const [name, words] of [['worded', 'The coat stayed on the seat while the train went on without it.'], ['sketch', '']]) {
      await app.evalJs("location.hash = '#/'");
      await sleep(900);
      const id = await app.evalJs(`(() => { window.wrizoTheme?.set(${JSON.stringify(theme)}); const id = window.wrizoCreateJournalPage(${words ? `{ text: ${JSON.stringify(words)} }` : ''}).id; window.wrizoPatchEntry(id, { strokes: [{ points: [{ x: 0.1, y: 0.2 }, { x: 0.5, y: 0.3 }, { x: 0.9, y: 0.2 }], tip: 'pen', size: 6 }] }); return id; })()`);
      await app.evalJs(`location.hash = '#/page/${id}'`);
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page' });
      for (let i = 0; i < 40 && await app.evalJs("!!document.querySelector('.wz-splash, [data-splash]')"); i += 1) await sleep(300);
      await sleep(name === 'worded' && theme === 'machina' ? 9000 : 2200);
      console.log(theme, await app.evalJs("document.documentElement.getAttribute('data-theme')"));
      writeFileSync(path.join(FRAMES, `NARROW-${theme}-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
      console.log('shot', theme, name);
    }
  }
});
console.log('VISUAL-2-NARROW-FRAMES VERIFY: PASS - 1/1');
process.exit(0);
