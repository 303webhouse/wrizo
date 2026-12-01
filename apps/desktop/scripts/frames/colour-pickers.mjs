// Frames of the colour pickers (diagnostic only; not for the train). Used by frames.yml's screens_file input.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const press = async (app, sel) => {
  const p = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(600);
  return true;
};

async function panel(app) {
  const theme = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  await app.evalJs("localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-themes-customize-open','1')");
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'fr-cp', text: 'The lamp burned low over the harbour. She had not expected the boats to come back so early, or in that order.', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page', shelved: true })}); localStorage.setItem('wrizo-mode-page-fr-cp', 'drafting'); window.wrizoFlushNow()`);
  await app.evalJs(`history.replaceState(null, '', '/${theme === 'plateau' ? '?arbor2room=day' : ''}#/page/fr-cp')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1500);
  await press(app, '.wz-reorg-rail [data-category="theme"]');
  await sleep(600);
  // the rows stand at the foot of the panel
  await app.evalJs("document.querySelector('[data-tc-colour=\"page\"]')?.scrollIntoView({ block: 'end' }); true");
  await sleep(500);
  return theme;
}
const pick = (app, key, i) => press(app, `[data-tc-colour="${key}"] button[data-swatch="${i}"]`);
const rest = async (app) => { await app.mouseMove(900, 20); await sleep(500); };

export default {
  'cp-open': async (app) => { await panel(app); await rest(app); },
  'cp-second': async (app) => {
    await panel(app);
    await pick(app, 'tabs', 1); await pick(app, 'accent', 1); await pick(app, 'page', 1);
    await rest(app);
  },
  'cp-third': async (app) => {
    await panel(app);
    await pick(app, 'tabs', 2); await pick(app, 'accent', 2); await pick(app, 'page', 2);
    await rest(app);
  },
};
