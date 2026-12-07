// THE FIRST-TIME INTAKE, STAGE 4: THE DOOR ON THE SIGN-IN POP-UP AND THE ACCOUNT STEP (FIX, piece E; Nick's rulings 8, 12 of Dec 5 and the brief's words; Fable, Dec 6, 1:59 am: "Build that line now ... The account step: build it now,
// without waiting for the tiles"; TRUST's piece D keeps the record: store/deviceWords.ts, road 'intake').
// THE REAL APP, signed out (the harness's auth double answers login and register), 1366 x 768, Arbor's day room. Every door and button is pressed by a real pointer on a spot it can be reached at; words are real key events.
//
//   A1  the sign-in pop-up carries "New to Wrizo? Write your first 100 words ›" in place of "New here? Create an account", and pressing it opens the intake; with ?intake=0 the old link stands and the new line is absent
//   A2  "Pick Your Theme ›" opens the account box (the Create face) with "Your 100 words become your first Page."; making the account puts her 100 words in as her first Page (loose, not pinned), clears the kept record, lands on that Page, and no second 100-word gate stands
//   A3  the Sign In face (reached from the Create face) says "Your 100 words go on your Shelf as a new Page."; signing in puts them on the Shelf as a new Page and says so once: "Your 100 words are a new Page on your Shelf." with "Open Shelf", which goes to the Shelf and puts the line away
//   A4  after a reload the account step asks the one question instead: Create Account does not put her words in unasked
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-account.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const words = (n) => Array.from({ length: n }, (_, i) => ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][i % 10]).join(' ');
const HUNDRED = `${words(99)} river.`;
const ED = '.wz-intake .forward-only-editor';

