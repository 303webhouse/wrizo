// nomad-glyphs-dec16-frames.mjs - frames of Nomad wearing Nick's final glyphs (Fable's order of Dec 16, 12:49 am, 4b: "Frames of the rail, the modes, the Front and Back tabs and rows, Nomad night and day, 1366, and at
// Nick's window (2044 x 998)"), for the frames job (.github/workflows/frames.yml, "screens_file"). Never merged.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=rail-1366,modes-1366,front-1366,back-1366,rail-2044,modes-2044,front-2044,back-2044 -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-glyphs-dec16-frames.mjs
// The job's two tones are the two rooms (light = day, dark = night). What was worn and what was drawn are read back and printed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const press = async (app, sel) => {
  const p = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y); await sleep(800);
  return true;
};

const ID = 'nf-glyphs';
async function page(app, ctx, w, h) {
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, w, h);
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');");
  await app.reload();
  await waitSoft(app, "typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: ID, text: 'The morning light came in low across the table, and she began to write.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); location.hash = '#/page/${ID}'`);
  await waitSoft(app, "!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page', timeout: 20000 });
  await app.evalJs("document.querySelector('[data-mode-key=\"draft\"]')?.click()");
  await waitSoft(app, "document.fonts.status === 'loaded'", { label: 'fonts' });
  await sleep(1800);
  await app.evalJs('document.activeElement && document.activeElement.blur()');
}
async function said(app, ctx, name) {
  const seen = await app.evalJs(`(() => { const g = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e, '::before'); return c.width + ' ' + ((c.maskImage || c.webkitMaskImage || 'none') !== 'none' ? 'mask' : 'no mask'); };
    return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), size: [innerWidth, innerHeight],
      draft: g(".desk-mode-tab[data-mode-key='draft']"), search: g('.reorg-top-search'), pages: g(".wz-strip-item[data-category='reorg-docs'] > .wz-strip-glyph"), text: g('#wz-sliver-tab-text'), plan: g('#wz-tutor-tab-plan') }; })()`);
  console.log(name, ctx.tone, JSON.stringify(seen));
}
const shots = {
  async rail(app) {
    await press(app, '.nomad-here');
    await app.mouseMove(24, 330); await sleep(700);   // on the rail, so it stays out, and clear of a door's pop-up
  },
  async modes(app) {
    await press(app, ".desk-mode-tab[aria-selected='true']");
    await sleep(500);
  },
  async front(app) {
    await app.keyCombo('['); await sleep(1200);
    await app.mouseMove(Math.round((await app.evalJs('innerWidth')) * 0.55), 300); await sleep(500);
  },
  async pages(app) {
    await press(app, '.nomad-here');
    await press(app, ".wz-strip-item[data-category='reorg-docs']");
    await sleep(900);
    await app.evalJs("(() => { const b = document.querySelector('[data-session-fold]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return 1; })()");
    await sleep(600);
    await app.evalJs("document.querySelector('[data-reorg-group=session]')?.scrollIntoView({ block: 'end' }); 1");
    await sleep(500);
  },
  async back(app) {
    await app.keyCombo(']'); await sleep(1200);
    await app.mouseMove(Math.round((await app.evalJs('innerWidth')) * 0.45), 300); await sleep(500);
  },
};
const out = {};
for (const [w, h] of [[1366, 768], [2044, 998]]) {
  for (const [name, fn] of Object.entries(shots)) {
    out[`${name}-${w}`] = async (app, ctx) => { await page(app, ctx, w, h); await fn(app); await said(app, ctx, `${name}-${w}`); };
  }
}
export default out;
