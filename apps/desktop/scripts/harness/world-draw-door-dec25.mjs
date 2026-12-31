// "DRAW" STOOD ON HER LAND (MAPS, the walk, Dec 25). The World room's empty Map shows one door, Draw. A land is held in the Board's settings, not as strokes or Cards,
// so a Map with a land and nothing else on it still read as empty, and the door stood in the middle of the land.
//   D1  a Map Board with nothing on it: the room's Map shows the door
//   D2  the same Board once a land is kept on it: the room draws the land and no door stands on it
// RED on l121-joined 600fe41ff without the mend (D2). Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/world-draw-door-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const go = async (hash) => {
    await q(`window.__was = 1; history.replaceState(null, '', '/?reorg=1${hash}'); null`);
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && !document.querySelector('.wz-splash')", hash, 45000);
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); null");
  await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); null");
  await go('#/');
  await until("typeof window.wrizoCreateDrawer === 'function'", 'the seams');
  const drawer = await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'wd-map', text: 'Map', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes: ${J([META])} });
    window.wrizoFlushNow(); return d.id; })()`);
  await sleep(400);
  const inRoom = async () => {
    await go(`#/world/${drawer}`);
    await until("!!document.querySelector('[data-world-panel=\"map\"] [data-world-body]')", 'the room', 20000);
    await sleep(1500);
    return q(`(() => { const p = document.querySelector('[data-world-panel="map"]'); if (!p) return null; const d = p.querySelector('[data-world-first="map"]');
      return { door: !!d && d.getBoundingClientRect().width > 0, canvas: !!p.querySelector('.board-canvas, [data-split-board]'), land: !!p.querySelector('[data-map-land], [data-map-look]') }; })()`);
  };
  const bare = await inRoom();
  ok('D1: a Map with nothing on it shows its door in the room', !!bare && bare.door && !bare.land, bare);
  await go('#/page/wd-map');
  await until("!!document.querySelector('.board-canvas') && typeof window.wrizoKeepLand === 'function'", 'the Map Board', 20000);
  await q("window.wrizoKeepLand('coast', 5)");
  // the Board writes what she keeps two seconds later (its autosave): waited for in the store itself, never by the clock, or the reload drops it
  const kept = await until("((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'wd-map')?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.held || '').length > 100", 'the land stored', 12000);
  const landed = await inRoom();
  ok('D2: once a land is kept, the room draws it and no door stands on it', kept && !!landed && !landed.door && landed.land, { kept, ...landed });
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 && checks.length === 2 ? `\nWORLD-DRAW-DOOR-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nWORLD-DRAW-DOOR-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nWORLD-DRAW-DOOR-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 2 ? 0 : 1);
