// STAR CHARTS AND TOWNS ON A MAP BOARD (MAPS; Fable, Dec 24, 1:59 pm: "beside the lands in Randomize Terrain; saved the way a land is"). The real app, a real pointer.
//   B1  Randomize Terrain offers Land, Star Chart and Town; a star chart's five stand, one of each shape, the first on the sheet, nothing saved
//   B2  Town brings five towns, and the arrow brings the star charts back with Star Chart pressed
//   B3  Keep saves the chart shown with its kind at the head; no brushes come with it, no 2D or 3D stands over it, Look does; one Undo takes it back and the offers return
//   B4  kept again, it is the same after a reload; the dice tray's Terrain tab brings the tray back at Star Chart, not the brushes
//   B5  a kept town in Flux, Arbor and Nomad: its picture comes from the worker, in the look in force
//   B6  the tray at 2560 and at 1366 stands within the Board's window
//   B7  at 2560 the picture reaches the sheet's right edge: no scroll bar down its side, and the wheel still scrolls the Board
// RED on the tree without the build (there is no kind to press). Frames go to $RUNNER_TEMP/suite/map-scenes. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-scenes-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-scenes');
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
  const state = () => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'sc-b'); const meta = (e?.boxes ?? []).find((b) => b.kind === 'board-meta');
    const c = document.querySelector('.board-canvas > [data-map-land]'); let seen = 0;
    if (c && c.width) { const g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < g.length; i += 4 * 97) set.add((g[i] << 16) | (g[i + 1] << 8) | g[i + 2]); seen = set.size; }
    return { tray: !!document.querySelector('[data-terrain-tray]'), offers: [...document.querySelectorAll('.wz-beginnings [data-beginning]')].map((b) => b.dataset.beginning),
      kinds: [...document.querySelectorAll('[data-terrain-kind]')].map((b) => [b.dataset.terrainKind, b.getAttribute('aria-pressed'), b.getAttribute('aria-label')]),
      lands: [...document.querySelectorAll('[data-terrain-land]')].map((b) => [b.dataset.terrainLand, b.getAttribute('aria-pressed')]),
      brushes: document.querySelectorAll('[data-draw-tool]').length, views: document.querySelectorAll('[data-map-view]').length, look: !!document.querySelector('[data-map-look-door]'),
      stored: meta?.land?.held ?? null, seen }; })()`);
  const board = async (theme, width = 1366, height = 768) => {
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(300);
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','9999'); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','9999'); null`);
    if (theme) await ev(`localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'sc-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [
        { id: 'sc-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at },
      ] });
      W.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/sc-b'; null");
    await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board');
    await sleep(1500);
  };
  const kept = () => until("((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'sc-b')?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.held || '').length > 100", 'kept', 8000);
  const undo = () => ev(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Undo' && x.getBoundingClientRect().width); if (!b) return false; b.click(); return true; })()`);
  const STARS = 'cluster,arm,rift,chain,ring', TOWNS = 'harbor,river,crossroads,hill,castle';

  await board(null);
  await press('[data-beginning=terrain]', 1500);
  await press('[data-terrain-kind=stars]', 2000);
  const five = await state();
  await shot('stars-five-1366');
  ok('B1 Land, Star Chart and Town are offered; five star charts, one of each shape, the first on the sheet, nothing saved',
    five.tray && five.kinds.map((k) => k[0]).join() === 'land,stars,town' && five.kinds[1][1] === 'true' && five.kinds.every((k) => !!k[2])
    && five.lands.map((l) => l[0]).join() === STARS && five.lands[0][1] === 'true' && five.seen > 3 && five.stored === null, five);

  await press('[data-terrain-kind=town]', 2000);
  const towns = await state();
  await shot('towns-five-1366');
  await press('[data-terrain-back]', 1500);
  const back = await state();
  ok('B2 Town brings five towns; the arrow brings the star charts back, Star Chart pressed', towns.lands.map((l) => l[0]).join() === TOWNS && back.lands.map((l) => l[0]).join() === STARS && back.kinds[1][1] === 'true' && towns.stored === null, { towns: towns.lands, back: back.lands, kinds: back.kinds });

  await press('[data-terrain-keep]', 600);
  await kept(); await sleep(1200);
  const held = await state();
  await shot('stars-kept-1366');
  const undid = await undo(); await sleep(1500);
  const undone = await state();
  ok('B3 Keep saves the chart with its kind at the head; no brushes, no 2D or 3D, Look stands; one Undo takes it back and the offers return',
    (held.stored || '').startsWith('{"v":1,"kind":"stars","shape":"cluster"') && !held.tray && held.brushes === 0 && held.views === 0 && held.look && held.seen > 3 && undid && undone.stored === '' && undone.offers[0] === 'terrain',
    { held: (held.stored || '').slice(0, 40), tray: held.tray, brushes: held.brushes, views: held.views, look: held.look, undid, undone: undone.stored, offers: undone.offers });

  await press('[data-beginning=terrain]', 1500);
  await press('[data-terrain-kind=stars]', 2000);
  await press('[data-terrain-keep]', 600);
  await kept(); await sleep(1200);
  const before = await state();
  await app.reload();
  await until("!!document.querySelector('.board-canvas > [data-map-land]') && !document.querySelector('.wz-splash')", 'the land again', 45000);
  await sleep(2000);
  const after = await state();
  // PARKED (MAPS, Dec 25, the Map's strip: the die keeps chance only, and the strip's Land opens the tray; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-dice-mark]', 900);
  //>await press('[data-dice-tool="terrain"]', 2500);
  //>const again = await state();
  //>ok('B4 the same after a reload; the dice tray\'s Terrain tab brings the tray back at Star Chart, not the brushes',
  //>before.stored === after.stored && after.seen > 3 && again.tray && again.brushes === 0 && again.kinds[1]?.[1] === 'true' && again.lands.map((l) => l[0]).join() === STARS,
  //>{ same: before.stored === after.stored, seen: after.seen, again: { tray: again.tray, brushes: again.brushes, kinds: again.kinds, lands: again.lands } });
  await press('[data-map-tool="land"]', 2500);
  const again = await state();
  ok('B4 the same after a reload; the strip\'s Land brings the tray back at Star Chart, not the brushes',
    before.stored === after.stored && after.seen > 3 && again.tray && again.brushes === 0 && again.kinds[1]?.[1] === 'true' && again.lands.map((l) => l[0]).join() === STARS,
    { same: before.stored === after.stored, seen: after.seen, again: { tray: again.tray, brushes: again.brushes, kinds: again.kinds, lands: again.lands } });
  await press('[data-terrain-close]', 600);

  const looks = {};
  for (const [theme, look] of [['flux', 'flux'], ['plateau', 'arbor'], ['nomad', 'sand']]) {
    await board(theme);
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    await ev("document.querySelector('[data-beginning=terrain]')?.click(); null");
    await sleep(1200);
    await ev("document.querySelector('[data-terrain-kind=town]')?.click(); null");
    await sleep(2500);
    await ev("document.querySelector('[data-terrain-keep]')?.click(); null");
    await kept();
    const shown = await until(`!!document.querySelector('.board-canvas canvas[data-map-look=${look}][data-shown]:not([data-plain])')`, `the ${look} town`, 40000);
    await sleep(900);
    await shot(`town-${look}`);
    const s = await state();
    looks[look] = { shown, views: s.views, brushes: s.brushes, head: (s.stored || '').slice(0, 30) };
  }
  ok('B5 a kept town in Flux, Arbor and Nomad is drawn by the worker in that look, with no brushes and no 2D or 3D',
    ['flux', 'arbor', 'sand'].every((l) => looks[l].shown && looks[l].views === 0 && looks[l].brushes === 0 && looks[l].head.startsWith('{"v":1,"kind":"town"')), looks);

  const fits = {};
  for (const [width, height] of [[2560, 1250], [1366, 768]]) {
    await board(null, width, height);
    await press('[data-beginning=terrain]', 1500);
    await press('[data-terrain-kind=town]', 2000);
    await shot(`tray-${width}`);
    const tray = await rect('[data-terrain-tray]'), wrap = await rect('.board-canvas-wrap'), kind = await rect('[data-terrain-kind=town]');
    fits[width] = !!tray && !!wrap && !!kind && tray.l >= wrap.l - 1 && tray.r <= wrap.r + 1 && tray.b <= wrap.b + 1 && kind.r <= tray.r + 1;
  }
  ok('B6 the tray with its three kinds stands within the Board\'s window at 2560 and at 1366', fits[2560] && fits[1366], fits);

  await board(null, 2560, 1250);
  await press('[data-beginning=terrain]', 1500);
  await press('[data-terrain-kind=town]', 2000);
  await press('[data-terrain-keep]', 600);
  await kept(); await sleep(1500);
  const edge = () => ev(`(() => { const w = document.querySelector('.board-canvas-wrap'), c = w?.querySelector('.board-canvas'); if (!c) return null; const s = getComputedStyle(w);
    return { bar: Math.round(w.offsetWidth - w.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth)), canvas: Math.round(c.getBoundingClientRect().width), inner: w.clientWidth, tall: w.scrollHeight - w.clientHeight, at: w.scrollTop }; })()`);
  const top = await edge();
  const w = await rect('.board-canvas-wrap');
  if (w) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(w.r - 300), y: Math.round(w.t + w.h / 2), deltaX: 0, deltaY: 160 });
  await sleep(900);
  const down = await edge();
  await shot('edge-2560');
  ok('B7 at 2560 the picture reaches the sheet\'s right edge: no scroll bar down its side, and the wheel still scrolls the Board',
    !!top && top.bar === 0 && top.canvas >= top.inner - 1 && top.tall > 0 && !!down && down.at > top.at, { top, down });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-SCENES VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-SCENES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
