// map-stand-here-dec24.mjs - STAND HERE (MAPS; Fable, next-wave-5-brief-dec24.md §3): a mark beside the place in hand; the view from it at a person's height over her own ground, and everything in it driven as she
// would: a drag to look, the arrows and a press on the ground to walk, her places in a row, four times of day, Save as Picture, Escape. A Map's own Board, by the mouse and the keys.
//   S1  nothing of the view is loaded until the mark is pressed
//   S2  a place pressed: its mark stands by the sign, in the window, over neither the sign nor its name, named for a screen reader
//   S3  the mark pressed: the view stands over the whole window and draws her land; the Board under it is as it was, nothing written
//   S4  her places are named where they stand and in a row, each with how far by her ruler
//   S5  a place pressed in the row turns her to it
//   S6  a drag looks round; the arrows walk her and turn her
//   S7  a press on the ground ahead walks her there
//   S8  morning, noon, evening and night are four different skies, the night the darkest
//   S9  Save as Picture gives a PNG of the window's size, named for the Map, the place and the day
//   S10 Escape takes her back to the Map as she left it, with the keyboard where it was; the mark again brings her back
//   S11 by the keyboard: a place reached by Tab has its mark next, and Enter on it stands her there; Tab stays among the view's marks; Escape gives the keyboard back to the mark
//   S12 a star chart and a town have no mark, nor has a Board with the Ruler in hand
//   S13 in all four themes it stands and draws, and at 1366 its row is inside the window
// The frames go to $RUNNER_TEMP/suite/map-stand-here-dec24. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-stand-here-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('MAP-STAND-HERE PARKED: PASS (0 records)'); process.exit(0); }
// a box with no GPU draws 3D in software here, and only for a check that asks (runtime-verify, WS_WEBGL); without it there is no mark at all
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1', WS_WEBGL: '1' });
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-stand-here-dec24');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 700) });

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const built = await build({ stdin: { contents: "export { read, heightAt } from '../../land/land'; export { rollStars, rollTown } from './roll'; export { holdScene } from './scene';", resolveDir: path.join(DESKTOP, 'src', 'studio', 'map', 'worlds'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const LAND = fs.readFileSync(new URL('../frames/arbor-world-frames.mjs', import.meta.url), 'utf8').match(/^const LAND = '(.*)';/m)[1];
// places on the rolled land: two on its shore, two inland, far apart
const rolled = m.read(LAND), h = (x, y) => m.heightAt(rolled, x, y / 0.625);
const dry = (from, to, pick) => { let best = null; for (let y = 0.1; y < 0.55; y += 0.01) for (let x = from; x < to; x += 0.01) { if (h(x, y) < 0.02 || h(x, y) > 0.35) continue; const score = pick(x, y); if (!best || score > best.score) best = { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, score }; } return best; };
const wet = (x, y) => [[0.03, 0], [-0.03, 0], [0, 0.03], [0, -0.03]].some(([dx, dy]) => h(x + dx, y + dy) < 0);
const S = dry(0.05, 0.5, (x, y) => (wet(x, y) ? 1 - Math.abs(y - 0.15) : -9)), T = dry(0.5, 0.95, (x, y) => (wet(x, y) ? 1 - Math.abs(y - 0.45) : -9));
const P = dry(0.05, 0.45, (x, y) => -Math.abs(y - 0.3) - x), Q = dry(0.55, 0.95, (x, y) => -Math.abs(y - 0.35) + x);

const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 1, text, updatedAt: AT, ...extra });
const def = { id: 'kind-place', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'place', name: 'Place', fields: [{ id: 'size', name: 'Size', type: 'text' }] } };
const place = (id, text, x, y, size) => card(id, text, x, y, { cardKind: 'place', fields: { size } });
const scaleStroke = { points: Array.from({ length: 9 }, (_, i) => ({ x: 0.1 + (0.1 * i) / 8, y: 0.5 })) };
const map = (held, places, words) => ({ boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held, at: AT } }, def, ...places, ...(words ? [card('scale', `${words} #scale`, 0.07, 0.512, { w: 0.16, h: 0.04 })] : [])], strokes: words ? [scaleStroke] : [] });
const town = m.rollTown('crossroads', 5);
const BOARDS = {
  'sh-main': map(LAND, [place('s', 'Selle', S.x, S.y, 'village'), place('p', 'Varn', P.x, P.y, 'town'), place('q', "Orrin's Ford", Q.x, Q.y, 'city'), place('t', 'Tern Light', T.x, T.y, 'tower')], '40 miles'),
  'sh-stars': map(m.holdScene(m.rollStars('cluster', 7)), [place('one', 'Ilo', 0.2, 0.2, ''), place('two', 'Sefe', 0.6, 0.4, '')]),
  'sh-town': map(m.holdScene(town), [place('gate', 'The Gate', Math.round((town.streets[0].line[0][0] / 1600) * 1000) / 1000, Math.round((town.streets[0].line[0][1] / 1600) * 1000) / 1000, '')]),
};

