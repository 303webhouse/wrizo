// THE MAP'S TOOLS IN A STRIP ON ITS LEFT EDGE (MAPS; the menus, piece I, Nick's yes Dec 25, 12:41 am; Fable's notes 1:15 am and 2:02 am). The real app, a real pointer, real keys.
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   S1  a Map Board wears the strip in her order, beside the canvas and pressable; a plain Board has none
//   S2  she comes in with an empty hand: nothing lit, no pen, the side menu shut, at 1366 and at 2560
//   S3  one tool at a time: Shape brings its seven brushes; River its own column; Clear taken there stays in River; River again puts it down
//   S4  Name takes the pen up to letter along a line, Pen the plain pen, Pen again puts it down
//   S5  one Ruler: the strip's lays it, and the foot's is unseen
//   S6  New Card makes a Card; A Page opens the list of her Pages
//   S7  the die keeps chance only: no Terrain tab on a Map
//   S8  in 3D, where 3D stands the ground up (Ink and Wash), a brush lays it flat and it stands up again as she puts the tool away, her saved view untouched; 3D pressed with a brush in hand puts it down;
//       where 3D only lights the ground, it stays raised
//   S9  Rail Names off: a tip names a square on the keyboard's focus; on: each square wears its word
//   S10 where the side menu stands: beside the strip where the Pen opens it (Machina, Arbor, Flux), over it in Nomad
//   S11 the keys: Ctrl + [ to the first square, arrows along it, Enter takes one
//   S12 loaded late and come back to in one visit, with no reload: a second Map has its strip, and so has each Map she returns to
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/map-tools-strip-dec25. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-tools-strip-dec25.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-tools-strip-dec25');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const ORDER = 'land,shape,river,place,road,border,name,pen,ruler,card,page';
const tool = (t) => `[data-map-tool="${t}"]`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom } : null; })()`);
  const press = async (sel, wait = 800) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + r.w / 2), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); return true; };
  const state = () => ev(`(() => ({ tools: [...document.querySelectorAll('[data-map-tool]')].map((b) => b.dataset.mapTool).join(), lit: [...document.querySelectorAll('[data-map-tool][aria-pressed="true"]')].map((b) => b.dataset.mapTool).join(),
    column: [...document.querySelectorAll('[data-draw-tool]')].map((b) => b.dataset.drawTool).join(), pen: document.querySelector('.wz-board-ink-sheet')?.dataset.ink === 'true', menu: document.querySelector('.wz-sliver')?.dataset.open ?? null }))()`);

  const board = async (kind, { w = 1366, h = 768, land = false, theme = 'machina' } = {}) => {
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'; null"); await sleep(300);
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'ms-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [
        { id: 'ms-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, ${kind ? `boardKind: ${J(kind)}, ` : ''}updatedAt: at },
        { id: 'ms-card', kind: 'text', text: 'Varn', x: 0.6, y: 0.1, w: 0.14, h: 0.05, z: 1 },
      ] });
      W.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/ms-b'; null");
    await until("!!document.querySelector('.board-box[data-box-id=\"ms-card\"]') && !document.querySelector('.wz-splash')", 'the Board');
    await sleep(1500);
  };

  await board(null);
  const plain = await state();
  await board('map');
  await until(`!!document.querySelector(${J(tool('land'))})`, 'the strip', 8000);
  const map = await state();
  const stands = await ev(`(() => { const wrap = document.querySelector('.board-canvas-wrap')?.getBoundingClientRect(); return [...document.querySelectorAll('[data-map-tool]')].map((b) => { const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { t: b.dataset.mapTool, ok: (hit === b || b.contains(hit)) && !!wrap && r.right <= wrap.left + 1 }; }).filter((x) => !x.ok).map((x) => x.t); })()`);
  await shot('strip-1366');
  ok('S1 a Map Board wears the strip in her order, beside the canvas and pressable; a plain Board none', plain.tools === '' && map.tools === ORDER && Array.isArray(stands) && stands.length === 0, { plain: plain.tools, map: map.tools, notStanding: stands });
  await board('map', { w: 2560, h: 1250 });
  const wide = await state();
  ok('S2 she comes in with an empty hand: nothing lit, no pen, the side menu shut, at 1366 and at 2560', map.lit === '' && !map.pen && map.menu === 'false' && wide.lit === '' && !wide.pen && wide.menu === 'false', { at1366: [map.lit, map.pen, map.menu], at2560: [wide.lit, wide.pen, wide.menu] });

  await board('map');
  await press(tool('shape'), 1800);
  const shape = await state();
  await press(tool('river'), 1200);
  const river = await state();
  await press('[data-draw-tool=clear]', 900);
  const cleared = await state();
  await shot('river-clear-1366');
  await press(tool('river'), 900);
  const down = await state();
  ok('S3 one tool at a time: Shape brings its seven; River its own column; Clear stays in River; River again puts it down', shape.lit === 'shape' && shape.column === 'land,water,raise,lower,woods,marsh,clear' && river.lit === 'river' && river.column === 'river,clear' && cleared.lit === 'river' && cleared.column === 'river,clear' && down.lit === '' && down.column === '', { shape, river, cleared, down });

  const hand = () => ev("window.wrizoInkTool ? JSON.stringify(window.wrizoInkTool()) : document.querySelector('.wz-board-ink-sheet')?.dataset.form ?? null");
  await press(tool('name'), 1500);
  const name = await state(), nameHand = await hand();
  await press(tool('pen'), 1200);
  const pen = await state();
  await press(tool('pen'), 900);
  const away = await state();
  ok('S4 Name takes the pen up to letter along a line, Pen the plain pen, Pen again puts it down', name.lit === 'name' && name.pen && pen.lit === 'pen' && pen.pen && away.lit === '' && !away.pen, { name: [name.lit, name.pen, nameHand], pen: [pen.lit, pen.pen], away: [away.lit, away.pen] });

  await press(tool('ruler'), 900);
  const ruled = await state();
  const foot = await ev("(() => { const e = document.querySelector('[data-board-ruler]'); return e ? getComputedStyle(e).visibility : 'none'; })()");
  const sheet = !!(await rect('[data-ruler-sheet]'));
  await press(tool('ruler'), 900);
  ok('S5 one Ruler: the strip\'s lays it, and the foot\'s is unseen', ruled.lit === 'ruler' && sheet && foot === 'hidden', { lit: ruled.lit, sheet, foot });

  const cards = () => ev("document.querySelectorAll('.board-box').length");
  const before = await cards();
  await press(tool('card'), 1500);
  const after = await cards();
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(600);
  await press(tool('page'), 1200);
  const picker = !!(await rect('.board-sheet[role="dialog"]'));
  await shot('a-page-1366');
  ok('S6 New Card makes a Card; A Page opens the list of her Pages', after === before + 1 && picker, { before, after, picker });

  await board('map');
  await press('[data-dice-mark]', 900);
  const die = await ev("({ tray: !!document.querySelector('[data-dice-tool]'), tools: [...document.querySelectorAll('[data-dice-tool]')].map((b) => b.dataset.diceTool) })");
  ok('S7 the die keeps chance only: no Terrain tab on a Map', die.tray && !die.tools.includes('terrain'), die);

  // a land, so that the foot has 2D and 3D: kept from the strip's Land
  await board('map');
  await press(tool('land'), 1800);
  await until("!!document.querySelector('[data-terrain-keep]')", 'the five lands', 20000);
  await press('[data-terrain-keep]', 1800);
  if (await rect('[data-draw-close]')) await press('[data-draw-close]', 900);
  await until("!!document.querySelector('[data-map-view=\"3d\"]')", '2D and 3D', 20000);
  const pressed = (v) => ev(`document.querySelector('[data-map-view="${v}"]')?.getAttribute('aria-pressed')`);
  await press('[data-map-view="3d"]', 1800);
  await press(tool('shape'), 1800);
  const lit = await pressed('3d');
  await press(tool('shape'), 900);
  await press('[data-map-view="2d"]', 900);
  await press('[data-map-look-door]', 900);
  await press('[data-map-pick="ink"]', 2500);
  await press('[data-map-view="3d"]', 2500);
  const raised = await pressed('3d');
  const saved = () => ev("(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ms-b'); return (e?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.view ?? null; })()");
  await press(tool('river'), 1800);
  const flat = await pressed('2d');
  const kept = await saved();
  await shot('flat-for-the-river-1366');
  await press(tool('river'), 1800);
  const back = await pressed('3d');
  await press(tool('river'), 1800);
  await press('[data-map-view="3d"]', 1800);
  const chosen = { three: await pressed('3d'), lit: (await state()).lit };
  await press(tool('river'), 1800);
  await press('[data-map-view="2d"]', 900);   // 2D chosen while the brush holds it flat: hers to keep
  await press(tool('river'), 1800);
  chosen.two = { flat: await pressed('2d'), saved: await saved() };
  ok('S8 where 3D stands the ground up, a brush lays it flat and it stands up again as she puts it away, her saved view untouched; 3D with a brush in hand puts it down; where 3D only lights, it stays raised', lit === 'true' && raised === 'true' && flat === 'true' && kept === '3d' && back === 'true' && chosen.three === 'true' && chosen.lit === '' && chosen.two.flat === 'true' && chosen.two.saved === null, { lit, raised, flat, kept, back, chosen });

  await board('map');
  await ev("window.wrizoPrefs.set('railNames', { on: false }); null"); await sleep(600);
  await ev(`(() => { document.querySelector(${J(tool('land'))})?.focus(); return null; })()`);
  for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await sleep(500);
  const tip = await ev("({ focus: document.activeElement?.dataset?.mapTool ?? null, tip: document.querySelector('[data-ink-pop]')?.textContent ?? null, named: document.querySelector('[data-map-tools]')?.hasAttribute('data-named') })");
  await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(900);
  const words = await ev("({ named: document.querySelector('[data-map-tools]')?.hasAttribute('data-named'), words: [...document.querySelectorAll('[data-map-tool]')].map((b) => b.textContent.trim()), tips: document.querySelectorAll('[data-map-tool][data-tip]').length })");
  await shot('named-1366');
  await ev("window.wrizoPrefs.set('railNames', { on: false }); null");
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('S9 Rail Names off: a tip names a square on the keyboard\'s focus; on: each square wears its word', tip.focus === 'shape' && tip.tip === 'Shape' && !tip.named && words.named && words.tips === 0 && words.words.join('|') === 'Land|Shape|River|Place|Road|Border|Name|Pen|Ruler|New Card|A Page', { tip, words });
  // SUCCESSOR (FIX, Jan 1: the square says New Note (L137; Fable, Jan 1, 11:39)). The old line:
  //> ok('S9 Rail Names off: a tip names a square on the keyboard\'s focus; on: each square wears its word', tip.focus === 'shape' && tip.tip === 'Shape' && !tip.named && words.named && words.tips === 0 && words.words.join('|') === 'Land|Shape|River|Place|Road|Border|Name|Pen|Ruler|New Card|Page', { tip, words });
  ok('S9 Rail Names off: a tip names a square on the keyboard\'s focus; on: each square wears its word', tip.focus === 'shape' && tip.tip === 'Shape' && !tip.named && words.named && words.tips === 0 && words.words.join('|') === 'Land|Shape|River|Place|Road|Border|Name|Pen|Ruler|New Note|Page', { tip, words });

  // PARKED (MAPS, Dec 25, the menus joined: in the Board's frame a Map's left menu is its Ink; it stands beside the strip, opened by Pen, and there is no handle to open it by), verbatim:
  //>// a menu lies over the map and its tools: never under them
  //>await board('map');
  //>await press('.wz-sliver-grip', 1400);
  //>const over = await ev(`(() => { const m = document.querySelector('.wz-sliver-panel')?.getBoundingClientRect(); if (!m) return null;
  //>  const under = [...document.querySelectorAll('[data-map-tool]')].map((b) => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > m.left && x < m.right && y > m.top && y < m.bottom ? { tool: b.dataset.mapTool, menu: !!document.elementFromPoint(x, y)?.closest('.wz-sliver') } : null; }).filter(Boolean);
  //>  return { open: document.querySelector('.wz-sliver')?.getAttribute('data-open'), squares: under.length, onTop: under.filter((u) => !u.menu).map((u) => u.tool) }; })()`);
  //>await shot('menu-open-1366');
  //>ok('S10 the side menu, opened, lies over the strip: none of its squares is drawn over the menu', over && over.open === 'true' && over.squares > 0 && over.onTop.length === 0, over);
  // (MAPS) where the menu stands against the strip: in Machina, Arbor and Flux the Pen opens Ink beside it; in Nomad, whose menus are the old ones, the handle's menu lies over it
  const STAND = `(() => { const s = document.querySelector('.wz-sliver'), m = document.querySelector('.wz-sliver-panel'); if (!s || !m) return null; const r = m.getBoundingClientRect();
    const squares = [...document.querySelectorAll('[data-map-tool]')].map((b) => { const q = b.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      return { tool: b.dataset.mapTool, own: !!t && b.contains(t), menu: !!t && !!t.closest('.wz-sliver'), under: q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom }; });
    return { open: s.dataset.open, n: squares.length, under: squares.filter((x) => x.under).map((x) => x.tool), blocked: squares.filter((x) => !x.own).map((x) => x.tool), onTop: squares.filter((x) => x.under && !x.menu).map((x) => x.tool) }; })()`;
  const beside = {};
  for (const theme of ['machina', 'plateau', 'flux']) {
    await board('map', { theme });
    await press(tool('pen'), 1600); const open = await ev(STAND), pen = (await state()).pen;
    if (theme === 'machina') await shot('menu-open-1366');
    await press(tool('river'), 1600); const tooled = await state();
    await press(tool('river'), 1600); const back = await state();
    await press(tool('pen'), 1400); const shut = await state();
    beside[theme] = { open, pen, tooled: [tooled.menu, tooled.pen], back: [back.menu, back.pen], shut: [shut.menu, shut.pen] };
  }
  ok('S10b in Machina, Arbor and Flux the Pen opens Ink beside the strip, on none of its squares; a tool takes the pen and the menu, putting it down gives both back; Pen again shuts it',
    Object.values(beside).every((b) => b.open && b.open.open === 'true' && b.pen && b.open.n === 11 && b.open.under.length === 0 && b.open.blocked.length === 0 && J(b.tooled) === J(['false', false]) && J(b.back) === J(['true', true]) && J(b.shut) === J(['false', false])), beside);
  // PARKED (MAPS, Dec 25: Nomad is drawn anew and has the common doors, so its Map has no handle: the Pen opens Ink there as in the other three), verbatim:
  //>await board('map', { theme: 'nomad' });
  //>await press('.wz-sliver-grip', 1400);
  //>const over = await ev(STAND);
  //>ok('S10c in Nomad the side menu, opened, lies over the strip: none of its squares is drawn over it', !!over && over.open === 'true' && over.under.length > 0 && over.onTop.length === 0, over);
  await board('map', { theme: 'nomad' });
  await press(tool('pen'), 1800);
  // where a square and the menu meet (Nomad's words reach its edge), the point in the middle of where they meet is the menu's
  const over = await ev(`(() => { const s = document.querySelector('.wz-sliver'), m = document.querySelector('.wz-sliver-panel'); if (!s || !m) return null; const r = m.getBoundingClientRect();
    const squares = [...document.querySelectorAll('[data-map-tool]')].map((b) => { const q = b.getBoundingClientRect(), x0 = Math.max(q.left, r.left), x1 = Math.min(q.right, r.right), y0 = Math.max(q.top, r.top), y1 = Math.min(q.bottom, r.bottom);
      const meets = x1 > x0 && y1 > y0, t = meets ? document.elementFromPoint((x0 + x1) / 2, (y0 + y1) / 2) : null; return { tool: b.dataset.mapTool, wide: meets ? Math.round((x1 - x0) * 10) / 10 : 0, drawnOver: meets && !(t && t.closest('.wz-sliver')) }; });
    return { open: s.dataset.open, n: squares.length, meets: squares.filter((x) => x.wide).map((x) => x.tool + ':' + x.wide), onTop: squares.filter((x) => x.drawnOver).map((x) => x.tool) }; })()`), nomadPen = (await state()).pen;
  await shot('nomad-ink-1366');
  await press(tool('pen'), 1400);
  const nomadShut = await state();
  ok('S10c in Nomad drawn anew the Pen opens Ink as in the other three: no square of the strip is drawn over the menu, and Pen again shuts it', !!over && over.open === 'true' && over.n === 11 && over.onTop.length === 0 && nomadPen && !nomadShut.pen && nomadShut.menu === 'false', { over, nomadPen, shut: [nomadShut.menu, nomadShut.pen] });
  // (MAPS, Dec 25; Fable, 11:45: a piece that is loaded late is come to, left and come back to in one visit, with no reload. The second Map of a visit stood with no strip until c47a0ed7e)
  await board('map');
  await ev(`(() => { const at = '2026-04-01T00:00:00.000Z'; window.wrizoCreateJournalPage({ id: 'ms-c', text: 'The Other Shore', pageType: 'board', source: 'page', origin: null, createdAt: at, boxes: [
      { id: 'ms-meta-c', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at }, { id: 'ms-card-c', kind: 'text', text: 'Hollin', x: 0.6, y: 0.1, w: 0.14, h: 0.05, z: 1 } ] });
    window.wrizoFlushNow(); return null; })()`);
  const visit = async (id, card) => {
    await ev("location.hash = '#/'; null"); await sleep(900);
    await ev(`location.hash = ${J(`#/page/${id}`)}; null`);
    await until(`!!document.querySelector('.board-box[data-box-id="${card}"]')`, 'the Map again'); await sleep(1800);
    return ev(`[...document.querySelectorAll('[data-map-tool]')].filter((b) => { const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 0 && !!hit && b.contains(hit); }).length`);
  };
  const visits = [await visit('ms-c', 'ms-card-c'), await visit('ms-b', 'ms-card'), await visit('ms-c', 'ms-card-c')];
  await shot('second-map-1366');
  ok('S12 in one visit a second Map has its strip, and so has each Map she comes back to: eleven squares that take a press, with no reload', J(visits) === J([11, 11, 11]), { visits });
  // the keys, as on a Board (Fable, Dec 25, 4:00 am: Ctrl + [ puts her on the strip's first square, the arrows move, Enter presses)
  await board('map');
  const key = async (key, code, vk, { modifiers = 0, text } = {}) => { await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, modifiers, text }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(300); };
  const on = () => ev('document.activeElement?.dataset?.mapTool ?? null');
  await key('[', 'BracketLeft', 219, { modifiers: 2 }); const first = await on();
  await key('ArrowDown', 'ArrowDown', 40); const second = await on();
  await key('ArrowUp', 'ArrowUp', 38); await key('ArrowUp', 'ArrowUp', 38); const round = await on();
  await key('ArrowDown', 'ArrowDown', 40); await key('ArrowDown', 'ArrowDown', 40);
  await key('Enter', 'Enter', 13, { text: '\r' }); await sleep(1200); const taken = await state();
  ok('S11 Ctrl + [ puts her on the first square, the arrows move along the strip and round it, Enter takes the one she is on', first === 'land' && second === 'shape' && round === 'page' && taken.lit === 'shape' && taken.column.split(',').length === 7, { first, second, round, taken });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
// PARKED (MAPS, Dec 25: S12 is one more), verbatim:
//>console.log(fails || checks.length !== 12 ? `\nMAP-TOOLS-STRIP-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-TOOLS-STRIP-DEC25 VERIFY: PASS (${checks.length} checks)`);
//>process.exit(fails || checks.length !== 12 ? 1 : 0);
console.log(fails || checks.length !== 13 ? `\nMAP-TOOLS-STRIP-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-TOOLS-STRIP-DEC25 VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || checks.length !== 13 ? 1 : 0);
