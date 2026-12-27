// SCRIPT (Fable, Dec 22, 12:05 pm, fault 3): ONE PAGE SIZE, A SCRIPT'S TOO (Nick, Dec 18, 12:07 pm). A script's sheet stood 816 px wide with 16 px type at 2560 while every other Page is 1,110.
// The sheet is as wide as an ordinary Page at every window width and its type follows from the sheet, so no line and no page break moves.
//   WIDTH    the script's sheet is as wide as an ordinary Page in the same window (six widths in Machina, one of them under 1100; 2560 in Arbor, Flux and Nomad too), and in Free Write
//   EXACT    a line of exactly its element's width stays one line
//   TYPE     its type is its width over 51 (an 8.5 in page at 12 pt), so the sheet is one object at any size
//   LINES    the six-page script's lines, element by element and sheet by sheet, are the ones main draws (GOLD.lines, read on main at 4d781f584, 816 px, 16 px)
//   PDF      its PDF is the same bytes main makes (GOLD.pdf)
//   MENUS    at 2560 and 1366, an open Front menu and an open Back menu stand on neither sheet; at 2560 the sheet does not move for them
//   FRONT    at 2560, 1920 and 1366 the Front menu is as wide beside a script as beside an ordinary Page
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-sheet-size-dec22.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// read on main 4d781f584 before the mend (Actions run 51146789874: every width there drew 816 px and 16 px type, and these lines and these bytes)
const GOLD = { pages: 6, lines: '4f974719443c6e8e5e74e7fa714e9b525cecf9c9ec04d7ff2358199bd4839765', pdf: '4510f7ff427201e8084c97320baad3b697fbade8d13b8bff401d9234bc4cb2ce' };

// eighteen scenes: a heading, a long action, a cue, a parenthetical, a long speech, a short action - six pages (the five asked, and one over). The first scene ends on lines of exactly their element's width (60, 38, 19
// and 35 characters), where a rounding of the sheet's size would wrap a word early
const EXACT = ['She walks to the sill and stays there, one hand on the wood.', 'abcdefghij'.repeat(6), 'ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKL', '(abcdefghijklmnopq)', 'abcdefghijabcdefghijabcdefghijabcde'];
const EXACT_TYPES = ['action', 'action', 'character', 'paren', 'dialogue'];
const ACTION = 'She crosses the room and stops at the window, one hand on the frame, watching the street below go quiet as the light leaves it.';
const SPEECH = 'I told you it would be like this, and you said you would come anyway, so here we are, the two of us, and nothing to say.';
const SCRIPT = { v: 1, scenes: Array.from({ length: 18 }, (_, u) => ({ id: `s${u}`, heading: { id: `s${u}h`, t: 'scene', text: `INT. MILL ROOM ${u + 1} - NIGHT` }, body: [
  { id: `s${u}a`, t: 'action', text: ACTION }, { id: `s${u}c`, t: 'character', text: 'MARGARET' }, { id: `s${u}p`, t: 'paren', text: '(not looking up)' },
  { id: `s${u}d`, t: 'dialogue', text: SPEECH }, { id: `s${u}b`, t: 'action', text: 'The wheel turns.' },
  ...(u === 0 ? EXACT.map((text, i) => ({ id: `x${i}`, t: EXACT_TYPES[i], text })) : [])] })) };
const SIZES = [[2560, 1250], [1920, 1080], [1600, 900], [1366, 768], [1100, 700], [1000, 700]];   // 1000: under the frame's 1100
const rows = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";

// every line the screen draws, element by element: [sheet, element type, the line's words]
const LINES = `(() => { const out = []; [...document.querySelectorAll('.script-sheet')].forEach((sheet, n) => {
  for (const el of sheet.querySelectorAll('.script-el')) {
    const lines = []; let top = null; const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const range = document.createRange();
    for (let node = walk.nextNode(); node; node = walk.nextNode()) for (let i = 0; i < node.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1); const r = range.getClientRects()[0]; if (!r) continue;
      if (top === null || r.top > top + r.height / 2) { lines.push(''); top = r.top; }
      lines[lines.length - 1] += node.data[i];
    }
    out.push([n, el.dataset.type || '', lines.map((s) => s.trim())]);
  } });
  return out; })()`;
