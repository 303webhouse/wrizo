// THE "MODE ON" NOTICE AND FLUX'S GLITCH SWITCH (the flourish spec draft 2, ruled by Nick Nov 26 3:04 pm: §2 and §4.1; Fable's order 3:15 pm, POLISH).
// THE REAL APP in each theme's own look, signed out. §7 (Nick, 4:14 pm): each theme's flourish is ON until she turns it off in that theme - saved as the
// account facts flourishOff.<theme> and distractionFree (users.prefs; store/flourish.ts) - and the older shared style no longer decides. Arbor's flourish is
// the Rhizome, Flux's Glitch, Machina's Run, each with Progress counting words and a goal set. WS_FLOURISH=1 asks the driver for the real default.
//   F   by default each theme draws its flourish (the style still saying Bar); turned off, it does not: Arbor's bar, Machina's plain row
//   K   one theme's off leaves the other themes' and her other saved preferences as they are; Machina's "Use Theme Progress Tracker" brings the Run back
//   DF  Distraction Free: no flourish drawn and no notice, in every theme
//   N1  a theme that opens with its flourish on shows ONE quiet status line under the meter, in the theme's words, with its Turn off, and names Distraction Free (§7.1)
//   N2  it covers neither the page nor the page count, stands inside the window, never moves the page (coming or going), and does not animate
//       (no flash, nothing to still under reduced motion or Ambiance 0)
//   N3  it never takes focus; typing lands while it stands; her first key takes it away
//   N4  with no key it leaves by itself after about 6 s
//   N5  Turn off turns off that theme's flourish only (flourishOff.<theme>), keeps her focus, and says where to turn it back on,
//       and that line leaves by itself
//   N6  once per opening: another page shows nothing; switching the theme away and back shows it again
//   N7  a theme that opens with its flourish off shows nothing
//   S   (Flux) the GLITCH switch stands beside the page count at 1366, 1536 and 2560, off the page; on by default; pressing it flips flourishOff.flux, keeps her
//       focus and never moves the page; not drawn when Progress does not count words
//   MUT the notice forced onto the page turns N2's reading red
// Run: node scripts/harness/flourish-notice.mjs   (from apps/desktop, dist-web built)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// the app's switch (Dec 5): pressed with a real pointer, and only if it does not already read as wanted; false when no pointer can reach it
async function appSwitch(app, sel, on) {
  const p = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled || (b.getAttribute('aria-checked') === 'true') === ${on}) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
}

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

const THEMES = [
  // PARKED, NOT DELETED (Fable, Dec 26: one set of words; the act is "Turn Off" in every look). As they stood, verbatim:
  //> { id: 'plateau', name: 'Arbor', on: 'The Rhizome is on', turn: 'Turn off', off: 'The Rhizome is off', drawn: (s) => s.rhizome && !s.bar, quiet: (s) => !s.rhizome && s.bar },
  //> { id: 'flux', name: 'Flux', on: 'GLITCH MODE ENABLED', turn: 'Turn off', off: 'GLITCH MODE OFF', drawn: (s) => s.checked === 'true', quiet: (s) => s.checked === 'false' },
  { id: 'plateau', name: 'Arbor', on: 'The Rhizome is on', turn: 'Turn Off', off: 'The Rhizome is off', drawn: (s) => s.rhizome && !s.bar, quiet: (s) => !s.rhizome && s.bar },
  { id: 'flux', name: 'Flux', on: 'GLITCH MODE ENABLED', turn: 'Turn Off', off: 'GLITCH MODE OFF', drawn: (s) => s.checked === 'true', quiet: (s) => s.checked === 'false' },
  { id: 'machina', name: 'Machina', on: 'Run Strip On', turn: 'Turn Off', off: 'Run Strip Off', drawn: (s) => s.run && !s.plain, quiet: (s) => !s.run && s.plain },
];

