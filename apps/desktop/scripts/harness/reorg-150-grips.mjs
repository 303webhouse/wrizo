// #150 (Nick, Nov 28, 10:43 am: "we need to get rid of all the arrow icons in the plan/sections menu ... a small single icon somewhere on each line, maybe even on hover, letting them know the boxes
// are movable/sortable"; Fable's order, 10:44 am). In every theme: no per-row arrow in the Back menu's PLAN rows or the Front menu's Parts lists; one grip per movable row at its left edge
// (shown on hover and on keyboard focus; always, faint, where there is no hover); dragging still reorders, with Undo; Alt+Up / Alt+Down on a focused row moves it and the move is announced.
//
// PLAN  A1 no arrow buttons  A2 one grip per row, leftmost  A3 hidden at rest, shown on hover and on focus  A4 shown without hover (touch)
//       A5 Alt+Down moves and announces, focus stays  A6 Alt+Right / Alt+Left nest and unnest  A7 a real mouse drag by the grip reorders, Undo puts it back
//       A8 a drag by the row's number does the same  A9 a drag sideways nests and unnests  A10 the page never moved
//       A11 the row's Remove shows with the grip
// PARTS B1 a grip on every movable row, leftmost  B2 Alt+Down moves, announces, Undo  B3 a drag by the grip moves, with Undo  B4 where nothing moves (a page in no Doc), no grip
// OUT   C1 no arrow buttons  C2 one grip per row  C3 Alt+Down moves and announces, ticks untouched  C4 a real mouse drag by the grip reorders, with Undo
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/reorg-150-grips.mjs
import { menuAt } from '../menu-at.mjs';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  -- ${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 500)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });
const PS = "{ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }";
const THEMES = [
  { id: 'machina', set: 'machina', url: '/?reorg=1&arbor2=0&flux3=0' },
  { id: 'arbor', set: 'plateau', url: '/?reorg=1' },
  { id: 'flux', set: 'flux', url: '/?reorg=1&flux3=1' },
];
const PAGE = "(() => { const p = document.querySelector('.mode-page') || document.querySelector('.forward-only-editor'); if (!p) return null; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); })()";

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => {
    const W = window;
    const mk = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', ...extra });
    mk('g-own', 'Own board', { pageType: 'board', boxes: ${q([card('a1', 'Alpha', 0, 0.05), card('a2', 'Beta', 1, 0.2), card('a3', 'Gamma', 2, 0.35)])} });
    mk('g-p', 'The thesis page', {});
    W.wrizoPatchEntry('g-p', { planBoardId: 'g-own' });
    const drawer = W.wrizoCreateDrawer('Grants');
    const doc = W.wrizoCreateProject('Brief'); W.wrizoSetProjectDrawer(doc.id, drawer.id);
    ['Opening', 'Middle', 'Close', 'Afterword', 'Notes'].forEach((name, i) => {
      mk('gp-' + (i + 1), 'Words of part ' + (i + 1) + '.', { origin: 'project', projectId: doc.id, orderIndex: i });
      W.wrizoPatchEntry('gp-' + (i + 1), { pageSettings: ${PS}, name, level: 0 } });
    });
    W.wrizoFlushNow();
    return null;
  })()`);
}

async function open(app, theme, id, mode = 'drafting') {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme.set}'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '${theme.url}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(1000);
}
const openPlan = async (app) => {
  // PARKED, NOT DELETED (NOMAD, Dec 25: the way into a side menu is the Edge now; a press on the open menu's own icon shuts it). It stood as
  //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(800); }
  //> await app.evalJs("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(600);
  await menuAt(app, 'right', 'plan');
};
const openFront = async (app) => {
  // PARKED, NOT DELETED (NOMAD, Dec 25: the way into a side menu is the Edge now; a press on the open menu's own icon shuts it). It stood as
  //> if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(800); }
  //> if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('[data-menus-handle]')?.click(); null"); await sleep(800); }
  //> await app.evalJs("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(500);
  await menuAt(app, 'left', 'parts');
};

const PLAN = "[data-back-plan] > .wz-back-plan-list";
const PROW = (id) => `${PLAN} > [data-plan-row="${id}"]`;
const planNow = (app) => app.evalJs(`[...document.querySelectorAll('${PLAN} > [data-plan-row]')].map((r) => r.getAttribute('data-plan-row') + ':' + r.getAttribute('data-plan-depth')).join()`);
const PARTS = '.wz-sliver [data-reorg-parts] .reorg-parts-list';
const partsNow = (app) => app.evalJs(`[...document.querySelectorAll('${PARTS} [data-part-row]')].map((r) => r.getAttribute('data-part-row')).join()`);
const OUT = '.wz-sliver [data-reorg-pubparts] .reorg-parts-list';
const outNow = (app) => app.evalJs(`[...document.querySelectorAll('${OUT} [data-pubparts-row]')].map((r) => r.getAttribute('data-pubparts-row')).join()`);
const SAID = (scope) => `[...document.querySelectorAll('${scope} [data-row-said]')].map((s) => s.textContent.trim()).join('')`;

const rect = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height }; })()`);
const opacity = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return -1; const s = getComputedStyle(e); return s.visibility === 'visible' && s.display !== 'none' ? Number(s.opacity) : 0; })()`);
const altKey = async (app, key) => {
  const vk = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[key];
  const p = { key, code: key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 1 };
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
  await sleep(500);
};
// a trusted mouse drag: press, several moves with the button held, release
const drag = async (app, from, to) => {
  const m = (type, x, y, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1, pointerType: 'mouse' });
  await app.mouseMove(from.x, from.y); await sleep(80);
  await m('mousePressed', from.x, from.y, 1); await sleep(80);
  for (let i = 1; i <= 6; i += 1) { await m('mouseMoved', from.x + (to.x - from.x) * i / 6, from.y + (to.y - from.y) * i / 6, 1); await sleep(50); }
  await m('mouseReleased', to.x, to.y, 0); await sleep(600);
};
const undo = async (app, scope) => { const had = await app.evalJs(`(() => { const b = document.querySelector('${scope} [data-row-undo]'); if (!b) return false; b.click(); return true; })()`); await sleep(600); return had; };
const focus = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.focus(); return document.activeElement === e; })()`);
const ARROWS = (scope) => `[...document.querySelectorAll('${scope} button')].filter((b) => /^[\\u2190-\\u2193]$/.test((b.textContent || '').trim())).length + document.querySelectorAll('${scope} :is([data-plan-up], [data-plan-down], [data-plan-indent], [data-plan-outdent], [data-pubparts-up], [data-pubparts-down])').length`;
const LEFTMOST = (rowSel) => `[...document.querySelectorAll(${q(rowSel)})].map((row) => { const g = row.querySelectorAll('[data-row-grip]'); if (g.length !== 1) return 'grips=' + g.length; const gl = g[0].getBoundingClientRect().left;
  const others = [...row.querySelectorAll('input, button, span')].filter((e) => e !== g[0] && !e.contains(g[0]) && e.getBoundingClientRect().width > 0 && !e.matches('[data-row-said]'));
  return others.every((e) => e.getBoundingClientRect().left >= gl - 0.5) ? 'ok' : 'not leftmost'; })`;

