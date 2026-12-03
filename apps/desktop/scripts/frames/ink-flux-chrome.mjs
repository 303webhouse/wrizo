// INK, Nov 30: FLUX'S CHROME (nov30-review-plan.md section 5). Named screens for the frames workflow (scripts/ci-frames.mjs --screens-file); not a check.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=ink/flux-chrome -f themes=flux -f screens_file=apps/desktop/scripts/frames/ink-flux-chrome.mjs
//        -f screens=ink-page,ink-front,ink-front-ink,ink-front-sections,ink-back,ink-back-sources,ink-pop,ink-corner,ink-board,ink-beam
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

async function seed(app) {
  await app.waitFor("typeof window.wrizoCreateDrawer === 'function'", { label: 'seams', timeout: 15000 });
  await app.evalJs(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const d = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, d.id);
    page('fl-1', 'Chapter One\\nThe rain had not stopped since Tuesday and the river was already at the second stair.\\nShe counted the sandbags twice.\\nNobody came down the lane after four.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('fl-2', 'Chapter Two\\nThe river rose.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('fl-c', 'Plot circuit', { origin: 'project', projectId: mill.id, pageType: 'board', boxes: [{ id: 'k1', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'The mill floods' }] });
    page('fl-l', 'A loose page.', { origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(400);
}
async function many(app) {
  await app.evalJs(`(() => { const W = window; for (let i = 1; i <= 8; i++) { const id = 'src-' + i; W.wrizoCreateJournalPage({ id, text: 'A source with a rather long name about railway timetables, number ' + i + '\\nwords', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoAddPageLink('fl-1', { bEntryId: id }); } W.wrizoFlushNow(); return true; })()`);
  await sleep(500);
}
async function sources(app) {
  await app.evalJs(`(() => { const W = window; for (let i = 1; i <= 8; i++) { const id = 'res-' + i; W.wrizoCreateJournalPage({ id, text: 'A source with a rather long name about railway timetables, number ' + i + '\\nwords', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPatchEntry(id, { pageSettings: { kind: 'research' } }); W.wrizoAddPageLink('fl-1', { bEntryId: id }); } W.wrizoFlushNow(); return true; })()`);
  await sleep(500);
}
// the reorg is asked for in the URL: the frames job serves the bundle with the harness's reorg-off flag, which the URL overrides
async function openPage(app, ctx, id = 'fl-1', search = '?reorg=1&flux3=1') {
  await seed(app);
  await app.evalJs(`history.replaceState(null, '', ${q(`/${search}#/page/${id}`)}); null`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('.desk-frame-strip') && !document.querySelector('.wz-splash')`, { label: 'the framed page', timeout: 20000 });
  await sleep(1600);
  await app.mouseMove(ctx.width / 2, 420); await sleep(300);
}
const press = async (app, sel, wait = 1100) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };

export default {
  'ink-page': async (app, ctx) => { await openPage(app, ctx); },
  'ink-front': async (app, ctx) => { await openPage(app, ctx); await press(app, '.wz-sliver-grip'); },
  'ink-front-ink': async (app, ctx) => { await openPage(app, ctx); await press(app, '.wz-sliver-grip'); await press(app, '#wz-sliver-tab-ink'); },
  'ink-front-sections': async (app, ctx) => { await openPage(app, ctx); await press(app, '.wz-sliver-grip'); await press(app, '#wz-sliver-tab-parts'); },
  'ink-back': async (app, ctx) => { await openPage(app, ctx); await press(app, '.wz-tutor-grip'); },
  'ink-back-sources': async (app, ctx) => { await openPage(app, ctx); await press(app, '.wz-tutor-grip'); await press(app, '#wz-tutor-tab-assets'); },
  'ink-pop': async (app, ctx) => { await openPage(app, ctx); await press(app, '[data-reorg-rail] [data-category="reorg-projects"]'); },
  'ink-corner': async (app, ctx) => { await openPage(app, ctx); await press(app, '.gh-corner-glyph', 600); },
  'ink-board': async (app, ctx) => { await openPage(app, ctx, 'fl-c'); },
  // the beam part way through drawing the Front menu (a still frame in the middle of the draw)
  'ink-beam': async (app, ctx) => { await openPage(app, ctx); await press(app, '.wz-sliver-grip', 160); },
  // Nick's own screen (1536 x 706), whatever width the job is capturing: does the rail fit, and the top row
  'ink-short': async (app, ctx) => { await openPage(app, ctx); await app.emulateDpr(1, 1536, 706); await sleep(1200); },
  // Dec 2 (Nick's 32-inch screen): 2560 x 1440, whatever width the job is capturing
  'ink-back-2560': async (app, ctx) => { await openPage(app, ctx); await app.emulateDpr(1, 2560, 1440); await sleep(1200); await press(app, '.wz-tutor-grip'); await press(app, '#wz-tutor-tab-assets'); },
  'ink-front-2560': async (app, ctx) => { await openPage(app, ctx); await app.emulateDpr(1, 2560, 1440); await sleep(1200); await press(app, '.wz-sliver-grip'); },
  // Sources with many rows and long names, and the Plan
  // eight research Pages joined AFTER the seed (a re-seed drops them), so the Back menu's Sources list is long
  'ink-back-many': async (app, ctx) => { await openPage(app, ctx); await sources(app); await app.reload(); await app.waitFor(`!!document.querySelector('.desk-frame-strip') && !document.querySelector('.wz-splash')`, { label: 'the framed page', timeout: 20000 }); await sleep(1600); await press(app, '.wz-tutor-grip'); await press(app, '#wz-tutor-tab-assets', 2200);; await app.evalJs("[...document.querySelectorAll('.wz-source-name')].forEach((n) => { const b = n.closest('button'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); }); null"); await sleep(1500); },
  'ink-back-plan': async (app, ctx) => { await openPage(app, ctx); await press(app, '.wz-tutor-grip'); await press(app, '#wz-tutor-tab-plan'); },
  // the Search panel with results, a found word on the page
  'ink-search': async (app, ctx) => { await openPage(app, ctx); await press(app, '[data-top-search]'); await app.evalJs("document.querySelector('.reorg-search-field input')?.focus(); null"); await app.type('river'); await sleep(1400); },
  // a Board's column view (Sequence)
  // a Board with several columns (the column view's left edge)
  'ink-board-lanes': async (app, ctx) => { await seed(app); await app.evalJs(`(() => { const W = window; const card = (n, lane) => ({ id: 'c' + n, kind: 'text', x: 0.05, y: 0.05, w: 0.25, h: 0.1, z: n, text: 'A card with a longer first line about the mill and the river, number ' + n, laneId: lane }); const lanes = [1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: 'l' + i, title: 'Cards ' + i })); W.wrizoCreateJournalPage({ id: 'fl-lanes', text: 'Wide circuit', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [...lanes.map((l, i) => card(i + 1, l.id)), { id: 'm1', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, lanes }] }); W.wrizoFlushNow(); return true; })()`); await app.evalJs(`history.replaceState(null, '', '/?reorg=1&flux3=1#/page/fl-lanes'); null`); await app.reload(); await app.waitFor(`!!document.querySelector('.board-box .board-text') && !document.querySelector('.wz-splash')`, { label: 'the Board', timeout: 20000 }); await sleep(1600); await press(app, '.show-as-btn[data-view="storyboard"]', 1800); },
  'ink-board-seq': async (app, ctx) => { await openPage(app, ctx, 'fl-c'); await press(app, '.show-as-btn[data-view="storyboard"]', 1500); },
};