const PROBE = `(() => {
  const R = (e) => { if (!e) return null; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return null; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 ? [b.left, b.top, b.right, b.bottom].map((n) => Math.round(n)) : null; };
  const n = document.querySelector('[data-mode-notice]'); const page = document.querySelector('.desk-frame-stage .mode-page'); const sw = document.querySelector('[data-glitch-switch]');
  const count = document.querySelector('.desk-frame-instrument .wz-pagecount, .wz-pagecount');
  let prefs = {}; try { prefs = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); } catch {}
  const off = prefs.flourishOff || {};
  return { notice: R(n), kind: n ? n.getAttribute('data-mode-notice') : null, text: n ? n.textContent.replace(/\\s+/g, ' ').trim() : null, role: n ? n.getAttribute('role') : null,
    anim: n ? getComputedStyle(n).animationName : null, button: n && n.querySelector('[data-mode-notice-off]') ? n.querySelector('[data-mode-notice-off]').textContent.trim() : null,
    page: R(page), count: R(count), win: [innerWidth, innerHeight], inEditor: !!document.activeElement && !!document.activeElement.closest('.forward-only-editor'),
    text0: (document.querySelector('.forward-only-editor')?.textContent || ''), sw: R(sw), checked: sw ? sw.getAttribute('aria-checked') : null, swName: sw ? (sw.getAttribute('aria-label') || '') : null, swRole: sw ? sw.getAttribute('role') : null,
    splash: !!document.querySelector('.wz-splash'), off: { plateau: off.plateau === true, flux: off.flux === true, machina: off.machina === true }, split: prefs.split ? prefs.split.width : null,
    rhizome: !!document.querySelector('.wz-rhizome-field'), bar: !!document.querySelector('.desk-frame-instrument .mode-progress'), run: !!document.querySelector('.machina-run'), plain: !!document.querySelector('[data-plain-tracker]') };
})()`;
const cross = (a, b) => !!a && !!b && a[0] < b[2] - 0.5 && b[0] < a[2] - 0.5 && a[1] < b[3] - 0.5 && b[1] < a[3] - 0.5;
const clear = (s) => !!s.notice && !cross(s.notice, s.page) && !cross(s.notice, s.count) && s.notice[0] >= 0 && s.notice[1] >= 0 && s.notice[2] <= s.win[0] && s.notice[3] <= s.win[1];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  // SUPERSEDED (Nov 30, nov30-review-plan.md section 8: a Journal Page always opens in Free Write): this check reads a prose page outside the Journal, so its row is shelved. The original, verbatim:
  // for (const id of ['fn-1', 'fn-2']) await ev(`window.wrizoCreateJournalPage(${J({ id, text: 'The lamp burned low over the harbour.', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page' })}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow()`);
  for (const id of ['fn-1', 'fn-2']) await ev(`window.wrizoCreateJournalPage(${J({ id, text: 'The lamp burned low over the harbour.', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page', shelved: true })}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow()`);

  // seed her device: Progress counting words, the tracker on, a goal, the older style saying BAR (it no longer decides), and exactly the account facts given
  // (the saved copy of the writing settings is forgotten, or an earlier act would be applied over these at start-up)
  // MENDED 2026-12-03 (CHAT 1; Fable 9:45 am): the seed stated only the themes it turned off, so an older "Flux off" still in the app's memory could be saved back before the reload (K2, red 4 of 10 on
  // main). It now states all three, with a fresh stamp, off or not. `bare` leaves no fact at all, for F1's "by default". The two lines as they stood, verbatim:
  //> const seed = ({ off = [], df = false } = {}) => `(() => { const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); Object.assign(s, { instrumentsOn: true, progress: 'words', themeTracker: true, progressStyle: 'bar' }); localStorage.setItem('wrizo-writing-settings', JSON.stringify(s));
  //> const off = ${J(off)}; if (off.length) p.flourishOff = Object.assign({ at, fieldAt: Object.fromEntries(off.map((k) => [k, at])) }, Object.fromEntries(off.map((k) => [k, true])));
  const seed = ({ off = [], df = false, bare = false } = {}) => `(() => { const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); Object.assign(s, { instrumentsOn: true, progress: 'words', themeTracker: true, progressStyle: 'bar' }); localStorage.setItem('wrizo-writing-settings', JSON.stringify(s));
    localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' }));
    const p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); delete p.writing; delete p.flourishOff; delete p.distractionFree; const at = new Date().toISOString();
    p.split = { side: 'right', width: 0.4, at };
    const off = ${J(off)}; const all = ['plateau', 'flux', 'machina']; if (!${J(bare)}) p.flourishOff = Object.assign({ at, fieldAt: Object.fromEntries(all.map((k) => [k, at])) }, Object.fromEntries(all.map((k) => [k, off.includes(k)])));
    if (${J(df)}) p.distractionFree = { on: true, at };
    localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p)); })()`;
  // THE THEME OPENS: the app starts in it, on a writing page, her caret in the page
  const openIn = async (theme, facts = {}, w = 1366, h = 768) => {
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'"); await sleep(200);
    await ev(seed(facts));
    await ev(`localStorage.setItem('wrizo-theme', '${theme}')`);
    await ev("history.replaceState(null, '', '/#/page/fn-1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()");
    await sleep(900);
  };

  for (const th of THEMES) {
    await openIn(th.id, { bare: true });
    const s = await S();
    ok(`${th.name} F1: by default the flourish is drawn (the older style still says Bar)`, th.drawn(s), { rhizome: s.rhizome, bar: s.bar, run: s.run, plain: s.plain, checked: s.checked });
    // PARKED 2026-11-30 (Nick's Nov 30 review §7: the switch moved from Session to the theme menu, and the notice says so). Original, verbatim:
    // ok(`${th.name} N1: opening with the flourish on shows one status line in the theme's words, with ${th.turn}`, !!s.notice && s.kind === 'on' && s.role === 'status' && s.text.includes(th.on) && s.button === th.turn && /Or turn on Distraction [Ff]ree in Session\./.test(s.text), s);
    // PARKED 2026-12-03 (FIX; Nick, 4:59 pm: "Distraction Free" is renamed "Minimal", everywhere). The old line, verbatim, then the successor.
    //>ok(`${th.name} N1b: opening with the flourish on shows one status line in the theme's words, with ${th.turn}, and says Distraction Free is in the theme menu`, !!s.notice && s.kind === 'on' && s.role === 'status' && s.text.includes(th.on) && s.button === th.turn && /Or turn on Distraction [Ff]ree in the theme menu[.]/.test(s.text), s);
    ok(`${th.name} N1b [minimal successor]: opening with the flourish on shows one status line in the theme's words, with ${th.turn}, and says Minimal is in the theme menu`, !!s.notice && s.kind === 'on' && s.role === 'status' && s.text.includes(th.on) && s.button === th.turn && /Or turn on Minimal in the theme menu[.]/.test(s.text), s);
    ok(`${th.name} N2: it covers neither the page nor the count, stands in the window, and does not animate`, clear(s) && (s.anim === 'none' || s.anim === null), { notice: s.notice, page: s.page, count: s.count, anim: s.anim });
    if (th.id === 'plateau') {
      await ev("(() => { const n = document.querySelector('[data-mode-notice]'); const p = document.querySelector('.desk-frame-stage .mode-page').getBoundingClientRect(); if (n) { n.style.setProperty('top', (p.top + 40) + 'px', 'important'); n.style.setProperty('left', (p.left + 40) + 'px', 'important'); n.style.setProperty('bottom', 'auto', 'important'); n.style.setProperty('right', 'auto', 'important'); n.style.setProperty('transform', 'none', 'important'); } })()");
      const m = await S();
      ok('MUT the notice forced onto the page turns N2\'s reading red', !!m.notice && !clear(m), { notice: m.notice, page: m.page });
      await openIn(th.id);
    }
    const before = await S();
    ok(`${th.name} N3a: it never takes focus`, before.inEditor && !!before.notice, { inEditor: before.inEditor });
    await app.typeKeys(' x'); await sleep(500);
    const typed = await S();
    ok(`${th.name} N3b: typing lands, and her first key takes the line away`, typed.text0.endsWith(' x') && !typed.notice, { text: typed.text0.slice(-20), notice: typed.notice });
    ok(`${th.name} N2b: the page never moves as the line comes and goes`, J(before.page) === J(typed.page), { with: before.page, without: typed.page });

    await openIn(th.id);
    const t0 = await S(); await sleep(4000); const t4 = await S(); await sleep(3000); const t7 = await S();
    ok(`${th.name} N4: with no key it stands about 6 s and leaves by itself`, !!t0.notice && !!t4.notice && !t7.notice, { at0: !!t0.notice, at4: !!t4.notice, at7: !!t7.notice });

    await openIn(th.id);
    const pressAt = await ev("(() => { const b = document.querySelector('[data-mode-notice-off]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    if (pressAt) { await app.mouseMove(pressAt.x, pressAt.y); await app.mouseDown(pressAt.x, pressAt.y); await app.mouseUp(pressAt.x, pressAt.y); }
    await sleep(600);
    const off = await S();
    ok(`${th.name} N5a: ${th.turn} turns off this theme's flourish only, keeps her focus, says it is off and where to turn it back on`, J(off.off) === J({ plateau: th.id === 'plateau', flux: th.id === 'flux', machina: th.id === 'machina' }) && off.inEditor && off.kind === 'off' && off.text.includes(th.off) && /Turn it back on: .+\./.test(off.text), { off: off.off, kind: off.kind, text: off.text, inEditor: off.inEditor });
    ok(`${th.name} F2: turned off, it is no longer drawn`, th.quiet(off), { rhizome: off.rhizome, bar: off.bar, run: off.run, plain: off.plain, checked: off.checked });
    ok(`${th.name} K1: her other saved preference (the split) is untouched by the write`, off.split === 0.4, { split: off.split });
    ok(`${th.name} N5b: that line covers neither the page nor the count`, clear(off), { notice: off.notice, page: off.page });
    await sleep(8500);
    ok(`${th.name} N5c: and it leaves by itself`, !(await S()).notice);

    await openIn(th.id);
    await app.typeKeys('y'); await sleep(300);
    await ev("location.hash = '#/page/fn-2'"); await sleep(1500);
    const second = await S();
    await ev("window.wrizoTheme.set('" + (th.id === 'plateau' ? 'machina' : 'plateau') + "')"); await sleep(800);
    await ev(`window.wrizoTheme.set('${th.id}')`); await sleep(1500);
    const again = await S();
    ok(`${th.name} N6: once per opening - another page shows nothing, and the theme chosen again shows it again`, !second.notice && !!again.notice && again.text.includes(th.on), { second: second.text, again: again.text });

    await openIn(th.id, { off: [th.id] });
    await sleep(600);
    const none = await S();
    ok(`${th.name} N7: opening with the flourish off shows nothing, and it is not drawn`, !none.notice && th.quiet(none), { text: none.text, rhizome: none.rhizome, run: none.run, checked: none.checked });

    await openIn(th.id, { df: true });
    await sleep(600);
    const quiet = await S();
    ok(`${th.name} DF: Distraction Free - no notice, the flourish not drawn`, !quiet.notice && !quiet.rhizome && !quiet.run && quiet.checked !== 'true', { text: quiet.text, rhizome: quiet.rhizome, run: quiet.run, checked: quiet.checked });
  }

  for (const [w, h] of [[1366, 768], [1536, 864], [2560, 1440]]) {
    await openIn('flux', { off: ['flux'] }, w, h);
    const a = await S();
    // PARKED, NOT DELETED (FIX, Dec 2; Nick's A8: the Glitch switch moves to the page's bottom right corner). The old lines, verbatim, then the successor.
    //>  const beside = (s) => !!s.sw && !!s.count && s.sw[1] < s.count[3] && s.count[1] < s.sw[3] && Math.min(Math.abs(s.sw[0] - s.count[2]), Math.abs(s.count[0] - s.sw[2])) <= 40;
    //>  ok(`Flux ${w} S1: the GLITCH switch stands beside the page count, off the page, named "Glitch mode", off`, beside(a) && !cross(a.sw, a.page) && a.swRole === 'switch' && a.swName === 'Glitch mode' && a.checked === 'false', { sw: a.sw, count: a.count, page: a.page, name: a.swName, checked: a.checked });
    const corner = (s) => !!s.sw && !!s.page && s.sw[1] >= s.page[3] - 1 && Math.abs(s.sw[2] - s.page[2]) <= 4 && s.sw[3] <= s.win[1] && !cross(s.sw, s.count);   // under the page, its right edge on the page's right edge
    ok(`Flux ${w} S1 [successor]: the GLITCH switch stands at the page's bottom right corner, off the page, named "Glitch mode", off`, corner(a) && a.swRole === 'switch' && a.swName === 'Glitch mode' && a.checked === 'false', { sw: a.sw, count: a.count, page: a.page, name: a.swName, checked: a.checked });
    const press = async () => { const p = await ev("(() => { const b = document.querySelector('[data-glitch-switch]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()"); if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); } await sleep(700); };
    await press();
    const b = await S();
    await press();
    const c = await S();
    // PARKED, NOT DELETED (FIX, Dec 2; Nick's A8: the Glitch switch moves to the page's bottom right corner). The old lines, verbatim, then the successor.
    //>  ok(`Flux ${w} S2: a press turns Glitch on, a second off (flourishOff.flux); her focus stays in the page and the page never moves`, b.off.flux === false && b.checked === 'true' && beside(b) && c.off.flux === true && c.checked === 'false' && b.inEditor && c.inEditor && J(a.page) === J(b.page) && J(a.page) === J(c.page), { on: [b.off.flux, b.checked, b.inEditor], off: [c.off.flux, c.checked], pages: [a.page, b.page, c.page], swOn: b.sw, countOn: b.count });
    ok(`Flux ${w} S2 [successor]: a press turns Glitch on, a second off (flourishOff.flux); her focus stays in the page and the page never moves`, b.off.flux === false && b.checked === 'true' && corner(b) && c.off.flux === true && c.checked === 'false' && b.inEditor && c.inEditor && J(a.page) === J(b.page) && J(a.page) === J(c.page), { on: [b.off.flux, b.checked, b.inEditor], off: [c.off.flux, c.checked], pages: [a.page, b.page, c.page], swOn: b.sw, countOn: b.count });

    // A8: it hides when she starts writing; the checkpoint boxes stay; it comes back when she stops (the same return the top bar makes)
    await openIn('flux', {}, w, h);
    const BOXES = "(() => { const b = document.querySelector('.flux3-glitchbar'); if (!b) return false; const c = getComputedStyle(b); return c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) > 0.5; })()";
    const HID = "(() => { const b = document.querySelector('[data-glitch-switch]'); if (!b) return null; const c = getComputedStyle(b); return { opacity: Number(c.opacity), taps: c.pointerEvents, writing: document.documentElement.getAttribute('data-wz-writing') }; })()";
    const rest = await S(), boxes0 = await ev(BOXES);
    await app.typeKeys(' and still it burned');
    await sleep(1700);
    const typing = await ev(HID), boxes1 = await ev(BOXES);
    // she stops: the chrome comes back on a deliberate reach (a rest at the window's edge, components/useChromeDissolve.ts), not on a passing move
    await app.mouseMove(300, 300); await app.mouseMove(20, 300);
    await sleep(1800);
    const back = await ev(HID);
    ok(`Flux ${w} S4: the switch hides when she starts writing (the checkpoint boxes stay) and comes back when she stops`, corner(rest) && boxes0 && !!typing && typing.opacity === 0 && typing.taps === 'none' && boxes1 && !!back && back.opacity === 1, { sw: rest.sw, boxes: [boxes0, boxes1], typing, back });
  }
  await openIn('plateau', { off: ['machina'] });
  await ev("document.querySelector('[data-mode-notice-off]')?.click()"); await sleep(600);
  const both = await S();
  ok('K2: Arbor turned off leaves Machina\'s off as it was and Flux on', both.off.plateau === true && both.off.machina === true && both.off.flux === false, both.off);
  // K3 (CHAT 1, Dec 3; Fable 9:45 am; NOMAD's 9:32 am cause): K2's race, made to happen. She turns Flux off, the seed is written while the app is still open, and a preference
  // save (her theme) lands before the reload. The seed must win: Flux reads on.
  await openIn('flux');
  const sw3 = await ev("(() => { const b = document.querySelector('[data-glitch-switch]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
  if (sw3) { await app.mouseMove(sw3.x, sw3.y); await app.mouseDown(sw3.x, sw3.y); await app.mouseUp(sw3.x, sw3.y); }
  await sleep(700);
  const held = (await S()).off.flux;
  await ev("location.hash = '#/'"); await sleep(200);
  await ev(seed({ off: ['machina'] }));
  await ev("window.wrizoTheme.set('machina'); window.wrizoTheme.set('plateau')"); await sleep(200);
  const raced = await ev("(JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').flourishOff || {}).flux === true");
  ok('K3: a preference save landing between the seed and the reload cannot bring back an older "Flux off"', held === true && raced === false, { held, raced });
  await openIn('machina', { off: ['machina'] });
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the rail's Docs door reads Pages; it is pressed by its data-category. The original, verbatim:
  // await ev("[...document.querySelectorAll('.desk-frame-strip button')].find((b) => /docs/i.test(b.textContent))?.click()"); await sleep(900);
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // await ev("document.querySelector('.desk-frame-strip button[data-category=\"reorg-docs\"]')?.click()"); await sleep(900);
  await ev("document.querySelector('.desk-frame-strip button[data-category=\"settings\"]')?.click()"); await sleep(900);
  await ev("document.querySelector('[data-session-fold]')?.click()"); await sleep(600);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  const row = await ev("(() => { const r = document.querySelector('[data-session-row=\"tracker\"]'); return r ? r.querySelector('[data-toggle=\"on\"]').getAttribute('aria-pressed') : null; })()");
  const row = await ev("document.querySelector('[data-session-row=\"tracker\"] [role=\"switch\"]')?.getAttribute('aria-checked') ?? null");
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  await ev("document.querySelector('[data-session-row=\"tracker\"] [data-toggle=\"on\"]')?.click()"); await sleep(700);
  await appSwitch(app, '[data-session-row="tracker"] [role="switch"]', true); await sleep(700);
  const back = await S();
  ok('K3: Machina\'s "Use Theme Progress Tracker" reads off while the Run is off, and turning it on brings the Run back', row === 'false' && back.off.machina === false && back.run, { rowOnPressed: row, off: back.off, run: back.run });
  await openIn('flux');
  await ev("(() => { const s = JSON.parse(localStorage.getItem('wrizo-writing-settings')); s.progress = 'off'; localStorage.setItem('wrizo-writing-settings', JSON.stringify(s)); })()");
  await app.reload(); await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'again', timeout: 15000 }); await sleep(900);
  ok('Flux S3: with Progress not counting words there is no switch', !(await S()).sw);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nFLOURISH-NOTICE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
