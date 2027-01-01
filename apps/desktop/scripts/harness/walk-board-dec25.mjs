// FROM THE WALK (Dec 25): a new Board opens with one Card and her cursor in it, as New Board does (piece H), and keeps nothing until she writes; the Storyboard's lane button says what it adds.
//   W1  New Board, not yet kept: one Card, her cursor in it, and nothing stored
//   W2  closed still empty: the Card goes, the three doors stand again, and nothing is stored
//   W3  a first letter keeps the Board with that Card
//   W4  under the Storyboard's lanes the button reads "+ New Lane", and adds one lane
//   C0  every page and control was reached
// Run: node scripts/harness/walk-board-dec25.mjs (from apps/desktop; a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('WALK-BOARD PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['W1', 'W1b', 'W2', 'W2b', 'W3b', 'W3', 'W4', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 600)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  const press = async (sel, what, wait = 900) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); if (!b.width) return null; const x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null; })()`);
    if (!p) { unreached.push(what); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const kept = () => ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board' && !e.deletedAt && !/^Notes$/.test(e.text || '')).map((e) => ({ id: e.id, cards: (e.boxes || []).filter((b) => b.kind === 'text').map((b) => b.text) })); })()");
  const newBoard = async () => { await ev("location.hash = '#/'; null"); await sleep(600); await ev("location.hash = '#/page/new?kind=board'; null"); await app.waitFor("!!document.querySelector('[data-board-strip]')", { label: 'a new Board', timeout: 15000 }).catch(() => unreached.push('a new Board')); await sleep(1400); };
  const look = () => ev("({ cards: document.querySelectorAll('.board-canvas [data-box-id]').length, cursor: document.activeElement?.classList?.contains('board-popup-editor') ?? false, doors: document.querySelectorAll('[data-beginning]').length, window: !!document.querySelector('.board-popup-editor'), chosen: document.querySelector('.board-canvas [data-box-id]')?.getAttribute('data-selected') ?? null, held: !!document.activeElement?.getAttribute?.('data-box-id') })");

  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoFlushNow === 'function' && !document.querySelector('.wz-splash')", { label: 'the app', timeout: 30000 });

  await newBoard(); await sleep(2600);   // past the Board's own save
  const opened = await look(), none = await kept();
  // Fable, Dec 25, 9:44 pm: a Board opens as a Board. The blank Card stands on it, chosen; one press, Enter or a letter opens it
  ok('W1 New Board opens with one blank Card standing on it, chosen, no window over it, and nothing is stored', opened.cards === 1 && !opened.window && opened.chosen === 'true' && opened.held && none.length === 0, { opened, none });
  await press('.board-canvas [data-box-id]', 'the blank Card');
  const pressed = await look();
  ok('W1b one press opens it, with her cursor in it', pressed.window && pressed.cursor, pressed);
  await press('.board-popup-close', 'close the Card'); await sleep(2600);
  const shut = await look(), still = await kept();
  ok('W2 closed still empty, the Card goes, the doors stand again, and nothing is stored', shut.cards === 0 && shut.doors >= 2 && still.length === 0, { shut, still });
  await newBoard(); await sleep(600);
  // Fable, Dec 25, 10:16 pm: she presses the land beside it, and the empty Card goes, as before
  const land = await ev("(() => { const c = document.querySelector('.board-canvas [data-box-id]').getBoundingClientRect(); return { x: c.right + 120, y: c.bottom + 90 }; })()");
  await app.mouseMove(land.x, land.y); await app.mouseDown(land.x, land.y); await app.mouseUp(land.x, land.y); await sleep(2600);
  const beside = await look(), nothing = await kept();
  ok('W2b a press on the land beside it, and the empty Card goes: the doors stand, nothing is stored', beside.cards === 0 && !beside.window && beside.doors >= 2 && nothing.length === 0, { beside, nothing });
  await newBoard(); await sleep(600); await app.key('Enter'); await sleep(900);
  const entered = await look();
  ok('W3b Enter opens it too', entered.window && entered.cursor, entered);
  await press('.board-popup-close', 'close it'); await sleep(900);
  await newBoard();
  await app.typeKeys('M'); await sleep(900); await app.typeKeys('ap'); await sleep(600); await press('.board-popup-close', 'close the written Card'); await sleep(2600);
  const one = await kept();
  ok('W3 a first letter opens the Card and keeps the Board, the letters in her order', one.length === 1 && J(one[0].cards) === J(['Map']), one);
  await press('.wz-view-words:not(.wz-view-menu) [data-view="storyboard"]', 'Storyboard', 1200);
  const before = await ev("({ lanes: document.querySelectorAll('.board-lane').length, word: document.querySelector('.board-add-lane')?.textContent.trim() ?? null })");
  await press('.board-add-lane', 'the lane button', 900);
  const after = await ev("document.querySelectorAll('.board-lane').length");
  // SUCCESSOR (FIX, Jan 1: L137 calls a lane a row). The old line:
  //> ok('W4 the button under the lanes reads "+ New Lane" and adds one lane', before.word === '+ New Lane' && after === before.lanes + 1, { before, after });
  ok('W4 the button under the lanes reads "New Row" and adds one row', before.word === 'New Row' && after === before.lanes + 1, { before, after });
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nWALK-BOARD VERIFY: PASS (${count} checks)` : `\nWALK-BOARD VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
