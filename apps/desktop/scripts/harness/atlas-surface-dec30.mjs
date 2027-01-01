// THE NEW MAP OVER A MAP BOARD (MAPS; Fable, Dec 30: part 2 (a)). Behind its gate, a Map Board wears the new surface: her hand makes land, a place, a river, a road and a name; each is saved in her own Board's terms
// (a Place Card, marked lines, a name along a line, the finer land beside today's), one act one Undo, and all of it opens again. With the gate off she has today's map.
//   A1  shut (a builder's 0): today's Map, no new surface   A2  as a writer has it: the surface stands, today's tools aside (the gate stands open since L132)
//   A3  Randomize Terrain keeps a land, held and finer  A4  a place pressed down is her Place Card with its Size line
//   A5  a river and a road drawn are her marked lines   A6  a name typed is a name of hers
//   A7  Undo takes back the last act alone              A8  the brush paints her land
//   A9  the Eraser takes a place to the Trash, and Undo gives it back
//   A10 it all opens again                              A11 the hand, pressing a place twice, opens its Card
//   A12 her Ruler: the map lies flat, a sheet over its land, and her first measure is kept as a line and a #scale Card
//   A14 Save as Picture gives her the new map
//   A15 Save as 3D File                                 A16 How Long: two places pressed with the Ruler in hand
//   A17 Ctrl with +, - and 0 are the new map's; one step out from the whole map is her Project
//   A18 a Card that lies off the land is named in the legend, opens from it and is put on the map
//   A13 a picked place: Larger is kept on its Card; the legend names what is on the map
// RED before studio/atlas/Atlas.tsx (A2 on). Run (from apps/desktop; dist-web built): WS_WEBGL=1 node scripts/harness/atlas-surface-dec30.mjs. Pictures go to the runner's kept folder, else $WS_SHOTS.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_WEBGL: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'shots') : process.env.WS_SHOTS;
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const checks = [];
// said as it goes, so that a run that is cut short shows how far it came
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => { if (OUT) fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const small = () => q('window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.6 }; null');
  const go = async (hash) => {
    await q(`window.__was = 1; history.replaceState(null, '', '/?reorg=1${hash}'); null`);
    await app.reload();
    const came = await until("!window.__was && document.readyState === 'complete' && !document.querySelector('.wz-splash')", hash, 60000);
    await small();
    return came;
  };
  // the runner has no graphics chip: a small window, motion reduced and a small picture, so that the run is about what she keeps. The pictures are atlas-pictures-dec30's
  const fresh = async (theme, gate) => {
    await app.emulateDpr(1, 1366, 768);
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await app.goto('/');
    await q(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme',${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} ${gate ? '' : "localStorage.setItem('wrizo-atlas','0');"} null`);
    await go('#/');
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    const meta = { id: 'as-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
    await q(`window.wrizoCreateJournalPage({ id: 'as-map', text: 'The Salt Road', createdAt: ${J(AT)}, pageType: 'board', boxes: ${J([meta])}, source: 'page', origin: 'journal' }); window.wrizoFlushNow(); null`);
    await q("location.hash = '#/page/as-map'; null");   // no reload: the small picture is asked for before the map is first drawn
  };
  const stood = () => until("!!document.querySelector('[data-atlas][data-stands]')", 'the new map stands', 60000);
  const kept = () => q("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'as-map'); const boxes = e?.boxes || [], live = boxes.filter((b) => !b.deletedAt && !b.purgedAt); const meta = live.find((b) => b.kind === 'board-meta'); return { land: meta?.land ? { held: meta.land.held.length, fine: meta.land.fine?.d?.length ?? 0, at: meta.land.at, d: meta.land.fine?.d ?? '' } : null, places: live.filter((b) => b.cardKind === 'studio-place').map((b) => ({ id: b.id, text: b.text, size: b.fields?.size })), gone: boxes.filter((b) => b.deletedAt).length, lines: (e?.strokes || []).filter((s) => s.line).map((s) => s.line), names: (e?.strokes || []).filter((s) => s.letter).map((s) => s.letter.text) }; })()");
  const after = async (ms = 2600) => { await sleep(ms); return kept(); };   // the Board's own save is a moment behind
  // a machine with no graphics chip draws the map in three seconds or more, and what she did is kept only then: looked at until it is there, not once (Fable, Dec 31: red now and then, and the app was right each time)
  const soon = async (right, ms = 24000) => { let k = await after(1000); for (const t0 = Date.now(); !right(k) && Date.now() - t0 < ms;) k = await after(500); return k; };
  const centre = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: r.width, h: r.height, left: r.left, top: r.top }; })()`);
  const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(500); };
  const tap = async (sel) => { const p = await centre(sel); if (!p) return false; await press(p.x, p.y); return true; };
  const drag = async (from, to, steps = 14) => { await app.mouseMove(from.x, from.y); await app.mouseDown(from.x, from.y); for (let i = 1; i <= steps; i += 1) { await app.mouseMove(Math.round(from.x + ((to.x - from.x) * i) / steps), Math.round(from.y + ((to.y - from.y) * i) / steps)); await sleep(30); } await app.mouseUp(to.x, to.y); await sleep(600); };
  let map = null;
  const spot = (fx, fy) => ({ x: Math.round((map?.left ?? 0) + (map?.w ?? 800) * fx), y: Math.round((map?.top ?? 0) + (map?.h ?? 600) * fy) });

  await fresh('plateau', false);
  await sleep(2500);
  ok('A1: the gate off: today\'s Map, and no new surface', await q("!document.querySelector('[data-atlas]') && !!document.querySelector('[data-map-tools]')"));

  await fresh('plateau', true);
  const up = await stood();
  const before = await kept();
  ok('A2: the gate on: the surface stands over the Board and today\'s tools stand aside', up && await q("!document.querySelector('[data-map-tools]') && getComputedStyle(document.querySelector('.board-canvas-wrap')).visibility === 'hidden'") && before.land === null, { up, before });
  await shot('arbor-2048-empty');

  await tap('[data-atlas-act=dice]');
  // (Fable, Dec 30: a land is rolled beside the window since the five came, and this machine may be slow at it: looked at until it is kept, twenty seconds at the most. It was one look after 2.6 seconds, and red on a slow runner)
  let rolled = await after(1000); for (let i = 0; i < 38 && !rolled.land; i += 1) rolled = await after(500);
  ok('A3: Randomize Terrain keeps a land: today\'s, and the finer beside it', !!rolled.land && rolled.land.held > 100 && rolled.land.fine > 100, { held: rolled.land?.held, fine: rolled.land?.fine });
  await sleep(1500);
  await shot('arbor-2048-rolled');

  await tap('[data-atlas-tool=site]');
  map = await centre('[data-atlas] canvas');
  await press(spot(.5, .45).x, spot(.5, .45).y);
  const placed = await soon((k) => k.places.length === 1);
  ok('A4: a place pressed down is her Place Card, its sign on its Size line', placed.places.length === 1 && placed.places[0].size === 'Village', placed.places);
  await shot('arbor-2048-place');

  await tap('[data-atlas-tool=river]');
  await drag(spot(.34, .35), spot(.5, .62));
  await tap('[data-atlas-tool=road]');
  const had = (await soon((k) => k.lines.length > placed.lines.length)).lines.length;
  await drag(spot(.36, .6), spot(.66, .5));
  const lined = await soon((k) => k.lines.length > had);
  ok('A5: a river and a road drawn are her marked lines', lined.lines.includes('river') && lined.lines.includes('road') && lined.lines.length === had + 1, { had, lines: lined.lines.length });

  await tap('[data-atlas-tool=words]');
  await press(spot(.58, .34).x, spot(.58, .34).y);
  await until("!!document.querySelector('.wz-atlas-typing')", 'the line to write on', 15000);
  await app.typeKeys('Vale of Salt');
  await app.key('Enter');
  await until("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'as-map')?.strokes?.some((k) => k.letter)", 'the name kept', 30000);
  const named = await after();
  ok('A6: a name typed is a name of hers', named.names.includes('Vale of Salt'), named.names);

  await q("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Undo' && !b.closest('[data-atlas]'))?.click(); null");
  const undone = await after();
  ok('A7: Undo takes back the last act, and that alone', !undone.names.includes('Vale of Salt') && undone.lines.length === named.lines.length && undone.places.length === 1, { names: undone.names, lines: undone.lines.length, places: undone.places.length });

  // (Fable, Dec 30: the land is another one at every run, and land painted on high land changes nothing: where the stroke's middle is dry she paints water, where it is sea she paints land. It was land always, and red now and then)
  const mid = spot(.46, .51), dry = await q(`(() => { const s = window.wrizoAtlas.stage, g = s.ground(${mid.x}, ${mid.y}); return s.height(g[0], g[1]) > 0; })()`);
  await tap(`[data-atlas-tool=${dry ? 'water' : 'land'}]`);
  const was = (await kept()).land;
  // a slow machine keeps the land a good while after the stroke: waited for, not guessed at
  const D = "(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'as-map'); return e?.boxes?.find((b) => b.kind === 'board-meta')?.land?.fine?.d ?? ''; })()";
  await q(`window.__land = ${D}; null`);
  await drag(spot(.3, .5), spot(.62, .52), 24);
  await until(`${D} !== window.__land`, 'the painted land kept', 30000);
  const painted = await after(300);
  ok('A8: the brush paints her land', !!painted.land && painted.land.d !== was.d && painted.places.length === 1, { changed: painted.land?.d !== was.d });

  await tap('[data-atlas-tool=rub]');
  const takePlaces = await q("(() => { const b = [...document.querySelectorAll('[data-atlas] .wz-atlas-chip')].find((c) => c.textContent === 'Places'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (takePlaces) await press(takePlaces.x, takePlaces.y);
  const stands = () => q("(() => { const g = document.querySelector('[data-atlas] g.atlas-place'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  const village = await stands();
  if (village) await drag({ x: village.x - 40, y: village.y }, { x: village.x + 40, y: village.y }, 10);
  const rubbed = await soon((k) => k.places.length === 0);
  await q("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Undo' && !b.closest('[data-atlas]'))?.click(); null");
  const back = await soon((k) => k.places.length === 1);
  ok('A9: the Eraser takes a place to the Trash, and Undo gives it back', !!takePlaces && !!village && rubbed.places.length === 0 && rubbed.gone >= 1 && back.places.length === 1, { village, rubbed: rubbed.places.length, gone: rubbed.gone, back: back.places.length });

  await go('#/');
  await sleep(600);
  await go('#/page/as-map');
  const again = await stood();
  await sleep(1500);
  const reopened = await q("({ places: document.querySelectorAll('[data-atlas] g.atlas-place').length, atlas: window.wrizoAtlas?.things().length ?? 0, lines: window.wrizoAtlas?.land().lines.length ?? 0 })");
  ok('A10: it all opens again: the place, the lines and the land', again && reopened.places === 1 && reopened.lines >= 2 && (await kept()).land?.d === back.land?.d, reopened);
  await shot('arbor-2048-reopened');

  map = await centre('[data-atlas] canvas');
  await tap('[data-atlas-tool=hand]');
  const at = await stands();
  if (at) await app.doubleClick(at.x, at.y);
  const card = await until("!!document.querySelector('[role=dialog]')", 'the Card', 8000);
  ok('A11: the hand, pressing a place twice, opens its Card', !!at && card, { at, card });
  await shot('arbor-2048-card');

  await app.key('Escape');
  await go('#/page/as-map');
  await stood();
  await sleep(1500);
  const rows = await q("[...document.querySelectorAll('.wz-atlas-row span')].map((e) => e.textContent)");
  const v = await stands();
  if (v) await press(v.x, v.y);
  const larger = await tap('[data-atlas-pick=more]');
  // the Board saves a little after a change, and a runner with no graphics chip is slow to get to it
  await until("!!JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'as-map')?.boxes.some((b) => !b.deletedAt && b.big)", 'the larger place kept', 30000);
  const big = await q("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'as-map')?.boxes.find((b) => b.cardKind === 'studio-place' && !b.deletedAt)?.big ?? null");
  ok('A13: a picked place: Larger is kept on its Card, and the legend names what is on the map', larger && big > 1 && rows.includes('Village') && rows.includes('River') && rows.includes('Road'), { larger, big, rows });
  await shot('arbor-2048-picked');
  await q("(() => { window.__saved = []; const was = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { window.__saved.push(b); return was(b); }; return true; })()");
  // ADDED (FIX, Jan 1: since L138 the picture is drawn at the size this check draws the map, 0.6; A14 asks about the picture she gets, so the full size is asked for first)
  await q('window.wrizoAtlasSize = { ...window.wrizoAtlasSize, ratio: 1 }; null');
  await tap('[data-map-look-door]');
  await sleep(1200);
  const offered = await tap('[data-map-save]');
  const came = await until("window.__saved.some((b) => b.type === 'image/png')", 'the picture', 90000);
  const got = came ? await q("(async () => { const b = window.__saved.find((v) => v.type === 'image/png'), i = await createImageBitmap(b), c = document.createElement('canvas'); c.width = 300; c.height = 188; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 300, 188); const d = x.getImageData(0, 0, 300, 188).data, seen = new Set(); for (let k = 0; k < d.length; k += 16) seen.add(`${d[k] >> 4},${d[k + 1] >> 4},${d[k + 2] >> 4}`); return { w: i.width, h: i.height, colours: seen.size, url: c.toDataURL() }; })()") : null;
  ok('A14: Save as Picture gives her the new map, 3000 by 1875', offered && !!got && got.w === 3000 && got.h === 1875 && got.colours > 40, { offered, came, w: got?.w, h: got?.h, colours: got?.colours });
  if (got && OUT) fs.writeFileSync(path.join(OUT, 'saved-picture-small.png'), Buffer.from(got.url.split(',')[1], 'base64'));
  await app.key('Escape');
  await sleep(800);
  await tap('[data-map-look-door]');
  await sleep(1000);
  await tap('[data-map-save3d]');
  await sleep(1000);
  await tap('[data-map-3d-go]');
  const made3d = await until("window.__saved.some((b) => b.type === 'model/gltf-binary')", 'the 3D file', 90000);
  const size3d = made3d ? await q("window.__saved.find((b) => b.type === 'model/gltf-binary').size") : 0;
  ok('A15: Save as 3D File gives her the file, its skin from the new map', made3d && size3d > 200000, { made3d, size3d });
  await app.key('Escape');
  await sleep(800);
  await tap('[data-board-ruler] button');
  await sleep(1500);
  const sheet = await centre('.wz-atlas-sheet');
  if (sheet) await drag({ x: Math.round(sheet.left + sheet.w * .2), y: Math.round(sheet.top + sheet.h * .8) }, { x: Math.round(sheet.left + sheet.w * .45), y: Math.round(sheet.top + sheet.h * .8) });
  const asked = await until("!!document.querySelector('[data-ruler-ask] input')", 'the question', 8000);
  if (asked) { await app.typeKeys('a day'); await tap('[data-ruler-ask] button[type=submit]'); }
  await until("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'as-map')?.boxes.some((b) => !b.deletedAt && /#scale/.test(b.text || ''))", 'the scale kept', 30000);
  const scale = await q("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'as-map'); return { card: (e?.boxes || []).find((b) => !b.deletedAt && /#scale/.test(b.text || ''))?.text ?? null, plain: (e?.strokes || []).filter((s) => !s.line && !s.letter && !s.eraser).length }; })()");
  ok('A12: her Ruler: the map lies flat with a sheet over its land, and her first measure is a line and a #scale Card', !!sheet && Math.abs(sheet.h / sheet.w - .625) < .02 && asked && scale.card === 'a day #scale' && scale.plain === 1, { sheet, asked, scale });
  await shot('arbor-2048-ruler');
  // HOW LONG DOES IT TAKE?, on the new map (Fable, Dec 31): it asked today's map which place lay under a press, and today's map lies elsewhere, out of sight: two places pressed gave nothing
  {
  await tap('[data-board-ruler] button'); await sleep(900);
  // SUCCESSOR (FIX; Fable, Dec 31, 2:00 am: with the Place tool in hand a 1366 by 768 window draws the map smaller to make room for its list, so a share of the canvas is no longer a share of the map: ask the map where the spot is, and press both places there). The old lines, verbatim:
//> await tap('[data-atlas-tool=site]'); map = await centre('[data-atlas] canvas'); await press(spot(.3, .62).x, spot(.3, .62).y);
//> const two = await until("window.wrizoAtlas.things().filter((v) => v.is === 'place').length >= 2", 'a second place', 15000);
  await tap('[data-atlas-tool=site]'); await sleep(600); map = await centre('[data-atlas] canvas');
  for (const [mx, my] of [[.5, .6], [1.0, .5]]) { const [x, y] = await q(`window.wrizoAtlas.stage.screen(${mx}, ${my}, 0)`); await press(Math.round(map.left + x), Math.round(map.top + y)); await sleep(600); }
  const two = await until("window.wrizoAtlas.things().filter((v) => v.is === 'place').length >= 3", 'two places more', 15000);
  await tap('[data-atlas-tool=hand]'); await sleep(500); await tap('[data-board-ruler] button'); await sleep(1800);
  // (FIX, the same: the two just pressed are the two measured)
  //> const at = await q("(() => { const r = document.querySelector('.wz-atlas-sheet').getBoundingClientRect(); return window.wrizoAtlas.things().filter((v) => v.is === 'place').slice(0, 2).map((v) => [Math.round(r.left + (v.x / 1.6) * r.width), Math.round(r.top + (1 - v.y) * r.height)]); })()");
  const at = await q("(() => { const r = document.querySelector('.wz-atlas-sheet').getBoundingClientRect(); return window.wrizoAtlas.things().filter((v) => v.is === 'place').slice(-2).map((v) => [Math.round(r.left + (v.x / 1.6) * r.width), Math.round(r.top + (1 - v.y) * r.height)]); })()");
  for (const [x, y] of at ?? []) { await press(x, y); await sleep(400); }
  const long = await until("document.querySelectorAll('[data-howlong-end]').length === 2 && !!document.querySelector('[data-howlong-said]')?.textContent.trim()", 'the way', 15000);
  const way = await q("(() => { const e = [...document.querySelectorAll('[data-howlong-end]')].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }); return { ends: e, said: document.querySelector('[data-howlong-said]')?.textContent.trim() ?? null, card: !!document.querySelector('.board-popup') }; })()");
  ok('A16: How Long: with the Ruler in hand two places pressed draw the way between them, and its line says it; no Card opens', two && long && !way.card && at.length === 2 && way.ends.every((e, i) => Math.hypot(e[0] - at[i][0], e[1] - at[i][1]) < 6), { two, at, ...way });
  await shot('arbor-2048-how-long');
  }
  // PAST THE WHOLE MAP (Fable, Dec 31): "\u2212" at the whole map answered nothing, where today's map went out to her Project as every Board does; and Ctrl + moved today's sheet, out of sight
  {
  await tap('[data-board-ruler] button'); await sleep(900);
  const held = async (key, code, vk) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2 }); };
  await held('=', 'Equal', 187); await sleep(1100); const nearer = await q("window.wrizoAtlas.stage.fits");
  await held('0', 'Digit0', 48); await sleep(1800); const whole = await q("window.wrizoAtlas.stage.fits");
  await tap('[data-atlas-act=less]'); const out = await until("!!document.querySelector('[data-zoom-out]')", 'her Project', 12000); await shot('arbor-2048-past'); await sleep(900);
  await app.key('Escape'); await until("!document.querySelector('[data-zoom-out]')", 'her map again', 12000); await sleep(600); const back = await q("!document.querySelector('[data-zoom-out]') && !!document.querySelector('[data-atlas] canvas') && window.wrizoAtlas.stage.fits");
  ok('A17: Ctrl + is this map\u2019s, Ctrl 0 the whole of it; and from the whole map one step out is her Project, and back', nearer === false && whole === true && out && back, { nearer, whole, out, back });
  }
  // WHAT LIES OFF THE LAND (Fable, Dec 31): today's map had a Card under the land in sight; here the legend names it, opens it, and puts it on the map
  {
  await q("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'as-map'); window.wrizoPatchEntry('as-map', { boxes: [...e.boxes, { id: 'as-under', kind: 'text', text: 'Ask the pilot', x: 0.3, y: 0.86, w: 0.18, h: 0.08, z: 90, updatedAt: new Date().toISOString() }] }); window.wrizoFlushNow(); return true; })()");
  await app.reload(); await until("!!document.querySelector('[data-atlas] canvas')", 'the map again', 40000); await until("!!document.querySelector('[data-atlas-off-card=\"as-under\"]')", 'the legend names it', 15000); await sleep(1500); await shot('arbor-2048-off');
  const said = await q("document.querySelector('[data-atlas-off]')?.innerText.replace(/\\s+/g, ' ')"); await tap('[data-atlas-off-card="as-under"]'); await sleep(1200); const opened = await q("!!document.querySelector('.board-popup') && /Ask the pilot/.test(document.querySelector('.board-popup').innerText + [...document.querySelectorAll('.board-popup textarea')].map((e) => e.value).join())"); await app.key('Escape'); await sleep(700);
  await tap('[data-atlas-bring]'); await sleep(1500); const on = await q("({ off: !!document.querySelector('[data-atlas-off]'), thing: window.wrizoAtlas.things().some((v) => v.id === 'as-under') })");
  ok('A18: a Card under the land is named in the legend, opens from it, and one press puts it on the map', /Not on the Map Ask the pilot Put on the Map/.test(said || '') && opened && !on.off && on.thing, { said, opened, on });
  }

});

let fails = 0;
for (const c of checks) if (!c.pass) fails += 1;
console.log(fails === 0 && checks.length === 18 ? `\nATLAS-SURFACE-DEC30 VERIFY: PASS (${checks.length} checks)` : `\nATLAS-SURFACE-DEC30 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nATLAS-SURFACE-DEC30 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 18 ? 0 : 1);
