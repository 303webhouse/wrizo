// A KEPT PERSON ON THE CARD'S SIDE (PRESETS-B; Fable, Dec 24, 12:46 am: the Card's half of Keep; the saved form is INK's, store/keptPerson.ts). Machina, seeded through the seams:
//   C1  the open Card's Portrait draws the kept person whole, on paper, 150 by 200 at 2560; no Rolled tag, no dash anywhere on the Card; reloaded, the drawing is the same
//   C2  at 1366 the same Portrait fills the Card's own face there, 84 by 112 (the frame a picture has: people-face-live)
//   C3  the World room's People list draws the kept person whole
//   C4  the family chart draws head and shoulders in its small square
//   C5  Where Did I Say That? draws head and shoulders beside the name
//   C6  "Clear Portrait" takes a kept person away, and the initial is back
//   C7  a Page asks for none of the shapes; a Card with a kept person asks for them
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/keep-card-dec24.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { keptValue } from './store/keptPerson';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const lib = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const somebody = lib.throwTwelve({ world: null, locks: {}, seed: 7 })[0];
const KEPT = lib.keptValue(somebody);

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;
const WANT = 7;
const T = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 15000 }); return true; } catch { return false; } };
  const missed = [];
  const press = async (sel, wait = 700) => {
    const at = await q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!at) { missed.push(sel); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const boxes = [
    def('person', 'Person', [{ id: 'portrait', name: 'Portrait', type: 'link' }, { id: 'house', name: 'House', type: 'link', to: 'house' }]),
    def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }]),
    card('oake', 'Oake', { cardKind: 'house', x: 0.6 }),
    card('ilse', 'Brother Ilse', { cardKind: 'person', x: 0.1, fields: { portrait: KEPT, house: { e: 'board-cast', b: 'oake' } } }),
    card('hesper', 'Hesper Oake', { cardKind: 'person', x: 0.35, fields: { house: { e: 'board-cast', b: 'oake' }, parent: { e: 'board-cast', b: 'ilse' } } }),
  ];
  const LINES = 'Brother Ilse keeps the ledger.\nNobody else may read what Ilse wrote.';

  const seed = async (size) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
    await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
    await q("window.wrizoTheme.set('machina'); null"); await sleep(400);
    const drawer = await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), p = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(p.id, d.id);
      window.wrizoCreateJournalPage({ id: 'page-road', text: ${J(LINES)}, projectId: p.id, createdAt: '${T}', origin: 'project', source: 'page' });
      window.wrizoCreateJournalPage({ id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J(boxes)}, projectId: p.id, createdAt: '${T}', origin: 'project', source: 'page' });
      window.wrizoFlushNow(); return d.id; })()`);
    await sleep(400);
    return drawer;
  };
  const openPage = async (id) => { await q("location.hash = '#/'"); await sleep(300); await q(`location.hash = '#/page/${id}'`); await waitSoft(id.startsWith('board') ? `!!document.querySelector('[data-box-id="ilse"], [data-people-chart]')` : "!!document.querySelector('[data-reorg-rail]')", id); await sleep(1100); };
  const openCard = async (id) => {
    await openPage('board-cast');
    const at = await q(`(() => { const r = document.querySelector('[data-box-id="${id}"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`);
    await app.doubleClick(at.x, at.y);
    await waitSoft("!!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')", 'the Card'); await sleep(900);
  };
  const face = () => q(`(() => { const d = document.querySelector('.board-popup-backdrop [role="dialog"]'); if (!d) return null; const f = d.querySelector('.wz-cf-face-open'); const s = f?.querySelector('svg.wz-kept'); const r = s?.getBoundingClientRect();
    return { kept: s?.dataset.kept ?? null, paths: s ? s.querySelectorAll('path').length : 0, size: r ? [Math.round(r.width), Math.round(r.height)] : null, paper: s ? getComputedStyle(s).backgroundColor : null, rolled: !!d.querySelector('.wz-cf-rolled'), dash: /—/.test(d.textContent), words: f?.textContent ?? '', drawing: s ? s.innerHTML.replace(/kp[A-Za-z0-9]+/g, 'kp') : null }; })()`);
  const tiles = (sel) => q(`[...document.querySelectorAll(${J(sel)})].map((t) => { const s = t.matches('svg') ? t : t.querySelector('svg.wz-kept'); const r = (s ?? t).getBoundingClientRect(); return { kept: s?.dataset.kept ?? null, paths: s ? s.querySelectorAll('path').length : 0, size: [Math.round(r.width), Math.round(r.height)] }; })`);
  const near = (a, b) => !!a && Math.abs(a[0] - b[0]) <= 3 && Math.abs(a[1] - b[1]) <= 3;

  const drawer = await seed([2560, 1250]);
  // C7 first: a Page, before anything with a kept person has been on the screen
  await app.reload(); await waitSoft("!document.querySelector('.wz-splash')", 'splash'); await openPage('page-road'); await sleep(1500);
  const asked = () => q("performance.getEntriesByType('resource').map((e) => e.name.split('/').pop()).filter((n) => /^draw[-.]|people/i.test(n))");
  const onPage = await asked();
  await openCard('ilse');
  await shot('keep-card-2560');
  const one = await face(), onCard = await asked();
  ok('C7: a Page asks for none of the shapes; a Card with a kept person asks for them', onPage.length === 0 && onCard.length > 0, J({ onPage, onCard }));
  await app.reload(); await waitSoft("!document.querySelector('.wz-splash')", 'splash'); await openCard('ilse');
  const two = await face();
  // SUCCESSOR (FIX, Jan 1: L137, the note's window draws one face size, 112 by 134 with its edge, at every width). The old line:
  //> ok('C1: the open Card draws her kept person whole, on paper, 150 by 200; no Rolled tag and no dash; reloaded, the same drawing', one?.kept === 'whole' && one.paths > 3 && near(one.size, [150, 200]) && /247, 243, 232/.test(one.paper ?? '') && !one.rolled && !one.dash && !!one.drawing && one.drawing === two?.drawing, J({ one: { ...one, drawing: one?.drawing?.length }, same: one?.drawing === two?.drawing }));
  ok('C1: the open Card draws her kept person whole, on paper, 110 by 132; no Rolled tag and no dash; reloaded, the same drawing', one?.kept === 'whole' && one.paths > 3 && near(one.size, [110, 132]) && /247, 243, 232/.test(one.paper ?? '') && !one.rolled && !one.dash && !!one.drawing && one.drawing === two?.drawing, J({ one: { ...one, drawing: one?.drawing?.length }, same: one?.drawing === two?.drawing }));

  // C4: the chart
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(900);
  await press('.show-as-btn[data-view="chart"]', 900);
  await waitSoft("!!document.querySelector('[data-people-chart] [data-chart-card=\"ilse\"] svg.wz-kept')", 'the chart');
  const chart = await tiles('[data-people-chart] [data-chart-card="ilse"]');
  await shot('keep-chart-2560');
  ok('C4: the family chart draws her head and shoulders in its small square', chart.length > 0 && chart.every((c) => c.kept === 'head' && c.paths > 1 && c.size[0] === c.size[1] && c.size[0] >= 20), J(chart));
  await press('.show-as-btn[data-view="open"]', 900);   // back to her Board: the chart is remembered

  // C3: the World room
  await q(`location.hash = '#/world/${drawer}'`);
  await waitSoft("!!document.querySelector('[data-world-card=\"ilse\"] svg.wz-kept')", 'the World list'); await sleep(900);
  const world = await tiles('[data-world-card="ilse"] .wz-world-portrait');
  await shot('keep-world-2560');
  ok('C3: the World room\'s People list draws her whole', world[0]?.kept === 'whole' && world[0].paths > 3 && near(world[0].size, [72, 96]), J(world));

  // C5: Where Did I Say That?, from the Page's Feedback
  await openPage('page-road');
  if (await q("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press('.wz-tutor-grip', 1100);
  await press('#wz-tutor-tab-tutor', 700);
  // menus piece D (Dec 25): on a Page the two doors stand in Feedback's "Checks" row, shut until she opens it
  if (await q("!!document.querySelector('[data-fb-foot=checks] > button[aria-expanded=false]')")) await press('[data-fb-foot=checks] > button[aria-expanded=false]', 500);
  await press('[data-said-door]', 900);
  await waitSoft("!!document.querySelector('[data-said=\"list\"] [data-said-row]')", 'the list');
  await sleep(700);
  const said = await tiles('[data-said="list"] [data-said-row="Brother Ilse"] .wz-said-tile');
  await shot('keep-said-2560');
  ok('C5: Where Did I Say That? draws her head and shoulders beside the name', said[0]?.kept === 'head' && said[0].paths > 1 && said[0].size[0] === said[0].size[1], J(said));

  // C2 and C6: at 1366
  await app.emulateDpr(1, 1366, 768); await sleep(600);
  await openCard('ilse');
  const small = await face();
  await shot('keep-card-1366');
  // SUCCESSOR (FIX, Jan 1: L137, the note's window draws one face size, 112 by 134 with its edge, at every width). The old line:
  //> ok('C2: at 1366 the Portrait fills the face a picture has there, 84 by 112', small?.kept === 'whole' && near(small.size, [84, 112]), J({ size: small?.size, kept: small?.kept }));
  ok('C2: at 1366 the Portrait fills the face a picture has there, 110 by 132', small?.kept === 'whole' && near(small.size, [110, 132]), J({ size: small?.size, kept: small?.kept }));
  await press('.board-popup-backdrop .wz-cf-face-open', 600);
  const row = await q("document.querySelector('.board-popup-backdrop [data-face-clear]')?.textContent ?? null");
  await press('.board-popup-backdrop [data-face-clear]', 2600);   // the Board saves a little after her press
  const after = await face();
  const stored = await q("(() => { window.wrizoFlushNow(); return JSON.stringify(window.wrizoStoredBoxes('board-cast').find((b) => b.id === 'ilse').fields ?? {}); })()");
  ok('C6: "Clear Portrait" takes a kept person away, and the initial is back', row === 'Clear “Portrait”' && after?.kept === null && after.words.trim() === 'B' && !/"sil"/.test(stored), J({ row, after: { kept: after?.kept, words: after?.words }, stored }));
  if (missed.length) console.log('MISSED PRESSES  ' + J(missed));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nKEEP-CARD VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
