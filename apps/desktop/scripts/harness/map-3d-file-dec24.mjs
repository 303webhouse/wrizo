// HER LAND SAVED AS A 3D FILE, IN THE APP (MAPS; Fable's next-wave-3-brief-dec24.md §2). A Map with two places, a scale of hers and a kept land:
//   T1  the Look strip offers "Save as 3D File" beside "Save as Picture", a mark before the words
//   T1b at 1366 beside her open menu both saves stand within the strip, nothing to scroll
//   T2  pressed, a small window with the one line and the button, standing within the map at 2560 and at 1366; Escape shuts it and nothing is made
//   T3  in Machina's own lines and in Ink and Wash, the button makes one file, "<the Map's name> <the day>.glb", that a reader can walk: the ground as one surface of 321 by 201 points with a picture of 2048 by
//       1280 on it, the sea flat, her places by name at their height, her ruler's words; under 8 MB; the window shuts
//   T4  her Board is byte for byte what it was before the file was made
//   T5  a star chart's strip has Save as Picture and no Save as 3D File
// The frames go to $RUNNER_TEMP/suite/map-3d-file-dec24, and the two files with them. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-3d-file-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-3d-file-dec24');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const card = (id, text, x, y, w, h, more = {}) => ({ id, kind: 'text', text, x, y, w, h, z: 2, updatedAt: AT, ...more });
const BOXES = [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT },
  card('town', 'Saltmarsh Quay', 0.4, 0.2, 0.12, 0.05, { cardKind: 'studio-place', fields: { size: 'town' } }),
  card('village', 'Hollin', 0.62, 0.42, 0.12, 0.05, { cardKind: 'studio-place', fields: { size: 'village' } }),
  card('scale', '3 leagues #scale', 0.06, 0.562, 0.16, 0.04), card('note', 'burn this letter', 0.72, 0.07, 0.18, 0.07)];
const STROKES = [{ points: Array.from({ length: 41 }, (_, i) => ({ x: 0.08 + (0.12 * i) / 40, y: 0.55 })) }];
// the file as the browser would have saved it: kept here instead of downloaded
const HOOK = `(() => { if (window.__files) return true; window.__files = []; const blobs = new Map(), make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { const u = make(o); blobs.set(u, o); return u; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download && /\\.glb$/.test(this.download)) { window.__files.push({ name: this.download, blob: blobs.get(this.href) }); return; } return click.call(this); }; return true; })()`;
// the file read back in the page: its head, its one JSON, its picture decoded
const READ = (i) => `(async () => { const p = window.__files[${i}]; if (!p) return null; const bytes = new Uint8Array(await p.blob.arrayBuffer()), v = new DataView(bytes.buffer), jl = v.getUint32(12, true), bin = 20 + jl + 8;
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jl))), view = (n) => { const b = doc.bufferViews[n]; return bytes.subarray(bin + b.byteOffset, bin + b.byteOffset + b.byteLength); };
  const img = view(doc.images[0].bufferView), bmp = await createImageBitmap(new Blob([img], { type: 'image/jpeg' })), c = document.createElement('canvas'); c.width = 64; c.height = 40; const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, 64, 40);
  const d = x.getImageData(0, 0, 64, 40).data, seen = new Set(); for (let k = 0; k < d.length; k += 4) seen.add((d[k] >> 4) * 256 + (d[k + 1] >> 4) * 16 + (d[k + 2] >> 4));
  const land = doc.meshes.find((m) => m.name === 'Land'), at = doc.accessors[land.primitives[0].attributes.POSITION], ys = new Float32Array(view(at.bufferView).slice().buffer), place = doc.nodes.filter((n) => n.mesh === undefined && n.translation);
  let high = 0; for (let k = 1; k < ys.length; k += 3) if (ys[k] > high) high = ys[k];
  return { name: p.name, type: p.blob.type, size: bytes.length, magic: v.getUint32(0, true) === 0x46546c67 && v.getUint32(4, true) === 2 && v.getUint32(8, true) === bytes.length, points: at.count, wide: at.max[0] - at.min[0], deep: at.max[2] - at.min[2], high,
    jpeg: img[0] === 255 && img[1] === 216, picture: [bmp.width, bmp.height], colours: seen.size, meshes: doc.meshes.map((m) => m.name), root: doc.nodes[0].name, places: place.map((n) => ({ name: n.name, at: n.translation })), extras: doc.scenes[0].extras ?? null }; })()`;