await withHarness(async (app) => {
  await seed(app);
  for (const theme of THEMES) {
    const T = theme.id;
    // ---- PLAN -------------------------------------------------------------------------------------------------------------------------
    await open(app, theme, 'g-p'); await openPlan(app);
    const start = await planNow(app);
    ok(`FIXTURE [${T}]: the Plan shows Alpha, Beta, Gamma`, start === 'a1:0,a2:0,a3:0', start);
    const arrows = await app.evalJs(ARROWS('[data-back-plan]'));
    ok(`A1 [${T}]: the Plan's rows hold no arrow buttons`, arrows === 0, `found ${arrows}`);
    const grips = await app.evalJs(LEFTMOST(`${PLAN} > [data-plan-row]`));
    ok(`A2 [${T}]: each row has one grip, at its left edge`, grips.length === 3 && grips.every((g) => g === 'ok'), grips);
    const gripA2 = `${PROW('a2')} [data-row-grip]`;
    const xA2 = `${PROW('a2')} [data-plan-remove]`;
    await app.mouseMove(5, 5); await app.evalJs('document.activeElement && document.activeElement.blur(); null'); await sleep(300);
    const rest = await opacity(app, gripA2);
    const xRest = await opacity(app, xA2);
    const over = await rect(app, PROW('a2'));
    if (over) await app.mouseMove(over.x, over.y); await sleep(350);
    const hover = await opacity(app, gripA2);
    const xHover = await opacity(app, xA2);
    await app.mouseMove(5, 5); await sleep(300);
    await focus(app, `${PROW('a2')} [data-plan-name]`); await sleep(300);
    const focused = await opacity(app, gripA2);
    const xFocused = await opacity(app, xA2);
    await app.evalJs('document.activeElement && document.activeElement.blur(); null');
    const media = await app.evalJs("['(hover: none)', '(hover: hover)', '(pointer: coarse)', '(pointer: fine)', '(pointer: none)'].filter((m) => matchMedia(m).matches).join()");
    const hint = await app.evalJs(`document.querySelector(${q(gripA2)})?.title || ''`);
    ok(`A3 [${T}]: the grip is hidden at rest and shown on hover and on keyboard focus; its hint says how to move and indent`, rest === 0 && hover >= 0.5 && focused >= 0.5 && hint === 'Drag to move, sideways to indent (or Alt+arrows)', { rest, hover, focused, hint, media });
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: true });
    await sleep(500);
    const noHover = await app.evalJs("matchMedia('(hover: none)').matches");
    const touchOp = await opacity(app, gripA2);
    const xTouch = await opacity(app, xA2);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    await app.emulateDpr(1, 1366, 768); await sleep(400);
    ok(`A4 [${T}]: where there is no hover the grip is always shown, faint`, noHover === true && touchOp >= 0.3 && touchOp < 0.8, { noHover, touchOp });
    // Fable, Nov 28, 12:11 pm (Q3: yes): the row's Remove shows with the grip; today's opacity:0 hid it even from a pointer
    ok(`A11 [${T}]: the row's Remove is hidden at rest, shown with the grip on hover and on focus, and always shown, faint, on touch`, xRest === 0 && xHover >= 0.5 && xFocused >= 0.5 && xTouch >= 0.3 && xTouch < 0.8, { xRest, xHover, xFocused, xTouch });

    await open(app, theme, 'g-p'); await openPlan(app);
    const page0 = await app.evalJs(PAGE);
    const g1 = `${PROW('a1')} [data-row-grip]`;
    const got = await focus(app, g1);
    await altKey(app, 'ArrowDown');
    const k1 = await planNow(app), said1 = await app.evalJs(SAID('[data-back-plan]'));
    const still = await app.evalJs(`document.activeElement === document.querySelector(${q(g1)})`);
    ok(`A5 [${T}]: Alt+Down on the focused grip moves the row, says "Moved to 2 of 3" and keeps the focus`, got && k1 === 'a2:0,a1:0,a3:0' && said1 === 'Moved to 2 of 3' && still, { got, k1, said1, still });
    await altKey(app, 'ArrowUp');
    await focus(app, `${PROW('a3')} [data-row-grip]`);
    await altKey(app, 'ArrowRight'); const in1 = await planNow(app);
    await altKey(app, 'ArrowLeft'); const out1 = await planNow(app);
    ok(`A6 [${T}]: Alt+Right nests the row under the one above, Alt+Left brings it back`, in1 === 'a1:0,a2:0,a3:1' && out1 === 'a1:0,a2:0,a3:0', { in1, out1 });

    const from = await rect(app, `${PROW('a3')} [data-row-grip]`), top = await rect(app, PROW('a1'));
    if (from && top) await drag(app, from, { x: from.x, y: top.t + 3 });
    const d1 = await planNow(app);
    const had = await undo(app, '[data-back-plan]');
    const d1u = await planNow(app);
    ok(`A7 [${T}]: a drag by the grip puts Gamma first, and Undo puts it back`, d1 === 'a3:0,a1:0,a2:0' && had && d1u === 'a1:0,a2:0,a3:0', { d1, had, d1u });
    const num = await rect(app, `${PROW('a1')} .wz-back-plan-num`), last = await rect(app, PROW('a3'));
    if (num && last) await drag(app, num, { x: num.x, y: last.t + last.h - 3 });
    const d2 = await planNow(app);
    await undo(app, '[data-back-plan]');
    ok(`A8 [${T}]: a drag by the row itself (its number) puts Alpha last`, d2 === 'a2:0,a3:0,a1:0', d2);
    const side = await rect(app, `${PROW('a2')} [data-row-grip]`);
    if (side) await drag(app, side, { x: side.x + 48, y: side.y });
    const s1 = await planNow(app);
    const side2 = await rect(app, `${PROW('a2')} [data-row-grip]`);
    if (side2) await drag(app, side2, { x: side2.x - 48, y: side2.y });
    const s2 = await planNow(app);
    ok(`A9 [${T}]: a drag to the right nests the row, a drag to the left unnests it`, s1 === 'a1:0,a2:1,a3:0' && s2 === 'a1:0,a2:0,a3:0', { s1, s2 });
    const page1 = await app.evalJs(PAGE);
    ok(`A10 [${T}]: the page never moved or resized`, !!page0 && page0 === page1, { page0, page1 });

    // ---- PARTS ------------------------------------------------------------------------------------------------------------------------
    await open(app, theme, 'gp-3'); await openFront(app);
    const p0 = await partsNow(app);
    ok(`FIXTURE [${T}]: the Parts list shows its five rows`, p0 === 'gp-1,gp-2,gp-3,gp-4,gp-5', p0);
    const pg = await app.evalJs(LEFTMOST(`${PARTS} > li`));
    ok(`B1 [${T}]: every row has one grip, at its left edge`, pg.length === 5 && pg.every((g) => g === 'ok'), pg);
    const f2 = await focus(app, `${PARTS} [data-part-row="gp-4"]`);
    await altKey(app, 'ArrowDown');
    const p1 = await partsNow(app), said2 = await app.evalJs(SAID('.wz-sliver [data-reorg-parts]'));
    const had2 = await undo(app, '.wz-sliver [data-reorg-parts]');
    const p1u = await partsNow(app);
    ok(`B2 [${T}]: Alt+Down on a focused row moves it, says "Moved to 5 of 5", and Undo puts it back`, f2 && p1 === 'gp-1,gp-2,gp-3,gp-5,gp-4' && said2 === 'Moved to 5 of 5' && had2 && p1u === p0, { f2, p1, said2, had2, p1u });
    const dragged = await app.evalJs(`(() => {
      const row = (id) => document.querySelector('${PARTS} [data-part-row="' + id + '"]');
      const s = row('gp-5'), t = row('gp-1'), h = s && s.querySelector('[data-row-grip]'); if (!h || !t) return false;
      const dt = new DataTransfer(), r = h.getBoundingClientRect(), tr = t.getBoundingClientRect();
      h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientX: r.left + 2, clientY: r.top + 2 }));
      h.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
      for (const type of ['dragover', 'drop']) t.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt, clientX: tr.left + tr.width / 2, clientY: tr.top + 2 }));
      s.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt }));
      return true; })()`);
    await sleep(700);
    const p2 = await partsNow(app);
    const had3 = await undo(app, '.wz-sliver [data-reorg-parts]');
    const p2u = await partsNow(app);
    ok(`B3 [${T}]: a drag by the grip moves the row first, and Undo puts it back`, dragged && p2 === 'gp-5,gp-1,gp-2,gp-3,gp-4' && had3 && p2u === p0, { dragged, p2, had3, p2u });
    // a page in no Doc: one Part, nothing to move it past
    await open(app, theme, 'g-p'); await openFront(app);
    const loose = await app.evalJs(`[document.querySelectorAll('${PARTS} [data-part-row]').length, document.querySelectorAll('${PARTS} [data-row-grip]').length].join()`);
    ok(`B4 [${T}]: a page in no Doc, where nothing moves, lists its one Part with no grip`, loose === '1,0', `rows,grips ${loose}`);

    // ---- OUT (the publishing view's list) ---------------------------------------------------------------------------------------------
    await open(app, theme, 'gp-3');
    await app.evalJs("(() => { const el = [...document.querySelectorAll('button, a, [role=tab]')].find((b) => /^\\s*draft\\s*$/i.test(b.textContent || '')); if (el) el.click(); return null; })()"); await sleep(700);
    for (let i = 0; i < 3 && !(await app.evalJs("!!document.querySelector('[data-reorg-pub]')")); i += 1) {
      await app.evalJs("(() => { const b = document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"publish\"]'); if (b) b.click(); return null; })()"); await sleep(900);
    }
    await openFront(app);
    const o0 = await outNow(app);
    ok(`FIXTURE [${T}]: the publishing list shows its five rows`, o0 === 'gp-1,gp-2,gp-3,gp-4,gp-5', o0);
    const oArrows = await app.evalJs(ARROWS('.wz-sliver [data-reorg-pubparts]'));
    ok(`C1 [${T}]: the publishing list holds no arrow buttons`, o0 !== '' && oArrows === 0, `found ${oArrows}`);
    const og = await app.evalJs(LEFTMOST(`${OUT} > [data-pubparts-row]`));
    ok(`C2 [${T}]: each of its rows has one grip, at its left edge`, og.length === 5 && og.every((g) => g === 'ok'), og);
    await app.evalJs(`document.querySelector('${OUT} [data-pubparts-row="gp-2"] [data-pubparts-tick]')?.click(); null`); await sleep(300);
    await focus(app, `${OUT} [data-pubparts-row="gp-1"] [data-row-grip]`);
    await altKey(app, 'ArrowDown');
    const o1 = await outNow(app), said3 = await app.evalJs(SAID('.wz-sliver [data-reorg-pubparts]'));
    const ticks = await app.evalJs(`[...document.querySelectorAll('${OUT} [data-pubparts-row]')].map((r) => r.getAttribute('data-pubparts-row') + ':' + r.getAttribute('data-in')).join()`);
    ok(`C3 [${T}]: Alt+Down moves the row and says "Moved to 2 of 5"; the ticks stay with their Parts`, o1 === 'gp-2,gp-1,gp-3,gp-4,gp-5' && said3 === 'Moved to 2 of 5' && ticks.startsWith('gp-2:false,gp-1:true'), { o1, said3, ticks });
    const of_ = await rect(app, `${OUT} [data-pubparts-row="gp-5"] [data-row-grip]`), ot = await rect(app, `${OUT} [data-pubparts-row="gp-2"]`);
    if (of_ && ot) await drag(app, of_, { x: of_.x, y: ot.t + 3 });
    const o2 = await outNow(app);
    const had4 = await undo(app, '.wz-sliver [data-reorg-pubparts]');
    const o2u = await outNow(app);
    ok(`C4 [${T}]: a drag by the grip moves the row first, and Undo puts it back`, o2 === 'gp-5,gp-2,gp-1,gp-3,gp-4' && had4 && o2u === o1, { o2, had4, o2u });
    // each theme starts from the same order
    await focus(app, `${OUT} [data-pubparts-row="gp-1"] [data-row-grip]`);
    await altKey(app, 'ArrowUp');
    await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null');
    await app.evalJs("(() => { const W = window; ['Opening', 'Middle', 'Close', 'Afterword', 'Notes'].forEach((n, i) => W.wrizoPatchEntry('gp-' + (i + 1), { orderIndex: i })); W.wrizoFlushNow(); return null; })()");
    await sleep(300);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nREORG-150-GRIPS VERIFY: FAIL - ${failed}/${checks.length} failed` : `\nREORG-150-GRIPS VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
