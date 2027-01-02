// place-window-jan1.mjs - WHERE A PLACE LIES, ON THE MAP SHE MADE (Fable, Jan 1, 2027; studio/atlas/PlaceWindow.tsx). A Place's own page had the map before this one at its foot, and a place on land she had added at a side had no foot at all.
//   W1  its page: the new map stands at the foot, this place in the middle of it, with the line under its name
//   W2  a place near the map's edge: land from side to side of the window, no bare strip
//   W3  a press on another place turns the page to it, on the same map, and the line goes with it
//   W4  a place on land she added has its map too
//   W5  her hand moves the map and her wheel brings it nearer; the line stays under the name; nothing of hers was written by any of this
//   W6  the same doors for the keyboard: a button for each place, the one whose page this is marked
//   W7  beside her Page it is a map and no strip, with the name inside
//   W8  where a machine cannot draw the new map, the older one stands at the foot as before
// RED before PlaceWindow.tsx (W1 on). Run (from apps/desktop; dist-web built): node scripts/harness/place-window-jan1.mjs
import { boardWith, AT, J, sleep } from './more-land/land.mjs';
const { hand } = await import('../nomad-hand.mjs');
const card = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 1, text, cardKind: 'place', updatedAt: AT });
// West Gate stands almost at the map's west edge; Tern Light on the plot she added at the east (x above 1, in shares of her first plot's width)
const MAP = boardWith(['east'], { names: ['Saltmere', 'Cold Ford'], also: [card('west', 'West Gate', 0.03, 0.3), card('light', 'Tern Light', 1.35, 0.3)] });

