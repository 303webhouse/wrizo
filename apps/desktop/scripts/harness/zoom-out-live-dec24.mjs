// ZOOMING OUT PAST THE BOARD, LIVE (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md; Nick, Nov 12). Machina, Arbor and Flux at 2560 and 1366. Real wheel, keys and presses. Seeded through the app's own seams:
// a Project "The Late Ferry" with three Pages and four Boards (one of them a Page's own), and a second Project.
//   M1  one long wheel stops at the Board's own limit; a fresh roll after a rest goes on out to her Project
//   M2  every Board and Page of the Project has one tile, Boards first, in the rail's order, the same the second time; the Board she came from is marked
//   M3  out again: every Project, hers marked, its Boards and Pages small inside
//   M4  Esc gives back the Board she left, at the zoom and the place she left
//   M5  a press on a Board's tile opens that Board, on a Page's tile that Page, on a Project's tile goes in to it
//   M6  the open ground takes a press and does nothing
//   M7  the names are at least 14 px at 2560 (12 at 1366) and 7 to 1 or better
//   M8  nothing in the store differs before and after
//   M9  Arbor and Flux say their own words at each step
//   M10 the first step moves: an animation is running 100 ms after the key (Fable, Dec 24: it never played)
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-zoom-<theme>-<width>-<screen>.jpg, the move at a third and two thirds too.
// Run:  node apps/desktop/scripts/harness/zoom-out-live-dec24.mjs   (on the runner; a box turn on this machine)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 10;
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.12, z: 1, text, ...extra });
const BOXES = [card('a', 'The ferry is late', 0.05, 0.05), card('b', 'Mara at the rail', 0.35, 0.05, { color: 'c' }), card('c', 'A letter, unopened', 0.65, 0.05), card('d', 'Fog', 0.35, 0.3), card('e', 'Landfall', 0.2, 0.5)];
// what is on the disk of this browser, read only once a Board stands (item 141)
const STORE = "(() => { const W = window; W.wrizoFlushNow(); return JSON.stringify([localStorage.getItem('writer-studio-journal-entries'), localStorage.getItem('writer-studio-projects'), localStorage.getItem('writer-studio-drawers')]); })()";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-zoom-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  const press = async (sel, wait = 700) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const key = async (k, code, vk, modifiers = 0, wait = 800) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(wait); };
  const centre = () => ev("(() => { const r = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  // one roll of the wheel with Ctrl: `n` notches, close together
  const roll = async (n, up = false, at = null) => { const p = at ?? (await centre()); for (let i = 0; i < n; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: p.x, y: p.y, deltaX: 0, deltaY: up ? -120 : 120, modifiers: 2 }); await sleep(30); } await sleep(120); };
  const STEP = "document.querySelector('[data-zoom-out]')?.getAttribute('data-zoom-out') ?? null";
  const SCALE = "Number(document.querySelector('[data-board-zoom-scale]')?.getAttribute('data-board-zoom-scale') ?? NaN)";
  const TILES = "Array.from(document.querySelectorAll('[data-zoom-out] [data-zo-tile]'), (t) => `${t.dataset.zoTile}:${t.dataset.zoName}${t.hasAttribute('data-zo-mark') ? '*' : ''}`)";
  let n = 0;
  const open = async ({ theme = 'machina', width = 2560, height = 1250 } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    const ids = { act: `zo-${tag}-act`, chars: `zo-${tag}-ch`, map: `zo-${tag}-mp`, time: `zo-${tag}-tl`, one: `zo-${tag}-p1`, two: `zo-${tag}-p2`, notes: `zo-${tag}-p3`, other: `zo-${tag}-ob` };
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(300);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Late Ferry'); const set = W.wrizoCreateProject('Chapter 1'); W.wrizoSetProjectDrawer(set.id, d.id);
      const two = W.wrizoCreateProject('Chapter 2'); W.wrizoSetProjectDrawer(two.id, d.id); const notes = W.wrizoCreateProject('Notes'); W.wrizoSetProjectDrawer(notes.id, d.id);
      const page = (id, projectId, text, at) => W.wrizoCreateJournalPage({ id, text, projectId, origin: 'project', source: 'page', createdAt: at });
      const board = (id, projectId, name, at, boxes) => W.wrizoCreateJournalPage({ id, text: name, pageType: 'board', projectId, origin: 'project', source: 'page', createdAt: at, boxes });
      page(${J(ids.one)}, set.id, 'The ferry came in late. '.repeat(40), '2026-04-01T00:00:00.000Z');
      board(${J(ids.act)}, set.id, 'Act One', '2026-04-02T00:00:00.000Z', ${J(BOXES)});
      page(${J(ids.two)}, two.id, 'Mara waited. '.repeat(8), '2026-04-01T00:00:00.000Z');
      board(${J(ids.chars)}, two.id, 'Characters', '2026-04-02T00:00:00.000Z', ${J(BOXES.slice(0, 3))});
      board(${J(ids.map)}, two.id, 'The Map', '2026-04-03T00:00:00.000Z', ${J(BOXES.slice(0, 2))});
      page(${J(ids.notes)}, notes.id, 'Notes.', '2026-04-01T00:00:00.000Z');
      board(${J(ids.time)}, notes.id, 'Timeline', '2026-04-02T00:00:00.000Z', ${J(BOXES.slice(0, 4))});
      const e = W.wrizoCreateDrawer('Harbour Essays'); const h = W.wrizoCreateProject('Essay'); W.wrizoSetProjectDrawer(h.id, e.id);
      board(${J(ids.other)}, h.id, 'Essay Plan', '2026-04-02T00:00:00.000Z', ${J(BOXES.slice(0, 2))});
      W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ids.act}'); null`);
    await fresh();
    await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the board', 60000);
    await sleep(1500);
    return ids;
  };
  // out to the board's own limit, then a fresh roll
  const past = async () => { await roll(14); await sleep(500); await roll(1); await sleep(900); };
  const run = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.message || e)); } };

  await run('M1 one long wheel stops at the limit; a fresh roll after a rest goes on out', async () => {
    await open();
    await roll(30);
    const stopped = await ev(STEP), limit = await ev(SCALE);
    await roll(1); const early = await ev(STEP);
    await sleep(500); await roll(1); await sleep(900);
    const gone = await ev(STEP);
    return [stopped === null && limit > 0 && limit < 1 && early === null && gone === '2', { stopped, limit, early, gone }];
  });
  let seen = null;
  await run('M2 every Board and Page of the Project has one tile, Boards first, the same the second time; hers is marked', async () => {
    await open();
    await frame('machina-2560-1');
    await past();
    seen = await ev(TILES);
    await frame('machina-2560-2');
    await key('Escape', 'Escape', 27); await sleep(600); await roll(1); await sleep(900);   // back at the limit: one fresh roll goes out again
    const again = await ev(TILES);
    const want = ['board:Act One*', 'board:Characters', 'board:The Map', 'board:Timeline', 'page:Chapter 1', 'page:Chapter 2', 'page:Notes'];
    return [J(seen) === J(want) && J(again) === J(want), { seen, again }];
  });
  await run('M3 out again: every Project, hers marked, its Boards and Pages small inside', async () => {
    await open();
    await past(); await sleep(400); await roll(1); await sleep(900);
    const step = await ev(STEP), tiles = await ev(TILES);
    const inside = await ev("Array.from(document.querySelectorAll('[data-zoom-out] [data-zo-tile=\"project\"]'), (t) => [t.querySelectorAll('[data-zo-mini=\"board\"]').length, t.querySelectorAll('[data-zo-mini=\"page\"]').length])");
    await frame('machina-2560-3');
    return [step === '3' && J(tiles) === J(['project:The Late Ferry*', 'project:Harbour Essays']) && J(inside) === J([[4, 3], [1, 0]]), { step, tiles, inside }];
  });
  await run('M4 Esc gives back the Board she left, at the zoom and the place she left', async () => {
    await open({ width: 1366, height: 768 });
    await roll(30);
    const before = await ev("(() => { const w = document.querySelector('.board-canvas-wrap'); return [" + SCALE + ", Math.round(w.scrollLeft), Math.round(w.scrollTop), location.hash]; })()");
    await sleep(500); await roll(1); await sleep(900);
    await frame('machina-1366-2');
    await key('Escape', 'Escape', 27, 0, 900);
    const after = await ev("(() => { const w = document.querySelector('.board-canvas-wrap'); return [" + SCALE + ", Math.round(w.scrollLeft), Math.round(w.scrollTop), location.hash]; })()");
    const step = await ev(STEP);
    return [step === null && J(before) === J(after), { before, after, step }];
  });
  await run('M5 a press on a tile: a Board opens, a Page opens, a Project goes in', async () => {
    const ids = await open();
    await past();
    await press('[data-zoom-out] [data-zo-tile="board"][data-zo-name="Characters"]', 1500);
    const board = await ev('location.hash');
    await open(); // a fresh one
    const ids2 = await open();
    await past();
    await press('[data-zoom-out] [data-zo-tile="page"][data-zo-name="Chapter 2"]', 1500);
    const page = await ev('location.hash');
    await open(); await past(); await sleep(400); await roll(1); await sleep(900);
    await press('[data-zoom-out] [data-zo-tile="project"][data-zo-name="Harbour Essays"]', 1200);
    const step = await ev(STEP), tiles = await ev(TILES);
    return [board.includes(ids.chars) && page.includes(ids2.two) && step === '2' && J(tiles) === J(['board:Essay Plan']), { board, page, step, tiles }];
  });
  await run('M6 the open ground takes a press and does nothing', async () => {
    await open();
    await past(); await sleep(400); await roll(1); await sleep(900);
    const before = await ev('location.hash'), ghosts = await ev("document.querySelectorAll('[data-zo-ghost]').length"), words = await ev("Array.from(document.querySelectorAll('[data-zo-ghost]'), (g) => g.textContent).join('')");
    await press('[data-zo-ghost]', 700);
    const after = await ev('location.hash'), step = await ev(STEP);
    return [ghosts >= 2 && ghosts <= 3 && words === '' && before === after && step === '3', { ghosts, words, step }];
  });
  await run('M7 the names are large enough and stand out', async () => {
    const got = [];
    for (const [width, height, least] of [[2560, 1250, 14], [1366, 768, 12]]) {
      await open({ width, height });
      await past();
      got.push(await ev(`(() => { const lum = (c) => { const [r, g, b] = c.match(/[\\d.]+/g).map(Number).slice(0, 3).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const ground = getComputedStyle(document.querySelector('[data-zoom-out]')).backgroundColor;
        return Array.from(document.querySelectorAll('[data-zoom-out] [data-zo-label]'), (e) => { const s = getComputedStyle(e); const a = lum(s.color), b = lum(ground); return [parseFloat(s.fontSize) >= ${least}, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 7]; }); })()`));
    }
    return [got.every((g) => g.length >= 7 && g.every(([size, contrast]) => size && contrast)), got];
  });
  await run('M8 nothing in the store differs before and after', async () => {
    await open();
    const before = await ev(STORE);
    await past(); await sleep(400); await roll(1); await sleep(900); await key('Escape', 'Escape', 27, 0, 900);
    const after = await ev(STORE);
    return [before === after, { same: before === after, n: before.length }];
  });
  await run('M9 Arbor and Flux say their own words at each step', async () => {
    const got = {};
    for (const theme of ['plateau', 'flux']) {
      await open({ theme });
      await past();
      const two = await ev("document.querySelector('[data-zo-bar]')?.textContent ?? null");
      await frame(`${theme}-2560-2`);
      await sleep(400); await roll(1); await sleep(900);
      const three = await ev("document.querySelector('[data-zo-bar]')?.textContent ?? null");
      await frame(`${theme}-2560-3`);
      got[theme] = [two, three];
    }
    return [(got.plateau[0] || '').includes('4 Boards, 3 Pages') && (got.plateau[1] || '').includes('All Projects') && (got.flux[0] || '').includes('LEVEL PROJECT') && (got.flux[1] || '').includes('LEVEL ALL PROJECTS'), got];
  });
  await run('M10 the first step moves: an animation is running 100 ms after the key', async () => {
    await open();
    await roll(30); await sleep(500);
    await key('-', 'Minus', 189, 2, 100);
    const moving = await ev("document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.wz-zo')).length");
    await sleep(900);
    const after = await ev(STEP);
    return [moving > 0 && after === '2', { moving, after }];
  });
  // the move, at a third and at two thirds, and each step, in the three themes (looked at, not asserted); Arbor by night, chosen and read back
  for (const theme of ['machina', 'plateau', 'flux']) {
    try {
      await open({ theme });
      if (theme === 'plateau') { await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(900); console.log(`INFO  Arbor's room: ${await ev("document.documentElement.getAttribute('data-arbor2-room') + ' ' + document.documentElement.getAttribute('data-room')")}`); }
      await frame(`${theme}-2560-1-board`);
      await roll(30); await sleep(500); await roll(1);
      await ev("document.getAnimations().filter((a) => a.effect?.target?.closest?.('.wz-zo')).forEach((a) => { a.pause(); a.currentTime = 140; }); null"); await sleep(200); await frame(`${theme}-2560-move-1of3`);
      await ev("document.getAnimations().filter((a) => a.effect?.target?.closest?.('.wz-zo')).forEach((a) => { a.currentTime = 280; }); null"); await sleep(200); await frame(`${theme}-2560-move-2of3`);
      await ev("document.getAnimations().filter((a) => a.effect?.target?.closest?.('.wz-zo')).forEach((a) => a.finish()); null"); await sleep(900);
      await frame(`${theme}-2560-2-project`);
      await sleep(300); await roll(1); await sleep(900);
      await frame(`${theme}-2560-3-all`);
    } catch (e) { console.log(`INFO  ${theme}'s frames: ${e && e.message}`); }
  }

  const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
  console.log(`\nZOOM-OUT-LIVE-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
  if (failed) process.exitCode = 1;
});
