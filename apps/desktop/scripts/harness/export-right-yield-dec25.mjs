// A SCREENPLAY'S RIGHT MENU IS 320 ON A LAPTOP, AND ITS PAGE GIVES THE ROOM (EXPORT; Fable, Dec 25, 11:09 am: "at 1600 and narrower, with the right menu open,
// the sheet's column narrows from its RIGHT edge (the left edge, the top and every line break unmoved, nothing re-wraps) ... and the menu is 320 or what that
// leaves; above 1600 nothing changes"). The mirror of script-front-yield-dec4.mjs for the right side. The menu is opened and shut with a real pointer, the caret
// standing in a line well down a script of a few pages.
//   RY1   1366 and 1600: the menu is at least 320 wide, whole in the window, and lies on no part of the sheet; its icons stand off the sheet too
//   RY2   the left edge and the top do not move, and the right edge gives the room
//   RY3   every line breaks where it did
//   RY4   with the menu open her caret stands where it was, in a line still on screen at the same height
//   RY5   shutting the menu gives back the exact page, scroll and caret
//   RY6   1920 and 2560: the page does not move at all, and the menu is whole beside it
//   RY7   typing with the menu open does not move or resize the page
//   RY8   1366: Free Write entered with the menu open, then left, gives back what the same trip with the menu shut gives back
//   RY9   1366: the Plan's head stands on one line
//   RY10  1366: one menu at a time: each side's menu opened over the other's shuts it, and the sheet gives that side alone
//   RY11  the open menu's × is whole in its head
//   RY0   every page opened and every control was reached by a real pointer
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/export-right-yield-dec25.mjs
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const RUNS = [['machina', 1366, 768], ['machina', 1600, 900], ['machina', 1920, 1080], ['machina', 2560, 1250], ['plateau', 1366, 768], ['plateau', 1600, 900], ['plateau', 1920, 1080], ['plateau', 2560, 1250],
  ['flux', 1366, 768], ['flux', 1600, 900], ['flux', 1920, 1080], ['flux', 2560, 1250], ['nomad', 1366, 768]];
const ACTION = 'She crosses the room and stops at the window, one hand on the frame, watching the street below go quiet as the last of the light leaves it.';
const SPEECH = 'I told you it would be like this, and you said you would come anyway, so here we are, the two of us, with nothing left to say about it.';
const docOf = (id) => {
  const scenes = [];
  for (let u = 0; u < 30; u++) {
    if (u % 6 === 0) { const h = { id: `${id}-h${u}`, t: 'scene', text: `INT. ROOM ${u / 6 + 1} - NIGHT` }; scenes.push({ id: h.id, heading: h, body: [] }); }
    scenes[scenes.length - 1].body.push({ id: `${id}-a${u}`, t: 'action', text: ACTION }, { id: `${id}-c${u}`, t: 'character', text: u % 2 ? 'MARA' : 'THEO' }, { id: `${id}-d${u}`, t: 'dialogue', text: SPEECH });
  }
  return { v: 1, scenes };
};

const MEASURE = `(() => {
  const col = document.querySelector('.desk-frame-scroll-cap > .mode-pagecol'); const cap = col && col.parentElement;
  const panel = document.querySelector('.wz-tutor-panel'), x = document.querySelector('.wz-tutor-grip[aria-expanded="true"]'), icons = document.querySelector('[data-nomad-one-sign]') ? null : document.querySelector('.wz-pgedge--right'), one = [...document.querySelectorAll('[data-nomad-one-sign], [data-sign-of]')].map((e) => e.getBoundingClientRect());   // (NOMAD, Dec 26: in Nomad no icons stand at the sheet; the one sign and its ring are off the sheet's words and off the menu)
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const sheet = document.querySelector('.script-sheet'); const px = sheet ? parseFloat(getComputedStyle(sheet).fontSize) : 0;
  const lines = [...document.querySelectorAll('.script-el[data-doc-index]')].map((e) => Math.round(e.getBoundingClientRect().height / px));
  const sel = getSelection(); const el = sel && sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement).closest('.script-el[data-doc-index]');
  const cr = cap ? cap.getBoundingClientRect() : null; const er = el ? el.getBoundingClientRect() : null;
  return { vw: innerWidth, open: !!panel && panel.getAttribute('data-open') === 'true', front: !!document.querySelector('.wz-sliver[data-open="true"]'), col: R(col), cap: R(cap), sheet: R(sheet), panel: R(panel), x: R(x), icons: R(icons), slide: R(document.querySelector('.wz-tutor-panel[data-open="true"] .wz-drawer-slide')), one: one.length ? one.map((q) => [q.left, q.top, q.right, q.bottom].map(Math.round)) : null,
    scroll: cap ? Math.round(cap.scrollTop) : null, px: Math.round(px * 100) / 100, lines: lines.join(''), n: lines.length, caret: el ? el.dataset.docIndex + ':' + sel.anchorOffset : null, caretTop: er && cr ? Math.round(er.top - cr.top) : null,
    seen: !!(er && cr && er.top >= cr.top - 1 && er.bottom <= cr.bottom + 1) };
})()`;

