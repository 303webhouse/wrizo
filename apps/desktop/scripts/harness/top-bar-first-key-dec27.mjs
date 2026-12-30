// THE TOP BAR IS NEVER MEASURED ON A KEY (Fable, Dec 27, 6:08 am: "once for a width and a name, never on a key"). The bar trims its way to the room by reading the layout up to three times;
// at her first key a new Page is born and its name appears there, and the reading was done before her letter could be drawn.
//   K1  her first letter on a new Page: nothing sets the bar's fit before that letter is on the screen
//   K2  and the bar is fitted for the new name once it is
// Machina and Arbor at 1366, and Machina at 820. Run: node scripts/harness/top-bar-first-key-dec27.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got)}`}`); };
// every fit of the bar is noted, and whether it came before the letter she had just typed was drawn
const WATCH = `(() => { const nav = document.querySelector('nav.reorg-top-names'); if (!nav) return false; window.__fit = { before: 0, after: 0 }; let waiting = false;
  addEventListener('beforeinput', () => { waiting = true; requestAnimationFrame(() => setTimeout(() => { waiting = false; }, 0)); }, true);
  const set = Element.prototype.setAttribute; nav.setAttribute = function (n, v) { if (n === 'data-fit') window.__fit[waiting ? 'before' : 'after'] += 1; return set.call(this, n, v); };
  return true; })()`;

await withHarness(async (app) => {
  for (const [W, theme, name] of [[1366, 'machina', 'Machina'], [1366, 'plateau', 'Arbor'], [820, 'machina', 'Machina']]) {
    const tag = `[${name}, ${W}]`;
    await app.emulateDpr(1, W, 768); await app.goto('/'); await sleep(600);
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); null"); await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
    await app.evalJs(`window.wrizoTheme.set(${J(theme)}); location.hash = '#/page/new'; null`);
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('nav.reorg-top-names')", { label: 'a new Page' }); await sleep(2000);
    await app.evalJs("document.querySelector('.forward-only-editor').focus(); null");
    const watched = await app.evalJs(WATCH);
    await app.type('A'); await sleep(1500);
    const fit = await app.evalJs('window.__fit'), words = await app.evalJs("document.querySelector('.forward-only-editor')?.textContent ?? ''");
    ok(`${tag} K1 nothing fits the bar before her first letter is drawn`, watched && words.includes('A') && fit?.before === 0, { fit, words });
    ok(`${tag} K2 and the bar is fitted for the new name after it`, fit?.after > 0, fit);
  }
  return [];
});
console.log(fails ? `TOP-BAR-FIRST-KEY VERIFY: FAIL - ${fails} of ${count}` : `TOP-BAR-FIRST-KEY VERIFY: PASS - ${count} of ${count}`);
process.exit(fails ? 1 : 0);
