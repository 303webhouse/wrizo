// PRESETS-B: the Projects guide (Fable, Nov 30, 5:50 pm), as frames to look at. Each theme: the first question with "It Makes" on a tile; a landing; what she sees once a Serial has arrived.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=pguide-first,pguide-landing,pguide-arrived -f themes=plateau,flux,machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/presets-b-projects.mjs
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };

async function open(app, tone) {
  await app.emulateDpr(1, 1536, 864);
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pgf-1', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null");
  await app.evalJs("localStorage.setItem('wrizo-mode-page-pgf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/pgf-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, '[data-new=project]', 900);
}

export default {
  'pguide-first': async (app, ctx) => { await open(app, ctx.tone); await app.evalJs("document.querySelector('[data-guide] [data-guide-option=worldbuilding]')?.focus(); null"); await sleep(500); },
  'pguide-landing': async (app, ctx) => { await open(app, ctx.tone); await click(app, '[data-guide] [data-guide-option=serial]'); await click(app, '[data-guide] [data-guide-option=web]'); },
  'pguide-arrived': async (app, ctx) => { await open(app, ctx.tone); await click(app, '[data-guide] [data-guide-option=serial]'); await click(app, '[data-guide] [data-guide-option=web]'); await click(app, '[data-guide] [data-guide-start]', 2200); await click(app, '[data-reorg-rail] [data-category=reorg-projects]'); },
};
