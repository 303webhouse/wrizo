// TWO WORDS FROM THE SECOND-DRAFT WALK (FIX, Dec 26).
//   W1  Find in a Page groups its finds under each Section's name where she gave one
//   W2  a Section she has not named is "Section n", as before
//   M1  a Section's own menu says Move Up, Move Down, Nest, Unnest and Merge, the same in every look
// Machina and Nomad. Run: node scripts/harness/fix-walk3-words-dec26.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function'", { label: 'seams', timeout: 30000 });
    const first = await js(`(() => { const W = window, P = W.wrizoParts; const d = W.wrizoCreateDrawer('Harbour Books').id; const set = W.wrizoCreateBinder('The Salt Keeper', 'book', d).id;
      const sec = (name, text) => { const id = P.newPart(set); W.wrizoPatchEntry(id, { text }); if (name) P.renamePart(id, name); return id; };
      const a = sec('Chapter 1: The Ebb', 'The harbour was cold.'); sec('Chapter 2: Salt', 'Down at the harbour.'); sec('', 'A harbour with no name over it.'); W.wrizoFlushNow(); return a; })()`);
    for (const theme of ['machina', 'nomad']) {
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${first}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${first}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: theme, timeout: 30000 });
      await sleep(1500);
      await js("document.querySelector('.forward-only-editor').focus(); null");
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'f', code: 'KeyF', windowsVirtualKeyCode: 70, modifiers: 2 });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'f', code: 'KeyF', windowsVirtualKeyCode: 70, modifiers: 2 });
      await sleep(1200);
      await app.setText('harbour', '[data-search-q]');
      await sleep(1500);
      const heads = await js("[...document.querySelectorAll('[data-search-group]')].map((e) => e.textContent.trim())");
      ok(`W1 [${theme}] her named Sections head their finds by name`, heads.includes('Chapter 1: The Ebb · 1') && heads.includes('Chapter 2: Salt · 1'), heads);
      ok(`W2 [${theme}] a Section with no name is its number`, heads.includes('Section 3 · 1'), heads);
      await app.key('Escape'); await sleep(900);

      if ((await oldSign(app, '#wz-sliver-tab-parts')) === null) await js("(() => { if (!document.querySelector('.wz-sliver[data-open=\"true\"]')) document.querySelector('.wz-sliver-grip')?.click(); })(); null"); await sleep(900);   // NOMAD, Dec 26: in Nomad by the one floating sign, at Sections at once
      await js("(() => { const t = [...document.querySelectorAll('button[data-on]')].find((b) => !b.hasAttribute('data-sign-of') && b.getBoundingClientRect().width && /^Sections/.test((b.getAttribute('aria-label') || b.title || b.textContent || '').trim())); t?.click(); })(); null"); await sleep(1200);
      await js("(() => { const r = [...document.querySelectorAll('[data-part-more]')][1]; r?.scrollIntoView({ block: 'center' }); r?.click(); })(); null"); await sleep(900);
      const acts = await js("[...document.querySelectorAll('[data-part-act]')].map((b) => b.textContent.trim())");
      ok(`M1 [${theme}] the Section's menu says Move Up, Move Down, Nest, Unnest and Merge`, ['Move Up', 'Move Down', 'Nest', 'Unnest', 'Merge'].every((w) => acts.includes(w)) && !acts.some((w) => /^(Level|Join)/.test(w)), acts);
      await app.key('Escape'); await sleep(400);
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 6;
console.log(!fails && count === EXPECTED ? `\nFIX-WALK3-WORDS VERIFY: PASS (${count} checks)` : `\nFIX-WALK3-WORDS VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
