// THE NARROW DESK'S CORNER ("Full screen", "Sign out") at 900 px, each theme as it ships (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/header-corner-dec3.mjs -f screens=corner-arbor,corner-flux,corner-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ACCOUNT = `(() => { if (window.__stood) return; window.__stood = true; const real = window.fetch.bind(window); window.fetch = (u, o) => { const s = String(u?.url || u);
  if (s.includes('/auth/me')) return Promise.resolve(new Response(JSON.stringify({ id: 'frames-user', email: '' }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  if (s.includes('/api/')) return Promise.reject(new Error('offline (frames)'));
  return real(u, o); }; })()`;

async function open(app, theme) {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: ACCOUNT });
  await app.emulateDpr(1, 900, 700);
  await app.evalJs("(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'hc-1')) { window.wrizoCreateJournalPage({ id: 'hc-1', text: 'The ferry\\nShe waited on the slip.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page' }); window.wrizoFlushNow(); } return true; })()");
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-hc-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/hc-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1800);
  await app.mouseMove(450, 400); await sleep(300);
}

export default {
  'corner-arbor': (app) => open(app, 'plateau'),
  'corner-flux': (app) => open(app, 'flux'),
  'corner-machina': (app) => open(app, 'machina'),
};
