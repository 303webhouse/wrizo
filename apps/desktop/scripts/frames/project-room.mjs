// THE PROJECT ROOM (build step 3, T3; mockup C11), as frames to look at. Behind ?plans=1. One screen per file:
//   room-arrived   a Tabletop Campaign just made through the guide: the room up (answers presets-dec6-C11-tabletop-arrival.png). In Arbor and Flux: what they draw instead
//   room-later     the same Project's room opened from its row: no type lines
//   room-written   from the row once there are words on two Pages, and a coloured Board
//   room-door      the Projects list with the door on a row, its name out under the pointer
//   room-serial    another Project's room (a Serial), from its row
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366,1920 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/project-room.mjs -f screens=room-arrived,room-later,room-written,room-door,room-serial
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams (window.wrizo*); the switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };
const HEIGHT = { 1366: 768, 1920: 1080 };

async function open(app, ctx) {
  const width = ctx?.width || 1366, theme = ctx?.theme || 'machina';
  await app.emulateDpr(1, width, HEIGHT[width] || 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); window.wrizoCreateJournalPage({ id: 'prf-1', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-prf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/prf-1'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  await night(app);
}
// the mockup (C11) is the night room: chosen here and left on the document, so a frame never depends on the hour it runs
const night = (app) => app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
async function arrive(app, ctx, path = ['[data-guide] [data-guide-more]', '[data-guide] [data-guide-option=game]']) {
  await open(app, ctx);
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, '[data-new=project]', 900);
  for (const sel of path) await click(app, sel, 900);
  await click(app, '[data-guide] [data-guide-start]', 2800);
  await night(app); await sleep(500);
}
const ids = (app, name) => app.evalJs(`(() => { const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const d = g('writer-studio-drawers').find((x) => x.name === ${q(name)} && !x.deletedAt); if (!d) return null; const sets = g('writer-studio-projects').filter((p) => p.drawerId === d.id && !p.deletedAt); const es = g('writer-studio-journal-entries').filter((e) => !e.deletedAt && sets.some((s) => s.id === e.projectId)); const page = (t) => { const s = sets.find((x) => x.title === t); return s ? (es.find((e) => e.projectId === s.id && e.pageType !== 'board') || {}).id : null; }; const board = (t) => (es.find((e) => e.pageType === 'board' && (e.text || '').split('\\n')[0] === t) || {}).id; return { d: d.id, bible: page('Campaign Bible'), notes: page('Session Notes'), threads: board('Threads') }; })()`);
async function fromRow(app, drawerId) {
  await app.key('Escape'); await sleep(500);
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, `[data-room-door=${q(drawerId)}]`, 1100);
  await night(app); await sleep(500);
}

export default {
  'room-arrived': async (app, ctx) => { await arrive(app, ctx); },
  'room-later': async (app, ctx) => { await arrive(app, ctx); const x = await ids(app, 'Tabletop Campaign'); if (x) await fromRow(app, x.d); },
  'room-written': async (app, ctx) => {
    await arrive(app, ctx);
    const x = await ids(app, 'Tabletop Campaign');
    if (!x) return;
    await app.key('Escape'); await sleep(400);
    await app.evalJs(`window.wrizoPatchEntry(${q(x.bible)}, { text: 'The Marches burned for a season and the ash still has not settled on the high road.' }); window.wrizoPatchEntry(${q(x.notes)}, { text: 'The bridge at Kell fell in the night and nobody on the east bank would say who cut it.' }); window.wrizoPatchEntry(${q(x.threads)}, { pageSettings: { color: 'd' } }); window.wrizoFlushNow(); null`);
    await app.reload();
    try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
    await sleep(1200);
    await fromRow(app, x.d);
  },
  'room-door': async (app, ctx) => {
    await arrive(app, ctx);
    const x = await ids(app, 'Tabletop Campaign');
    await app.key('Escape'); await sleep(500);
    await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
    const at = x ? await app.evalJs(`(() => { const e = document.querySelector('[data-room-door=' + ${q(JSON.stringify(x.d))} + ']'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`) : null;
    if (at) { await app.mouseMove(at.x, at.y); await sleep(700); }
  },
  'room-serial': async (app, ctx) => {
    await arrive(app, ctx, ['[data-guide] [data-guide-option=serial]', '[data-guide] [data-guide-option=web]']);
    const x = await ids(app, 'Serial');
    if (x) await fromRow(app, x.d);
  },
};
