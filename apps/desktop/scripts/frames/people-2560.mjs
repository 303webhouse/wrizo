// NEVER MERGE (PRESETS-B, Dec 22): frames for B1 (People and Houses) and for the screens never seen at 2560 x 1250 (Fable, Dec 22, 12:50 pm). Machina. A copy of frames/plans-arbor.mjs that takes the
// job's window size, with the People screens added. A frame is a LOOK, never a verdict.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 900) => { const hit = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.click(); return true; })()`); if (!hit) console.log(`  absent: ${sel}`); await sleep(wait); return hit; };
const rows = (app) => app.evalJs("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]').filter((x) => !x.deletedAt); return { sets: g('writer-studio-projects'), entries: g('writer-studio-journal-entries') }; })()");
const sectionOf = async (app, title) => { const s = await rows(app); const set = s.sets.find((p) => p.title === title); const e = set && s.entries.find((x) => x.projectId === set.id && x.pageType !== 'board'); return e ? e.id : null; };

async function at(app, ctx, ready, page = 'pl-page') {
  await app.emulateDpr(1, ctx.width, ctx.width >= 2560 ? 1250 : 768);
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
  console.log(`  worn: ${worn} at ${await app.evalJs('innerWidth')} (asked ${ctx.theme}, ${want})`);
}
async function settle(app) {
  await app.evalJs('document.activeElement?.blur(); null');
  await app.mouseMove(1350, 750);
  await sleep(700);
}
const RAIL = "!!document.querySelector('[data-reorg-rail]')";
const GRIP = "!!document.querySelector('.wz-tutor-grip')";
const docs = async (app) => { if (!(await app.evalJs(`!!document.querySelector('[data-new-doors] [data-door="story"]')`))) await click(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1100); };
const guide = async (app) => {
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await click(app, '[data-reorg-rail] [data-category="reorg-projects"]', 1100);
  await click(app, '[data-new=project]', 1100);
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
  if (!(await app.evalJs("!!document.querySelector('[data-card-table]')"))) await click(app, '.show-as [data-board-mode-tab="table"]', 1100);
};

const screens = {
  table: async (app, ctx) => { await board(app, ctx); await settle(app); },
  'card-fields': async (app, ctx) => { await board(app, ctx); await click(app, '[data-table-row="odren"] .wz-ct-name', 1400); await settle(app); },
  'new-page': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await settle(app); },
  'my-presets': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await click(app, '[data-new-kind="mine"]', 1200); await settle(app); },
  'preset-editor': async (app, ctx) => { await at(app, ctx, RAIL); await docs(app); await click(app, '[data-new-kind="mine"]', 1200); await click(app, '[data-mine-new]', 1200); await settle(app); },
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
    await click(app, '.wz-an-card', 1200);
    await settle(app);
  },
};

// ---- People and Houses (B1) ----
const PP = [
  card('a', 'Ser Odren', 0), card('b', 'Ilse Varro', 1), card('h', 'Oake', 2),
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: T0 },
];
const people = async (app, ctx) => {
  await app.evalJs(`(() => { const has = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => e.id);
    if (!has.includes('pp-board')) window.wrizoCreateJournalPage({ id: 'pp-board', text: 'People of Corrow', createdAt: ${q(T0)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${JSON.stringify(PP)} });
    window.wrizoFlushNow(); return true; })()`);
  await at(app, ctx, "!!document.querySelector('.board-canvas [data-box-id=\"h\"]')", 'pp-board');
};
const presets = async (app, ctx) => {
  await people(app, ctx);
  await click(app, '.wz-sliver-grip', 900);
  await app.evalJs("[...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || ''))?.click(); null");
  await sleep(1200);
  if ((await app.evalJs(`document.querySelector('.deck-wizard-dialog [data-door="story"]')?.getAttribute('aria-expanded')`)) !== 'true') await click(app, '.deck-wizard-dialog [data-door="story"]', 900);
  await app.evalJs("document.querySelector('[data-kinds-preset]')?.scrollIntoView({ block: 'end' }); null");
  await sleep(600);
};
const pick = async (app, ctx) => { await presets(app, ctx); await click(app, '[data-kinds-preset]', 900); };
const openCard = async (app, id) => {
  const at2 = await app.evalJs(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (at2) { await app.doubleClick(at2.x, at2.y); await sleep(1200); }
};
const choose = async (app, sel, label) => { await app.evalJs(`(() => { const s = document.querySelector(${q(sel)}); const o = s && [...s.options].find((x) => x.textContent === ${q(label)}); if (!o) return false; s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(700); };
const family = async (app, ctx) => {
  await pick(app, ctx);
  await sleep(600);
  for (const [id, kind] of [['h', 'House'], ['b', 'Person']]) { await openCard(app, id); await choose(app, '[data-card-kind]', kind); await click(app, '.board-popup-done', 900); }
  await openCard(app, 'a');
  await choose(app, '[data-card-kind]', 'Person');
  await choose(app, '.board-popup select[data-card-link-pick][aria-label="House"]', 'Oake');
  await choose(app, '.board-popup select[data-card-link-pick][aria-label="Parent"]', 'Ilse Varro');
};
screens['people-presets'] = async (app, ctx) => { await presets(app, ctx); await settle(app); };
screens['people-done'] = async (app, ctx) => { await pick(app, ctx); await sleep(300); };
screens['people-person'] = async (app, ctx) => { await family(app, ctx); await settle(app); };
screens['people-house'] = async (app, ctx) => { await family(app, ctx); await click(app, '.board-popup-done', 900); await openCard(app, 'h'); await settle(app); };
screens['people-project'] = async (app, ctx) => {
  await at(app, ctx, RAIL);
  await guide(app);
  await click(app, '[data-guide] [data-guide-option=worldbuilding]', 900);
  await click(app, '[data-guide] [data-guide-start]', 3200);
  await settle(app);
};

export default screens;
