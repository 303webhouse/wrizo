// nomad-s4-frames.mjs - NOMAD S4c's screens for the frames job (.github/workflows/frames.yml, "screens_file"): kept figures by night, kept walks by day, and the two new rows in Customize Nomad.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/s4c -f themes=plateau -f screens=nomad-kept,nomad-rows -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-s4-frames.mjs
// The job's two tones are Nomad's two rooms (light = day, dark = night), as in nomad-frames.mjs. Seeds go through the app's own seams.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ED = '.forward-only-editor';
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const ORCHARD = Array.from({ length: 140 }, (_, i) => ['the orchard held its light and the old trees stood', 'she walked among the branches and counted the roots', 'a leaf turned over in the grove while the evening came'][i % 3]).join(' ');
const words = (n) => ORCHARD.split(' ').slice(0, n).join(' ') + '.';
const FIGURES = ['tree', 'boat', 'key', 'bird', 'book'];

async function keptPage(app, ctx) {
  process.env.WS_FLOURISH = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  await app.evalJs("window.wrizoSetWritingGoal({ n: 200, unit: 'words' })");
  const goals = FIGURES.map((figure, k) => ({ seed: `nomad-kept|${k}|200words`, section: '', figure, at: `2026-04-0${k + 1}T00:00:00.000Z` }));
  const pageSettings = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, nomadSky: { goals } };
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nomad-kept', text: words(1090), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await app.evalJs(`window.wrizoPatchEntry('nomad-kept', ${JSON.stringify({ pageSettings })})`);
  await sleep(500);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-nomad-kept', 'drafting'); location.hash = '#/page/nomad-kept'");
  await waitSoft(app, `!!document.querySelector('${ED}')`, { label: 'the page' });
  await waitSoft(app, `document.documentElement.getAttribute('data-nomad-room') === '${room}'`, { label: 'the room', timeout: 8000 });
  await sleep(2600);
}
const seen = async (app, label) => console.log(label, JSON.stringify(await app.evalJs("(() => { const s = document.querySelector('.nomad-sky'); return s ? { kept: s.getAttribute('data-kept'), old: s.querySelectorAll('.nomad-star-old').length, faint: s.querySelectorAll('.nomad-dent-kept').length, marks: s.querySelectorAll('.nomad-dent').length } : null; })()")));
const press = async (app, selector) => {
  const pt = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(selector)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return { x, y, hit: !!hit && (hit === b || b.contains(hit)) }; })()`);
  if (!pt || !pt.hit) return false;
  await app.mouseMove(pt.x, pt.y); await app.mouseDown(pt.x, pt.y); await app.mouseUp(pt.x, pt.y);
  await sleep(600);
  return true;
};

export default {
  'nomad-kept': async (app, ctx) => { await keptPage(app, ctx); await app.mouseMove(40, 60); await sleep(900); await seen(app, 'kept ' + ctx.tone); },
  'nomad-rows': async (app, ctx) => {
    await keptPage(app, ctx);
    const rail = await press(app, '.nomad-here') && await press(app, ".wz-strip-foot .wz-strip-item[data-category='theme']");
    await waitSoft(app, "!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 });
    const fold = await app.evalJs("document.querySelector('[data-tc-fold]')?.getAttribute('aria-expanded') === 'true'") || await press(app, '[data-tc-fold]');
    await app.evalJs("document.querySelector(\"[data-tc-row='clear']\")?.scrollIntoView({ block: 'end' })");
    await sleep(700);
    console.log('nomad-rows', ctx.tone, rail, fold, JSON.stringify(await app.evalJs("[...document.querySelectorAll(\"[data-tc-theme='nomad'] [data-tc-row]\")].map((r) => { const b = r.getBoundingClientRect(); return [r.getAttribute('data-tc-row'), Math.round(b.top), Math.round(b.height)]; })")));
  },
};
