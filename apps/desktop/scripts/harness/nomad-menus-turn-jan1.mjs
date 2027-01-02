// NOMAD'S FRONT AND BACK MENUS ARE ONE (Nick, Jan 1, 2027, 5:43 pm: "It doesn't need to blow away and back in when you click on an option on the other side. Once any Front/Back menu is opened with the main icon, clicking around the tabs should just swap out the menu screen with no
// animation. Only use the sand animation when the menus are first opened or closed. Also, if a User has a menu open but goes back to writing without closing it, the menu should stay open but fade out like the rest of the interface until they move their mouse, at which point the menu should
// just fade back in, not blow in"). src/nomad/sand.ts, src/styles/nomad-sand.css.
//   M1  opened with the sign: sand, as before
//   M2  a sign of the other side, there and back, and another of the same side: no sand, nothing half seen: in every picture drawn one menu stands whole and the other is gone
//   M3  a menu opened from its key while the other side stands: the same
//   M4  shut after all that: sand; and opened again: sand
//   M5  she writes with it open (the Front menu in Draft, the Back menu in Revise): it stays open, goes with the bars, and comes back with the mouse, with no sand
// RED before (M2, M3): the sand blew out of one and into the other. Run (from apps/desktop; dist-web built): node scripts/harness/nomad-menus-turn-jan1.mjs
const { hand, sleep } = await import('../nomad-hand.mjs');
const SIGN = '[data-nomad-one-sign]', MENUS = "[...document.querySelectorAll('.wz-sliver-panel, .wz-tutor-panel')]";
await hand('NOMAD-MENUS-TURN-JAN1', 8, async (k) => {
  const { app, ev, ok } = k; await k.window(2046, 1003); await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'no-preference' }]); await k.fresh();
  // every picture that is drawn while `act` takes its course: how each menu stands in it, and whether there is sand
  const drawn = (act, ms = 900) => ev(`new Promise((done) => { const t0 = performance.now(), out = []; let was = ''; const f = () => { const now = performance.now() - t0, all = ${MENUS}.map((e) => { const s = getComputedStyle(e), mask = s.maskImage || s.webkitMaskImage; return { side: e.matches('.wz-sliver-panel') ? 'front' : 'back', open: e.dataset.open === 'true', seen: s.visibility === 'visible' ? Math.round(Number(s.opacity) * 100) / 100 : 0, whole: !mask || mask === 'none' }; });
    const s = { menus: all, sand: document.querySelectorAll('.nomad-sand').length }, say = JSON.stringify(s); if (say !== was) { out.push({ at: Math.round(now), ...s }); was = say; } if (now < ${ms}) requestAnimationFrame(f); else done(out); }; ${act}; requestAnimationFrame(f); })`);
  const press = (side, n) => `[...document.querySelectorAll('[data-sign-of][data-side="${side}"]')][${n}].click()`;
  // the first picture may still be the one before the press
  const swapped = (pics) => pics.every((p) => p.sand === 0 && p.menus.every((m) => m.whole && (m.seen === 0 || m.seen === 1)) && p.menus.some((m) => m.seen === 1)) && pics[pics.length - 1].menus.filter((m) => m.seen === 1).length === 1;
  const shows = (pics, side) => pics[pics.length - 1].menus.find((m) => m.seen === 1)?.side === side;

  await k.go('zp', { theme: 'nomad', tone: 'night' }); await sleep(1500);
  const one = await drawn(`document.querySelector('${SIGN}').click()`, 1400); ok('M1 opened with the sign: it comes as sand', one.some((p) => p.sand > 0) && shows(one, 'front') && one[one.length - 1].sand === 0, one);
  const a = await drawn(press('right', 0)), b = await drawn(press('left', 1)), c = await drawn(press('left', 0));
  ok('M2 a sign of the other side: the Back menu stands in the Front one’s place at once, with no sand', swapped(a) && shows(a, 'back'), a);
  ok('M2 and back again the same', swapped(b) && shows(b, 'front'), b); ok('M2 another of the same side the same', swapped(c) && shows(c, 'front'), c);
  const key = await drawn("window.wrizoOpenMenuAt('feedback')"); ok('M3 a menu opened by its key while the other side stands: the same', swapped(key) && shows(key, 'back'), key);
  const shut = await drawn(`document.querySelector('${SIGN}').click()`, 1400), again = await drawn(`document.querySelector('${SIGN}').click()`, 1400);
  ok('M4 shut: it goes as sand; opened again: it comes as sand', shut.some((p) => p.sand > 0) && shut[shut.length - 1].menus.every((m) => m.seen === 0) && again.some((p) => p.sand > 0) && again[again.length - 1].menus.some((m) => m.seen === 1), { shut: shut.length, again: again.length });
  for (const [mode, side] of [['draft', 'left'], ['revise', 'right']]) {
    await k.go('zp', { theme: 'nomad', tone: 'night', mode: 'draft' }); await sleep(1300); if (mode === 'revise') { await ev("[...document.querySelectorAll('.desk-mode-tab')].find((e) => /revise/i.test(e.textContent)).click(); null"); await sleep(1200); }
    await k.press(SIGN, 1300); if (side === 'right') { await ev(`${press('right', 0)}; null`); await sleep(700); }
    await k.press('.mode-page .forward-only-editor', 400); await ev("window.__s = 0; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.className === 'nomad-sand') window.__s += 1; }))).observe(document.body, { childList: true }); null");
    await app.typeKeys('The boats came in at last, and nobody had counted them.'); await sleep(2400); const wrote = await ev(`${MENUS}.filter((e) => e.dataset.open === 'true').map((e) => Number(getComputedStyle(e).opacity))`);
    await app.mouseMove(600, 500); await sleep(70); await app.mouseMove(700, 560); await sleep(70); await app.mouseMove(820, 610); await sleep(1500); const back = await ev(`${MENUS}.filter((e) => e.dataset.open === 'true').map((e) => Number(getComputedStyle(e).opacity))`), sand = await ev('window.__s');
    ok(`M5 she writes with it open (${mode}): it stays open, goes with the bars, and comes back with the mouse, with no sand`, wrote.length === 1 && wrote[0] < 0.15 && back.length === 1 && back[0] === 1 && sand === 0, { wrote, back, sand });
  }
});
