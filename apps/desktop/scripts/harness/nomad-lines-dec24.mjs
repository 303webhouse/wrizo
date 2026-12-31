// nomad-lines-dec24.mjs - HER RIVERS, ROADS AND BORDERS IN NOMAD'S SAND, IN THE APP (NOMAD; Fable, Dec 24, 1:26 am). A Map with a coast and one line of each kind, her pen's own strokes with their mark:
//   B1  on the Map's Board, by night and by day, at 2560 and 1366: each line stands in the sand's own colours, with its dark side and its lit side, and none in the plain lines' blue
//   B2  in the World room the same
//   B3  the room turns while the Board stands open: the lines turn with it, with no other press
//   B4  another look laid on the map (Ink and Wash): the plain lines at once, and the sand's again when it follows the theme
//   B5  in Machina the plain lines, as before
//   B6  nothing is written: the strokes are what they were
// Verdict: `NOMAD-LINES-DEC24 VERIFY: PASS|FAIL`.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const run = (ax, ay, bx, by) => Array.from({ length: 31 }, (_, i) => ({ x: ax + ((bx - ax) * i) / 30, y: ay + ((by - ay) * i) / 30 }));
const LINES = [{ line: 'river', points: run(0.3, 0.2, 0.52, 0.24) }, { line: 'road', points: run(0.3, 0.3, 0.52, 0.27) }, { line: 'border', points: run(0.3, 0.4, 0.52, 0.42) }];
// each line's paint, from the ink's own canvas: how much of it is near each of these colours
const READ = (sel) => `(() => { const c = [...document.querySelectorAll(${J(sel)})].find((e) => e.width > 1 && e.getBoundingClientRect().width > 0); if (!c) return null; const W = c.closest('.board-canvas').offsetWidth, k = c.width / c.offsetWidth, x = c.getContext('2d'), css = getComputedStyle(document.documentElement);
  const rgb = (h) => { const m = /^#([0-9a-f]{6})$/i.exec(h.trim()); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; }, own = Object.fromEntries(['lo', 'mid', 'hi', 'top'].map((n) => [n, rgb(css.getPropertyValue('--nomad-sand-' + n))])), plain = { blueN: [95, 140, 174], blueD: [92, 134, 164] };
  const out = {}; for (const [name, ay, by] of [['river', .2, .24], ['road', .3, .27], ['border', .4, .42]]) { const top = Math.round((Math.min(ay, by) * W - 8) * k), d = x.getImageData(Math.round(.31 * W * k), top, Math.round(.2 * W * k), Math.round((Math.abs(by - ay) * W + 16) * k)).data, n = { all: 0 }; for (const key of [...Object.keys(own), ...Object.keys(plain)]) n[key] = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 250) continue; n.all += 1; for (const [key, v] of [...Object.entries(own), ...Object.entries(plain)]) if (v && Math.abs(d[i] - v[0]) + Math.abs(d[i + 1] - v[1]) + Math.abs(d[i + 2] - v[2]) <= 6) n[key] += 1; } out[name] = n; }
  return { look: c.closest('[data-line-look]')?.getAttribute('data-line-look') ?? null, room: document.documentElement.getAttribute('data-nomad-room'), out }; })()`;
