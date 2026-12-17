// THE FIRST-TIME INTAKE: SIGNED-IN START WRITING (FIX; Nick's rulings of Dec 5, the intake build brief; Fable, Dec 5, 8:26 pm: "yes, build the signed-in Start Writing now", behind the same gate).
// THE REAL APP, signed in, past her first run, 1366 x 768, Arbor's day room. The Write door is pressed by a real pointer on a spot it can be reached at; words are real key events.
//
//   S1  without ?intake=1 nothing changes: Write opens a Page with no visit goal (no plain row, her goal as it was)
//   S2  with ?intake=1 Write opens a new Page (a loose Free Write) whose row reads "{n} / 250 words" as she writes (the app's own plain row: its wording is a slash, the brief's was "of")
//   S3  her own saved goal is never touched: its storage key reads as before, and her words are saved as a Page
//   S4  the visit ends with the Page: back on the doors and in the same Page again, the goal is hers (no "of 250")
//   S5  (Fable, Dec 5, 9:43 pm) the ACCOUNT's goal fact is the same before the visit, during it and after a reload made in the middle of it: the visit's 250 words is never published
//   S6  a window opened on the account in the middle of the visit (a fresh boot, the reload) shows her goal, never 250: the fact and the device key read as hers
//   S7  the mirror and the two places she sets her goal read her SAVED goal, not the visit's: the predicate over the three sources, and its MUTANT (the mirror pointed back at the visit's goal) is caught
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-250.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

