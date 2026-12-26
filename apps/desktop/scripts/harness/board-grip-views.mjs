// A BOARD'S DRAWER GRIP STAYS IN REACH IN EVERY VIEW (FIX's finding, Dec 9, live on main; Fable 4:03 pm: POLISH's). On a Board, picking Open from another view left the Front's grip under the rail, where no pointer
// reaches it; a reload cured it. Read live on the redesign as it ships, with a real pointer, at 1366x768, in Machina, Arbor and Flux, for the Storyboard, the Outline and the Walk:
//   G0  loaded in Open: the Front's grip is in reach and the Board takes the room (the place every other read is held against)
//   G1  the Board loaded in the other view (it was the last one shown): the grip is in reach there
//   G2  ...then Open is picked: the grip is in reach, where G0 had it, and the Board's rect is G0's
//   G3  loaded in Open, then the other view, the Front opened and shut there, then Open: the same
//   P   a real press on that grip opens the Front
//   M   (mutant, asserted landed) the stage's placement taken away: the grip read goes red
//   W   PAGE IS PRIMARY (Dec 9, 10:30 pm: the first mend moved the Walk): in the Walk, opening the Front or the Back moves and narrows nothing, each theme by day and by night (the older dress of Arbor and
//       Flux, where the Open view gives its drawers room, is read by guided-w1-part2)
// Run (from apps/desktop; the Actions harness, or a box turn):  node scripts/harness/board-grip-views.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'board-grip-views');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got)}`}`); };

