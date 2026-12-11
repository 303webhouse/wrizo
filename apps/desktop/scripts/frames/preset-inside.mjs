// "WHAT'S IN IT", as frames (PRESETS-B; Fable, Dec 10, 11:29 pm; behind ?plans=1, Machina night, 1366 wide). Seeds as project-preset.mjs does, then opens the saved Project's card and a saved Board's.
//   pi-project   a Project preset, opened
//   pi-board     a Board preset, opened
//   pi-card      the card with its new button
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/preset-inside.mjs -f screens=pi-project,pi-board,pi-card
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion.
import project from './project-preset.mjs';
import board from './board-preset-save.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = async (app, sel, wait = 800) => { await app.evalJs(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };

const SCREENS = {
  'pi-card': async (app) => { await project['pp-mine'](app); await click(app, '[data-mine-project]'); },
  'pi-project': async (app) => { await project['pp-mine'](app); await click(app, '[data-mine-project]'); await click(app, '[data-mine-inside]', 900); },
  'pi-board': async (app) => { await board['a1-board-mine'](app); await click(app, '[data-mine-inside]', 900); },
};
export default SCREENS;
