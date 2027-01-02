// map-follow-dec24.mjs - FOLLOW A PERSON ACROSS HER MAP (MAPS; Fable, Dec 24, follow-a-person-brief-dec24.md): the World room's one mark, the road it draws, Play, a second person, where they meet, the mark
// on a person's own screen, and nothing written. Driven by the mouse and the keyboard.
//   F1  no mark before a person is chosen, and none for one with a single stop
//   F2  Maren chosen: one mark on the Map's head, named for her to the eye and to a screen reader
//   F3  pressed: two ways, three stops numbered in the Timeline's order; her opened Card is put away
//   F4  the event with no place on the Map is counted, and the line pressed shows it: under the Map while another list stands, at the Timeline's foot when that is open
//   F5  a stop's words on hover: its When and the event's first line
//   F6  Play brings the Timeline forward: the line stands on the first stop, goes on, its event is lit in the Timeline; Space stops it
//   F7  a second name pressed: two roads in two colours, their names at their first stops, two rings where they meet
//   F8  a picture saved while the road stands carries it; one saved after Escape does not
//   F9  Escape takes it all away; the store is the same before and after, byte for byte
//   F10 on her own screen the same mark opens the room with her road drawn
//   F11 with reduced motion the whole road stands at once while Play steps
//   F12 at 1366 the road stands inside the Map
//   F13 in every theme the road has an ink of its own, the line under the Map can be read (4.5 to 1), and the followed and the lit rows show
//   F14 where a ring stands the place's name stands clear of it, and goes back where it was when the road is put away
//   F15 in every theme the followed row's mark can be told from its row in the drawn picture (3 to 1)
//   F16 each leg says its days, small, in its line's ink, once to a pair of places (How Long Does It Take?; the Map has a scale of her own)
// The frames go to $RUNNER_TEMP/suite/map-follow-dec24. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-follow-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('MAP-FOLLOW PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-follow-dec24');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 600) });
const LAND = fs.readFileSync(new URL('../frames/arbor-world-frames.mjs', import.meta.url), 'utf8').match(/^const LAND = '(.*)';/m)[1];

const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const person = (id, text, y) => card(id, text, 0.05, y, { cardKind: 'person' });
const place = (id, text, x, y) => card(id, text, x, y, { cardKind: 'place' });
const event = (id, text, y, when) => card(id, text, 0.05, y, when ? { fields: { when } } : {});
const SCALE_LINE = { points: Array.from({ length: 9 }, (_, i) => ({ x: 0.1 + (0.1 * i) / 8, y: 0.5 })) };
const BOARDS = [
  ['fl-cast', 'People', [def('person', 'Person'), person('maren', 'Maren Oake\nHarbourmaster.', 0.05), person('tam', 'Tam Reed\nFerryman.', 0.2), person('bo', 'Bo\nA boy.', 0.35)]],
  ['fl-map', 'Map', [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held: LAND, view: '3d', at: AT } }, def('place', 'Place'),
    place('light', 'Tern Light', 0.74, 0.14), place('ford', 'Hollin Ford', 0.24, 0.22), place('stair', 'Salt Stair', 0.5, 0.44), card('scale', '10 miles #scale', 0.07, 0.512, { w: 0.16, h: 0.04 })]],
  ['fl-time', 'Timeline', [event('e1', 'Maren sails from Tern Light.', 0.05, 'Day 1'), event('e2', 'Tam waits at Hollin Ford.', 0.15, 'Day 2'), event('e3', 'Maren crosses at Hollin Ford.', 0.25, 'Day 3'),
    event('e4', 'Maren and Tam part on Salt Stair.', 0.35, 'Day 4'), event('e5', 'Maren writes her letters.', 0.45), event('e6', 'Tam rows back to Tern Light.', 0.55, 'Day 6'), event('e7', 'Bo sleeps on Salt Stair.', 0.65)]],
];
// the file as the browser would have saved it: kept here instead of downloaded
const HOOK = `(() => { if (window.__pics) return true; window.__pics = []; const blobs = new Map(), make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { const u = make(o); blobs.set(u, o); return u; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download && /\\.png$/.test(this.download)) { window.__pics.push(blobs.get(this.href)); return; } return click.call(this); }; return true; })()`;
// what the eye gets: the road's own ink, the line's words against their ground, and the two rows' marks
const READABLE = `(() => { const rgb = (c) => { const n = (c.match(/[\\d.]+/g) || []).map(Number); return c.startsWith('color(') ? n.slice(0, 3).map((v) => v * 255).concat(n.slice(3)) : n; };
  const lum = (c) => rgb(c).slice(0, 3).map((v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const leg = document.querySelector('[data-follow-road] path.wz-follow-leg'), line = document.querySelector('[data-follow-line]'), said = document.querySelector('[data-follow-said]');
  if (!leg || !line || !said) return null;
  const ink = getComputedStyle(said).color, under = getComputedStyle(line).backgroundColor, a = lum(ink), b = lum(under);
  const row = document.querySelector('.wz-world-row[data-followed]'), lit = document.querySelector('.wz-world-row[data-follow-lit]');
  return { stroke: getComputedStyle(leg).stroke, ink, under, ground: rgb(under)[3] === 0 ? 'clear' : 'filled', contrast: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10,
    row: !!row && [row, row.querySelector('.wz-world-portrait')].some((e) => !!e && getComputedStyle(e).boxShadow !== 'none'), lit: !!lit && getComputedStyle(lit).boxShadow !== 'none' }; })()`;
