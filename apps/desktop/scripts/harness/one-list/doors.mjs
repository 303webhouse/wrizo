// THE ONE LIST'S DOORS, for the checks that used the old pop-outs (FIX; the menu review's piece E, Dec 25). Not a check: it prints no verdict (a subfolder, as presets-b/board-door.mjs).
// The old acts stand in the list's rows now: a row's ⋯ (and its right-click) holds Open, Pin, Move…, Copy To…, Add to This Project, Export, Trash; a Project's holds Pin, the room, Box Settings and
// Save as Preset. A row in another Project, or in none, is inside that fold. + New opens the one window, and My Presets is in it. Nomad keeps its own pop-outs.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

/** Is the list drawn (every look but Nomad)? */
export const listOn = (app) => app.evalJs("!!document.querySelector('[data-onelist]')");

/** Unfold folds one at a time until `sel` stands in the list. True when it does. */
export async function unfoldTo(app, sel) {
  const there = () => app.evalJs(`!!document.querySelector(${J(`[data-onelist] ${sel}`)})`);
  if (await there()) return true;
  const ids = await app.evalJs("[...document.querySelectorAll('[data-onelist] [data-fold]')].map((f) => f.getAttribute('data-fold'))");
  for (const id of ids || []) {
    await app.evalJs(`(() => { const b = document.querySelector(${J(`[data-onelist] [data-fold="${id}"] > .wz-one-fold-head > .wz-one-open`)}); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()`);
    await sleep(250);
    if (await there()) return true;
  }
  return false;
}

/** Open the ⋯ of the first of these rows that the list holds; the id it opened, or null. */
export async function rowMenu(app, ...ids) {
  // a Page's own row first (it takes the whole Page); a Section's row only where nothing else carries the id
  for (const own of ['li:not([data-deep]) > ', '']) {
    for (const id of ids) {
      const sel = own ? `${own}[data-row-more="${id}"]` : `[data-row-more="${id}"]`;
      if (!(await unfoldTo(app, sel))) continue;
      await app.evalJs(`(() => { document.querySelector(${J(`[data-onelist] ${sel}`)}).click(); return null; })()`);
      await sleep(350);
      return id;
    }
  }
  return null;
}

/** Open the ⋯ of the Page she is on (its row in the list, not a Section's under it). */
export async function currentMenu(app) {
  const sel = '.wz-one-row[data-current]:not([data-deep]) > [data-row-more]';
  if (!(await unfoldTo(app, sel))) return false;
  await app.evalJs(`(() => { document.querySelector(${J(`[data-onelist] ${sel}`)}).click(); return null; })()`);
  await sleep(350);
  return true;
}

/** Press the open menu's line whose words match. */
export async function pick(app, re) {
  const hit = await app.evalJs(`(() => { const b = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => ${re}.test(x.textContent.replace(/\\s+/g, ' ').trim())); if (b) b.click(); return !!b; })()`);
  await sleep(350);
  return hit;
}

// SUPERSEDED (Fable, Dec 26, L125: the line for a Page in no Project). As it stood:
//> const WORD = { move: /^Move…$/, copy: /^Copy To…$/, trash: /^Trash$/, export: /^Export$/, pin: /^(Pin|Unpin)$/ };
// SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
//> const WORD = { move: /^(Move…|Add to a Project…)$/, copy: /^Copy To…$/, trash: /^Trash$/, export: /^Export$/, pin: /^(Pin|Unpin)$/ };
const WORD = { move: /^(Move…|Add to Project…)$/, copy: /^Copy To…$/, trash: /^Trash$/, export: /^Export$/, pin: /^(Pin|Unpin)$/ };

/** One of the old This Page buttons (Move, Copy To, Trash, Export), in the look that stands: Nomad's button, or the current row's menu. */
export async function pageAct(app, verb) {
  if (!(await listOn(app))) return app.evalJs(`(() => { const b = document.querySelector('[data-page-act="${verb}"]'); if (b) b.click(); return !!b; })()`);
  return (await currentMenu(app)) && pick(app, WORD[verb]);
}

