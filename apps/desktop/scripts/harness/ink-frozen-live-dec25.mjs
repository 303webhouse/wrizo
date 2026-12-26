// STORED POINTS ARE NEVER CHANGED IN PLACE, BY HER HAND (Fable, Dec 25, 7:14). A Page's copy shares her drawing's points with the store; here the store's points are frozen and she draws, rubs, moves, turns,
// groups and takes apart over them, with the Undo of each and Redo. Any code writing into a point it did not make would throw; the unit check is ink-frozen-unit-dec25.mjs.
//   K0  the store's points are frozen, and a fresh read hands out those same frozen points (the premise)
//   K1  draw and rub     K2  take some and move them     K3  turn and flip     K4  Group and Take Apart     K5  Undo back to the start, Redo again
//   K6  nothing threw, in the console or uncaught, and her untouched strokes read as they did
import { menuAt } from '../menu-at.mjs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const EXPECTED = 7;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces
const strokes = (app) => js(app, "(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'fz-p'); return (e && e.strokes) || []; })()");

await withHarness(async (app) => {
  const threw = [];
  app.tap((method, p) => {
    if (method === 'Runtime.exceptionThrown') threw.push((p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || '').slice(0, 200));
    if (method === 'Runtime.consoleAPICalled' && p.type === 'error') threw.push(p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
  });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  // eighty short level strokes in a grid under her words: enough that the copy is put off and shared
  await js(app, `(() => { const W = window; W.wrizoCreateJournalPage({ id: 'fz-p', text: 'Tide.', createdAt: '2026-01-01T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPatchEntry('fz-p', { strokes: Array.from({ length: 80 }, (_, i) => { const x = 0.06 + (i % 10) * 0.09, y = 0.12 + Math.floor(i / 10) * 0.045; return { points: [{ x, y }, { x: x + 0.03, y }, { x: x + 0.05, y }] }; }) }); localStorage.setItem('wrizo-mode-page-fz-p', 'drafting'); W.wrizoFlushNow(); return true; })()`);
  await app.reload();
  await app.waitFor("typeof window.wrizoPatchEntry === 'function'", { label: 'the seams' });
  await js(app, "location.hash = '#/page/fz-p'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 20000 });
  await sleep(1500);
  const frozen = await js(app, "(() => { const a = window.wrizoPatchEntry('fz-p', {}); for (const s of a.strokes) { for (const p of s.points) Object.freeze(p); if (s.shape) Object.freeze(s.shape); if (s.letter) Object.freeze(s.letter); } const b = window.wrizoPatchEntry('fz-p', {}); return { n: b.strokes.length, frozen: b.strokes.every((s) => s.points.every((p) => Object.isFrozen(p))), same: b.strokes[0].points[0] === a.strokes[0].points[0] }; })()");
  ok('K0: the store’s points are frozen, and a fresh read hands out those same points', frozen.n === 80 && frozen.frozen && frozen.same, frozen);
  const was = await strokes(app);

  await menuAt(app, 'left', 'ink');
  await app.waitFor("!!document.querySelector('.wz-ink-sheet') && !!document.querySelector('.wz-ink-face')", { label: 'the pen', timeout: 20000 });
  await sleep(1500);
  const sheet = () => js(app, "(() => { const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width }; })()");
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => { await mouse('mousePressed', pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { await mouse('mouseMoved', p[0], p[1]); await sleep(12); } await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]); await sleep(900); };
  const press = async (sel) => { const at = await js(app, `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!at) return false; await mouse('mousePressed', at.x, at.y); await mouse('mouseReleased', at.x, at.y); await sleep(900); return true; };
  const key = async (k, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(900); };
  await js(app, "document.activeElement && document.activeElement.blur(); null");
  const at = (s, x, y) => [s.x + x * s.w, s.y + y * s.w];

  let s = await sheet();
  await drag([at(s, 0.3, 0.55), at(s, 0.4, 0.58), at(s, 0.5, 0.55)]);
  const drawn = await strokes(app);
  await press('.wz-ink-eraser');
  s = await sheet();
  await drag([at(s, 0.06, 0.12), at(s, 0.11, 0.121)]);
  const rubbed = await strokes(app);
  ok('K1: draw and rub', drawn.length === 81 && rubbed.length === 82 && rubbed[81].eraser === true, { drawn: drawn.length, rubbed: rubbed.length });
  await press('.wz-ink-eraser');

  await press('.wz-ink-select');
  await press('.wz-ink-shape[data-shape="box"]');
  s = await sheet();
  await drag([at(s, 0.22, 0.14), at(s, 0.45, 0.205)]);                             // take a few of the old ones
  s = await sheet();
  await drag([at(s, 0.31, 0.165), at(s, 0.34, 0.19), at(s, 0.37, 0.215)]);          // and move them
  const moved = await strokes(app);
  const differ = (a, b) => a.filter((st, i) => JSON.stringify(st) !== JSON.stringify(b[i])).length;
  ok('K2: some of her old strokes taken and moved', moved.length === 82 && differ(rubbed, moved) >= 2, { moved: moved.length, changed: differ(rubbed, moved) });

  const turned = await press('.wz-ink-act[data-act="turn"]'), afterTurn = await strokes(app);
  const flipped = await press('.wz-ink-act[data-act="flip"]'), afterFlip = await strokes(app);
  ok('K3: turn and flip', turned && flipped && differ(moved, afterTurn) >= 1 && afterFlip.length === 82, { turned, flipped, turn: differ(moved, afterTurn), flip: differ(afterTurn, afterFlip) });
  const grouped = await press('.wz-ink-act[data-act="group"]'), g = await strokes(app);
  const ungrouped = await press('.wz-ink-act[data-act="ungroup"]'), u = await strokes(app);
  ok('K4: Group and Take Apart', grouped && ungrouped && g.some((st) => st.group) && !u.some((st) => st.group), { grouped, ungrouped, inGroup: g.filter((st) => st.group).length });

  await js(app, "document.activeElement && document.activeElement.blur(); null");
  for (let i = 0; i < 12; i++) await key('z', 'KeyZ', 90, 2);
  const back = await strokes(app);
  for (let i = 0; i < 12; i++) await key('z', 'KeyZ', 90, 10);
  const again = await strokes(app);
  ok('K5: Undo back to where she began, and Redo again', JSON.stringify(back) === JSON.stringify(was) && JSON.stringify(again) === JSON.stringify(u), { back: back.length, again: again.length, wasSame: JSON.stringify(back) === JSON.stringify(was) });

  const bad = threw.filter((t) => !/favicon|ERR_|net::|Failed to load|api\//i.test(t));
  ok('K6: nothing threw, and her untouched strokes read as they did', bad.length === 0 && JSON.stringify(again[75]) === JSON.stringify(was[75]), { threw: bad.slice(0, 4), untouched: JSON.stringify(again[75]) === JSON.stringify(was[75]) });
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nINK-FROZEN-LIVE VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nINK-FROZEN-LIVE VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
