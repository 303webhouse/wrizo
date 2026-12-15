// ARBOR v2 MOCKUP - §14 items 2-3, BROWSER half (the pure regrouping is arbor2-23-unit.mjs). Behind ?arbor2=1, Arbor only.
// Fable's ruling 3: the drawers' internal cloth tabs + the Board tab are allowed behind the flag; the Board tab reuses the Graft picker (no new
// behaviour); drawers stay flush; THE PAGE NEVER MOVES. FIX reviews before anything leaves the flag.
//
//   D1  Free Write: the Tools tab row is FONT | INK (the theme's words); picking INK puts the page in ink (the grip's pen mark shows), picking
//       FONT returns it to text - the tab IS the instrument switch
//   D2  Draft: the row is FONT | FORMAT | PRESETS; each tab shows only its sections (Font: the typeface; Format: the format section;
//       Presets: the templates), and switching tabs never moves the page or the left edge tab
//   B1  Tutor drawer: three tabs TUTOR | GRAFTS | BOARD; BOARD shows "+ Graft..." and no Cards/Sources/Pages group; GRAFTS shows no Boards group
//   B2  the BOARD tab's "+ Graft..." opens the same picker (GraftPicker), and choosing nothing changes nothing (localStorage byte-equal)
//   F0  flag OFF: Free Write's row is still TEXT | INK (today's), Tutor still TUTOR | GRAFTS
import fs from 'node:fs';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
// census (a), Nov 10 (Fable's ruling; Chat 1's option (1)): this file runs with the browser clock pinned to midday - the room is DAY unless a step
// sets its own - and the pin is cleared in a finally (scripts/frames/mockup-kit.mjs pinClock / unpinClock; held by arbor2-room-guard.mjs G4)
import { pinClock, unpinClock } from '../frames/mockup-kit.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const SHOTS = process.env.ARBOR_SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// r9 DRIVER PIN (not an assertion): unset, the room now follows the CLOCK (Fable, Nov 1: Follow the clock / Always day / Always night) and
// the runner's clock is UTC. This file's checks were written for the room the page tone gave (dark = night, light = day), so after every
// flagged reload it chooses that room explicitly (data-room: Always night / Always day). The clock itself is proven in frames/arbor2-r9.mjs.
const pinRoom = (app) => app.evalJs("(() => { const r = document.documentElement; if (/[?&]arbor2=1/.test(location.search)) r.setAttribute('data-room', r.getAttribute('data-page') === 'dark' ? 'dark' : 'light'); })()");
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sameRect = (a, b) => !!a && !!b && ['x', 'y', 'w', 'h'].every((k) => Math.abs(a[k] - b[k]) <= 0.5);
const snap = async (app, name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
const splashGone = (app) => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
const setFlag = async (app, on) => {
  await app.evalJs(`history.replaceState(null, '', ${JSON.stringify(on ? '/?arbor2=1' : '/')} + location.hash)`);
  await app.reload(); await pinRoom(app); await splashGone(app); await sleep(400);
};
// (r8: the Room switch lives in the Mood menu, folded by default - the driver opens Mood first when the label is not on screen; no assertion changed)
// (r10 driver fix, no assertion changed: the Room row's buttons read "Day" / "Night" again - the Wrizors, Nov 1, spec §2e - so r9's mapping retires)
// (r17 driver: the Room row left the Mood menu for the Themes menu, under Page - the Wrizors' note, Nov 2 - with the words Light · Dark · By the clock.
// It opens the Themes pop-out, presses the word and closes the pop-out again, as a writer would. No assertion changed.)
// PARKED - SUPERSEDED (Fable, Dec 4, 10:41 pm: one choice, one name - the clock is "Automatic" in Arbor too, and Settings' row is "Shade", its two "Cool" and "Warm"; the driver presses the button by its name). The line, verbatim:
// const ROOM_WORD = { day: 'Light', night: 'Dark', clock: 'By the clock', Day: 'Light', Night: 'Dark', 'By the clock': 'By the clock' };
const ROOM_WORD = { day: 'Light', night: 'Dark', clock: 'Automatic', Day: 'Light', Night: 'Dark', 'By the clock': 'Automatic' };
// (driver fix after run 41575575711, no assertion changed: opening the Themes menu shuts the Tools drawer - main's Cascade band, requestOpen
// ('cascade') - which the Mood route never did; the picker reopens the Tools drawer when it was open before)
// PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the tone is a picture that carries its name). The original, verbatim:
// const b = row && [...row.querySelectorAll('.mode-seg button')].find((x) => x.textContent.trim() === text); if (b) b.click(); if (!was) strip.click();
const pickThemesRoom = (app, which) => app.evalJs(`(async () => { const text = ${JSON.stringify(ROOM_WORD[which] ?? which)}; const strip = document.querySelector(".wz-strip-item[data-category='theme']"); if (!strip) return false;
  const tools = !!document.querySelector(".wz-sliver[data-open='true']");
  const was = strip.getAttribute('aria-pressed') === 'true'; if (!was) strip.click(); const t0 = performance.now();
  while (!document.querySelector('.wz-theme-picker') && performance.now() - t0 < 2000) await new Promise((r) => requestAnimationFrame(r));
  const row = [...document.querySelectorAll('.wz-theme-picker .mode-crow')].find((r) => r.querySelector(':scope > span')?.textContent.trim() === 'Room');
  const b = row && [...row.querySelectorAll('.mode-seg button')].find((x) => x.getAttribute('aria-label') === text); if (b) b.click(); if (!was) strip.click();
  for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
  if (tools && !document.querySelector(".wz-sliver[data-open='true']")) { document.querySelector('.wz-sliver-grip')?.click(); for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); }
  return !!b; })()`);
const pickBarMood = async (app, label0) => { const label = label0; await app.evalJs(`(() => { if ([...document.querySelectorAll('.arbor2-bar-opt')].some((x) => x.textContent.trim() === ${JSON.stringify(label)})) return; const m = [...document.querySelectorAll('.arbor2-bar-head')].find((h) => /^Mood/.test(h.textContent.trim()) && h.getAttribute('aria-expanded') !== 'true'); if (m) m.click(); })()`); await new Promise((r) => setTimeout(r, 150)); return app.evalJs(`(() => { const b = [...document.querySelectorAll('.arbor2-bar-opt')].find((x) => x.textContent.trim() === ${JSON.stringify(label)}); if (b) b.click(); return !!b; })()`); };
const pickBar = (app, label) => (['Day', 'Night', 'By the clock'].includes(label) ? pickThemesRoom(app, label) : pickBarMood(app, label));
const clickSel = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (b) b.click(); return !!b; })()`);
const clickText = (app, sel, text) => app.evalJs(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => (x.textContent || '').trim().toLowerCase() === ${JSON.stringify(text.toLowerCase())}); if (b) b.click(); return !!b; })()`);

