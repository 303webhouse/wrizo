// BOARD THIS SCENE, TWO TOUCHES (PRESETS-B; Fable, Dec 24, next wave two 1d). Machina; a Project seeded through the app's seams; real presses.
//   T1  a double press on a frame's heading Card opens the script with the caret at that scene, not at its top
//   T2  two scenes of one heading: it lands on the one whose line stands under it
//   T3  in a Project that has a Storyboard already, the new Board is named for the script
//   T4  in one that has none, it is "Storyboard"
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/board-scene-touches-dec24.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1'; process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 4;
const AT = '2026-04-01T00:00:00.000Z';
const el = (id, t, text) => ({ id, t, text });
const sc = (id, head, line) => ({ id, heading: el(id, 'scene', head), body: [el(`${id}-a`, 'action', line), ...Array.from({ length: 30 }, (_, i) => el(`${id}-p${i}`, 'action', `Filler ${id} ${i}.`))] });
const SCRIPT = { v: 1, scenes: [sc('s1', 'INT. LIGHTHOUSE - NIGHT', 'The lamp turns.'), sc('s2', 'EXT. HARBOUR - DAWN', 'Gulls on the slip.'), sc('s3', 'INT. LIGHTHOUSE - NIGHT', 'The lamp is out.')] };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 600) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await ev(`(() => {
    const project = (name) => { const d = window.wrizoCreateDrawer(name); const b = window.wrizoCreateBinder(name, 'blank'); window.wrizoSetProjectDrawer(b.id, d.id); return b.id; };
    const page = (id, projectId, name, extra) => window.wrizoCreateJournalPage(Object.assign({ id, projectId, text: name, createdAt: ${J(AT)}, source: 'page' }, extra || {}));
    const a = project('The Ninth Boat'), b = project('The Lamp');
    page('sc-a', a, 'The Ninth Boat', { pageType: 'script', script: ${J(SCRIPT)} });
    page('other-story', a, 'Roughs', { pageType: 'board', boxes: [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'storyboard', updatedAt: ${J(AT)} }] });
    page('sc-b', b, 'The Lamp', { pageType: 'script', script: ${J(SCRIPT)} });
    window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return null; })()`);
  const openScript = async (id) => {
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.script-sheet .script-el')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 700);
    await press('#wz-sliver-tab-parts', 600);
    return soft("!!document.querySelector('.wz-sliver [data-scene]')", 8000);
  };
  const boardScene = async (sceneId) => {
    await press(`.wz-sliver [data-scene-board="${sceneId}"]`, 700);
    await press('[data-bs-make]', 900);
    await press('[data-bs-open]', 1500);
    await soft("!!document.querySelector('.board-canvas [data-box-id]')", 10000);
    await sleep(900);
    return ev('location.hash');
  };
  const headingCard = () => ev("(() => { const e = [...document.querySelectorAll('.board-canvas .board-box')].find((x) => x.querySelector('.board-ported')); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()");
  const landed = () => ev("(() => { const a = document.querySelector('.script-el-active'); return a ? { text: a.textContent.trim(), hash: location.hash, next: a.nextElementSibling?.textContent.trim() ?? null } : null; })()");
  const pressHeading = async () => {
    const at = await headingCard();
    if (at) await app.doubleClick(at.x, at.y);
    await soft("!!document.querySelector('.script-sheet .script-el')", 10000);
    await sleep(1500);
    return landed();
  };
  const boardName = (hash) => ev(`(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J('')} + ${J(hash)}.replace('#/page/', '')) || {}).text ?? null; })()`);

  await openScript('sc-a');
  const hashA = await boardScene('s2');
  const nameA = await boardName(hashA);
  const one = await pressHeading();
  ok('T1: the heading Card’s double press opens the script with the caret at that scene', one?.hash === '#/page/sc-a' && one.text === 'EXT. HARBOUR - DAWN', one);

  await openScript('sc-b');
  const hashB = await boardScene('s3');
  const nameB = await boardName(hashB);
  const two = await pressHeading();
  ok('T2: two scenes of one heading: it lands on the one whose line stands under it', two?.hash === '#/page/sc-b' && two.text === 'INT. LIGHTHOUSE - NIGHT' && two.next === 'The lamp is out.', two);

  ok('T3: in a Project that has a Storyboard already, the new Board is named for the script', nameA === 'Storyboard · The Ninth Boat', { nameA });
  ok('T4: in one that has none, it is "Storyboard"', nameB === 'Storyboard', { nameB });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nBOARD-SCENE-TOUCHES VERIFY: PASS (${checks.length} checks)` : `\nBOARD-SCENE-TOUCHES VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
