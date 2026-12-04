// nomad-s4d-frames.mjs - NOMAD S4d's screen for the frames job (.github/workflows/frames.yml, "screens_file"): the pointer on a kept figure's star, in each margin where one stands.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/s4d -f themes=plateau -f screens=nomad-pointed,nomad-pointed-right -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-s4d-frames.mjs
// The job's two tones are Nomad's two rooms (light = day, dark = night); by day there are no stars, so the day frame shows the kept walks only. Seeds go through the app's own seams.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ED = '.forward-only-editor';
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const TEXT = Array.from({ length: 70 }, (_, i) => ['the orchard held its light and the old trees stood', 'she walked among the branches and counted the roots', 'a leaf turned over in the grove while the evening came'][i % 3]).join(' ') + '.';
const FIGURES = ['tree', 'boat', 'key', 'bird', 'book'];
const FLOOR = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };

async function pointed(app, ctx, side) {
  process.env.WS_FLOURISH = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  const goals = FIGURES.map((figure, k) => ({ seed: `pt-2|${k}|200words`, section: 'The orchard', figure, at: `2026-04-0${k + 1}T00:00:00.000Z` }));
  await app.evalJs(`(() => {
    const W = window; if (W.__pointed) return; W.__pointed = true;
    const doc = W.wrizoCreateProject('Atlas');
    W.wrizoCreateJournalPage({ id: 'pt-1', text: 'The first morning.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'pt-2', text: ${JSON.stringify(TEXT)}, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 1 });
    W.wrizoPatchEntry('pt-2', ${JSON.stringify({ pageSettings: { ...FLOOR, name: 'The orchard', nomadSky: { goals } } })});
  })()`);
  await sleep(500);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-pt-2', 'drafting'); location.hash = '#/page/pt-2'");
  await waitSoft(app, `!!document.querySelector('${ED}')`, { label: 'the page' });
  await waitSoft(app, `document.documentElement.getAttribute('data-nomad-room') === '${room}'`, { label: 'the room', timeout: 8000 });
  await sleep(3200);
  // the newest target on this side that a pointer at its middle really hits
  const at = await app.evalJs(`(() => { const all = [...document.querySelectorAll('.nomad-kept-star[data-side="${side}"]')].reverse(); for (const b of all) { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (document.elementFromPoint(x, y) === b) return { x, y }; } return null; })()`);
  if (at) await app.mouseMove(at.x, at.y); else await app.mouseMove(40, 60);
  await sleep(900);
  console.log('pointed', side, ctx.tone, JSON.stringify(at), JSON.stringify(await app.evalJs("({ targets: document.querySelectorAll('.nomad-kept-star').length, lines: document.querySelectorAll('.nomad-shown-line').length, name: document.querySelector('.nomad-kept-name')?.textContent ?? '' })")));
}

export default {
  'nomad-pointed': (app, ctx) => pointed(app, ctx, 'left'),
  'nomad-pointed-right': (app, ctx) => pointed(app, ctx, 'right'),
};