const FACE = `(() => {
  const pop = document.querySelector('.wz-popout');
  const text = pop ? pop.textContent : '';
  return { hash: location.hash, theme: document.documentElement.getAttribute('data-theme'), face: pop ? pop.getAttribute('data-popout') : null, text,
    intake: !!document.querySelector('.wz-intake'), newTo: !!document.querySelector('.wz-popout-intake'), oldLink: [...document.querySelectorAll('.wz-popout-switch')].some((b) => /Create an account/.test(b.textContent)) };
})()`;
const ENTRIES = `(() => JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => ({ id: e.id, text: e.text, origin: e.origin ?? null, pinned: !!(e.pinned || e.pinnedTo || e.boardId) })))()`;
const RECORD = `(() => { try { return JSON.parse(localStorage.getItem('wz.intake') || 'null'); } catch { return 'unreadable'; } })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return top && (top === e || e.contains(top)) ? { x, y } : null; })()`);
  const press = async (sel) => {
    let p = null;
    for (let i = 0; i < 30 && !p; i += 1) { await sleep(500); p = await spot(sel); }
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200); return true;
  };
  const front = async (query = '?intake=1&arbor2room=day') => {
    await ev("location.hash = '#/'; null"); await sleep(1000);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', ${J('/' + query + '#/')}); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000);
    await sleep(900);
  };
  const fill = async (selector, text) => { await ev(`document.querySelector(${J(selector)})?.focus(); null`); await app.typeKeys(text); };
  // the hundred words, to the notice and its button, then the button pressed by a real pointer
  const toAccountStep = async () => {
    await press('.wz-arrival-write');
    await soft(`!!document.querySelector('${ED}')`);
    await sleep(1500);
    await ev(`document.querySelector('${ED}')?.focus(); null`);
    await app.typeKeys(HUNDRED);
    await sleep(3500);
    //> const pressed = await press('.wz-intake-pick');   // SUPERSEDED (Dec 6, FIX piece E: "Pick Your Theme ›" now shows the tiles before the account box), kept verbatim
    // successor: the pick button, then Arbor's tile, then the account box
    //> const pressed = await press('.wz-intake-pick') && await press('.wz-intake-tile[data-intake-tile="plateau"]');   // SUPERSEDED (Dec 6, the join: VISUAL-B's tiles), kept verbatim
    // successor: the pick button, then Arbor's tile on the real tiles, then the account box
    const pressed = await press('.wz-intake-pick') && await press('.wz-tile[data-tile="plateau"]');
    await soft("!!document.querySelector('.wz-popout')", 15000);
    await sleep(800);
    return pressed;
  };
  const tickAdult = () => press('.wz-adult-box');

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  // A1
  await front();
  const pressedResume = await press('.wz-arrival-signin');
  await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]')");
  const a1 = await ev(FACE);
  const pressedNew = await press('.wz-popout-intake');
  await soft(`!!document.querySelector('${ED}')`);
  const a1b = await ev(FACE);
  await front('?intake=0&arbor2room=day');
  await press('.wz-arrival-signin');
  await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]')");
  const a1c = await ev(FACE);
  ok('A1 the sign-in pop-up carries "New to Wrizo? Write your first 100 words ›" and not "Create an account"; pressing it opens the intake; with ?intake=0 the old link stands and the new line is absent',
    pressedResume && a1.face === 'signin' && a1.newTo && !a1.oldLink && /New to Wrizo\?\s*Write your first 100 words ›/.test(a1.text) && pressedNew && a1b.intake && a1c.face === 'signin' && !a1c.newTo && a1c.oldLink, { a1: { ...a1, text: a1.text.slice(0, 160) }, pressedNew, intake: a1b.intake, a1c: { newTo: a1c.newTo, oldLink: a1c.oldLink } });

  // A2
  await front();
  const pressedPick = await toAccountStep();
  const a2 = await ev(FACE);
  await fill('.wz-popout input[type="text"]', 'Tester');
  await fill('.wz-popout input[type="email"]', 'tester@example.com');
  await fill('.wz-popout input[type="password"]', 'a-long-enough-password');
  const ticked = await tickAdult();
  await app.typeKeys('\n');
  await soft("/^#\\/page\\//.test(location.hash)", 20000);
  await sleep(2500);
  const hash2 = await ev('location.hash');
  const entries2 = await ev(ENTRIES);
  const rec2 = await ev(RECORD);
  const gate2 = await ev("/to open the menus/.test(document.body.innerText)");
  ok('A2 "Pick Your Theme ›" opens the Create face with "Your 100 words become your first Page."; making the account puts her 100 words in as her first Page (loose, not pinned), clears the kept record, lands on it, and no second gate stands',
    pressedPick && a2.face === 'account' && /Your 100 words become your first Page\./.test(a2.text) && ticked && /^#\/page\//.test(hash2) && entries2.length === 1 && entries2[0].text.startsWith('one two three') && entries2[0].text.trim().endsWith('river.') && entries2[0].origin === 'loose' && !entries2[0].pinned && hash2 === '#/page/' + entries2[0].id && rec2 === null && !gate2,
    { pressedPick, face: a2.face, theme: a2.theme, line: /Your 100 words become your first Page\./.test(a2.text), ticked, hash2, entries: entries2.map((e) => ({ id: e.id, origin: e.origin, pinned: e.pinned, tail: e.text.slice(-12) })), rec2, gate2 });

  // A3
  await front();
  await toAccountStep();
  const pressedBack = await press('.wz-popout-back');
  await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]')");
  const a3 = await ev(FACE);
  await fill('.wz-popout input[type="email"]', 'tester@example.com');
  await fill('.wz-popout input[type="password"]', 'a-long-enough-password');
  await app.typeKeys('\n');
  await soft("!document.querySelector('.wz-popout')", 20000);
  await soft("!!document.querySelector('.wz-intake-shelfnote')", 20000);
  await sleep(1500);
  const entries3 = await ev(ENTRIES);
  const note = await ev(`(() => { const n = document.querySelector('.wz-intake-shelfnote'); return n ? n.textContent : null; })()`);
  const rec3 = await ev(RECORD);
  const hashBefore = await ev('location.hash');
  const pressedShelf = await press('.wz-intake-shelfnote-open');
  const a3b = await ev(`({ hash: location.hash, note: !!document.querySelector('.wz-intake-shelfnote') })`);
  ok('A3 the Sign In face says "Your 100 words go on your Shelf as a new Page."; signing in puts them on the Shelf as a new Page and says so once, "Open Shelf" goes to the Shelf and puts the line away',
    pressedBack && a3.face === 'signin' && /Your 100 words go on your Shelf as a new Page\./.test(a3.text) && entries3.length === 1 && entries3[0].text.trim().endsWith('river.') && entries3[0].origin === 'loose' && rec3 === null
      && /Your 100 words are a new Page on your Shelf\./.test(note ?? '') && /Open Shelf/.test(note ?? '') && pressedShelf && a3b.hash !== hashBefore && !/^#\/intake/.test(a3b.hash) && !a3b.note,
    { pressedBack, face: a3.face, line: /go on your Shelf/.test(a3.text), entries: entries3.map((e) => ({ origin: e.origin, tail: e.text.slice(-12) })), note, rec3, pressedShelf, hashBefore, a3b });

  // A4
  await front();
  await toAccountStep();
  await app.reload();
  await soft("!document.querySelector('.wz-splash')", 25000);
  await soft("!!document.querySelector('.wz-popout')", 25000);
  await sleep(900);
  await fill('.wz-popout input[type="text"]', 'Tester');
  await fill('.wz-popout input[type="email"]', 'tester@example.com');
  await fill('.wz-popout input[type="password"]', 'a-long-enough-password');
  await tickAdult();
  await app.typeKeys('\n');
  await sleep(6000);
  const entries4 = await ev(ENTRIES);
  const ask = await ev("/Add them to this account/.test(document.body.innerText)");
  ok('A4 after a reload the account step is the ordinary Create Account: her words are not put in unasked, and the one question stands', entries4.every((e) => !e.text.trim().endsWith('river.')) && ask, { entries: entries4.length, ask });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-ACCOUNT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-ACCOUNT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
