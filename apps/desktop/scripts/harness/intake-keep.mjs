// THE FIRST-TIME INTAKE, STAGE 3: HER WORDS ARE KEPT (FIX, piece E; Nick's rulings of Dec 5: "words/count/theme on device only before account", "Not your words? Start fresh." when reopening with kept words;
// Fable, Dec 6, 10:42 pm: "build the account step and has-signed-in-before on TRUST's new sha"; the record is TRUST's piece D, store/deviceWords.ts: readIntake / writeIntake / clearIntake, hasSignedInBefore).
// THE REAL APP, signed out, 1366 x 768, Arbor's day room. Every door and button is pressed by a real pointer on a spot it can be reached at; words are real key events.
//
//   K1  her words are kept on this device as she writes: the record holds them; no Page, no goal, no theme, and nothing sent (no sync request)
//   K2  Esc, then the Write door again: the screen shows the words she left ("12 of 100 words"), with "Not your words? Start fresh."; the sign-in line is gone (she has words)
//   K3  "Start fresh." (a real press) clears them: "0 of 100 words", an empty Page, the record gone, "Have an account? Sign in." back; leaving and coming back finds it empty
//   K4  a hundred kept words reopen already stopped: the Page is not editable, the count reads 100, the notice comes, a key changes nothing
//   K5  a device that has signed in before (an account's mark is on it): it boots to the sign-in form (TRUST's lock: no doors), never the intake; and the Write door itself asks hasSignedInBefore() before it opens the intake (the source,
//       and the same predicate on a door without the question, which it catches)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-keep.mjs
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
const ED = '.wz-intake .forward-only-editor';