// how many of two saved pictures' points differ, on a copy a tenth their width
// how far each stop's name keeps from its ring (the outer one where people meet), in screen points; under 0, the ring lies over it
// (the Project's room draws its places with data-split-box: the first helper, and the app with it, asked for data-box-id and found none)
const CLEAR = `[...document.querySelectorAll('[data-follow-stops] [data-follow-stop]')].map((g) => { const name = document.querySelector('.wz-place[data-split-box="' + g.dataset.followStop + '"] .wz-place-name');
  const rings = [...g.querySelectorAll('circle.wz-follow-ring')].map((c) => c.getBoundingClientRect()); if (!name || !rings.length) return { id: g.dataset.followStop, gap: -99 };
  const r = name.getBoundingClientRect(), ring = rings.reduce((a, b) => (b.width > a.width ? b : a)), cx = ring.left + ring.width / 2, cy = ring.top + ring.height / 2, top = r.top + r.height * 0.12, bottom = r.bottom - r.height * 0.12;
  return { id: g.dataset.followStop, gap: Math.round((Math.hypot(Math.max(r.left, Math.min(cx, r.right)) - cx, Math.max(top, Math.min(cy, bottom)) - cy) - ring.width / 2) * 10) / 10 }; })`;
const NAMES = `[...document.querySelectorAll('[data-world-panel="map"] .wz-place-name')].map((n) => { const r = n.getBoundingClientRect(); return [n.textContent, Math.round(r.left), Math.round(r.top)]; })`;
// the followed row's mark as it was drawn: the strongest of its first ten points against the row's own ground at its far end, read from the screenshot, so that any way of drawing it counts
const MARKED = (png) => `(async () => { const row = document.querySelector('.wz-world-row[data-followed]'); if (!row) return 0; const r = row.getBoundingClientRect();
  const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,${png}')).blob()), c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const x = c.getContext('2d'); x.drawImage(bmp, 0, 0);
  const lum = (px, py) => [...x.getImageData(Math.round(px), Math.round(py), 1, 1).data].slice(0, 3).map((v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const at = r.top + r.height / 2, ground = lum(r.right - 4, at); let best = 1;
  const pr = row.querySelector('.wz-world-portrait')?.getBoundingClientRect(), py = pr ? pr.top + pr.height / 2 : at;   // in Nomad the mark is a ring round the portrait (the bar at the row's edge lay behind it)
  for (const [px, y] of [...Array.from({ length: 9 }, (_, i) => [r.left + i + 1, at]), ...(pr ? [-3, -2, -1].map((d) => [pr.left + d, py]) : [])]) { const l = lum(Math.max(0, px), y); best = Math.max(best, (Math.max(l, ground) + 0.05) / (Math.min(l, ground) + 0.05)); }
  return Math.round(best * 10) / 10; })()`;
