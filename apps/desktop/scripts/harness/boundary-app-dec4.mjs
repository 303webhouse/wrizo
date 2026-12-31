// THE HEADER, THE POP-UPS AND EVERYTHING ELSE UNDER THE BOUNDARY (Fable, Dec 3, 11:49 pm: "POLISH's plan: go, all four"). The page area and the menus are boundary-dec3's.
// The test switch window.wrizoBreak(part) makes one part throw while it draws. Read live on the redesign as it ships, every press a real pointer.
//
//   H   the header's corner and the old side rail: the line and "Your Pages" in their own place; the Page stands, the same element, where it was, and the line lies over NO control (the first
//       pictures: the header's line lay over Publish, Boards and Search, and a check of the line alone passed it). Where the old rail draws nothing (a framed page) its fault shows nothing.
//   N   a pop-up or notice: one small line at the foot with "Close"; the Page stands; Close takes the line away
//   G   with the fault still on, Close puts the line away and it does not come back at her
//   D   decoration: nothing on the screen, the Page stands, and the error is still written to the console
//   A   anything else: the whole window shows the line and "Reload", never blank; words typed a moment before are stored; Reload brings the app back
//   X   a real delete dialog and a real right-click menu that break: Close deletes nothing, and the next ask works
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/boundary-app-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const HEAD = 'This part could not be drawn.';
const SAVED = 'This part could not be drawn. Your words are saved.';
const ROWS = 'writer-studio-journal-entries';
const POPS = ['ctx', 'delete', 'destroy', 'help', 'logout', 'stale', 'purged', 'samepage', 'walk', 'alpha', 'kept'];   // 'alpha': the Alpha card (Fable, Dec 4, 6:28 am); 'kept': the question about words written signed out (TRUST piece D)
const DECO = ['splash', 'effects', 'caret', 'mark', 'whisper', 'arrival'];

// what stands on the screen. The WHOLE box of the line must be what a pointer meets: nine points of it
const LOOK = `(() => { const root = document.getElementById('root'); const line = document.querySelector('[data-part-failed]'); const p = line && line.querySelector('p'); const btn = line && line.querySelector('button');
  const col = document.querySelector('.mode-pagecol'); const ed = document.querySelector('.forward-only-editor');
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
  const seen = !!line && (() => { const r = line.getBoundingClientRect(); const xs = [r.left + 3, r.left + r.width / 2, r.right - 3], ys = [r.top + 3, r.top + r.height / 2, r.bottom - 3];
    return r.width > 40 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && xs.every((x) => ys.every((y) => { const h = document.elementFromPoint(x, y); return !!h && line.contains(h); })); })();
  // SUCCESSOR (FIX, Dec 31; a folded edge's other tabs are cut away by its clip, so nothing there is crossed: the column unfolds downward, Nick, Dec 30). The old line, verbatim:
//>   const crossed = !line ? [] : (() => { const a = line.getBoundingClientRect(); return [...document.querySelectorAll('button, a[href], input, [role=button], [role=tab]')].filter((e) => { if (line.contains(e) || e.closest('[aria-hidden="true"], [inert]')) return false;
  const crossed = !line ? [] : (() => { const a = line.getBoundingClientRect(); return [...document.querySelectorAll('button, a[href], input, [role=button], [role=tab]')].filter((e) => { if (line.contains(e) || e.closest('[aria-hidden="true"], [inert]')) return false; const col = e.closest('.wz-pgedge[data-out="false"] .wz-drawer-tabs'); if (col && e.getBoundingClientRect().top >= col.getBoundingClientRect().top + parseFloat(getComputedStyle(col).getPropertyValue('--wz-edge-h')) - 1) return false;
    const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 1 && r.height > 1 && st.visibility !== 'hidden' && st.opacity !== '0' && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; })
    .map((e) => (e.textContent.trim() || e.getAttribute('aria-label') || String(e.className)).slice(0, 24)); })();
  return { crossed, worn: document.documentElement.getAttribute('data-theme'), kids: root ? root.children.length : 0, lines: document.querySelectorAll('[data-part-failed]').length, part: line ? line.getAttribute('data-part-failed') : null,
    line: R(line), text: p ? p.textContent.replace(/\\s+/g, ' ').trim() : null, button: btn ? btn.textContent.trim() : null, seen, w: innerWidth, h: innerHeight,
    page: R(col), drawn: !!ed, same: !!ed && ed.__mine === true }; })()`;