// SUCCESSOR (Dec 25; the menu build, pieces A and H, and Fable's 4:00 am: a Board's menus open from its squares, and the two handles are gone). What the old checks held for the grip is held here for the
// squares: in every view they are in reach, the menus open and shut from them, the Board's rect comes back where it was, and in the Walk an open menu moves nothing. The old checks stand below, verbatim.
//   G0  loaded in Cards: no grip; the strip's Draw and the right squares are in reach and the Board takes the room
//   G1  the Board loaded in the other view: no grip; the right squares are in reach in the lane
//   G2  ...then Cards is picked: as G0, and the Board's rect is the same
//   G3  loaded in Cards, then the other view, Bring In opened and shut there, then Cards: the same
//   P   a real press on Draw opens the Front, and the same square shuts it
//   W   in the Walk, opening Bring In moves and narrows nothing, each theme by day and by night
const PROBE = `(() => {
  const seen = (sel) => { const g = document.querySelector(sel); if (!g) return null; const r = g.getBoundingClientRect(); if (!r.width || getComputedStyle(g).visibility === 'hidden') return null; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { reach: !!h && (h === g || g.contains(h)) }; };
  const b = document.querySelector('.board-area'); const br = b ? b.getBoundingClientRect() : null;
  return { theme: document.documentElement.getAttribute('data-theme'), grips: ['.wz-sliver-grip', '.wz-tutor-grip'].filter((x) => seen(x)?.reach), draw: seen('[data-board-edge="draw"]'), bring: seen('[data-board-edge="bring"]'), feedback: seen('[data-board-edge="feedback"]'),
    board: br ? [Math.round(br.left), Math.round(br.width)] : null, front: !!document.querySelector('.wz-sliver[data-open="true"]'), back: !!document.querySelector('.wz-tutor-panel[data-open="true"]') };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  const press = async (sel, wait = 1200) => {
    const p = await at(sel);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
    await app.mouseMove(683, 400); await sleep(wait);
    return true;
  };
  // a view's word in the row, or under More
  const view = async (v) => ((await at(`.wz-view-words:not(.wz-view-menu) [data-view="${v}"]`)) ? press(`.wz-view-words:not(.wz-view-menu) [data-view="${v}"]`) : (await press('[data-board-more]', 400)) && press(`[data-board-more-menu] [data-view="${v}"]`));
  const shown = async () => {
    const row = await ev("document.querySelector('.wz-view-words:not(.wz-view-menu) [data-board-mode-tab][aria-pressed=\"true\"]')?.getAttribute('data-board-mode-tab') || null");
    if (row) return row;
    await press('[data-board-more]', 400);
    const inside = await ev("document.querySelector('[data-board-more-menu] [aria-pressed=\"true\"]')?.getAttribute('data-board-mode-tab') || null");
    await app.key('Escape'); await sleep(300);
    return inside;
  };
  const enter = async (id) => {
    await ev("location.hash = '#/'"); await sleep(500);
    await ev(`location.hash = '#/page/${id}'`);
    await app.waitFor("!!document.querySelector('.desk-frame-stage--board [data-board-more]') && !!document.querySelector('[data-board-edge=\"bring\"]')", { label: 'the Board', timeout: 12000 }).catch(() => {});
    await sleep(1800);
  };
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const inReach = (m) => !!m && !m.grips.length && !!m.bring?.reach && (m.feedback === null || m.feedback.reach);

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });

  for (const theme of ['machina', 'plateau', 'flux']) {
    await ev("location.hash = '#/'");
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'splash gone', timeout: 20000 }).catch(() => {});
    let base = null;
    const same = (m) => inReach(m) && !!m.draw?.reach && !!m.board && Math.abs(m.board[0] - base.board[0]) <= 1 && Math.abs(m.board[1] - base.board[1]) <= 1;
    for (const v of ['storyboard', 'outline', 'walk']) {
      const where = `[${theme} ${v}]`;
      const id = `grip-${theme}-${v}`;
      await ev(`window.wrizoCreateJournalPage({ id: '${id}', text: 'The Crossing', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Low water', x: 0.05, y: 0.1, w: 0.2, h: 0.2, z: 0 }, { id: 'c2', kind: 'text', text: 'The road', x: 0.3, y: 0.1, w: 0.2, h: 0.2, z: 1 }] }); null`);
      await enter(id);
      if (!base) {
        base = await S();
        ok(`G0 [${theme}] loaded in Cards: no grip, the squares in reach, and the Board takes the room`, base.theme === theme && inReach(base) && !!base.draw?.reach && !!base.board, base);
        if (!base.board) break;
      }
      const picked = await view(v);
      await enter(id);
      const loaded = await S(), was = await shown();
      if (theme === 'machina') await shot(`${v}-loaded`);
      ok(`G1 ${where} loaded in this view: no grip, the right squares in reach`, picked && was === v && inReach(loaded), { picked, was, loaded });
      const back = await view('open');
      const after = await S();
      if (theme === 'machina') await shot(`${v}-then-open`);
      ok(`G2 ${where} then Cards: in reach as on a load in Cards, and the Board's rect is the same`, back && same(after), { back, after, base });
      await enter(id);
      await view(v);
      const o1 = await press('[data-board-edge="bring"]'), opened = (await S()).back;
      const o2 = await press('[data-board-edge="bring"]');
      const back2 = await view('open');
      const after2 = await S();
      ok(`G3 ${where} Bring In opened and shut there, then Cards: the same`, o1 && opened && o2 && back2 && !after2.back && same(after2), { o1, opened, o2, back2, after2, base });
      if (v === 'storyboard') {
        const p = await press('[data-board-edge="draw"]');
        const front = (await S()).front;
        await press('[data-board-edge="draw"]');
        ok(`P [${theme}] a real press on Draw opens the Front, and the square shuts it`, p && front && !(await S()).front, { p, front });
      }
    }
  }
  const stageRect = () => ev("(() => { const e = document.querySelector('.walk-stage'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()");
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const tone of ['light', 'dark']) {
      await ev("location.hash = '#/'");
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!window.wrizoThemePrefs && typeof window.wrizoCreateJournalPage === 'function'", { label: 'splash gone', timeout: 20000 }).catch(() => {});
      await ev(`window.wrizoThemePrefs.set({ page: '${tone}' }); null`); await sleep(400);
      const id = `grip-w-${theme}-${tone}`;
      await ev(`window.wrizoCreateJournalPage({ id: '${id}', text: 'The Walked', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Low water', x: 0.05, y: 0.1, w: 0.2, h: 0.2, z: 0, seq: 1 }] }); null`);
      await enter(id);
      const walked = await view('walk');
      const shut = await stageRect();
      const b = await press('[data-board-edge="bring"]');
      const back = await stageRect(); const backOpen = (await S()).back;
      await press('[data-board-edge="bring"]');
      const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-page')]");
      ok(`W [${theme} ${tone}] in the Walk, opening Bring In moves and narrows nothing`, walked && worn[0] === theme && b && backOpen && !!shut && J(back) === J(shut), { worn, walked, b, backOpen, shut, back });
    }
  }
});