await hand('PLACE-WINDOW-JAN1', 8, async (k) => {
  const { app, ev, ok } = k, soft = (js, label, timeout = 60000) => app.waitFor(js, { label, timeout }).then(() => true, () => false);
  await k.window(2046, 1003); await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await k.fresh();
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.5 };' });
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'), own = { createdAt: '${AT}', source: 'page', origin: 'project', projectId: set.id }; window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'pw-page', text: 'The harbor book.', ...own }); window.wrizoCreateJournalPage({ id: 'pw-map', text: 'Map', pageType: 'board', ...own, boxes: ${J(MAP.boxes)}, strokes: ${J(MAP.strokes)} }); window.wrizoFlushNow(); return null; })()`);
  const STANDS = "!!document.querySelector('[data-who-land][data-new] .wz-atlas[data-stands]')";
  const open = async (id, theme = 'plateau') => { await k.go('pw-page', { theme, tone: 'light' }); await ev(`location.hash = '#/who/pw-map/${id}'; null`); const r = await soft(STANDS, `the map of ${id}`); await sleep(1500); return r; };
  const stored = () => ev("window.wrizoFlushNow(); localStorage.getItem('writer-studio-journal-entries') + '|' + localStorage.getItem('writer-studio-projects')");
  // the window, the place in it, the line; and whether the map's own picture reaches every side of the window
  const foot = (id) => ev(`(() => { const w = document.querySelector('[data-who-land]'); if (!w) return null; const r = w.getBoundingClientRect(), g = w.querySelector('[data-id="${id}"]'), t = g?.querySelector('text')?.getBoundingClientRect(), l = w.querySelector('.wz-who-lies')?.getBoundingClientRect(), c = w.querySelector('canvas'), to = document.createElement('canvas'); to.width = c.width; to.height = c.height; const x = to.getContext('2d'); x.drawImage(c, 0, 0);
    const full = [[1, 1], [c.width - 2, 1], [1, c.height - 2], [c.width - 2, c.height - 2], [1, c.height >> 1], [c.width - 2, c.height >> 1]].map(([a, b]) => x.getImageData(a, b, 1, 1).data[3]);
    return { high: Math.round(r.height), name: g?.querySelector('text')?.textContent ?? null, off: t && Math.round((t.left + t.right) / 2 - (r.left + r.right) / 2), inside: !!t && t.top > r.top && t.bottom < r.bottom && t.left > r.left && t.right < r.right, line: !!t && !!l && l.width > 20 && Math.abs((l.left + l.right) / 2 - (t.left + t.right) / 2) < 3 && l.top - t.bottom > -3 && l.top - t.bottom < 6, full, hash: location.hash, mine: c.dataset.mine ?? null, at: t && [Math.round(t.left), Math.round(t.top)] }; })()`);

  const stands = await open('ml-one'), was = await stored(), one = await foot('ml-one'); await k.shot('place-window');
  ok('W1 its page: the new map stands at the foot, this place in the middle, with the line under its name', stands && one.name === 'Saltmere' && Math.abs(one.off) < 40 && one.inside && one.line && !(await ev("!!document.querySelector('.wz-who-landsheet button.wz-place')")), one);
  await open('west'); const west = await foot('west');
  ok('W2 a place near the map’s edge: land from side to side of its window, no bare strip', west.inside && west.line && west.full.every((a) => a === 255), west);

  await open('ml-one'); await ev("document.querySelector('[data-who-land] canvas').dataset.mine = 'yes'; null");
  const two = await ev("(() => { const w = document.querySelector('[data-who-land]').getBoundingClientRect(), t = document.querySelector('[data-who-land] [data-id=\"ml-two\"] text').getBoundingClientRect(); return [Math.round(t.left + t.width / 2), Math.round(t.top + t.height / 2), t.left > w.left + 30 && t.right < w.right - 30 && t.top > w.top && t.bottom < w.bottom, Math.round(w.left + w.width / 2), Math.round(w.top + w.height / 2)]; })()");
  // where the other place lies out of the window, her hand brings it in first
  const drag = async (from, to) => { const say = (type, x, y, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 }); await app.mouseMove(...from); await say('mousePressed', from[0], from[1], 1); for (let i = 1; i <= 8; i += 1) { await say('mouseMoved', from[0] + ((to[0] - from[0]) * i) / 8, from[1] + ((to[1] - from[1]) * i) / 8, 1); await sleep(60); } await say('mouseReleased', to[0], to[1], 0); await sleep(1200); };
  if (!two[2]) await drag([two[3], two[4] - 90], [Math.round(two[3] + Math.max(-500, Math.min(500, two[3] - two[0]))), Math.round(two[4] - 90 + Math.max(-100, Math.min(100, two[4] - two[1])))]);
  const there = await ev("(() => { const t = document.querySelector('[data-who-land] [data-id=\"ml-two\"] text').getBoundingClientRect(); return [Math.round(t.left + t.width / 2), Math.round(t.top + t.height / 2)]; })()");
  await k.press(there, 500); await soft("location.hash.endsWith('/ml-two')", 'the other page', 8000); await sleep(1800); const turned = await foot('ml-two');
  ok('W3 a press on another place turns the page to it, on the same map, and the line goes with it', turned.hash.endsWith('/ml-two') && turned.mine === 'yes' && turned.inside && turned.line, { two, there, turned });
  await open('light'); const light = await foot('light');
  ok('W4 a place on land she added has its map too', light.name === 'Tern Light' && light.inside && light.line && light.full.every((a) => a === 255), light);

  await open('ml-one'); const rest = await foot('ml-one'), mid = await ev("(() => { const r = document.querySelector('[data-who-land]').getBoundingClientRect(); return [Math.round(r.left + r.width * 0.3), Math.round(r.top + r.height * 0.4)]; })()");
  await drag(mid, [mid[0] + 70, mid[1] + 24]); const moved = await foot('ml-one');
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: mid[0] + 300, y: mid[1], deltaX: 0, deltaY: -240 }); await sleep(1500); const nearer = await foot('ml-one');
  ok('W5 her hand moves the map and her wheel brings it nearer, the line stays under the name, and nothing of hers was written', moved.at[0] - rest.at[0] > 40 && moved.line && J(nearer.at) !== J(moved.at) && nearer.line && nearer.hash.endsWith('/ml-one') && (await stored()) === was, { rest: rest.at, moved, nearer });

  const doors = await ev("JSON.stringify([...document.querySelectorAll('[data-who-land] button[data-who-place]')].map((b) => [b.dataset.whoPlace, b.textContent, b.getAttribute('aria-current')]))");
  await ev("document.querySelector('[data-who-place=\"west\"]').focus(); null"); await k.key('Enter', 'Enter', 13, 0, 200); await ev("document.activeElement?.click?.(); null"); const byKey = await soft("location.hash.endsWith('/west')", 'by the keyboard', 8000);
  ok('W6 the same doors for the keyboard: a button for each place, the one whose page this is marked', J(JSON.parse(doors).map((d) => d[1]).sort()) === J(['Cold Ford', 'Saltmere', 'Tern Light', 'West Gate']) && J(JSON.parse(doors).filter((d) => d[2] === 'true').map((d) => d[0])) === J(['ml-one']) && byKey, { doors, byKey });

  await k.go('pw-page', { theme: 'plateau', tone: 'light' }); await ev("window.wrizoSplit.open('pw-page', { entryId: 'who:pw-map:ml-one' }); null"); const near = await soft(STANDS, 'beside her Page'); await sleep(1800); const beside = await foot('ml-one'); await k.shot('place-window-beside');
  ok('W7 beside her Page it is a map and no strip, with the name inside', near && beside.high >= 200 && beside.inside && beside.line, beside);

  await ev("localStorage.setItem('wrizo-atlas', '0'); null"); await k.go('pw-page', { theme: 'plateau', tone: 'light' }); await ev("location.hash = '#/who/pw-map/ml-one'; null"); const old = await soft("!!document.querySelector('.wz-who-landsheet button.wz-place[data-me]')", 'the older map', 20000);
  ok('W8 where a machine cannot draw the new map, the older one stands at the foot as before', old && !(await ev("!!document.querySelector('[data-who-land][data-new]')")), { old });
});
