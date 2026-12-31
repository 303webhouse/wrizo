// FOLLOW A PERSON, WITH THE NEW MAP IN THE WORLD ROOM (MAPS; Dec 31). The new map cannot draw a road yet, so while a road stands the Map is today's drawing, and the new one comes back when the road is put away.
//   W1  the World room: the new map stands, no road, and a chosen person is offered the mark
//   W2  the mark pressed: her road draws itself, stop by stop, on today's drawing
//   W3  the mark again: the road is gone and the new map is back
// RED before SplitBoard's `plain` (W2). Run (from apps/desktop; dist-web built): node scripts/harness/atlas-follow-dec31.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('ATLAS-FOLLOW PARKED: PASS (0 records) - a new file; it parks nothing'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1', WS_WEBGL: '1' });
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'atlas-follow-dec31');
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

  await app.emulateDpr(1, 2048, 1152);
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await app.goto('/?reorg=1');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); localStorage.setItem('wrizo-theme', 'plateau'); null");
  await app.reload(); await up();
  const did = await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'fl-page', text: 'The harbour book.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    for (const [id, text, boxes] of ${J(BOARDS)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes, ...(id === 'fl-map' ? { strokes: ${J([SCALE_LINE])} } : {}) });
    window.wrizoFlushNow(); return d.id; })()`);
  const world = async () => { await ev(`history.replaceState(null, '', '/?reorg=1#/world/${did}'); null`); await app.reload(); await up(); await soft("!!document.querySelector('.wz-world [data-world-rows=\"people\"] [data-world-card]') "); await ev(HOOK); await sleep(1200); };
  await world();

  const NEWMAP = "!!document.querySelector('.wz-world [data-split-atlas] [data-atlas][data-stands]')";
  const first = await soft(NEWMAP, 60000);
  await press(who('maren'), 900);
  const door = await soft("!!document.querySelector('[data-follow-door]')", 60000);
  const before = await road();
  ok('W1 the World room: the new map stands, no road, and the chosen person is offered the mark', first && door && before.legs.length === 0, J({ first, door, legs: before.legs }));
  await sleep(1500);
  await press('[data-follow-door]', 900);
  const stands = await soft("document.querySelectorAll('[data-follow-road] [data-follow-leg]').length >= 2", 60000);
  const on = await road();
  await shot('road-2048');
  ok('W2 the mark pressed: her road stands, stop by stop, on today\u2019s drawing', stands && !!on.stops.light && await ev("!!document.querySelector('.wz-world [data-split-board-canvas] [data-map-land]') && !document.querySelector('[data-split-atlas]')"), J({ stands, on }));
  await press('[data-follow-door]', 1500);
  const back = await soft(NEWMAP, 60000);
  const after = await road();
  await shot('road-put-away-2048');
  ok('W3 the mark again: the road is gone and the new map is back', back && after.legs.length === 0, J({ back, legs: after.legs }));
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`); }
const whole = fails === 0 && checks.length === 3;
console.log(whole ? `\nATLAS-FOLLOW VERIFY: PASS (${checks.length} checks)` : `\nATLAS-FOLLOW VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(whole ? 0 : 1);
