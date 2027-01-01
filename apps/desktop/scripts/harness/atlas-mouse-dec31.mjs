// THE MOUSE ON THE NEW MAP: its right button and its wheel (Fable, Dec 31). THE RIGHT BUTTON: It turned the land and did nothing else, where every Card and every Board opens its list on a right-click. Pressed and let go where it was, it opens one now; held and dragged it turns the map as before.
//   R1  a place: that Card's own list, from Open to Trash, and that Card is the one chosen; "Connect To" is not in it (its line would be drawn on today's sheet, out of sight)
//   R2  "Connect to a Page" opens its picker by the place
//   R3  the sea: the Board's own list, and New Card makes its Card where she pressed
//   R4  the right button held and dragged turns the map, and opens nothing
// THE WHEEL (Nick, Dec 31, 1:45 am: "The scroll wheel should zoom in/out on the map, not move it up and down on the screen"):
//   W1  over the land it comes nearer about the place under the pointer, and nothing on the screen scrolls
//   W2  over the map's own presses it does the same; turned back it stops at the whole map
// RED before stage.ts `menu` (R1, R3). Run (from apps/desktop; dist-web built): WS_WEBGL=1 node scripts/harness/atlas-mouse-dec31.mjs.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_WEBGL: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const WANT = 7;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  // the runner has no graphics chip: a small window, motion reduced and a small picture
  await app.emulateDpr(1, 1366, 768);
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.goto('/?reorg=1');
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  const place = (id, text, x, y) => ({ id, kind: 'text', text, cardKind: 'studio-place', x, y, w: 0.16, h: 0.08, z: 2, fields: { sz: 'Town' }, updatedAt: AT });
  const boxes = [{ id: 'rc-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, place('rc-varn', 'Varn', 0.22, 0.2), place('rc-ford', 'Ford', 0.56, 0.32)];
  await q(`(() => { const set = window.wrizoCreateProject('The Salt Road', 'creative');
    window.wrizoCreateJournalPage({ id: 'rc-page', text: '# The Harbor Book\\n\\nIt left on time.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoCreateJournalPage({ id: 'rc-map', text: 'The Salt Coast', createdAt: ${J(AT)}, pageType: 'board', boxes: ${J(boxes)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoFlushNow(); window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.6 }; location.hash = '#/page/rc-map'; return true; })()`);
  await until("!!document.querySelector('[data-atlas][data-stands]')", 'the new map stands', 90000);
  await sleep(1500);

  const right = async (type, x, y, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'right' : 'right', buttons, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
  const rightPress = async ([x, y]) => { await app.mouseMove(x - 3, y + 2); await app.mouseMove(x, y); await right('mousePressed', x, y, 2); await sleep(60); await right('mouseReleased', x, y, 0); await sleep(700); };
  const where = (id) => q(`(() => { const s = window.wrizoAtlas, v = s.things().find((t) => t.id === ${J(id)}); if (!v) return null; const r = document.querySelector('[data-atlas] canvas').getBoundingClientRect(), [a, b] = s.stage.screen(v.x, v.y, 0); return [Math.round(r.left + a), Math.round(r.top + b)]; })()`);
  const LIST = "[...document.querySelectorAll('.wz-ctx, [role=menu]')].filter((m) => m.getClientRects().length)";
  const list = () => q(`(() => { const e = ${LIST}; return e.length ? [...new Set(e.flatMap((m) => [...m.querySelectorAll('button')]))].map((b) => (b.textContent || b.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim()).filter(Boolean) : null; })()`);
  const line = async (words) => { const p = await q(`(() => { const e = ${LIST}.flatMap((m) => [...m.querySelectorAll('button')]).find((b) => b.textContent.trim() === ${J(words)}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`); if (!p) return false; await app.mouseMove(...p); await app.mouseDown(...p); await app.mouseUp(...p); await sleep(900); return true; };
  const cards = () => q("window.wrizoAtlas.things().map((v) => ({ id: v.id, is: v.is, x: v.x, y: v.y }))");

  const varn = await where('rc-varn'); if (varn) await rightPress(varn);
  const its = await list(), picked = await q("document.querySelector('[data-atlas-bar], .wz-atlas-bar')?.innerText.replace(/\\s+/g, ' ') ?? null");
  // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am). The old line, verbatim:
  //> ok("R1: a right-click on a place opens that Card's own list, without Connect To", !!its && its.includes('Open') && its.includes('Copy') && its.includes('Connect to a Page') && its.some((w) => /Trash/.test(w)) && !its.includes('Connect To'), { varn, its, picked });
  ok("R1: a right-click on a place opens that Card's own list, without Connect To", !!its && its.includes('Open') && its.includes('Duplicate') && its.some((w) => /^Add to/.test(w)) && its.some((w) => /Trash/.test(w)) && !its.includes('Connect To'), { varn, its, picked });

  // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am). The old line, verbatim:
  //> const offered = !!its && await line('Connect to a Page');
  const offered = !!its && await line('Add to›') && await line('Page');
  const near = await q("(() => { const e = document.querySelector('.wz-graft-picker'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, rows: [...e.querySelectorAll('[data-graft-pick] .wz-graft-title')].map((v) => v.textContent) }; })()");
  // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am). The old line, verbatim:
  //> ok('R2: Connect to a Page opens its picker by the place', offered && !!near && Math.hypot(near.x - varn[0], near.y - varn[1]) < 460 && near.rows.includes('The Harbor Book'), { offered, near, varn });
  ok('R2: Add to, Page opens its picker by the place', offered && !!near && Math.hypot(near.x - varn[0], near.y - varn[1]) < 460 && near.rows.includes('The Harbor Book'), { offered, near, varn });
  await app.key('Escape'); await sleep(500);

  const c = await q("(() => { const r = document.querySelector('[data-atlas] canvas').getBoundingClientRect(); return [Math.round(r.left + r.width * 0.5), Math.round(r.top + r.height * 0.55)]; })()"), had = await cards();
  await rightPress(c); const sea = await list();
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok("R3: on the sea it is the Board's own list", !!sea && sea.includes('New Card') && sea.includes('Paste') && !sea.includes('Copy'), sea);
  ok("R3: on the sea it is the Board's own list", !!sea && sea.includes('New Note') && sea.includes('Paste') && !sea.includes('Copy'), sea);
  //> const made = !!sea && await line('New Card');
  const made = !!sea && await line('New Note');
  // read while its window is up: a Card left empty goes again when the window is shut
  let fresh = null; for (let i = 0; i < 16 && !fresh; i += 1) { fresh = (await cards()).find((v) => !had.some((h) => h.id === v.id)) ?? null; if (!fresh) await sleep(250); }
  const born = fresh ? await where(fresh.id) : null; await app.key('Escape'); await sleep(700);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('R3: New Card makes its Card where she pressed', made && (born ? Math.hypot(born[0] - c[0], born[1] - c[1]) < 60 : false), { made, born, c, fresh });
  ok('R3: New Note makes its Note where she pressed', made && (born ? Math.hypot(born[0] - c[0], born[1] - c[1]) < 60 : false), { made, born, c, fresh });

  const cam = () => q("(() => { const v = window.wrizoAtlas.stage.view.cam; return { turn: v.turn, tilt: v.tilt }; })()"), at0 = await cam();
  await app.mouseMove(...c); await right('mousePressed', c[0], c[1], 2); for (let i = 1; i <= 10; i += 1) { await right('mouseMoved', c[0] + i * 9, c[1], 2); await sleep(25); } await right('mouseReleased', c[0] + 90, c[1], 0); await sleep(800);
  const at1 = await cam(), opened = await list();
  ok('R4: held and dragged the right button turns the map, and opens nothing', !opened && Math.abs(at1.turn - at0.turn) > 0.1, { opened, at0, at1 });

  // the wheel
  const see = () => q("(() => { const s = window.wrizoAtlas.stage, v = s.view.cam; return { zoom: v.zoom, fits: s.fits, scrolled: [window.scrollY, ...[...document.querySelectorAll('.board-canvas-wrap, .desk-frame-stage, .desk-frame-scroll-cap')].map((e) => e.scrollTop)] }; })()");
  const wheel = async (x, y, by, times = 1) => { for (let i = 0; i < times; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: by, pointerType: 'mouse' }); await sleep(60); } await sleep(700); };
  await q("window.wrizoAtlas.stage.whole(0); null"); await sleep(600);
  // (Ford stands near the middle: the map keeps its window full, so toward an edge the place under the pointer gives way a little; about the window's middle it would go a hundred and more)
  const p0 = await where('rc-ford'), z0 = await see(); await app.mouseMove(...p0); await wheel(...p0, -240, 2); const z1 = await see(), p1 = await where('rc-ford');
  ok('W1: the wheel over the land comes nearer about the place under the pointer, and nothing scrolls', z1.zoom > z0.zoom * 1.5 && Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 40 && z1.scrolled.join() === z0.scrolled.join(), { z0, z1, p0, p1 });
  const tool = await q("(() => { const r = document.querySelector('[data-atlas-act=whole]').getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()"); await wheel(...tool, 400, 1); const z2 = await see(); await wheel(...p0, 600, 8); const z3 = await see();
  ok('W2: over the map\u2019s own presses it does the same, and turned back it stops at the whole map', z2.zoom < z1.zoom * 0.9 && z3.fits && z3.zoom >= z0.zoom * 0.9, { z1, z2, z3, z0 });
});

const fails = checks.filter((v) => !v.pass).length, pass = !fails && checks.length === WANT;
console.log(`\nATLAS-MOUSE-DEC31 VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.length - fails} of ${checks.length}, ${WANT} expected)`);
if (process.env.HARNESS_PARKED === '1') console.log('\nATLAS-MOUSE-DEC31 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(pass ? 0 : 1);
