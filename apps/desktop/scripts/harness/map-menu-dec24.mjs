// A MAP THAT HOLDS HER WORK OPENS CLEAR OF THE MENU (MAPS; Fable, Dec 24, 8:09 am: "at 1366 a Map that already holds a land opens with the Ink menu over its left third, over her names ... under 1600 wide a Map
// that holds a land or a place opens with the left menu shut, its handle in sight. Wide screens as they are").
//   O1  at 1366 a Map with a land opens with the menu shut, its handle in sight and marked with her pen
//   O2  at 1366 a Map with a place and no land opens shut too
//   O3  at 1366 an empty Map opens on Ink, as before
//   O4  at 2560 a Map with a land opens with the menu out, as before
// SHE COMES IN WITH AN EMPTY HAND on a Map that holds her work (Fable, Dec 24, 11:29 pm: "a press on Varn puts a dot on Varn ... she comes in with the pen down; it is one press away. A new, empty Map
// opens with the pen, as before"). O1's words "marked with her pen" are out of date: parked below, with O1b beside it.
//   E1  at 1366 a press on her place opens its Card and puts no dot on it
//   E2  an empty Map comes in with the pen in hand, and so does a Map she has only drawn on
//   E3  at 2560 she comes in with an empty hand, the menu out, and one press on Ink takes the pen up
// Frames go to $RUNNER_TEMP/suite/map-menu. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-menu-dec24.mjs
// Verdict: `MAP-MENU-DEC24 VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-menu');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const TOWN = { id: 'town', kind: 'text', text: 'Saltmarsh Quay', x: 0.4, y: 0.2, w: 0.12, h: 0.05, z: 1, cardKind: 'studio-place', fields: { size: 'town' }, updatedAt: AT };
const LINE = { points: [{ x: 0.2, y: 0.3 }, { x: 0.25, y: 0.33 }, { x: 0.3, y: 0.3 }] };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await app.reload(); await up();
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    for (const [id, boxes, strokes] of [['mn-land', [${J(META)}]], ['mn-place', [${J(META)}, ${J(TOWN)}]], ['mn-empty', [${J(META)}]], ['mn-both', [${J(META)}, ${J(TOWN)}]], ['mn-drawn', [${J(META)}], [${J(LINE)}]]]) window.wrizoCreateJournalPage({ id, pageType: 'board', text: id, boxes, ...(strokes ? { strokes } : {}), projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' });
    return true; })()`);
  const land5 = async (id) => {
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await up(); await soft("typeof window.wrizoKeepLand === 'function'");
    await ev("window.wrizoKeepLand('coast', 5)");
    await soft(`(() => { window.wrizoFlushNow(); return !!JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === '${id}').boxes.find((b) => b.kind === 'board-meta')?.land; })()`, 12000);
  };
  await land5('mn-land');
  await land5('mn-both');
  const pen = () => ev("document.querySelector('.wz-board-ink-sheet')?.dataset.ink ?? null");
  const press = async (sel) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(900); return true; };

  const open = async (id) => {
    await ev("history.replaceState(null, '', '/?reorg=1#/'); null"); await app.reload(); await up();
    await ev(`window.location.hash = '#/page/${id}'; null`); await soft("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver')"); await sleep(1500);
    // PARKED, NOT DELETED (NOMAD, Dec 25: a Map is a Board, whose ways in are its squares; no handle stands there). It stood as
    //> const seen = await ev("(() => { const s = document.querySelector('.wz-sliver'), g = s?.querySelector('.wz-sliver-grip'), r = g?.getBoundingClientRect(); const hit = r && r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null; return s ? { open: s.dataset.open, handle: !!hit && (hit === g || g.contains(hit)), pen: !!s.querySelector('.wz-sliver-grip-mark[data-instrument=\"ink\"]') } : null; })()");
    // PARKED (MAPS, Dec 25: it reads the strip's Pen and whether the pen is in her hand too), verbatim:
    //>const seen = await ev("(() => { const s = document.querySelector('.wz-sliver'), g = s?.querySelector('.wz-sliver-grip'), r = g?.getBoundingClientRect(); const hit = r && r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null; return s ? { open: s.dataset.open, handle: !!hit && (hit === g || g.contains(hit)), pen: !!s.querySelector('.wz-sliver-grip-mark[data-instrument=\"ink\"]') } : null; })()");
    // HANDLE IS THE HANDLE AGAIN (NOMAD, Dec 25): joined, the word read the Back's square, which does stand, and O1c, O2b, O3c and O4c ask that no handle does. The square has its own check (board-frame-dec25 B1).
    // BOTH (POLISH, Dec 25: MAPS reads the Pen and the pen in her hand; NOMAD reads the square that stands where the handle did). Both lines above them are parked.
    const seen = await ev("(() => { const s = document.querySelector('.wz-sliver'), g = s?.querySelector('.wz-sliver-grip'), r = g?.getBoundingClientRect(); const hit = r && r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null; const p = document.querySelector('[data-map-tool=pen]'), q = p?.getBoundingClientRect(), t = q && q.width ? document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) : null; return s ? { square: !!t && p.contains(t), inHand: document.querySelector('.wz-board-ink-sheet')?.dataset.ink === 'true', open: s.dataset.open, handle: !!hit && (hit === g || g.contains(hit)), pen: !!s.querySelector('.wz-sliver-grip-mark[data-instrument=\"ink\"]') } : null; })()");
    fs.writeFileSync(path.join(OUT, `${id}-${await ev('window.innerWidth')}.png`), Buffer.from(await app.screenshot(), 'base64'));
    return seen;
  };

  const land = await open('mn-land');
  // PARKED (Dec 24, 11:29 pm: she comes in with an empty hand on a Map that holds her work), verbatim:
  //>ok('O1 at 1366 a Map with a land opens with the menu shut, its handle in sight and marked with her pen', land?.open === 'false' && land.handle && land.pen, J(land));
  // PARKED (MAPS, Dec 25, the menus joined: a Board in Machina has no handle now; the way to her Ink is the strip's Pen), verbatim:
  //>ok('O1b at 1366 a Map with a land opens with the menu shut, its handle in sight, and no pen in her hand', land?.open === 'false' && land.handle && !land.pen, J(land));
  ok('O1c at 1366 a Map with a land opens with the menu shut, no handle, the strip\'s Pen in sight and no pen in her hand', land?.open === 'false' && !land.handle && land.square && !land.inHand, J(land));
  const place = await open('mn-place');
  // PARKED (MAPS, Dec 25, the menus joined: a Board in Machina has no handle now; the way to her Ink is the strip's Pen), verbatim:
  //>ok('O2 at 1366 a Map with a place and no land opens shut too', place?.open === 'false' && place.handle, J(place));
  ok('O2b at 1366 a Map with a place and no land opens shut too', place?.open === 'false' && !place.handle && place.square, J(place));
  const empty = await open('mn-empty');
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>ok('O3 at 1366 an empty Map opens on Ink, as before', empty?.open === 'true', J(empty));
  // PARKED (MAPS, Dec 25, the menus joined: a Board in Machina has no handle now; the way to her Ink is the strip's Pen), verbatim:
  //>ok('O3b at 1366 an empty Map opens shut too, its handle in sight and no pen in her hand', empty?.open === 'false' && empty.handle && !empty.pen, J(empty));
  ok('O3c at 1366 an empty Map opens shut too, the strip\'s Pen in sight and no pen in her hand', empty?.open === 'false' && !empty.handle && empty.square && !empty.inHand, J(empty));
  const bare = await pen();
  await open('mn-drawn');
  const drawn = await pen();
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>ok('E2 an empty Map comes in with the pen in hand, and so does a Map she has only drawn on', bare === 'true' && drawn === 'true', J({ empty: bare, drawn }));
  ok('E2b an empty Map comes in with the pen away, and so does a Map she has only drawn on', bare !== 'true' && drawn !== 'true', J({ empty: bare, drawn }));
  await open('mn-both');
  const came = await pen();
  const hit = await press('.board-box[data-box-id="town"] .wz-place-sign');
  const after = await ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'mn-both'); return { selected: document.querySelector('.board-box[data-box-id=\"town\"]')?.dataset.selected ?? null, dots: (e.strokes ?? []).length }; })()");
  fs.writeFileSync(path.join(OUT, `mn-both-pressed-${await ev('window.innerWidth')}.png`), Buffer.from(await app.screenshot(), 'base64'));
  ok('E1 at 1366 a press on her place opens its Card and puts no dot on it', hit && came !== 'true' && after.selected === 'true' && after.dots === 0, J({ came, hit, after }));
  await app.emulateDpr(1, 2560, 1250);
  const wide = await open('mn-land');
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>ok('O4 at 2560 a Map with a land opens with the menu out, as before', wide?.open === 'true', J(wide));
  // PARKED (MAPS, Dec 25, the menus joined: a Board in Machina has no handle now; the way to her Ink is the strip's Pen), verbatim:
  //>ok('O4b at 2560 a Map with a land opens shut too', wide?.open === 'false' && wide.handle, J(wide));
  ok('O4c at 2560 a Map with a land opens shut too', wide?.open === 'false' && !wide.handle && wide.square, J(wide));
  const down = await pen();
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>const took = await press('#wz-sliver-tab-ink');
  //>const up2 = await pen();
  //>ok('E3 at 2560 she comes in with an empty hand, the menu out, and one press on Ink takes the pen up', wide?.open === 'true' && down !== 'true' && took && up2 === 'true', J({ down, took, after: up2 }));
  const took = await press('[data-map-tool="pen"]');
  const up2 = await pen();
  ok('E3b at 2560 she comes in with an empty hand, and one press on the strip\'s Pen takes the pen up', down !== 'true' && took && up2 === 'true', J({ down, took, after: up2 }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 7 ? 0 : 1);
console.log(failed ? `\nMAP-MENU-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `\nMAP-MENU-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
