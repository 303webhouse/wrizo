// MY PRESETS AS ONE PICKER, THE OTHER THREE, for looking (PRESETS-B, Dec 15): the box from the Plan tab, from a Board's Presets and from the New Project guide, each on one of its own doors. Behind ?plans=1, Machina.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light \
//      -f screens_file=apps/desktop/scripts/frames/other-pickers.mjs -f screens=plan-mine,plan-structures,board-story,board-visual,project-research,project-serial
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 800) => { const hit = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return hit; };

async function at(app, ctx, id, ready) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`(() => { const has = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => e.id);
    const AT = '2026-04-01T00:00:00.000Z';
    if (!has.includes('tp-page')) window.wrizoCreateJournalPage({ id: 'tp-page', text: 'The harbour was quiet when she arrived.', createdAt: AT, origin: 'loose', source: 'page' });
    if (!has.includes('tp-board')) window.wrizoCreateJournalPage({ id: 'tp-board', text: 'Harbour notes', pageType: 'board', boxes: [], createdAt: AT, origin: 'loose', source: 'page' });
    window.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor(ready, { label: id, timeout: 15000 }).catch(() => {});
  await sleep(1500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
}
async function settle(app, door) {
  if (door) await click(app, `[data-mine-door="${door}"]`, 900);
  await app.evalJs('document.activeElement?.blur(); null');
  await app.mouseMove(1350, 750);
  await sleep(500);
  console.log('BOX ' + door + ' ' + await app.evalJs("JSON.stringify({ doors: [...document.querySelectorAll('[data-my-presets] [data-mine-door]')].map((d) => d.textContent.trim()), cards: document.querySelectorAll('[data-my-presets] .wz-mine-card').length })"));
}

async function plan(app, ctx, door) {
  await at(app, ctx, 'tp-page', "!!document.querySelector('.wz-tutor-grip')");
  await app.evalJs("(() => { const M = window.wrizoMyPresets; if (M && !M.list().length) M.save('tp-page', 'Weekly Column'); return true; })()");
  await sleep(500);
  if (!await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'")) await click(app, '.wz-tutor-grip', 900);
  await click(app, '#wz-tutor-tab-plan', 900);
  await click(app, '[data-plan-presets]', 500);
  await click(app, '[data-plan-my-presets]', 900);
  await settle(app, door);
}
async function board(app, ctx, door) {
  await at(app, ctx, 'tp-board', "!!document.querySelector('.board-canvas')");
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-sliver-grip', 700);
  await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); b?.click(); return null; })()");
  await sleep(1000);
  await click(app, '[data-bp-mine]', 1000);
  await settle(app, door);
}
async function project(app, ctx, door) {
  await at(app, ctx, 'tp-page', "!!document.querySelector('[data-reorg-rail]')");
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]', 1000);
  await click(app, '.wz-reorg-projects [data-new="project"]', 1000);
  await click(app, '[data-guide-mine]', 1000);
  await settle(app, door);
}

const screens = {
  'plan-mine': (app, ctx) => plan(app, ctx, null),
  'plan-structures': (app, ctx) => plan(app, ctx, 'structures'),
  'board-story': (app, ctx) => board(app, ctx, 'story'),
  'board-visual': (app, ctx) => board(app, ctx, 'visual'),
  'project-research': (app, ctx) => project(app, ctx, 'research'),
  'project-serial': (app, ctx) => project(app, ctx, 'serial'),
};

export default screens;
