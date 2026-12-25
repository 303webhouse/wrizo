// ONE PART THAT CANNOT BE DRAWN MUST NOT BLANK THE WINDOW (Fable, Dec 3, 7:12 pm: "The error boundary plan: go, as written, all six"; after Nick's blank screen of Dec 3).
// A test-only switch, window.wrizoBreak(part), makes one part throw while it draws: the page area, the rail, the Front menu or the Back menu. Read live in each theme on the redesign as it
// ships, at 1100 x 700, 1366 x 768 and 1920 x 1080, every press a real pointer and every word typed with real keys.
//
//   F1/B1/R1  a broken Front menu, Back menu or rail shows the line in its own place; her Page is the same element, where it was, and the line does not cover it
//   F2/B2     with a menu broken, Change theme and Settings still open from the rail
//   F3/B3/R3  the broken menu is drawn again once she goes elsewhere
//   P1        a broken page area leaves the window drawn, with the line and a way to her Pages
//   P2        that way is pressed: her Pages open; back on the Page afterwards, it draws
//   W1/W2/W3  words typed a moment before a part breaks (page area; Front menu; Front menu on a screenplay) are already in storage when the line says they are saved, and after a reload
//   W4        when the save cannot finish, the line says only "This part could not be drawn."
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/boundary-dec3.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const SIZES = [[1100, 700], [1366, 768], [1920, 1080]];
const HEAD = 'This part could not be drawn.';
const SAVED = 'This part could not be drawn. Your words are saved.';
const ROWS = 'writer-studio-journal-entries';

