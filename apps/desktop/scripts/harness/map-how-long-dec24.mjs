// map-how-long-dec24.mjs - HOW LONG DOES IT TAKE? (MAPS; Fable, Dec 24, how-long-does-it-take-brief-dec24.md): with the Ruler in hand, one place pressed and then another; the way drawn, its line at the Map's
// foot, on foot, horse, cart and ship; her own unit, no scale, a star chart and a town; nothing kept. Driven by the mouse, on a Map's own Board.
//   H1  nothing of it is loaded until the Ruler is in hand
//   H2  two places pressed: the way draws and its line says how far and how long on foot; no Card opens
//   H3  on a horse and by cart it says their days; by ship, between two places inland, "No way there.", and nothing drawn
//   H4  a third press goes on from the second; the mark that clears takes it all off
//   H5  a drag still measures, and leaves the way as it is
//   H6  over the water: on foot to the shore, by ship, and ashore on the far side, each said and each drawn in its own line; by ship alone the way goes by sea
//   H7  with no scale it draws the way and asks as the Ruler does; her answer is saved as the Ruler saves it, with one Undo
//   H8  a unit of her own: the day's march is empty and asked for; typed, the line says days; it goes when the Ruler is put away
//   H9  a star chart takes the ship alone and draws a straight line; a town has no ship and goes by its streets
//   H10 the Ruler put away takes the way and the line, and nothing was written
//   H11 a rolled land: the way stands within 200 ms of the second press
//   H12 in every theme the line can be read (4.5 to 1) and the way shows, 3 to 1 or better against the drawn ground under it
//   H13 at 1366 the line stands inside the Map and over nothing of the Ruler's row
//   H15 on Flux's dark land the Ruler's own measure shows too, 3 to 1 or better, and its words read (Fable, Dec 24, 11:18 pm)
//   H14 where there is no way at all (a river her cart cannot cross, no sea to go round) it says so, and no number
//   H16 a place out in open water, with no dry ground within reach, is reached by ship, and the line says so
// The frames go to $RUNNER_TEMP/suite/map-how-long-dec24. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-how-long-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('MAP-HOW-LONG PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-how-long-dec24');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 700) });