// a screenshot's pixels (8-bit RGB or RGBA, not interlaced)
const pixels = (b64) => { const buf = Buffer.from(b64, 'base64'); let off = 8, w = 0, h = 0, bpp = 0; const idat = [];
  while (off < buf.length) { const len = buf.readUInt32BE(off), kind = buf.toString('latin1', off + 4, off + 8), body = buf.subarray(off + 8, off + 8 + len); if (kind === 'IHDR') { w = body.readUInt32BE(0); h = body.readUInt32BE(4); bpp = body[9] === 6 ? 4 : 3; } else if (kind === 'IDAT') idat.push(body); else if (kind === 'IEND') break; off += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), wide = w * bpp, data = Buffer.alloc(wide * h);
  for (let y = 0; y < h; y += 1) { const f = raw[y * (wide + 1)], from = y * (wide + 1) + 1, row = y * wide;
    for (let i = 0; i < wide; i += 1) { const a = i >= bpp ? data[row + i - bpp] : 0, b = y ? data[row - wide + i] : 0, c = y && i >= bpp ? data[row - wide + i - bpp] : 0, pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      data[row + i] = (raw[from + i] + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0)) & 255; } }
  return { w, h, at: (x, y) => [...data.subarray(y * wide + x * bpp, y * wide + x * bpp + 3)] }; };
/** a coarse sample of a screenshot above the row: how light it is, and how many colours it holds */
const sample = (b64, top = 0.05, foot = 0.8) => { const p = pixels(b64); let sum = 0, n = 0; const seen = new Set();
  for (let y = Math.round(p.h * top); y < p.h * foot; y += 23) for (let x = 7; x < p.w; x += 29) { const [r, g, b] = p.at(x, y); sum += 0.2126 * r + 0.7152 * g + 0.0722 * b; n += 1; seen.add(`${r >> 3},${g >> 3},${b >> 3}`); }
  return { light: Math.round(sum / n), colours: seen.size }; };
/** how much of two screenshots differs, of 0 to 1 */
const differ = (a, b) => { const p = pixels(a), q = pixels(b); let n = 0, d = 0; for (let y = 40; y < p.h * 0.8; y += 17) for (let x = 5; x < p.w; x += 19) { n += 1; const u = p.at(x, y), v = q.at(x, y); if (Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) + Math.abs(u[2] - v[2]) > 30) d += 1; } return d / n; };

