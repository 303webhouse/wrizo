// PLANS AND MY PRESETS IN ARBOR, for looking (PRESETS-B, Dec 17; Fable, 1:51 pm: "then Arbor's dress"). Each screen Plans adds, in both rooms: the frames job's tone is set as the room (dark = night, light = day) and read back.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark,light \
//      -f screens_file=apps/desktop/scripts/frames/plans-arbor.mjs -f screens=new-page,my-presets,preset-editor,empty-plan,new-board,kind-menu,game,room,plan-rows,plan-menu,story,analyze,table,card-fields
// A frame is a LOOK, never a verdict. Seeded through the app's own seams and the app's own doors, never raw collection writes.
import { newMine } from '../harness/one-list/doors.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 900) => { const hit = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.click(); return true; })()`); if (!hit) console.log(`  absent: ${sel}`); await sleep(wait); return hit; };
const rows = (app) => app.evalJs("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]').filter((x) => !x.deletedAt); return { sets: g('writer-studio-projects'), entries: g('writer-studio-journal-entries') }; })()");
const sectionOf = async (app, title) => { const s = await rows(app); const set = s.sets.find((p) => p.title === title); const e = set && s.entries.find((x) => x.projectId === set.id && x.pageType !== 'board'); return e ? e.id : null; };

async function at(app, ctx, ready, page = 'pl-page') {
  await app.emulateDpr(1, ctx.width || 1366, (ctx.width || 1366) >= 2560 ? 1250 : 768);   // the job's size (the size brief's frames are at 2560 x 1250 and 1366)
  await app.evalJs(`(() => { const has = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => e.id);
    if (!has.includes('pl-page')) window.wrizoCreateJournalPage({ id: 'pl-page', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
    window.wrizoFlushNow(); localStorage.removeItem('wrizo-plans'); return true; })()`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-' + ${q(page)}, 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/' + ${q(page)}); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor(ready, { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(1500);
  const want = ctx.tone === 'dark' ? 'night' : 'day';
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(1200);
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')].join('|')");
  console.log(`  worn: ${worn} (asked plateau|${want})`);
}
async function settle(app) {
  await app.evalJs('document.activeElement?.blur(); null');
  await app.mouseMove(1350, 750);
  await sleep(700);
}
const RAIL = "!!document.querySelector('[data-reorg-rail]')";
const GRIP = "!!document.querySelector('.wz-tutor-grip')";
// SUCCESSOR (the one list and New's window, Dec 25): her documents stand in one list; New is its + New.
//> const docs = async (app) => { if (!(await app.evalJs(`!!document.querySelector('[data-new-doors] [data-door="story"]')`))) await click(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1100); };
const docs = async (app) => { if (!(await app.evalJs("!!document.querySelector('[data-onelist]')"))) await click(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1100); };
const guide = async (app) => {
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await click(app, '[data-reorg-rail] [data-category="reorg-projects"]', 1100);
  await click(app, '[data-new=project]', 1100);
  // SUCCESSOR (FIX, Jan 2: New Project is a gallery of pictures now (Fable, Jan 1); the Guide is behind its “Not Sure?”, so it is pressed on the way in)
  await click(app, '[data-project-guide]', 1100);
  await click(app, '[data-guide] [data-guide-more]', 800);
};
const back = async (app, tab) => {
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-tutor-grip', 900);
  await click(app, `#wz-tutor-tab-${tab}`, 1100);
};
const make = async (app, ctx) => {
  if (await sectionOf(app, 'Campaign Bible')) return;
  await at(app, ctx, RAIL);
  await guide(app);
  await click(app, '[data-guide] [data-guide-option=game]', 900);
  await click(app, '[data-guide] [data-guide-start]', 3000);
};

// a Board with two kinds of Card, for the Table and for a Card's fields (the shape card-table-live.mjs seeds)
const T0 = '2026-04-01T00:00:00.000Z';
const card = (id, text, at, extra = {}) => ({ id, kind: 'text', x: 0.04 + (at % 4) * 0.23, y: 0.08 + Math.floor(at / 4) * 0.2, w: 0.2, h: 0.14, z: 1, text, updatedAt: T0, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T0, cardKindDef: { id, name, fields } });
const BOXES = [
  card('odren', 'Ser Odren', 0, { cardKind: 'p', fields: { role: 'Guild captain', home: { e: 'pl-board', b: 'greyholm' } } }),
  card('ilse', 'Ilse Varro', 1, { cardKind: 'p', fields: { role: 'Smith' } }),
  card('greyholm', 'Greyholm', 2, { cardKind: 'pl' }),
  card('loose', 'A loose thought', 3),
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: T0 },
  def('p', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'home', name: 'Home', type: 'link', to: 'pl' }]), def('pl', 'Place', []),
];
const board = async (app, ctx) => {
  await app.evalJs(`(() => { const has = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => e.id);
    if (!has.includes('pl-board')) window.wrizoCreateJournalPage({ id: 'pl-board', text: 'People of Corrow', createdAt: ${q(T0)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${JSON.stringify(BOXES)} });
    window.wrizoFlushNow(); return true; })()`);
  await at(app, ctx, "!!document.querySelector('[data-box-id], [data-card-table]')", 'pl-board');
  // SUCCESSOR (Fable, Dec 25, 12:16: Table stands under More).
  //> if (!(await app.evalJs("!!document.querySelector('[data-card-table]')"))) await click(app, '.show-as [data-board-mode-tab="table"]', 1100);
  if (!(await app.evalJs("!!document.querySelector('[data-card-table]')"))) { await click(app, '[data-board-more]', 700); await click(app, '[data-board-mode-tab="table"]', 1100); }
};

