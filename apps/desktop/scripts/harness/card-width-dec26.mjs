// A NEW CARD IS AS WIDE AS THE LAST ONE MADE ON THAT BOARD (Fable, Dec 26, 3:11 pm): 20 percent of the Board where there is none, and never under 240 px. Machina and Nomad.
//   W1  an empty Board at 1920: New Card makes a Card a fifth of the Board wide
//   W2  an empty Board in a narrow window, where a fifth is under 240 px: 240 px
//   W3  a press on the empty Board takes the width of the last Card made: not an older wider one, not a picture's, not a saved talk's
//   W4  New Card from the Board's right-click list the same
//   W5  beside a Page the same
//   W6  a last Card narrower than 240 px: the new one is 240 px
//   W7  a rectangle she drags out is still hers
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 500)}`}`); };
const card = (id, text, x, y, w, more = {}) => ({ id, kind: 'text', text, x, y, w, h: 0.07, z: 1, updatedAt: AT, ...more });
// ids as the app makes them begin with the time: the second here is the later one, though it stands first in the list
const OLD = 'mb000000aaaaaaaa', NEW = 'mc000000bbbbbbbb', PIC = 'md000000cccccccc', TALK = 'me000000dddddddd';
const FULL = [card(NEW, 'The later one', 0.04, 0.02, 0.25), card(OLD, 'The older one', 0.34, 0.02, 0.35), card(PIC, '', 0.72, 0.02, 0.22, { file: 'file:none' }), card(TALK, 'A saved talk', 0.04, 0.16, 0.45, { talk: true })];
const THIN = [card(NEW, 'A thin one', 0.04, 0.02, 0.15)];   // as narrow as a Card can be pulled (board/geometry.ts MIN_TEXT_W)
const SEEDED = J([OLD, NEW, PIC, TALK]);
// the Card just made: the one that was not seeded
const made = (attr) => `(() => { const seeded = new Set(${SEEDED}); const e = [...document.querySelectorAll('[${attr}]')].filter((x) => x.offsetWidth && !seeded.has(x.getAttribute('${attr}'))).pop(); return e ? e.offsetWidth : null; })()`;
const BOARD_W = "document.querySelector('.board-canvas').offsetWidth";
const like = `document.querySelector('.board-canvas .board-box[data-box-id="${NEW}"]')?.offsetWidth`;
const near = (a, b) => a !== null && b !== null && a !== undefined && b !== undefined && Math.abs(a - b) <= 2;
// a place on the Board with nothing under it
const EMPTY = (canvas, fx, fy) => `(() => { const c = document.querySelector('${canvas}'); if (!c) return null; const r = c.getBoundingClientRect(); const x = Math.round(r.left + r.width * ${fx}), y = Math.round(r.top + Math.min(r.height, innerHeight - r.top) * ${fy}); const hit = document.elementFromPoint(x, y); return hit && !hit.closest('.board-box, [data-split-box], button') && c.contains(hit) ? { x, y } : null; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    let theme = 'machina', n = 0;
    const board = async (boxes, w = 1920, h = 1080) => {
      n += 1; const id = `cw${n}`;
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: '${id}', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(boxes)} }); window.wrizoCreateJournalPage({ id: 'pg${n}', text: 'A page', source: 'page', origin: 'loose', createdAt: '${AT}' }); window.wrizoFlushNow(); true`);
      await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-canvas')", { label: 'board', timeout: 25000 }).catch(() => {}); await sleep(2000);
      return { id, page: `pg${n}` };
    };
    const press = async (p) => { if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1000); return true; };
    for (theme of ['machina', 'nomad']) {
      const tag = `[${theme}]`;
      await board([]);
      await ev("document.querySelector('[data-board-edge=\"card\"]')?.click(); null"); await sleep(1200);
      let got = await ev(made('data-box-id')), W = await ev(BOARD_W);
      // SUCCESSOR (FIX, Jan 1: L137's new note is a notecard, 0.16 of the Board (geometry.ts)). The old line:
      //> ok(`${tag} W1 on an empty Board a new Card is a fifth of the Board wide`, near(got, Math.max(240, W * 0.2)) && W * 0.2 > 250, { got, W });
      ok(`${tag} W1 on an empty Board a new Card is 0.16 of the Board wide`, near(got, Math.max(240, W * 0.16)) && W * 0.16 > 250, { got, W });
      await board([], 1100, 768);
      await ev("document.querySelector('[data-board-edge=\"card\"]')?.click(); null"); await sleep(1200);
      got = await ev(made('data-box-id')); W = await ev(BOARD_W);
      // SUCCESSOR (FIX, Jan 1: L137's new note is a notecard, 0.16 of the Board (geometry.ts)). The old line:
      //> ok(`${tag} W2 where a fifth of the Board is under 240 px, the Card is 240 px`, near(got, 240) && W * 0.2 < 236, { got, W });
      ok(`${tag} W2 where 0.16 of the Board is under 240 px, the Card is 240 px`, near(got, 240) && W * 0.16 < 236, { got, W });
      let b = await board(FULL);
      let pressed = await press(await ev(EMPTY('.board-canvas', 0.55, 0.62)));
      got = await ev(made('data-box-id')); let want = await ev(like);
      ok(`${tag} W3 a press on the empty Board takes the width of the last Card made`, pressed && near(got, want), { got, want, pressed });
      await app.key('Escape'); await sleep(1200);
      const at = await ev(EMPTY('.board-canvas', 0.62, 0.7));
      // SUCCESSOR (FIX, Jan 1: L137's new note is a notecard, 0.16 of the Board (geometry.ts)). The old line:
      //> if (at) { await ev(`(() => { const t = document.elementFromPoint(${at?.x ?? 0}, ${at?.y ?? 0}); t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: ${at?.x ?? 0}, clientY: ${at?.y ?? 0} })); })(); null`); await sleep(600); await ev("[...document.querySelectorAll('[role=\"menuitem\"], [role=\"menu\"] button')].find((x) => x.textContent.trim() === 'New Card')?.click(); null"); await sleep(1200); }
      if (at) { await ev(`(() => { const t = document.elementFromPoint(${at?.x ?? 0}, ${at?.y ?? 0}); t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: ${at?.x ?? 0}, clientY: ${at?.y ?? 0} })); })(); null`); await sleep(600); await ev("[...document.querySelectorAll('[role=\"menuitem\"], [role=\"menu\"] button')].find((x) => x.textContent.trim() === 'New Note')?.click(); null"); await sleep(1200); }
      got = await ev(made('data-box-id')); want = await ev(like);
      ok(`${tag} W4 New Card from the right-click list is as wide`, !!at && near(got, want), { got, want });
      await app.key('Escape'); await sleep(1000);
      // she drags out her own
      const a = await ev(EMPTY('.board-canvas', 0.3, 0.6));
      if (a) { W = await ev(BOARD_W); await app.mouseMove(a.x, a.y); await app.mouseDown(a.x, a.y); await app.mouseMove(a.x + 200, a.y + 90); await app.mouseMove(a.x + 420, a.y + 140); await app.mouseUp(a.x + 420, a.y + 140); await sleep(1100); }
      got = await ev(made('data-box-id'));
      ok(`${tag} W7 a rectangle she drags out is still hers`, !!a && near(got, 420), { got });
      await app.key('Escape'); await sleep(800);
      // beside a Page
      b = await board(FULL);
      await ev(`history.replaceState(null, '', '/?reorg=1#/page/${b.page}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 }); await sleep(2000);
      await ev(`window.wrizoSplit && window.wrizoSplit.open('${b.page}', { entryId: '${b.id}' }); null`); await sleep(2500);
      await ev("document.querySelector('[data-split-asset] [data-view=\"open\"]')?.click(); null"); await sleep(1500);
      const sp = await ev(EMPTY('[data-split-board-canvas]', 0.5, 0.75)); pressed = !!sp; if (sp) { await app.doubleClick(sp.x, sp.y); await sleep(1100); }   // beside a Page a Card is made by a double press
      got = await ev(made('data-split-box')); want = await ev(`document.querySelector('[data-split-asset] [data-split-box="${NEW}"]')?.offsetWidth`);
      ok(`${tag} W5 beside a Page the same`, pressed && near(got, want), { got, want, pressed });
      await board(THIN, 1100, 768);   // a narrow window, where the narrowest Card is under 240 px
      await press(await ev(EMPTY('.board-canvas', 0.55, 0.6)));
      got = await ev(made('data-box-id')); W = await ev(BOARD_W);
      ok(`${tag} W6 after a Card narrower than 240 px the new one is 240 px`, near(got, 240) && W * 0.15 < 236, { got, W });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`CARD-WIDTH-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
