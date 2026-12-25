// THE WALK WITH A FINGER (MOBILE-B; Fable, Dec 24, 9:51 pm): the desk on a tablet of 1180 x 820 with touch on. A BROWSER check.
//   F0  the machine says it is a touch screen (no hover, a coarse pointer)
//   F1  a finger 20 px off the middle of each side menu's door still presses it, and that press opens the Page's left menu
//   F2  New Note, Search and a mode tab in the top bar answer 20 px above and below their middles, and the Board's three zoom presses are 44 px tall
//   F3  on the Board, the Storyboard tab and the filter answer 20 px above and below their middles
//   F4  what only a mouse used to show is seen: a Section's remove, a link's remove, a pin's three dots, the marks beside a name, a tracked change's buttons
//   F5  a tapped Card shows Fit to Text, and it can be pressed
//   F6  the Page stands where it stands with a mouse
//   M0  the control: with a mouse the five of F4 are unseen at rest and the doors do not answer 20 px off their middles (so the rules are the touch screen's)
// Meant red on 399fbdc70 (the tree before the rules). Pushed unrun: the PC was other lanes' that night.
process.env.WS_PLACE = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 600)}]`}`); };
const EXPECTED = 9;
const T = '2026-04-01T00:00:00.000Z', J = JSON.stringify;
const card = { id: 'maren', kind: 'text', x: 0.1, y: 0.12, w: 0.24, h: 0.14, z: 1, cardKind: 'person', text: 'Maren\nHarbourmaster of Varn.', updatedAt: T };
const SEED = `const W = window, p = W.wrizoCreateProject('Chapters', 'creative');
W.wrizoCreateJournalPage({ id: 'ch-1', text: 'Maren salted the cod before the light came.', projectId: p.id, origin: 'project', source: 'page', createdAt: '${T}', pageType: 'manuscript', orderIndex: 0 });
W.wrizoCreateJournalPage({ id: 'brd', pageType: 'board', text: 'People', boxes: ${J([card])}, projectId: p.id, origin: 'project', source: 'page', createdAt: '${T}' }); W.wrizoFlushNow();`;

