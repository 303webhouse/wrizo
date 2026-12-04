// VISUAL 2.6 - a Script beside a Sheet, in each theme.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<full sha> -f themes=plateau -f widths=1366,1920 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/sheet-script-dec3.mjs -f screens=script-arbor,script-flux,script-machina
import fs from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PAGE = fs.readFileSync(new URL('../harness/visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('../harness/visual-ink/page-1a3.js', import.meta.url), 'utf8');
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

async function open(app, theme) {
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload();
  await sleep(1200);
  await app.evalJs(PAGE); await app.evalJs(PAGE3);
  await run(app, `
    const scene = (id, heading, body) => ({ id, heading: { id, t: 'scene', text: heading }, body: body.map(([t, text], i) => ({ id: id + '-' + i, t, text })) });
    const make = (id, scenes, home) => window.wrizoCreateJournalPage({ id, text: '', pageType: 'script', script: { v: 1, scenes }, createdAt: home.at, source: 'page', origin: home.projectId ? 'project' : 'loose', projectId: home.projectId, orderIndex: 0 });
    make('sc-loose', [scene('l1', 'ext. pier - dawn', [['action', 'Gulls.']])], { at: '2026-04-01T00:00:00.000Z' });
    const p = window.wrizoCreateProject('Night Train');
    make('sc-one', [scene('a1', 'int. kitchen - night', [['action', 'The kettle ticks on a cold ring. MARA stands with her back to the door and does not turn when it opens.'], ['character', 'mara'], ['parenthetical', '(not looking round)'], ['dialogue', 'You kept it. All this time, in the drawer with the batteries.'], ['character', 'ilya'], ['dialogue', 'Where else would it go?'], ['transition', 'cut to:']]), scene('a2', 'int. hall - night', [['action', 'A door. A coat on the floor.']])], { at: '2026-04-02T00:00:00.000Z', projectId: p.id });
    window.wrizoFlushNow(); return true;`);
  await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme)}, 'A page.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);`);
  await run(app, 'if (document.activeElement) document.activeElement.blur(); await window.__vi3.throughTheDoor(); await window.__vi.sleep(900);');
  await run(app, `document.querySelector('.wz-sliver-panel [data-ink-row="sheets"]').click(); await window.__vi.sleep(700); document.querySelector('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]').click(); await window.__vi.sleep(1500);`);
  await run(app, "document.querySelector('.wz-sheet-pop .wz-sheet-script-door')?.click(); await window.__vi.sleep(900);");
  await app.mouseMove(8, 8); await sleep(600);
}

export default {
  'script-arbor': (app) => open(app, 'plateau'),
  'script-flux': (app) => open(app, 'flux'),
  'script-machina': (app) => open(app, 'machina'),
};
