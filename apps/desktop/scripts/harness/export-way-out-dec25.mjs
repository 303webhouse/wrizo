// THE WAY OUT (EXPORT; Fable, Dec 25, 12:44 am, piece L). Machina at 2560 x 1250, the frames first.
//   W1  Export stands in the top row between New Note and Search, "Download Word or PDF"; it opens the window and her caret comes back
//   W2  Publish says first "Nothing is posted. This is how it will look.", has no Copy buttons, and Back and Export share a line, Export at the right
//   W3  This Project: her Project's Pages in their order, the screenplay left out with its reason; the head counts Pages and words
//   W4  the file from This Project holds every ticked Page's words in order under each Page's name, and no line of the screenplay
//   W5  an unticked Page stays out of the file and of Copy Text
//   W6  a screenplay's Publish opens the window at once, saying the same first line, with the two Copies; the small box is gone
//   W7  a screenplay's top Export says "Download PDF or Final Draft"
//   W8  a Page in no Project is offered no This Project
//   W9  a Board with Sheets has Export on its row and it opens the window; a Board with none has no Export
//   W10 one tick everywhere: Publish's ticks and the window's are the same tick (in Machina the colour of "on"); W11 asks it of the other looks too
//   W11 at 1920 x 970 and 1366 x 768, and in Arbor and Flux: the icon stands clear on the row, Publish's two ways on share a line, This Project stands whole
//   W12 with Rail Names on, New Note, Export and Search each wear their word (Note, Export, Search) on a Page and a Board, on one line, the bar no taller and the page where it was; off, icons alone
//   W0  every page opened and every control was reached
// Run: node scripts/harness/export-way-out-dec25.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it): Export is asked by its own key, Ctrl + Shift + E, where the top row's button was pressed
const byExportKey = async (app, wait = 1500) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'E', code: 'KeyE', windowsVirtualKeyCode: 69, nativeVirtualKeyCode: 69, modifiers: 10 }); await new Promise((r) => setTimeout(r, wait)); return app.evalJs("!!document.querySelector('[data-export-window]')"); };

