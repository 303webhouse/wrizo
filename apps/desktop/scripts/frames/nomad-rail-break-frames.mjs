// nomad-rail-break-frames.mjs - NOMAD's open rail with its break, for the frames job (.github/workflows/frames.yml, "screens_file").
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/rail-break -f themes=machina -f screens=rail-open -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-rail-break-frames.mjs
// The job's two tones are the two rooms (light = day, dark = night). The theme and room worn are read back and printed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

const ID = 'nf-rail-break';
async function open(app, ctx) {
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
  const p = await app.evalJs("(() => { const b = document.querySelector('.nomad-here').getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()");
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y);
  await sleep(900);
  console.log('rail-open', ctx.tone, ctx.width, JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room'), document.querySelectorAll('.wz-reorg-rail .wz-rail-break').length]")));
}

export default { 'rail-open': open };
