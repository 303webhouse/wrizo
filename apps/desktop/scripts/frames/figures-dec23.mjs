// FIGURES, TIP 1: THE PICTURES (INK, Dec 23). A frame is a LOOK, never a verdict.
//   figures-page      a Paper with a picture, a table and a chart standing in its words, the Front menu shut
//   figures-page-tab  the same, with the Front menu open on its Figures tab
//   figures-picture   the picture in view (its look is a stand-in set on the editor)
//   figures-picture-selected, figures-table-selected   a press on a figure: taken whole, a box round it
//   figures-freewrite   the same words in Free Write: each figure one quiet line, "Table 1. Cargo landed, by port"
//   figures-table-cell   a press on a cell of the table with the Front menu open on Figures: the box over the cell, the table's tools in the tab
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=figures-page,figures-page-tab -f themes=machina,plateau -f tones=light,dark -f widths=1366,2560 -f screens_file=apps/desktop/scripts/frames/figures-dec23.mjs
// Seeded through the app's own seams (window.wrizo*), never raw storage. The picture's file is not stored: its look is a drawn stand-in set on the editor as the file store would set it. The page's TONE is set by the setting.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ED = '.forward-only-editor';
const ID = 'figs-fr';
const PIC = '![A harbour at dawn](file:ab12cd34ef){w=640 h=480}';
const TAB = '```figure:table Cargo landed, by port\n| Port | Tonnes | Boats |\n| --- | --- | --- |\n| Salt Quay | 12 | 4 |\n| Tin Steps | 7 | 2 |\n| Long Wharf | 31 | 9 |\n```';
const CHT = '```figure:chart bars Tonnes landed in May\nSalt Quay | 12\nTin Steps | 7\nLong Wharf | 31\n```';
const TEXT = [
  'Low Water',
  'The tide had gone out further than anyone on the quay could remember, and it had taken the sound of the harbour with it. Odren stood at the top of the slip with his coat over his arm and looked at the boats lying on their sides in the mud.',
  PIC,
  'He had meant to be gone by now. The Warden\'s letter was folded in his pocket, soft at the creases from being read, and it said what such letters always said: come when you can, which meant come at once.',
  TAB,
  'Below him a girl was walking out across the flats with a bucket, stepping from stone to stone as if the stones had been laid for her. She did not look up. Nobody on the quay looked at anybody that morning.',
  CHT,
  '“It will come back,” said the old man mending net beside him, without being asked. “It always has.”',
].join('\n\n');
const SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'><rect width='640' height='480' fill='#c9d6dc'/><rect y='300' width='640' height='180' fill='#8fa7b3'/><circle cx='470' cy='190' r='54' fill='#f3d9a4'/><path d='M0 300 L120 240 L220 300 L340 220 L460 300 Z' fill='#6e8795'/></svg>`;
const URLS = { machina: '/?reorg=1&arbor2=0&flux3=0', plateau: '/?reorg=1&reorglift=plateau.front,plateau.top,plateau.back,plateau.uplink' };
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
async function open(app, ctx, tab, mode = 'drafting') {
  await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage(${JSON.stringify({ id: ID, text: TEXT, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); W.wrizoPatchEntry(${JSON.stringify(ID)}, { pageSettings: { menuType: 'paper' } }); localStorage.setItem('wrizo-mode-page-${ID}', ${JSON.stringify(mode)}); W.wrizoFlushNow(); return null; })()`);
  await sleep(500);
  await app.evalJs(`history.replaceState(null, '', '${URLS[ctx.theme] ?? URLS.machina}#/page/${ID}'); null`);
  await app.reload();
  await waitSoft(app, `!!document.querySelector('${ED}')`, { label: 'the page', timeout: 20000 });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  if (ctx.theme === 'plateau') await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await app.evalJs(`window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: ${JSON.stringify(ctx.tone === 'dark' ? 'dark' : 'light')} }); null`);
  await sleep(900);
  await app.evalJs(`document.querySelector('${ED}')?.style.setProperty('--figf-ab12cd34ef', ${JSON.stringify(`url("data:image/svg+xml;utf8,${encodeURIComponent(SVG)}")`)}); null`);
  if (tab) {
    const isOpen = () => app.evalJs("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') === 'true'");
    if (!(await isOpen())) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(900); }
    await app.evalJs("document.querySelector('#wz-sliver-tab-figures')?.click(); null");
    await sleep(900);
  }
}
const view = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (e) e.scrollIntoView({ block: 'center' }); return null; })()`);
const press = async (app, sel) => {
  const p = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 40)) }; })()`);
  if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); }
  await sleep(600);
};
export default {
  'figures-page': async (app, ctx) => { await open(app, ctx, false); },
  'figures-page-tab': async (app, ctx) => { await open(app, ctx, true); },
  'figures-picture': async (app, ctx) => { await open(app, ctx, false); await view(app, '.md-fig-picture'); await sleep(500); },
  'figures-picture-selected': async (app, ctx) => { await open(app, ctx, false); await view(app, '.md-fig-picture'); await sleep(400); await press(app, '.md-fig-picture'); },
  'figures-table-selected': async (app, ctx) => { await open(app, ctx, false); await view(app, '.md-fig-table'); await sleep(400); await press(app, '.md-fig-table .md-fig-art'); },
  'figures-freewrite': async (app, ctx) => { await open(app, ctx, false, 'journal'); await view(app, '.md-fig-quiet'); await sleep(500); },
  'figures-table-cell': async (app, ctx) => { await open(app, ctx, true); await view(app, '.md-fig-table'); await sleep(400); await app.evalJs("(() => { const tds = document.querySelectorAll('.forward-only-editor .md-fig-head.md-fig-table .md-fig-td'); const td = tds[4]; if (td) td.setAttribute('data-frame-cell', ''); return null; })()"); await press(app, '[data-frame-cell]'); await sleep(500); },
};