const ROW = `(() => { const r = document.querySelector('.plain-tracker'); return r ? r.querySelector('.plain-tracker-count')?.textContent ?? '' : null; })()`;
const FACT = `(() => { const raw = localStorage.getItem('wrizo-reorg-prefs'); if (raw === null) return null; try { const g = JSON.parse(raw).goal; return g === undefined ? 'none' : JSON.stringify(g); } catch { return 'unreadable'; } })()`;
const DEVICE_GOAL = `localStorage.getItem('wrizo-writing-goal-lines')`;
const SAVED = `(() => ({ pages: JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => ({ id: e.id, text: e.text, origin: e.origin ?? null })), goal: localStorage.getItem('wrizo-writing-goal-lines') }))()`;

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
  // a signed-in writer who has been through her first run, at the front door, with the address's query as asked
  const front = async (query) => {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', ${J(`/${query}#/`)}); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000);
    await sleep(900);
  };
  const write = async () => {
    const pressed = await press('.wz-arrival-write');
    await soft("!!document.querySelector('.forward-only-editor')", 20000);
    await sleep(1200);
    await ev("document.querySelector('.forward-only-editor')?.focus(); null");
    return pressed;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  //>  await front('?arbor2room=day');   // SUPERSEDED (FIX, Dec 16: the first-time intake is on for everyone): off is now asked for, kept verbatim
  await front('?intake=0&arbor2room=day');
  const before1 = await ev(SAVED);
  const pressed1 = await write();
  await app.typeKeys('one two three four five ');
  await sleep(1500);
  const row1 = await ev(ROW);
  //>  ok('S1 without ?intake=1 nothing changes: Write opens a Page with no visit goal and no plain row', pressed1 && row1 === null && (await ev(SAVED)).goal === before1.goal, { pressed1, row1 });   // SUPERSEDED (FIX, Dec 16: the first-time intake is on for everyone), kept verbatim
  ok('S1 [successor, Dec 16] with ?intake=0 the door is as it was: Write opens a Page with no visit goal and no plain row', pressed1 && row1 === null && (await ev(SAVED)).goal === before1.goal, { pressed1, row1 });

  await front('?intake=1&arbor2room=day');
  const before = await ev(SAVED);
  const pressed2 = await write();
  await app.typeKeys('one two three four five ');
  await sleep(1500);
  const row2 = await ev(ROW);
  const hash2 = await ev('location.hash');
  ok('S2 with ?intake=1 Write opens a new Page whose row reads "5 / 250 words" as she writes', pressed2 && /^#\/page\//.test(hash2) && row2 === '5 / 250 words', { pressed2, hash2, row2 });
  await sleep(3500);
  await ev('window.wrizoFlushNow && window.wrizoFlushNow(); null');
  const after = await ev(SAVED);
  const mine = after.pages.filter((p) => !before.pages.some((b) => b.id === p.id));
  ok('S3 her own saved goal is untouched, and her words are one new Page of her own (a loose Free Write)', after.goal === before.goal && mine.length === 1 && mine[0].text.startsWith('one two three four five') && mine[0].origin === 'loose', { before: before.goal, mine });

  const id = mine[0] && mine[0].id;
  await ev(`location.hash = '#/'; null`);
  await sleep(1500);
  await ev(`location.hash = '#/page/' + ${J(id)}; null`);
  await soft("!!document.querySelector('.forward-only-editor')", 20000);
  await sleep(1500);
  const row4 = await ev(ROW);
  ok('S4 the visit ends with the Page: in the same Page again after the doors, there is no "of 250" row, and her goal is as it was', row4 === null && (await ev(SAVED)).goal === before.goal, { row4 });

  // S5 / S6: her own goal is 40 words, set the way she sets it; the visit is opened by the door; the account's fact is read before, twice during, and after a reload in the middle of it
  await front('?intake=1&arbor2room=day');
  await ev("window.wrizoSetWritingGoal({ n: 40, unit: 'words' }); null");
  await soft(`(() => { try { return JSON.parse(localStorage.getItem('wrizo-reorg-prefs')).goal.n === 40; } catch { return false; } })()`, 15000);
  await sleep(1500);
  const fact0 = await ev(FACT);
  const dev0 = await ev(DEVICE_GOAL);
  const pressed5 = await write();
  await app.typeKeys('one two three four five ');
  await sleep(1800);
  const row5 = await ev(ROW);
  const fact1 = await ev(FACT);
  await sleep(2500);
  const fact2 = await ev(FACT);
  const hash5 = await ev('location.hash');
  await ev('window.wrizoFlushNow && window.wrizoFlushNow(); null');
  await app.reload();
  await soft("!document.querySelector('.wz-splash')", 25000);
  await sleep(4500);
  const fact3 = await ev(FACT);
  const dev3 = await ev(DEVICE_GOAL);
  const row6 = await ev(ROW);
  ok('S5 the account goal fact is the same before the visit, during it (twice) and after a reload made in the middle of it, while the visit is on ("5 / 250 words")',
    pressed5 && row5 === '5 / 250 words' && typeof fact0 === 'string' && fact0.includes('"n":40') && fact1 === fact0 && fact2 === fact0 && fact3 === fact0, { pressed5, row5, hash5, fact0, fact1, fact2, fact3 });
  ok('S6 a window opened on the account in the middle of the visit (the fresh boot) shows her goal: the device key reads as hers, no "250", and the fact is hers', dev3 === dev0 && !String(dev3).includes('250') && !String(fact3).includes('250') && !/250/.test(String(row6)), { dev0, dev3, fact3, row6 });

  // S7: the sources. The mirror, the Sliver's goal row and the Session's goal row read her saved goal; the pure rule is shown to fail on a mirror that reads the visit's.
  const fs = await import('node:fs');
  const src = (p) => fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const bodyOf = (s, head) => { const i = s.indexOf(head); if (i < 0) return ''; const j = s.indexOf('\n}\n', i); return s.slice(i, j < 0 ? undefined : j); };
  const readsSaved = (body) => /useSavedWritingGoal\(\)/.test(body) && !/useWritingGoal\(\)/.test(body);
  const mirror = bodyOf(src('store/writingGoalPref.ts'), 'export function useWritingGoalMirror');
  const progressFields = bodyOf(src('components/Sliver.tsx'), 'function ProgressFields(');
  const session = bodyOf(src('reorg/session/SessionGroup.tsx'), 'export function SessionGroup(');
  const mutant = mirror.replace('useSavedWritingGoal()', 'useWritingGoal()');
  ok('S7 the mirror, the Sliver\'s goal fields and the Session\'s goal row read her SAVED goal; a mirror pointed back at the visit\'s goal is CAUGHT',
    mirror !== '' && readsSaved(mirror) && readsSaved(progressFields) && readsSaved(session) && mutant !== mirror && readsSaved(mutant) === false, { mirror: readsSaved(mirror), progressFields: readsSaved(progressFields), session: readsSaved(session), mutantCaught: readsSaved(mutant) === false });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-250 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-250 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
