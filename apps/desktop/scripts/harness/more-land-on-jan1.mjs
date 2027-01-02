// WORKING ON THE LAND SHE ADDED (Fable, Jan 1, 2027; more-land-jan1.mjs is how it is laid). Her map has a strip at the west and one at the south already.
//   L5  a place pressed down on the new land is her Place Card, past the first plot's edge; the plots are kept beside the first, which is kept as it was
//   L6  it is all there when the Board opens again
//   L7  her Ruler measures over every plot; How Long draws the way from the first plot into a new one, and says it
//   L8  three plots at most one way: then no + on those two sides
//   L9  beside a Page it goes the same way
// RED on L137: every line. Run (from apps/desktop; dist-web built; a browser that can draw the map): node scripts/harness/more-land-on-jan1.mjs.
import { seat, sleep, J } from './more-land/land.mjs';
const { hand } = await import('../nomad-hand.mjs');
await hand('MORE-LAND-ON-JAN1', 7, async (k) => { const { app, ev, ok } = k, h = await seat(k, ['west', 'south']), { open, tool, middle, marks, press, wait, sheet, at, saved, on, there } = h;
  await open('plateau'); await tool('hand'); await middle(); const before = await saved(), stood = await at('ml-one');
  // ---- L5, L6 ----
  const spot = await ev("(() => { const d = window.wrizoAtlas.land().d, S = window.wrizoAtlas.stage.extent; for (let j = 290; j < S.gh - 30; j += 5) for (let i = 60; i < 260; i += 5) { const h = d[(j * S.gw + i) * 4]; if (h > 0.04 && h < 0.3) return { x: S.x0 + i / 200, y: S.y0 + j / 200 }; } return null; })()");
  await tool('site'); if (spot) await k.press(await on(spot.x, spot.y), 900); await there("window.wrizoAtlas.things().filter((v) => v.is === 'place').length === 3", 'a third place', 15000); await tool('hand'); await sleep(2600); const s5 = await saved(), new5 = s5.places.find((v) => !['ml-one', 'ml-two'].includes(v[0]));
  ok('L5 a place on the new land is her Place Card, past the first plot', !!new5 && new5[2] < 0, { spot, new5 }); ok('L5 two strips are three plots more, and the first is kept as it was', s5.more.slice().sort().join() === '-1 -1,-1 0,0 -1' && s5.held === before.held, s5.more);
  await open('plateau'); await sleep(800); ok('L6 it is all there when the Board opens again', (await sheet()) === '-1 -1 2 2' && !!(await at(new5?.[0] ?? '')) && J(await at('ml-one')) === J(stood), [await sheet(), await at('ml-one')]); await k.shot('3-arbor-four-plots');

  // ---- L7 ----
  await ev("document.querySelector('[data-board-ruler] button')?.click(); null"); await there("!!document.querySelector('[data-ruler-sheet]')", 'the ruler', 15000); await sleep(1600);
  const cover = await ev("(() => { const a = document.querySelector('[data-ruler-sheet]').getBoundingClientRect(), s = window.wrizoAtlas.stage, S = s.extent, r = document.querySelector('.wz-atlas canvas').getBoundingClientRect(), [x0, y1] = s.screen(S.x0, S.y0, 0), [x1, y0] = s.screen(S.x0 + S.w, S.y0 + S.h, 0); return [a.left - r.left - x0, a.top - r.top - y0, a.right - r.left - x1, a.bottom - r.top - y1].map(Math.round); })()");
  ok('L7 the ruler lies over the whole map', cover.every((v) => Math.abs(v) <= 3), cover);
  const p1 = await on(0.4, 0.5), p2 = await on(-0.4, 0.5); await app.mouseMove(...p1); await app.mouseDown(...p1); for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p1[0] + ((p2[0] - p1[0]) * i) / 8, y: p1[1], button: 'left', buttons: 1 }); await sleep(30); } await app.mouseUp(...p2); await sleep(700);
  const asks = await there("!!document.querySelector('[data-ruler-ask] input')", 'the question', 8000); if (asks) { await app.typeKeys('40 miles'); await ev("document.querySelector('[data-ruler-ask] button[type=submit]').click(); null"); await sleep(900); }
  const a1 = await on(...(await at('ml-two'))), b1 = await on(...(await at(new5?.[0] ?? 'ml-one'))); await k.press(a1, 500); await k.press(b1, 500); const long = await there("document.querySelectorAll('[data-howlong-end]').length === 2 && !!document.querySelector('[data-howlong-said]')?.textContent.trim()", 'the way', 20000), way = await ev("(() => ({ said: document.querySelector('[data-howlong-said]')?.textContent.trim(), ends: [...document.querySelectorAll('[data-howlong-end]')].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }), path: [...document.querySelectorAll('[data-howlong-land], [data-howlong-water]')].map((e) => e.getTotalLength()) }))()"); await k.shot('4-arbor-how-long');
  ok('L7 How Long draws the way from the first plot to the new one, and says it', asks && long && way.ends.length === 2 && Math.hypot(way.ends[0][0] - a1[0], way.ends[0][1] - a1[1]) < 8 && Math.hypot(way.ends[1][0] - b1[0], way.ends[1][1] - b1[1]) < 8 && /\d/.test(way.said || ''), { asks, a1, b1, ...way });
  await ev("document.querySelector('[data-board-ruler] button')?.click(); null"); await sleep(900);

  // ---- L8 ----
  await tool('hand'); await middle(); const pressed = await press('east'); await wait('-1 -1 3 2'); await k.press('[data-atlas-added-done]', 600); await middle(); const two8 = (await marks()).map((x) => x.side).sort().join(); ok('L8 three plots one way: no + on those two sides', pressed && (await sheet()) === '-1 -1 3 2' && two8 === 'north,south', [pressed, await sheet(), two8]); await k.shot('5-arbor-six-plots'); await sleep(2300);

  // ---- L9 ----
  await k.go('ml-page', { theme: 'plateau', tone: 'light' }); await ev("window.wrizoSplit.open('ml-page', { entryId: 'ml-map' }); null"); await there("!!document.querySelector('.wz-split-asset .wz-atlas canvas')", 'the map beside her Page'); await there("!!window.wrizoAtlas && window.wrizoAtlas.stage.extent.cols === 3", 'its plots'); await sleep(2400); await tool('hand'); await middle(); const beside = await marks(), was9 = await sheet(); await k.shot('7-beside'); if (beside.some((x) => x.side === 'north')) { await press('north'); await there("window.wrizoAtlas.stage.extent.rows === 3", 'a third row', 45000); await sleep(1800); } await k.shot('8-beside-more'); ok('L9 beside a Page it goes the same way', beside.length === 2 && (await sheet()) === '-1 -1 3 3', [beside, was9, await sheet()]);
});
