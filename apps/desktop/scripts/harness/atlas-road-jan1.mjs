// atlas-road-jan1.mjs - A PERSON'S ROAD ON THE NEW MAP (Fable, Jan 1, 2027). Until today the map before this one came back while a road stood (atlas-follow-dec31, retired with this file). Now the road lies on the land she made, whatever its size and whether it lies flat or stands up.
//   R1  her World: the new map stands, no road, and a person she chose is offered the mark
//   R2  pressed: the new map still stands, with the way from place to place in the Timeline's order and a numbered ring round each, a place on land she added among them
//   R3  each ring stands round its place, and goes with it when she comes nearer and when the map stands up
//   R4  Play: the Timeline comes forward and its event is lit, one way draws itself, and where its two places were out of her sight the map goes to them
//   R5  a second person: two colors, their names at their first stops, two rings where they meet
//   R6  a picture she saves while the road stands carries it; one saved after Escape does not; and nothing of hers was written
//   R7  put away: no road, and the same map stands, where she had it
// RED before studio/atlas/road.ts (R2 on). Run (from apps/desktop; dist-web built): node scripts/harness/atlas-road-jan1.mjs
import { boardWith, AT, J, sleep } from './more-land/land.mjs';
const { hand } = await import('../nomad-hand.mjs');

const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const event = (id, text, y, when) => card(id, text, 0.05, y, when ? { fields: { when } } : {});
const PEOPLE = [def('person', 'Person'), card('maren', 'Maren Oake\nHarbormaster.', 0.05, 0.05, { cardKind: 'person' }), card('tam', 'Tam Reed\nFerryman.', 0.05, 0.2, { cardKind: 'person' }), card('bo', 'Bo\nA boy.', 0.05, 0.35, { cardKind: 'person' })];
// Tern Light stands on the plot she added at the east: x above 1, in shares of her first plot's width
const MAP = boardWith(['east'], { names: ['Saltmere', 'Cold Ford'], also: [card('light', 'Tern Light', 1.35, 0.3, { cardKind: 'place', fields: { size: 'Lighthouse' } })] });
const TIME = [event('e1', 'Maren sails from Saltmere.', 0.05, 'Day 1'), event('e2', 'Tam waits at Cold Ford.', 0.15, 'Day 2'), event('e3', 'Maren crosses at Cold Ford.', 0.25, 'Day 3'), event('e4', 'Maren and Tam part at Tern Light.', 0.35, 'Day 9'), event('e5', 'Maren writes her letters.', 0.45), event('e6', 'Tam rows back to Saltmere.', 0.55, 'Day 14')];
// a file as the browser would have saved it: kept here instead of downloaded
const HOOK = `(() => { if (window.__pics) return true; window.__pics = []; const blobs = new Map(), make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { const u = make(o); blobs.set(u, o); return u; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download && /\\.png$/.test(this.download)) { window.__pics.push(blobs.get(this.href)); return; } return click.call(this); }; return true; })()`;
const DIFFER = (a, b) => `(async () => { const get = async (blob) => { const bmp = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = 400; c.height = 250; const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, 400, 250); return x.getImageData(0, 0, 400, 250).data; };
  const p = await get(window.__pics[${a}]), q = await get(window.__pics[${b}]); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 40) n += 1; return n; })()`;

