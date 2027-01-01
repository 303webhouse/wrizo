// THE TRAY A CARD ASKED FOR GOES WITH THAT CARD (PRESETS-B; Fable, Dec 24, 9:38 am, the first ten minutes' item 6: "a tray opened from a Card closes with that Card; one she opened with the die stays till she
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
// closes it"). Machina, seeded through the seams; real presses.
//   G1  the Silhouettes row on a Person Card opens the tray; the Card closed, the tray is shut
//   G2  a tray she opened with the die stays when a Card is opened and closed over it
//   G3  opened with the die, then asked for by a Card's row: still hers, and stays when the Card closes
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/tray-from-card-dec24.mjs
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path');
const WANT = 3;
const T = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const boxes = [def('person', 'Person', [{ id: 'portrait', name: 'Portrait', type: 'link' }]), card('ilse', 'Brother Ilse', { cardKind: 'person' })];
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
  await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
  await q("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await q(`(() => { window.wrizoCreateJournalPage(${J({ id: 'board-cast', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return null; })()`);
  await sleep(400);
  const press = async (sel, wait = 700) => {
    const at = await q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const board = async () => { await q("location.hash = '#/'"); await sleep(300); await q("location.hash = '#/page/board-cast'"); await waitSoft("!!document.querySelector('[data-box-id=\"ilse\"]')", 'the Board'); await sleep(900); };
  const openCard = async () => {
    const at = await q(`(() => { const r = document.querySelector('[data-box-id="ilse"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`);
    await app.doubleClick(at.x, at.y);
    await waitSoft("!!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')", 'the Card'); await sleep(700);
  };
  const closeCard = async () => { await press('.board-popup-done', 900); };
  const trayUp = () => q("!!document.querySelector('[data-dice-mark][aria-expanded=\"true\"]')");

  await board();
  await openCard();
  await press('.board-popup-backdrop [data-silhouettes-row]', 900);
  await waitSoft("!!document.querySelector('.wz-dice-tray:not([hidden])')", 'the tray'); await sleep(900);
  const asked = await trayUp();
  await closeCard();
  const after = await trayUp();
  ok('G1: a tray a Card’s Silhouettes row opened is shut when that Card closes', asked && !after, J({ asked, after }));

  await board();
  await press('[data-dice-mark]', 900);
  const byDie = await trayUp();
  await openCard();
  await closeCard();
  const stayed = await trayUp();
  ok('G2: a tray she opened with the die stays when a Card opens and closes over it', byDie && stayed, J({ byDie, stayed }));

  await openCard();
  await press('.board-popup-backdrop [data-silhouettes-row]', 900);
  await closeCard();
  const hers = await trayUp();
  ok('G3: hers by the die, then asked for by a Card: still hers, and it stays when the Card closes', hers, J({ hers }));
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nTRAY-FROM-CARD VERIFY: PASS (${checks.length} checks)` : `\nTRAY-FROM-CARD VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