// does a press at this far from the middle of the first such control still reach it?
const hit = (sel, dx, dy) => `(() => { const e = document.querySelector(${J(sel)}); if (!e) return 'absent'; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2 + ${dx}, r.y + r.height / 2 + ${dy}); return !!t && (t === e || e.contains(t)); })()`;
const size = (sel) => `(() => [...document.querySelectorAll(${J(sel)})].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }))()`;
// the five quiet marks, each in a row of its own as the app builds it, read at rest
const QUIET = `(() => { const out = {}, put = (row, cls, tag = 'button') => { const r = document.createElement('div'); r.className = row; const e = document.createElement(tag); e.className = cls; r.appendChild(e); document.body.appendChild(r); const s = getComputedStyle(e); const v = { opacity: +s.opacity, visibility: s.visibility, display: s.display }; r.remove(); return v; };
  out.section = put('wz-section-row', 'wz-section-x').opacity > 0.3; out.link = put('wz-graft-row', 'wz-graft-x').opacity > 0.3; out.pin = put('wz-reorg-pin-cell', 'wz-reorg-pin-more').opacity > 0.3;
  out.marks = put('wz-name-row', 'wz-name-marks', 'span').visibility === 'visible'; out.track = put('wz-track-row', 'wz-track-acts', 'div').display !== 'none'; return out; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), cdp = app.cdp;
  const soft = async (e, t = 10000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
  const up = () => app.waitFor("!!document.querySelector('#root *')", { timeout: 15000 });
  const screen = async (touch) => {
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1, mobile: touch });
    await cdp('Emulation.setTouchEmulationEnabled', touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  };
  const go = async (route, wait) => { await ev(`history.replaceState(null, '', '/?reorg=1#${route}'); null`); await app.reload(); await up(); await soft(`!!document.querySelector(${J(wait)})`); await sleep(1100); };
  const touchAt = async (x, y) => { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(40); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(700); };
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`);
  const PAGE = '.forward-only-editor';

  await screen(true);
  await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await up(); await soft("!!localStorage.getItem('wz.owner')", 6000);
  await ev(`(() => { ${SEED} return true; })()`); await sleep(500);

  await go('/page/ch-1', PAGE);
  const m = await ev("({ coarse: matchMedia('(pointer: coarse)').matches, none: matchMedia('(hover: none)').matches })");
  ok('F0 the machine says it is a touch screen', m.coarse && m.none, J(m));
  const touchPage = await rect(PAGE);
  const doors = [await ev(hit('.wz-sliver-grip', -20, 0)), await ev(hit('.wz-sliver-grip', 20, 0)), await ev(hit('.wz-tutor-grip', -20, 0)), await ev(hit('.wz-tutor-grip', 20, 0))];
  const g = await rect('.wz-sliver-grip'); if (g) await touchAt(g.x + g.w / 2 - 20, g.y + g.h / 2);
  const opened = await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open')");
  ok('F1 the two doors answer 20 px off their middles, and the left one opens', doors.every((v) => v === true) && opened === 'true', J({ doors, opened }));
  const bar = [await ev(hit('.reorg-top-notes', 0, -20)), await ev(hit('.reorg-top-notes', 0, 20)), await ev(hit('.reorg-top-search', 0, -20)), await ev(hit('.reorg-top-search', 0, 20)), await ev(hit('.desk-mode-tab', 0, -20)), await ev(hit('.desk-mode-tab', 0, 20))];
  const quietTouch = await ev(QUIET);

  await go('/page/brd', '.board-zoom');
  const zoom = await ev(size('.board-zoom > button'));
  ok('F2 New Note, Search, a mode tab and the three zoom presses are a finger big', bar.every((v) => v === true) && zoom.length === 3 && zoom.every(([, h]) => h >= 44), J({ bar, zoom }));
  const tabs = [await ev(hit('.board-mode-tab', 0, -20)), await ev(hit('.board-mode-tab', 0, 20)), await ev(hit('.board-filter-btn', 0, -20)), await ev(hit('.board-filter-btn', 0, 20))];
  ok('F3 a Board tab and the filter answer 20 px above and below', tabs.every((v) => v === true), J(tabs));
  ok('F4 the five quiet marks are seen on a touch screen', Object.values(quietTouch).every(Boolean), J(quietTouch));
  const c = await rect('.board-box[data-box-id="maren"]'); if (c) await touchAt(c.x + c.w / 2, c.y + c.h / 2);
  const fit = await ev("(() => { const e = document.querySelector('.board-box[data-box-id=\"maren\"] .board-fit'); if (!e) return null; const s = getComputedStyle(e); return { opacity: +s.opacity, events: s.pointerEvents, selected: document.querySelector('.board-box[data-box-id=\"maren\"]').dataset.selected }; })()");
  ok('F5 a tapped Card shows Fit to Text, and it can be pressed', !!fit && fit.selected === 'true' && fit.opacity > 0.9 && fit.events === 'auto', J(fit));

  await screen(false);
  await go('/page/ch-1', PAGE);
  const mousePage = await rect(PAGE);
  ok('F6 the Page stands where it stands with a mouse', !!touchPage && !!mousePage && ['x', 'y', 'w', 'h'].every((k) => Math.abs(touchPage[k] - mousePage[k]) <= 0.5), J({ touchPage, mousePage }));
  const off = [await ev(hit('.wz-sliver-grip', -20, 0)), await ev(hit('.wz-tutor-grip', 20, 0))];
  ok('M0a with a mouse the doors are as drawn', off.every((v) => v === false), J(off));
  const quietMouse = await ev(QUIET);
  ok('M0b with a mouse the five quiet marks rest unseen', Object.values(quietMouse).every((v) => !v), J(quietMouse));
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `FINGER-WALK VERIFY: FAIL (${failed} of ${checks.length}, expected ${EXPECTED})` : `FINGER-WALK VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed || checks.length !== EXPECTED ? 1 : 0;
