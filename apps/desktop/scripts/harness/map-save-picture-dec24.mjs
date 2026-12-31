// HER MAP SAVED AS A PICTURE, IN THE APP (MAPS; Fable, Dec 24, 2:41 am). A Map with two places, a scale, her rivers and roads, a stroke of her own and a plain Card:
//   V1  the Look strip ends with "Save as Picture" (a mark before the words) and then "Save as 3D File", at 2560 and 1366; pressed, it says "Saving…", then itself again
//   V2  one file: her Map's own name and the day, 3000 × 1875, 300 dots to the inch
//   V3  her places (sign and name), her scale's words, her own strokes and the Board's north mark are in it; a plain Card is not
//   V4  keys typed while it is painted arrive at once; the page is never held for long
//   V5  nothing is written
//   V6  2D or 3D as the map stands, and in the look she is in: Ink and Wash, the Sea Chart, Hex flat and standing, Machina flat and standing, Flux, Nomad, Arbor with its title
// The pictures themselves go to $RUNNER_TEMP/suite/map-save-picture-dec24. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-save-picture-dec24.mjs
// Verdict: `MAP-SAVE-PICTURE-DEC24 VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-save-picture-dec24');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const card = (id, text, x, y, w, h, more = {}) => ({ id, kind: 'text', text, x, y, w, h, z: 2, updatedAt: AT, ...more });
const PLACES = [card('town', 'Saltmarsh Quay', 0.4, 0.2, 0.12, 0.05, { cardKind: 'studio-place', fields: { size: 'town' } }), card('village', 'Hollin', 0.62, 0.42, 0.12, 0.05, { cardKind: 'studio-place', fields: { size: 'village' } })];
const SCALE = card('scale', '3 leagues #scale', 0.06, 0.562, 0.16, 0.04);
const NOTE = card('note', 'burn this letter', 0.72, 0.07, 0.18, 0.07);
const run = (ax, ay, bx, by) => Array.from({ length: 41 }, (_, i) => ({ x: ax + ((bx - ax) * i) / 40, y: ay + ((by - ay) * i) / 40 }));
const ring = Array.from({ length: 49 }, (_, i) => ({ x: 0.84 + 0.03 * Math.cos((i / 48) * 2 * Math.PI), y: 0.5 + 0.03 * Math.sin((i / 48) * 2 * Math.PI) }));
const STROKES = [{ line: 'river', points: run(0.3, 0.09, 0.52, 0.12) }, { line: 'road', points: run(0.3, 0.31, 0.52, 0.28) }, { points: run(0.08, 0.55, 0.2, 0.55) }, { points: ring }];

// the file as the browser would have saved it: kept here instead of downloaded
const HOOK = `(() => { if (window.__pics) return true; window.__pics = []; const blobs = new Map(), make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { const u = make(o); blobs.set(u, o); return u; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download && /\\.png$/.test(this.download)) { window.__pics.push({ name: this.download, blob: blobs.get(this.href) }); return; } return click.call(this); }; return true; })()`;
// the picture read back: its size, its dots to the inch, and the dots themselves kept for comparing
const READ = (i, key) => `(async () => { const p = window.__pics[${i}]; if (!p) return null; const bytes = new Uint8Array(await p.blob.arrayBuffer()), v = new DataView(bytes.buffer);
  const kinds = []; let ppm = null; for (let at = 8; at + 12 <= bytes.length; ) { const n = v.getUint32(at), kind = String.fromCharCode(...bytes.subarray(at + 4, at + 8)); if (kind === 'pHYs') ppm = [v.getUint32(at + 8), v.getUint32(at + 12), bytes[at + 16]]; kinds.push(kind); at += 12 + n; }
  const bmp = await createImageBitmap(p.blob), c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0);
  (window.__dots ||= {})['${key}'] = x.getImageData(0, 0, c.width, c.height).data;
  return { name: p.name, type: p.blob.type, w: bmp.width, h: bmp.height, ppm, head: kinds.slice(0, 2), size: bytes.length }; })()`;