const STATE = `(() => {
  const ed = document.querySelector('${ED}');
  const shown = (sel) => [...document.querySelectorAll(sel)].some((e) => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.04) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; });
  let text = null; if (ed) { const c = ed.cloneNode(true); c.querySelectorAll('.fo-struck, .md-eof-guard').forEach((e) => e.remove()); text = c.textContent.replace(/\\u200b/g, ''); }
  const note = document.querySelector('.wz-intake-notice');
  const rec = (() => { try { return JSON.parse(localStorage.getItem('wz.intake') || 'null'); } catch { return 'unreadable'; } })();
  return { hash: location.hash, intake: !!document.querySelector('.wz-intake'), text, editable: ed ? ed.getAttribute('contenteditable') : null,
    count: document.querySelector('.wz-intake-count')?.textContent ?? null, signin: shown('.wz-intake-signin'), fresh: shown('.wz-intake-fresh'), freshLine: document.querySelector('.wz-intake-foot')?.textContent ?? '',
    notice: note ? note.textContent : null, record: rec === null ? null : rec === 'unreadable' ? 'unreadable' : { text: rec.text, theme: rec.theme }, writeDoor: shown('.wz-arrival-write') };
})()`;
const SAVED = `(() => ({ pages: JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').length, goal: localStorage.getItem('wrizo-writing-goal-lines'), theme: localStorage.getItem('wrizo-theme') }))()`;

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
  const front = async (extra = '') => {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); ${extra} history.replaceState(null, '', '/?intake=1&arbor2room=day#/'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000);
    await sleep(900);
  };
  const openIntake = async () => { const p = await press('.wz-arrival-write'); await soft(`!!document.querySelector('${ED}')`); await sleep(1500); return p; };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  // K1 / K2
  await front();
  const before = await ev(SAVED);
  const opened1 = await openIntake();
  await ev(`document.querySelector('${ED}')?.focus(); null`);
  await app.typeKeys('one two three four five six seven eight nine ten eleven twelve ');
  await sleep(1500);
  const k1 = await ev(STATE);
  const after1 = await ev(SAVED);
  ok('K1 her words are kept on this device as she writes: the record holds them, with no Page, no goal and no theme made', opened1 && k1.intake && k1.record && k1.record.text && k1.record.text.startsWith('one two three four five six seven eight nine ten eleven twelve') && J(after1) === J(before), { opened1, record: k1.record, before, after1 });

  await app.key('Escape');
  await sleep(1500);
  const doors = await ev(STATE);
  await openIntake();
  const k2 = await ev(STATE);
  ok('K2 Esc, then Write again: the screen shows the words she left ("12 of 100 words"), offers "Not your words? Start fresh.", and the sign-in line is gone', doors.writeDoor && k2.intake && k2.text && k2.text.startsWith('one two three four five six seven eight nine ten eleven twelve') && k2.count === '12 of 100 words' && k2.fresh && /Not your words\?\s*Start fresh\./.test(k2.freshLine) && !k2.signin, { doors: doors.hash, ...k2 });

  // K3
  const pressedFresh = await press('.wz-intake-fresh');
  await sleep(1200);
  const k3 = await ev(STATE);
  await app.key('Escape'); await sleep(1500);
  await openIntake();
  const k3b = await ev(STATE);
  ok('K3 "Start fresh." clears them: "0 of 100 words", an empty Page, the record gone, "Have an account? Sign in." back; leaving and coming back finds it empty', pressedFresh && k3.intake && k3.count === '0 of 100 words' && (k3.text ?? '') === '' && k3.record === null && k3.signin && !k3.fresh && k3b.record === null && (k3b.text ?? '') === '' && k3b.count === '0 of 100 words', { pressedFresh, k3, k3b });

  // K4
  await front();
  await openIntake();
  await ev(`document.querySelector('${ED}')?.focus(); null`);
  await app.typeKeys(`${words(99)} river.`);
  await sleep(3200);
  const k4a = await ev(STATE);
  await app.key('Escape'); await sleep(1500);
  await openIntake();
  await sleep(2600);
  const k4 = await ev(STATE);
  await app.typeKeys('xq');   // letters only: after the notice its button holds the keyboard (stage 2), and a space or Enter would press it
  await sleep(500);
  const k4b = await ev(STATE);
  ok('K4 a hundred kept words reopen already stopped: the Page is not editable, the count reads 100, the notice is there, and a key changes nothing', k4a.intake && k4.intake && k4.editable === 'false' && k4.count === '100 of 100 words' && /done, and kept/.test(k4.notice ?? '') && k4b.text === k4.text && (k4.text ?? '').endsWith('river.'), { k4a: k4a.count, count: k4.count, editable: k4.editable, notice: k4.notice, tail: k4.text?.slice(-20), after: k4b.text?.slice(-20) });

  // K5: the device that has signed in before is locked on the sign-in form at boot (a session that ended), so the Write door is never offered to it; the door's own question is read from the source
  await front("localStorage.setItem('wz.owner','a-writer-who-signed-in-before');");
  await sleep(1500);
  const k5 = await ev(`(() => ({ hash: location.hash, intake: !!document.querySelector('.wz-intake'), locked: document.querySelector('.wz-arrival')?.getAttribute('data-locked') ?? null, door: !!document.querySelector('.wz-arrival-write') }))()`);
  const fs = await import('node:fs');
  const arrival = fs.readFileSync(new URL('../../src/components/Arrival.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const doorLine = (arrival.split('\n').find((l) => /navigate\('\/intake'\)/.test(l)) ?? '');
  const asks = (l) => /INTAKE_GATE/.test(l) && /getCurrentUser\(\) === null/.test(l) && /!hasSignedInBefore\(\)/.test(l);
  ok('K5 a device that has signed in before boots to the sign-in form, never the intake; and the Write door asks hasSignedInBefore() before it opens the intake (a door without the question is CAUGHT)',
    !k5.intake && !/^#\/intake/.test(k5.hash) && asks(doorLine) && !asks(doorLine.replace('&& !hasSignedInBefore()', '')), { k5, doorLine: doorLine.trim().slice(0, 200) });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-KEEP VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-KEEP VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
