// nomad-tabtip-frames.mjs - NOMAD's name pop-ups for the frames job (.github/workflows/frames.yml, "screens_file"): a pointer on a mode, on a tab of the Front menu and of the Back menu, and on the rail with Rail names off.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/tab-names -f themes=machina -f screens=tip-mode,tip-front,tip-back,tip-rail -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-tabtip-frames.mjs
// The job's two tones are the two rooms (light = day, dark = night). The theme and room worn, and the pop-up's words, are read back and printed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const rect = (app, sel) => app.evalJs(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.getBoundingClientRect().width); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
const hover = async (app, sel) => { const p = await rect(app, sel); if (p) await app.mouseMove(Math.round(p.x), Math.round(p.y)); await sleep(500); return !!p; };
const press = async (app, sel) => { if (!(await hover(app, sel))) return false; const p = await rect(app, sel); await app.mouseDown(Math.round(p.x), Math.round(p.y)); await sleep(60); await app.mouseUp(Math.round(p.x), Math.round(p.y)); await sleep(800); return true; };
const said = async (app, ctx, name) => console.log(name, ctx.tone, ctx.width, JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room'), [...document.querySelectorAll('.wz-rail-tip')].map((t) => t.textContent)]")));

const ID = 'nf-tabtip';
async function page(app, ctx) {
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: ID, text: 'The morning light came in low across the table, and she began to write.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); location.hash = '#/page/${ID}'`);
  await waitSoft(app, "!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page', timeout: 20000 });
  await waitSoft(app, "document.fonts.status === 'loaded'", { label: 'fonts' });
  await app.mouseMove(683, 300);
  await sleep(1800);
}
async function mode(app, ctx) {
  await page(app, ctx);
  await press(app, ".desk-mode-strip > .desk-mode-tab[aria-selected='true']");
  await app.mouseMove(683, 300); await sleep(200);
  await hover(app, ".desk-mode-strip > .desk-mode-tab[aria-selected='false']");
  await said(app, ctx, 'tip-mode');
}
const menu = (name, key, panel) => async (app, ctx) => {
  await page(app, ctx);
  await app.keyCombo(key); await sleep(1100);
  await hover(app, `${panel} .wz-drawer-tab`);
  await said(app, ctx, name);
};
async function rail(app, ctx) {
  await page(app, ctx);
  await press(app, '.nomad-here');
  await press(app, ".wz-strip-foot .wz-strip-item[data-category='settings']");
  if (await waitSoft(app, "!!document.querySelector('[data-rail-names-switch]')", { label: 'the Rail names switch', timeout: 8000 })) await press(app, '[data-rail-names-switch]');
  await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await app.mouseMove(683, 300); await sleep(700);
  await press(app, '.nomad-here');
  await hover(app, ".wz-reorg-doors > .wz-strip-item[data-category='reorg-docs']");
  await said(app, ctx, 'tip-rail');
}

export default { 'tip-mode': mode, 'tip-front': menu('tip-front', '[', '.wz-drawer-slide--left'), 'tip-back': menu('tip-back', ']', '.wz-drawer-slide--right'), 'tip-rail': rail };
