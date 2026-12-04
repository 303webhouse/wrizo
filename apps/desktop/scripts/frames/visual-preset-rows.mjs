// THE FOUR VISUAL PRESETS' ROWS, for looking (PRESETS-B): the foot of a Board's "Load Deck" picker, the foot of the Boards tab's Presets, and a row's "?" open in each.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,flux,machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-preset-rows.mjs -f screens=picker,picker-note,boards-tab,boards-tab-note
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const press = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`);
const toFoot = (app) => app.evalJs("(() => { document.querySelector('[data-visual-group] .wz-visual-row:last-child')?.scrollIntoView({ block: 'end' }); return !!document.querySelector('[data-visual-group]'); })()");
const say = async (app, what) => console.log(`ROW-FRAME ${what} ${JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.querySelectorAll('[data-visual-id]').length, !!document.querySelector('[data-visual-group] [role=note]')]"))}`);

async function picker(app) {
  await app.evalJs("location.hash = '#/'; null");
  await sleep(300);
  await app.evalJs("location.hash = '#/page/new?kind=board&deck=library'; null");
  await app.waitFor("!!document.querySelector('.deck-wizard-dialog')", { label: 'the picker', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await toFoot(app);
  await sleep(400);
}

async function boardsTab(app) {
  await app.evalJs("(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'rf-board')) { window.wrizoCreateJournalPage({ id: 'rf-board', text: 'Board', pageType: 'board', boxes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); } location.hash = '#/'; return true; })()");
  await sleep(300);
  await app.evalJs("location.hash = '#/page/rf-board'; null");
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await press(app, '.wz-strip [data-category="plan"]');
  await sleep(900);
  await toFoot(app);
  await sleep(500);
}

const openNote = async (app) => { await press(app, '[data-visual-group] [data-preset-note="visual-comic"] .wz-drawer-note-btn'); await sleep(700); };

export default {
  picker: async (app) => { await picker(app); await say(app, 'picker'); },
  'picker-note': async (app) => { await picker(app); await openNote(app); await say(app, 'picker-note'); },
  'boards-tab': async (app) => { await boardsTab(app); await say(app, 'boards-tab'); },
  'boards-tab-note': async (app) => { await boardsTab(app); await openNote(app); await say(app, 'boards-tab-note'); },
};
