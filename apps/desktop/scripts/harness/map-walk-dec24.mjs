// POLISH'S WALK, ITEMS 7 AND 8 (MAPS; Fable, Dec 24, 9:38 am: "in the World room at 2560 her Map's sheet fills its column; in Draw Terrain at 2560 the tray's last button is never cut at the foot").
//   W1  in the World room at 2560, a Map with a land whose Cards stand mid-sheet stands whole in its column, from top to foot (until Dec 31 it filled a narrow one, larger than its width needed)
//   W2  where her Cards stand at both sides of the land, nothing of hers is cut: each is whole inside the Map's place, and the sheet stands in the middle of the column's height
//   T1  in all four themes at 2560, Draw Terrain with Place in hand shows its whole column: nothing to scroll, "Randomize Terrain" whole
// Frames go to $RUNNER_TEMP/suite/map-walk. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-walk-dec24.mjs
// Verdict: `MAP-WALK-DEC24 VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-WALK-DEC24 PARKED: PASS (0 records)'); process.exit(0); }

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-walk');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 700) });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const card = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.08, h: 0.05, z: 1, text, updatedAt: AT });
const MIDDLE = [META, card('mid', 'Varn', 0.45, 0.25)];
const SIDES = [META, card('west', 'Tern Light', 0.015, 0.2), card('east', 'Saltmarsh', 0.9, 0.4)];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 45000);
  const press = async (sel, wait = 700) => { const p = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  // a fresh desk: a Project with a Page, and a Map Board of the given Cards with a coast kept on it
  const seed = async (theme, boxes) => {
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); null`);
    await app.reload(); await up();
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'mw-page', text: 'Maren counted the hulls.', projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' });
      window.wrizoCreateJournalPage({ id: 'mw-map', pageType: 'board', text: 'Map', boxes: ${J(boxes)}, projectId: set.id, createdAt: '${AT}', origin: 'project', source: 'page' }); window.wrizoFlushNow(); return true; })()`);
    await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/mw-map'); null"); await app.reload(); await up(); await soft("typeof window.wrizoKeepLand === 'function'");
    await ev("window.wrizoKeepLand('coast', 5)");
    await soft("(() => { window.wrizoFlushNow(); return !!JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'mw-map').boxes.find((b) => b.kind === 'board-meta')?.land; })()", 12000);
  };
  const room = async () => {
    await ev("location.hash = '#/page/mw-page'; null"); await soft("!!document.querySelector('.forward-only-editor')"); await sleep(1200);
    await press('[data-world-door]', 1200);
    await soft("!!document.querySelector('.wz-world .wz-split-board-canvas canvas[data-map-land]')");
    await app.mouseMove(4, 4); await sleep(2600);
    return ev(`(() => { const w = document.querySelector('.wz-world .wz-split-board-wrap'), land = w?.querySelector('canvas[data-map-land]'); if (!land) return null;
      const R = (e) => e.getBoundingClientRect(), a = R(w), b = R(land);
      return { wrap: [Math.round(a.left), Math.round(a.top), Math.round(a.right), Math.round(a.bottom)], land: [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], scale: document.querySelector('.wz-world [data-split-scale]')?.textContent ?? null,
        hers: [...w.querySelectorAll('[data-split-box]')].map((e) => { const r = R(e); return [Math.round(r.left), Math.round(r.right)]; }) }; })()`);
  };

  await seed('machina', MIDDLE);
  const one = await room();
  await frame('room-middle');
// PARKED, NOT DELETED (Fable, Dec 31; Nick, 1:45 am: "the Timeline and Character sections next to the map should be on the same side (right side), making more room for the map"): the column is wider than the sheet's own shape now, so the sheet stands whole in it, as large as its height allows. Verbatim:
  //> ok('W1 the Map fills its column, top to foot, larger than its width needs', one && one.land[1] <= one.wrap[1] + 2 && one.land[3] >= one.wrap[3] - 2 && parseInt(one.scale, 10) > 100, J(one));
  ok('W1 the Map stands whole in its column, from its top to its foot, in the middle of its width', one && Math.abs(one.land[1] - one.wrap[1]) <= 2 && Math.abs(one.land[3] - one.wrap[3]) <= 3 && one.land[0] >= one.wrap[0] - 1 && one.land[2] <= one.wrap[2] + 1 && Math.abs((one.land[0] - one.wrap[0]) - (one.wrap[2] - one.land[2])) <= 6, J(one));

  await seed('machina', SIDES);
  const two = await room();
  await frame('room-sides');
  ok('W2 with her Cards at both sides nothing of hers is cut, and the sheet stands in the middle of the height', two && two.hers.length === 2 && two.hers.every(([l, r]) => l >= two.wrap[0] - 1 && r <= two.wrap[2] + 1)
    && Math.abs((two.land[1] - two.wrap[1]) - (two.wrap[3] - two.land[3])) <= 6 && two.land[1] >= two.wrap[1] - 1, J(two));

  const seen = {};
  for (const theme of ['machina', 'flux', 'plateau', 'nomad']) {
    await seed(theme, MIDDLE);
    await ev("location.hash = '#/page/mw-map'; null"); await soft("!!document.querySelector('.board-canvas > canvas[data-map-land]')"); await sleep(900);
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    // PARKED (MAPS, Dec 25, the Map's strip: Place is taken up from the strip and the die keeps chance only; Nick's yes 12:41 am, the menus, piece I), verbatim:
    //>await ev("document.querySelector('[data-dice-mark]')?.click(); null"); await sleep(900);
    //>await ev("document.querySelector('[data-dice-tool=\"terrain\"]')?.click(); null");
    //>await soft("!!document.querySelector('[data-draw-tool=place]')"); await sleep(900);
    //>await ev("document.querySelector('[data-draw-tool=place]')?.click(); null"); await sleep(1100);
    await soft("!!document.querySelector('[data-map-tool=place]')");
    await ev("document.querySelector('[data-map-tool=place]')?.click(); null"); await sleep(1100);
    seen[theme] = await ev(`(() => { const tray = document.querySelector('[data-draw-tray]'); if (!tray) return null; const t = tray.getBoundingClientRect(), r = tray.querySelector('[data-draw-random]').getBoundingClientRect(), pic = tray.querySelector('[data-draw-tile]').getBoundingClientRect();
      return { over: tray.scrollHeight - tray.clientHeight, foot: Math.round(r.bottom - Math.min(t.bottom, window.innerHeight)), picture: [Math.round(pic.width), Math.round(pic.height)], kinds: tray.querySelectorAll('[data-draw-kind]').length }; })()`);
    await frame(`column-${theme}`);
  }
  ok('T1 in all four themes at 2560, with Place in hand, the column is whole: nothing to scroll, Randomize Terrain uncut', ['machina', 'flux', 'plateau', 'nomad'].every((k) => seen[k] && seen[k].over <= 1 && seen[k].foot <= 0 && seen[k].kinds === 7 && seen[k].picture[1] >= 52), J(seen));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 3 ? `MAP-WALK-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `MAP-WALK-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 3 ? 1 : 0);