await hand('ATLAS-ROAD-JAN1', 7, async (k) => {
  const { app, ev, ok } = k;
  await k.window(2046, 1003); await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'no-preference' }]); await k.fresh();
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.5, draws: 2500 };' });
  const did = await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'), own = { createdAt: '${AT}', source: 'page', origin: 'project', projectId: set.id }; window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'rd-page', text: 'The harbor book.', ...own }); window.wrizoCreateJournalPage({ id: 'rd-people', text: 'People', pageType: 'board', ...own, boxes: ${J(PEOPLE)} });
    window.wrizoCreateJournalPage({ id: 'rd-map', text: 'Map', pageType: 'board', ...own, boxes: ${J(MAP.boxes)}, strokes: ${J(MAP.strokes)} }); window.wrizoCreateJournalPage({ id: 'rd-time', text: 'Timeline', pageType: 'board', ...own, boxes: ${J(TIME)} }); window.wrizoFlushNow(); return d.id; })()`);
  const soft = (js, label, timeout = 60000) => app.waitFor(js, { label, timeout }).then(() => true, () => false);
  const STANDS = "!!document.querySelector('.wz-world [data-split-atlas] [data-atlas][data-stands]')";
  await k.go('rd-page', { theme: 'plateau', tone: 'light' }); await ev(`location.hash = '#/world/${did}'; null`); const first = await soft(STANDS, 'the map'); await ev(HOOK); await sleep(1800);
  const stored = () => ev("window.wrizoFlushNow(); localStorage.getItem('writer-studio-journal-entries') + '|' + localStorage.getItem('writer-studio-projects')");
  const who = (id) => `[data-world-rows="people"] [data-world-card="${id}"] .wz-world-words`;
  // the road as it stands on the map, and how each ring lies to the place it is for
  const road = () => ev(`(() => { const s = window.wrizoAtlas.stage, c = document.querySelector('[data-split-atlas] canvas').getBoundingClientRect(), at = new Map(window.wrizoAtlas.things().map((t) => [t.id, t])), all = (q) => [...document.querySelectorAll('[data-split-atlas] ' + q)]; return {
    ways: all('[data-follow-road] [data-follow-leg]').map((g) => ({ n: g.dataset.n, drawn: ['.wz-follow-leg:not(.atlas-road-far)', '.atlas-road-far'].map((q) => (g.querySelector(q).getAttribute('d') || '').length) })),
    stops: all('[data-follow-stops] [data-follow-stop]').map((g) => { const t = at.get(g.dataset.followStop), [x, y] = s.screen(t.x, t.y), r = [...g.querySelectorAll('.wz-follow-ring')].map((e) => e.getBoundingClientRect()), b = g.querySelector('.wz-follow-badge').getBoundingClientRect();
      return { id: g.dataset.followStop, says: [...g.querySelectorAll('.wz-follow-badge text')].map((e) => e.textContent), names: [...g.querySelectorAll('.atlas-road-name')].map((e) => e.textContent), tip: g.dataset.tip, rings: r.length, round: r.every((q) => q.left - c.left < x && q.right - c.left > x && q.top - c.top < y && q.bottom - c.top > y), over: b.bottom - c.top <= y + 1, at: [Math.round(x), Math.round(y)], clear: x > 20 && y > 20 && x < c.width - 20 && y < c.height - 20 }; }),
    lit: document.querySelector('[data-follow-lit]')?.querySelector('[data-world-card]')?.dataset.worldCard ?? document.querySelector('[data-follow-lit][data-world-card]')?.dataset.worldCard ?? null, line: document.querySelector('[data-follow-said]')?.textContent ?? '', cam: ['x', 'y', 'zoom', 'tilt'].map((q) => Math.round(s.view.cam[q] * 1000) / 1000) }; })()`);
  const pictured = async () => { const had = await ev('window.__pics.length'); if (!(await ev("!!document.querySelector('[data-map-save]')"))) await k.press('[data-map-look-door]', 700); await soft("!!document.querySelector('[data-map-save]')", 'Save as Picture', 20000); await k.press('[data-map-save]', 400); return soft(`window.__pics.length > ${had}`, 'the picture', 60000); };

  await k.press(who('maren'), 900); const offered = await soft("!!document.querySelector('[data-follow-door]')", 'the mark'), none = await ev("document.querySelectorAll('[data-follow-leg]').length");
  ok('R1 her World: the new map stands, no road, and the person she chose is offered the mark', first && offered && none === 0, { first, offered, none });
  const was = await stored();

  // (her ways are worked out after the press: the rings stand at once, the ways when they are known)
  const drawn = (n, label) => soft(`(() => { const g = [...document.querySelectorAll('[data-split-atlas] [data-follow-road] [data-follow-leg]')]; return g.length === ${n} && g.every((e) => [...e.querySelectorAll('path')].some((q) => (q.getAttribute('d') || '').length > 20)); })()`, label, 40000);
  await k.press('[data-follow-door]', 1500); await drawn(2, 'her two ways'); await sleep(300); const r2 = await road(), by = Object.fromEntries(r2.stops.map((s) => [s.id, s]));
  ok('R2 pressed: the new map still stands, with her two ways in the Timeline’s order and a numbered ring round each place, one on the land she added among them', (await ev(STANDS)) && r2.ways.length === 2 && r2.ways.every((w) => w.drawn[0] + w.drawn[1] > 40)
    && by['ml-one']?.says[0] === '1' && by['ml-two']?.says[0] === '2' && by.light?.says[0] === '3' && /Day 9/.test(by.light.tip), r2);
  await k.shot('road-flat');

  const c = await ev("(() => { const r = document.querySelector('[data-split-atlas] canvas').getBoundingClientRect(); return [r.left + r.width * 0.4, r.top + r.height * 0.5]; })()");
  await ev(`(() => { const s = window.wrizoAtlas.stage; s.nearer(1.7, ${c[0]}, ${c[1]}); s.dirty = true; return null; })()`); await sleep(1200); const near = await road();
  await ev("window.wrizoAtlas.stage.stand('3d'); null"); await soft('window.wrizoAtlas.stage.view.cam.tilt > 0.4', 'the map stands up', 90000); await sleep(1500); const up = await road(); await k.shot('road-up');
  ok('R3 each ring stands round its place, and goes with it when she comes nearer and when the map stands up', [r2, near, up].every((r) => r.stops.length === 3 && r.stops.every((s) => s.round && s.over)) && J(near.stops.map((s) => s.at)) !== J(r2.stops.map((s) => s.at)) && up.cam[3] > 0.3, { off: [r2, near, up].map((r) => r.stops.filter((s) => !s.round || !s.over)), at: [r2, near, up].map((r) => r.stops.map((s) => s.at)), cam: up.cam });
  await ev("window.wrizoAtlas.stage.stand('2d'); null"); await sleep(1600);

  // near Cold Ford, so that the first way's other end is out of her sight; then Play
  await ev("(() => { const s = window.wrizoAtlas.stage, t = window.wrizoAtlas.things().find((v) => v.id === 'light'); s.whole(0); Object.assign(s.view.cam, { x: t.x, y: t.y }); s.view.cam.zoom *= 4; s.hold(); return null; })()"); await sleep(900); const off = await road();
  // the one at the way's head is seen by whatever draws it: a slow machine draws a frame or two in that second, and a look taken between them would miss it
  await ev("(() => { window.__heads = 0; const see = () => { const n = [...document.querySelectorAll('[data-split-atlas] .atlas-road-head')].filter((e) => e.getAttribute('display') !== 'none').length; window.__heads = Math.max(window.__heads, n); }; window.__seeHeads = new MutationObserver(see); window.__seeHeads.observe(document.querySelector('[data-split-atlas]'), { subtree: true, childList: true, attributes: true, attributeFilter: ['display', 'transform', 'd'] }); return null; })()");
  await k.press('[data-follow-play]', 500); const lit1 = await road(); let drawing = 0, both = false, lit2 = null;
  for (let i = 0; i < 40 && !(drawing && both && lit2); i += 1) { const q = await ev('window.__heads'), now = await road(); drawing = Math.max(drawing, q); if (now.lit === 'e3') lit2 = now.lit; both ||= ['ml-one', 'ml-two'].every((id) => now.stops.find((s) => s.id === id)?.clear); await sleep(60); }
  ok('R4 Play: the Timeline’s event is lit, the way draws itself with the person at its head, and the map goes to where the two places are', !off.stops.find((s) => s.id === 'ml-two').clear && lit1.lit === 'e1' && lit2 === 'e3' && drawing === 1 && both, { off: off.stops.map((s) => [s.id, s.clear]), lit1: lit1.lit, lit2, drawing, both });
  if (await ev("document.querySelector('[data-follow-play]').getAttribute('aria-pressed') === 'true'")) await k.press('[data-follow-play]', 400);

  await ev("document.querySelector('[data-world-other=\"people\"]')?.click(); window.wrizoAtlas.stage.whole(0); null"); await sleep(900); await k.press(who('tam'), 1200); await drawn(4, 'the ways of two people'); await sleep(300); const two = await road(), meets = two.stops.find((s) => s.id === 'light');
  ok('R5 a second person: two colors, their names at their first stops, and two rings where they meet', J([...new Set(two.ways.map((w) => w.n))].sort()) === '["1","2"]' && meets?.rings === 2 && two.stops.flatMap((s) => s.names).sort().join() === 'Maren Oake,Tam Reed', two.stops);
  await k.shot('road-two');

  const a = await pictured(); await k.key('Escape', 'Escape', 27, 0, 900); const gone = await road().catch(() => null), cam = gone?.cam, b = await pictured(), c2 = await pictured(), change = a && b ? await ev(DIFFER(0, 1)) : -1, still = b && c2 ? await ev(DIFFER(1, 2)) : -1;
  ok('R6 a picture she saves while the road stands carries it, one saved after Escape does not, and nothing of hers was written', a && b && change > 250 && still < change / 5 && (await stored()) === was, { a, b, change, still });
  ok('R7 put away: no road, and the same map stands where she had it', gone?.ways.length === 0 && gone.stops.length === 0 && (await ev(STANDS)) && J((await road()).cam) === J(cam), gone);
});