// ---- the lands, a star chart and a town, made here by the app's own code
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const built = await build({ stdin: { contents: "export { hold, read, heightAt, W, H } from '../../land/land'; export { rollStars, rollTown } from './roll'; export { holdScene } from './scene';", resolveDir: path.join(DESKTOP, 'src', 'studio', 'map', 'worlds'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const drawn = (where) => { const z = new Uint8Array(m.W * m.H).fill(60); for (let j = 0; j < m.H; j += 1) for (let i = 0; i < m.W; i += 1) if (where(i, j)) z[j * m.W + i] = 105; return m.hold({ shape: 'drawn', side: 'west', z }); };
// the mainland and, east of a strait, an island
const LAND = drawn((i, j) => j >= 5 && j <= 55 && ((i >= 5 && i <= 70) || (i >= 80 && i <= 91)));
const ARBOR = fs.readFileSync(new URL('../frames/arbor-world-frames.mjs', import.meta.url), 'utf8').match(/^const LAND = '(.*)';/m)[1];
const STARS = m.holdScene(m.rollStars('cluster', 7)), town = m.rollTown('crossroads', 5), TOWN = m.holdScene(town);
// two dry places on the rolled land, far apart, and two on its shore
const rolled = m.read(ARBOR), h = (x, y) => m.heightAt(rolled, x, y / 0.625);
const dry = (from, to, pick) => { let best = null; for (let y = 0.1; y < 0.55; y += 0.01) for (let x = from; x < to; x += 0.01) { if (h(x, y) < 0.02 || h(x, y) > 0.35) continue; const score = pick(x, y); if (!best || score > best.score) best = { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, score }; } return best; };
const wet = (x, y) => [[0.03, 0], [-0.03, 0], [0, 0.03], [0, -0.03]].some(([dx, dy]) => h(x + dx, y + dy) < 0);
const P = dry(0.05, 0.45, (x, y) => -Math.abs(y - 0.3) - x), Q = dry(0.55, 0.95, (x, y) => -Math.abs(y - 0.35) + x);
const S = dry(0.05, 0.5, (x, y) => (wet(x, y) ? 1 - Math.abs(y - 0.15) : -9)), T = dry(0.5, 0.95, (x, y) => (wet(x, y) ? 1 - Math.abs(y - 0.45) : -9));

const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 1, text, updatedAt: AT, ...extra });
const def = { id: 'kind-place', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'place', name: 'Place', fields: [] } };
const place = (id, text, x, y) => card(id, text, x, y, { cardKind: 'place' });
const scaleCard = (words) => card('scale', `${words} #scale`, 0.07, 0.512, { w: 0.16, h: 0.04 });
const scaleStroke = { points: Array.from({ length: 9 }, (_, i) => ({ x: 0.1 + (0.1 * i) / 8, y: 0.5 })) };
const map = (held, places, words) => ({ boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held, at: AT } }, def, ...places, ...(words ? [scaleCard(words)] : [])], strokes: words ? [scaleStroke] : [] });
const MAIN = [place('varn', 'Varn', 0.2, 0.25), place('ford', "Orrin's Ford", 0.6, 0.25), place('tarn', 'Tarn', 0.6, 0.45), place('east', 'Eastreach', 0.71, 0.3), place('isle', 'Hale', 0.86, 0.3)];
const BOARDS = {
  'hl-main': map(LAND, MAIN, '10 miles'),
  'hl-rock': map(LAND, [place('east', 'Eastreach', 0.71, 0.3), place('rock', 'Gull Rock', 0.79, 0.45), place('reef', 'Far Reef', 0.79, 0.3)], '10 miles'),
  // a Map with no land of its own, a river of hers across it from top to bottom
  'hl-wall': (() => { const b = map(LAND, [place('a', 'Varn', 0.2, 0.25), place('b', 'Selle', 0.6, 0.25)], '10 miles'); delete b.boxes[0].land; b.strokes.push({ points: Array.from({ length: 60 }, (_, i) => ({ x: 0.45, y: (2 * i) / 59 })), line: 'river' }); return b; })(),
  'hl-none': map(LAND, [place('varn', 'Varn', 0.2, 0.25), place('ford', "Orrin's Ford", 0.6, 0.25)]),
  'hl-own': map(LAND, [place('varn', 'Varn', 0.2, 0.25), place('ford', "Orrin's Ford", 0.6, 0.25)], '3 varsts'),
  'hl-stars': map(STARS, [place('one', 'Ilo', 0.2, 0.2), place('two', 'Sefe', 0.6, 0.4)], '10 light years'),
  'hl-town': map(TOWN, (() => { const a = town.streets[0].line[0], b = town.roads[town.roads.length - 1].line.at(-1), c = (p, id, n) => place(id, n, Math.round((p[0] / 1600) * 1000) / 1000, Math.round((p[1] / 1600) * 1000) / 1000); return [c(a, 'gate', 'The Gate'), c(b, 'inn', 'The Inn')]; })(), '100 yards'),
  'hl-road': (() => { const b = map(ARBOR, [place('p', 'Varn', P.x, P.y), place('q', "Orrin's Ford", Q.x, Q.y), place('s', 'Selle', S.x, S.y), place('t', 'Tern Light', T.x, T.y)], '40 miles');
    // her own road, bent through the middle of the land
    const mid = { x: (P.x + Q.x) / 2, y: Math.max(P.y, Q.y) + 0.06 }, leg = (a, z) => Array.from({ length: 30 }, (_, i) => ({ x: a.x + ((z.x - a.x) * i) / 29, y: a.y + ((z.y - a.y) * i) / 29 }));
    b.strokes.push({ points: [...leg(P, mid), ...leg(mid, Q).slice(1)], line: 'road' }); return b; })(),
};

