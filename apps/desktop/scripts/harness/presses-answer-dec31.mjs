// EVERY PRESS ANSWERS (Fable, Dec 31, after a walk that pressed every control of every menu once and looked for those that changed nothing; Nick, Dec 30, 10:47 pm: "I'm more interested in fixing features that aren't working").
//   P1  Plan, "From a Preset": Esc shuts the list and leaves the menu; the next Esc is the menu's
//   P2  a press on her Page shuts the list too, and the menu opened again has her Plan and no list over it
//   P3  Feedback: a highlight pressed in the list is lit on her Page, also when it stood in sight already; in a moment the light is gone, and nothing was written
// Run: node scripts/harness/presses-answer-dec31.mjs (from apps/desktop; Actions or the box).
const { hand, sleep } = await import('../nomad-hand.mjs');
const LIST = "!!document.querySelector('.wz-back-plan-preset-list')", MENU = "(() => { const e = document.querySelector('.wz-tutor-panel'); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible'; })()";
const LIT = "[...(CSS.highlights?.entries() ?? [])].filter(([k, h]) => /^wz-said-here/.test(k) && h.size).map(([, h]) => [...h].map((r) => r.toString()).join())";
await hand('PRESSES-ANSWER-DEC31', 12, async (k) => {
  const { app, ev, ok } = k; await k.window(1536, 864); await k.fresh();
  for (const theme of ['machina', 'nomad']) {
    await k.go('zp', { theme }); await sleep(600); const tag = `[${theme}]`;
    await ev("window.wrizoOpenMenuAt('plan'); true"); await sleep(900); await k.press((await k.at('[data-plan-empty-preset]')) ? '[data-plan-empty-preset]' : '[data-plan-presets]', 600);
    ok(`${tag} P1 premise: the list is open in the menu`, (await ev(LIST)) && (await ev(MENU))); await k.key('Escape', 'Escape', 27); await sleep(300);
    ok(`${tag} P1 Esc shuts the list, and the menu stays`, !(await ev(LIST)) && (await ev(MENU)), { list: await ev(LIST), menu: await ev(MENU) }); await k.key('Escape', 'Escape', 27); await sleep(500); ok(`${tag} P1 the next Esc is the menu's`, !(await ev(MENU)));
    await ev("window.wrizoOpenMenuAt('plan'); true"); await sleep(900); await k.press('[data-plan-presets]', 600); const up = await ev(LIST), p = await ev("(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.bottom - 80)]; })()"); await k.press(p, 500);
    await ev("window.wrizoOpenMenuAt('plan'); true"); await sleep(700); ok(`${tag} P2 a press on her Page shuts the list; the menu has her Plan`, up && !(await ev(LIST)) && (await ev(MENU)), { up, list: await ev(LIST), menu: await ev(MENU) });
    // a highlight of hers, made as she makes one, and pressed in Feedback
    await ev("(() => { const e = document.querySelector('.mode-page .forward-only-editor'), r = [...e.querySelectorAll('.wz-row')].find((x) => x.textContent.trim().length > 30), w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let t = w.nextNode(); while (t && t.length < 24) t = w.nextNode(); e.focus(); getSelection().setBaseAndExtent(t, 4, t, 20); return true; })()"); await sleep(300); const words = await ev('getSelection().toString()');
    await ev("window.wrizoOpenMenuAt('text'); true"); await sleep(900); await ev("(() => { const b = [...document.querySelectorAll('.wz-sliver-panel button')].find((e) => /^Highlight/.test(e.getAttribute('aria-label') || '')); b.click(); return true; })()"); await sleep(700);
    await ev("window.wrizoOpenMenuAt('feedback'); true"); await sleep(1200); const text = await ev("window.wrizoFlushNow(), JSON.stringify(localStorage).length"); await k.press('.wz-marks-go', 350); const lit = await ev(LIT);
    ok(`${tag} P3 a highlight pressed in Feedback is lit on her Page`, words.length > 8 && lit.length === 1 && lit[0] === words, { words, lit }); await sleep(2300); const gone = await ev(LIT);
    ok(`${tag} P3 and the light goes, with nothing written`, gone.length === 0 && Math.abs((await ev("window.wrizoFlushNow(), JSON.stringify(localStorage).length")) - text) < 40, { gone, text }); await ev("(() => { document.querySelector('[data-mark-bin], .wz-marks-bin')?.click(); return true; })()"); await sleep(400);
  }
});
