// A PRESS ON HER MAP DREW A RING ROUND ALL OF IT (MAPS, the walk, Dec 25). The World room's map takes her keys (+, -, 0, Delete, Escape, Undo), so a press focused the whole map
// from script, and the browser draws the Tab key's ring for that: in the dunes a white box stood round the map until she pressed somewhere else. A press now hands the keys to the map
// without a ring; the Tab key's ring stays.
//   R1  the dunes: a press on the map draws no ring, and its edge keeps its colour
//   R2  and the map still has her keys: "+" brings it nearer
//   R3  Tab to the map still draws its ring
//   R4  Arbor: a press draws no ring
// RED on l121-joined without the mend (R1, R4). Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-press-ring-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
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
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-atlas','0'); localStorage.setItem('wrizo-theme','nomad'); null");
  await go('#/');
  await until("typeof window.wrizoCreateDrawer === 'function'", 'the seams');
  const meta = { id: 'pr-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
  const place = { id: 'pr-v', kind: 'text', cardKind: 'studio-place', x: 0.3, y: 0.2, w: 0.16, h: 0.05, z: 2, text: 'Varn', updatedAt: AT };
  const drawer = await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'pr-map', text: 'Map', createdAt: ${J(AT)}, pageType: 'board', boxes: ${J([meta, place])}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoFlushNow(); return d.id; })()`);
  await sleep(400);

  const WRAP = "document.querySelector('.wz-world [data-split-board-wrap]')";
  // every ring from what holds focus up to the map's panel, and the map's own edge
  const ringed = () => q(`(() => { const w = ${WRAP}, rings = [], a = document.activeElement; if (!w) return { wrap: false };
    const from = a && w.contains(a) ? a : w;
    for (let e = from; e && !e.matches('.wz-world-panel'); e = e.parentElement) { const c = getComputedStyle(e); if (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) rings.push((e.className || e.tagName) + ' ' + c.outlineWidth + ' ' + c.outlineColor); }
    return { wrap: true, rings, edge: getComputedStyle(w).borderTopColor, inMap: !!a && w.contains(a), scale: w.closest('[data-split-board]').getAttribute('data-scale') }; })()`);
  // a point of the map with nothing of hers on it and no button: her press there only takes hold of the map
  const bare = () => q(`(() => { const w = ${WRAP}, r = w.getBoundingClientRect(); for (const [fx, fy] of [[0.15, 0.2], [0.8, 0.75], [0.15, 0.75], [0.8, 0.2]]) { const x = Math.round(r.left + r.width * fx), y = Math.round(r.top + r.height * fy), hit = document.elementFromPoint(x, y); if (hit && w.contains(hit) && !hit.closest('[data-split-box], button')) return { x, y }; } return null; })()`);
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(700); };
  const room = async () => { await go(`#/world/${drawer}`); const came = await until(`!!${WRAP} && ${WRAP}.getBoundingClientRect().width > 300`, 'the map in the World'); await sleep(2000); return came; };

  await room();
  let at = await bare(), rest = await ringed();
  if (at) await press(at);
  let now = await ringed();
  ok('R1: the dunes: a press on the map draws no ring, and its edge keeps its colour', !!at && now.wrap && now.inMap && now.rings.length === 0 && now.edge === rest.edge, { at, rest, now });
  await app.typeKeys('+');
  await sleep(900);
  const near = await ringed();
  ok('R2: and the map still has her keys: "+" brings it nearer', Number(near.scale) > Number(now.scale), { before: now.scale, after: near.scale });
  // by the Tab key: from the control that stands before the map in her order
  await q(`(() => { const w = ${WRAP}; document.activeElement?.blur(); const all = [...document.querySelectorAll('button:not(:disabled), a[href], input, select, textarea, [tabindex="0"]')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); const i = all.indexOf(w); all[i - 1]?.focus(); return i; })()`);
  await app.key('Tab');
  await sleep(700);
  const tabbed = await q(`document.activeElement === ${WRAP}`);
  const keys = await ringed();
  ok('R3: Tab to the map still draws its ring', tabbed && keys.rings.length > 0, { tabbed, keys });

  await q("window.wrizoTheme.set('plateau'); null");
  await sleep(1200);
  await room();
  at = await bare(); rest = await ringed();
  if (at) await press(at);
  now = await ringed();
  ok('R4: Arbor: a press draws no ring', !!at && now.wrap && now.inMap && now.rings.length === 0, { at, rest, now });
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 && checks.length === 4 ? `\nMAP-PRESS-RING-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nMAP-PRESS-RING-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-PRESS-RING-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 4 ? 0 : 1);