const HOOK = `(() => { if (window.__files) { window.__files.length = 0; return true; } window.__files = []; const blobs = new Map(), make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { const u = make(o); blobs.set(u, o); return u; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__files.push({ name: this.download, blob: blobs.get(this.href) }); return; } return click.call(this); }; return true; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 45000);
  const png = () => app.screenshot();
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await png(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null; })()`);
  const at = async (x, y) => { await app.mouseMove(Math.round(x), Math.round(y)); await app.mouseDown(Math.round(x), Math.round(y)); await app.mouseUp(Math.round(x), Math.round(y)); };
  const press = async (sel, wait = 500) => { const r = await rect(sel); if (!r) return false; await at(r.l + r.w / 2, r.t + r.h / 2); await sleep(wait); return true; };
  // a Map opens with the pen in her hand, and a place cannot be pressed until she puts it down: she shuts the menu (Nomad's has its own mark)
  const shutMenu = async () => { if (await ev(`!!document.querySelector('.wz-sliver[data-open="true"]')`)) await press('.wz-sliver-grip', 800); if (await rect('.nomad-menu-close')) await press('.nomad-menu-close', 800); };
  const reach = (id) => ev(`(() => { const el = document.querySelector('.board-box[data-box-id="${id}"]'); if (!el) return false; el.scrollIntoView({ block: 'center' }); return true; })()`);
  const pick = async (id, wait = 700) => { await reach(id); await sleep(250); return press(`.board-box[data-box-id="${id}"]`, wait); };
  const key = async (name, code, hold = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: name, code: name, windowsVirtualKeyCode: code }); if (name === 'Enter') await app.cdp('Input.dispatchKeyEvent', { type: 'char', text: '\r' }); await sleep(hold); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name, windowsVirtualKeyCode: code }); };
  const stored = (id) => ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return JSON.stringify([e?.boxes ?? null, e?.strokes ?? null]); })()`);
  const loaded = () => ev("performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /\\/StandHere-[\\w-]+\\.js/.test(n)).length");
  const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await soft(`!!document.querySelector('.board-box[data-box-id]') && !!document.querySelector('[data-board-ruler] button')`, 20000); await sleep(1500); await shutMenu(); };
  const fresh = async (theme) => {
    await app.goto('/?reorg=1');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await app.reload(); await up();
    await ev(`(() => { const p = window.wrizoCreateProject('Salt Road', 'creative'); const all = ${J(BOARDS)};
      for (const [id, b] of Object.entries(all)) window.wrizoCreateJournalPage({ id, text: 'Salt Road', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: p.id, boxes: b.boxes, strokes: b.strokes });
      window.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); null`); await app.reload(); await up();
  };
  /** what the view shows: its state, the names on it, and the row */
  const view = () => ev(`(() => { const d = document.querySelector('[data-stand]'); if (!d) return null; const r = d.getBoundingClientRect(), c = d.querySelector('canvas');
    return { state: d.dataset.state, time: d.dataset.time, over: [r.left, r.top, r.width, r.height], canvas: [c.width, c.height], names: [...d.querySelectorAll('[data-stand-name]')].filter((n) => n.style.display !== 'none').map((n) => { const q = n.getBoundingClientRect(); return { words: n.innerText, x: Math.round(q.left + q.width / 2), y: Math.round(q.top) }; }),
      row: [...d.querySelectorAll('[data-stand-face]')].map((b) => ({ id: b.dataset.standFace, words: b.innerText.replace(/\\s+/g, ' ').trim(), on: b.getAttribute('aria-pressed') === 'true' })), focus: d.contains(document.activeElement), bar: (() => { const q = d.querySelector('[data-stand-bar]').getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; })() }; })()`);
  const here = () => soft("document.querySelector('[data-stand]')?.dataset.state === 'here'", 60000);
  const stand = async (id) => { await pick(id); if (!(await soft("!!document.querySelector('[data-stand-here]')", 8000))) return false; await press('[data-stand-here]', 300); const got = await here(); await sleep(900); return got; };
  const miles = (words) => Number((words.match(/([\d.]+) miles?/) || [])[1]);

  await app.emulateDpr(1, 2560, 1250);
  await fresh('plateau');
  await open('sh-main');
  const before = await stored('sh-main'), cold = await loaded();
  await pick('s');
  const marked = await soft("!!document.querySelector('[data-stand-here]')", 8000);
  const lay = marked ? await ev(`(() => { const mk = document.querySelector('[data-stand-here]').getBoundingClientRect(), box = document.querySelector('.board-box[data-box-id="s"]').getBoundingClientRect(), name = document.querySelector('.board-box[data-box-id="s"] .wz-place-name')?.getBoundingClientRect();
    const over = (a, b) => !!b && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
    return { in: mk.left >= 0 && mk.top >= 0 && mk.right <= innerWidth && mk.bottom <= innerHeight, size: Math.round(mk.width), onSign: over(mk, box), onName: over(mk, name), said: document.querySelector('[data-stand-here]').getAttribute('aria-label') }; })()`) : null;
  await shot('arbor-map-mark-2560');
  ok('S2 a place pressed: its mark stands by the sign, in the window, over neither the sign nor its name, named for a screen reader', !!lay && lay.in && lay.size >= 28 && !lay.onSign && !lay.onName && lay.said === 'Stand Here', J(lay));
  ok('S1 nothing of the view is loaded until the mark is pressed', cold === 0 && (await loaded()) === 0 && marked, J({ cold, marked, warm: await loaded() }));
  if (!marked) return;   // without the mark there is nothing further to drive

  await press('[data-stand-here]', 300);
  const came = await here();
  await sleep(1200);
  const v = await view(), first = await png(), look = sample(first);
  await shot('arbor-stand-2560');
  ok('S3 the mark pressed: the view stands over the whole window and draws her land; the Board under it is as it was, nothing written', came && J(v?.over) === J([0, 0, 2560, 1250]) && look.colours > 40 && v.focus && (await ev(`!!document.querySelector('.board-box[data-box-id="s"]')`)) && (await stored('sh-main')) === before && (await loaded()) === 1,
    J({ came, v: v && { over: v.over, canvas: v.canvas, focus: v.focus }, look }));
  if (!came) return;
  ok('S4 her places are named where they stand and in a row, each with how far by her ruler', !!v && v.names.length >= 1 && v.row.length === 3 && v.row.every((r) => miles(r.words) > 0) && v.row.some((r) => r.words.startsWith('Varn')), J({ names: v?.names, row: v?.row }));

  // turn to the farthest place in the row
  const far = v.row[v.row.length - 1];
  await press(`[data-stand-face="${far.id}"]`, 1500);
  const turned = await view(), farName = far.words.replace(/ [\d.]+ miles?$/, ''), tag = turned.names.find((n) => n.words === farName);
  await shot('arbor-faced-2560');
  ok('S5 a place pressed in the row turns her to it', turned.row.find((r) => r.id === far.id)?.on === true && !!tag && Math.abs(tag.x - 1280) < 60, J({ far, tag, row: turned.row }));

  // a drag, then the arrows
  const still = await png();
  await app.mouseMove(1600, 500); await app.mouseDown(1600, 500); for (let i = 1; i <= 8; i += 1) await app.mouseMove(1600 - i * 60, 500); await app.mouseUp(1120, 500); await sleep(600);
  // (how far each place is from where she is: she has moved when any of the three says otherwise)
  const dragged = await png(), near = turned.row[0], gaps = async () => (await view()).row.map((r) => miles(r.words)), moved = (a, b) => a.some((x, i) => Math.abs(x - b[i]) >= 0.5);
  await press(`[data-stand-face="${near.id}"]`, 1500);
  const a = await gaps();
  await key('ArrowUp', 38, 4000); await sleep(600);
  const walked = await gaps();
  const facing = await png(); await key('ArrowLeft', 37, 700); await sleep(500); const swung = await png();
  ok('S6 a drag looks round; the arrows walk her and turn her', differ(still, dragged) > 0.1 && moved(a, walked) && differ(facing, swung) > 0.1, J({ drag: differ(still, dragged), before: a, walked, turn: differ(facing, swung) }));

  // a press on the ground ahead
  await press(`[data-stand-face="${near.id}"]`, 1500);
  const b = await gaps();
  await at(1280, 800); await sleep(3500);
  const c = await gaps();
  ok('S7 a press on the ground ahead walks her there', moved(b, c), J({ before: b, after: c }));

  // the four times
  const skies = {};
  for (const time of ['morning', 'noon', 'evening', 'night']) { await press(`[data-stand-time="${time}"]`, 700); const got = await png(); skies[time] = { ...sample(got, 0.02, 0.35), b64: got }; await shot(`arbor-${time}-2560`); }
  const names = Object.keys(skies);
  ok('S8 morning, noon, evening and night are four different skies, the night the darkest', names.every((t, i) => names.slice(i + 1).every((u) => differ(skies[t].b64, skies[u].b64) > 0.05)) && names.slice(0, 3).every((t) => skies.night.light < skies[t].light - 20), J(names.map((t) => [t, skies[t].light])));

  // Save as Picture
  await press('[data-stand-time="morning"]', 500);
  await ev(HOOK);
  await press('[data-stand-save]', 300);
  await soft('window.__files.length === 1', 20000);
  const file = await ev(`(async () => { const f = window.__files[0]; if (!f) return null; const b = new Uint8Array(await f.blob.arrayBuffer()), v = new DataView(b.buffer); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
    return { name: f.name, type: f.blob.type, w: v.getUint32(16), h: v.getUint32(20), b64: btoa(s) }; })()`);
  if (file) fs.writeFileSync(path.join(OUT, 'arbor-saved.png'), Buffer.from(file.b64, 'base64'));
  ok('S9 Save as Picture gives a PNG of the window’s size, named for the Map, the place and the day', !!file && /^Salt Road, Selle \d{4}-\d\d-\d\d\.png$/.test(file.name) && file.type === 'image/png' && file.w === 2560 && file.h === 1250 && sample(file.b64, 0.05, 0.95).colours > 40, J(file && { name: file.name, w: file.w, h: file.h }));

  // Escape, and back again
  await key('Escape', 27); await sleep(900);
  const back = await ev(`(() => ({ view: !!document.querySelector('[data-stand]'), at: document.activeElement?.dataset?.standHere !== undefined ? 'mark' : document.activeElement?.tagName, selected: document.querySelector('.board-box[data-box-id="s"]')?.dataset.selected }))()`);
  const same = (await stored('sh-main')) === before;
  await press('[data-stand-here]', 300);
  const again = await here();
  ok('S10 Escape takes her back to the Map as she left it, with the keyboard where it was; the mark again brings her back', !back.view && back.at === 'mark' && back.selected === 'true' && same && again, J({ back, same, again }));
  await key('Escape', 27); await sleep(700);

  // by the keyboard
  await key('Escape', 27); await sleep(400);   // nothing in hand
  await ev("document.activeElement?.blur(); document.querySelector('.board-box[data-box-id=\"p\"]').focus({ focusVisible: true }); null");
  await sleep(600);
  const kb = { mark: await ev("!!document.querySelector('[data-stand-here]')") };
  await key('Tab', 9); await sleep(400);
  kb.next = await ev("document.activeElement?.dataset?.standHere !== undefined");
  await key('Enter', 13);
  kb.came = await here(); await sleep(600);
  const stops = [];
  for (let i = 0; i < 12; i += 1) { await key('Tab', 9); await sleep(80); stops.push(await ev("(() => { const e = document.activeElement; return document.querySelector('[data-stand]')?.contains(e) ? (e.dataset.standFace ?? e.dataset.standTime ?? (e.dataset.standBack !== undefined ? 'back' : e.dataset.standSave !== undefined ? 'save' : e.tagName)) : 'OUT'; })()")); }
  await key('Escape', 27); await sleep(700);
  kb.back = await ev("document.activeElement?.dataset?.standHere !== undefined");
  ok('S11 by the keyboard: a place reached by Tab has its mark next, and Enter on it stands her there; Tab stays among the view’s marks; Escape gives the keyboard back to the mark', kb.mark && kb.next && kb.came && kb.back && !stops.includes('OUT') && stops.includes('back') && stops.includes('save') && stops.includes('night'), J({ kb, stops }));

  // where there is no mark
  const none = {};
  for (const [id, one] of [['sh-stars', 'one'], ['sh-town', 'gate']]) { await open(id); await pick(one); await sleep(600); none[id] = await ev("!!document.querySelector('[data-stand-here]')"); }
  await open('sh-main'); await press('[data-board-ruler] button', 700); await pick('s'); await sleep(400); none.ruler = await ev("!!document.querySelector('[data-stand-here]')"); await press('[data-board-ruler] button', 500);
  ok('S12 a star chart and a town have no mark, nor has a Board with the Ruler in hand', !none['sh-stars'] && !none['sh-town'] && !none.ruler, J(none));

  // the four themes, and 1366
  const themes = {};
  for (const theme of ['flux', 'nomad', 'machina']) {
    await fresh(theme); await open('sh-main');
    const got = await stand('s');
    const shown = got ? await view() : null, seen = got ? sample(await png()) : null;
    await shot(`${theme}-stand-2560`);
    themes[theme] = got && seen.colours > 25 && shown.names.length >= 1 ? 'here' : J({ got, seen, names: shown?.names?.length });
    await key('Escape', 27); await sleep(600);
  }
  await app.emulateDpr(1, 1366, 768);
  await fresh('plateau'); await open('sh-main');
  const small = await stand('s'), narrow = small ? await view() : null;
  await shot('arbor-stand-1366');
  const inside = !!narrow && narrow.bar[0] >= 0 && narrow.bar[2] <= 1366 && narrow.bar[3] <= 768;
  ok('S13 in all four themes it stands and draws, and at 1366 its row is inside the window', Object.values(themes).every((t) => t === 'here') && inside, J({ themes, bar: narrow?.bar }));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
console.log(failed.length || checks.length !== 13 ? `\nMAP-STAND-HERE VERIFY: FAIL - ${Math.max(failed.length, 1)}/${checks.length} failed` : `\nMAP-STAND-HERE VERIFY: PASS (${checks.length} checks)`);
process.exit(failed.length || checks.length !== 13 ? 1 : 0);
