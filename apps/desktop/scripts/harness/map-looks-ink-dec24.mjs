// HER INK ON A LOOK'S OWN PAPER, IN THE APP (MAPS; Dec 24). A look with its own paper keeps it by day and by night (map/looks/names.ts LOOK_COLOURS), so what she draws must take that paper's ink too, whatever
// the theme and the page's tone. Read off the drawn pixels: a ring of her own, against the look's picture under it.
//   I1  on each look, in a dark room and a light one, her ring stands at least 3 : 1 against the ground it lies on
//   I3  the same on the Board beside a Page (Nomad's room), where another canvas draws it
//   I2  the saved picture carries the same ink (a dark room on a light look, a light page on Flux's night sheet)
// The frames go to $RUNNER_TEMP/suite/map-looks-ink-dec24. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-looks-ink-dec24.mjs
// Verdict: `MAP-LOOKS-INK-DEC24 VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-looks-ink-dec24');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const ring = Array.from({ length: 73 }, (_, i) => ({ x: 0.84 + 0.04 * Math.cos((i / 72) * 2 * Math.PI), y: 0.3 + 0.04 * Math.sin((i / 72) * 2 * Math.PI) }));
// what the pen saves for a stroke in her first ink
const STROKES = [{ tip: 'pen', nib: 'broad', ink: 'walnut', points: ring }];
const AT_RING = [0.8, 0.3];   // the ring's left-most point, both fractions of the sheet's width

const HOOK = `(() => { if (window.__pics) return true; window.__pics = []; const blobs = new Map(), make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { const u = make(o); blobs.set(u, o); return u; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download && /\\.png$/.test(this.download)) { window.__pics.push({ name: this.download, blob: blobs.get(this.href) }); return; } return click.call(this); }; return true; })()`;
const LUM = `const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }, over = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);`;
// on the screen: the most solid dot of her ink about the ring's point, against the look's picture just outside the ring there
const SEEN = (inkAt, board) => `(() => { ${LUM}
  const ink = document.querySelector('${inkAt}'), look = document.querySelector('${board} > canvas[data-map-look]');
  if (!ink || !look) return { ink: !!ink, look: !!look };
  const I = ink.getContext('2d'), r = ink.getBoundingClientRect(), s = look.getBoundingClientRect();
  const sheet = document.querySelector('${board}').getBoundingClientRect(), x = sheet.left + ${AT_RING[0]} * sheet.width, y = sheet.top + ${AT_RING[1]} * sheet.width;
  const kx = ink.width / r.width, ky = ink.height / r.height, d = I.getImageData(Math.round((x - r.left - 8) * kx), Math.round((y - r.top - 8) * ky), Math.round(16 * kx), Math.round(16 * ky)).data;
  let best = -1; for (let i = 0; i < d.length; i += 4) if (best < 0 || d[i + 3] > d[best + 3]) best = i;
  if (best < 0 || d[best + 3] < 128) return { ink: 'none drawn here' };
  const flat = document.createElement('canvas'); flat.width = look.width; flat.height = look.height; const L = flat.getContext('2d', { willReadFrequently: true }); L.drawImage(look, 0, 0);
  const u = L.getImageData(Math.round((x - 14 - s.left) * (look.width / s.width)), Math.round((y - s.top) * (look.height / s.height)), 1, 1).data;
  return { ratio: +over(lum(d[best], d[best + 1], d[best + 2]), lum(u[0], u[1], u[2])).toFixed(2), ink: [d[best], d[best + 1], d[best + 2]], under: [u[0], u[1], u[2]] }; })()`;
// in the saved picture: the dot most unlike the ground just outside the ring, across the line
const SAVED = (i) => `(async () => { ${LUM}
  const p = window.__pics[${i}]; if (!p) return null; const bmp = await createImageBitmap(p.blob), c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0);
  const px = Math.round(${AT_RING[0]} * bmp.width), py = Math.round(${AT_RING[1]} * bmp.width), g = x.getImageData(px - 26, py, 1, 1).data, ground = lum(g[0], g[1], g[2]), d = x.getImageData(px - 12, py, 25, 1).data;
  let ratio = 1; for (let k = 0; k < d.length; k += 4) ratio = Math.max(ratio, over(lum(d[k], d[k + 1], d[k + 2]), ground));
  return { ratio: +ratio.toFixed(2), under: [g[0], g[1], g[2]] }; })()`;
