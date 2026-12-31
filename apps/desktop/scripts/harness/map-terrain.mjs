// RANDOMIZE TERRAIN ON A MAP BOARD (TUTOR-B; terrain-build-brief-dec23.md, part A). The real app, a real pointer.
//   T1  an empty Map offers Randomize Terrain first, in the offers' own row; a plain Board does not (Fable, Dec 23, 8:05 pm)
//   T2  pressed: five lands, one of each shape, the first on the sheet, and nothing saved
//   T3  pointing at another tries it on and leaving puts the first back; pressing makes it the one; still nothing saved
//   T4  Randomize brings five others, the arrow the five before
//   T5b Keep saves exactly the land shown, the tray and the door go, and one Undo takes it back
//   T6  the tray stands within the Board's window at 1366, clear of an open side menu, and in the middle when the menu is shut
//   T7  the small lands take the sheet's tone
//   T10 Keep puts the eleven in her hand, and Undo of the first land puts them away again
//   T9  the five small lands are drawn in the look in force: Flux's, Arbor's and Nomad's pictures in their themes (Fable, Dec 24, 12:40 am)
//   T8b once a land is kept the offers are gone, the eleven stand, and the dice tray's Terrain tab is the way back to them and to the five
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/map-terrain. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-terrain.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-terrain');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom } : null; })()`);
  const press = async (sel, wait = 700) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + r.w / 2), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); return true; };
  const point = async (sel) => { const r = await rect(sel); if (!r) return false; await app.mouseMove(Math.round(r.l + r.w / 2), Math.round(r.t + r.h / 2)); await sleep(700); return true; };
  // what the sheet shows: a few hundred of its pixels, as one string
  const state = () => ev(`(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'mt-b'); const meta = (e?.boxes ?? []).find((b) => b.kind === 'board-meta');
    const c = document.querySelector('.board-canvas > [data-map-land]'); let seen = '';
    // every 97th pixel as it is: a dark page's colours are close together, so none is rounded off
    if (c && c.width) { const g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < g.length; i += 4 * 97) seen += g[i].toString(16); }
    return { door: !!document.querySelector('[data-beginning=terrain]'), offers: [...document.querySelectorAll('.wz-beginnings [data-beginning]')].map((b) => b.dataset.beginning), tray: !!document.querySelector('[data-terrain-tray]'), lands: [...document.querySelectorAll('[data-terrain-land]')].map((b) => [b.dataset.terrainLand, b.getAttribute('aria-pressed')]), tag: document.querySelector('[data-terrain-tag]')?.textContent ?? null, stored: meta?.land?.held ?? null, sheet: seen }; })()`);
  const board = async (kind, theme) => {
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(300);
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    if (theme) await ev(`localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'mt-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [
        { id: 'mt-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, ${kind ? `boardKind: ${J(kind)}, ` : ''}updatedAt: at },
      ] });
      W.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/mt-b'; null");
    // no Card: the offers stand on an empty Board only
    await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board');
    await sleep(1500);
  };

  await board(null);
  const plain = await state();
  await board('map');
  await until("!!document.querySelector('[data-beginning=terrain]')", 'the door', 8000);
  const empty = await state();
  await shot('door-1366');
  // PARKED (TUTOR-B, Dec 23: Draw Terrain takes the second place, as the brief and Fable's 8:05 pm say, so an empty Map offers five):
  // ok('T1 an empty Map offers Randomize Terrain first in the offers\' row, a plain Board none', !plain.door && empty.door && empty.offers[0] === 'terrain' && empty.offers.length === 4 && !empty.tray && empty.stored === null, { plain: plain.offers, empty: empty.offers });
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>ok('T1b an empty Map offers Randomize Terrain first and Draw Terrain second in the offers\' row, a plain Board neither', !plain.door && empty.door && empty.offers[0] === 'terrain' && empty.offers[1] === 'draw' && empty.offers.length === 5 && !plain.offers.includes('draw') && !empty.tray && empty.stored === null, { plain: plain.offers, empty: empty.offers });
  ok('T1c an empty Map offers Randomize Terrain and Draw Terrain and nothing else, a plain Board neither', !plain.door && empty.door && empty.offers.join() === 'terrain,draw' && !plain.offers.includes('draw') && !empty.tray && empty.stored === null, { plain: plain.offers, empty: empty.offers });

  await press('[data-beginning=terrain]', 1500);
  const five = await state();
  await shot('five-1366');
  const SHAPES = 'coast,island,islands,inlandSea,headland';
  ok('T2 five lands, one of each shape, the first on the sheet, nothing saved', five.tray && !five.offers.length && five.lands.map((l) => l[0]).join() === SHAPES && five.lands[0][1] === 'true' && five.sheet.length > 100 && five.stored === null && five.tag === 'Random', { ...five, sheet: five.sheet.length });

  await point('[data-terrain-land="islands"]');
  const tried = await state();
  await app.mouseMove(700, 120); await sleep(800);
  const left = await state();
  await press('[data-terrain-land="island"]');
  await app.mouseMove(700, 120); await sleep(800);
  const picked = await state();
  ok('T3 pointing tries, leaving puts back, pressing picks; nothing saved', tried.sheet !== five.sheet && left.sheet === five.sheet && picked.sheet !== five.sheet && picked.lands[1][1] === 'true' && picked.stored === null, { tried: tried.sheet !== five.sheet, back: left.sheet === five.sheet, picked: picked.lands, stored: picked.stored });

  await press('[data-terrain-more]', 1500); await app.mouseMove(700, 120); await sleep(600);
  const more = await state();
  await press('[data-terrain-back]', 1500); await app.mouseMove(700, 120); await sleep(600);
  const back = await state();
  ok('T4 Randomize brings five others, the arrow the five before', more.sheet !== picked.sheet && more.lands[0][1] === 'true' && back.sheet === picked.sheet && back.lands[1][1] === 'true' && back.stored === null, { more: more.sheet !== picked.sheet, back: back.sheet === picked.sheet, lands: back.lands });

  const tone = await ev(`(() => { const c = document.querySelector('[data-terrain-land] canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 13) { sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; n += 1; } return sum / n; })()`);
  ok('T7 the small lands take the sheet\'s tone', tone < 0.3, { tone });
  const shown = back.sheet;
  await press('[data-terrain-keep]', 600);
  await until("((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'mt-b')?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.held || '').length > 100", 'kept', 8000);
  await sleep(900);
  // Keep brings the eleven, and the Board gives their column room, so the sheet is drawn again, narrower, while they stand (the brief, part D)
  const kept = await state();
  await shot('kept-1366');
  {
    const narrow = await ev("document.querySelector('.board-canvas > [data-map-land]')?.width ?? 0");
    await press('[data-draw-close]', 900);
    const wide = await state();
    console.log(`INFO  the sheet with the eleven out ${narrow} wide, put away ${await ev("document.querySelector('.board-canvas > [data-map-land]')?.width ?? 0")}; its pixels then the ones shown: ${wide.sheet === shown}`);
  }
  const undid = await ev(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Undo' && x.getBoundingClientRect().width); if (!b) return false; b.click(); return true; })()`);
  await sleep(1500);
  const undone = await state();
  // SUCCESSOR (TUTOR-B, Dec 24; Fable, 4:13 am: "give T5 a successor that reads the kept land and not its pixels"): the eleven open beside the sheet now, and it is drawn again, narrower. The old line, verbatim:
  // PARKED: ok('T5 Keep saves the land shown; the tray goes; one Undo takes it back, and the offers return', (kept.stored || '').length > 100 && kept.sheet === shown && !kept.tray && undid && undone.stored === '' && undone.offers[0] === 'terrain', { kept: (kept.stored || '').length, same: kept.sheet === shown, tray: kept.tray, undid, after: undone.stored });
  // one of each shape stands in the five, so the kept land's shape names which of them she picked
  const picked_ = (back.lands.find((l) => l[1] === 'true') ?? [])[0], keptShape = (() => { try { return JSON.parse(kept.stored).shape; } catch { return null; } })();
  ok('T5b Keep saves the land she picked; the tray goes; one Undo takes it back, and the offers return', (kept.stored || '').length > 100 && !!picked_ && keptShape === picked_ && !kept.tray && undid && undone.stored === '' && undone.offers[0] === 'terrain', { kept: (kept.stored || '').length, picked: picked_, keptShape, tray: kept.tray, undid, after: undone.stored });

  // a land is kept (again): nothing is offered over it, the eleven brushes stand, and the dice tray's Terrain tab is the way back to them
  await press('[data-beginning=terrain]', 1500); await press('[data-terrain-keep]', 1500);
  const offersOverKept = (await state()).offers;
  const afterKeep = await ev("document.querySelectorAll('[data-draw-tool]').length");
  await press('[data-draw-close]', 900);
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-dice-mark]', 900);
  //>const tab = await rect('[data-dice-tool="terrain"]');
  //>await press('[data-dice-tool="terrain"]', 1800);
  //>const eleven = await ev("document.querySelectorAll('[data-draw-tool]').length");
  const tab = await rect('[data-map-tool="shape"]');   // the die keeps chance only: the strip's Shape is the way to the brushes
  await press('[data-map-tool="shape"]', 1800);
  const seven = await ev("document.querySelectorAll('[data-draw-tool]').length");
  await press('[data-draw-random]', 1500);
  const again = await state();
  // SUPERSEDED (Fable's brief, part D: "After Keep on a random land the same eleven stand where the five lands stood"): the tab brought the five straight back. Parked verbatim:
  // ok('T8 the dice tray\'s Terrain tab brings the five back, and nothing is offered over a land', !!tab && again.tray && again.lands.length === 5 && !kept.offers.length && !offersOverKept.length, { tab: !!tab, tray: again.tray, offersOverKept });
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>ok('T8b after Keep the eleven stand; the Terrain tab brings them back and their Randomize Terrain the five; nothing is offered over a land', afterKeep === 11 && !!tab && eleven === 11 && again.tray && again.lands.length === 5 && !kept.offers.length && !offersOverKept.length, { afterKeep, tab: !!tab, eleven, tray: again.tray, offersOverKept });
  ok('T8c after Keep the seven shape brushes stand; the strip\'s Shape brings them back and their Randomize Terrain the five; nothing is offered over a land', afterKeep === 7 && !!tab && seven === 7 && again.tray && again.lands.length === 5 && !kept.offers.length && !offersOverKept.length, { afterKeep, tab: !!tab, seven, tray: again.tray, offersOverKept });
  await press('[data-terrain-close]', 600);

  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-dice-mark]', 900); await press('[data-dice-tool="terrain"]', 1500); await press('[data-draw-random]', 1500);
  // PARKED (MAPS, Dec 25, the menus joined: in the Board's frame a Map's left menu is its Ink, which shuts as Land is taken; the menu that can stand beside the five is the right one), verbatim:
  //>await press('.wz-sliver-grip', 900);   // the Map's menu is shut when she comes in now: opened, so "clear of an open side menu" is asked of a real one
  //>const tray = await rect('[data-terrain-tray]'), wrap = await rect('.board-canvas-wrap');
  //>const menu = await rect('.wz-drawer-slide--left'), first = await rect('[data-terrain-land="coast"]'), tag = await rect('[data-terrain-tag]');
  //>ok('T6 the tray stands within the Board\'s window at 1366, clear of an open side menu', !!tray && !!wrap && !!first && !!tag && (!menu || (tray.l >= menu.r - 1 && first.l >= menu.r - 1 && tag.l >= menu.r - 1)) && tray.l >= wrap.l - 1 && tray.r <= wrap.r + 1 && tray.t >= wrap.t - 1 && tray.b <= wrap.b + 1, { tray, wrap, menu, first });
  //>await ev("(() => { const m = document.querySelector('.wz-drawer-slide--left'); m?.parentElement?.setAttribute('data-open', 'false'); return null; })()");
  //>await sleep(900);   // the tray takes the middle by itself as the menu goes (useClearOfMenus, Fable, Dec 24): a press sent at once landed where More had been, on the ×
  //>await press('[data-terrain-more]', 1500);
  //>const middle = await rect('[data-terrain-tray]'), board_ = await rect('.board-canvas-wrap');
  //>ok('T6b with the menu shut the tray stands in the middle of the Board', !!middle && !!board_ && Math.abs((middle.l + middle.r) / 2 - (board_.l + board_.r) / 2) <= 6 && middle.w < board_.w - 100, { middle, board: board_ });
  await press('[data-map-tool="land"]', 1500);
  await press('[data-board-edge="bring"]', 1500);
  const tray = await rect('[data-terrain-tray]'), wrap = await rect('.board-canvas-wrap');
  const menu = await rect('.wz-tutor-panel[data-open="true"]'), first = await rect('[data-terrain-land="coast"]'), tag = await rect('[data-terrain-tag]');
  ok('T6c the tray stands within the Board\'s window at 1366, clear of an open side menu (the right one)', !!tray && !!wrap && !!menu && !!first && !!tag && tray.r <= menu.l + 1 && first.r <= menu.l + 1 && tag.r <= menu.l + 1 && tray.l >= wrap.l - 1 && tray.t >= wrap.t - 1 && tray.b <= wrap.b + 1, { tray, wrap, menu, first });
  await press('[data-board-edge="bring"]', 1200);
  await press('[data-terrain-more]', 1500);
  const middle = await rect('[data-terrain-tray]'), board_ = await rect('.board-canvas-wrap');
  ok('T6d with the menu shut the tray stands in the middle of the Board', !!middle && !!board_ && Math.abs((middle.l + middle.r) / 2 - (board_.l + board_.r) / 2) <= 6 && middle.w < board_.w - 100, { middle, board: board_ });
  // the brushes still in her hand: the first land taken back takes them with it
  await board('map');
  await press('[data-beginning=terrain]', 1500); await press('[data-terrain-keep]', 1800);
  const inHand = await ev("document.querySelectorAll('[data-draw-tool]').length");
  await ev(`(() => { [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Undo' && x.getBoundingClientRect().width)?.click(); return null; })()`);
  await sleep(1500);
  const bare = await state(), stood = await ev("document.querySelectorAll('[data-draw-tool]').length");
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>ok('T10 Keep puts the eleven in her hand; Undo of that first land puts them away and offers the two doors again', inHand === 11 && stood === 0 && bare.stored === '' && bare.offers[0] === 'terrain' && bare.offers[1] === 'draw', { inHand, stood, stored: bare.stored.length, offers: bare.offers });
  ok('T10c Keep puts the seven shape brushes in her hand; Undo of that first land puts them away and offers the two doors again', inHand === 7 && stood === 0 && bare.stored === '' && bare.offers.join() === 'terrain,draw', { inHand, stood, stored: bare.stored.length, offers: bare.offers });

  const looks = {};
  for (const [theme, look] of [['flux', 'flux'], ['plateau', 'arbor'], ['nomad', 'sand']]) {
    await board('map', theme);
    // Arbor's room is chosen and read back, so no check depends on the hour it runs
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    // the door is clicked as it stands: Nomad's open menu lies over the offers' first door at 1366, and the real press is T1b and T2's own
    await ev("document.querySelector('[data-beginning=terrain]')?.click(); null");
    await until(`[...document.querySelectorAll('[data-terrain-small]')].filter((c) => c.dataset.of === ${J(look)}).length === 5`, `five small ${look}`, 40000);
    await shot(`small-${look}`);
    looks[look] = await ev(`({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-room'), of: [...document.querySelectorAll('[data-terrain-small]')].map((c) => c.dataset.of || '') })`);
  }
  ok('T9 the five small lands are drawn in the look in force, in Flux, Arbor and Nomad', ['flux', 'arbor', 'sand'].every((l) => looks[l].of.length === 5 && looks[l].of.every((o) => o === l)) && looks.arbor.room === 'dark', looks);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-TERRAIN VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-TERRAIN VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