/** + New in the list, then My Presets in the window: true when the box is asked for. */
export async function newMine(app) {
  if (!(await listOn(app))) return { pressed: await app.evalJs("(() => { const b = document.querySelector('[data-new-kind=\"mine\"]'); if (b) b.click(); return !!b; })()").then(async (hit) => { await sleep(600); return hit; }) };   // (Nomad's own door)
  await app.evalJs("(() => { const b = document.querySelector('[data-onelist] [data-new=\"window\"]'); if (b) b.click(); return !!b; })()");
  await sleep(500);
  // SUPERSEDED (PRESETS-B, Dec 25: the way to My Presets when she has none (piece F)). As it stood:
  //> const hit = await app.evalJs("(() => { const b = document.querySelector('[data-new-window] [data-new-mine]'); if (b) b.click(); return !!b; })()");
  // with none of her own yet, My Presets stands in Every Preset (Fable, Dec 25, 5:30 am), not on the tiles
  await app.evalJs("(() => { const w = document.querySelector('[data-new-window]'); if (w && !w.querySelector('[data-new-mine]')) w.querySelector('[data-new-every]')?.click(); return null; })()");
  await sleep(500);
  const hit = await app.evalJs("(() => { const b = document.querySelector('[data-new-window] [data-new-mine]'); if (b) b.click(); return !!b; })()");
  await sleep(600);
  return { pressed: hit };
}

/** Close an open row menu. */
export async function shutMenu(app) {
  await app.evalJs("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null");
  await sleep(300);
}

/** The This Page acts the current row's menu holds, in its order: the old buttons' ids (move, copy, export, trash). */
export async function pageActs(app) {
  if (!(await listOn(app))) return app.evalJs("[...document.querySelectorAll('[data-page-acts] [data-page-act]')].map((b) => b.getAttribute('data-page-act'))");   // Nomad's own buttons
  if (!(await currentMenu(app))) return [];
  const words = await app.evalJs("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())");
  await shutMenu(app);
  // SUPERSEDED (Fable, Dec 26, L125: added or moved, never both). As it stood:
  //> const ID = { 'Move…': 'move', 'Copy To…': 'copy', Export: 'export', Trash: 'trash' };
  // a Page in no Project has nothing to be moved from: the same line, asked in the same window, says Add to a Project… there
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> const ID = { 'Move…': 'move', 'Add to a Project…': 'move', 'Copy To…': 'copy', Export: 'export', Trash: 'trash' };
  const ID = { 'Move…': 'move', 'Add to Project…': 'move', 'Copy To…': 'copy', Export: 'export', Trash: 'trash' };
  // (in the old buttons' order: the shared row menu groups them its own way)
  const have = new Set((words || []).map((w) => ID[w]));
  return ['move', 'copy', 'export', 'trash'].filter((id) => have.has(id));
}

/** Pin the first thing in the list that is not pinned yet, by its row's ⋯. */
export async function pinARow(app) {
  const ids = await app.evalJs("[...document.querySelectorAll('[data-onelist] [data-row-more]')].map((b) => b.getAttribute('data-row-more'))");
  for (const id of ids || []) {
    await app.evalJs(`(() => { document.querySelector(${J(`[data-onelist] [data-row-more="${id}"]`)})?.click(); return null; })()`);
    await sleep(350);
    if (await pick(app, '/^Pin$/')) return id;
    await shutMenu(app);
  }
  return null;
}

const openNew = async (app) => {
  await app.evalJs("(() => { if (!document.querySelector('[data-new-window]')) document.querySelector('[data-onelist] [data-new=\"window\"]')?.click(); return null; })()");
  await sleep(500);
};
export const shutNew = async (app) => { await app.evalJs("document.querySelector('[data-new-window] [data-new-close]')?.click(); null"); await sleep(400); };

