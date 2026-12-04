// THE FOUR VISUAL PRESETS, for looking (VISUAL 2.5): each laid on a bare Board by the real store/visualPresets.ts, and one Sheet opened. The prompts are the load sheet's.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,flux,machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-presets.mjs -f screens=thumbnail,comic,storyboard,map,sheet
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../harness/visual-presets-unit.mjs', import.meta.url));
const ts = require('typescript');
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const Tomb = load(read('../../src/store/boxTombstones.ts'));
const Sheet = load(read('../../src/store/inkSheet.ts'), { './boxTombstones': Tomb });
const Ink = load(read('../../src/store/ink.ts'));
const Shape = load(read('../../src/store/inkShape.ts'), { './ink': Ink });
const P = load(read('../../src/store/visualPresets.ts'), { './inkSheet': Sheet, './inkShape': Shape, './boxTombstones': Tomb });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PROMPTS = { thumbnail: 'What is the one thing this page must show?', comic: '', storyboard: 'What does the camera see?', map: 'How far does this line stand for?' };
const ANSWERS = { thumbnail: '16', comic: '8', storyboard: null, map: null };

async function open(app, preset) {
  let n = 0;
  const id = `wf-${preset}`;
  const made = P.visualPieces(preset, ANSWERS[preset], PROMPTS[preset], [], [], () => `${id}-${++n}`);
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === ${JSON.stringify(id)})) return true;
    window.wrizoCreateJournalPage(${JSON.stringify({ id, text: preset, pageType: 'board', boxes: made.boxes, strokes: made.strokes, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`location.hash = '#/'; null`);
  await sleep(300);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  await sleep(2600);
  await app.mouseMove(1300, 740); await sleep(400);
  console.log(`PRESET-FRAME ${preset} ${JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.querySelectorAll('.board-box[data-sheet]').length, document.querySelectorAll('.board-box').length]"))}`);
  return made;
}

export default {
  thumbnail: async (app) => { await open(app, 'thumbnail'); },
  comic: async (app) => { await open(app, 'comic'); },
  storyboard: async (app) => { await open(app, 'storyboard'); },
  map: async (app) => { await open(app, 'map'); },
  sheet: async (app) => {
    const made = await open(app, 'storyboard');
    const first = made.boxes.find((b) => b.sheet);
    // a real pointer, twice: a scripted dblclick does not open a Sheet
    const at = await app.evalJs(`(() => { const r = document.querySelector('.board-box[data-box-id="${first.id}"]')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
    for (const n of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: n, pointerType: 'mouse' });
    await sleep(1800);
    console.log(`PRESET-FRAME sheet-open ${await app.evalJs("!!document.querySelector('.wz-sheet-pop')")}`);
  },
};