const READABLE = `(() => { const rgb = (c) => { const n = (c.match(/[\\d.]+/g) || []).map(Number); return c.startsWith('color(') ? n.slice(0, 3).map((v) => v * 255).concat(n.slice(3)) : n; };
  const lum = (c) => rgb(c).slice(0, 3).map((v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const said = document.querySelector('[data-howlong-said]'), line = document.querySelector('[data-howlong]'), road = document.querySelector('[data-howlong-road] path');
  if (!said || !line || !road) return null;
  const a = lum(getComputedStyle(said).color), under = getComputedStyle(line).backgroundColor, b = lum(under), r = road.getBoundingClientRect();
  return { ground: rgb(under)[3] === 0 ? 'clear' : 'filled', contrast: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10, stroke: getComputedStyle(road).stroke, wide: Math.round(r.width) }; })()`;

// a screenshot's pixels (8-bit RGB or RGBA, not interlaced), and the lightness of one colour
const pixels = (b64) => { const buf = Buffer.from(b64, 'base64'); let off = 8, w = 0, h = 0, bpp = 0; const idat = [];
  while (off < buf.length) { const len = buf.readUInt32BE(off), kind = buf.toString('latin1', off + 4, off + 8), body = buf.subarray(off + 8, off + 8 + len); if (kind === 'IHDR') { w = body.readUInt32BE(0); h = body.readUInt32BE(4); bpp = body[9] === 6 ? 4 : 3; } else if (kind === 'IDAT') idat.push(body); else if (kind === 'IEND') break; off += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), wide = w * bpp, data = Buffer.alloc(wide * h);
  for (let y = 0; y < h; y += 1) { const f = raw[y * (wide + 1)], from = y * (wide + 1) + 1, row = y * wide;
    for (let i = 0; i < wide; i += 1) { const a = i >= bpp ? data[row + i - bpp] : 0, b = y ? data[row - wide + i] : 0, c = y && i >= bpp ? data[row - wide + i - bpp] : 0, pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      data[row + i] = (raw[from + i] + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0)) & 255; } }
  return (x, y) => [...data.subarray(y * wide + x * bpp, y * wide + x * bpp + 3)]; };
