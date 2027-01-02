// MORE LAND AT THE SIDES OF HER MAP (Fable, Jan 1, 2027; studio/atlas/more.ts, Atlas.tsx). Nick, Dec 31: "the maps seem kind of small. Could Users possibly start with a map this size but add on additional plots of land as they expand their world?"
//   L1  with the Hand a small + stands at the middle of each side, each with its name; with another tool in hand there is none
//   L2  a press lays a strip of land along that side at once; her land and her places stand where they stood, and the whole map comes into view
//   L3  a row offers another land, open sea, Remove Land and Done; open sea leaves the same sheet; Done shuts the row
//   L4  one Undo takes the last press back; Remove Land takes the strip away again, in the row or at the side where it lies, and one Undo brings it back; never the land she began with
// (L5 to L9: more-land-on-jan1.mjs. L10: more-land-looks-jan1.mjs.)
// RED on L137: every line. Run (from apps/desktop; dist-web built; a browser that can draw the map): node scripts/harness/more-land-jan1.mjs.
import { seat, sleep, J } from './more-land/land.mjs';
const { hand } = await import('../nomad-hand.mjs');
await hand('MORE-LAND-JAN1', 14, async (k) => { const { app, ev, ok } = k, h = await seat(k), { open, tool, middle, marks, press, wait, sheet, at, saved, row, undo } = h;
  // ---- L1 ----
  await open('plateau'); await tool('hand'); await middle(); const four = await marks(); await k.shot('1-arbor-four');
  ok('L1 a + at each side, each with its name', four.map((x) => x.side).sort().join() === 'east,north,south,west' && four.every((x) => x.name === 'Add Land'), four);
  await tool('land'); const none = (await marks()).length; await tool('hand'); ok('L1 none with another tool in hand, and there again with the Hand', none === 0 && (await marks()).length === 4, [none, (await marks()).length]); await middle();

  // ---- L2, L3, L4 ----
  const before = await saved(), stood = [await at('ml-one'), await at('ml-two')];
  await press('east'); const wider = await wait('0 0 2 1'); await sleep(1500); await middle(); await k.shot('2-arbor-east'); ok('L2 a press lays a strip along that side', wider, await sheet());
  ok('L2 her places stand where they stood', J([await at('ml-one'), await at('ml-two')]) === J(stood), [await at('ml-one'), stood]);
  const seen = await ev("(() => { const s = window.wrizoAtlas.stage, S = s.extent, r = document.querySelector('.wz-atlas canvas').getBoundingClientRect(); return [[S.x0, S.y0], [S.x0 + S.w, S.y0], [S.x0, S.y0 + S.h], [S.x0 + S.w, S.y0 + S.h]].map(([x, y]) => s.screen(x, y, 0)).every(([x, y]) => x >= -2 && y >= -2 && x <= r.width + 2 && y <= r.height + 2); })()"); ok('L2 the whole map comes into view', seen);
  ok('L3 a row offers another land, open sea, Remove Land and Done', J(await row()) === J(['Randomize', 'Open Sea', 'Remove Land', 'Done']), await row());
  const look = () => ev("(() => { const d = window.wrizoAtlas.land().d, S = window.wrizoAtlas.stage.extent; let w = 0, n = 0; for (let j = 0; j < S.gh; j += 3) for (let i = S.gw - 300; i < S.gw; i += 3) { n += 1; if (d[(j * S.gw + i) * 4] <= 0) w += 1; } return +(w / n).toFixed(3); })()");
  const first = await look(); await k.press('[data-atlas-again]', 400); await wait('0 0 2 1'); await sleep(900); const second = await look(); ok('L3 Randomize gives another land in its place', first !== second && (await sheet()) === '0 0 2 1', [first, second]);
  await k.press('[data-atlas-sea]', 900); const third = await look(); ok('L3 Open Sea leaves sea there, and the same sheet', third > 0.82 && (await sheet()) === '0 0 2 1', third);
  await undo(); const back = await look(); ok('L4 one Undo takes the last press back', Math.abs(back - second) < 0.02 && (await sheet()) === '0 0 2 1', [back, second]);
  await middle(); const less = () => ev("[...document.querySelectorAll('[data-atlas-less]')].filter((e) => !e.hidden && e.getClientRects().length).map((e) => e.dataset.atlasLess).join()"); const may = await less(), away = async (side) => { const q = await k.at(`[data-atlas-grow=${side}]:not([hidden])`); if (q) { await app.mouseMove(...q); await sleep(260); } await k.press(`[data-atlas-less=${side}]`, 500); };
  await away('east'); await wait('0 0 1 1'); await sleep(1100); await middle(); const again = await marks(); ok('L4 the strip goes again at the side where it lies, never the land she began with; the + is there', may === 'east' && (await less()) === '' && (await sheet()) === '0 0 1 1' && again.length === 4 && (await row()) === null, [may, await sheet(), again.length, await row()]);
  await sleep(2400); ok('L4 what is kept is what was kept', J(await saved()) === J(before), (await saved()).more);
  await undo(); await wait('0 0 2 1'); const came = await sheet(); await away('east'); await wait('0 0 1 1'); ok('L4 one Undo brings the strip back', came === '0 0 2 1' && (await sheet()) === '0 0 1 1', [came, await sheet()]); await sleep(900); await middle();
  await press('north'); await wait('0 0 1 2'); await sleep(700); await k.press('[data-atlas-added-less]', 700); await wait('0 0 1 1'); ok('L4 Remove Land in the row, at once', (await sheet()) === '0 0 1 1' && (await row()) === null, [await sheet(), await row()]); await sleep(900); await middle();
  await press('west'); await wait('-1 0 2 1'); await k.press('[data-atlas-added-done]', 500); ok('L3 Done shuts the row, and the land stays', (await row()) === null && (await sheet()) === '-1 0 2 1', [await row(), await sheet()]);
});
