// THE PROJECT ROOM FOR FOUR MORE TYPES (Dec 10), as frames to look at. Behind ?plans=1, Machina. One screen per file:
//   four-serial       a Serial just made: four things, so the room is up by itself
//   four-landed       a Screenplay just made: three things, so she is on the Page with no room
//   four-screenplay   that Screenplay's first look from its row
//   four-novel        a Novel with a Plan: its first look, the Plan Board's line among them
//   four-paper        a Research Paper's first look
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/project-room-four.mjs -f screens=four-serial,four-landed,four-screenplay,four-novel,four-paper
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams (window.wrizo*); the switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };
const night = (app) => app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
const OPT = (id) => `[data-guide] [data-guide-option=${id}]`;
const MORE = '[data-guide] [data-guide-more]';

async function arrive(app, ctx, path) {
  await app.emulateDpr(1, ctx?.width || 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`window.wrizoTheme.set(${q(ctx?.theme || 'machina')}); window.wrizoCreateJournalPage({ id: 'prf-1', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-prf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/prf-1'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  await night(app);
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, '[data-new=project]', 900);
  for (const sel of path) await click(app, sel, 900);
  await click(app, '[data-guide] [data-guide-start]', 2800);
  await night(app); await sleep(500);
}
async function firstLook(app, name) {
  const id = await app.evalJs(`(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]').find((d) => d.name === ${q(name)} && !d.deletedAt) || {}).id || null`);
  if (!id) return;
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, `[data-room-door=${q(id)}]`, 1100);
  await night(app); await sleep(500);
}

export default {
  'four-serial': async (app, ctx) => { await arrive(app, ctx, [OPT('serial'), OPT('web')]); },
  'four-landed': async (app, ctx) => { await arrive(app, ctx, [MORE, OPT('screenplay')]); },
  'four-screenplay': async (app, ctx) => { await arrive(app, ctx, [MORE, OPT('screenplay')]); await firstLook(app, 'Screenplay'); },
  'four-novel': async (app, ctx) => { await arrive(app, ctx, [MORE, OPT('book'), OPT('novel'), OPT('person')]); await firstLook(app, 'Novel'); },
  'four-paper': async (app, ctx) => { await arrive(app, ctx, [OPT('research'), OPT('paper')]); await firstLook(app, 'Research Paper'); },
};
