// LETTERING ON A BOARD, for looking (VISUAL 2.3 on a Board): `covered` is a balloon lying over a card with the pen down; `typing` is the pen on with a new balloon's words box open.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,flux,machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-board-lettering.mjs -f screens=covered,typing
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../harness/visual-2-lettering-unit.mjs', import.meta.url));
const ts = require('typescript');
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => stubs[p] || new Proxy({}, { get: () => ({}) }), m, m.exports);
  return m.exports;
}
const Ink = load(read('../../src/store/ink.ts'));
const Shape = load(read('../../src/store/inkShape.ts'), { './ink': Ink });
const L = load(read('../../src/store/inkLetter.ts'), { './ink': Ink, './inkShape': Shape, './markRuns': load(read('../../src/store/markRuns.ts')) });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mouse = (app, type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
const press = async (app, selector) => {
  const at = await app.evalJs(`(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
  if (!at) { console.log(`BOARD-LETTERING missing ${selector}`); return; }
  await mouse(app, 'mousePressed', at.x, at.y); await mouse(app, 'mouseReleased', at.x, at.y); await sleep(900);
};

const balloon = (kind, a, b, text) => L.letterStroke({ points: [], tip: 'pen', nib: 'regular', ink: 'walnut' }, { ...L.newLetter(kind, a, b, 1088, false), text });
const CARD = { id: 'wf-card', kind: 'text', x: 0.12, y: 0.1, w: 0.26, h: 0.14, z: 1, text: 'The coat stayed on the seat, and nobody on the late train asked whose it was.' };

async function open(app, id, strokes) {
  await app.evalJs(`(() => { window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'Board', pageType: 'board', boxes: [CARD], strokes, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`location.hash = '#/'; null`);
  await sleep(300);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  await sleep(2600);
}

export default {
  covered: async (app) => {
    await open(app, 'wf-covered', [balloon('speech', { x: 0.22, y: 0.05 }, { x: 0.5, y: 0.16 }, 'Is this yours?'), balloon('caption', { x: 0.55, y: 0.05 }, { x: 0.82, y: 0.11 }, 'Later, past Elm Street.'), balloon('thought', { x: 0.55, y: 0.18 }, { x: 0.8, y: 0.3 }, 'Not mine.')]);
    await app.mouseMove(1300, 740); await sleep(400);
    console.log(`BOARD-LETTERING covered ${JSON.stringify(await app.evalJs("document.documentElement.getAttribute('data-theme')"))}`);
  },
  typing: async (app) => {
    await open(app, 'wf-typing', []);
    if (await app.evalJs("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false'")) await press(app, '.wz-sliver-grip');
    await press(app, '#wz-sliver-tab-ink');
    await sleep(900);
    if (await app.evalJs("document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'")) await press(app, '.wz-sliver-panel .wz-ink-studio');
    await press(app, '.wz-sliver-panel [data-ink-row="lettering"]');
    const speech = '.wz-sliver-panel [data-ink-row-body="lettering"] .wz-ink-form[data-letter="speech"]';
    if (await app.evalJs(`document.querySelector(${JSON.stringify(speech)})?.getAttribute('aria-pressed') !== 'true'`)) await press(app, speech);
    const d = await app.evalJs("(() => { const r = document.querySelector('.wz-board-ink-sheet').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; })()");
    const at = (u, v) => [d.x + u * d.w, d.y + v * d.w];
    await mouse(app, 'mousePressed', ...at(0.3, 0.06)); await mouse(app, 'mouseMoved', ...at(0.45, 0.12)); await mouse(app, 'mouseMoved', ...at(0.6, 0.18)); await mouse(app, 'mouseReleased', ...at(0.6, 0.18));
    await sleep(900);
    await app.cdp('Input.insertText', { text: 'Is this yours?' });
    await sleep(1200);
    console.log(`BOARD-LETTERING typing ${JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), !!document.querySelector('.wz-letter-box')]"))}`);
  },
};
