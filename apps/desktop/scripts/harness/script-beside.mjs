// SCRIPT batch 3, item 18: A CARD OR A BOARD BESIDE THE SCRIPT (the review's finding 25; Fable ordered it Dec 1, 11:30 am). The split prose has, on a screenplay: the same side,
// grip and saved width. Page is primary: the sheets only shift. Seeded through the app's own seams.
//   SRC     a screenplay's Sources rows offer "Open beside", and pressing it puts that Doc on the right
//   PRIMARY with the split open every sheet keeps its size, every line its words and height, and only moves sideways; closing puts it back exactly
//   PLAN    the Plan tab's split icon opens the Page's Plan Board beside the script
//   PLACE   her caret and scroll stay through opening and closing, and what she types next goes into the same line
//   TRIP    Full Screen on that Board, then Back: her page again, the split on the same Board, her scroll and caret where they were
//   ROOM    (each theme at 1366 and 1920) the page's side starts right of the rail, the asset starts right of the page and ends inside the window
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-beside.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// every sheet's box and every line's words and height, apart from where the sheet stands sideways
const SHAPE = `(() => { const sheets = [...document.querySelectorAll('.script-sheet')]; if (!sheets.length) return null;
  return { left: Math.round(sheets[0].getBoundingClientRect().left), sheets: sheets.map((s) => { const r = s.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }),
    lines: [...document.querySelectorAll('.script-sheet .script-el')].map((e) => [e.textContent, Math.round(e.getBoundingClientRect().height), Math.round(e.getBoundingClientRect().left - e.closest('.script-sheet').getBoundingClientRect().left)]) }; })()`;
// which line she is in, where in it, and how far the page is scrolled
const PLACE = `(() => { const a = document.querySelector('.script-sheet .script-el-active'); const sc = document.querySelector('.desk-frame-scroll-cap'); if (!a || !sc) return null;
  const all = [...document.querySelectorAll('.script-sheet .script-el')]; const s = getSelection(); let caret = null;
  if (s && s.rangeCount && a.contains(s.focusNode)) { const r = document.createRange(); r.setStart(a, 0); r.setEnd(s.focusNode, s.focusOffset); caret = r.toString().length; }
  return { line: all.indexOf(a), text: a.textContent, caret, focused: document.activeElement === a, top: Math.round(sc.scrollTop), room: Math.round(sc.scrollHeight - sc.clientHeight) }; })()`;
