// PROJECT PRESETS, as frames (PRESETS-B; Fable, Dec 10, 6:25 pm; behind ?plans=1, Machina night, 1366 wide):
//   pp-save    the Projects list's "Save as Preset": the box with Kind: Project, one first line ticked
//   pp-mine    the New Project guide, "My Presets": a Project card
//   pp-guide   the New Project guide with its "My Presets" door
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/project-preset.mjs -f screens=pp-save,pp-mine,pp-guide
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams, never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, extra = {}) => ({ id, kind: 'text', x, y: 0.08, w: 0.26, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const BEATS = [
  card('pf-r1', 'The tide turns', 0.04, { seq: 1 }),
  card('pf-r2', 'The gate falls', 0.36, { seq: 2, planHint: 'What does it cost her?' }),
  card('pf-r3', 'The long way home', 0.68, { seq: 3 }),
];
const MAP = [card('pf-m1', 'Corrow', 0.04, { color: 'c', seq: 1 }), card('pf-m2', 'Greyholm', 0.36, { color: 'c', seq: 2 }), card('pf-m3', 'The Tide Chapel', 0.68, { color: 'd', seq: 3 })];

async function open(app, id) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => { const W = window; const have = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]');
    if (!have.some((e) => e.id === 'pf-s1')) {
      const d = W.wrizoCreateDrawer('Kingdom of Corrow');
      const novel = W.wrizoCreateBinder('The Tide Book', undefined, d.id);
      const notes = W.wrizoCreateBinder('World Bible', undefined, d.id);
      const maps = W.wrizoCreateBinder('Maps', undefined, d.id);
      const page = (pid, projectId, words, order) => W.wrizoCreateJournalPage({ id: pid, projectId, text: words, createdAt: ${q(AT)}, source: 'page', origin: 'project', orderIndex: order });
      page('pf-s1', novel.id, 'The harbour was quiet that morning.', 0);
      page('pf-s2', novel.id, 'Nobody had lit the chapel lamps.', 1);
      page('pf-n1', notes.id, 'Salt, eels and old debts.', 0);
      W.wrizoCreateJournalPage({ id: 'pf-beats', projectId: novel.id, text: 'Beats', pageType: 'board', boxes: ${q(BEATS)}, createdAt: ${q(AT)}, source: 'page', origin: 'project' });
      W.wrizoCreateJournalPage({ id: 'pf-map', projectId: maps.id, text: 'Places', pageType: 'board', boxes: ${q(MAP)}, createdAt: ${q(AT)}, source: 'page', origin: 'project' });
      W.wrizoPatchEntry('pf-s1', { planBoardId: 'pf-beats' });
      for (const [pid, name] of [['pf-s1', 'Part One'], ['pf-s2', 'Part Two']]) { const e = W.wrizoPatchEntry(pid, {}); W.wrizoPatchEntry(pid, { pageSettings: { ...(e.pageSettings || {}), name } }); }
      W.wrizoAddPageLink('pf-s1', { bEntryId: 'pf-map' });
      W.wrizoCreateJournalPage({ id: 'pf-loose', text: 'A loose page', createdAt: ${q(AT)}, source: 'page', origin: 'loose' });
    }
    localStorage.setItem('wrizo-mode-page-pf-s1', 'drafting'); localStorage.setItem('wrizo-mode-page-pf-loose', 'drafting'); W.wrizoTheme.set('machina'); W.wrizoFlushNow(); return null; })()`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}')`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]') && !document.querySelector('.wz-splash')", { label: 'the rail', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(1000);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(900);   // night, whatever the runner's clock says
}
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };
async function saveBox(app) {
  await open(app, 'pf-s1');
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]', 900);
  await click(app, '[data-project-save-preset]');
  for (const ch of 'Novel Starter') await app.typeKeys(ch);
  await app.evalJs("(() => { [...document.querySelectorAll('[data-sap-tick]:not(:disabled)')][0]?.click(); return null; })()");
  await sleep(500);
}
async function guide(app) {
  await open(app, 'pf-loose');
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]', 900);
  await click(app, '.wz-reorg-projects [data-new="project"]', 900);
}

const SCREENS = {
  'pp-save': async (app) => { await saveBox(app); },
  'pp-mine': async (app) => {
    await saveBox(app); await click(app, '[data-save-preset-save]', 900);
    await guide(app); await click(app, '[data-guide-mine]', 900);
  },
  'pp-guide': async (app) => {
    await saveBox(app); await click(app, '[data-save-preset-save]', 900);
    await guide(app);
  },
};
export default SCREENS;