const BASE64 = (i) => `(async () => { const b = window.__files[${i}]?.blob; if (!b) return ''; return await new Promise((done) => { const f = new FileReader(); f.onload = () => done(String(f.result).split(',')[1]); f.readAsDataURL(b); }); })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 45000);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null; })()`);
  const press = async (sel, wait = 700) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + r.w / 2), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); return true; };
  const strip = async () => { if (!(await ev("!!document.querySelector('[data-map-strip]')"))) await press('[data-map-look-door]', 500); return soft("!!document.querySelector('[data-map-save]')", 15000); };
  const stored = () => ev("window.wrizoFlushNow(); JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).filter((e) => e.id === 'td-map'))");

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await app.reload(); await up();
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'td-map', pageType: 'board', text: 'Harbour Road', boxes: ${J(BOXES)}, projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' }); window.wrizoPatchEntry('td-map', { strokes: ${J(STROKES)} }); window.wrizoFlushNow(); return null; })()`);
  await ev("history.replaceState(null, '', '/?reorg=1#/page/td-map'); null"); await app.reload(); await up(); await soft("!!document.querySelector('.board-canvas')"); await sleep(900);
  await soft("typeof window.wrizoKeepLand === 'function'"); await ev("window.wrizoKeepLand('coast', 5)");
  await soft("(() => { window.wrizoFlushNow(); return !!JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'td-map').boxes.find((b) => b.kind === 'board-meta')?.land; })()", 12000);
  await sleep(2600);
  await ev(HOOK);
  const day = await ev("(() => { const d = new Date(), two = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; })()");

  await strip();
  const offered = await ev("(() => { const b = document.querySelector('[data-map-save3d]'), s = document.querySelector('[data-map-save]'); if (!b || !s) return null; const mark = b.querySelector('svg')?.getBoundingClientRect(), word = b.querySelector('span:last-child'); return { says: word?.textContent.trim(), mark: mark?.width > 8 && mark.bottom <= word.getBoundingClientRect().top + 1, beside: b.previousElementSibling === s }; })()");
  await shot('strip-2560');
  ok('T1 the Look strip offers "Save as 3D File" beside "Save as Picture", a mark before the words', offered && offered.says === 'Save as 3D File' && offered.mark && offered.beside, offered);

  const within = () => ev("(() => { const w = document.querySelector('[data-map-3d]'), m = document.querySelector('.board-canvas-wrap'); if (!w || !m) return null; const a = w.getBoundingClientRect(), b = m.getBoundingClientRect(); return { inside: a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1, line: w.querySelector('p')?.textContent, go: w.querySelector('[data-map-3d-go]')?.textContent.trim(), focused: document.activeElement === w.querySelector('[data-map-3d-go]'), shut: w.querySelector('[data-map-3d-shut]')?.getAttribute('aria-label') }; })()");
  await press('[data-map-save3d]', 600);
  const at2560 = await within();
  await shot('window-2560');
  await app.key('Escape'); await sleep(400);
  const shut = await ev("({ window: !!document.querySelector('[data-map-3d]'), files: window.__files.length })");
  await app.emulateDpr(1, 1366, 768); await sleep(900);
  // (MAPS, Dec 25, the Map's strip: her menu is shut as she comes in now, so it is opened here: "beside her open menu" is asked of one)
  // PARKED (MAPS, Dec 25, the menus joined: the old handle is gone from a Board in Machina, Arbor and Flux), verbatim:
  //>if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 900);
  if (await rect('[data-board-edge="bring"]')) await press('[data-board-edge="bring"]', 900);
  else if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 900);
  await strip(); await sleep(400);
  // PARKED (MAPS, Dec 25: the open menu may be the right one now), verbatim:
  //>const narrow = await ev("(() => { const s = document.querySelector('[data-map-strip]'); if (!s) return null; const t = s.getBoundingClientRect(); const of = (sel) => { const b = s.querySelector(sel); if (!b) return null; const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { within: r.width > 0 && r.left >= t.left - 1 && r.right <= t.right + 1 && r.top >= t.top - 1 && r.bottom <= t.bottom + 1, hit: !!hit && b.contains(hit), w: Math.round(r.width), h: Math.round(r.height) }; }; return { menu: !!document.querySelector('.wz-sliver[data-open=\"true\"]'), strip: Math.round(t.width), inner: s.clientWidth, full: s.scrollWidth, moved: s.scrollLeft, high: Math.round(t.height), picture: of('[data-map-save]'), file: of('[data-map-save3d]') }; })()");
  const narrow = await ev("(() => { const s = document.querySelector('[data-map-strip]'); if (!s) return null; const t = s.getBoundingClientRect(); const of = (sel) => { const b = s.querySelector(sel); if (!b) return null; const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { within: r.width > 0 && r.left >= t.left - 1 && r.right <= t.right + 1 && r.top >= t.top - 1 && r.bottom <= t.bottom + 1, hit: !!hit && b.contains(hit), w: Math.round(r.width), h: Math.round(r.height) }; }; return { menu: !!document.querySelector('.wz-sliver[data-open=\"true\"], .wz-tutor-panel[data-open=\"true\"]'), strip: Math.round(t.width), inner: s.clientWidth, full: s.scrollWidth, moved: s.scrollLeft, high: Math.round(t.height), picture: of('[data-map-save]'), file: of('[data-map-save3d]') }; })()");
  await shot('strip-1366');
  ok('T1b at 1366 beside her open menu both saves stand within the strip, nothing to scroll', narrow && narrow.menu && narrow.moved === 0 && narrow.full <= narrow.inner + 1 && narrow.picture?.within && narrow.picture.hit && narrow.file?.within && narrow.file.hit, narrow);
  await press('[data-map-save3d]', 600);
  const at1366 = await within();
  await shot('window-1366');
  await press('[data-map-3d-shut]', 400);
  const shut2 = await ev("!!document.querySelector('[data-map-3d]')");
  ok('T2 a small window with the one line and the button, within the map at 2560 and at 1366; Escape and its mark shut it and nothing is made',
    at2560 && at1366 && at2560.inside && at1366.inside && at2560.line === 'Opens in Blender, Unity and most 3D programs.' && at2560.go === 'Save as 3D File' && at2560.focused && at2560.shut === 'Close' && !shut.window && shut.files === 0 && !shut2, { at2560, at1366, shut, shut2 });
  if (await ev("!!document.querySelector('.wz-tutor-panel[data-open=\"true\"]')")) await press('[data-board-edge="bring"]', 700);   // shut again: the lit square shuts its menu
  await app.emulateDpr(1, 2560, 1250); await sleep(900);

  const made = [], kept = [];
  for (const look of ['theme', 'ink']) {
    await strip(); await press(`[data-map-pick="${look}"]`, 2500);
    await sleep(900);   // past the Board's own save of the look she picked
    const before = await stored();
    await strip(); await press('[data-map-save3d]', 600);
    const had = await ev('window.__files.length');
    await press('[data-map-3d-go]', 100);
    const came = await soft(`window.__files.length > ${had}`, 90000);
    await sleep(500);
    const file = came ? await ev(READ(had)) : null;
    if (file) fs.writeFileSync(path.join(OUT, `${look}.glb`), Buffer.from(await ev(BASE64(had)), 'base64'));
    made.push({ look, came, window: await ev("!!document.querySelector('[data-map-3d]')"), file });
    await sleep(2600);   // and past any save the press could have set off
    const after = await stored();
    kept.push({ look, same: after === before && before.includes('burn this letter'), before: before.length, after: after.length });
  }
  const good = (m) => !!m.file && !m.window && m.file.name === `Harbour Road ${day}.glb` && m.file.type === 'model/gltf-binary' && m.file.magic && m.file.points === 321 * 201 && Math.abs(m.file.wide - 1) < 1e-4 && Math.abs(m.file.deep - 0.625) < 1e-4
    && m.file.high > 0.001 && m.file.high < 0.09 && m.file.jpeg && m.file.picture.join() === '2048,1280' && m.file.colours > 3 && m.file.meshes.join() === 'Land,Sea' && m.file.root === 'Harbour Road' && m.file.places.map((p) => p.name).join() === 'Saltmarsh Quay,Hollin'
    && m.file.places.every((p) => Math.abs(p.at[0]) <= 0.5 && Math.abs(p.at[2]) <= 0.32 && p.at[1] >= 0) && m.file.extras?.ruler?.words === '3 leagues' && m.file.size < 8 * 1024 * 1024;
  ok('T3 in Machina\'s own lines and in Ink and Wash, one file a reader can walk: the ground with its picture, the sea flat, her places by name, her ruler\'s words; under 8 MB; the window shuts',
    made.length === 2 && made.every(good), made.map((m) => ({ look: m.look, came: m.came, window: m.window, ...(m.file ? { ...m.file, places: m.file.places.map((p) => p.name) } : {}) })));
  ok('T4 her Board is byte for byte what it was before the file was made', kept.length === 2 && kept.every((k) => k.same), kept);

  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'td-stars', pageType: 'board', text: 'Night Sky', boxes: ${J([{ ...BOXES[0], id: 'meta-stars' }])}, createdAt: '${AT}', origin: 'project', source: 'page' }); window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/td-stars'; null"); await soft("!!document.querySelector('.board-canvas') && !document.querySelector('[data-map-looks]')"); await sleep(900);
  await press('[data-beginning=terrain]', 1500);
  await press('[data-terrain-kind=stars]', 2000);
  await press('[data-terrain-keep]', 1200);
  await soft("!!document.querySelector('[data-map-look-door]')", 20000); await sleep(1200);
  await strip();
  const stars = await ev("({ picture: !!document.querySelector('[data-map-save]'), file: !!document.querySelector('[data-map-save3d]'), strip: !!document.querySelector('[data-map-strip]') })");
  ok('T5 a star chart\'s strip has Save as Picture and no Save as 3D File', stars.strip && stars.picture && !stars.file, stars);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 1200)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-3D-FILE-DEC24 VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-3D-FILE-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
