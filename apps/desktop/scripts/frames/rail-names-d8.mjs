// RAIL NAMES (D8): the rail with its names off and one name come out beside it, and Settings with the switch, in each theme as it ships (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/rail-names-d8.mjs -f screens=off-arbor,off-flux,off-machina,switch-arbor,switch-flux,switch-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const door = (cat) => `document.querySelector('[data-reorg-rail] [data-category="${cat}"]')`;

async function open(app, theme) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'rn-f')) return true;
    const W = window; const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    W.wrizoCreateJournalPage({ id: 'rn-f', text: 'Chapter One\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/rn-f'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(1400);
}
const names = async (app, on) => { await app.evalJs(`window.wrizoPrefs?.set('railNames', { on: ${on} }); null`); await sleep(600); };

async function off(app, theme) {
  await open(app, theme);
  await names(app, false);
  const p = await app.evalJs(`(() => { const b = ${door('reorg-unfiled')}; if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (p) { await app.mouseMove(p.x, p.y); await sleep(500); }
}
async function settings(app, theme) {
  await open(app, theme);
  await names(app, true);
  await app.evalJs(`${door('settings')}?.click(); null`); await sleep(900);
  await app.evalJs("document.querySelector('[data-rail-names-switch]')?.scrollIntoView({ block: 'center' }); null"); await sleep(300);
  await app.mouseMove(900, 400); await sleep(400);
}

export default {
  'off-arbor': (app) => off(app, 'plateau'),
  'off-flux': (app) => off(app, 'flux'),
  'off-machina': (app) => off(app, 'machina'),
  'switch-arbor': (app) => settings(app, 'plateau'),
  'switch-flux': (app) => settings(app, 'flux'),
  'switch-machina': (app) => settings(app, 'machina'),
};