const SIDE = `(() => { const a = document.querySelector('.wz-split-asset'); if (!a) return null; const r = a.getBoundingClientRect(); const p = document.querySelector('.script-sheet').getBoundingClientRect(); const rail = document.querySelector('.desk-frame-strip').getBoundingClientRect();
  const sheet = document.querySelector('.script-sheet'); const column = Math.round(p.right - parseFloat(getComputedStyle(sheet).paddingRight) * p.width / sheet.offsetWidth);
  return { column, of: a.getAttribute('data-split-asset'), board: !!a.querySelector('[data-split-board]'), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), pageLeft: Math.round(p.left), pageRight: Math.round(p.right), rail: Math.round(rail.right), win: innerWidth }; })()`;

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(r.width / 2, 40)), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, buttons: 0, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(300);
    return true;
  };
  const click = async (sel) => { const done = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return false; e.click(); return true; })()`); await sleep(500); return done; };
  const open = async (theme, w, h) => {
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme',${q(theme)}); localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); null`);   // Sources' groups opened before, as she left them
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
      const el = (id, t, text) => ({ id, t, text });
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      const scenes = Array.from({ length: 14 }, (_, i) => ({ id: 's' + i, heading: el('s' + i, 'scene', 'INT. ROOM ' + (i + 1) + ' - DAY'), body: [el('a' + i, 'action', 'She waits by the window and counts the boats as they come in, one after another.'), el('c' + i, 'character', 'MARA'), el('d' + i, 'dialogue', 'Not yet.')] }));
      page('sc-1', scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).join('\\n\\n'), { origin: 'project', projectId: doc.id, orderIndex: 0, pageType: 'script' });
      W.wrizoPatchEntry('sc-1', { script: { v: 1, scenes } });
      page('wb-d', 'Notes page\\nFirst note.\\nSecond note.', { origin: 'loose' });
      page('wb-plan', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'Alpha', seq: 0 }] });
      W.wrizoPatchEntry('sc-1', { planBoardId: 'wb-plan' });
      W.wrizoAddPageLink('sc-1', { bEntryId: 'wb-d' });
      W.wrizoFlushNow();
      return null;
    })()`);
    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/sc-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
    await app.evalJs('document.fonts.ready.then(() => null)');
    await sleep(900);
  };
  const drawer = async (tab) => {
    if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip');
    await click(`#wz-tutor-tab-${tab}`);
    await sleep(300);
  };
  const sideUp = (id) => app.waitFor(`document.querySelector('.wz-split-asset')?.getAttribute('data-split-asset') === ${q(id)}`, { label: 'beside ' + id, timeout: 4000 }).then(() => true).catch(() => false);
  const closeSide = async () => { await click('.wz-split-asset [data-split-close]'); await sleep(500); };
  const linkedBeside = '[data-back-asset][data-graft-entry="wb-d"] [data-back-beside]';

  await open('machina', 1920, 1080);
  // she is in the eleventh scene's action line, six characters in, the page scrolled to it
  await app.evalJs("(() => { const sc = document.querySelector('.desk-frame-scroll-cap'); const l = document.querySelectorAll('.script-sheet .script-el')[41]; l.scrollIntoView({ block: 'center' }); return null; })()");
  await sleep(300);
  await press('.script-sheet .script-el[data-doc-index="41"]');
  await app.evalJs("(() => { const a = document.querySelector('.script-sheet .script-el-active'); if (!a) return null; a.focus(); const r = document.createRange(); r.setStart(a.firstChild, 6); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  await sleep(300);
  await app.cdp('Input.insertText', { text: 'x' });
  await sleep(2600);
  const before = await app.evalJs(SHAPE);
  const stood = await app.evalJs(PLACE);

  // ---- SRC, PRIMARY
  await drawer('links');
  const offered = await app.evalJs(`(() => { const b = document.querySelector(${q(linkedBeside)}); return b ? { disabled: b.disabled, title: b.title } : null; })()`);
  await click(linkedBeside);
  const opened = await sideUp('wb-d');
  await sleep(600);
  const side = await app.evalJs(SIDE);
  const during = await app.evalJs(SHAPE);
  const duringPlace = await app.evalJs(PLACE);
  ok('SRC: a screenplay\'s Sources rows offer "Open beside", and it puts that Doc on the right', !!offered && !offered.disabled && opened && !!side && side.left >= side.pageRight, { offered, side });
  await closeSide();
  const after = await app.evalJs(SHAPE);
  ok('PRIMARY: with the split open every sheet keeps its size and every line its words and height, only moved sideways; closing puts it back exactly',
    opened && !!before && !!during && same(before.sheets, during.sheets) && same(before.lines, during.lines) && during.left < before.left && same(before, after), { before: before && [before.left, before.sheets[0]], during: during && [during.left, during.sheets[0]], after: after && [after.left, after.sheets[0]] });

  // ---- PLAN, PLACE
  await drawer('plan');
  const icon = await app.evalJs("(() => { const b = document.querySelector('[data-plan-split]'); return b ? { disabled: b.disabled } : null; })()");
  await click('[data-plan-split]');
  const planUp = await sideUp('wb-plan');
  const planSide = await app.evalJs(SIDE);
  ok('PLAN: the Plan tab\'s split icon opens the Page\'s Plan Board beside the script', !!icon && !icon.disabled && planUp && !!planSide && planSide.board, { icon, planSide });
  await closeSide();
  const back = await app.evalJs(PLACE);
  // press back into the same line and type
  const kept = !!stood && !!back && back.line === stood.line && Math.abs(back.top - stood.top) <= 2;
  await app.evalJs("(() => { const a = document.querySelector('.script-sheet .script-el-active'); a && a.focus(); return null; })()");
  await sleep(200);
  await app.cdp('Input.insertText', { text: 'y' });
  await sleep(300);
  const typed = await app.evalJs(PLACE);
  ok('PLACE: her line and scroll stay through opening and closing, and what she types next goes into that line',
    !!stood && stood.line === 41 && stood.top > 100 && !!duringPlace && duringPlace.line === 41 && Math.abs(duringPlace.top - stood.top) <= 2 && kept && !!typed && typed.line === 41 && typed.text.length === stood.text.length + 1, { stood, duringPlace, back, typed });

  // ---- TRIP
  await sleep(2600);
  const gone = await app.evalJs(PLACE);
  await drawer('plan');
  await click('[data-plan-split]');
  await sideUp('wb-plan');
  await click('.wz-split-asset [data-split-full]');
  const onBoard = await app.waitFor("location.hash === '#/page/wb-plan' && !!document.querySelector('[data-top-back]')", { label: 'the Board', timeout: 6000 }).then(() => true).catch(() => false);
  await sleep(700);
  await click('.reorg-top [data-top-back]');
  await app.waitFor("location.hash === '#/page/sc-1' && !!document.querySelector('.script-sheet .script-el')", { label: 'her page', timeout: 8000 }).catch(() => {});
  await sleep(1500);
  const ret = await app.evalJs(PLACE);
  const retSide = await app.evalJs(SIDE);
  ok('TRIP: Full Screen on that Board, then Back: her page, the split on the same Board, her scroll and caret where they were',
    onBoard && !!retSide && retSide.of === 'wb-plan' && retSide.board && !!ret && !!gone && ret.line === gone.line && ret.caret === gone.caret && ret.caret !== null && Math.abs(ret.top - gone.top) <= 2, { gone, ret, retSide: retSide?.of ?? null });

  // ---- ROOM
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [w, h] of [[1366, 768], [1920, 1080]]) {
      await open(theme, w, h);
      await drawer('links');
      await click(linkedBeside);
      const up = await sideUp('wb-d');
      await sleep(700);
      const s = await app.evalJs(SIDE);
      // SUCCESSOR (Fable, Dec 27: at a middle size the other half may lie over her Page's empty right margin, as far as her words). As it stood, verbatim:
      //> ok(`ROOM ${theme} ${w}: the page's side starts right of the rail, the asset starts right of the page and ends inside the window`,
      //>   up && !!s && s.pageLeft >= s.rail && s.left >= s.pageRight && s.right <= s.win && s.width >= 300, s);
      ok(`ROOM ${theme} ${w}: the page's side starts right of the rail, the asset starts right of her words and ends inside the window`,
        up && !!s && s.pageLeft >= s.rail && s.left >= (s.win <= 1600 ? s.column : s.pageRight) && s.right <= s.win && s.width >= 300, s);
    }
  }
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 11;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-BESIDE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-BESIDE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