const HEAD = `(() => {
  const panel = document.querySelector('.wz-tutor-panel'), word = panel && panel.querySelector('.wz-pgedge-head .wz-pgedge-word'), x = document.querySelector('.wz-tutor-grip[aria-expanded="true"]');
  const tools = [...document.querySelectorAll('#wz-tutor-tools .wz-plan-headtools :is(.wz-plan-icon, [data-plan-presets])')];
  const box = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; };
  return { menu: panel ? box(panel) : null, word: word ? box(word) : null, x: x ? box(x) : null, tools: tools.map(box) };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  const shot = async (name) => { if (!FRAMES) return; try { const r = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(r.data ?? r.result?.data, 'base64')); } catch (e) { console.log('  no picture', name, String(e).slice(0, 120)); } };
  // a real pointer: the control must be what stands at its own middle
  const press = async (find, label) => {
    if (/'\.wz-(sliver|tutor)-grip'\)$/.test(find)) { const by = await oldSign(app, find); if (by !== null) return by; }   // NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs)
    const look = `(() => { const el = (${find}); if (!el) return { missing: true }; const r = el.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
      const hit = document.elementFromPoint(x, y); return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)), over: hit ? String(hit.className).slice(0, 60) : null }; })()`;
    let at = null;
    for (let i = 0; i < 10; i += 1) { at = await ev(look); if (at && at.seen) break; await sleep(300); }
    if (!at || !at.seen) { unreached.push(`${label} ${J(at)}`); console.log(`  not reached: ${label} ${J(at)}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(500);
    return true;
  };
  const key = async (ch) => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); };
  const BACK_OPEN = "document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'";
  const FRONT_OPEN = "!!document.querySelector('.wz-sliver[data-open=\"true\"]')";
  // the right menu: opened by its tab at the page's edge, shut by the × in its head; the left by its own tab and ×
  const openBack = async () => { if (await ev(BACK_OPEN)) return true; const a = await press("document.querySelector('.wz-tutor-grip')", 'the right menu\'s tab'); await sleep(1400); return a && ev(BACK_OPEN); };
  const shutBack = async () => { if (!(await ev(BACK_OPEN))) return true; const a = await press("document.querySelector('.wz-tutor-grip[aria-expanded=\"true\"]')", 'the right menu\'s ×'); await sleep(1400); return a; };
  const openFront = async () => { if (await ev(FRONT_OPEN)) return true; const a = await press("document.querySelector('.wz-sliver-grip')", 'the left menu\'s tab'); await sleep(1400); return a && ev(FRONT_OPEN); };
  const shutFront = async () => { if (!(await ev(FRONT_OPEN))) return true; const a = await press("document.querySelector('.wz-sliver-grip')", 'the left menu\'s ×'); await sleep(1400); return a; };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: 'dark', fade: 'on' })); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });

  let n = 0;
  for (const [theme, w, h] of RUNS) {
    const tag = `${theme} ${w}`, id = `ry-${n += 1}`, small = w <= 1600;
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'; true");
    await sleep(600);
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: 'INT. ROOM 1 - NIGHT', pageType: 'script', origin: 'loose', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' }); W.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id))} }); W.wrizoFlushNow(); return true; })()`);
    // Nomad as it was has menus of its own; drawn again (?land=1) it has the common ones, which are what this asks of
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&land=1' : ''}#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("document.querySelectorAll('.script-sheet .script-el').length > 10 && !document.querySelector('.wz-splash')", { label: tag, timeout: 30000 }).catch(() => {});
    await ev(`window.wrizoTheme?.set(${J(theme)}); null`);
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1500);
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== theme) { ok(`${tag}: the page wears the theme it was set to`, false, J(worn)); continue; }
    await shutFront(); await shutBack();
    // a line well down the script, brought to the middle, and pressed
    await ev("(() => { const e = [...document.querySelectorAll('.script-el[data-doc-index]')].filter((x) => x.dataset.type === 'action')[14]; if (e) e.scrollIntoView({ block: 'center' }); return true; })()");
    await sleep(500);
    const line = "[...document.querySelectorAll('.script-el[data-doc-index]')].filter((x) => x.dataset.type === 'action')[14]";
    await press(line, `${tag}: a line of action`);
    await sleep(900);
    const shut = await ev(MEASURE);
    const opened = await openBack();
    const open = await ev(MEASURE);
    await shot(`right-yield-${theme}-${w}-open`);
    const ready = opened && open.open && !!shut.col && !!open.col && !!open.panel && !!shut.caret && shut.scroll > 0;
    if (!ready) { ok(`${tag}: the page is scrolled, holds a caret, and the right menu opens`, false, J({ opened, shut: { col: shut.col, scroll: shut.scroll, caret: shut.caret }, open: open.open })); continue; }
    const wide = open.panel[2] - open.panel[0];
    if (small) {
      //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) ok(`RY1 [${tag}]: the menu is at least 320 wide, whole in the window, and lies on no part of the sheet or of the sheet's icons`, wide >= 318 && open.panel[2] <= open.vw + 1 && open.panel[0] >= open.col[2] - 1 && (open.one ? open.one.every((q) => !open.slide || q[2] <= open.slide[0] || q[0] >= open.slide[2] || q[3] <= open.slide[1] || q[1] >= open.slide[3]) : !!open.icons && open.icons[0] >= open.col[2] - 2), J({ panel: open.panel, col: open.col, icons: open.icons, one: open.one, slide: open.slide, wide }));
      ok(`RY1 [${tag}]: the menu is at least 320 wide, whole in the window, and lies on none of her words or the sheet's icons`, wide >= 318 && open.panel[2] <= open.vw + 1 && open.panel[0] >= open.col[2] - (w >= 1100 && w <= 1600 ? (open.col[2] - open.col[0]) / 8.5 : 0) - 1 && (open.one ? open.one.every((q) => !open.slide || q[2] <= open.slide[0] || q[0] >= open.slide[2] || q[3] <= open.slide[1] || q[1] >= open.slide[3]) : !!open.icons && open.icons[0] >= open.col[2] - (w >= 1100 && w <= 1600 ? (open.col[2] - open.col[0]) / 8.5 : 0) - 2), J({ panel: open.panel, col: open.col, icons: open.icons, one: open.one, slide: open.slide, wide }));
      //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) ok(`RY2 [${tag}]: the left edge and top do not move, and the right edge gives the room`, Math.abs(open.col[0] - shut.col[0]) <= 1 && Math.abs(open.cap[1] - shut.cap[1]) <= 1 && open.col[2] <= shut.col[2] - (w === 1366 ? 20 : 0), J({ shut: [shut.col, shut.cap], open: [open.col, open.cap] }));
      ok(`RY2 [${tag}]: from 1,100 to 1,600 the sheet keeps its width and top and slides from the menu; wider, the left edge and top do not move`, (w >= 1100 && w <= 1600 ? Math.abs((open.col[2] - open.col[0]) - (shut.col[2] - shut.col[0])) <= 1 && open.col[0] <= shut.col[0] + 0.5 : Math.abs(open.col[0] - shut.col[0]) <= 1) && Math.abs(open.cap[1] - shut.cap[1]) <= 1, J({ shut: [shut.col, shut.cap], open: [open.col, open.cap] }));
    } else {
      ok(`RY6 [${tag}]: the page does not move, and the menu is whole beside it`, J(open.col) === J(shut.col) && open.panel[0] >= open.col[2] - 1 && open.panel[2] <= open.vw + 1 && wide >= 300, J({ shut: shut.col, open: open.col, panel: open.panel }));
    }
    ok(`RY11 [${tag}]: the open menu's × is whole in its head`, !!open.x && open.x[0] >= open.panel[0] - 1 && open.x[2] <= open.panel[2] + 1 && open.x[1] >= open.panel[1] - 1 && open.x[3] <= open.panel[1] + 72, J({ x: open.x, panel: open.panel }));
    ok(`RY3 [${tag}]: every line breaks where it did`, open.n === shut.n && open.lines === shut.lines, J({ n: [shut.n, open.n], px: [shut.px, open.px], first: [...shut.lines].findIndex((c, i) => open.lines[i] !== c) }));
    ok(`RY4 [${tag}]: her caret stands where it was, in a line on screen at the same height`, open.caret === shut.caret && open.seen && Math.abs(open.caretTop - shut.caretTop) <= 3, J({ shut: [shut.caret, shut.caretTop], open: [open.caret, open.caretTop, open.seen] }));
    await shutBack();
    const back = await ev(MEASURE);
    ok(`RY5 [${tag}]: shutting the menu gives back the exact page, scroll and caret`, !back.open && J(back.col) === J(shut.col) && J(back.sheet) === J(shut.sheet) && Math.abs(back.scroll - shut.scroll) <= 1 && back.caret === shut.caret, J({ shut: [shut.col, shut.scroll, shut.caret], back: [back.col, back.scroll, back.caret] }));

    if (w === 1366) {
      // RY10: each side's menu over the other's
      await openFront();
      const onlyFront = await ev(MEASURE);
      await openBack();
      const thenBack = await ev(MEASURE);
      await openFront();
      const thenFront = await ev(MEASURE);
      ok(`RY10 [${tag}]: one menu at a time: the right menu shuts the left and the sheet gives the right side alone, and the left shuts the right`,
        //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) onlyFront.front && thenBack.open && !thenBack.front && Math.abs(thenBack.col[0] - shut.col[0]) <= 1 && thenBack.col[2] <= shut.col[2] - 20 && thenBack.panel[2] - thenBack.panel[0] >= 318
        onlyFront.front && thenBack.open && !thenBack.front && Math.abs((thenBack.col[2] - thenBack.col[0]) - (shut.col[2] - shut.col[0])) <= 1 && thenBack.col[0] <= shut.col[0] - 20 && thenBack.panel[2] - thenBack.panel[0] >= 318
        //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) && thenFront.front && !thenFront.open && Math.abs(thenFront.col[2] - shut.col[2]) <= 1 && thenFront.col[0] >= shut.col[0] + 20,
        && thenFront.front && !thenFront.open && Math.abs((thenFront.col[2] - thenFront.col[0]) - (shut.col[2] - shut.col[0])) <= 1 && thenFront.col[0] >= shut.col[0] + 20,
        J({ front: [onlyFront.front, onlyFront.col], back: [thenBack.open, thenBack.front, thenBack.col, thenBack.panel], again: [thenFront.front, thenFront.open, thenFront.col] }));
      await shutFront();

      // RY8: into Free Write by its tab with a real pointer, out by F9
      const tab = '.reorg-top .desk-mode-strip [data-mode-key="freewrite"]';
      const trip = async () => {
        const at = await ev(`(() => { const e = document.querySelector('${tab}'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
        if (at) for (const dx of [-60, -8, 0]) { await app.mouseMove(at.x + dx, at.y); await sleep(150); }
        const entered = await press(`document.querySelector('${tab}')`, `${tag}: the Free Write tab`);
        await sleep(1800);
        const zoomed = await ev("!!document.querySelector('.mode-pagecol[data-zoom]')");
        for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'F9', code: 'F9', windowsVirtualKeyCode: 120 });
        await sleep(2200);
        return { went: entered && zoomed };
      };
      const shutIt = async () => { await shutBack(); await sleep(800); return ev(MEASURE); };
      // back to the line as it stood; the control: the trip with the menu shut
      await ev(`(() => { document.querySelector('.desk-frame-scroll-cap').scrollTop = ${shut.scroll}; return true; })()`);
      await press(line, `${tag}: her line again`); await sleep(900);
      const before = await ev(MEASURE);
      const c = await trip();
      const control = await shutIt();
      // back to the line, then the same trip with the menu open
      await ev(`(() => { document.querySelector('.desk-frame-scroll-cap').scrollTop = ${before.scroll}; return true; })()`);
      await press(line, `${tag}: her line again`); await sleep(900);
      const from = await ev(MEASURE);
      await openBack();
      const t = await trip();
      const left = await shutIt();
      console.log(`  FREE WRITE [${tag}] control: scroll ${control.scroll} of ${before.scroll}, caret ${control.caret} of ${before.caret}; menu open: scroll ${left.scroll} of ${from.scroll}, caret ${left.caret} of ${from.caret}`);
      ok(`RY8 [${tag}]: Free Write entered with the menu open, then left, gives back what the same trip with the menu shut gives back`, c.went && t.went && J(left.col) === J(from.col.map((v, i) => (i % 2 ? v + from.scroll - left.scroll : v))) && Math.abs((left.scroll - from.scroll) - (control.scroll - before.scroll)) <= 2 && left.caret === from.caret, J({ c, t, before: [before.scroll, before.col], control: [control.scroll, control.col], from: [from.scroll, from.col], left: [left.scroll, left.col, left.caret] }));

      // RY9: the Plan's head, on one line
      await openBack();
      // PARKED (Fable, Dec 30; Nick, 5:26 pm: a side opens on the tab used last, so Plan is not always the one that opens, and in Nomad the tabs stand round the one sign, not in a row). As it stood:
      //> if (await ev("document.querySelector('#wz-tutor-tab-plan')?.getAttribute('aria-selected') !== 'true'")) { await press("document.querySelector('#wz-tutor-tab-plan')", `${tag}: the Plan's tab`); await sleep(900); }
      if (await ev("document.querySelector('#wz-tutor-tab-plan')?.getAttribute('aria-selected') !== 'true'")) { if (theme === 'nomad') await ev("window.wrizoOpenMenuAt('plan'); null"); else await press("document.querySelector('#wz-tutor-tab-plan')", `${tag}: the Plan's tab`); await sleep(900); }
      const head = await ev(HEAD);
      await shot(`right-yield-${theme}-${w}-plan`);
      const mid = (b) => (b.t + b.b) / 2;
      ok(`RY9 [${tag}]: the Plan's head stands on one line, every tool in the menu and under no ×`, !!head.word && !!head.menu && !!head.x && head.tools.length >= 2 && head.tools.every((t) => Math.abs(mid(t) - mid(head.word)) <= 8 && t.r <= head.menu.r && (t.r <= head.x.l || t.l >= head.x.r)), J(head));
      await shutBack();
    }

    // RY7: she opens the menu again, goes back to her line and types
    await openBack();
    await press(line, `${tag}: her line`);
    await sleep(1400);
    const held = await ev(MEASURE);
    for (const ch of 'abc') { await key(ch); await sleep(120); }
    const typed = await ev(MEASURE);
    ok(`RY7 [${tag}]: typing does not move or resize the page`, J(held.col) === J(typed.col), J({ before: held.col, typed: typed.col, menu: [held.open, typed.open] }));
    await sleep(600);
  }
  ok('RY0 every page opened and every control was reached by a real pointer', unreached.length === 0, J(unreached.slice(0, 8)));
}, { label: 'export-right-yield' }); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nEXPORT-RIGHT-YIELD-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nEXPORT-RIGHT-YIELD-DEC25 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nEXPORT-RIGHT-YIELD-DEC25 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
