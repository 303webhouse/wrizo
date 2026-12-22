// THE FIRST-TIME INTAKE, STAGE 1: THE GATE AND THE 100-WORD SCREEN (FIX; Nick's rulings of Dec 5; the intake build brief; Fable, Dec 5, 6:10 pm: piece E, behind ?intake=1).
// THE REAL APP, signed out, a device that has never written, 1366 x 768. Every door and button is pressed by a real pointer on a spot it can be reached at; words are real key events.
//
//   G1  without ?intake=1 nothing changes: Write opens a Page as today, and no intake screen is drawn
//   G2  with ?intake=1, Write opens the 100-word screen: Arbor (the day room, read back), its two lines, "0 of 100 words", "Have an account? Sign in."
//   G3  nothing but the Page: no rail, strip, top row, menus, grips or corner mark; the Page stands in Arbor's Typewriter
//   G4  twelve words typed: "12 of 100 words", the sign-in line gone at her first word, the rhizome has drawn
//   G5  nothing of hers is saved: no Page, no goal, no theme
//   G6  Esc goes back to the two doors      G7  so does the X
//   G8  "Sign in." opens the sign-in box on the doors
//   G9  by night the same screen stands in the night room
//   G10 a device whose saved theme is Machina: the intake wears Arbor, and leaving puts Machina back, still the saved one
//   G11 ?intake=0 turns it off
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';   // signed out: the harness's auth double answers /auth/me with 401 (the red run of 01:38 was signed in, so Write opened a Page and every line failed for that reason, not for the build's)
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

const STATE = `(() => {
  const root = document.documentElement, screen = document.querySelector('.wz-intake'), text = screen ? screen.textContent : '';
  const shown = (sel) => [...document.querySelectorAll(sel)].some((e) => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.04) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; });
  const CHROME = ['.desk-frame-strip', '.reorg-top', '.sprint-nav', '.desk-rail', '.brand-mark', '.gh-corner-glyph', '.mode-settings', '.wz-sliver-grip', '.wz-tutor-grip', '.desk-frame-corkboard', '.wz-cascade-panel'];
  const field = document.querySelector('.wz-rhizome-field');
  return { hash: location.hash, intake: !!screen, theme: root.getAttribute('data-theme'), room: root.getAttribute('data-arbor2-room'), text,
    count: screen ? (screen.querySelector('.wz-intake-count')?.textContent ?? null) : null, signin: shown('.wz-intake-signin'),
    chrome: CHROME.filter(shown), zoom: !!document.querySelector('.wz-intake .mode-pagecol[data-zoom="true"]'), editor: document.querySelectorAll('.wz-intake .forward-only-editor').length,
    focused: !!document.activeElement?.closest?.('.wz-intake .forward-only-editor'), drawn: field ? field.querySelectorAll('path, line').length : 0,
    writeDoor: shown('.wz-arrival-write') };
})()`;
const SAVED = `(() => ({ pages: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.text]), goal: localStorage.getItem('wrizo-writing-goal-lines'), theme: localStorage.getItem('wrizo-theme') }))()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  // the middle of `sel`, only where a real pointer reaches it
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return top && (top === e || e.contains(top)) ? { x, y } : null; })()`);
  const press = async (sel) => {
    await soft(`!!(() => { const e = document.querySelector(${J(sel)}); return e && !e.disabled && e.getBoundingClientRect().width > 3; })()`);
    let p = null;
    for (let i = 0; i < 20 && !p; i += 1) { await sleep(500); p = await spot(sel); }   // a door can be enabled while it is still hidden
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200); return true;
  };
  // the front door of a device that has never written, with the address's query as asked
  const front = async (query, { theme = null, keep = false } = {}) => {
    if (!keep) await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); ${theme ? `localStorage.setItem('wrizo-theme', ${J(theme)});` : ''} null`);
    await ev(`history.replaceState(null, '', ${J(`/${query}#/`)}); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000);
    await sleep(900);
  };
  const write = () => press('.wz-arrival-write');
  const type = async (words) => { await app.typeKeys(words); await sleep(1500); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  //>  await front('?arbor2room=day');   // SUPERSEDED (FIX, Dec 16: the first-time intake is on for everyone): off is now asked for, kept verbatim
  await front('?intake=0&arbor2room=day');
  const pressed1 = await write();
  await soft("!!document.querySelector('.forward-only-editor') || !!document.querySelector('.wz-chooser')");
  const g1 = await ev(STATE);
  //>  ok('G1 without ?intake=1 nothing changes: Write leaves the doors for a Page as today, and no intake screen is drawn', pressed1 && !g1.intake && /^#\/page\//.test(g1.hash), { pressed1, ...g1 });   // SUPERSEDED (FIX, Dec 16: the first-time intake is on for everyone), kept verbatim
  ok('G1 [successor, Dec 16] with ?intake=0 the door is as it was: Write leaves the doors for a Page, and no intake screen is drawn', pressed1 && !g1.intake && /^#\/page\//.test(g1.hash), { pressed1, ...g1 });

  await front('?intake=1&arbor2room=day');
  const before = await ev(SAVED);
  const pressed2 = await write();
  await soft("!!document.querySelector('.wz-intake .forward-only-editor')");
  await sleep(1500);
  const g2 = await ev(STATE);
  ok('G2 with ?intake=1 Write opens the 100-word screen in Arbor, day room: its two lines, "0 of 100 words" and "Have an account? Sign in."', pressed2 && g2.intake && g2.theme === 'plateau' && g2.room === 'day'
    && g2.text.includes('Write 100 words to open Wrizo.') && g2.text.includes('Anything you like. They become your first Page.') && g2.count === '0 of 100 words' && g2.signin && g2.text.includes('Have an account?'), { pressed2, ...g2 });
  ok('G3 nothing but the Page: no rail, strip, top row, menus, grips or corner mark; one editor, focused, in the Typewriter', g2.intake && g2.chrome.length === 0 && g2.zoom && g2.editor === 1 && g2.focused, g2);

  await type('one two three four five six seven eight nine ten eleven twelve ');
  const g4 = await ev(STATE);
  ok('G4 twelve words: "12 of 100 words", the sign-in line gone since her first word, and the rhizome has drawn', g4.count === '12 of 100 words' && !g4.signin && g4.drawn > 0, g4);
  const after = await ev(SAVED);
  ok('G5 nothing of hers is saved: no Page, no goal, no theme', g4.intake && J(after) === J(before) && after.pages.length === 0 && after.goal === null && after.theme === null, { before, after });

  await app.key('Escape');
  await sleep(1500);
  const g6 = await ev(STATE);
  ok('G6 Esc goes back to the two doors', g4.intake && !g6.intake && g6.hash === '#/' && g6.writeDoor, g6);

  await write();
  const open7 = await ev(STATE);
  const pressedX = await press('.wz-intake-x');
  const g7 = await ev(STATE);
  ok('G7 the X goes back to the two doors', open7.intake && pressedX && !g7.intake && g7.hash === '#/' && g7.writeDoor, { pressedX, ...g7 });

  // SUPERSEDED (Dec 6, FIX stage 3: the words she left are kept, and a screen holding kept words has no "Sign in." line until she starts fresh), kept verbatim:
  // await write();
  // const pressedIn = await press('.wz-intake-signin');
  await front('?intake=1&arbor2room=day');
  await write();
  const pressedIn = await press('.wz-intake-signin');
  await soft("!!document.querySelector(\".wz-arrival input.wz-field[type='password']\")");
  const g8 = await ev(STATE);
  const field = await ev("!!document.querySelector(\".wz-arrival input.wz-field[type='password']\")");
  ok('G8 "Sign in." opens the sign-in box on the doors', pressedIn && !g8.intake && field, { pressedIn, field, ...g8 });

  await front('?intake=1&arbor2room=night');
  await write();
  await soft("!!document.querySelector('.wz-intake .forward-only-editor')");
  await sleep(1500);
  const g9 = await ev(STATE);
  ok('G9 by night the same screen stands in the night room', g9.intake && g9.theme === 'plateau' && g9.room === 'night' && g9.count === '0 of 100 words', g9);

  await front('?intake=1&arbor2room=day', { theme: 'machina' });
  const wore = await ev("document.documentElement.getAttribute('data-theme')");
  await write();
  await soft("!!document.querySelector('.wz-intake .forward-only-editor')");
  await sleep(1200);
  const inside = await ev(STATE);
  await app.key('Escape');
  await sleep(1500);
  const out = await ev(STATE);
  const kept = await ev("localStorage.getItem('wrizo-theme')");
  ok('G10 a device saved on Machina: the intake wears Arbor, and leaving puts Machina back, still the saved theme', wore === 'machina' && inside.intake && inside.theme === 'plateau' && out.theme === 'machina' && kept === 'machina', { wore, inside: inside.theme, out: out.theme, kept });

  await front('?intake=1&arbor2room=day');
  await front('?intake=0&arbor2room=day', { keep: true });
  const pressed11 = await write();
  await soft("!!document.querySelector('.forward-only-editor') || !!document.querySelector('.wz-chooser')");
  const g11 = await ev(STATE);
  ok('G11 ?intake=0 turns it off', pressed11 && !g11.intake && /^#\/page\//.test(g11.hash), { pressed11, ...g11 });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
