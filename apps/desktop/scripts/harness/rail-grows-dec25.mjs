// THE RAIL THAT GROWS (MOBILE-B; the build brief's piece K, Nick's yes of Dec 25, 12:41 am). A BROWSER check, Machina.
//   G1  a new writer's rail: Pages, Themes, Settings, the three dots, and the eye; no Project's box, no pin
//   G2  the eye shows every place in Nick's order; pressed again they wait
//   G3  her second Page brings Projects and the Project's box, with no reload
//   G4  her first Project brings Shelf, a Board brings Boards, a note brings Notes, a trashed Page brings Trash: each in its own place
//   G5  with something in every place the eye is gone: the rail as it was
//   G6  nothing is saved: after a reload the eye is not pressed, and an empty place waits again
//   G7  the Page stands where it stood, eye pressed or not
//   G8  typing draws the rail no more often than it did (the speed law)
// Red on train-l118-3 (eb555f95b).
process.env.WS_PLACE = '1';
process.env.WS_MACHINA2 = 'default';
process.env.WS_REORG = '1';
process.env.WS_RAIL_GROWS = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 600)}]`}`); };
const EXPECTED = 8;
const J = JSON.stringify;
const ORDER = ['reorg-projects', 'reorg-docs', 'plan', 'journal', 'reorg-unfiled', 'trash', 'theme', 'settings'];
const WHOLE = ['where', ...ORDER, 'more'];
const RAIL = `[...document.querySelectorAll('[data-reorg-rail] .wz-strip-item')].map((e) => e.dataset.category || (e.hasAttribute('data-rail-eye') ? 'eye' : e.hasAttribute('data-reorg-where') ? 'where' : e.classList.contains('wz-rail-more') ? 'more' : '?'))`;
const page = (id, text) => `window.wrizoCreateJournalPage(${J({ id, text, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z', pageType: 'manuscript' })})`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), cdp = app.cdp;
  const soft = async (e, t = 10000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
  const up = () => app.waitFor("!!document.querySelector('#root *')", { timeout: 15000 });
  const rail = () => ev(RAIL);
  const settle = () => sleep(900);
  const press = async (sel) => { await ev(`document.querySelector(${J(sel)})?.click(); null`); await sleep(500); };
  const PAGE = '.forward-only-editor';
  const rect = () => ev(`(() => { const r = document.querySelector('${PAGE}')?.getBoundingClientRect(); return r ? [r.x, r.y, r.width, r.height] : null; })()`);

  await cdp('Emulation.setDeviceMetricsOverride', { width: 2560, height: 1250, deviceScaleFactor: 1, mobile: false });
  await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await up(); await soft("!!localStorage.getItem('wz.owner')", 6000);
  await ev(`${page('p1', 'Maren salted the cod before the light came.')}; window.wrizoFlushNow(); null`); await sleep(500);
  await ev("history.replaceState(null, '', '/?reorg=1#/page/p1'); null"); await app.reload(); await up(); await soft(`!!document.querySelector('${PAGE}')`); await sleep(1200);

  const first = await rail(), pins = await ev("document.querySelectorAll('.wz-reorg-pin-cell').length");
  ok("G1 a new writer's rail holds Pages, the eye, Themes, Settings and the dots", J(first) === J(['reorg-docs', 'eye', 'theme', 'settings', 'more']) && pins === 0, J({ first, pins }));
  const before = await rect();
  await press('[data-rail-eye]');
  const every = await rail(), open = await rect();
  await press('[data-rail-eye]');
  const shut = await rail();
  ok('G2 the eye shows every place in order, and pressed again they wait', J(every.filter((x) => ORDER.includes(x))) === J(ORDER) && every.includes('eye') && J(shut) === J(first), J({ every, shut }));
  ok('G7 the Page stands where it stood', !!before && !!open && before.every((v, i) => Math.abs(v - open[i]) <= 0.5), J({ before, open }));

  await ev(`${page('p2', 'The tide went out further than she had seen.')}; null`); await settle();
  const two = await rail();
  ok('G3 her second Page brings Projects and its box', two.includes('where') && two.includes('reorg-projects') && !two.includes('reorg-unfiled') && !two.includes('plan') && !two.includes('trash'), J(two));

  const steps = [];
  await ev("window.wrizoCreateDrawer('The Salt Road'); null"); await settle(); steps.push(['reorg-unfiled', await rail()]);
  await ev("window.wrizoCreateJournalPage({ id: 'brd', pageType: 'board', text: 'People', boxes: [], origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); null"); await settle(); steps.push(['plan', await rail()]);
  await ev("window.wrizoNotes.add('harbour wall'); null"); await settle(); steps.push(['journal', await rail()]);
  await ev("window.wrizoPatchEntry('p2', { deletedAt: new Date().toISOString() }); window.wrizoFlushNow(); null"); await settle(); steps.push(['trash', await rail()]);
  const inOrder = (l) => J(l.filter((x) => ORDER.includes(x))) === J(ORDER.filter((x) => l.includes(x)));
  ok('G4 each place arrives with its first thing, in its own spot', steps.every(([id, l]) => l.includes(id) && inOrder(l)) && !steps[0][1].includes('plan') && !steps[1][1].includes('journal') && !steps[2][1].includes('trash'), J(steps));

  await ev(`${page('p3', 'She counted the barrels twice.')}; null`); await settle();
  const full = await rail();
  ok('G5 with something in every place the eye is gone', J(full) === J(WHOLE), J(full));

  // G8: the speed law, on the page she writes on
  await ev(`document.querySelector('${PAGE}')?.focus(); null`); await sleep(600);
  const r0 = await ev('window.wrizoRailRenders ? window.wrizoRailRenders() : null');
  for (const ch of 'and then the tide') await cdp('Input.dispatchKeyEvent', { type: 'char', text: ch });
  await sleep(1200);
  const r1 = await ev('window.wrizoRailRenders ? window.wrizoRailRenders() : null');
  ok('G8 typing does not draw the rail again', r0 !== null && r1 === r0, J({ r0, r1 }));

  // G6: an empty place waits again after the app is opened again
  await ev("window.wrizoPatchEntry('p2', { deletedAt: undefined }); window.wrizoFlushNow(); null"); await settle();
  await ev("history.replaceState(null, '', '/?reorg=1#/page/p1'); null"); await app.reload(); await up(); await soft(`!!document.querySelector('${PAGE}')`); await sleep(1200);
  const again = await rail();
  const pressed = await ev("document.querySelector('[data-rail-eye]')?.getAttribute('aria-pressed') ?? null");
  ok('G6 an empty Trash waits again after a reload, and the eye is not pressed', !again.includes('trash') && again.includes('eye') && pressed === 'false', J({ again, pressed }));
}, process.env.K_DIST ? { dist: process.env.K_DIST } : {});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `RAIL-GROWS VERIFY: FAIL (${failed} of ${checks.length}, expected ${EXPECTED})` : `RAIL-GROWS VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed || checks.length !== EXPECTED ? 1 : 0;