const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12', 'W0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const LINE = 'Nothing is posted. This is how it will look.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk }); await sleep(500); };
  const escape = () => stroke('Escape', 'Escape', 27);
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const textOf = (sel) => ev(`document.querySelector(${J(sel)})?.textContent.replace(/\\s+/g, ' ').trim() ?? null`);
  const download = async (act) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wo-'));
    await app.enableDownloads(dir);
    await act();
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      await sleep(100);
      const names = fs.readdirSync(dir).filter((x) => !x.endsWith('.crdownload'));
      if (names.length === 1) {
        const size = fs.statSync(path.join(dir, names[0])).size;
        await sleep(80);
        if (size > 0 && size === fs.statSync(path.join(dir, names[0])).size) return { name: names[0], buf: fs.readFileSync(path.join(dir, names[0])) };
      }
    }
    return { name: null, buf: null };
  };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async (page = 'boat', { theme = 'machina', width = 2560, height = 1250 } = {}) => {
    const tag = `${Date.now().toString(36)}${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await fresh();
    const ids = Object.fromEntries(['boat', 'water', 'wall', 'tide', 'act', 'solo', 'loose', 'story', 'plain'].map((k) => [k, `wo-${tag}-${k}`]));
    await ev(`(() => { const W = window, ids = ${J(ids)};
      const born = (id, text, extra, k) => W.wrizoCreateJournalPage({ id, text, source: 'page', createdAt: '2026-04-01T00:00:0' + k + '.000Z', ...extra });
      const drawer = W.wrizoCreateDrawer('The Salt Road');
      const loose = W.wrizoParts.autoSet(drawer.id);   // the Project's own set for loose Pages, made first: the app's own function
      const boat = W.wrizoCreateProject('The Ninth Boat'); W.wrizoSetProjectDrawer(boat.id, drawer.id);
      const tide = W.wrizoCreateProject('Low Tide'); W.wrizoSetProjectDrawer(tide.id, drawer.id);
      const play = W.wrizoCreateBinder('Harbour Scenes', 'screenplay', drawer.id);
      const section = (id, p, name, order, text, k) => { born(id, text, { origin: 'project', projectId: p.id, orderIndex: order }, k); W.wrizoPatchEntry(id, { pageSettings: { name, level: 0 } }); };
      section(ids.boat, boat, 'Low Water', 1, 'The water had been in the kitchen before it was in the street.\\n\\nMaren counted the boats twice and got nine both times.', 1);
      section(ids.water, boat, 'The Second Count', 2, 'By noon the harbour master had a different number.', 2);
      section(ids.wall, boat, 'The Wall', 3, 'The wall held until the ninth boat came home.', 3);
      section(ids.tide, tide, 'Low Tide', 1, 'The flats went out to the edge of sight, and the girl went with them.', 4);
      born(ids.act, 'EXT. CORROW QUAY - DAWN\\n\\nNine.', { pageType: 'script', origin: 'project', projectId: play.id, orderIndex: 1 }, 5);
      W.wrizoPatchEntry(ids.act, { script: { v: 1, scenes: [{ id: ids.act + 'h', heading: { id: ids.act + 'h', t: 'scene', text: 'EXT. CORROW QUAY - DAWN' }, body: [{ id: ids.act + 'a', t: 'action', text: 'The tide is out further than anyone can remember.' }] }] } });
      born(ids.solo, 'A line that lives in no Project.', { origin: 'loose' }, 6);
      born(ids.loose, 'Nobody in Corrow agreed on what the ninth boat had carried home that winter.\\n\\nSome said salt.', { origin: 'project', projectId: loose.id, orderIndex: 1 }, 7);   // a loose Page of the Project: no name of its own
      const sheet = (i) => ({ id: 's' + i, kind: 'ink', sheet: 'frame', x: 0.1, y: 0.05 + i * 0.25, w: 0.3, h: 0.169, z: i, groupId: 'g' + i, seq: i, strokes: [{ points: [{ x: 0.1, y: 0.2, p: 0.5 }, { x: 0.9, y: 0.4, p: 0.5 }] }] });
      born(ids.story, 'Storyboard', { pageType: 'board', origin: 'project', projectId: boat.id, orderIndex: 4, boxes: [sheet(1), sheet(2)] }, 8);
      born(ids.plain, 'Loose ends', { pageType: 'board', origin: 'project', projectId: boat.id, orderIndex: 5, boxes: [{ id: 'p1', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text: 'No Sheet here' }] }, 9);
      W.wrizoFlushNow();
      return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[page]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[page]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !document.querySelector('.wz-splash') && (!!document.querySelector('.forward-only-editor') || !!document.querySelector('.script-sheet .script-el'))", 'the page', 60000))) shut.push(page);
    await ev("window.machina2Clock?.('23:00'); document.documentElement.setAttribute('data-room', 'dark'); null");
    await sleep(1200);
    return ids;
  };
  // a ticked box as it is drawn: a native tick by its colour, a drawn one by its fill, edge and mark
  const tickColour = (sel) => ev(`(() => { const i = [...document.querySelectorAll(${J(sel)})].find((x) => x.checked); if (!i) return null; const c = getComputedStyle(i); return c.appearance === 'none' ? JSON.stringify([c.backgroundColor, c.borderTopColor, c.borderTopLeftRadius, getComputedStyle(i, '::after').borderRightColor]) : c.accentColor; })()`);
  const boxes = (sels) => ev(`(${J(sels)}).map((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null; })`);
  const footLine = () => ev("(() => { const v = document.querySelector('[data-reorg-pub]'); if (!v) return null; const out = v.querySelector('[data-pub-window]')?.getBoundingClientRect(), back = v.querySelector('[data-pub-back]')?.getBoundingClientRect(), none = v.querySelector('[data-pub-none]')?.getBoundingClientRect(); return out && back ? { line: Math.abs(out.top - back.top) < 4, apart: out.left > back.right, right: none ? Math.abs(out.right - none.right) < 4 : true } : null; })()");
  const isOpen = () => ev("!!document.querySelector('[data-export-window]')");
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> const openFromTop = async () => { await press('[data-top-export]', 900); await until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000); };
  const openFromTop = async () => { await byExportKey(app, 900); await until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000); };
  const choose = (w, wait = 700) => press(`[data-export-way="${w}"] .wz-export-pick`, wait);

  // ---- W1, the top row and the caret ----
  let ids = await open('boat');
  const top = await ev(`(() => { const x = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().left) : null; };
    return { notes: x('.reorg-top [data-top-notes]'), out: x('.reorg-top [data-top-export]'), search: x('.reorg-top [data-top-search]'), tip: document.querySelector('[data-top-export]')?.getAttribute('title') ?? null, named: document.querySelector('[data-top-export]')?.getAttribute('aria-label') ?? null }; })()`);
  await frame('L-1-top-row-machina-2560');
  const caretAt = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!e || document.activeElement !== e || !s.rangeCount) return null; const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; })()");
  await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(); const r = document.createRange(); r.setStart(t, 9); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  await sleep(400);
  const c0 = await caretAt();
  await openFromTop();
  await escape();
  const c1 = await caretAt();
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> ok('W1 Export stands between New Note and Search, says what it downloads, opens the window, and her caret comes back',
  ok('W1 the top row holds no New Note, Export or Search; Ctrl + Shift + E opens the window, and her caret comes back',
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
    //> !!top && top.notes !== null && top.out !== null && top.search !== null && top.notes < top.out && top.out < top.search && top.tip === 'Download Word or PDF' && top.named === top.tip && c0 === 9 && c1 === 9,
    !!top && top.notes === null && top.out === null && top.search === null && c0 === 9 && c1 === 9,
    { top, c0, c1 });

  // ---- W2, Publish ----
  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
  await until("!!document.querySelector('[data-reorg-pub]')", 'the Publish view', 10000);
  const pub = await ev("(() => { const v = document.querySelector('[data-reorg-pub]'); if (!v) return null; const out = v.querySelector('[data-pub-window]'), back = v.querySelector('[data-pub-back]'); return { first: v.querySelector('.reorg-pub-label')?.textContent.trim() ?? null, copies: v.querySelectorAll('[data-pub-copy]').length, out: !!out, back: !!back, row: !!out && !!back && Math.abs(out.getBoundingClientRect().top - back.getBoundingClientRect().top) < 4 }; })()");
  const line = await footLine();
  await frame('L-2-publish-machina-2560');
  ok('W2 Publish says first that nothing is posted, keeps Export on the row with Back to Writing, and has no Copy buttons',
    !!pub && pub.first === LINE && pub.copies === 0 && pub.out && pub.back && !!line && line.line && line.apart && line.right, { pub, line });
  const pubTick = await tickColour('[data-reorg-pub] .reorg-pub-tick input');
  await press('[data-pub-back]', 600);

  // ---- W3, This Project ----
  ids = await open('boat');
  await openFromTop();
  const picks = await ev("[...document.querySelectorAll('[data-export-scope-pick]')].map((b) => [b.getAttribute('data-export-scope-pick'), b.textContent.trim()])");
  await press('[data-export-scope-pick="project"]', 900);
  await until("!!document.querySelector('[data-export-project] [data-export-page]')", 'her Pages', 10000);
  await sleep(600);
  const pages = await ev("[...document.querySelectorAll('[data-export-page]')].map((li) => ({ name: li.querySelector('.wz-export-rowname')?.textContent.trim(), on: li.querySelector('input').checked, off: li.querySelector('input').disabled, note: (li.querySelector('.wz-export-left, .wz-export-board-count')?.textContent ?? '').trim() }))");
  const head = await textOf('[data-export-window] [data-export-sum]');
  await choose('pdf');
  await until("!!document.querySelector('.wz-export-preview svg[data-export-sheet=\"pdf\"]')", 'the preview', 10000);
  await frame('L-3-export-this-project-machina-2560');
  await choose('docx');
  await sleep(600);
  await frame('L-3b-export-this-project-word-machina-2560');
  const winTick = await tickColour('[data-export-project] .wz-export-world input:not([disabled])');
  const on = await ev("(() => { const p = document.createElement('i'); p.style.color = 'var(--choice)'; document.querySelector('[data-export-window]').appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; })()");
  ok('W10 one tick everywhere: Publish\'s ticks and the window\'s are one tick, in Machina the app\'s colour for "on"', !!pubTick && pubTick === winTick && winTick === on, { pubTick, winTick, on });
  ok('W3 This Project lists her Pages in order, the screenplay left out with its reason, and the head counts Pages and words',
    J(picks.map((p) => p[0])) === J(['page', 'project']) && picks[1][1] === 'This Project' && pages.length === 4 && J(pages.map((p) => p.name)) === J(['Nobody in Corrow agreed on what the ninth boat had carried home that winter.', 'The Ninth Boat', 'Low Tide', 'Harbour Scenes'])
    && pages[0].on && pages[1].on && pages[2].on && !pages[3].on && pages[3].off && pages[1].note === '3 Sections' && /Screenplay/.test(pages[3].note) && /^3 Pages · [\d,]+ Words$/.test(head || ''),
    { picks, pages, head });

  // ---- W4, the file ----
  await choose('md', 500);
  const md = await download(() => press('[data-export-go]', 300));
  const mdText = md.buf?.toString('utf8') ?? '';
  const where = (s) => mdText.indexOf(s);
  await choose('docx', 500);
  const word = await download(() => press('[data-export-go]', 300));
  ok('W4 the file holds every ticked Page under its name once, in order, a Page with no name under the start of its first line, and no line of the screenplay',
    md.name === 'The Salt Road.md' && /^# The Salt Road\n/.test(mdText) && where('## Nobody in Corrow agreed on what the ninth boat had carried…') > 0 && where('Some said salt.') > where('carried home that winter.')
    && where('## The Ninth Boat') > where('Some said salt.') && where('### Low Water') > where('## The Ninth Boat') && where('got nine both times') > where('### Low Water')
    && where('### The Wall') > where('### The Second Count') && where('## Low Tide') > where('ninth boat came home') && where('went with them') > where('## Low Tide') && where('### Low Tide') < 0
    && where('further than anyone') < 0 && word.name === 'The Salt Road.docx' && (word.buf?.length ?? 0) > 1000,
    { md: md.name, text: mdText.slice(0, 600), word: word.name });

  // ---- W5, a Page unticked ----
  await ev("[...document.querySelectorAll('[data-export-page]')].find((li) => li.textContent.startsWith('The Ninth Boat'))?.querySelector('input').setAttribute('data-wo-untick', ''); null");
  await press('[data-wo-untick]', 300);
  await choose('md', 500);
  const less = await download(() => press('[data-export-go]', 300));
  const lessText = less.buf?.toString('utf8') ?? '';
  await ev("window.__wzLastCopy = null; null");
  await press('[data-export-copy="text"]', 500);
  const copiedText = (await ev('window.__wzLastCopy')) || '';
  ok('W5 an unticked Page stays out of the file and of Copy Text',
    lessText.includes('went with them') && !lessText.includes('got nine both times') && copiedText.includes('went with them') && !copiedText.includes('got nine both times'),
    { less: lessText.slice(0, 300), copied: copiedText.slice(0, 300) });
  await escape();

  // ---- W6 and W7, a screenplay ----
  ids = await open('act');
  const tipScript = await ev("document.querySelector('[data-top-export]')?.getAttribute('title') ?? null");
  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
  await until("!!document.querySelector('[data-export-window]')", 'the window from Publish', 10000);
  await sleep(600);
  const sp = await ev("(() => { const w = document.querySelector('[data-export-window]'); const f = w?.querySelector('[data-export-first]'), h = w?.querySelector('.wz-export-ways h3'); return { box: !!document.querySelector('.sprint-modal'), first: f?.textContent.trim() ?? null, lined: !!f && !!h && Math.abs(f.getBoundingClientRect().left + parseFloat(getComputedStyle(f).paddingLeft) - h.getBoundingClientRect().left) < 2, copies: w?.querySelectorAll('[data-export-copy]').length ?? 0 }; })()");
  await frame('L-4-script-publish-machina-2560');
  ok('W6 a screenplay\'s Publish opens the window at once, saying first that nothing is posted, in line with the ways out, with the two Copies', !!sp && !sp.box && sp.first === LINE && sp.lined && sp.copies === 2, sp);
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> ok('W7 a screenplay\'s Export says what it downloads', tipScript === 'Download PDF or Final Draft', { tipScript });
  await escape();
  await openFromTop();
  const scriptWays = await ev("[...document.querySelectorAll('[data-export-window] [data-export-way]')].map((e) => e.getAttribute('data-export-way'))");
  ok('W7 a screenplay\'s Export, asked by its key, offers a PDF and Final Draft', scriptWays.some((w) => w.startsWith('pdf')) && scriptWays.includes('fdx'), { tipScript, scriptWays });
  await escape();

  // ---- W8, a Page in no Project ----
  ids = await open('solo');
  await openFromTop();
  const alone = await ev("({ scope: document.querySelectorAll('[data-export-scope-pick=\"project\"]').length })");
  ok('W8 a Page in no Project is offered no This Project', alone.scope === 0, alone);
  await escape();

  // ---- W9, a Board ----
  ids = await open('boat');
  await ev(`history.replaceState(null, '', '/?reorg=1#/page/${ids.story}'); null`);
  await fresh();
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> if (!(await until("!!document.querySelector('.reorg-top [data-top-search]') && !!document.querySelector('.board-sheet-canvas')", 'the Board with Sheets', 45000))) shut.push('story');
  if (!(await until("!!document.querySelector('.reorg-top') && !!document.querySelector('.board-sheet-canvas')", 'the Board with Sheets', 45000))) shut.push('story');
  await sleep(800);
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> const sheetsDoor = await ev("document.querySelector('[data-top-export]')?.getAttribute('title') ?? null");
  await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(600);
  const sheetsDoor = await ev("!!document.querySelector('[data-board-export-door]')");
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> await openFromTop();
  await press('[data-board-export-door]', 900); await until("!!document.querySelector('[data-export-window]')", 'the window from the Board', 10000);
  const boardWin = await isOpen();
  await frame('L-5-board-export-machina-2560');
  await escape();
  await ev(`location.hash = '#/page/${ids.plain}'; null`);
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> if (!(await until("!!document.querySelector('.board-box[data-box-id=\"p1\"]') && !!document.querySelector('.reorg-top [data-top-search]')", 'the Board with no Sheet', 45000))) shut.push('plain');
  if (!(await until("!!document.querySelector('.board-box[data-box-id=\"p1\"]') && !!document.querySelector('.reorg-top')", 'the Board with no Sheet', 45000))) shut.push('plain');
  await sleep(800);
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> const bare = await ev("!!document.querySelector('[data-top-export]')");
  await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(600);
  const bare = await ev("!!document.querySelector('[data-board-export-door]')");
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> ok('W9 a Board with Sheets has Export on its row and it opens the window; a Board with none has no Export', sheetsDoor === 'Download Word or PDF' && boardWin && !bare, { sheetsDoor, boardWin, bare });
  ok('W9 a Board with Sheets has Export under More and it opens the window; a Board with none has no Export', sheetsDoor === true && boardWin && !bare, { sheetsDoor, boardWin, bare });

  // ---- W11, the smaller screens and the other looks ----
  const seen = [];
  for (const [look, theme, width, height] of [['machina-1920', 'machina', 1920, 970], ['machina-1366', 'machina', 1366, 768], ['arbor-2560', 'plateau', 2560, 1250], ['flux-2560', 'flux', 2560, 1250]]) {
    await open('boat', { theme, width, height });
    const row = await boxes(['.reorg-top [data-top-notes]', '.reorg-top [data-top-export]', '.reorg-top [data-top-search]']);
    await frame(`L-1-top-row-${look}`);
    await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
    if (!(await until("!!document.querySelector('[data-reorg-pub] [data-pub-window]')", 'Publish', 10000))) shut.push(`${look} publish`);
    await sleep(500);
    const foot = await footLine();
    const tickA = await tickColour('[data-reorg-pub] .reorg-pub-tick input');
    await frame(`L-2-publish-${look}`);
    await press('[data-pub-back]', 600);
    await openFromTop();
    await press('[data-export-scope-pick="project"]', 900);
    await until("!!document.querySelector('[data-export-project] [data-export-page]')", 'her Pages', 10000);
    await choose('pdf', 500);
    await until("!!document.querySelector('.wz-export-preview svg[data-export-sheet=\"pdf\"]')", 'the preview', 10000);
    await sleep(500);
    const win = await ev("(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const r = w.getBoundingClientRect(); const cols = [...w.querySelectorAll('.wz-export-cols > section')].map((s) => { const b = s.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), s.scrollWidth > s.clientWidth + 1]; }); return { inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, cols, go: !!w.querySelector('[data-export-go]') && w.querySelector('[data-export-go]').getBoundingClientRect().bottom <= r.bottom }; })()");
    const tickB = await tickColour('[data-export-project] .wz-export-world input:not([disabled])');
    await frame(`L-3-export-this-project-${look}`);
    await escape();
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
    //> const clear = !!row && row.every(Boolean) && row[0][2] <= row[1][0] && row[1][2] <= row[2][0] && row[2][2] <= width;
    const clear = !!row && row.every((b) => b === null);
    const whole = !!win && win.inside && win.go && win.cols.length === 3 && win.cols.every((c, i) => !c[2] && (i === 0 || c[0] >= win.cols[i - 1][1] - 1));
    seen.push({ look, clear, foot: !!foot && foot.line && foot.apart && foot.right, whole, tick: !!tickA && tickA === tickB, ticks: [tickA, tickB], row, win });
  }
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> ok('W11 at 1920 x 970 and 1366 x 768 and in Arbor and Flux the icon stands clear, Publish\'s two ways on share a line, This Project stands whole, and the ticks match', seen.length === 4 && seen.every((x) => x.clear && x.foot && x.whole && x.tick), seen);
  ok('W11 at 1920 x 970 and 1366 x 768 and in Arbor and Flux the top row holds none of the three, Publish\'s two ways on share a line, This Project stands whole, and the ticks match', seen.length === 4 && seen.every((x) => x.clear && x.foot && x.whole && x.tick), seen);

  // ---- W12, Rail Names (Fable, Dec 25, 1:43 am) ----
  const words = () => ev("(() => ['[data-top-notes]', '[data-top-export]', '[data-top-search]'].map((s) => { const b = document.querySelector('.reorg-top ' + s); if (!b || !b.getBoundingClientRect().width) return null; const r = b.getBoundingClientRect(), w = b.querySelector('.reorg-top-word'), wr = w ? w.getBoundingClientRect() : null; return { word: w ? w.textContent : '', whole: !w || (wr.width > 0 && wr.left >= r.left - 1 && wr.right <= r.right + 1 && w.scrollWidth <= w.clientWidth + 1), icon: !!b.querySelector('svg'), at: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.height)], said: b.getAttribute('aria-label') || '' }; }))()");
  const barAt = () => ev("(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return b.width ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null; }; return { bar: r('.reorg-top'), page: r('.mode-page'), names: r('.reorg-top-names'), right: r('.reorg-top-right'), wide: document.documentElement.scrollWidth <= innerWidth }; })()");
  const rename = async (on) => { await ev(`window.wrizoPrefs.set('railNames', { on: ${on} }); null`); await sleep(900); };
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> const worded = (w, b) => !!w && w.every(Boolean) && J(w.map((x) => x.word)) === J(['Note', 'Export', 'Search']) && w.every((x) => x.whole && x.icon && x.said.includes(x.word)) && w[0].at[2] <= w[1].at[0] && w[1].at[2] <= w[2].at[0] && !!b && b.wide && (!b.right || w[0].at[0] >= b.right[2] - 1) && (!b.names || !b.right || b.names[2] <= b.right[0] + 1);
  const worded = (w) => !!w && w.every((x) => x === null);
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> const railSearch = () => ev("(() => { const b = document.querySelector('.wz-reorg-rail [data-rail-search]'); if (!b) return null; const l = b.querySelector('.wz-strip-label'), seen = !!l && l.getBoundingClientRect().width > 4 && getComputedStyle(l).visibility !== 'hidden' && getComputedStyle(l).display !== 'none'; return { word: seen ? l.textContent.trim() : '', said: b.getAttribute('aria-label') }; })()");
  const railSearch = () => ev("(() => { const b = document.querySelector('.wz-reorg-rail [data-category=reorg-docs]'); if (!b) return null; const l = b.querySelector('.wz-strip-label'), seen = !!l && l.getBoundingClientRect().width > 4 && getComputedStyle(l).visibility !== 'hidden' && getComputedStyle(l).display !== 'none'; return { word: seen ? l.textContent.trim() : '', said: l ? l.textContent.trim() : '' }; })()");
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> const bare2 = (w) => !!w && w.every(Boolean) && w.every((x) => x.word === '' && x.icon);
  const bare2 = (w) => !!w && w.every((x) => x === null);
  const named = [];
  try {
    for (const [look, theme, width, height] of [['machina-2560', 'machina', 2560, 1250], ['machina-1366', 'machina', 1366, 768], ['arbor-1366', 'plateau', 1366, 768], ['flux-1366', 'flux', 1366, 768]]) {
      await open('boat', { theme, width, height });
      await rename(false);
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
      //> const off = await words(), was = await barAt();
      const off = await words(), was = await barAt();
      const offRail = await railSearch();
      await rename(true);
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
      //> const on = await words(), now = await barAt();
      const on = await words(), now = await barAt();
      const onRail = await railSearch();
      await frame(`L-6-top-words-${look}`);
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
      //> const still = !!was && !!now && was.bar[1] === now.bar[1] && was.bar[3] === now.bar[3] && !!was.page && !!now.page && was.page[1] === now.page[1] && was.page[3] === now.page[3] && off.every(Boolean) && on.every(Boolean) && off.every((x, i) => x.at[3] === on[i].at[3]);
      const still = !!was && !!now && was.bar[1] === now.bar[1] && was.bar[3] === now.bar[3] && !!was.page && !!now.page && was.page[1] === now.page[1] && was.page[3] === now.page[3];
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
      //> named.push({ look, off: bare2(off), on: worded(on, now), still, row: on, was, now });
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> named.push({ look, off: bare2(off) && !!offRail && offRail.word === '' && offRail.said === 'Search', on: worded(on, now) && !!onRail && onRail.word === 'Search', still, offRail, onRail, was, now });
      named.push({ look, off: bare2(off) && !!offRail && offRail.word === '' && offRail.said !== '', on: worded(on, now) && !!onRail && onRail.word === onRail.said, still, offRail, onRail, was, now });
    }
    // a Board's row, which holds its views too, at the laptop's size
    const ids2 = await open('boat', { width: 1366, height: 768 });
    await rename(true);
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${ids2.story}'); null`);
    await fresh();
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
    //> if (!(await until("!!document.querySelector('.reorg-top [data-top-search]') && !!document.querySelector('.board-sheet-canvas')", 'the Board again', 45000))) shut.push('story 1366');
    if (!(await until("!!document.querySelector('.reorg-top') && !!document.querySelector('.board-sheet-canvas')", 'the Board again', 45000))) shut.push('story 1366');
    await sleep(900);
    const onBoard = await words(), boardBar = await barAt();
    await frame('L-6-board-words-machina-1366');
    named.push({ look: 'board-1366', off: true, on: worded(onBoard, boardBar), still: true, row: onBoard, now: boardBar });
    await rename(false);
    named.push({ look: 'board-off', off: bare2(await words()), on: true, still: true });
  } finally { await rename(false); }
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the views' alone; Export is asked by its key, by Publish, or under a Board's More). The old line, verbatim:
  //> ok('W12 with Rail Names on, New Note, Export and Search each wear their word beside the icon, on one line, the bar and the page where they were; off, icons alone', named.length === 6 && named.every((x) => x.off && x.on && x.still), named);
  ok('W12 with Rail Names on, the rail\'s Search wears its word and none of New Note, Export or Search stands in the top row, the bar and the page where they were; off, the icon alone', named.length === 6 && named.every((x) => x.off && x.on && x.still), named);

  ok('W0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 10), shut });
}, { label: 'export-way-out' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1600)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nEXPORT-WAY-OUT VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WAY-OUT VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