const BOARD = '.board-canvas > .wz-ink-stratum, .board-canvas .ink-committed', ROOM = '.wz-world .wz-board-own-ink';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");
  const boot = async (theme) => {
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.goto('/'); await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await up();
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id); const make = (id, text, more) => window.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, ...more });
      make('nl-page', 'The harbour book.', {}); make('nl-map', 'Map', { pageType: 'board', boxes: ${J([META])} }); window.wrizoPatchEntry('nl-map', { strokes: ${J(LINES)} }); window.wrizoFlushNow(); return true; })()`); await sleep(400);
    await go('nl-map', '.board-canvas'); await soft("typeof window.wrizoKeepLand === 'function'"); await ev("window.wrizoKeepLand('coast', 5)"); await sleep(1500); await ev('window.wrizoFlushNow(); null');
  };
  const go = async (id, sel) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await up(); await soft(`!!document.querySelector(${J(sel)})`); await sleep(900); };
  const turn = async (room) => { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); await sleep(700); };
  const stored = () => ev("window.wrizoFlushNow(); JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'nl-map')?.strokes ?? []).map((s) => [s.line, s.points.length]))");
  const pictured = () => soft("!!document.querySelector('canvas[data-map-look]')", 30000).then(() => sleep(900));
  const S = [];
  await app.emulateDpr(1, 1366, 768); await boot('nomad');
  for (const [w, h] of [[1366, 768], [2560, 1250]]) {
    await app.emulateDpr(1, w, h); const o = { tag: w }; S.push(o);
    await go('nl-map', '.board-canvas'); await turn('dark'); await pictured(); o.night = await ev(READ(BOARD));
    await turn('light'); o.day = await ev(READ(BOARD)); await turn('dark'); o.again = await ev(READ(BOARD));
    await go('nl-page', '.forward-only-editor'); await turn('dark'); await ev("document.querySelector('.nomad-here')?.click(); null"); await sleep(700); await ev("document.querySelector('[data-world-door]')?.click(); null"); await soft("!!document.querySelector('.wz-world')"); await pictured(); o.room = await ev(READ(ROOM)); await turn('light'); o.roomDay = await ev(READ(ROOM));
  }
  await app.emulateDpr(1, 1366, 768); await go('nl-map', '.board-canvas'); await turn('dark'); await pictured();
  const pick = async (look) => { await ev("document.querySelector('[data-map-look-door]')?.click(); null"); await soft(`!!document.querySelector('[data-map-pick="${look}"]')`, 15000); await ev(`document.querySelector('[data-map-pick="${look}"]')?.click(); null`); await sleep(1500); };
  await pick('ink'); await soft("document.querySelector('.board-canvas')?.getAttribute('data-line-look') === 'ink'", 6000); const ink = await ev(READ(BOARD)); await pick('theme'); await soft("document.querySelector('.board-canvas')?.getAttribute('data-line-look') === 'sand'", 6000); await sleep(900); const back = await ev(READ(BOARD)), kept = await stored();
  await boot('machina'); await go('nl-map', '.board-canvas'); await sleep(900); const mach = await ev(READ(BOARD)), keptM = await stored();

  const inSand = (r, room) => r && r.room === room && ['river', 'road', 'border'].every((l) => { const n = r.out[l]; return n.all > 60 && n.lo > 12 && n.top > 12 && n.blueN + n.blueD === 0; }) && r.out.river.mid > 20 && r.out.border.hi > 12;
  const isPlain = (r) => r && r.out.river.blueN + r.out.river.blueD > 40 && r.out.river.top === 0;
  const say = (r) => r && [r.look, r.room, Object.fromEntries(Object.entries(r.out).map(([k, n]) => [k, [n.all, n.lo, n.mid, n.hi, n.top, n.blueN + n.blueD]]))];
  ok('B1 in the sand, on the Board, night and day', S.every((o) => o.night?.look === 'sand' && inSand(o.night, 'dark') && inSand(o.day, 'light')), J(S.map((o) => [o.tag, say(o.night), say(o.day)])));
  ok('B2 in the World room the same', S.every((o) => inSand(o.room, 'dark') && inSand(o.roomDay, 'light')), J(S.map((o) => [o.tag, say(o.room), say(o.roomDay)])));
  ok('B3 they turn with the room, and back', S.every((o) => inSand(o.again, 'dark') && J(o.again.out) === J(o.night.out) && J(o.day.out) !== J(o.night.out)), J(S.map((o) => say(o.again))));
  // PARKED - SUPERSEDED (MAPS, Dec 24, 2:12 am: Ink and Wash, the Sea Chart and Hex draw her lines in their own hands): the original, verbatim, no longer run
  //   ok('B4 another look: the plain lines; the theme again: the sand', isPlain(ink) && inSand(back, 'dark'), J([say(ink), say(back)]));
  const inkOwn = (r) => r && r.look === 'ink' && r.out.river.all > 60 && r.out.river.blueN + r.out.river.blueD === 0 && r.out.river.top === 0;
  ok('B4 [successor] another look: its own lines, neither the sand\'s nor the plain ones; the theme again: the sand', inkOwn(ink) && inSand(back, 'dark'), J([say(ink), say(back)]));
  ok('B5 in Machina the plain lines', isPlain(mach) && mach.look === 'machina', J(say(mach)));
  ok('B6 nothing of hers is changed', kept === J(LINES.map((l) => [l.line, 31])) && keptM === kept, J([kept, keptM]));
});

if (process.env.HARNESS_PARKED === '1') console.log('NOMAD-LINES-DEC24 PARKED: PASS (1 record) - B4 as first written, kept above its successor; it no longer runs');
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
console.log(failed ? `NOMAD-LINES-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-LINES-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
