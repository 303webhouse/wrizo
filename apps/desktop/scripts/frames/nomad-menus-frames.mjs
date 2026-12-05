// nomad-menus-frames.mjs - NOMAD's chosen chips and On / Off pairs, for the frames job (.github/workflows/frames.yml, "screens_file"): the Front menu and Settings.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/menus-two -f themes=machina -f screens=front-choices,settings-choices -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-menus-frames.mjs
// The job's two tones are the two rooms (light = day, dark = night). The theme and room worn are read back and printed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const press = async (app, sel) => {
  const p = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y); await sleep(800); }
};

const ID = 'nf-menus';
async function page(app, ctx) {
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');");
  await app.reload();
  await waitSoft(app, "typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: ID, text: 'The morning light came in low across the table, and she began to write.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); location.hash = '#/page/${ID}'`);
  await waitSoft(app, "!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page', timeout: 20000 });
  await waitSoft(app, "document.fonts.status === 'loaded'", { label: 'fonts' });
  await sleep(1800);
  await app.evalJs('document.activeElement && document.activeElement.blur()');
}
const said = async (app, ctx, name) => console.log(name, ctx.tone, ctx.width, JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]")));
async function front(app, ctx) {
  await page(app, ctx);
  await app.keyCombo('['); await sleep(1100);
  await app.evalJs("document.querySelector('.wz-sliver-page-kind')?.scrollIntoView({ block: 'center' })");
  await app.mouseMove(960, 300); await sleep(500);
  await said(app, ctx, 'front-choices');
}
async function settings(app, ctx) {
  await page(app, ctx);
  await press(app, '.nomad-here');
  await press(app, ".wz-strip-foot .wz-strip-item[data-category='settings']");
  await app.mouseMove(960, 300); await sleep(500);
  await said(app, ctx, 'settings-choices');
}

export default { 'front-choices': front, 'settings-choices': settings };
