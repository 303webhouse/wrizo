// THE FIRST-TIME INTAKE IS ON FOR EVERYONE (FIX; Nick, Dec 16, 6:18 pm: what is decided goes live for everyone; Fable, Dec 16, 6:20 pm: the default becomes ON, ?intake=0 still turns it off on a device).
// THE REAL APP, signed out (WS_ANON), 1366 x 768 unless a check says otherwise. No check but O2 and O4 puts anything about the intake in the address. Doors are pressed by a real pointer on a spot they can be reached at.
//
//   O1  a device that was never asked anything: Write opens the 100-word screen
//   O2  ?intake=0: Write opens a Page, as before the intake
//   O3  ...and the device stays off at the next open, with nothing in the address
//   O4  ?intake=1 turns it on again, and it stays on at the next open
//   O5  the sign-in pop-up's way to a new account is "New to Wrizo? Write your first 100 words ›"; Arbor's doors carry no Create Account link (Nick's ruling 8, Dec 5)
//   O6  THE STRANDING CASE: a device already holding a Page she wrote signed out keeps its Write door (no intake in front of her own words), and her Page is as she left it
//   O7  a device holding only a blank Page holds no writing: Write opens the 100-word screen
//   O8  390 x 844, a device with nothing on it: the phone's line and Sign In, no doors
//   O9  390 x 844, a device holding a Page she wrote signed out: her doors are there, not the phone's line
//   O10 that device at 1366: Arbor's Create Account link is there, and it opens the create-account box, not the 100-word screen
//   O11 that device: the sign-in pop-up's way to a new account opens the create-account box, not the 100-word screen
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-on-dec16.mjs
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
const HERS = 'the river was higher than it had been all spring';

