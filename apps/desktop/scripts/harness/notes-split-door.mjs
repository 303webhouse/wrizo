// A CHIP IS A DOOR BESIDE A PAGE TOO (Fable, Dec 10, 11:30 am: prove that leaving from the split brings her back whole, then make the chip a door there). Behind ?notes=1, Machina. Real pointer
// presses. Red first.
//
// "Whole" is the Page's route, its stage, its scroll, her caret and the words typed a moment before; the split open on the same Board; and that Board's zoom and place as she had them.
//
//   P0   premise: the Page scrolled, her caret in it, EDIT, the Board beside it zoomed and moved
//   D1   a press on a chip beside the Page opens that tag's view; no Board is written
//   D2   the view's Back, named for the Page, brings her back whole
//   D3   the split closed and opened again starts at home: nothing of the zoom or place is kept
//   D4   a press elsewhere on the Card selects it; she stays on the Page
//   D5   by keyboard, Enter on a chip is the same door, and the browser's own Back brings her back whole
//   D6   from the view, another tag's chip, then Back: still whole
//   D7   a Board reached from the view shows no Back of its own (that one is Full Screen's)
//   D8   she went somewhere else from the view: the Page opened later opens alone
//   D9   a screenplay: the same door, and Back gives her line, caret, scroll and the split
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.3, h: 0.1, z: 1 });
const LINES = Array.from({ length: 80 }, (_, i) => `Line ${i + 1} of the chapter, written long enough to fill the page and make it scroll.`);
const CARET = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s || !s.rangeCount || !ed.contains(s.focusNode)) return null; const r = document.createRange(); r.setStart(ed, 0); r.setEnd(s.focusNode, s.focusOffset); return r.toString().length; })()";
const PUT_CARET = `(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return false; ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n, hit = null;
  while ((n = w.nextNode())) { if (n.textContent.includes(' 40 of the')) { hit = n; break; } } if (!hit) return false;
  const at = hit.textContent.indexOf(' 40 of the'); const r = document.createRange(); r.setStart(hit, at); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`;
const PAGE = `(() => { const sc = document.querySelector('.mode-scroll'); const a = document.querySelector('.wz-split-asset'); const b = a && a.querySelector('[data-split-board]');
  return { hash: location.hash, edit: document.querySelector('.reorg-top [data-mode-key="revise"]')?.getAttribute('aria-selected') === 'true', top: sc ? Math.round(sc.scrollTop) : null,
    split: a ? a.getAttribute('data-split-asset') : null, view: b ? b.getAttribute('data-view') : null, scale: b ? b.getAttribute('data-scale') : null, pan: b ? b.getAttribute('data-pan') : null }; })()`;