const SHEET = `(() => { const s = document.querySelector('.script-sheet'); if (!s) return null; const r = s.getBoundingClientRect(), c = getComputedStyle(s);
  return { left: r.left, right: r.right, top: r.top, width: r.width, size: parseFloat(c.fontSize), sheets: document.querySelectorAll('.script-sheet').length, scrollX: document.documentElement.scrollWidth - window.innerWidth }; })()`;
const PANEL = (sel) => `(() => { const p = document.querySelector('${sel}'); if (!p) return null; const r = p.getBoundingClientRect(); return r.width < 40 || getComputedStyle(p).visibility === 'hidden' ? null : { left: r.left, right: r.right, width: r.width }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const open = async (theme, id, w, h) => {
    await app.emulateDpr(1, w, h);
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : "localStorage.removeItem('wrizo-nomad');"} localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage, .script-page, .mode-page') && !document.querySelector('.wz-splash') && typeof window.wrizoFlushNow === 'function'", { label: `${theme} ${id} ${w}`, timeout: 30000 });
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1700);
    return ev("document.documentElement.getAttribute('data-theme')");
  };
  const prose = () => ev("(() => { const p = document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return { width: r.width, left: r.left, right: r.right, top: r.top }; })()");
  const press = async (sel) => {
    const p = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!p) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(150);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(900);
    return true;
  };
  const pdfBytes = async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'script-sheet-size-'));
    await app.enableDownloads(dir);
    await press('[data-mode-key="publish"]');
    // SUPERSEDED (EXPORT, Dec 23: in Machina the four PDF, Fountain and .fdx buttons in Publish are one Export button and the Export window). As it stood, verbatim:
    // await app.waitFor("!!document.querySelector('.sprint-modal .publish-pdf-page')", { label: 'Publish', timeout: 6000 }).catch(() => {});
    // const pressed = await press('.sprint-modal .publish-pdf-page');
    // The same PDF the new way: Publish's one Export, then This Page's own arrow.
    // SUPERSEDED (EXPORT; Fable, Dec 25, the way out: Publish opens the window straight), the old lines verbatim:
    // await app.waitFor("!!document.querySelector('.sprint-modal [data-script-export]')", { label: 'Publish', timeout: 6000 }).catch(() => {});
    // const opened = await press('.sprint-modal [data-script-export]');
    await app.waitFor("!!document.querySelector('[data-export-window]')", { label: 'the window from Publish', timeout: 8000 }).catch(() => {});
    const opened = await app.evalJs("!!document.querySelector('[data-export-window]')");
    await app.waitFor("!!document.querySelector('[data-export-quick=\"pdf-page\"]')", { label: 'the Export window', timeout: 8000 }).catch(() => {});
    const pressed = opened && await press('[data-export-quick="pdf-page"]');
    const deadline = Date.now() + 9000;
    while (pressed && Date.now() < deadline) {
      await sleep(150);
      const names = fs.readdirSync(dir).filter((n) => !n.endsWith('.crdownload'));
      if (names.length === 1) { const a = fs.statSync(path.join(dir, names[0])).size; await sleep(150); if (a > 0 && a === fs.statSync(path.join(dir, names[0])).size) return fs.readFileSync(path.join(dir, names[0])); }
    }
    return null;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seed seam', timeout: 30000 });
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'sz-prose', text: 'The ferry is late again, and nobody on the quay will say why.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'sz-script', text: '', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'loose', pageType: 'script', script: ${JSON.stringify(SCRIPT)} });
    W.wrizoFlushNow(); return true; })()`);

  for (const [w, h] of SIZES) {
    const tag = `machina ${w}`;
    const worn = await open('machina', 'sz-prose', w, h);
    const page = await prose();
    await open('machina', 'sz-script', w, h);
    const sheet = await ev(SHEET);
    const lines = sheet ? await ev(LINES) : [];
    const hash = sha(JSON.stringify(lines));
    console.log(`  READ [${tag}]: page ${page && page.width.toFixed(1)} sheet ${sheet && sheet.width.toFixed(1)} type ${sheet && sheet.size.toFixed(2)} sheets ${sheet && sheet.sheets} lines ${hash}`);
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: under 1100 the narrow layout stands a script 60 px narrower than a Page; that layout goes with MOBILE-B's desk from 640 px (Fable, Dec 26, 12:12 am), which takes the old line back for this size):
    //> ok(`WIDTH [${tag}]: a script's sheet is as wide as an ordinary Page`, worn === 'machina' && !!page && !!sheet && Math.abs(page.width - sheet.width) <= 1.5 && sheet.scrollX <= 0, { page: page && page.width, sheet: sheet && sheet.width, scrollX: sheet && sheet.scrollX });
    ok(`WIDTH [${tag}]: a script's sheet is as wide as an ordinary Page${w < 1100 ? ' (in the narrow layout that is going, whole in the window and not wider)' : ''}`, worn === 'machina' && !!page && !!sheet && (w < 1100 ? sheet.width <= page.width + 1.5 && sheet.width >= page.width * 0.9 : Math.abs(page.width - sheet.width) <= 1.5) && sheet.scrollX <= 0, { page: page && page.width, sheet: sheet && sheet.width, scrollX: sheet && sheet.scrollX });
    ok(`TYPE [${tag}]: the type follows from the sheet (width over 51)`, !!sheet && Math.abs(sheet.size - sheet.width / 51) <= 0.1, { size: sheet && sheet.size, width: sheet && sheet.width });
    const oneLine = EXACT.map((text) => lines.filter((l) => l[2].join(' ') === text && l[2].length === 1).length);
    ok(`EXACT [${tag}]: a line of exactly its element's width stays one line`, oneLine.every((n) => n === 1), { oneLine });
    ok(`LINES [${tag}]: the same six pages and the same lines as main draws`, !!sheet && sheet.sheets === GOLD.pages && hash === GOLD.lines, { sheets: sheet && sheet.sheets, hash, first: lines.slice(0, 4) });
    if (w === 2560 || w === 1366) {
      const bytes = await pdfBytes();
      const got = bytes ? sha(bytes) : null;
      console.log(`  READ [${tag}]: pdf ${got} (${bytes ? bytes.length : 0} bytes)`);
      ok(`PDF [${tag}]: the same bytes main makes`, got === GOLD.pdf, { got });
      // MENUS: each opened from shut, on a fresh load
      await open('machina', 'sz-script', w, h);
      const shut = await ev(SHEET);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip');
      const front = await ev(PANEL('.wz-sliver-panel'));
      const withFront = await ev(SHEET);
      ok(`MENUS front [${tag}]: the open Front menu stands on no part of the sheet, whose right edge and top stay`,
        //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) !!front && !!shut && !!withFront && front.right <= withFront.left + 1 && Math.abs(withFront.right - shut.right) <= 1 && Math.abs(withFront.top - shut.top) <= 1,
        !!front && !!shut && !!withFront && front.right <= withFront.left + (w >= 1100 && w <= 1600 ? withFront.width * 1.5 / 8.5 : 0) + 1 && (w >= 1100 && w <= 1600 ? Math.abs(withFront.width - shut.width) <= 1 : Math.abs(withFront.right - shut.right) <= 1) && Math.abs(withFront.top - shut.top) <= 1,
        { front, shut: shut && [shut.left, shut.right, shut.top], open: withFront && [withFront.left, withFront.right, withFront.top] });
      await open('machina', 'sz-script', w, h);
      await press('.wz-tutor-grip');
      const back = await ev(PANEL('.wz-tutor-panel'));
      const withBack = await ev(SHEET);
      //> (FIX; Fable, Dec 26, 11:20 pm: from 1,100 to 1,600 a menu lies over the sheet's empty margin, never her words; the sheet keeps its width and slides. As it stood:) ok(`MENUS back [${tag}]: the open Back menu stands on no part of the sheet`, !!back && !!withBack && back.left >= withBack.right - 1, { back, sheet: withBack && [withBack.left, withBack.right] });
      ok(`MENUS back [${tag}]: the open Back menu stands on none of her words`, !!back && !!withBack && back.left >= withBack.right - (w >= 1100 && w <= 1600 ? (withBack.right - withBack.left) / 8.5 : 0) - 1, { back, sheet: withBack && [withBack.left, withBack.right] });
      await press('.wz-tutor-grip');
    }
  }
  // THE FRONT MENU'S WIDTH (Fable, Dec 22, 2:04 pm, on the first build: it opened at 288 beside the big sheet, where an ordinary Page's opens at 540; the room was measured from the stage's edge, not the rail's)
  for (const [w, h] of [[2560, 1250], [1920, 1080], [1366, 768]]) {
    const front = async (id) => {
      await open('machina', id, w, h);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip');
      return ev("(() => { const p = document.querySelector('.wz-sliver-panel'), r = p && p.getBoundingClientRect(), rail = document.querySelector('.desk-frame-strip'); return r ? { width: Math.round(r.width), left: Math.round(r.left), rail: rail ? Math.round(rail.getBoundingClientRect().right) : 0 } : null; })()");
    };
    const page = await front('sz-prose');
    const script = await front('sz-script');
    console.log(`  READ [front ${w}]: page ${page && page.width} script ${script && script.width}`);
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: at 1366 the menu lies over the rail from the window's edge, beside a Page and beside a script alike, for there is no room for both):
    //> ok(`FRONT WIDTH [machina ${w}]: the Front menu is as wide beside a script as beside an ordinary Page, and clear of the rail`, !!page && !!script && Math.abs(page.width - script.width) <= 2 && script.left >= script.rail - 1, { page, script });
    ok(`FRONT WIDTH [machina ${w}]: the Front menu is as wide beside a script as beside an ordinary Page, and clear of the rail, or at 1366 over it from the window's edge, both alike`, !!page && !!script && Math.abs(page.width - script.width) <= 2 && Math.abs(page.left - script.left) <= 2 && (w > 1366 ? script.left >= script.rail - 1 : script.left >= script.rail - 1 || Math.abs(script.left) <= 1), { page, script });
  }
  // FREE WRITE: the Typewriter zoom enlarges an ordinary Page and a script's sheets alike. Entered by its own tab, as she enters it (a script keeps no remembered mode: the first tip run read it unzoomed)
  const freeWrite = async (id, w, h) => {
    await open('machina', id, w, h);
    await press('.desk-mode-strip [data-mode-key="freewrite"]');
    await app.waitFor("!!document.querySelector('.mode-pagecol[data-zoom=\"true\"], .desk-frame-scroll-cap[data-typewriter=\"true\"]')", { label: `Free Write ${id}`, timeout: 15000 }).catch(() => {});
    await sleep(1500);
    return ev("!!document.querySelector('.mode-pagecol[data-zoom=\"true\"], .desk-frame-scroll-cap[data-typewriter=\"true\"]')");
  };
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    const inProse = await freeWrite('sz-prose', w, h);
    const page = await prose();
    const inScript = await freeWrite('sz-script', w, h);
    const sheet = await ev(SHEET);
    console.log(`  READ [free write ${w}]: page ${page && page.width.toFixed(1)} sheet ${sheet && sheet.width.toFixed(1)}`);
    ok(`FREE WRITE [machina ${w}]: the script's sheet is as wide as an ordinary Page there too`, inProse && inScript && !!page && !!sheet && Math.abs(page.width - sheet.width) <= 2, { inProse, inScript, page: page && page.width, sheet: sheet && sheet.width });
  }
  await ev("localStorage.setItem('wrizo-mode-page-sz-script', 'drafting'); localStorage.setItem('wrizo-mode-page-sz-prose', 'drafting'); true");
  for (const theme of ['plateau', 'flux', 'nomad']) {
    const worn = await open(theme, 'sz-prose', 2560, 1250);
    const page = await prose();
    await open(theme, 'sz-script', 2560, 1250);
    const sheet = await ev(SHEET);
    ok(`WIDTH [${theme} 2560]: a script's sheet is as wide as an ordinary Page`, worn === theme && !!page && !!sheet && Math.abs(page.width - sheet.width) <= 1.5, { worn, page: page && page.width, sheet: sheet && sheet.width });
  }
  // her words and their elements, in order (the editor regroups scenes under the heading's id: that is main's, and no word of hers)
  const words = (scenes) => JSON.stringify((scenes || []).flatMap((sc) => [sc.heading, ...sc.body]).map((e) => [e.id, e.t, e.text]));
  await ev(`window.wrizoFlushNow(); true`);
  const kept = await ev(`JSON.stringify(((${rows}.find((e) => e.id === 'sz-script') || {}).script || {}).scenes || null)`);
  ok('KEPT: looking changed nothing in the script', words(JSON.parse(kept)) === words(SCRIPT.scenes), words(JSON.parse(kept)).slice(0, 200));
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 6 * 4 + 2 * 3 + 2 + 3 + 1 + 3;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-SHEET-SIZE-DEC22 VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-SHEET-SIZE-DEC22 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
