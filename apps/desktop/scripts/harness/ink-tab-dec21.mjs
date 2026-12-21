// THE INK TAB, NICK'S FLUX REVIEW OF DEC 21 (Fable, Dec 21, 3:35 pm, the INK section). Red first; each mend lands with its line turning green.
//   I4  (a fault) a pair of Undo and Redo arrows stayed hanging at the Page's top right in Draft after a visit to Ink: the pair belongs to the pen, so it is offered only while INK is
//       open, and in Draft only once she has MOVED something there (item126 C9 still asks for that one; the moves are the only thing Draft has to reverse)
//   I1  the Ink tab opens with Studio already open (it was closed at every sitting); pressing the door still folds it, and it stays as she left it while she is here
// THE REAL APP, a real mouse. Run: node scripts/harness/ink-tab-dec21.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
// Machina, Flux and Arbor (its theme id is 'plateau'); every theme's run reads back the theme the page wears
const THEMES = ['machina', 'flux', 'plateau'];

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (called, pass, detail = '') => mark(`[${theme}] ${called}`, pass, detail);
const mark = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const WORDS = 'The coat stayed on the seat.';
const line = (y) => [{ x: 0.3, y }, { x: 0.45, y: y + 0.02 }, { x: 0.6, y }];

await withHarness(async (app) => {
  for (theme of THEMES) {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
  const id = await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, ${JSON.stringify(WORDS)}); await window.__vi.sleep(1500); return id;`);
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  ok('T the page wears the theme asked for', worn === theme, { worn });

  const strokes = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
  const draw = async (points) => {
    const r = await run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
    const at = (p) => ({ x: r.x + p.x * r.w, y: r.y + p.y * r.h, pointerType: 'mouse', button: 'left' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...at(points[0]), buttons: 1, clickCount: 1 });
    for (const p of points.slice(1)) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at(p), buttons: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at(points.at(-1)), buttons: 0, clickCount: 1 });
    await sleep(700);
  };
  const pair = () => run(app, "const b = (s) => { const e = document.querySelector('.wz-ink-sheet > ' + s); if (!e) return null; const r = e.getBoundingClientRect(); return { off: e.disabled, x: Math.round(r.left), y: Math.round(r.top) }; }; return { undo: b('.ink-undo'), redo: b('.ink-redo') };");
  const studio = () => run(app, "const d = document.querySelector('.wz-ink-studio'); return { door: !!d, open: !!d && d.getAttribute('aria-expanded') === 'true', body: !!document.querySelector('.wz-ink-studio-body'), rows: [...document.querySelectorAll('.wz-ink-studio-body [data-ink-row]')].map((b) => b.getAttribute('data-ink-row')) };");

  // ---- I1: the Ink tab opens with Studio open
  await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
  const first = await studio();
  ok('I1a: the Ink tab opens with Studio already open, its rows listed under the door', first.door && first.open && first.body && first.rows.includes('brushes') && first.rows.includes('colour'), first);
  await run(app, "document.querySelector('.wz-ink-studio').click(); await window.__vi.sleep(400);");
  const folded = await studio();
  ok('I1b: pressing the door still folds Studio away, its rows with it', folded.door && !folded.open && !folded.body, folded);
  await run(app, "await window.__vi3.tab('text'); await window.__vi.sleep(500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);");
  const kept = await studio();
  ok('I1c: leaving the tab and coming back, Studio is as she left it while she is here (folded)', kept.door && !kept.open, kept);
  await run(app, "document.querySelector('.wz-ink-studio').click(); await window.__vi.sleep(400);");
  const again = await studio();
  ok('I1d: and the door opens it again', again.open && again.body, again);

  // ---- I4: the pair belongs to the pen
  const before = await pair();
  ok('I4a (premise): INK on a Page with her words and nothing drawn, neither arrow offered', (await strokes()).length === 0 && !before.undo && !before.redo, before);
  await draw(line(0.45));
  await draw(line(0.55));
  const drawn = await pair();
  ok('I4b: two strokes in INK: Undo is offered and live, Redo beside it and still', (await strokes()).length === 2 && !!drawn.undo && !drawn.undo.off && !!drawn.redo && drawn.redo.off, drawn);
  await run(app, "await window.__vi3.tab('text'); await window.__vi.sleep(900);");
  const inDraft = await pair();
  const paper = await run(app, 'return window.__vi3.paper();');
  ok('I4c: back in her words in Draft (the pen is down), neither arrow hangs on the Page', paper !== 'ink' && !inDraft.undo && !inDraft.redo, { paper, inDraft });
  await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
  const back = await pair();
  ok('I4d: and the pen up again, the pair is back with her steps for the sitting (Undo still live)', !!back.undo && !back.undo.off, back);
  await run(app, "document.querySelector('.wz-ink-sheet > .ink-undo').click(); await window.__vi.sleep(700);");
  await run(app, "await window.__vi3.tab('text'); await window.__vi.sleep(900);");
  const afterUndo = await pair();
  ok('I4e: a step undone in INK, then Draft: still no arrow hangs there (a Redo waiting is the pen\'s, not the Page\'s)', !afterUndo.undo && !afterUndo.redo, afterUndo);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-TAB-DEC21 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