const MARK = `(() => { const ed = document.querySelector('.forward-only-editor'); if (ed) ed.__mine = true; const c = document.querySelector('.mode-pagecol'); if (!c) return null; const r = c.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const J = JSON.stringify;
  const until = async (js, ms = 15000) => { for (let i = 0; i < ms / 150; i += 1) { if (await ev(`!!(${js})`).catch(() => false)) return true; await sleep(150); } return false; };
  const breakPart = (part) => ev(`typeof window.wrizoBreak === 'function' ? (window.wrizoBreak(${JSON.stringify(part)}), true) : false`);
  // a real pointer press on the first thing of that kind a pointer would meet; `text` narrows it
  const press = async (sel, text = null, button = 'left') => {
    const at = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((n) => n.getBoundingClientRect().width > 1 && (!${J(text)} || new RegExp(${J(text)}, 'i').test(n.textContent))); if (!e) return null;
      const r = e.getBoundingClientRect(); const x = r.left + Math.min(r.width / 2, 40), y = r.top + Math.min(r.height / 2, 20); const h = document.elementFromPoint(x, y); return { x, y, reached: !!h && (h === e || e.contains(h) || h.contains(e)) }; })()`);
    if (!at || !at.reached) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
    for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button, clickCount: 1, pointerType: 'mouse' });
    await sleep(600);
    return true;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'");
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'ba-0', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'ba-b', text: 'Menu board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.05, y: 0.08, w: 0.3, h: 0.2, z: 0 }], createdAt: '2026-04-02T00:00:00.000Z', source: 'page' });
    W.wrizoFlushNow(); return true; })()`);

  // a fresh load in one theme, the switch off again (it lives in memory only)
  const open = async (theme, id = 'ba-0') => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-ba-0', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await until(`!!document.querySelector(${J(id === 'ba-b' ? '.board-canvas [data-box-id="c1"]' : '.forward-only-editor')}) && !document.querySelector('.wz-splash')`, 20000);
    await sleep(1500);
    await ev(`(() => { window.__errs = []; const o = console.error; console.error = (...a) => { window.__errs.push(a.map((x) => String((x && x.message) || x)).join(' ')); o.apply(console, a); }; return true; })()`);
  };
  const broke = async (part) => { const had = await breakPart(part); await until("document.querySelector('[data-part-failed]') || !document.querySelector('.forward-only-editor, .board-canvas')", 2500); await sleep(500); return had; };

  for (const [theme, name] of THEMES) {
    // H: the header's corner, and the old side rail
    await open(theme);
    let before = await ev(MARK);
    let had0 = await broke('header');
    let h = await ev(LOOK);
    ok(`H [${name}] header: the line and "Your ..." stand in its corner, over no control; her Page is the same one, where it was`,
      had0 && h.worn === theme && h.kids > 0 && h.lines === 1 && h.part === 'header' && h.seen && h.crossed.length === 0 && h.text === SAVED && /^Your (Pages|Docs)$/.test(h.button || '') && h.same && J(h.page) === J(before), { had0, before, ...h });
    await open(theme);
    before = await ev(MARK);
    had0 = await broke('desk-rail');
    h = await ev(LOOK);
    ok(`H [${name}] old rail, on a framed page where it draws nothing: nothing is drawn over her Page or its rail`,
      had0 && h.kids > 0 && h.line !== null && J(h.line) === '[0,0,0,0]' && h.same && J(h.page) === J(before), { had0, before, ...h });
    await open(theme);
    await ev("location.hash = '#/drawers'; true");
    await sleep(1500);
    had0 = await breakPart('desk-rail');
    await sleep(700);
    h = await ev(LOOK);
    ok(`H [${name}] old rail, where it draws: the line and "Your ..." stand where it stood`,
      had0 && h.kids > 0 && h.lines === 1 && h.part === 'desk-rail' && h.seen && !!h.line && h.line[0] < 40 && h.h - h.line[3] <= 40 && h.text === SAVED && /^Your (Pages|Docs)$/.test(h.button || ''), { had0, ...h });
    // N: pop-ups and notices
    for (const part of POPS) {
      await open(theme);
      const before = await ev(MARK);
      const had = await broke(part);
      const s = await ev(LOOK);
      ok(`N1 [${name}] ${part}: one line at the foot with "Close"; her Page is the same one, where it was`,
        had && s.lines === 1 && s.part === part && s.seen && s.text === SAVED && s.button === 'Close' && !!s.line && s.h - s.line[3] <= 40 && s.line[3] - s.line[1] <= 60 && s.same && J(s.page) === J(before), { had, before, ...s });
      await breakPart(null);
      const did = await press('[data-part-failed] button');
      const after = await ev(LOOK);
      ok(`N2 [${name}] ${part}: Close takes the line away and the Page stays`, did && after.lines === 0 && after.same, { did, ...after });
    }
    // G: the fault still on
    await open(theme);
    await ev(MARK);
    let had = await broke('help');
    const did = await press('[data-part-failed] button');
    await sleep(900);
    let s = await ev(LOOK);
    ok(`G [${name}]: with the fault still on, Close puts the line away and it does not come back`, had && did && s.lines === 0 && s.same, { had, did, ...s });
    // D: decoration
    for (const part of DECO) {
      await open(theme);
      const before = await ev(MARK);
      had = await broke(part);
      s = await ev(LOOK);
      const said = await ev(`(window.__errs || []).some((m) => m.includes('test fault: ${part}'))`);
      ok(`D [${name}] ${part}: nothing shows, her Page is the same one, and the console has the error`, had && s.kids > 0 && s.lines === 0 && s.same && J(s.page) === J(before) && said === true, { had, said, before, ...s });
    }
    // A: anything else, with a word typed a moment before
    await open(theme);
    await ev(`(() => { const a = document.querySelector('.forward-only-editor'); a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); return true; })()`);
    const word = ` zebra${theme}`;
    await app.typeKeys(word);
    had = await breakPart('app');
    await until("document.querySelector('[data-part-failed]') || !document.querySelector('.forward-only-editor')", 2500);
    await sleep(500);
    s = await ev(LOOK);
    const kept = await ev(`((JSON.parse(localStorage.getItem('${ROWS}') || '[]')).find((r) => r.id === 'ba-0') || {}).text || ''`);
    ok(`A1 [${name}]: the window is not blank: the line and "Reload", and the word just typed is stored`,
      had && s.kids > 0 && s.lines === 1 && s.part === 'app' && s.seen && s.text === SAVED && s.button === 'Reload' && kept.includes(word.trim()), { had, kept, ...s });
    const reloaded = await press('[data-part-failed] button');
    const back = reloaded && await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('[data-part-failed]')", 20000);
    ok(`A2 [${name}]: Reload brings the app back, the word on the Page`, back && await ev(`document.querySelector('.forward-only-editor').textContent.includes(${J(word.trim())})`), { reloaded, back });
  }

  // H at 1100: the narrow window, one theme
  await app.emulateDpr(1, 1100, 700);
  await open('plateau');
  await ev(MARK);
  const hadN = await broke('header');
  const n = await ev(LOOK);
  ok('H [Arbor 1100] header: the line is whole, over no control, and the Page stands', hadN && n.seen && n.crossed.length === 0 && n.part === 'header' && n.same, { hadN, ...n });
  await app.emulateDpr(1, 1366, 768);

  // X: a real delete dialog, then a real right-click menu, each broken while it is up
  const card = () => ev("!!document.querySelector('.board-canvas [data-box-id=\"c1\"]')");
  const menu = () => press('.board-canvas [data-box-id="c1"]', null, 'right');
  await open('plateau', 'ba-b');
  let opened = await menu();
  const item = opened && await press('.wz-ctx-item', 'delete|trash');
  const dialog = await ev("!!document.querySelector('.wz-delete-dialog')");
  let had = await broke('delete');
  let s = await ev(LOOK);
  await breakPart(null);
  const closed = await press('[data-part-failed] button');
  ok('X1: a delete dialog that breaks gives way to the line; Close deletes nothing and the dialog is gone',
    item && dialog && had && s.part === 'delete' && s.seen && closed && await card() && !(await ev("!!document.querySelector('.wz-delete-dialog, [data-part-failed]')")), { opened, item, dialog, had, closed, ...s });
  opened = await menu();
  const again = opened && await press('.wz-ctx-item', 'delete|trash');
  ok('X2: asked again, the dialog is there', again && await ev("!!document.querySelector('.wz-delete-dialog')"), { opened, again });
  await press('.wz-delete-btn:not(.wz-delete-go)');
  opened = await menu();
  had = await broke('ctx');
  s = await ev(LOOK);
  await breakPart(null);
  const shut = await press('[data-part-failed] button');
  const gone = !(await ev("!!document.querySelector('.wz-ctx, [data-part-failed]')"));
  const reopened = await menu();
  ok('X3: a right-click menu that breaks gives way to the line; after Close the next right-click opens it',
    had && s.part === 'ctx' && shut && gone && reopened && await ev("!!document.querySelector('.wz-ctx')") && await card(), { had, shut, gone, reopened, ...s });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 400)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nBOUNDARY-APP-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBOUNDARY-APP-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
