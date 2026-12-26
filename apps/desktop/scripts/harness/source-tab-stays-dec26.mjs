// TAB DOES NOT DROP HER INTO THE START OF THE PAGE FROM A DOCKED CARD (TUTOR-B's term-paper walk; Fable, Dec 26, 8:45 am: "every box of every docked Card, Tab past the last one and Shift + Tab before the first,
// and not one letter of hers moves"). For a Source's, a person's, a place's and a rule's Card beside her Page:
//   1  Tab past its last control keeps the keyboard in the menu, and none of her words move: nothing typed lands before or inside them (what she types with a button in hand goes on at her caret, as anywhere)
//   2  Shift + Tab before its first does the same
// The Source's Card is made by Sources' own "+", as she makes it; the others are docked beside the Page.
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/source-tab-stays-dec26.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name: name.slice(0, 30), pass: !!pass, detail: JSON.stringify(detail).slice(0, 200) }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 400)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WORDS = 'A flood wall is a promise that outlives the people who made it.';
const CARDS = [['source', "a Source's"], ['person', "a person's"], ['place', "a place's"], ['rule', "a rule's"]];
const OPEN = (kind) => kind === 'source' ? 'plus' : 'dock';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 30000 });
  const boxes = CARDS.map(([kind], i) => ({ id: `c-${kind}`, kind: 'text', x: 0.05, y: 0.05 + i * 0.2, w: 0.2, h: 0.1, z: i + 1, text: kind === 'source' ? '' : `A ${kind}\nTwo words.`, cardKind: kind }));
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'st-p', text: ${JSON.stringify(WORDS)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'st-b', text: 'Cards', pageType: 'board', source: 'page', origin: 'loose', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${JSON.stringify(boxes)} }); window.wrizoFlushNow(); })()`);
  const at = () => ev("(() => { const a = document.activeElement; return { onPage: !!a?.closest('.forward-only-editor'), inMenu: !!a?.closest('.wz-tutor-panel'), cls: String(a?.className).slice(0, 30), label: a?.getAttribute('aria-label') || '' }; })()");
  const controls = "[...document.querySelectorAll('.wz-tutor-panel :is(button, a[href], input, select, textarea, [tabindex])')].filter((x) => x.tabIndex >= 0 && !x.disabled && x.getClientRects().length > 0)";
  const text = () => ev("document.querySelector('.forward-only-editor')?.innerText.trim()");
  for (const [kind, whose] of CARDS) {
    const dock = OPEN(kind) === 'dock' ? `localStorage.setItem('wrizo-link-dock', JSON.stringify({ 'st-p': { entryId: 'st-b', boxId: 'c-${kind}' } })); ` : "localStorage.removeItem('wrizo-link-dock'); ";
    await ev(`${dock}window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-st-p', 'draft'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/st-p')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: `the Page for ${kind}`, timeout: 30000 }).catch(() => {});
    await sleep(900);
    if (OPEN(kind) === 'plus') {
      await menuAt(app, 'right', 'links');
      await ev("document.querySelector('.wz-tutor-panel [data-cite-new]')?.click()");
    }
    await app.waitFor("!!document.querySelector('.wz-link-dock')", { label: `${kind} docked`, timeout: 20000 }).catch(() => {});
    await sleep(1200);
    const n = await ev(`${controls}.length`);
    if (kind === 'source') console.log('PROBE VERIFY: ' + await ev(`JSON.stringify({ c: ${controls}.map((x) => x.tagName + '.' + String(x.className).slice(0, 24)), dock: (document.querySelector('.wz-link-dock')?.className || null), html: (document.querySelector('.wz-link-dock')?.innerHTML || document.querySelector('.wz-tutor-panel')?.innerHTML || '').replace(/<svg.*?<\\/svg>/g, '').slice(0, 500) })`));
    for (const [back, dir] of [[false, 'Tab past its last control'], [true, 'Shift + Tab before its first']]) {
      await ev(`(() => { const all = ${controls}; all[${back ? 0 : 'all.length - 1'}]?.focus(); })()`);
      const from = await at();
      if (back) await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
      if (back) await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
      else await app.key('Tab');
      await sleep(400);
      const to = await at();
      for (const c of 'zz') await app.typeKeys(c);
      await sleep(500);
      const now = await text();
      const unmoved = String(now).startsWith(WORDS);
      ok(`${whose} Card: ${dir} stays in the menu, and not a letter of hers moves`, n > 0 && from.inMenu && to.inMenu && !to.onPage && unmoved, { text: unmoved ? 'her words first' : String(now).slice(0, 80), n, onPage: to.onPage, inMenu: to.inMenu, boxes: await ev("document.querySelectorAll('.wz-link-dock input, .wz-link-dock select').length") });
    }
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nSOURCE-TAB-STAYS VERIFY: ${failed ? 'FAIL' : 'PASS'} - ${failed ? `${failed}/${checks.length} failed ${JSON.stringify(checks.filter((c) => !c.pass)).slice(0, 900)}` : `(${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
