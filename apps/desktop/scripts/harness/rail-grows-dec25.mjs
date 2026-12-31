// THE RAIL THAT GROWS (MOBILE-B; the build brief's piece K, Nick's yes of Dec 25, 12:41 am). A BROWSER check, Machina.
//   G1  a new writer's rail: Pages, Themes, Settings, the three dots, and the eye; no Project's box, no pin
//   G2  the eye shows every place in Nick's order; pressed again they wait; nothing is saved, so a reload finds it not pressed
//   G3  her second Page brings Projects and its box, the Shelf (the Page stands on it) and Trash, with no reload
//   G4  a Board brings Boards and a note brings Notes, each in its own place
//   G5  with something in every place the eye is gone: the rail as it was
//   G6  a door she has learned stays: her Pages and Board in the Trash, the doors stand
//   G9  a writer whose oldest Page was made before the day this goes live has the whole rail
//   G7  the Page stands where it stood, eye pressed or not
//   G12 her one pin stands centered on the rail, with no list-or-boxes marks under it
//   G10 the eye stands at one place: a second press at the same point is the eye again (Fable, Dec 25, 2:41 am)
//   G11 Flux's rail wears no zeros
//   G8  typing draws the rail no more often than it did (the speed law)
// Red on train-l118-3 (eb555f95b).
process.env.WS_PLACE = '1';
process.env.WS_MACHINA2 = 'default';
process.env.WS_REORG = '1';
process.env.WS_RAIL_GROWS = '1';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 600)}]`}`); };
const EXPECTED = 12;
const J = JSON.stringify;
const AFTER = '2027-06-01T00:00:00.000Z', BEFORE = '2026-04-01T00:00:00.000Z';   // after and before the day the rail starts to grow (reorg/railGrows.ts)
const ORDER = ['reorg-projects', 'reorg-docs', 'plan', 'journal', 'reorg-unfiled', 'trash', 'theme', 'settings'];
// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search stands in the rail). The old line, verbatim:
//> const WHOLE = ['where', ...ORDER, 'more'];
// SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
//> const WHOLE = ['where', 'search', ...ORDER, 'more'];
const WHOLE = ['where', ...ORDER, 'more'];
// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search stands in the rail). The old line, verbatim:
//> const RAIL = `[...document.querySelectorAll('[data-reorg-rail] .wz-strip-item:not([data-rail-hold])')].map((e) => e.dataset.category || (e.hasAttribute('data-rail-eye') ? 'eye' : e.hasAttribute('data-reorg-where') ? 'where' : e.classList.contains('wz-rail-more') ? 'more' : '?'))`;
const RAIL = `[...document.querySelectorAll('[data-reorg-rail] .wz-strip-item:not([data-rail-hold])')].map((e) => e.dataset.category || (e.hasAttribute('data-rail-search') ? 'search' : e.hasAttribute('data-rail-eye') ? 'eye' : e.hasAttribute('data-reorg-where') ? 'where' : e.classList.contains('wz-rail-more') ? 'more' : '?'))`;
const page = (id, text) => `window.wrizoCreateJournalPage(${J({ id, text, origin: 'project', source: 'page', createdAt: AFTER, pageType: 'manuscript' })})`;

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
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search stands in the rail). The old line, verbatim:
  //> ok("G1 a new writer's rail holds Pages, the eye, Themes, Settings and the dots", J(first) === J(['reorg-docs', 'eye', 'theme', 'settings', 'more']) && pins === 0, J({ first, pins }));
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> ok("G1 a new writer's rail holds Search, Pages, the eye, Themes, Settings and the dots", J(first) === J(['search', 'reorg-docs', 'eye', 'theme', 'settings', 'more']) && pins === 0, J({ first, pins }));
  ok("G1 a new writer's rail holds Pages, the eye, Themes, Settings and the dots", J(first) === J(['reorg-docs', 'eye', 'theme', 'settings', 'more']) && pins === 0, J({ first, pins }));
  const before = await rect();
  await press('[data-rail-eye]');
  const every = await rail(), open = await rect();
  await press('[data-rail-eye]');
  const shut = await rail();
  await press('[data-rail-eye]'); await app.reload(); await up(); await soft(`!!document.querySelector('${PAGE}')`); await sleep(1200);
  const pressed = await ev("document.querySelector('[data-rail-eye]')?.getAttribute('aria-pressed') ?? null");
  ok('G2 the eye shows every place in order, pressed again they wait, and nothing is saved', J(every.filter((x) => ORDER.includes(x))) === J(ORDER) && every.includes('eye') && J(shut) === J(first) && pressed === 'false', J({ every, shut, pressed }));
  ok('G7 the Page stands where it stood', !!before && !!open && before.every((v, i) => Math.abs(v - open[i]) <= 0.5), J({ before, open }));

  // G10: two presses at the same point, with the mouse: the eye both times
  const spot = await ev("(() => { const r = document.querySelector('[data-rail-eye]')?.getBoundingClientRect(); return r ? [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)] : null; })()");
  const at = async () => { if (!spot) return; await app.mouseMove(spot[0], spot[1]); await app.mouseDown(spot[0], spot[1]); await app.mouseUp(spot[0], spot[1]); await sleep(600); };
  await at(); const once = await rail(); await at(); const twice = await rail();
  const trashOpen = await ev("!!document.querySelector('.wz-cascade-panel[data-category=\"trash\"]')");
  ok('G10 the eye stands at one place: a second press at the same point is the eye again', once.includes('trash') && J(twice) === J(first) && !trashOpen, J({ spot, once, twice, trashOpen }));

  // G11: Flux, the eye pressed, one Page: the places with nothing wear their icons alone
  await ev("window.wrizoTheme.set('flux'); null"); await app.reload(); await up(); await soft(`!!document.querySelector('${PAGE}')`); await sleep(1500);
  await press('[data-rail-eye]');
  const reads = await ev("[...document.querySelectorAll('[data-reorg-rail] .wz-strip-readout')].map((e) => e.textContent.trim())");
  ok('G11 no zeros on Flux\'s rail', reads.length > 0 && reads.every((r) => !/^0+$/.test(r)), J(reads));
  await ev("window.wrizoTheme.set('machina'); null"); await app.reload(); await up(); await soft(`!!document.querySelector('${PAGE}')`); await sleep(1500);

  // G9: the same one Page, made before the day: nothing waits for her
  await ev(`window.wrizoPatchEntry('p1', { createdAt: '${BEFORE}' }); window.wrizoFlushNow(); null`); await settle();
  const old = await rail();
  ok('G9 a writer from before the day has the whole rail', J(old) === J(WHOLE), J(old));
  await ev(`window.wrizoPatchEntry('p1', { createdAt: '${AFTER}' }); window.wrizoFlushNow(); null`); await settle();

  await ev(`${page('p2', 'The tide went out further than she had seen.')}; null`); await settle();
  const two = await rail();
  ok('G3 her second Page brings Projects, the Shelf and Trash', ['where', 'reorg-projects', 'reorg-unfiled', 'trash'].every((x) => two.includes(x)) && !two.includes('plan') && !two.includes('journal'), J(two));

  const pin = await ev("(() => { const r = document.querySelector('[data-reorg-rail]')?.getBoundingClientRect(), p = document.querySelector('.wz-reorg-pin-cell')?.getBoundingClientRect(); return r && p ? { off: Math.round((p.x + p.width / 2) - (r.x + r.width / 2)), marks: !!document.querySelector('.wz-reorg-pin-view'), pins: document.querySelectorAll('.wz-reorg-pin-cell').length } : null; })()");
  ok('G12 her one pin stands centered, with no view marks', !!pin && pin.pins === 1 && Math.abs(pin.off) <= 2 && !pin.marks, J(pin));

  const inOrder = (l) => J(l.filter((x) => ORDER.includes(x))) === J(ORDER.filter((x) => l.includes(x)));
  await ev(`window.wrizoCreateJournalPage({ id: 'brd', pageType: 'board', text: 'People', boxes: [], origin: 'project', source: 'page', createdAt: '${AFTER}' }); null`); await settle();
  const boards = await rail();
  await ev("window.wrizoNotes.add('harbour wall'); null"); await settle();
  const notes = await rail();
  ok('G4 a Board brings Boards and a note brings Notes, each in its own place', boards.includes('plan') && !boards.includes('journal') && notes.includes('journal') && inOrder(boards) && inOrder(notes), J({ boards, notes }));
  ok('G5 with something in every place the eye is gone', J(notes) === J(WHOLE), J(notes));

  await ev("for (const id of ['p2', 'brd']) window.wrizoPatchEntry(id, { deletedAt: new Date().toISOString() }); window.wrizoFlushNow(); null"); await settle();
  const after = await rail();
  ok('G6 a door she has learned stays, with her Page and Board in the Trash', ['reorg-projects', 'plan', 'journal', 'trash'].every((x) => after.includes(x)), J(after));

  // G8: the speed law, on the Page she writes on
  await ev(`document.querySelector('${PAGE}')?.focus(); null`); await sleep(600);
  const r0 = await ev('window.wrizoRailRenders ? window.wrizoRailRenders() : null');
  for (const ch of 'and then the tide') await cdp('Input.dispatchKeyEvent', { type: 'char', text: ch });
  await sleep(1200);
  const r1 = await ev('window.wrizoRailRenders ? window.wrizoRailRenders() : null');
  ok('G8 typing does not draw the rail again', r0 !== null && r1 === r0, J({ r0, r1 }));
}, process.env.K_DIST ? { dist: process.env.K_DIST } : {});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `RAIL-GROWS VERIFY: FAIL (${failed} of ${checks.length}, expected ${EXPECTED})` : `RAIL-GROWS VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed || checks.length !== EXPECTED ? 1 : 0;
