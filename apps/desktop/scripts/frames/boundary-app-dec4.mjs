// The lines where the header, a pop-up, the old side rail and the whole app cannot be drawn (side branch only; never merged).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(app, theme, part, w = 1366, h = 768) {
  await app.emulateDpr(1, w, h);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'ba-0')) { const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'ba-0', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); } localStorage.setItem('wrizo-mode-page-ba-0', 'drafting'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/ba-0'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1800);
  await app.evalJs(`window.wrizoBreak('${part}'); null`);
  await sleep(900);
}

export default {
  'pop-arbor': (app) => open(app, 'plateau', 'delete'),
  'pop-flux': (app) => open(app, 'flux', 'ctx'),
  'pop-machina': (app) => open(app, 'machina', 'help'),
  'header-arbor': (app) => open(app, 'plateau', 'header'),
  'header-flux': (app) => open(app, 'flux', 'header'),
  'rail-old': (app) => open(app, 'plateau', 'desk-rail'),
  'app-arbor': (app) => open(app, 'plateau', 'app'),
};