const BASE64 = (i) => `(async () => { const b = window.__pics[${i}]?.blob; if (!b) return ''; return await new Promise((done) => { const f = new FileReader(); f.onload = () => done(String(f.result).split(',')[1]); f.readAsDataURL(b); }); })()`;
// how many dots differ between two pictures in a box about (x, y), given in fractions of the width
const DIFF = (a, b, x, y, rw, rh) => `(() => { const A = window.__dots['${a}'], B = window.__dots['${b}']; if (!A || !B) return null; let n = 0; const x0 = Math.round(${x} * 3000 - ${rw}), y0 = Math.round(${y} * 3000 - ${rh});
  for (let j = Math.max(0, y0); j < Math.min(1875, y0 + 2 * ${rh}); j += 1) for (let i = Math.max(0, x0); i < Math.min(3000, x0 + 2 * ${rw}); i += 1) { const k = (j * 3000 + i) * 4; if (Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > 24) n += 1; } return n; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");
  const go = async (id = 'sp-map') => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await up(); await soft("!!document.querySelector('.board-canvas')"); await sleep(900); await ev(HOOK); };
  const pictured = (look) => soft(`document.querySelector('.board-canvas')?.getAttribute('data-line-look') === '${look}' && ('${look}' === 'machina' || !!document.querySelector("canvas[data-map-look='${look}']"))`, 40000).then(() => sleep(1200));
  const strip = async () => { if (!(await ev("!!document.querySelector('[data-map-strip]')"))) await ev("document.querySelector('[data-map-look-door]')?.click(); null"); return soft("!!document.querySelector('[data-map-pick]')", 15000); };
  const pick = async (look) => { await strip(); await soft(`!!document.querySelector('[data-map-pick="${look}"]')`, 15000); await ev(`document.querySelector('[data-map-pick="${look}"]')?.click(); null`); await sleep(300); };
  const view = async (to) => { await ev(`document.querySelector('[data-map-view="${to}"]')?.click(); null`); await sleep(1800); };
  const stored = () => ev("window.wrizoFlushNow(); JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).filter((e) => e.id === 'sp-map' || e.id === 'sp-bare'))");
  const count = () => ev('window.__pics.length');
  // press Save as Picture and wait for the file; what the button said on the way
  const save = async () => {
    await strip(); await soft("!!document.querySelector('[data-map-save]')", 6000);
    const before = await count(), button = await ev("(() => { const b = document.querySelector('[data-map-save]'); if (!b) return null; const mark = b.querySelector('svg')?.getBoundingClientRect(), word = b.querySelector('span:last-child')?.getBoundingClientRect(); return { says: b.textContent.trim(), last: [...b.closest('[data-map-strip]').querySelectorAll('button')].pop() === b, then: !!b.nextElementSibling?.hasAttribute('data-map-save3d') && [...b.closest('[data-map-strip]').querySelectorAll('button')].pop() === b.nextElementSibling, mark: !!mark && mark.width > 8 && !!word && mark.top < word.top, shown: (() => { const r = b.getBoundingClientRect(), s = b.closest('[data-map-strip]'); b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); const q = b.getBoundingClientRect(), t = s.getBoundingClientRect(); return q.width > 0 && q.left >= t.left - 1 && q.right <= t.right + 1; })() }; })()");
    if (!button) return { button };
    await ev("(() => { window.__said = []; const b = document.querySelector('[data-map-save]'); new MutationObserver(() => window.__said.push(b.textContent.trim())).observe(b, { subtree: true, childList: true, characterData: true }); b.click(); return true; })()");
    const came = await soft(`window.__pics.length > ${before}`, 90000);
    await sleep(300);
    return { button, came, said: await ev('window.__said'), after: await ev("document.querySelector('[data-map-save]')?.textContent.trim() ?? null"), at: before };
  };

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await app.reload(); await up();
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'sp-map', pageType: 'board', text: 'Harbour Road', boxes: ${J([META, ...PLACES, SCALE, NOTE])}, projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' }); window.wrizoPatchEntry('sp-map', { strokes: ${J(STROKES)} }); return true; })()`);
  await sleep(400); await go();
  await soft("typeof window.wrizoKeepLand === 'function'"); await ev("window.wrizoKeepLand('coast', 5)");
  await soft("(() => { window.wrizoFlushNow(); return !!JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'sp-map').boxes.find((b) => b.kind === 'board-meta')?.land; })()", 12000);
  const day = await ev("(() => { const d = new Date(), two = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; })()");
  // the same land and name with nothing of hers on it, for comparing
  const held = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'sp-map').boxes.find((b) => b.kind === 'board-meta')");
  await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'sp-map'); window.wrizoCreateJournalPage({ id: 'sp-bare', pageType: 'board', text: 'Harbour Road', boxes: ${J([])}.concat([${J(held)}]), projectId: e.projectId, createdAt: '${AT}', origin: 'project', source: 'page' }); return true; })()`);
  await sleep(300);

  // ---- V1 to V5: Ink and Wash at 2560 ----
  await go(); await pick('ink'); await pictured('ink');
  await sleep(2600);   // past the Board's own save of the look she chose
  const before = await stored();
  // V4: a box of our own takes the keys while the picture is painted; the longest the page was held is read from its frames
  await ev(`(() => { const t = document.createElement('textarea'); t.id = 'sp-keys'; t.style.cssText = 'position:fixed;right:8px;bottom:8px;width:120px;height:30px;z-index:99999'; document.body.appendChild(t);
    window.__gap = 0; let last = performance.now(); const tick = (now) => { window.__gap = Math.max(window.__gap, now - last); last = now; if (window.__watching) requestAnimationFrame(tick); }; window.__watching = true; requestAnimationFrame(tick); return true; })()`);
  await strip(); await soft("!!document.querySelector('[data-map-save]')", 6000);
  let keys = null, v1 = null;
  if (await ev("!!document.querySelector('[data-map-save]')")) {
    const t0 = Date.now();
    v1 = await ev("(() => { const b = document.querySelector('[data-map-save]'); const mark = b.querySelector('svg')?.getBoundingClientRect(), word = b.querySelector('span:last-child')?.getBoundingClientRect(); window.__gap = 0; const r = { says: b.textContent.trim(), last: [...b.closest('[data-map-strip]').querySelectorAll('button')].pop() === b, then: !!b.nextElementSibling?.hasAttribute('data-map-save3d') && [...b.closest('[data-map-strip]').querySelectorAll('button')].pop() === b.nextElementSibling, mark: !!mark && mark.width > 8 && !!word && mark.top < word.top }; b.click(); document.getElementById('sp-keys').focus(); return r; })()");
    const during = await ev("document.querySelector('[data-map-save]')?.textContent.trim()");
    await app.type('still writing');
    const typed = await ev("({ text: document.getElementById('sp-keys').value, pics: window.__pics.length, says: document.querySelector('[data-map-save]')?.textContent.trim() })");
    const came = await soft('window.__pics.length > 0', 90000);
    keys = { during, typed, came, ms: Date.now() - t0, gap: await ev('window.__watching = false, Math.round(window.__gap)'), after: await ev("document.querySelector('[data-map-save]')?.textContent.trim() ?? null") };
  }
  await ev("document.getElementById('sp-keys')?.remove(); null");
  const ink = await ev(READ(0, 'ink'));
  if (ink) fs.writeFileSync(path.join(OUT, 'ink.png'), Buffer.from(await ev(BASE64(0)), 'base64'));
  await sleep(2600);   // and past any save the press could have set off
  const after = await stored();

  // the bare map in the same look, reached without a reload, so that both pictures stand in one page to be compared
  await ev("location.hash = '#/page/sp-bare'; null"); await soft("!!document.querySelector('.board-canvas') && !document.querySelector('.board-canvas [data-box-id=\"note\"]')"); await sleep(900);
  await pick('ink'); await pictured('ink');
  const bare = await save();
  const bareRead = bare.came ? await ev(READ(bare.at, 'bare')) : null;
  const bareWas = [await ev('location.hash'), !!held?.land, bare.button, bare.came, bare.said, await ev("!!document.querySelector('[data-map-looks]')")];
  const v3 = ink && bareRead && held?.land ? { town: await ev(DIFF('ink', 'bare', 0.4, 0.2, 260, 200)), village: await ev(DIFF('ink', 'bare', 0.62, 0.42, 220, 170)), scale: await ev(DIFF('ink', 'bare', 0.14, 0.58, 220, 60)),
    north: await ev(DIFF('ink', 'bare', 0.5, 0.012, 30, 34)), road: await ev(DIFF('ink', 'bare', 0.41, 0.295, 300, 70)), ring: await ev(DIFF('ink', 'bare', 0.84, 0.5, 110, 110)), note: await ev(DIFF('ink', 'bare', 0.81, 0.105, 260, 90)) } : null;

  // ---- V6: each look, as the map stands ----
  const looks = [], land = {};
  const photo = async (tag) => { if (await ev("!!document.querySelector('[data-map-strip]')")) { await ev("document.querySelector('[data-map-look-door]')?.click(); null"); await sleep(500); } fs.writeFileSync(path.join(OUT, `${tag}-screen.png`), Buffer.from(await app.screenshot(), 'base64')); };
  // the land canvas the Board itself shows, as one number
  // PARKED - SUPERSEDED (MAPS, Dec 24; Fable, 6:14 am: Machina's map stands up too, a picture laid over her lines, so the lines under it no longer say what the screen shows). The original, verbatim; its successor follows:
  // const shownLand = () => ev("(() => { const c = document.querySelector('canvas[data-map-land]'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (Math.imul(h, 31) + d[i] + 7 * d[i + 1] + 13 * d[i + 2] + 17 * d[i + 3]) | 0; return h; })()");
  const shownLand = () => ev("(() => { const c = document.querySelector('canvas[data-map-look=\"machina\"][data-view=\"3d\"]') ?? document.querySelector('canvas[data-map-land]'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (Math.imul(h, 31) + d[i] + 7 * d[i + 1] + 13 * d[i + 2] + 17 * d[i + 3]) | 0; return h; })()");
  await go();
  for (const [look, v] of [['chart', '2d'], ['hex', '2d'], ['hex', '3d'], ['theme', '2d'], ['theme', '3d']]) {
    await pick(look); await view(v); await pictured(look === 'theme' ? 'machina' : look);
    if (look === 'theme' && v === '3d') await soft("!!document.querySelector('canvas[data-map-look=\"machina\"][data-view=\"3d\"][data-shown=\"true\"]')", 40000);   // Machina standing is a picture too (MAPS, Dec 24)
    const s = await save(), tag = `${look}-${v}`;
    const r = s.came ? await ev(READ(s.at, tag)) : null;
    if (r) fs.writeFileSync(path.join(OUT, `${tag}.png`), Buffer.from(await ev(BASE64(s.at)), 'base64'));
    looks.push({ tag, r });
    if (look === 'theme') { if (v === '3d') await soft("!!document.querySelector(\".board-canvas > canvas[data-map-look='machina'][data-view='3d']\")", 20000); land[v] = await shownLand(); await photo(tag); }
  }
  await view('2d');
  const stood = (a, b) => ev(`(() => { const A = window.__dots?.['${a}'], B = window.__dots?.['${b}']; if (!A || !B) return null; let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) n += 1; return n; })()`);
  const flatStood = await stood('hex-2d', 'hex-3d'), themeStood = await stood('theme-2d', 'theme-3d');
  // the other rooms' own looks
  for (const [theme, look] of [['flux', 'flux'], ['nomad', 'nomad']]) {
    await ev(`window.wrizoTheme.set('${theme}'); null`); await sleep(400); await go(); await pick('theme'); await view('2d'); await pictured(look);
    const s = await save(), tag = `${look}-2d`;
    const r = s.came ? await ev(READ(s.at, tag)) : null;
    if (r) fs.writeFileSync(path.join(OUT, `${tag}.png`), Buffer.from(await ev(BASE64(s.at)), 'base64'));
    looks.push({ tag, r });
    await photo(tag);
  }

  // ---- the same button at 1366, and Arbor's own look with its title ----
  await app.emulateDpr(1, 1366, 768);
  await ev("window.wrizoTheme.set('plateau'); null"); await go(); await pick('theme'); await view('2d'); await pictured('arbor');
  const narrow = await save();
  const arbor = narrow.came ? await ev(READ(narrow.at, 'arbor')) : null;
  if (arbor) fs.writeFileSync(path.join(OUT, 'arbor-1366.png'), Buffer.from(await ev(BASE64(narrow.at)), 'base64'));
  fs.writeFileSync(path.join(OUT, 'strip-1366.png'), Buffer.from(await app.screenshot(), 'base64'));

  const full = [ink, ...looks.map((l) => l.r), arbor];
  // PARKED - SUPERSEDED (MAPS, Dec 24; next-wave-3-brief-dec24.md section 2: "Save as 3D File" stands beside Save as Picture, so Save as Picture is no longer the strip's last). The original, verbatim; its successor follows:
  // ok('V1 the strip ends with Save as Picture, a mark over the words; pressed it says Saving…, then itself again (2560 and 1366)', v1?.says === 'Save as Picture' && v1.last && v1.mark && keys?.during === 'Saving…' && keys?.after === 'Save as Picture' && narrow.button?.says === 'Save as Picture' && narrow.button.shown && narrow.said?.includes('Saving…'), J([v1, keys?.during, keys?.after, narrow.button, narrow.said]));
  ok('V1 the strip ends with Save as Picture and then Save as 3D File, a mark over the words; pressed it says Saving…, then itself again (2560 and 1366)', v1?.says === 'Save as Picture' && v1.then && v1.mark && keys?.during === 'Saving…' && keys?.after === 'Save as Picture' && narrow.button?.says === 'Save as Picture' && narrow.button.shown && narrow.said?.includes('Saving…'), J([v1, keys?.during, keys?.after, narrow.button, narrow.said]));
  ok('V2 her Map\'s name and the day, 3000 × 1875, a PNG saying 300 dots to the inch', full.every((r) => r && r.name === `Harbour Road ${day}.png` && r.type === 'image/png' && r.w === 3000 && r.h === 1875 && J(r.ppm) === J([11811, 11811, 1]) && J(r.head) === J(['IHDR', 'pHYs'])), J(full));
  ok('V3 her places, her scale\'s words, her strokes and the north mark are in it; her plain Card is not', v3 && v3.town > 800 && v3.village > 500 && v3.scale > 200 && v3.road > 500 && v3.ring > 300 && v3.north > 60 && v3.note === 0, J([v3, bareWas]));
  ok('V4 keys typed while it is painted arrive at once, and the page is never held for long', keys?.typed?.text === 'still writing' && keys.typed.pics === 0 && keys.typed.says === 'Saving…' && keys.gap < 700, J(keys));
  ok('V5 nothing is written', after === before && before.includes('burn this letter'), J([after === before, before.length]));
  ok('V6 Sea Chart, Hex and Machina flat and standing, Flux and Nomad each save; Hex standing is not flat, and Machina stands only where the screen does; Arbor saves at 1366', looks.length === 7 && looks.every((l) => l.r) && flatStood > 100000 && typeof land['2d'] === 'number' && (land['2d'] === land['3d']) === (themeStood === 0) && !!arbor, J([looks.map((l) => [l.tag, !!l.r]), flatStood, themeStood, land, !!arbor]));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 1400)}]`}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
console.log(failed ? `\nMAP-SAVE-PICTURE-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `\nMAP-SAVE-PICTURE-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