const SCRIPT_PLACE = `(() => { const a = document.querySelector('.script-sheet .script-el-active'); const sc = document.querySelector('.desk-frame-scroll-cap'); if (!a || !sc) return null;
  const all = [...document.querySelectorAll('.script-sheet .script-el')]; const s = getSelection(); let caret = null;
  if (s && s.rangeCount && a.contains(s.focusNode)) { const r = document.createRange(); r.setStart(a, 0); r.setEnd(s.focusNode, s.focusOffset); caret = r.toString().length; }
  return { line: all.indexOf(a), caret, top: Math.round(sc.scrollTop) }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return r.width && r.height && hit && (b === hit || b.contains(hit)) ? { x, y } : null; })()`);
    const press = async (sel) => {
      const p = await at(sel);
      if (!p) return false;
      await app.mouseMove(p.x, p.y);
      await app.mouseDown(p.x, p.y);
      await app.mouseUp(p.x, p.y);
      await sleep(600);
      return true;
    };
    const viewTag = () => ev("document.querySelector('[data-tag-view]')?.dataset.tagView ?? null");
    const boards = () => ev("JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').map((e) => [e.id, e.boxes]))");
    const pageText = () => ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'd-page')?.text ?? '')");
    const open = async (id, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1&notes=1&arbor2=0#/page/${id}'); null`);
      await app.reload();
      await app.waitFor(`!!document.querySelector(${J(wait)}) && !!window.wrizoSplit && !document.querySelector('.wz-splash')`, { label: id, timeout: 20000 });
      await sleep(900);
    };
    const beside = async (pageId) => {
      await ev(`window.wrizoSplit.open(${J(pageId)}, { entryId: 'd-board' }); null`);
      await app.waitFor("!!document.querySelector('.wz-split-asset [data-split-box=\"c1\"] .wz-tag')", { label: 'the Board beside', timeout: 8000 });
      await sleep(900);
    };
    // zoom the split's Board once and drag its empty canvas, so there is a place to come back to
    const move = async () => {
      await press('.wz-split-asset [data-split-zoom="in"]');
      const p = await ev("(() => { const w = document.querySelector('.wz-split-asset [data-split-board-wrap]'); const r = w.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.bottom - 30; const hit = document.elementFromPoint(x, y); return hit && w.contains(hit) && !hit.closest('[data-split-box]') ? { x, y } : null; })()");
      if (!p) return;
      await app.mouseMove(p.x, p.y);
      await app.mouseDown(p.x, p.y);
      // down and right, so the tagged Card stays in view after the zoom
      for (let i = 1; i <= 4; i += 1) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + i * 20, y: p.y + i * 20, button: 'left', buttons: 1, pointerType: 'mouse' });
      await app.mouseUp(p.x + 80, p.y + 80);
      await sleep(500);
    };
    // the Page, written in: EDIT, her caret in line 40, scrolled down, the Board beside it
    const stand = async () => {
      await open('d-page', '.forward-only-editor');
      await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"revise\"]')?.click(); null");
      await sleep(900);
      await ev(PUT_CARET);
      await sleep(300);
      await ev("(() => { const s = document.querySelector('.mode-scroll'); if (s) s.scrollTop = Math.min(700, s.scrollHeight - s.clientHeight - 10); return null; })()");
      await sleep(500);
      await beside('d-page');
    };
    const stood = async () => ({ ...(await ev(PAGE)), caret: await ev(CARET) });
    const returned = async () => {
      await app.waitFor("location.hash === '#/page/d-page' && !!document.querySelector('.forward-only-editor')", { label: 'her page', timeout: 8000 }).catch(() => {});
      await sleep(1600);
      return stood();
    };
    const whole = (was, now) => was.caret > 2900 && was.caret < 3500 && now.hash === '#/page/d-page' && now.edit && now.split === 'd-board' && now.view === was.view && now.scale === was.scale && now.pan === was.pan
      && Math.abs(now.top - was.top) <= 2 && now.caret !== null && now.caret === was.caret;
    const CHIP = '.wz-split-asset [data-split-box="c1"] .wz-tag[data-tag="deep"]';

    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`(() => {
      const W = window;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, source: 'page', origin: 'loose', ...extra });
      page('d-board', 'The Drowned Kingdom', { pageType: 'board', boxes: ${J([card('c1', 'The Warden keeps the gate. #deep #warden', 0.05, 0.05), card('c2', 'plain words', 0.55, 0.05)])} });
      page('d-other', 'Research', { pageType: 'board', boxes: ${J([card('r1', 'tides #deep', 0.05, 0.05)])} });
      page('d-page', ${J(['Chapter one.', ...LINES].join('\n'))});
      const el = (id, t, text) => ({ id, t, text });
      const scenes = Array.from({ length: 14 }, (_, i) => ({ id: 's' + i, heading: el('s' + i, 'scene', 'INT. ROOM ' + (i + 1) + ' - DAY'), body: [el('a' + i, 'action', 'She waits by the window and counts the boats as they come in, one after another.'), el('c' + i, 'character', 'MARA'), el('d' + i, 'dialogue', 'Not yet.')] }));
      page('d-script', scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).join('\\n\\n'), { pageType: 'script' });
      W.wrizoPatchEntry('d-script', { script: { v: 1, scenes } });
      W.wrizoFlushNow();
      return null;
    })()`);

    await stand();
    await app.cdp('Input.insertText', { text: 'Z' });
    await sleep(900);
    await move();
    const was = await stood();
    ok('P0 the Page is scrolled with her caret in it, in EDIT, and the Board beside it is zoomed and moved', was.edit && was.top > 100 && was.caret > 0 && was.split === 'd-board' && was.scale !== '1' && was.pan !== '0,0', was);

    const before = await boards();
    const door = await ev(`document.querySelector(${J(CHIP)})?.getAttribute('role') ?? null`);
    const hit = await press(CHIP);
    await sleep(900);
    const opened = await viewTag();
    ok('D1 a press on a chip beside the Page opens that tag\'s view; no Board is written', door === 'link' && hit && opened === 'deep' && (await boards()) === before, { door, hit, opened });

    const backWord = await ev("document.querySelector('[data-view-back]')?.textContent.trim() ?? null");
    await press('[data-view-back]');
    const now = await returned();
    ok('D2 the view\'s Back brings her back whole: stage, scroll, caret, the words she typed, the split, and the Board\'s zoom and place',
      /Chapter one/.test(backWord ?? '') && whole(was, now) && /LineZ 40 /.test(await pageText()), { backWord, was, now });

    await press('.wz-split-asset [data-split-close]');
    await beside('d-page');
    const home = await ev(PAGE);
    ok('D3 the split closed and opened again starts at home', home.split === 'd-board' && home.scale === '1' && home.pan === '0,0', home);

    await press('.wz-split-asset [data-split-box="c1"] .board-text');
    const elsewhere = await ev("({ hash: location.hash, selected: document.querySelector('.wz-split-asset [data-split-box=\"c1\"]')?.dataset.selected ?? null })");
    ok('D4 a press elsewhere on the Card selects it; she stays on the Page', elsewhere.hash === '#/page/d-page' && elsewhere.selected === 'true', elsewhere);

    await stand();
    await move();
    const was5 = await stood();
    const focused = await ev(`(() => { const c = document.querySelector(${J(CHIP)}); if (!c) return false; c.focus(); return document.activeElement === c; })()`);
    await app.key('Enter');
    await sleep(1200);
    const view5 = await viewTag();
    await ev('history.back(); null');
    const now5 = await returned();
    ok('D5 Enter on a chip is the same door, and the browser\'s own Back brings her back whole', focused && view5 === 'deep' && whole(was5, now5), { focused, view5, was5, now5 });

    await stand();
    await move();
    const was6 = await stood();
    await press(CHIP);
    await sleep(900);
    const next = await press('[data-view-card="c1"] .wz-tag[data-tag="warden"]');
    await sleep(900);
    const view6 = await viewTag();
    await press('[data-view-back]');
    const now6 = await returned();
    ok('D6 from the view, another tag\'s chip, then Back: still whole', next && view6 === 'warden' && whole(was6, now6), { next, view6, was6, now6 });

    await press(CHIP);
    await sleep(900);
    const away = await viewTag();
    await ev("location.hash = '#/page/d-board'; null");
    await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.reorg-top[data-reorg-top=\"board\"]')", { label: 'the Board', timeout: 8000 }).catch(() => {});
    await sleep(900);
    const noBack = await ev("({ top: !!document.querySelector('.reorg-top[data-reorg-top=\"board\"]'), back: !!document.querySelector('[data-top-back]') })");
    ok('D7 a Board reached from the view shows no Back of its own', away === 'deep' && noBack.top && !noBack.back, { away, noBack });

    await ev("location.hash = '#/page/d-page'; null");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page again', timeout: 8000 }).catch(() => {});
    await sleep(1200);
    const alone = await ev(PAGE);
    ok('D8 she went somewhere else from the view: the Page opened later opens alone', away === 'deep' && alone.hash === '#/page/d-page' && alone.split === null, alone);

    await open('d-script', '.script-sheet .script-el');
    await ev("(() => { document.querySelectorAll('.script-sheet .script-el')[41].scrollIntoView({ block: 'center' }); return null; })()");
    await sleep(300);
    await press('.script-sheet .script-el[data-doc-index="41"]');
    await ev("(() => { const a = document.querySelector('.script-sheet .script-el-active'); if (!a) return null; a.focus(); const r = document.createRange(); r.setStart(a.firstChild, 6); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
    await sleep(300);
    await app.cdp('Input.insertText', { text: 'x' });   // a screenplay notes her caret from her own keys, never from a caret put by script
    await sleep(2600);
    await beside('d-script');
    const stood9 = await ev(SCRIPT_PLACE);
    await press(CHIP);
    await sleep(900);
    const view9 = await viewTag();
    await press('[data-view-back]');
    await app.waitFor("location.hash === '#/page/d-script' && !!document.querySelector('.script-sheet .script-el')", { label: 'her script', timeout: 8000 }).catch(() => {});
    await sleep(1800);
    const ret9 = await ev(SCRIPT_PLACE);
    const side9 = (await ev(PAGE)).split;
    ok('D9 a screenplay: the same door, and Back gives her line, caret, scroll and the split',
      view9 === 'deep' && !!stood9 && stood9.line === 41 && stood9.caret === 7 && stood9.top > 100 && !!ret9 && ret9.line === stood9.line && ret9.caret === stood9.caret && ret9.caret !== null && Math.abs(ret9.top - stood9.top) <= 2 && side9 === 'd-board', { view9, stood9, ret9, side9 });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-SPLIT-DOOR VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