if (process.env.HARNESS_PARKED === '1') console.log('\nBOARD-GRIP-VIEWS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
const EXPECTED = 39;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nBOARD-GRIP-VIEWS VERIFY: PASS (${count} checks)` : `\nBOARD-GRIP-VIEWS VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

// ---- SUPERSEDED (Dec 25; the Board's handles are gone), verbatim ----
//> const PROBE = `(() => {
//>   const g = document.querySelector('.wz-sliver-grip'); const r = g ? g.getBoundingClientRect() : null;
//>   const h = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
//>   const b = document.querySelector('.board-area'); const br = b ? b.getBoundingClientRect() : null;
//>   const stage = document.querySelector('.desk-frame-stage--board');
//>   return { theme: document.documentElement.getAttribute('data-theme'), view: document.querySelector('[data-board-mode-tab][aria-pressed="true"]')?.getAttribute('data-board-mode-tab') || null,
//>     grip: r ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), reach: !!h && (h === g || g.contains(h)) } : null,
//>     board: br ? [Math.round(br.left), Math.round(br.width)] : null, inward: !!stage && stage.hasAttribute('data-menus-inward'),
//>     open: document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true' };
//> })()`;
//>
//> await withHarness(async (app) => {
//>   const ev = (js) => app.evalJs(js);
//>   const S = () => ev(PROBE);
//>   const press = async (sel, wait = 1200) => {
//>     const p = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
//>     if (!p) return false;
//>     await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
//>     await app.mouseMove(683, 400); await sleep(wait);
//>     return true;
//>   };
//>   const view = (v) => press(`[data-board-mode-tab="${v}"]`);
//>   const enter = async (id) => {
//>     await ev("location.hash = '#/'"); await sleep(500);
//>     await ev(`location.hash = '#/page/${id}'`);
//>     await app.waitFor("!!document.querySelector('.desk-frame-stage--board [data-board-mode-tab]') && !!document.querySelector('.wz-sliver-grip')", { label: 'the Board', timeout: 12000 }).catch(() => {});
//>     await sleep(1800);
//>   };
//>   const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
//>
//>   await app.emulateDpr(1, 1366, 768);
//>   await app.goto('/');
//>   await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
//>   await app.reload();
//>   await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
//>
//>   for (const theme of ['machina', 'plateau', 'flux']) {
//>     await ev("location.hash = '#/'");
//>     await ev(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
//>     await app.reload();
//>     await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'splash gone', timeout: 20000 }).catch(() => {});
//>     let base = null;
//>     const same = (m) => !!m && !!m.grip && m.grip.reach && m.view === 'open' && Math.abs(m.grip.x - base.grip.x) <= 1 && !!m.board && Math.abs(m.board[0] - base.board[0]) <= 1 && Math.abs(m.board[1] - base.board[1]) <= 1;
//>     for (const v of ['storyboard', 'outline', 'walk']) {
//>       const at = `[${theme} ${v}]`;
//>       const id = `grip-${theme}-${v}`;
//>       await ev(`window.wrizoCreateJournalPage({ id: '${id}', text: 'The Crossing', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Low water', x: 0.05, y: 0.1, w: 0.2, h: 0.2, z: 0 }, { id: 'c2', kind: 'text', text: 'The road', x: 0.3, y: 0.1, w: 0.2, h: 0.2, z: 1 }] }); null`);
//>       await enter(id);
//>       if (!base) {
//>         base = await S();
//>         ok(`G0 [${theme}] loaded in Open: the grip is in reach and the Board takes the room`, base.theme === theme && base.view === 'open' && !!base.grip && base.grip.reach && base.inward && !!base.board, base);
//>         if (!base.grip || !base.board) break;
//>       }
//>       // the last view shown is the other one: leave and come back
//>       const picked = await view(v);
//>       await enter(id);
//>       const loaded = await S();
//>       if (theme === 'machina') await shot(`${v}-loaded`);
//>       ok(`G1 ${at} loaded in this view: the grip is in reach`, picked && loaded.view === v && !!loaded.grip && loaded.grip.reach, { picked, loaded });
//>       const back = await view('open');
//>       const after = await S();
//>       if (theme === 'machina') await shot(`${v}-then-open`);
//>       ok(`G2 ${at} then Open: the grip is in reach where it stands on a load in Open, and the Board's rect is the same`, back && same(after), { back, after, base });
//>       // loaded in Open; the other view; the Front opened and shut there; Open again
//>       await enter(id);
//>       await view(v);
//>       const o1 = await press('.wz-sliver-grip');
//>       const o2 = await press('.wz-sliver-grip');
//>       const back2 = await view('open');
//>       const after2 = await S();
//>       ok(`G3 ${at} the Front opened and shut there, then Open: the same`, o1 && o2 && back2 && !after2.open && same(after2), { o1, o2, back2, after2, base });
//>       if (v === 'storyboard') {
//>         const p = await press('.wz-sliver-grip');
//>         const opened = await S();
//>         ok(`P [${theme}] a real press on the grip opens the Front`, p && opened.open, { p, opened });
//>         await press('.wz-sliver-grip');
//>         const m = await ev(`(() => { const s = document.querySelector('.desk-frame-stage--board'); if (!s) return null; const was = s.hasAttribute('data-menus-inward'); s.removeAttribute('data-menus-inward'); ['--board-l', '--board-r', '--board-strip', '--board-over'].forEach((n) => s.style.removeProperty(n)); return { was }; })()`);
//>         await sleep(400);
//>         const mm = await S();
//>         ok(`M [${theme}] (mutant) the stage's placement taken away: the grip read goes red`, !!m && m.was === true && !mm.inward && !!mm.grip && (!mm.grip.reach || Math.abs(mm.grip.x - base.grip.x) > 1), { m, mm });
//>       }
//>     }
//>   }
//>   const stageRect = () => ev("(() => { const e = document.querySelector('.walk-stage'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()");
//>   for (const theme of ['machina', 'plateau', 'flux']) {
//>     for (const tone of ['light', 'dark']) {
//>       await ev("location.hash = '#/'");
//>       await ev(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
//>       await app.reload();
//>       await app.waitFor("!document.querySelector('.wz-splash') && !!window.wrizoThemePrefs && typeof window.wrizoCreateJournalPage === 'function'", { label: 'splash gone', timeout: 20000 }).catch(() => {});
//>       await ev(`window.wrizoThemePrefs.set({ page: '${tone}' }); null`); await sleep(400);
//>       const id = `grip-w-${theme}-${tone}`;
//>       await ev(`window.wrizoCreateJournalPage({ id: '${id}', text: 'The Walked', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Low water', x: 0.05, y: 0.1, w: 0.2, h: 0.2, z: 0, seq: 1 }] }); null`);
//>       await enter(id);
//>       const walked = await view('walk');
//>       const shut = await stageRect();
//>       const f = await press('.wz-sliver-grip');
//>       const front = await stageRect(); const frontOpen = (await S()).open;
//>       await press('.wz-sliver-grip');
//>       const b = await press('.wz-tutor-grip');
//>       const back = await stageRect(); const backOpen = await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'");
//>       await press('.wz-tutor-grip');
//>       const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-page')]");
//>       ok(`W [${theme} ${tone}] in the Walk, opening the Front or the Back moves and narrows nothing`, walked && worn[0] === theme && f && frontOpen && b && backOpen && !!shut && J(front) === J(shut) && J(back) === J(shut), { worn, walked, f, frontOpen, b, backOpen, shut, front, back });
//>     }
//>   }
//> });
//>
//> if (process.env.HARNESS_PARKED === '1') console.log('\nBOARD-GRIP-VIEWS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
//> const EXPECTED = 42;
//> const pass = count === EXPECTED && fails === 0;
//> console.log(pass ? `\nBOARD-GRIP-VIEWS VERIFY: PASS (${count} checks)` : `\nBOARD-GRIP-VIEWS VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
//> process.exit(pass ? 0 : 1);