const light = (rgb) => rgb.map((v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const against = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 45000);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null; })()`);
  const at = async (x, y) => { await app.mouseMove(Math.round(x), Math.round(y)); await app.mouseDown(Math.round(x), Math.round(y)); await app.mouseUp(Math.round(x), Math.round(y)); };
  const press = async (sel, wait = 500) => { const r = await rect(sel); if (!r) return false; await at(r.l + r.w / 2, r.t + r.h / 2); await sleep(wait); return true; };
  // as she would: her open side menu shut, and a place out of the window scrolled to before it is pressed
  const shutMenu = async () => { if (await ev(`!!document.querySelector('.wz-sliver[data-open="true"]')`)) await press('.wz-sliver-grip', 800); };
  const reach = (id) => ev(`(() => { const el = document.querySelector('.board-box[data-box-id="${id}"]'); if (!el) return false; let s = el.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
    if (s) { const r = el.getBoundingClientRect(), o = s.getBoundingClientRect(); s.scrollTop += r.top + r.height / 2 - (o.top + o.height / 2); } return true; })()`);
  const pick = async (id, wait = 600) => { await reach(id); await sleep(200); return press(`.board-box[data-box-id="${id}"]`, wait); };
  /** the way against the ground drawn under it: the ground just beside the way's line, read from the screen with the way hidden */
  const wayOnGround = async () => {
    const got = await ev(`(() => { const p = document.querySelector('[data-howlong-road] path'); if (!p) return null; const m = p.getScreenCTM(), long = p.getTotalLength(), points = [];
      for (let i = 1; i < 60; i += 1) { const at = (long * i) / 60, q = p.getPointAtLength(at), r = p.getPointAtLength(Math.min(long, at + 3)), n = Math.hypot(r.x - q.x, r.y - q.y) || 1;
        for (const side of [-12, 12]) { const x = q.x - ((r.y - q.y) / n) * side, y = q.y + ((r.x - q.x) / n) * side, sx = Math.round(m.a * x + m.c * y + m.e), sy = Math.round(m.b * x + m.d * y + m.f); if (sx > 0 && sy > 0 && sx < innerWidth - 1 && sy < innerHeight - 1) points.push([sx, sy]); } }
      const stroke = getComputedStyle(p).stroke; document.querySelector('[data-howlong-way]').style.visibility = 'hidden'; return { points, stroke }; })()`);
    if (!got?.points.length) return null;
    await sleep(300);
    const at = pixels(await app.screenshot());
    await ev("document.querySelector('[data-howlong-way]').style.visibility = ''; null");
    const line = light((got.stroke.match(/[\d.]+/g) || []).slice(0, 3).map(Number)), each = got.points.map(([x, y]) => against(line, light(at(x, y)))).sort((a, b) => a - b);
    return { stroke: got.stroke, points: each.length, median: Math.round(each[Math.floor(each.length / 2)] * 10) / 10 };
  };
  // the Ruler's own measure, against the ground beside it; and its words against the paper round them
  const measureOnGround = async () => {
    const got = await ev(`(() => { const g = document.querySelector('[data-ruler-line]'), l = g?.querySelector('line'), t = document.querySelector('[data-ruler-says]'); if (!l) return null; const m = l.getScreenCTM(), x1 = l.x1.baseVal.value, y1 = l.y1.baseVal.value, x2 = l.x2.baseVal.value, y2 = l.y2.baseVal.value, n = Math.hypot(x2 - x1, y2 - y1) || 1, points = [];
      for (let i = 1; i < 40; i += 1) { const x = x1 + ((x2 - x1) * i) / 40, y = y1 + ((y2 - y1) * i) / 40; for (const side of [-12, 12]) { const u = x - ((y2 - y1) / n) * side, v = y + ((x2 - x1) / n) * side, sx = Math.round(m.a * u + m.c * v + m.e), sy = Math.round(m.b * u + m.d * v + m.f); if (sx > 0 && sy > 0 && sx < innerWidth - 1 && sy < innerHeight - 1) points.push([sx, sy]); } }
      const stroke = getComputedStyle(g).stroke, words = t ? [getComputedStyle(t).fill, getComputedStyle(t).stroke] : null; g.style.visibility = 'hidden'; if (t) t.style.visibility = 'hidden'; return { points, stroke, words }; })()`);
    if (!got?.points.length) return null;
    await sleep(300);
    const at = pixels(await app.screenshot());
    await ev("document.querySelector('[data-ruler-line]').style.visibility = ''; const t = document.querySelector('[data-ruler-says]'); if (t) t.style.visibility = ''; null");
    const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const line = light(rgb(got.stroke)), each = got.points.map(([x, y]) => against(line, light(at(x, y)))).sort((a, b) => a - b);
    return { stroke: got.stroke, points: each.length, median: Math.round(each[Math.floor(each.length / 2)] * 10) / 10, words: got.words ? Math.round(against(light(rgb(got.words[0])), light(rgb(got.words[1]))) * 10) / 10 : null };
  };
  const esc = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(400); };
  const type = async (sel, words) => { await press(sel, 200); await app.cdp('Input.insertText', { text: words }); await sleep(400); };
  // a drag across the sheet: x as shares of its width, y in the window, so that it is never past the window's edge
  const drag = async (a, b) => { const r = await rect('.board-canvas'), y = await ev('Math.round(innerHeight * 0.45)'), p = (q) => [Math.round(r.l + q * r.w), y], [x0, y0] = p(a), [x1, y1] = p(b);
    await app.mouseMove(x0, y0); await app.mouseDown(x0, y0); for (let i = 1; i <= 6; i += 1) await app.mouseMove(Math.round(x0 + ((x1 - x0) * i) / 6), Math.round(y0 + ((y1 - y0) * i) / 6)); await app.mouseUp(x1, y1); await sleep(600); };
  const said = () => ev(`(() => ({ line: document.querySelector('[data-howlong-said]')?.textContent ?? null, road: [...document.querySelectorAll('[data-howlong-road] path')].map((p) => p.getAttribute('d')).join(' ') || null, mode: document.querySelector('[data-howlong-road]')?.dataset.mode ?? null,
    land: !!document.querySelector('[data-howlong-land]'), water: !!document.querySelector('[data-howlong-water]'), sail: document.querySelector('[data-howlong-march="ship"] input')?.value ?? null,
    marks: [...document.querySelectorAll('[data-howlong-mode]')].map((b) => b.dataset.howlongMode + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')), ends: document.querySelectorAll('[data-howlong-end]').length,
    ask: document.querySelector('[data-howlong-ask]')?.textContent ?? null, march: document.querySelector('[data-howlong-march]') ? { value: document.querySelector('[data-howlong-march] input').value, words: document.querySelector('[data-howlong-march]').textContent } : null,
    popup: !!document.querySelector('.board-popup-backdrop [role="dialog"]') }))()`);
  const stored = (id) => ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return JSON.stringify([e?.boxes ?? null, e?.strokes ?? null]); })()`);
  const loaded = () => ev("performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /HowLong-[\\w-]+\\.js/.test(n)).length");
  const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await soft(`!!document.querySelector('.board-box[data-box-id]') && !!document.querySelector('[data-board-ruler] button')`, 20000); await sleep(1500); await shutMenu(); };
  // PARKED (MAPS, Dec 25, the Map's strip: on a Map the Ruler stands in the strip, and the foot's button keeps its place unseen and takes no press), verbatim:
  //>const ruler = async () => { await press('[data-board-ruler] button', 700); await soft("!!document.querySelector('[data-ruler-sheet]')", 8000); await sleep(900); };
  const RULER = '[data-map-tool="ruler"]';
  const ruler = async () => { await press(RULER, 700); await soft("!!document.querySelector('[data-ruler-sheet]')", 8000); await sleep(900); };
  const fresh = async (theme) => {
    await app.goto('/?reorg=1');
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await app.reload(); await up();
    await ev(`(() => { const p = window.wrizoCreateProject('Salt Road', 'creative'); const all = ${J(BOARDS)};
      for (const [id, b] of Object.entries(all)) window.wrizoCreateJournalPage({ id, text: 'Map', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: p.id, boxes: b.boxes, strokes: b.strokes });
      window.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); null`); await app.reload(); await up();
  };

  await app.emulateDpr(1, 2560, 1250);
  await fresh('plateau');
  await open('hl-main');
  const before = await stored('hl-main'), cold = await loaded();
  await ruler();
  ok('H1 nothing of it is loaded until the Ruler is in hand', cold === 0 && (await loaded()) === 1, J({ cold, warm: await loaded() }));

  await pick('varn');
  const one = await said();
  await pick('ford', 1200);
  const two = await said();
  ok('H2 two places pressed: the way draws, its line says how far and how long on foot, and no Card opens', one.line === 'Varn to …' && two.line === "Varn to Orrin's Ford: 40 miles, 2 days on foot." && !!two.road && two.mode === 'foot' && two.marks.join() === 'foot*,horse,cart,ship' && two.march?.value === '20' && !two.popup, J({ one, two: { ...two, road: !!two.road } }));
  await shot('open-ground-2560');

  await press('[data-howlong-mode="horse"]', 900);
  const horse = await said();
  await press('[data-howlong-mode="cart"]', 900);
  const cart = await said();
  await press('[data-howlong-mode="ship"]', 900);
  const ship = await said();
  ok('H3 on a horse and by cart it says their days; by ship, between two places inland, "No way there.", and nothing drawn', horse.line === "Varn to Orrin's Ford: 40 miles, 1½ days on a horse." && cart.line === "Varn to Orrin's Ford: 40 miles, 3½ days by cart." && ship.line === 'No way there.' && ship.road === null, J({ horse: horse.line, cart: cart.line, ship: [ship.line, !!ship.road] }));

  await press('[data-howlong-mode="foot"]', 700);
  await pick('tarn', 1200);
  const three = await said();
  await press('[data-howlong-clear]', 500);
  const gone = await said();
  ok('H4 a third press goes on from the second; the mark that clears takes it all off', three.line === 'Varn to Tarn: 60 miles, 3 days on foot.' && three.ends === 3 && gone.line === null && gone.road === null, J({ three: [three.line, three.ends], gone }));

  await pick('varn'); await pick('ford', 1000);
  const held = await said();
  await drag(0.3, 0.5);
  const dragged = await said(), measured = await ev("document.querySelector('[data-ruler-says]')?.textContent ?? null");
  ok('H5 a drag still measures, and leaves the way as it is', measured === '2 × 10 miles' && dragged.line === held.line && dragged.road === held.road, J({ measured, held: held.line, dragged: dragged.line }));
  await press('[data-howlong-clear]', 500);

  await pick('east'); await pick('isle', 1200);
  const over = await said();
  await shot('crossing-on-foot-2560');
  await press('[data-howlong-mode="ship"]', 1200);
  const sea = await said();
  const SPLIT = /^Eastreach to Hale: \d+ miles\. (Half a day|1 day|[\d½]+ days): (a few hours|half a day|[\d½]+) on foot, (half a day|[\d½]+) by ship\.$/;
  ok('H6 over the water: on foot to the shore, by ship, and ashore on the far side, each said and each drawn in its own line; by ship alone the way goes by sea', SPLIT.test(over.line ?? '') && over.land && over.water && over.sail === '100' && /^Eastreach to Hale: \d+ miles, (a few hours|half a day|1 day|1½ days) by ship\.$/.test(sea.line) && sea.water && !sea.land && sea.sail === null, J({ over: [over.line, over.land, over.water, over.sail], sea: [sea.line, sea.land, sea.water] }));
  await shot('strait-by-ship-2560');
  await press('[data-howlong-mode="foot"]', 500);
  await press('[data-howlong-clear]', 500);

  // H10: put away, everything goes, and nothing was written
  await pick('varn'); await pick('ford', 900);
  await esc(); await sleep(500);
  const away = await said(), after = await stored('hl-main');
  ok('H10 the Ruler put away takes the way and the line, and nothing was written', away.line === null && away.road === null && (await ev("!document.querySelector('[data-ruler-sheet]')")) && after === before, J({ away, same: after === before }));

  await open('hl-none'); await ruler();
  const had = await stored('hl-none');
  await pick('varn'); await pick('ford', 1200);
  const none = await said();
  await type('[data-howlong-ask] input', '10 miles');
  await press('[data-howlong-ask] button', 1200);
  const set = await said();
  // a Board's Cards reach the store at its pause: wait for the store, not for a clock
  await soft("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'hl-none'); return (e?.boxes || []).some((b) => /#scale/.test(b.text || '') && !b.deletedAt); })()", 10000);
  const saved = await ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'hl-none'); return { labels: (e.boxes || []).filter((b) => /#scale/.test(b.text || '') && !b.deletedAt).map((b) => b.text), strokes: (e.strokes || []).length }; })()`);
  ok('H7 with no scale it draws the way and asks as the Ruler does; her answer is saved as the Ruler saves it', none.line === "Varn to Orrin's Ford" && !!none.road && /What does this line stand for\?/.test(none.ask ?? '') && set.line === "Varn to Orrin's Ford: 10 miles, half a day on foot." && set.ask === null && J(saved.labels) === J(['10 miles #scale']) && saved.strokes === 1 && had !== '', J({ none: { ...none, road: !!none.road }, set: set.line, saved }));

  await open('hl-own'); await ruler();
  await pick('varn'); await pick('ford', 1200);
  const own = await said();
  await type('[data-howlong-march] input', '6');
  const walked = await said();
  // PARKED (MAPS, Dec 25, the same: the Ruler is put away where it is taken), verbatim:
  //>await press('[data-board-ruler] button', 700); await ruler();
  await press(RULER, 700); await ruler();
  await pick('varn'); await pick('ford', 1200);
  const again = await said();
  ok('H8 a unit of her own: the day’s march is empty and asked for; typed, the line says days; it goes when the Ruler is put away', own.line === "Varn to Orrin's Ford: 12 varsts." && own.march?.value === '' && /How far in a day\?/.test(own.march?.words ?? '') && /varsts a day/.test(own.march?.words ?? '') && walked.line === "Varn to Orrin's Ford: 12 varsts, 2 days on foot." && again.march?.value === '' && again.line === own.line, J({ own, walked: walked.line, again: again.march }));

  await open('hl-stars'); await ruler();
  await pick('one'); await pick('two', 1200);
  const stars = await said();
  await shot('star-chart-2560');
  await open('hl-town'); await ruler();
  await pick('gate'); await pick('inn', 1200);
  const lane = await said();
  await shot('town-2560');
  ok('H9 a star chart takes the ship alone and draws a straight line; a town has no ship and goes by its streets', stars.marks.join() === 'ship*' && (stars.road?.match(/L/g) ?? []).length >= 1 && /^Ilo to Sefe: /.test(stars.line ?? '') && lane.marks.join() === 'foot*,horse,cart' && !!lane.road && /^The Gate to The Inn: /.test(lane.line ?? ''), J({ stars: [stars.marks, stars.line], town: [lane.marks, lane.line, !!lane.road] }));

  // H11: a rolled land, by the clock of the page: from the second press's lifting to the way's standing
  await open('hl-road'); await ruler();
  await pick('p', 1500);
  await ev(`(() => { window.__hl = {}; window.addEventListener('pointerup', () => { window.__hl.up = performance.now(); }, true); const watch = new MutationObserver(() => { if (document.querySelector('[data-howlong-road]') && !window.__hl.road) { window.__hl.road = performance.now(); watch.disconnect(); } }); watch.observe(document.body, { childList: true, subtree: true }); return true; })()`);
  await pick('q', 1500);
  const clock = await ev('window.__hl'), rolledSaid = await said();
  const took = clock?.road && clock?.up ? Math.round(clock.road - clock.up) : -1;
  console.log(`      the way on a rolled land stood ${took} ms after the second press: ${rolledSaid.line}`);
  ok('H11 a rolled land: the way stands within 200 ms of the second press', took >= 0 && took < 200 && !!rolledSaid.road, J({ took, line: rolledSaid.line }));
  await shot('by-road-arbor-2560');
  await press('[data-howlong-clear]', 500);
  await pick('s'); await pick('t', 1500);
  await press('[data-howlong-mode="ship"]', 1500);
  await shot('by-ship-arbor-2560');
  console.log(`      by ship: ${(await said()).line}`);

  await open('hl-wall'); await ruler();
  await pick('a'); await pick('b', 1200);
  const forded = await said();
  await press('[data-howlong-mode="cart"]', 900);
  const stuck = await said();
  ok('H14 where there is no way at all (a river her cart cannot cross, no sea to go round) it says so, and no number', /^Varn to Selle: 40 miles, [\d½]+ days on foot\.$/.test(forded.line ?? '') && stuck.line === 'No way there.' && stuck.road === null && stuck.march === null, J({ forded: forded.line, stuck: [stuck.line, !!stuck.road, stuck.march] }));

  // H12: every theme (and H15, the Ruler's own measure, taken while the room is Flux)
  const themes = {};
  let ruled = null;
  for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
    await fresh(theme);
    await open('hl-road'); await ruler();
    await pick('p'); await pick('q', 1800);
    themes[theme] = { ...(await ev(READABLE)), ground_under: await wayOnGround() };
    await shot(`theme-${theme}-2560`);
    if (theme === 'flux') { await press('[data-howlong-clear]', 500); await drag(0.25, 0.6); await shot('ruler-flux-2560'); ruled = await measureOnGround(); }
    if (theme === 'machina') { await shot('by-road-machina-2560'); await press('[data-howlong-clear]', 500); await pick('s'); await pick('t', 1200); await press('[data-howlong-mode="ship"]', 1500); await shot('by-ship-machina-2560'); }
  }
  console.log(`      the way against its ground: ${J(Object.fromEntries(Object.entries(themes).map(([k, v]) => [k, v?.ground_under?.median ?? null])))}`);
  ok('H12 in every theme the line can be read (4.5 to 1) and the way shows, 3 to 1 or better against the ground under it', Object.values(themes).every((x) => x && x.ground === 'filled' && x.contrast >= 4.5 && x.wide > 100 && x.stroke !== 'none' && x.ground_under?.median >= 3), J(themes));

  ok('H15 on Flux’s dark land the Ruler’s own measure shows, 3 to 1 or better against the ground under it, and its words read (4.5 to 1)', !!ruled && ruled.median >= 3 && ruled.words >= 4.5, J(ruled));

  // a place out in the strait: she sails to it, and from one such place to another
  await open('hl-rock'); await ruler();
  await pick('east'); await pick('rock', 1500);
  const toRock = await said();
  await press('[data-howlong-clear]', 500);
  await pick('rock'); await pick('reef', 1500);
  const between = await said();
  ok('H16 a place out in open water is reached by ship, and the line says so', /^Eastreach to Gull Rock: \d+ miles\b.*\bby ship\.$/i.test(toRock.line ?? '') && !!toRock.road
    && /^Gull Rock to Far Reef: \d+ miles, (a few hours|half a day|1 day|[\d½]+ days) by ship\.$/i.test(between.line ?? ''), J({ toRock: toRock.line, between: between.line }));

  await app.emulateDpr(1, 1366, 768);
  await fresh('plateau');
  await open('hl-road'); await ruler();
  await pick('p'); await pick('q', 1800);
  await shot('by-road-arbor-1366');
  const small = await ev(`(() => { const r = (s) => document.querySelector(s)?.getBoundingClientRect(); const line = r('[data-howlong]'), canvas = r('.board-canvas'), zoom = r('[data-board-ruler]'), area = document.querySelector('[data-board-ruler]')?.offsetParent?.getBoundingClientRect();
    return line && area ? { line: [Math.round(line.left), Math.round(line.top), Math.round(line.right), Math.round(line.bottom)], area: [Math.round(area.left), Math.round(area.top), Math.round(area.right), Math.round(area.bottom)], over: !(line.bottom <= zoom.top || line.top >= zoom.bottom || line.right <= zoom.left || line.left >= zoom.right), seen: !!canvas } : null; })()`);
  ok('H13 at 1366 the line stands inside the Map and over nothing of the Ruler’s row', !!small && small.line[0] >= small.area[0] && small.line[2] <= small.area[2] && small.line[1] >= small.area[1] && !small.over, J(small));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length, short = checks.length !== 16;
console.log(failed || short ? `MAP-HOW-LONG VERIFY: FAIL (${failed} of ${checks.length})` : `MAP-HOW-LONG VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || short ? 1 : 0);