// a real pointer press, only on what a pointer would meet there
const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((n) => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, reached: !!h && (h === e || e.contains(h)) }; })()`);
  if (!at || !at.reached) return false;
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};

// what stands on the screen: the window, the line for a part, the Page, and whether they cross
const look = (part) => `(() => { const root = document.getElementById('root'); const line = document.querySelector('[data-part-failed="${part}"]'); const p = line && line.querySelector('p');
  const col = document.querySelector('.mode-pagecol'); const ed = document.querySelector('.forward-only-editor, .script-sequence');
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
  const a = R(line), c = R(col);
  // the WHOLE box must be what a pointer meets, nine points of it (the first pictures: the Front menu's line sat half under the rail, and a check of its middle passed)
  const seen = !!line && (() => { const r = line.getBoundingClientRect(); const xs = [r.left + 3, r.left + r.width / 2, r.right - 3], ys = [r.top + 3, r.top + r.height / 2, r.bottom - 3];
    return r.width > 40 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && xs.every((x) => ys.every((y) => { const h = document.elementFromPoint(x, y); return !!h && line.contains(h); })); })();
  return { worn: document.documentElement.getAttribute('data-theme'), kids: root ? root.children.length : 0, lines: document.querySelectorAll('[data-part-failed]').length, line: a, text: p ? p.textContent.replace(/\\s+/g, ' ').trim() : null, seen,
    page: c, same: !!ed && ed.__mine === true, drawn: !!ed, covers: !!a && !!c && a[0] < c[2] && a[2] > c[0] && a[1] < c[3] && a[3] > c[1],
    front: !!document.querySelector('.wz-sliver'), back: !!document.querySelector('.wz-tutor-grip'), rail: !!document.querySelector('[data-reorg-rail]') }; })()`;
const MARK = `(() => { const ed = document.querySelector('.forward-only-editor, .script-sequence'); if (ed) ed.__mine = true; const c = document.querySelector('.mode-pagecol'); if (!c) return null; const r = c.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })()`;
const stored = (id) => `(() => { const row = (JSON.parse(localStorage.getItem('${ROWS}') || '[]')).find((r) => r.id === '${id}'); return row ? JSON.stringify([row.text, row.script || null]) : ''; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = async (js, ms = 15000) => { for (let i = 0; i < ms / 150; i += 1) { if (await ev(`!!(${js})`).catch(() => false)) return true; await sleep(150); } return false; };
  const breakPart = (part) => ev(`typeof window.wrizoBreak === 'function' ? (window.wrizoBreak(${JSON.stringify(part)}), true) : false`);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await until("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'");
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    ['bd-0', 'bd-1'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'The rain had not stopped for three days.', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    const h = 'bd-sc-h';
    W.wrizoCreateJournalPage({ id: 'bd-sc', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: h, heading: { id: h, t: 'scene', text: 'INT. MILL' }, body: [] }] }, createdAt: '2026-04-03T00:00:00.000Z', source: null, origin: 'project', projectId: p.id, orderIndex: 2 });
    W.wrizoFlushNow(); return true; })()`);

  // a fresh load of one Page in one theme, the switch off again (it lives in memory only)
  const open = async (theme, id) => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await until("!!document.querySelector('.forward-only-editor, .script-sequence') && !!document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')", 20000);
    await sleep(1500);
  };
  // type real keys at the end of the Page's own words
  const typeAtEnd = async (word, sel = '.forward-only-editor') => {
    await ev(`(() => { const a = document.querySelector('${sel}'); if (!a) return false; a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
    await app.typeKeys(word);
  };

  for (const [w, h] of SIZES) {
    await app.emulateDpr(1, w, h);
    for (const [theme, name] of THEMES) {
      const tag = `[${name} ${w}]`;
      for (const [part, letter, label] of [['front', 'F', 'Front menu'], ['back', 'B', 'Back menu'], ['rail', 'R', 'rail']]) {
        await open(theme, 'bd-0');
        const before = await ev(MARK);
        const had = await breakPart(part);
        await until(`document.querySelector('[data-part-failed="${part}"]') || !document.querySelector('.forward-only-editor')`, 4000);
        await sleep(600);
        const s = await ev(look(part));
        ok(`${letter}1 ${tag}: a broken ${label} shows the line in its own place; her Page is the same one, where it was, uncovered`,
          had && s.worn === theme && s.seen && s.lines === 1 && s.text === SAVED && s.same && JSON.stringify(s.page) === JSON.stringify(before) && !s.covers, { had, before, ...s });
        console.log(`MEASURE ${tag} ${part}: ${JSON.stringify(s)}`);
        if (part !== 'rail') {
          const reached = {};
          for (const cat of ['theme', 'settings']) {
            const did = await press(app, `[data-reorg-rail] [data-category="${cat}"]`);
            await sleep(900);
            reached[cat] = did && await ev(`document.querySelector('[data-reorg-rail] [data-category="${cat}"]')?.getAttribute('aria-pressed') === 'true'`);
            await press(app, `[data-reorg-rail] [data-category="${cat}"]`);
            await sleep(700);
          }
          ok(`${letter}2 ${tag}: with the ${label} broken, Change theme and Settings still open`, s.seen && reached.theme === true && reached.settings === true, reached);
        }
        await breakPart(null);
        await ev("location.hash = '#/page/bd-1'; true");
        await sleep(1400);
        const again = await ev(look(part));
        ok(`${letter}3 ${tag}: the ${label} is drawn again once she goes elsewhere`, had && again.lines === 0 && again.front && again.back && again.rail && again.drawn, again);
      }

      await open(theme, 'bd-0');
      const had = await breakPart('page');
      await until("document.querySelector('[data-part-failed=\"page\"]') || !document.querySelector('.forward-only-editor')", 4000);
      await sleep(600);
      const s = await ev(look('page'));
      const way = await ev("(() => { const b = document.querySelector('[data-part-failed=\"page\"] button'); return b ? b.textContent.trim() : null; })()");
      ok(`P1 ${tag}: a broken page area leaves the window drawn, with the line and a way to her Pages`, had && s.worn === theme && s.kids > 0 && s.seen && s.text === SAVED && way === 'Your Pages', { had, way, ...s });
      await breakPart(null);
      const went = await press(app, '[data-part-failed="page"] button');
      await sleep(1500);
      const at = await ev("({ hash: location.hash, head: (document.querySelector('h1') || {}).textContent || null, lines: document.querySelectorAll('[data-part-failed]').length })");
      await ev("location.hash = '#/page/bd-0'; true");
      await sleep(1800);
      const back = await ev(look('page'));
      ok(`P2 ${tag}: that way opens her Pages, and back on the Page it draws`, went && at.hash === '#/journal/spread' && !!at.head && at.lines === 0 && back.lines === 0 && back.drawn, { went, at, back });
    }
  }

  // the words: typed a moment before the part breaks, read straight from storage, then again after a reload
  await app.emulateDpr(1, 1366, 768);
  for (const [n, theme, id, part, sel, word, what] of [
    ['W1', 'plateau', 'bd-0', 'page', '.forward-only-editor', ' zanzibar', 'the page area, typing on a Page'],
    ['W2', 'machina', 'bd-1', 'front', '.forward-only-editor', ' quincunx', 'the Front menu, typing on a Page'],
    ['W3', 'flux', 'bd-sc', 'front', '.script-sheet .script-el-active', ' LOFT', 'the Front menu, typing on a screenplay'],
  ]) {
    await open(theme, id);
    if (id === 'bd-sc') { await press(app, '.script-sheet .script-el'); await sleep(600); }
    await typeAtEnd(word, sel);
    const had = await breakPart(part);
    await until(`document.querySelector('[data-part-failed="${part}"]')`, 4000);
    await sleep(150);
    const text = await ev(look(part));
    const now = await ev(stored(id));
    await app.reload();
    await sleep(2000);
    const later = await ev(stored(id));
    const key = word.trim();
    ok(`${n}: ${what}: the words are in storage when the line says they are saved, and after a reload`, had && text.text === SAVED && now.includes(key) && later.includes(key), { had, line: text.text, now: now.slice(0, 200), later: later.slice(0, 200) });
  }

  // a save that cannot finish: storage refuses her Pages' rows
  await open('plateau', 'bd-0');
  // PARKED (Fable, Dec 24: storage step 2, her rows are in the device database; refusing the old key refused nothing). Was, verbatim:
  //  await ev(`(() => { const own = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === '${ROWS}') throw new DOMException('full', 'QuotaExceededError'); return own.call(this, k, v); }; return true; })()`);
  // the database refuses her Pages' rows, and the small store refuses the note of them kept meanwhile (the journal ahead of the write)
  app.refuses = true;
  await ev(`(() => { const put = IDBObjectStore.prototype.put, own = Storage.prototype.setItem, full = () => { throw new DOMException('full', 'QuotaExceededError'); };
    IDBObjectStore.prototype.put = function (...a) { return this.name === 'journalEntries' ? full() : put.apply(this, a); };
    Storage.prototype.setItem = function (k, v) { return k === '${ROWS}' || String(k).startsWith('wrizo-waj:') ? full() : own.call(this, k, v); }; return true; })()`);
  await typeAtEnd(' marmalade');
  const had = await breakPart('front');
  await until("document.querySelector('[data-part-failed=\"front\"]')", 4000);
  await sleep(900);
  const s = await ev(look('front'));
  ok('W4: when the save cannot finish, the line says only that the part could not be drawn', had && s.text === HEAD && s.drawn, { had, ...s });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
if (process.env.HARNESS_PARKED === '1') console.log('BOUNDARY-DEC3 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nBOUNDARY-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBOUNDARY-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