/** The New window's My Presets line, as the old door read: its word, its count; null where it isn't there. The window is shut again. */
export async function newMineDoor(app) {
  if (!(await listOn(app))) return app.evalJs("(() => { const b = document.querySelector('[data-new-kind=\"mine\"]'); return b ? { word: b.querySelector('span')?.textContent.trim() ?? null, count: b.querySelector('[data-mine-count]')?.textContent ?? null, under: true } : null; })()");   // (Nomad's own door)
  await openNew(app);
  const got = await app.evalJs("(() => { const b = document.querySelector('[data-new-window] [data-new-mine]'); if (!b) return null; const n = b.querySelector('span'); return { word: b.textContent.replace(n ? n.textContent : '', '').trim(), count: n?.textContent.trim() ?? null, under: true }; })()");
  await shutNew(app);
  return got;
}
export const newHasMine = async (app) => !!(await newMineDoor(app));

/** A Project's room, from its row's ⋯ (the room's button left the row for its menu). */
export async function roomByMenu(app, drawerId) {
  if (!(await rowMenu(app, drawerId))) return { pressed: false, why: 'no row' };
  // SUPERSEDED (Fable, Dec 26, a Project's own list: the Room's line no longer says the Project's name). As it stood:
  //> const hit = await pick(app, '/^Open the Project Room for /');
  const hit = await pick(app, '/^Open the Project Room$/');
  if (!hit) await shutMenu(app);
  await sleep(500);
  return { pressed: hit };
}

/** Every Project row's room door as its menu holds it: [{ row, notebook, door: { label, tip, words } | null }]. */
export async function roomDoors(app) {
  const rows = await app.evalJs("[...document.querySelectorAll('[data-onelist] li[data-reorg-project]')].map((li) => ({ row: li.getAttribute('data-reorg-project'), notebook: li.getAttribute('data-notebook') === 'true' }))");
  const out = [];
  for (const r of rows || []) {
    await app.evalJs(`(() => { document.querySelector(${J(`[data-onelist] [data-row-more="${r.row}"]`)})?.click(); return null; })()`);
    await sleep(300);
    // SUPERSEDED (Fable, Dec 26, a Project's own list: the Room's line no longer says the Project's name). As it stood:
    //> const label = await app.evalJs("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim()).find((w) => /^Open the Project Room for /.test(w)) ?? null");
    const label = await app.evalJs("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim()).find((w) => w === 'Open the Project Room') ?? null");
    await shutMenu(app);
    out.push({ ...r, door: label ? { label, tip: label, words: '' } : null });
  }
  return out;
}

/** Is `sel` in the New window? It is opened for the look and shut again. */
export async function newHas(app, sel) {
  await openNew(app);
  const got = await app.evalJs(`!!document.querySelector(${J(`[data-new-window] ${sel}`)})`);
  await shutNew(app);
  return got;
}

/** The head of Box Settings, in either arrangement: pressed where it stands; where it doesn't, Box Settings is asked from her Project's menu (it comes open). */
export async function boxHead(app) {
  if (await app.evalJs("(() => { const h = document.querySelector('.wz-reorg-box-settings-head'); if (h) h.click(); return !!h; })()")) return;
  await app.evalJs("document.querySelector('[data-onelist] [data-reorg-project][aria-current] [data-row-more], [data-onelist] .wz-one-project [data-row-more]')?.click(); null");
  await sleep(350);
  await pick(app, '/^Box Settings$/');
}

/** A preset of hers where she has none (the window shows My Presets only once she has one): saved from the Page she is on. */
export async function seedPreset(app) {
  await app.evalJs("(() => { const id = ((/#\\/page\\/([^/?#]+)/).exec(location.hash) || [])[1]; const M = window.wrizoMyPresets; if (M && id && !(M.list?.() ?? []).length) M.save(id, 'Seeded'); return null; })()");
  await sleep(400);
}
