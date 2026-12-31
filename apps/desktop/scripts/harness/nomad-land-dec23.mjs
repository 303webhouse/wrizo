// nomad-land-dec23.mjs - A LAND ON HER MAP, IN NOMAD (NOMAD; Fable, Dec 23, 6:31 and 7:47 pm; the Wrizors' 2-both-ways/map-nomad). The picture is studio/map/looks/sand.ts, drawn in MAPS's worker (map-look-layer.mjs holds the
// worker's part); this reads how it stands in Nomad. A coast is kept on a Map Board; the Board at 1366 and the World room at 2560, by night and by day:
//   L1  the look is the sand, with nothing picked: the picture stands, the lines under it are gone, and it lies under every place
//   L2  there is no sheet: the picture is clear in its corners and along its edges, and nothing behind it has a ground of its own
//   L3  night and day are two pictures, and so are 2D and 3D
//   L4  a place is a point level with its name, on the Board as in the room, and stands in a little dark or light of its own; its name is 4.5 to 1 on the sand's brightest and its darkest, by that ground
//   L5  no point of light that opens a menu lies on the land; both menus keep a handle on the Board
//   L6  the Ink menu a Map opens by itself floats at the side, under the filter sign, not laid against the window's edge
// Verdict: `NOMAD-LAND VERIFY: PASS|FAIL`. Run on Actions (harness.yml).
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, P = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 1, text, updatedAt: AT });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const shown = () => soft("!!document.querySelector('canvas[data-map-look][data-shown=\"true\"]') && document.querySelectorAll('canvas[data-map-look]').length === 1", 40000);
  const S = [];
  const boot = async (w, h, room) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
    await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')");
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id); window.wrizoCreateJournalPage({ id: 'nl-page', text: 'The harbour book.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      window.wrizoCreateJournalPage({ id: 'nl-map', text: 'Map', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes: ${J([META, P('varn', 'Varn', 0.5, 0.16), P('ford', 'Orrin’s Ford', 0.62, 0.3)])} }); window.wrizoFlushNow(); return true; })()`); await sleep(400);
    await turn(room); await ev("location.hash = '#/page/nl-map'; null"); await soft("typeof window.wrizoKeepLand === 'function' && !!document.querySelector('.board-canvas [data-box-id=\"varn\"]')"); await sleep(700);
    await ev("window.wrizoKeepLand('coast', 5)"); await sleep(1500); await soft("!!document.querySelector('[data-map-view=\"2d\"]')"); await ev("document.querySelector('[data-map-view=\"2d\"]')?.click(); null"); await sleep(900);   // a first land stands up in Nomad since Dec 24 (store/useMapLand.ts): this file starts from the plan, so it presses 2D
    await ev("window.wrizoFlushNow(); location.hash = '#/'; null"); await sleep(900);
  };
  const turn = async (room) => { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); await sleep(500); };
  const board = async (room) => { await ev("location.hash = '#/page/nl-map'; null"); await soft("!!document.querySelector('.board-canvas [data-box-id=\"varn\"]')"); await ev("location.reload(); null"); await sleep(1200); await soft("!!document.querySelector('.board-canvas [data-box-id=\"varn\"]') && !document.querySelector('.wz-splash')"); await turn(room); const up = await shown(); await sleep(2600); return up; };
  const READ = `(() => { const p = document.querySelector('canvas[data-map-look]'), lines = document.querySelector('[data-map-land]'); if (!p || !p.width) return null; const d = p.getContext('2d').getImageData(0, 0, p.width, p.height).data, W = p.width, H = p.height, at = (x, y) => (y * W + x) * 4;
    let edge = 0; for (let x = 0; x < W; x += 3) edge = Math.max(edge, d[at(x, 0) + 3], d[at(x, H - 1) + 3]); for (let y = 0; y < H; y += 3) edge = Math.max(edge, d[at(0, y) + 3], d[at(W - 1, y) + 3]);
    let sum = 0, lo = 999, hi = -1, loC = null, hiC = null; for (let i = 0; i < d.length; i += 4 * 53) { if (d[i + 3] < 250) continue; const l = d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1; sum = (sum * 31 + d[i] * 7 + d[i + 1] * 3 + d[i + 2]) % 1000003; if (l < lo) { lo = l; loC = [d[i], d[i + 1], d[i + 2]]; } if (l > hi) { hi = l; hiC = [d[i], d[i + 1], d[i + 2]]; } }
    const grounds = []; for (let e = p; e && !e.matches('.desk-frame-stage, .wz-world'); e = e.parentElement) { const s = getComputedStyle(e); if (!/rgba\\(0, 0, 0, 0\\)|transparent/.test(s.backgroundColor)) grounds.push([e.className || e.tagName, s.backgroundColor]); }
    const card = document.querySelector('.board-canvas :is([data-box-id="varn"], [data-split-box="varn"])'), s = getComputedStyle(card, '::before'), tx = card.querySelector('.board-text'), g = document.createRange(); g.selectNodeContents(tx); const ln = [...g.getClientRects()].find((r) => r.width > 2), k = card.getBoundingClientRect().height / card.offsetHeight;
    return { look: p.dataset.mapLook, view: p.dataset.view, lines: lines ? Number(getComputedStyle(lines).opacity) : null, under: Number(getComputedStyle(card).zIndex) > (Number(getComputedStyle(p).zIndex) || 0), edge, middle: d[at(W >> 1, H >> 1) + 3], sum, loC, hiC, grounds,
      mark: { bar: /linear-gradient/.test(s.backgroundImage), light: /radial-gradient/.test(s.backgroundImage), star: /svg/.test(s.maskImage || s.webkitMaskImage || ''), off: ln ? Math.round((card.getBoundingClientRect().top + (parseFloat(s.top) + parseFloat(s.height) / 2) * k - (ln.top + ln.height / 2)) * 10) / 10 : null }, ink: getComputedStyle(tx).color, halo: getComputedStyle(tx).textShadow,
      doors: [...document.querySelectorAll('.nomad-door')].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden').length, grips: ['.wz-sliver-grip', '.wz-tutor-grip'].map((q) => [...document.querySelectorAll(q)].some((e) => e.getBoundingClientRect().width > 0 && Number(getComputedStyle(e).opacity) > .2)) }; })()`;
  for (const [w, h] of [[1366, 768], [2560, 1250]]) for (const room of ['dark', 'light']) {
    const o = { tag: `${w} ${room}`, room }; await boot(w, h, room);
    o.up = await board(room);
    o.menu = await ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p || p.getAttribute('data-open') !== 'true') return null; const r = p.getBoundingClientRect(), f = document.querySelector('[data-board-window] [data-filter-funnel]')?.getBoundingClientRect(); return { way: document.documentElement.getAttribute('data-nomad-front-at'), l: Math.round(r.left), t: Math.round(r.top), funnel: f ? Math.round(f.bottom) : 0, tabs: [...p.querySelectorAll('.wz-drawer-tab')].map((e) => getComputedStyle(e).borderTopLeftRadius) }; })()");
    o.strip = await ev("[...document.querySelectorAll('[data-map-tool], .wz-map-tools button')].filter((e) => e.getBoundingClientRect().width > 0).length");
    o.board = await ev(READ);
    await ev("window.wrizoFlushNow(); location.hash = '#/page/nl-page'; null"); await sleep(1500); await ev("document.querySelector('.nomad-here')?.click(); null"); await sleep(800); await ev("document.querySelector('[data-world-door]')?.click(); null"); await soft("!!document.querySelector('.wz-world')"); await turn(room); o.up2 = await shown(); await sleep(1200); o.room = await ev(READ); S.push(o);
    if (w === 1366) { await ev("location.hash = '#/'; null"); await sleep(900); await ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'nl-map'), at = '2030-01-01T00:00:00.000Z'; window.wrizoPatchEntry('nl-map', { boxes: e.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, updatedAt: at, land: { ...b.land, view: '3d', at } } : b)) }); window.wrizoFlushNow(); return null; })()"); o.up3 = await board(room); o.raised = await ev(READ); }
  }
  const all = (f, list = S) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f, list = S) => J(list.map((s) => { try { return [s.tag, f(s)]; } catch (e) { return [s.tag, String(e).slice(0, 60)]; } })), both = (s) => [s.board, s.room];
  const lum = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, num = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
  // four rings of the ground's own colour behind a letter: what it stands on is at least 70 parts ground to 30 of the sand
  const stands = (m) => { const base = num(m.halo); return Math.min(...[m.loC, m.hiC].map((c) => ratio(num(m.ink), c.map((v, i) => v * 0.3 + base[i] * 0.7)))); };
  ok('L1 the sand by itself: its picture stands, the lines are gone, every place over it', all((s) => s.up && s.up2 && both(s).every((m) => m.look === 'sand' && m.lines === 0 && m.under)), say((s) => [s.up, s.up2, both(s).map((m) => m && [m.look, m.lines, m.under])]));
  ok('L2 no sheet: clear at its edges, solid in the middle, no ground behind it', all((s) => both(s).every((m) => m.edge <= 2 && m.middle > 250 && m.grounds.length === 0)), say((s) => both(s).map((m) => [m.edge, m.middle, m.grounds])));
  const small = S.filter((s) => s.tag.startsWith('1366'));
  ok('L3 night and day, 2D and 3D: four pictures', small.length === 2 && new Set(small.flatMap((s) => [s.board?.sum, s.raised?.sum])).size === 4 && small.every((s) => s.raised?.view === '3d' && s.board?.view !== '3d'), say((s) => [s.board.sum, s.board.view, s.raised?.sum, s.raised?.view], small));
  ok('L4 a place is a point level with its name, and the name is read over any of the sand', all((s) => both(s).every((m) => !m.mark.bar && (s.tag.endsWith('dark') ? m.mark.light : m.mark.star) && Math.abs(m.mark.off) <= 3 && stands(m) >= 4.5)), say((s) => both(s).map((m) => [m.mark, Math.round(stands(m) * 10) / 10])));
  ok('L5 no menu point on the land, and the Board keeps both handles', all((s) => both(s).every((m) => m.doors === 0) && s.board.grips[1] && (s.board.grips[0] || !!s.menu)), say((s) => both(s).map((m) => [m.doors, m.grips])));
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: MAPS's strip, Dec 25: a Map's tools stand on the Board's own strip, and no menu opens by itself any more):
  //> ok("L6 the menu a Map opens by itself floats at the side, under the filter sign", all((s) => !s.menu || (!!s.menu.way && s.menu.t >= s.menu.funnel && s.menu.l >= 0 && s.menu.tabs.every((r) => parseFloat(r) >= 20 || r === '50%'))) && S.some((s) => s.menu), say((s) => s.menu));
  ok('L6 no menu opens by itself on a Map: its tools are on its strip', all((s) => !s.menu && s.strip >= 3), say((s) => [s.menu, s.strip]));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
console.log(failed ? `NOMAD-LAND VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-LAND VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
