// A SCREENPLAY'S FRONT MENU IS 320, AND ITS PAGE GIVES THE ROOM (Fable, Dec 4, 5:52 am: "so a screenplay behaves as a prose Page does: the page yields from the
// menu's side while the menu is open, right edge, top and line breaks unmoved, back when it closes. Red at 1366 and 1600 ... her scroll and caret held").
// The caret is put in a line well down a script of a few pages with a real pointer; the Front menu is then opened and shut with a real pointer.
//   Y1  1366 and 1600: the menu is at least 320 wide and lies over neither the page nor the rail
//   Y9  1366, 1600 and 1920: the menu's pull tab lies over neither the menu nor the page (the first build left Arbor's tab inside the menu, over "Screenplay")
//   Y2  the page's right edge and top do not move, and its left edge gives the room
//   Y3  every line breaks where it did
//   Y4  with the menu open her caret stands where it was, in a line still on screen at the same height
//   Y5  shutting the menu gives back the exact page, scroll and caret
//   Y6  1920: the page does not move at all, and the menu is whole beside it
//   Y7  typing with the menu opened does not move or resize the page
//   Y8  1366: Free Write entered with the menu open, then left, gives back the exact page, and the scroll and caret that the same trip with the menu shut gives back
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/script-front-yield-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const THEMES = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']];
const SIZES = [[1366, 768], [1600, 900], [1920, 1080]];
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
  const panel = document.querySelector('.wz-sliver-panel'); const strip = document.querySelector('.desk-frame-strip');
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const sheet = document.querySelector('.script-sheet'); const px = sheet ? parseFloat(getComputedStyle(sheet).fontSize) : 0;
  const lines = [...document.querySelectorAll('.script-el[data-doc-index]')].map((e) => Math.round(e.getBoundingClientRect().height / px));
  const sel = getSelection(); const el = sel && sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement).closest('.script-el[data-doc-index]');
  const cr = cap ? cap.getBoundingClientRect() : null; const er = el ? el.getBoundingClientRect() : null;
  return { open: !!document.querySelector('.wz-sliver[data-open="true"]'), col: R(col), cap: R(cap), grip: R(document.querySelector('.wz-sliver-grip')), sheet: R(sheet), panel: R(panel), rail: R(strip), scroll: cap ? Math.round(cap.scrollTop) : null, px: Math.round(px * 100) / 100,
    lines: lines.join(''), n: lines.length, caret: el ? el.dataset.docIndex + ':' + sel.anchorOffset : null, caretTop: er && cr ? Math.round(er.top - cr.top) : null, seen: !!(er && cr && er.top >= cr.top - 1 && er.bottom <= cr.bottom + 1) };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shots = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'yield-frames') : path.join(os.tmpdir(), 'yield-frames');
  fs.mkdirSync(shots, { recursive: true });
  const shot = async (name) => { try { const r = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${shots}/${name}.png`, Buffer.from(r.data, 'base64')); } catch (e) { console.log('  no picture', name, String(e).slice(0, 120)); } };
  // a real pointer: the control must be what stands at its own middle
  const press = async (find, label) => {
    const look = `(() => { const el = (${find}); if (!el) return { missing: true }; const r = el.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
      const hit = document.elementFromPoint(x, y); return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)), over: hit ? String(hit.className).slice(0, 60) : null }; })()`;
    let at = null;
    for (let i = 0; i < 10; i += 1) { at = await ev(look); if (at && at.seen) break; await sleep(300); }
    if (!at || !at.seen) { console.log(`  not reached: ${label} ${J(at)}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(500);
    return true;
  };
  const key = async (ch) => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); };
  const grip = async () => { const a = await press("document.querySelector('.wz-sliver-grip')", 'the Front grip'); await sleep(1400); return a; };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5');");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });

  let n = 0;
  for (const [theme, themeName] of THEMES) for (const [w, h] of SIZES) {
    const tag = `${themeName} ${w}`, id = `fy-${n += 1}`;
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'; true");
    await sleep(600);
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: 'INT. ROOM 1 - NIGHT', pageType: 'script', origin: 'loose', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' }); W.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id))} }); W.wrizoFlushNow(); return true; })()`);
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("document.querySelectorAll('.script-sheet .script-el').length > 10 && !document.querySelector('.wz-splash')", { label: tag, timeout: 30000 }).catch(() => {});
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1500);
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== theme) { ok(`${tag}: the page wears the theme it was set to`, false, J(worn)); continue; }
    if (await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"]')")) await grip();
    // a line well down the script, brought to the middle, and pressed
    await ev("(() => { const e = [...document.querySelectorAll('.script-el[data-doc-index]')].filter((x) => x.dataset.type === 'action')[14]; e.scrollIntoView({ block: 'center' }); return true; })()");
    await sleep(500);
    const line = "[...document.querySelectorAll('.script-el[data-doc-index]')].filter((x) => x.dataset.type === 'action')[14]";
    await press(line, 'a line of action');
    await sleep(900);
    const shut = await ev(MEASURE);
    const pressed = await grip();
    const open = await ev(MEASURE);
    await shot(`${theme}-${w}-open`);
    const ready = pressed && open.open && !!shut.col && !!open.col && !!open.panel && !!shut.caret && shut.scroll > 0;
    if (!ready) { ok(`${tag}: the page is scrolled, holds a caret, and the Front menu opens`, false, J({ pressed, shut: { col: shut.col, scroll: shut.scroll, caret: shut.caret }, open: open.open })); continue; }
    if (w <= 1600) {
      // PARKED, NOT DELETED (NOMAD, Dec 25: on a small window the open left menu takes the rail's place, and the rail comes back with its × (Fable's brief, piece A)), verbatim:
      //> ok(`Y1 [${tag}]: the menu is at least 320 wide and lies over neither the page nor the rail`, open.panel[2] - open.panel[0] >= 318 && open.panel[2] <= open.col[0] + 1 && open.panel[0] >= open.rail[2] - 1, J({ panel: open.panel, col: open.col, rail: open.rail }));
      //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) ok(`Y1 [successor] [${tag}]: the menu is at least 320 wide and never over the page; where it stands on the rail, the rail is not drawn`, open.panel[2] - open.panel[0] >= 318 && open.panel[2] <= open.col[0] + 1 && (open.panel[0] >= open.rail[2] - 1 || (await ev("getComputedStyle(document.querySelector('.desk-frame-strip')).visibility")) === 'hidden'), J({ panel: open.panel, col: open.col, rail: open.rail }));
      ok(`Y1 [successor] [${tag}]: the menu is at least 320 wide and never over her words; where it stands on the rail, the rail is not drawn`, open.panel[2] - open.panel[0] >= 318 && open.panel[2] <= open.col[0] + (w >= 1100 && w <= 1600 ? (open.col[2] - open.col[0]) * 1.5 / 8.5 : 0) + 1 && (open.panel[0] >= open.rail[2] - 1 || (await ev("getComputedStyle(document.querySelector('.desk-frame-strip')).visibility")) === 'hidden'), J({ panel: open.panel, col: open.col, rail: open.rail }));
      //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) ok(`Y2 [${tag}]: the right edge and top do not move, and the left edge gives the room`, Math.abs(open.col[2] - shut.col[2]) <= 1 && Math.abs(open.cap[1] - shut.cap[1]) <= 1 && open.col[0] > shut.col[0] + 20, J({ shut: [shut.col, shut.cap], open: [open.col, open.cap] }));
      ok(`Y2 [${tag}]: from 1,100 to 1,600 the sheet keeps its width and top and slides from the menu; wider, the right edge and top do not move`, (w >= 1100 && w <= 1600 ? Math.abs((open.col[2] - open.col[0]) - (shut.col[2] - shut.col[0])) <= 1 : Math.abs(open.col[2] - shut.col[2]) <= 1) && Math.abs(open.cap[1] - shut.cap[1]) <= 1 && open.col[0] > shut.col[0] + 20, J({ shut: [shut.col, shut.cap], open: [open.col, open.cap] }));
    } else {
      ok(`Y6 [${tag}]: the page does not move, and the menu is whole beside it`, J(open.col) === J(shut.col) && open.panel[2] <= open.col[0] + 1 && open.panel[0] >= open.rail[2] - 1 && open.panel[2] - open.panel[0] >= 300, J({ shut: shut.col, open: open.col, panel: open.panel, rail: open.rail }));
    }
    // PARKED, NOT DELETED (NOMAD, Dec 25: the handle of an open menu is the × in its head (piece A)), verbatim:
    //> ok(`Y9 [${tag}]: the menu's pull tab lies over neither the menu nor the page`, !!open.grip && (open.grip[2] <= open.panel[0] + 2 || open.grip[0] >= open.panel[2] - 2) && open.grip[2] <= open.col[0] + 2, J({ grip: open.grip, panel: open.panel, col: open.col }));
    //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) ok(`Y9 [successor] [${tag}]: the open menu's handle is the × in its head, whole, and not over the page`, !!open.grip && open.grip[0] >= open.panel[0] && open.grip[2] <= open.panel[2] + 1 && open.grip[1] >= open.panel[1] - 1 && open.grip[3] <= open.panel[1] + 72 && open.panel[2] - open.grip[2] <= 40 && open.grip[2] <= open.col[0] + 2, J({ grip: open.grip, panel: open.panel, col: open.col }));
    ok(`Y9 [successor] [${tag}]: the open menu's handle is the × in its head, whole, and not over her words`, !!open.grip && open.grip[0] >= open.panel[0] && open.grip[2] <= open.panel[2] + 1 && open.grip[1] >= open.panel[1] - 1 && open.grip[3] <= open.panel[1] + 72 && open.panel[2] - open.grip[2] <= 40 && open.grip[2] <= open.col[0] + (w >= 1100 && w <= 1600 ? (open.col[2] - open.col[0]) * 1.5 / 8.5 : 0) + 2, J({ grip: open.grip, panel: open.panel, col: open.col }));
    ok(`Y3 [${tag}]: every line breaks where it did`, open.n === shut.n && open.lines === shut.lines, J({ n: [shut.n, open.n], px: [shut.px, open.px], first: [...shut.lines].findIndex((c, i) => open.lines[i] !== c) }));
    ok(`Y4 [${tag}]: her caret stands where it was, in a line on screen at the same height`, open.caret === shut.caret && open.seen && Math.abs(open.caretTop - shut.caretTop) <= 3, J({ shut: [shut.caret, shut.caretTop], open: [open.caret, open.caretTop, open.seen] }));
    await grip();
    const back = await ev(MEASURE);
    ok(`Y5 [${tag}]: shutting the menu gives back the exact page, scroll and caret`, !back.open && J(back.col) === J(shut.col) && J(back.sheet) === J(shut.sheet) && Math.abs(back.scroll - shut.scroll) <= 1 && back.caret === shut.caret, J({ shut: [shut.col, shut.scroll, shut.caret], back: [back.col, back.scroll, back.caret] }));
    if (w === 1366) {
      const tab = '.reorg-top .desk-mode-strip [data-mode-key="freewrite"]';
      // into Free Write by its tab with a real pointer, out by F9
      const trip = async () => {
        const at = await ev(`(() => { const e = document.querySelector('${tab}'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
        if (at) for (const dx of [-60, -8, 0]) { await app.mouseMove(at.x + dx, at.y); await sleep(150); }
        const entered = await press(`document.querySelector('${tab}')`, 'the Free Write tab');
        await sleep(1800);
        const zoomed = await ev("!!document.querySelector('.mode-pagecol[data-zoom]')");
        for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'F9', code: 'F9', windowsVirtualKeyCode: 120 });
        await sleep(2200);
        return { went: entered && zoomed };
      };
      const shutIt = async () => { if (await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"]')")) await grip(); await sleep(800); return ev(MEASURE); };
      // the control: the same trip with the menu shut
      const c = await trip();
      const control = await shutIt();
      // back to the line as it stood, then the same trip with the menu open
      await ev(`(() => { document.querySelector('.desk-frame-scroll-cap').scrollTop = ${shut.scroll}; return true; })()`);
      await press(line, 'her line again'); await sleep(900);
      const from = await ev(MEASURE);
      await grip();
      const t = await trip();
      const left = await shutIt();
      await shot(`${theme}-${w}-after-free-write`);
      console.log(`  FREE WRITE [${tag}] control: scroll ${control.scroll} of ${shut.scroll}, caret ${control.caret} of ${shut.caret}; menu open: scroll ${left.scroll} of ${from.scroll}, caret ${left.caret} of ${from.caret}`);
      ok(`Y8 [${tag}]: Free Write entered with the menu open, then left, gives back what the same trip with the menu shut gives back`, c.went && t.went && J(left.col) === J(from.col.map((v, i) => (i % 2 ? v + from.scroll - left.scroll : v))) && Math.abs((left.scroll - from.scroll) - (control.scroll - shut.scroll)) <= 2 && left.caret.split(':')[0] === from.caret.split(':')[0], J({ went: [c.went, t.went], from: [from.col, from.scroll, from.caret], left: [left.col, left.scroll, left.caret, left.open], control: [control.scroll, control.caret] }));
    }
    // she opens the menu again, goes back to her line and types
    await grip();
    await press(line, 'her line again');
    await sleep(1400);
    const before = await ev(MEASURE);
    for (const ch of 'abc') { await key(ch); await sleep(120); }
    const typed = await ev(MEASURE);
    ok(`Y7 [${tag}]: typing does not move or resize the page`, J(before.col) === J(typed.col), J({ before: before.col, typed: typed.col, menu: [before.open, typed.open] }));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nSCRIPT-FRONT-YIELD-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nSCRIPT-FRONT-YIELD-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSCRIPT-FRONT-YIELD-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