const READ = `(() => {
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const tabsOf = (prefix) => [...document.querySelectorAll('.wz-drawer-tab')].filter((b) => b.id.startsWith(prefix)).map((b) => ({ id: b.id.slice(prefix.length), word: b.textContent.trim(), on: b.getAttribute('data-on') }));
  const heads = [...document.querySelectorAll('.wz-sliver-body .wz-sliver-h')].filter(shown).map((h) => h.textContent.trim());
  const pane = document.querySelector('[data-links-pane]');
  return {
    page: rect(document.querySelector('.mode-page')), gripL: rect(document.querySelector('.wz-sliver-grip')),
    left: tabsOf('wz-sliver-tab-'), right: tabsOf('wz-tutor-tab-'), heads,
    inkMark: !!document.querySelector('.wz-sliver-grip-mark[data-instrument="ink"]'),
    pane: pane ? { add: !!pane.querySelector('[data-graft-add]'), groups: [...pane.querySelectorAll('[data-graft-group]')].map((g) => g.getAttribute('data-graft-group')) } : null,
    picker: !!document.querySelector('.wz-graft-picker, [data-graft-picker]'),
    ls: JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])),
  };
})()`;
const read = (app) => app.evalJs(READ);

await withHarness(async (app) => { await pinClock(app, 12); try {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4');");
  await app.reload(); await pinRoom(app);
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await splashGone(app); await sleep(600);

  // F0: flag off, today's rows
  const off = await read(app);
  ok('F0 flag OFF: Free Write\'s Tools row is TEXT | INK and the Tutor row TUTOR | GRAFTS (today\'s)', off.left.map((x) => x.id).join() === 'text,ink' && off.right.map((x) => x.id).join() === 'tutor,links', JSON.stringify({ l: off.left, r: off.right }));

  await setFlag(app, true);
  await pickBar(app, 'Night'); await sleep(250);

  // D1: Free Write - FONT | INK, the ink tab is the instrument
  await clickSel(app, '.wz-sliver-grip'); await sleep(500);
  const fw = await read(app);
  // PARKED 2026-10-31 (SUPERSEDED, r5, run 41240761804: spec §9c - three cloths per drawer; the Font tab folds into Format, the main tab). Original, verbatim:
  // ok('D1 Free Write: the Tools row is FONT | INK in the theme\'s words', fw.left.map((x) => x.id).join() === 'type,ink' && fw.left[0]?.word.toLowerCase() === 'font', JSON.stringify(fw.left));
  // SUCCESSOR D1b: Free Write's Tools row is FORMAT | INK in the theme's words.
  ok('D1b Free Write: the Tools row is FORMAT | INK in the theme\'s words', fw.left.map((x) => x.id).join() === 'format,ink' && fw.left[0]?.word.toLowerCase() === 'format', JSON.stringify(fw.left));
  await clickSel(app, '#wz-sliver-tab-ink'); await sleep(400);
  const fwInk = await read(app);
  await snap(app, 'item2-night-freewrite-ink-tab');
  // PARKED 2026-10-31 (SUPERSEDED, r5, run 41240761804: spec §9c - there is no Font tab to return by; Format is). Original, verbatim:
  // await clickSel(app, '#wz-sliver-tab-type'); await sleep(400);
  // const fwText = await read(app);
  // ok('D1 the INK tab IS the instrument: picking it puts the page in ink (pen mark), FONT returns it to text', fwInk.inkMark && !fwText.inkMark && fwInk.left.find((x) => x.id === 'ink')?.on === 'true', JSON.stringify({ ink: fwInk.inkMark, text: fwText.inkMark }));
  // SUCCESSOR D1c: the INK tab is the instrument; FORMAT returns the page to text.
  await clickSel(app, '#wz-sliver-tab-format'); await sleep(400);
  const fwText = await read(app);
  ok('D1c the INK tab IS the instrument: picking it puts the page in ink (pen mark), FORMAT returns it to text', fwInk.inkMark && !fwText.inkMark && fwInk.left.find((x) => x.id === 'ink')?.on === 'true', JSON.stringify({ ink: fwInk.inkMark, text: fwText.inkMark }));
  ok('D1 the page never moves while the tabs change', sameRect(fwInk.page, off.page) && sameRect(fwText.page, off.page), JSON.stringify({ ink: fwInk.page, text: fwText.page, off: off.page }));
  await clickSel(app, '.wz-sliver-grip'); await sleep(400);

  // D2: Draft - FONT | FORMAT | PRESETS
  const toDraft = await clickText(app, '.desk-mode-tab', 'Draft'); await sleep(900);
  await clickSel(app, '.wz-sliver-grip'); await sleep(500);
  const dr = await read(app);
  // PARKED 2026-10-31 (SUPERSEDED, r5, run 41240761804: spec §9c - Draft's Tools row is FORMAT | PRESETS; the loop below walks those two, so the
  // per-tab "never move" check runs twice, not three times). Original, verbatim:
  // ok('D2 Draft: the Tools row is FONT | FORMAT | PRESETS', toDraft && dr.left.map((x) => x.id).join() === 'type,format,presets', JSON.stringify({ toDraft, tabs: dr.left }));
  // const seen = {};
  // for (const tab of ['type', 'format', 'presets']) {
  // SUCCESSOR D2b: Draft's Tools row is FORMAT | PRESETS.
  ok('D2b Draft: the Tools row is FORMAT | PRESETS', toDraft && dr.left.map((x) => x.id).join() === 'format,presets', JSON.stringify({ toDraft, tabs: dr.left }));
  const seen = {};
  for (const tab of ['format', 'presets']) {
    await clickSel(app, `#wz-sliver-tab-${tab}`); await sleep(350);
    const s = await read(app);
    seen[tab] = s.heads;
    ok(`D2 Draft ${tab}: the page and the left edge tab never move`, sameRect(s.page, dr.page) && sameRect(s.gripL, dr.gripL), JSON.stringify({ page: s.page, grip: s.gripL }));
    for (const room of ['night', 'day']) { await pickBar(app, room === 'night' ? 'Night' : 'Day'); await sleep(200); await snap(app, `item2-${room}-draft-${tab}-tab`); }
  }
  const has = (tab, word) => seen[tab].some((h) => h.toLowerCase().startsWith(word));
  // PARKED 2026-10-31 (SUPERSEDED, r5, run 41240761804: spec §9c - the font is on the Format tab now). Original, verbatim:
  // ok('D2 each tab shows its own sections: Font has the font only; Format has Format, not Presets; Presets has Presets, not Format',
  //   has('type', 'font') && !has('type', 'format') && has('format', 'format') && !has('format', 'templates') && !has('format', 'presets') && (has('presets', 'templates') || has('presets', 'presets')) && !has('presets', 'format'),
  //   JSON.stringify(seen));
  // SUCCESSOR D2c: Format has the font AND Format (not Presets); Presets has Presets (not Format, not the font).
  ok('D2c each tab shows its own sections: Format has the font and Format, not Presets; Presets has Presets, not Format or the font',
    has('format', 'font') && has('format', 'format') && !has('format', 'templates') && !has('format', 'presets') && (has('presets', 'templates') || has('presets', 'presets')) && !has('presets', 'format') && !has('presets', 'font'),
    JSON.stringify(seen));
  await clickSel(app, '.wz-sliver-grip'); await sleep(400);

  // B1 / B2: the Tutor drawer's Board tab
  await pickBar(app, 'Night'); await sleep(200);
  await clickSel(app, '.wz-tutor-grip'); await sleep(500);
  const tu = await read(app);
  ok('B1 the Tutor row is TUTOR | GRAFTS | BOARD', tu.right.map((x) => x.id).join() === 'tutor,links,board', JSON.stringify(tu.right));
  await clickSel(app, '#wz-tutor-tab-board'); await sleep(400);
  const bd = await read(app);
  await snap(app, 'item3-night-board-tab');
  // PARKED 2026-11-08 (SUPERSEDED by Fable's ruling A1 on the Nick walk, Nov 8 - walk-triage.txt A1: "BOARD shows Board's, never the Graft row";
  // "+ Graft..." is GRAFTS' alone now; off the flag there is no BOARD view, so the ruling is Arbor's). Original, verbatim:
  // ok('B1 BOARD: "+ Graft..." is there and no Cards / Sources / Pages group is drawn', !!bd.pane && bd.pane.add && !bd.pane.groups.some((g) => ['Cards', 'Sources', 'Pages', 'SharedTags'].includes(g)), JSON.stringify(bd.pane));
  // SUCCESSOR B1c: BOARD draws no "+ Graft..." and no Cards / Sources / Pages group.
  // SUPERSEDED (Dec 14, CHAT 1 for POLISH's Board tab `e64f4190f`, cleared by Fable Dec 13, 6:55 am and 12:52 pm: with no board joined to the page, the Board tab says "No boards here yet." and keeps the "+ Source..." picker beside it as the one next step). The original, verbatim:
  // ok('B1c BOARD: no "+ Graft..." (GRAFTS\' alone) and no Cards / Sources / Pages group is drawn', !!bd.pane && !bd.pane.add && !bd.pane.groups.some((g) => ['Cards', 'Sources', 'Pages', 'SharedTags'].includes(g)), JSON.stringify(bd.pane));
  ok('B1c BOARD: no Cards / Sources / Pages group is drawn (the empty Board tab keeps the "+ Source..." picker beside its line)', !!bd.pane && bd.pane.add === true && !bd.pane.groups.some((g) => ['Cards', 'Sources', 'Pages', 'SharedTags'].includes(g)), JSON.stringify(bd.pane));
  await clickSel(app, '#wz-tutor-tab-links'); await sleep(400);
  const gr = await read(app);
  ok('B1 GRAFTS: no Boards group is drawn there', !!gr.pane && gr.pane.add && !gr.pane.groups.includes('Boards'), JSON.stringify(gr.pane));
  // PARKED 2026-11-08 (SUPERSEDED by Fable's ruling A1 on the Nick walk, Nov 8 - walk-triage.txt A1: "BOARD shows Board's, never the Graft row";
  // the picker opened from BOARD's "+ Graft...", which BOARD no longer draws). Original, verbatim:
  // await clickSel(app, '#wz-tutor-tab-board'); await sleep(300);
  // const lsBefore = (await read(app)).ls;
  // await clickSel(app, '[data-graft-add]'); await sleep(500);
  // const pk = await app.evalJs("(() => { const a = document.querySelector('[data-graft-add]'); return a ? a.getAttribute('aria-expanded') : null; })()");
  // await snap(app, 'item3-night-board-picker');
  // await app.key('Escape'); await sleep(300);
  // const lsAfter = (await read(app)).ls;
  // ok('B2 BOARD\'s "+ Graft..." opens the same picker, and choosing nothing changes nothing', pk === 'true' && lsAfter === lsBefore, JSON.stringify({ expanded: pk }));
  // SUCCESSOR B2b: GRAFTS' "+ Graft..." opens the picker, and choosing nothing changes nothing.
  await clickSel(app, '#wz-tutor-tab-links'); await sleep(300);
  const lsBefore = (await read(app)).ls;
  await clickSel(app, '[data-graft-add]'); await sleep(500);
  const pk = await app.evalJs("(() => { const a = document.querySelector('[data-graft-add]'); return a ? a.getAttribute('aria-expanded') : null; })()");
  await snap(app, 'item3-night-grafts-picker');
  await app.key('Escape'); await sleep(300);
  const lsAfter = (await read(app)).ls;
  ok('B2b GRAFTS\' "+ Graft..." opens the picker, and choosing nothing changes nothing', pk === 'true' && lsAfter === lsBefore, JSON.stringify({ expanded: pk }));
  // SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): `off.page` is the page before the Tutor opened, and Free Write's page is the Typewriter's zoom now; the claim is about the TABS. The original check, verbatim:
  //   ok('B1 the page never moved through the Tutor tabs', sameRect(bd.page, off.page) && sameRect(gr.page, off.page), JSON.stringify(bd.page));
  ok('B1 [Free Write = Typewriter successor] the page never moved through the Tutor tabs: its rect is the same on TUTOR, BOARD and GRAFTS (all read with the Tutor open)', !!tu.page && !!bd.page && !!gr.page && sameRect(tu.page, bd.page) && sameRect(bd.page, gr.page), JSON.stringify({ tutor: tu.page, board: bd.page, grafts: gr.page, before: off.page }));
  await setFlag(app, false);
  return checks;
} finally { await unpinClock(app); } }, { label: 'arbor2-23' });

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nARBOR2-23 VERIFY: PASS (${checks.length} checks)` : `\nARBOR2-23 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