const BASE64 = (i) => `(async () => { const b = window.__pics[${i}]?.blob; if (!b) return ''; return await new Promise((done) => { const f = new FileReader(); f.onload = () => done(String(f.result).split(',')[1]); f.readAsDataURL(b); }); })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");
  const strip = async () => { if (!(await ev("!!document.querySelector('[data-map-strip]')"))) await ev("document.querySelector('[data-map-look-door]')?.click(); null"); return soft("!!document.querySelector('[data-map-pick]')", 15000); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-walk-seen', '1'); null");
  await app.reload(); await up();
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'ik-map', pageType: 'board', text: 'Harbour Road', boxes: ${J([META])}, projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' }); window.wrizoPatchEntry('ik-map', { strokes: ${J(STROKES)} }); window.wrizoCreateJournalPage({ id: 'ik-page', text: 'The harbour book.', projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' }); return true; })()`);
  await ev("history.replaceState(null, '', '/?reorg=1#/page/ik-map'); null"); await app.reload(); await up(); await soft("typeof window.wrizoKeepLand === 'function'");
  await ev("window.wrizoKeepLand('coast', 5)");
  await soft("(() => { window.wrizoFlushNow(); return !!JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'ik-map').boxes.find((b) => b.kind === 'board-meta')?.land; })()", 12000);
  // her ink is read on the flat drawing, so 2D is pressed first: a new map starts the way its theme draws it, standing in some (Fable, Dec 24, 6:36 am)
  await soft("!!document.querySelector('[data-map-view=\"2d\"]')", 8000); await ev("document.querySelector('[data-map-view=\"2d\"]')?.click(); null"); await sleep(600);

  // a room: the theme, her Page row, the room's light; then the Board on the look she picks ('theme' for the theme's own)
  const enter = async ({ theme, page, room, look, drawn }) => {
    await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ page: '${page}' })); null`);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/ik-map'); null"); await app.reload(); await up(); await soft("!!document.querySelector('.board-canvas')");
    await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(900); await ev(HOOK);
    await strip(); await soft(`!!document.querySelector('[data-map-pick="${look}"]')`, 15000); await ev(`document.querySelector('[data-map-pick="${look}"]')?.click(); null`);
    // a new map stands up in the themes that draw it so (Fable, Dec 24): this file reads her ink on the paper lying flat. On the deep seas of a land standing up it wants the halo her names have (MAPS, L116: I4)
    await soft(`!!document.querySelector(".board-canvas > canvas[data-map-look='${drawn}']")`, 40000); await ev("document.querySelector('[data-map-view=\"2d\"]')?.click(); null");
    const came = await soft(`!!document.querySelector(".board-canvas > canvas[data-map-look='${drawn}'][data-view='2d']")`, 40000);
    await sleep(1500);
    if (await ev("!!document.querySelector('[data-map-strip]')")) { await ev("document.querySelector('[data-map-look-door]')?.click(); null"); await sleep(400); }
    return came;
  };

  const rooms = [
    { tag: 'flux-light-flux', theme: 'flux', page: 'light', room: 'light', look: 'theme', drawn: 'flux', save: true },
    { tag: 'flux-dark-flux', theme: 'flux', page: 'dark', room: 'dark', look: 'theme', drawn: 'flux' },
    { tag: 'nomad-night-chart', theme: 'nomad', page: 'dark', room: 'dark', look: 'chart', drawn: 'chart', save: true },
    { tag: 'flux-dark-ink', theme: 'flux', page: 'dark', room: 'dark', look: 'ink', drawn: 'ink' },
    { tag: 'machina-dark-hex', theme: 'machina', page: 'dark', room: 'dark', look: 'hex', drawn: 'hex' },
    { tag: 'arbor-night-arbor', theme: 'plateau', page: 'dark', room: 'dark', look: 'theme', drawn: 'arbor' },
    { tag: 'arbor-day-ink', theme: 'plateau', page: 'light', room: 'light', look: 'ink', drawn: 'ink' },
  ];
  const seen = [], saved = [];
  for (const room of rooms) {
    const came = await enter(room);
    const at = came ? await ev(SEEN('.wz-board-ink-sheet canvas.ink-committed', '.board-canvas')) : null;
    const tone = await ev("`${document.documentElement.getAttribute('data-theme')} ${document.documentElement.getAttribute('data-page')}`");
    seen.push({ tag: room.tag, tone, at });
    fs.writeFileSync(path.join(OUT, `${room.tag}.png`), Buffer.from(await app.screenshot(), 'base64'));
    if (room.save) {
      await strip(); await soft("!!document.querySelector('[data-map-save]')", 6000);
      const before = await ev('window.__pics.length');
      await ev("document.querySelector('[data-map-save]')?.click(); null");
      const got = await soft(`window.__pics.length > ${before}`, 90000);
      saved.push({ tag: room.tag, at: got ? await ev(SAVED(before)) : null });
      if (got) fs.writeFileSync(path.join(OUT, `${room.tag}-saved.png`), Buffer.from(await ev(BASE64(before)), 'base64'));
    }
  }

  ok('I1 on each look, in a dark room and a light one, her ring stands at least 3 : 1 against the ground it lies on', seen.length === rooms.length && seen.every((s) => s.at?.ratio >= 3), J(seen.map((s) => [s.tag, s.tone, s.at?.ratio ?? s.at])));
  ok('I2 the saved picture carries the same ink', saved.length === 2 && saved.every((s) => s.at?.ratio >= 3), J(saved.map((s) => [s.tag, s.at])));
  // the Board beside a Page: Nomad's room from her Page, at night, on the Sea Chart she picked above
  await ev("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); null");
  const came = await enter({ theme: 'nomad', page: 'dark', room: 'dark', look: 'chart', drawn: 'chart' });
  await ev("history.replaceState(null, '', '/?reorg=1#/page/ik-page'); null"); await app.reload(); await up(); await soft("!!document.querySelector('.forward-only-editor')");
  await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await ev("document.querySelector('.nomad-here')?.click(); null"); await sleep(700);
  await ev("document.querySelector('[data-world-door]')?.click(); null"); await soft("!!document.querySelector('.wz-world')"); await soft("!!document.querySelector('.wz-world .board-canvas > canvas[data-map-look]')", 40000); await sleep(1500);
  const beside = came ? await ev(SEEN('.wz-world canvas.wz-board-own-ink', '.wz-world .board-canvas')) : null;
  fs.writeFileSync(path.join(OUT, 'nomad-night-beside.png'), Buffer.from(await app.screenshot(), 'base64'));
  ok('I3 the same on the Board beside her Page', beside?.ratio >= 3, J(beside));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 1400)}]`}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 3 ? 0 : 1);
console.log(failed ? `\nMAP-LOOKS-INK-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `\nMAP-LOOKS-INK-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