const screens = {
  table: async (app, ctx) => { await board(app, ctx); await settle(app); },
  // SUCCESSOR (VISUAL-B, Dec 26; Fable: a kind's set-up stands behind a press now): "Fields" under the last field opens the list; pressed only where it is shut.
  //> 'card-fields': async (app, ctx) => { await board(app, ctx); await click(app, '[data-table-row="odren"] .wz-ct-name', 1400); await settle(app); },
  'card-fields': async (app, ctx) => { await board(app, ctx); await click(app, '[data-table-row="odren"] .wz-ct-name', 1400); await app.evalJs(`(() => { document.querySelector('.board-popup [data-kind-setup] button[aria-expanded="false"]')?.click(); return null; })()`); await sleep(900); await settle(app); },
  'new-page': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await settle(app); },
  // SUCCESSOR (PRESETS-B, Dec 25: My Presets is reached through New's window).
  //> 'my-presets': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await click(app, '[data-new-kind="mine"]', 1200); await settle(app); },
  'my-presets': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await newMine(app); await sleep(900); await settle(app); },
  //> 'preset-editor': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await click(app, '[data-new-kind="mine"]', 1200); await click(app, '[data-mine-new]', 1200); await settle(app); },
  'preset-editor': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await newMine(app); await sleep(900); await click(app, '[data-mine-new]', 1200); await settle(app); },
  'kind-menu': async (app, ctx) => { await at(app, ctx, RAIL); await click(app, '[data-reorg-rail] [data-category="plan"]', 1100); await click(app, '.wz-cascade-panel .wz-cascade-action-door', 1100); await click(app, '[data-new-board-make]', 2200); await click(app, '[data-board-kind-chip]', 900); await settle(app); },
  'plan-menu': async (app, ctx) => {
    await make(app, ctx);
    const id = await sectionOf(app, 'Campaign Bible');
    await at(app, ctx, GRIP, id);
    await back(app, 'plan');
    await click(app, '.wz-plan-switch-btn', 900);
    await settle(app);
  },
  'empty-plan': async (app, ctx) => { await at(app, ctx, GRIP); await back(app, 'plan'); await settle(app); },
  'new-board': async (app, ctx) => { await at(app, ctx, RAIL); await click(app, '[data-reorg-rail] [data-category="plan"]', 1100); await click(app, '.wz-cascade-panel .wz-cascade-action-door', 1100); await settle(app); },
  game: async (app, ctx) => { await at(app, ctx, RAIL); await guide(app); await settle(app); },
  room: async (app, ctx) => {
    await at(app, ctx, RAIL);
    await guide(app);
    await click(app, '[data-guide] [data-guide-option=game]', 900);
    await click(app, '[data-guide] [data-guide-start]', 3200);
    await settle(app);
  },
  'plan-rows': async (app, ctx) => {
    await make(app, ctx);
    const id = await sectionOf(app, 'Campaign Bible');
    await at(app, ctx, GRIP, id);
    await back(app, 'plan');
    await settle(app);
  },
  story: async (app, ctx) => {
    await make(app, ctx);
    const id = await sectionOf(app, 'Session Notes');
    await at(app, ctx, GRIP, id);
    await click(app, `[data-story-open=${q(id)}]`, 900);
    await settle(app);
  },
  analyze: async (app, ctx) => {
    await make(app, ctx);
    const id = await sectionOf(app, 'Campaign Bible');
    await at(app, ctx, GRIP, id);
    await back(app, 'tutor');
    // SUCCESSOR (Fable, Dec 25, 12:16: Analyze stands under Checks).
    //> await click(app, '.wz-an-card', 1200);
    if (!(await app.evalJs("!!document.querySelector('.wz-an-card')"))) await click(app, '[data-fb-foot="checks"] .wz-fb-foot-head[aria-expanded="false"]', 900);
    await click(app, '.wz-an-card', 1200);
    await settle(app);
  },
};

// a Board's Presets window, opened from Tools on an open Board, its Story door showing (Fable, Dec 22, 2:29 pm: one window more for the size work)
screens['board-presets'] = async (app, ctx) => {
  await app.evalJs(`(() => { const has = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => e.id);
    if (!has.includes('pr-board')) window.wrizoCreateJournalPage({ id: 'pr-board', text: 'People of Corrow', createdAt: ${q(T0)}, source: 'page', origin: 'loose', pageType: 'board', boxes: [${JSON.stringify(card('o', 'Ser Odren', 0))}, { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: ${q(T0)} }] });
    window.wrizoFlushNow(); return true; })()`);
  await at(app, ctx, "!!document.querySelector('[data-box-id]')", 'pr-board');
  // SUCCESSOR (POLISH and board-every, Dec 25: From a Preset is a square at the window's side, and opens New's own view; no Story door there). The old lines verbatim:
  //> await click(app, '.wz-sliver-grip', 900);
  //> await app.evalJs("[...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || ''))?.click(); null");
  //> await sleep(1200);
  //> if ((await app.evalJs(`document.querySelector('.deck-wizard-dialog [data-door="story"]')?.getAttribute('aria-expanded')`)) !== 'true') await click(app, '.deck-wizard-dialog [data-door="story"]', 900);
  await click(app, '[data-board-edge=preset]', 1400);
  await settle(app);
};

export default screens;