const STATE = `(() => {
  const shown = (sel) => [...document.querySelectorAll(sel)].some((e) => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; });
  return { hash: location.hash, search: location.search, intake: !!document.querySelector('.wz-intake'), phoneFront: shown('.wz-phonefront'), writeDoor: !!document.querySelector('.wz-arrival-write'),
    create: shown('.arbor2-door-create'), key: localStorage.getItem('wrizo-intake'),
    pages: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => !e.deletedAt).map((e) => e.text || '') };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return top && (top === e || e.contains(top)) ? { x, y } : null; })()`);
  const press = async (sel) => {
    await soft(`!!(() => { const e = document.querySelector(${J(sel)}); return e && !e.disabled && e.getBoundingClientRect().width > 3; })()`);
    let p = null;
    for (let i = 0; i < 20 && !p; i += 1) { await sleep(500); p = await spot(sel); }   // a door can be enabled while it is still hidden
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200); return true;
  };
  // the front door, with the address's query as asked. keep = the device as it stands; page = a Page made through the app's own seam, with these words, before the door is read
  const front = async (query, { keep = false, page: hers = null, phone = false } = {}) => {
    if (!keep) await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); Storage.prototype.setItem = () => {}; null`);   // the leaving document flushes its cache on the way out: it must not write the last case's Pages back
    await ev(`history.replaceState(null, '', ${J(`/${query}#/`)}); null`);
    await app.reload();
    if (hers !== null) {
      await soft("typeof window.wrizoCreateJournalPage === 'function'", 25000);
      await ev(`window.wrizoCreateJournalPage({ text: ${J(hers)}, origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
      await app.reload();
    }
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft(phone ? "!!document.querySelector('.wz-phonefront, .wz-arrival-write')" : "!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000);
    await sleep(900);
  };
  const write = async () => {
    const pressed = await press('.wz-arrival-write');
    await soft("!!document.querySelector('.forward-only-editor') || !!document.querySelector('.wz-chooser')");
    return { pressed, ...(await ev(STATE)) };
  };
  const toPage = (s) => s.pressed && !s.intake && /^#\/page\//.test(s.hash);
  const toIntake = (s) => s.pressed && s.intake && s.hash === '#/intake';

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  await front('');
  const o1 = await write();
  ok('O1 a device that was never asked anything: Write opens the 100-word screen', toIntake(o1) && o1.search === '' && o1.key === null, o1);

  await front('?intake=0');
  const o2 = await write();
  ok('O2 ?intake=0: Write opens a Page, as before the intake', toPage(o2), o2);
  await front('', { keep: true });
  const o3 = await write();
  ok('O3 the device stays off at the next open, with nothing in the address', toPage(o3) && o3.search === '', o3);

  await front('?intake=0');
  await front('?intake=1', { keep: true });
  await front('', { keep: true });
  const o4 = await write();
  ok('O4 ?intake=1 turns it on again, and it stays on at the next open', toIntake(o4) && o4.search === '', o4);

  await front('');
  await soft("!!document.querySelector('.wz-arrival-signin')");
  await sleep(2500);   // the Create Account link came in with the doors: give it the doors' own time before it is called absent
  const doors = await ev(STATE);
  const opened = await press('.wz-arrival-signin');
  await soft("!!document.querySelector('.wz-popout-switch')");
  const link = await ev("(document.querySelector('.wz-popout-switch')?.textContent || '').replace(/\\s+/g, ' ').trim()");
  ok('O5 the sign-in pop-up says "New to Wrizo? Write your first 100 words ›" and Arbor\'s doors carry no Create Account link', opened && !doors.create && link === 'New to Wrizo? Write your first 100 words ›', { opened, create: doors.create, link });

  await front('', { page: HERS });
  const before = await ev(STATE);
  const o6 = await write();
  ok('O6 a device holding a Page she wrote signed out keeps its Write door: a Page opens, not the 100-word screen, and hers is as she left it', before.pages.includes(HERS) && toPage(o6) && o6.pages.includes(HERS), { before, after: o6 });

  await front('', { page: '   ' });
  const o7 = await write();
  ok('O7 a device holding only a blank Page holds no writing: Write opens the 100-word screen', toIntake(o7), o7);

  const BOX = `({ stage: document.querySelector('.wz-arrival')?.getAttribute('data-stage') ?? null, hash: location.hash, intake: !!document.querySelector('.wz-intake') })`;
  await front('', { page: HERS });
  await soft(`${STATE}.create`, 20000);   // the link comes in with the doors: read once it is drawn
  const linkThere = await ev(STATE);
  const linkPressed = await press('.arbor2-door-create');
  await soft("document.querySelector('.wz-arrival')?.getAttribute('data-stage') === 'account'");
  const o10 = await ev(BOX);
  ok('O10 a device holding a Page she wrote signed out: Arbor\'s Create Account link is there and opens the create-account box, not the 100-word screen', linkThere.pages.includes(HERS) && linkThere.create && linkPressed && o10.stage === 'account' && !o10.intake && o10.hash !== '#/intake', { linkThere, linkPressed, o10 });

  await front('', { page: HERS });
  const signinPressed = await press('.wz-arrival-signin');
  await soft("!!document.querySelector('.wz-popout-switch')");
  const offered = await ev("({ intake: !!document.querySelector('.wz-popout-intake'), words: (document.querySelector('.wz-popout-switch')?.textContent || '').replace(/\\s+/g, ' ').trim() })");
  const switchPressed = await press('.wz-popout-switch');
  await soft("document.querySelector('.wz-arrival')?.getAttribute('data-stage') === 'account'");
  const o11 = await ev(BOX);
  ok('O11 that device: the sign-in pop-up\'s way to a new account opens the create-account box, not the 100-word screen', signinPressed && !offered.intake && !/100 words/.test(offered.words) && switchPressed && o11.stage === 'account' && !o11.intake && o11.hash !== '#/intake', { signinPressed, offered, switchPressed, o11 });

  await app.emulateDpr(1, 390, 844);
  await front('', { phone: true });
  const o8 = await ev(STATE);
  ok('O8 390 wide, nothing on the device: the phone\'s line and Sign In, no doors', o8.phoneFront && !o8.writeDoor, o8);

  await front('', { phone: true, page: HERS });
  const o9 = await ev(STATE);
  ok('O9 390 wide, a Page she wrote signed out on the device: her doors are there, not the phone\'s line', !o9.phoneFront && o9.writeDoor && o9.pages.includes(HERS), o9);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE ON VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE ON VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
