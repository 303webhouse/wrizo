// INK: FRAMES OF THE INK TAB (Fable's order, Dec 21, 3:35 pm, the INK section: "Frames at 2560 then 1366"). Camera only, not for a train. In Flux, Machina and Arbor, at 2560 x 1250 and then 1366 x 768:
//   a  the Ink tab as it opens (Studio open under the face; I1)
//   b  two strokes drawn, the pair of arrows beside the page in INK (the pen's own)
//   c  back in her words in Draft after the visit: no arrow hangs on the Page (I4)
// Nick's picture was Flux, Draft, 2555 wide: Flux comes first. Run: node scripts/harness/ink-tab-frames-dec21.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const THEMES = [{ id: 'flux', name: 'flux' }, { id: 'machina', name: 'machina' }, { id: 'plateau', name: 'arbor' }];
const SIZES = [[2560, 1250], [1366, 768]];
const WORDS = 'How does the font size look? But one zoom in with a scroll to 110% size is good for me, and I have bad eyes, so it is probably good for now unless the font and page adjustment has not gone live yet. Going back into the wire in mode to see if it is still working well.';
const line = (y) => [{ x: 0.3, y }, { x: 0.45, y: y + 0.02 }, { x: 0.6, y }];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'ink-tab-frames-dec21-frames');

try {
  await withHarness(async (app) => {
    fs.mkdirSync(FRAMES, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    for (const theme of THEMES) {
      for (const [w, h] of SIZES) {
        await app.goto('/');
        await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
        await app.reload();
        await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
        await app.emulateDpr(1, w, h);
        await app.evalJs(PAGE);
        await app.evalJs(PAGE3);
        const id = await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme.id)}, ${JSON.stringify(WORDS)}); await window.__vi.sleep(1500); return id;`);
        const draw = async (points) => {
          const r = await run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
          const at = (p) => ({ x: r.x + p.x * r.w, y: r.y + p.y * r.h, pointerType: 'mouse', button: 'left' });
          await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...at(points[0]), buttons: 1, clickCount: 1 });
          for (const p of points.slice(1)) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at(p), buttons: 1 });
          await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at(points.at(-1)), buttons: 0, clickCount: 1 });
          await sleep(700);
        };
        await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(1000);');
        await shot(`ink-tab-${theme.name}-${w}-a-opens.png`);
        const studioOpen = await app.evalJs("document.querySelector('.wz-ink-studio')?.getAttribute('aria-expanded') === 'true'");
        await draw(line(0.45)); await draw(line(0.55));
        await shot(`ink-tab-${theme.name}-${w}-b-drawn.png`);
        await run(app, "await window.__vi3.tab('text'); await window.__vi.sleep(1100);");
        await shot(`ink-tab-${theme.name}-${w}-c-draft.png`);
        const hung = await app.evalJs("document.querySelectorAll('.wz-ink-sheet > .ink-undo, .wz-ink-sheet > .ink-redo').length");
        ok(`[${theme.name} ${w}] frames taken: Studio open on arrival, and ${hung} arrows hang on the Draft Page`, studioOpen === true && hung === 0, { studioOpen, hung, id });
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = THEMES.length * SIZES.length;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nINK-TAB-FRAMES-DEC21 VERIFY: PASS (${count} checks)` : `\nINK-TAB-FRAMES-DEC21 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