const DIFFER = (a, b) => `(async () => { const get = async (blob) => { const bmp = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = 300; c.height = 188; const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, 300, 188); return x.getImageData(0, 0, 300, 188).data; };
  const p = await get(window.__pics[${a}]), q = await get(window.__pics[${b}]); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 30) n += 1; return n; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 45000);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; })()`);
  const press = async (sel, wait = 700) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + Math.min(r.w / 2, 60)), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); return true; };
  const key = async (k, code, vk) => { for (const type of [k === ' ' ? 'keyDown' : 'rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, ...(type === 'keyDown' ? { text: ' ', unmodifiedText: ' ' } : {}) }); await sleep(250); };
  const who = (id) => `[data-world-rows="people"] [data-world-card="${id}"] .wz-world-words`;
  const stored = () => ev("window.wrizoFlushNow(); localStorage.getItem('writer-studio-journal-entries') + '|' + localStorage.getItem('writer-studio-projects')");
  // the road as it stands: its ways, its stops with their numbers, the line under the Map
  const road = () => ev(`(() => { const all = (s) => [...document.querySelectorAll(s)]; return {
    legs: all('[data-follow-road] [data-follow-leg]').map((g) => g.dataset.n),
    stops: Object.fromEntries(all('[data-follow-stops] [data-follow-stop]').map((g) => [g.dataset.followStop, { numbers: [...g.querySelectorAll('.wz-follow-badge text')].map((t) => t.textContent).join('|'), meet: g.hasAttribute('data-meet'), names: [...g.querySelectorAll('.wz-follow-name text:not(.wz-follow-under)')].map((t) => t.textContent), tip: g.dataset.tip }])),
    line: document.querySelector('[data-follow-said]')?.textContent ?? null, off: document.querySelector('[data-follow-off-press]')?.textContent ?? null,
    lit: document.querySelector('[data-follow-lit]')?.querySelector('[data-world-card]')?.dataset.worldCard ?? document.querySelector('[data-follow-lit][data-world-card]')?.dataset.worldCard ?? null }; })()`);
  const pictured = async () => { const had = await ev('window.__pics.length'); if (!(await ev("!!document.querySelector('[data-map-strip]')"))) await press('[data-map-look-door]', 500); await soft("!!document.querySelector('[data-map-save]')", 15000); await press('[data-map-save]', 300); return soft(`window.__pics.length > ${had}`, 30000); };

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/?reorg=1');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); localStorage.setItem('wrizo-theme', 'plateau'); localStorage.setItem('wrizo-atlas', '0'); null");   // MAPS, Dec 31: a check of today's drawing asks for it (the new map's hand-over to a road is atlas-follow-dec31's)
  await app.reload(); await up();
  const did = await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'fl-page', text: 'The harbour book.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    for (const [id, text, boxes] of ${J(BOARDS)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes, ...(id === 'fl-map' ? { strokes: ${J([SCALE_LINE])} } : {}) });
    window.wrizoFlushNow(); return d.id; })()`);
  const world = async () => { await ev(`history.replaceState(null, '', '/?reorg=1#/world/${did}'); null`); await app.reload(); await up(); await soft("!!document.querySelector('.wz-world [data-world-rows=\"people\"] [data-world-card]') && !!document.querySelector('.wz-world .wz-split-board-canvas [data-map-land][data-painted], .wz-world .wz-split-board-canvas canvas[data-map-look]')"); await ev(HOOK); await sleep(1200); };
  await world();

  // F1: none before a person is chosen, none for one stop
  const none = await ev("!!document.querySelector('[data-follow-door]')");
  await press(who('bo'), 900);
  const boDoor = await ev("!!document.querySelector('[data-follow-door]')");
  await press('[data-world-close]', 500);
  ok('F1 no mark before a person is chosen, and none for one with a single stop', !none && !boDoor, J({ none, boDoor }));

  // F2: the mark, named for her
  const before = await stored();
  await press(who('maren'), 900);
  await soft("!!document.querySelector('[data-world-panel=\"map\"] [data-follow-door]')", 8000);
  const names0 = await ev(NAMES);
  const door = await ev("(() => { const b = document.querySelector('[data-world-panel=\"map\"] > .wz-world-head [data-follow-door]'); return b && { label: b.getAttribute('aria-label'), tip: b.dataset.tip }; })()");
  ok('F2 Maren chosen: one mark on the Map’s head, named for her', door?.label === 'Follow Maren Oake' && door?.tip === 'Follow Maren Oake' && (await ev("document.querySelectorAll('[data-follow-door]').length")) === 1, J(door));

  // F3: the road
  await press('[data-follow-door]', 900);
  await soft("document.querySelectorAll('[data-follow-road] [data-follow-leg]').length >= 2", 8000);
  const one = await road(), shut = await ev("!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')");
  ok('F3 two ways, three stops numbered in the Timeline’s order, her Card put away', one.legs.length === 2 && one.stops.light?.numbers === '1' && one.stops.ford?.numbers === '2' && one.stops.stair?.numbers === '3' && shut, J({ one, shut }));
  await shot('one-road-2560');

  // F4: off the map (Dec 31: People and the Timeline share the map's right side, so the Timeline's foot is reached by scrolling its list)
  await ev("document.querySelector('[data-follow-off-press]')?.scrollIntoView({ block: 'nearest' }); null"); await sleep(200);
  await press('[data-follow-off-press]', 400);
  const offs = await ev("[...document.querySelectorAll('[data-follow-off] li')].map((e) => e.textContent)");
  // SUCCESSOR (Fable, Jan 1: L137's three tabs; one list stands at a time). The old line wanted the count at the Timeline's foot while the People list stood beside it:
  //> ok('F4 one event not on this map, counted at the foot of the Timeline, and shown when pressed', … (await ev("!!document.querySelector('[data-world-rows=\"timeline\"] [data-follow-off]')")), …);
  const atFoot = async () => ev("[!!document.querySelector('[data-world-rows=\"timeline\"] [data-follow-off]'), !!document.querySelector('[data-follow-line] [data-follow-off]')]"), underMap = await atFoot(); await press('[data-world-other="timeline"]', 500); const inList = await atFoot(); await press('[data-world-other="people"]', 500);
  ok('F4 one event not on this map is counted, and shown when pressed: under the Map while the People list stands, at the Timeline\u2019s foot when that is open', one.off === '1 not on this map' && offs.length === 1 && /Maren writes her letters/.test(offs[0]) && J(underMap) === '[false,true]' && J(inList) === '[true,false]', J({ off: one.off, offs, underMap, inList }));
  await press('[data-follow-off-press]', 300);

  // F5: a stop's words
  const ring = await rect('[data-follow-stop="stair"] .wz-follow-badge rect');
  if (ring) { await app.mouseMove(Math.round(ring.l + ring.w / 2), Math.round(ring.t + ring.h / 2)); await sleep(700); }
  const tip = await ev("[...document.querySelectorAll('body > *')].map((e) => e.textContent).find((t) => /part on Salt Stair/.test(t ?? '') && t.length < 120) ?? null");
  await shot('tip-2560');
  ok('F5 on hover a stop says its When and the event’s first line', /Day 4 · Maren and Tam part on Salt Stair/.test(tip ?? ''), J(tip));
  await app.mouseMove(5, 5); await sleep(300);

  // F6: Play
  await press('[data-follow-play]', 250);
  const first = await road();
  await sleep(1300);
  const second = await road();
  await key(' ', 'Space', 32);
  const stopped = await road(); await sleep(1600);
  const later = await road(), pressed = await ev("document.querySelector('[data-follow-play]').getAttribute('aria-pressed')");
  ok('F6 Play goes stop by stop with the line and the Timeline, and Space stops it', /^1 · Day 1 · Maren sails/.test(first.line) && first.lit === 'e1' && /^2 · Day 3 · Maren crosses/.test(second.line) && second.lit === 'e3' && later.line === stopped.line && pressed === 'false' && first.legs.length === 0 && second.legs.length === 1,
    J({ first: [first.line, first.lit, first.legs.length], second: [second.line, second.lit, second.legs.length], stopped: stopped.line, later: later.line, pressed }));
  await key(' ', 'Space', 32); await sleep(3200);

  // F7: two roads (Fable, Jan 1: Play brought the Timeline forward; her people are one press away)
  await press('[data-world-other="people"]', 500);
  await press(who('tam'), 900);
  await soft("document.querySelectorAll('[data-follow-road] [data-follow-leg]').length >= 4", 8000);
  const two = await road(), rows = await ev("['maren','tam'].map((id) => document.querySelector(`[data-world-card=\"${id}\"]`)?.closest('.wz-world-row[data-followed]')?.style.getPropertyValue('--wz-follow-row') ?? null)");
  ok('F7 two roads in two colours, their names at their first stops, two rings where they meet', two.legs.filter((n) => n === '1').length === 2 && two.legs.filter((n) => n === '2').length === 2 && two.stops.stair?.meet && !two.stops.light?.meet &&
    two.stops.light?.names.includes('Maren Oake') && two.stops.ford?.names.includes('Tam Reed') && !!rows[0] && !!rows[1] && rows[0] !== rows[1], J({ two, rows }));
  await app.mouseMove(5, 5); await sleep(400);
  await shot('two-roads-2560');
  const gaps = await ev(CLEAR);
  await soft("document.querySelectorAll('[data-follow-road] [data-follow-days]').length >= 3", 15000);
  const times = await ev("[...document.querySelectorAll('[data-follow-road] [data-follow-days]')].map((g) => { const w = g.querySelector('text:not(.wz-follow-under)'), leg = document.querySelector(`[data-follow-road] [data-follow-leg][data-n=\"${g.dataset.n}\"] path.wz-follow-leg`); return { words: w.textContent, ink: getComputedStyle(w).fill, line: leg ? getComputedStyle(leg).stroke : null }; })");
  await shot('two-roads-days-2560');
  ok('F16 each leg says its days, small, in its line’s ink, once to a pair of places', times.length === 3 && times.every((x) => /^(a few hours|half a day|[\d½]+ days?)$/.test(x.words) && x.ink === x.line), J(times));

  // F8: a picture saved while they stand carries them
  const had = await pictured();
  await press('[data-map-look-door]', 400);
  await key('Escape', 'Escape', 27); await sleep(700);
  const gone = await road();
  const had2 = await pictured();
  const differ = had && had2 ? await ev(DIFFER(0, 1)) : -1;
  ok('F8 a picture saved while the road stands carries it, and one saved after does not', had && had2 && differ > 60 && differ < 12000, J({ had, had2, differ }));

  // F9: Escape took it all away, and nothing was written
  await press('[data-map-look-door]', 400);
  const after = await stored();
  ok('F9 Escape takes it all away and the store is the same, byte for byte', gone.legs.length === 0 && Object.keys(gone.stops).length === 0 && gone.line === null && gone.off === null && before === after, J({ gone, same: before === after, lengths: [before.length, after.length] }));
  const names1 = await ev(NAMES);
  ok('F14 where a ring stands the place’s name stands clear of it, and goes back when the road is put away', gaps.length === 3 && gaps.every((g) => g.gap >= 0) && names0.length === 3 && J(names0) === J(names1), J({ gaps, names0, names1 }));

  // F10: from her own screen
  await press('[data-world-card="maren"] .wz-world-portrait', 1800);
  const onHers = await soft("!!document.querySelector('.wz-who-tools [data-follow-door]')", 10000);
  const hers = onHers ? await ev("document.querySelector('.wz-who-tools [data-follow-door]').getAttribute('aria-label')") : null;
  if (onHers) await shot('person-2560');
  await press('.wz-who-tools [data-follow-door]', 2600);
  await soft("document.querySelectorAll('[data-follow-road] [data-follow-leg]').length >= 2", 12000);
  const came = await road();
  ok('F10 on her own screen the same mark opens the room with her road drawn', onHers && hers === 'Follow Maren Oake' && came.legs.length === 2 && came.stops.light?.numbers === '1' && /#\/world\//.test(await ev('location.href')), J({ onHers, hers, came: [came.legs.length, came.stops.light?.numbers] }));

  // F11: reduced motion
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await key('Escape', 'Escape', 27); await sleep(500);
  await press(who('maren'), 900); await press('[data-follow-door]', 900);
  await press('[data-follow-play]', 250);
  const whole = await road();
  const masks = await ev("document.querySelectorAll('[data-follow-road] mask').length");
  await sleep(1800);
  const next = await road();
  ok('F11 with reduced motion the whole road stands at once while Play steps', whole.legs.length === 2 && masks === 0 && /^1 · /.test(whole.line) && /^2 · /.test(next.line) && next.legs.length === 2, J({ whole: [whole.legs.length, whole.line], next: [next.legs.length, next.line], masks }));
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  await key('Escape', 'Escape', 27);

  // F12: at 1366
  await app.emulateDpr(1, 1366, 768); await world();
  await press(who('maren'), 900); await press('[data-follow-door]', 1200);
  await soft("document.querySelectorAll('[data-follow-road] [data-follow-leg]').length >= 2", 8000);
  const stops = await ev("[...document.querySelectorAll('[data-follow-stops] circle.wz-follow-ring')].map((c) => { const r = c.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; })");
  await press('[data-follow-play]', 4200);
  const small = await road(), box = await rect('[data-world-panel="map"] .wz-split-board-wrap'), line = await rect('[data-follow-line]');
  await shot('one-road-1366');
  ok('F12 at 1366 the road stands inside the Map, the line at its foot', small.stops.light?.numbers === '1' && !!box && !!line && stops.length >= 3 && stops.every((c) => c.l >= box.l - 2 && c.r <= box.r + 2 && c.t >= box.t - 2 && c.b <= box.b + 2) && line.b <= box.b + 2, J({ box, line, stops, off: small.off }));

  // F13: every theme
  await app.emulateDpr(1, 2560, 1250);
  const seen = {}, marks = {};
  for (const theme of ['machina', 'flux', 'nomad', 'plateau']) {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); null`); await world();
    await press(who('maren'), 900); await press('[data-follow-door]', 1500);
    await soft("document.querySelectorAll('[data-follow-road] [data-follow-leg]').length >= 2", 8000);
    // SUCCESSOR (Fable, Jan 1: one list stands at a time). The old lines read both rows after Play:
    //> seen[theme] = await ev(READABLE); marks[theme] = await ev(MARKED(await app.screenshot()));
    await app.mouseMove(5, 5); await sleep(400); const people = await ev("(() => { const row = document.querySelector('.wz-world-row[data-followed]'); return !!row && [row, row.querySelector('.wz-world-portrait')].some((e) => !!e && getComputedStyle(e).boxShadow !== 'none'); })()"); marks[theme] = await ev(MARKED(await app.screenshot()));
    await press('[data-follow-play]', 300); await soft("document.querySelectorAll('[data-follow-road] [data-follow-leg]').length === 1", 6000); await key(' ', 'Space', 32); await app.mouseMove(5, 5); await sleep(500);   // stopped at the second stop: at the first no way is drawn yet (Fable, Dec 24)
    seen[theme] = { ...(await ev(READABLE)), row: people };
    await shot(`theme-${theme}-2560`);
    if (theme === 'machina') { await press('[data-world-other="people"]', 500); await press(who('tam'), 1500); await app.mouseMove(5, 5); await sleep(600); await shot('two-roads-machina-2560'); }
  }
  const poor = Object.entries(seen).filter(([, v]) => !v || v.stroke === 'none' || v.ground === 'clear' || !(v.contrast >= 4.5) || !v.row || !v.lit);
  ok('F13 in every theme the road has an ink of its own, its line can be read, and the followed and lit rows show', Object.keys(seen).length === 4 && poor.length === 0, J(seen));
  ok('F15 in every theme the followed row’s mark can be told from its row', Object.keys(marks).length === 4 && Object.values(marks).every((v) => v >= 3), J(marks));

});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 16 ? `MAP-FOLLOW VERIFY: FAIL (${failed} of ${checks.length})` : `MAP-FOLLOW VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 16 ? 1 : 0);
