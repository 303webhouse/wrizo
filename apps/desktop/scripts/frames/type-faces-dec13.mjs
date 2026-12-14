// BEFORE / AFTER FRAMES for the chrome-face mend (POLISH, Dec 13; scripts/harness/type-faces-dec13.mjs is the check). One screen per file, 1366 wide.
//   tf-settings : the Settings pop-out, where "Full screen" and "Log out" stand
//   tf-notice   : the page the moment the theme's mode notice is drawn (it stands six seconds)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = async (app, sel) => {
  const p = await app.evalJs(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.getClientRects().length); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
};
async function open(app, theme) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
  await app.evalJs(`(() => { window.wrizoTheme.set(${JSON.stringify(theme)}); const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'tf-1', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 }); W.wrizoFlushNow(); return true; })()`);
  await sleep(500);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-tf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/tf-1'); null");
  await app.reload();
}
export default {
  'tf-settings': async (app, ctx) => { await open(app, ctx.theme); await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {}); await sleep(1200); await click(app, '[data-reorg-rail] [data-category="settings"]'); await sleep(1000); },
  'tf-notice': async (app, ctx) => { await open(app, ctx.theme); await app.waitFor("!!document.querySelector('.wz-mode-notice')", { label: 'the notice', timeout: 15000 }).catch(() => {}); await sleep(300); },
};
