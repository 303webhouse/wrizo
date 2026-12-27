// TAB DOES NOT DROP HER INTO THE START OF THE PAGE FROM A DOCKED CARD (TUTOR-B's term-paper walk; Fable, Dec 26, 8:45 am: "every box of every docked Card, Tab past the last one and Shift + Tab before the first,
// and not one letter of hers moves"). For a Source's, a person's, a place's and a rule's Card beside her Page:
//   1  [successor, Dec 26] Tab past its last control leaves the menu; on her Page her caret stands where it stood
//>  1  Tab past its last control keeps the keyboard in the menu, and none of her words move: nothing typed lands before or inside them (what she types with a button in hand goes on at her caret, as anywhere)
//   2  Shift + Tab before its first does the same
// Each Card is docked beside the Page, the Source's with its own boxes (SourceDock), the others as a reader.
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/source-tab-stays-dec26.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name: name.slice(0, 30), pass: !!pass, detail: JSON.stringify(detail).slice(0, 200) }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 400)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WORDS = 'A flood wall is a promise that outlives the people who made it.';
const CARDS = [['source', "a Source's"], ['person', "a person's"], ['place', "a place's"], ['rule', "a rule's"]];
const OPEN = () => 'dock';   // each docked beside the Page as her own act leaves it (the Source's boxes are its own kind's)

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
  // her caret, put where she would put it: a real press after "A flood wall"
  const AT = 'A flood wall'.length;
  const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(300); };
  const standAt = async () => {
    const p = await ev(`(() => { const el = document.querySelector('.forward-only-editor'); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let left = ${AT}, n; while ((n = w.nextNode())) { if (left <= n.data.length) { const r = document.createRange(); r.setStart(n, left); r.setEnd(n, left); const b = r.getBoundingClientRect(); return { x: b.left + 0.5, y: b.top + b.height / 2 }; } left -= n.data.length; } return null; })()`);
    if (p) await press(p.x, p.y);
  };
  const tab = async (back) => {
    if (!back) { await app.key('Tab'); return; }
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
  };
  // Tab until the keyboard is on her Page: how many presses it took, 0 if it never came
  const tabHome = async (back) => { for (let i = 1; i <= 90; i += 1) { await tab(back); await sleep(60); if ((await at()).onPage) { await sleep(300); return i; } } return 0; };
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
    // PARKED (Fable, Dec 26, 9:08 am: "wherever Tab brings the keyboard to her Page... her caret should stand where it last stood... With that in place Tab may leave the docked Card again, and lands her back in her sentence"):
    //>const n = await ev(`${controls}.length`);
    //>for (const [back, dir] of [[false, 'Tab past its last control'], [true, 'Shift + Tab before its first']]) {
    //>  await ev(`(() => { const all = ${controls}; all[${back ? 0 : 'all.length - 1'}]?.focus(); })()`);
    //>  const from = await at();
    //>  if (back) await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
    //>  if (back) await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
    //>  else await app.key('Tab');
    //>  await sleep(400);
    //>  const to = await at();
    //>  for (const c of 'zz') await app.typeKeys(c);
    //>  await sleep(500);
    //>  const now = await text();
    //>  const unmoved = String(now).startsWith(WORDS);
    //>  ok(`${whose} Card: ${dir} stays in the menu, and not a letter of hers moves`, n > 0 && from.inMenu && to.inMenu && !to.onPage && unmoved, { text: unmoved ? 'her words first' : String(now).slice(0, 80), n, onPage: to.onPage, inMenu: to.inMenu, boxes: await ev("document.querySelectorAll('.wz-link-dock input, .wz-link-dock select').length") });
    //>}
    for (const [back, dir] of [[false, 'Tab past its last control'], [true, 'Shift + Tab before its first']]) {
      await standAt();
      // as her hand does it: a press in the Card (its box, or its words) takes the selection off her Page; then the keyboard to the end of the menu she is leaving by
      const inCard = await ev("(() => { const e = document.querySelector('.wz-link-dock input, .wz-link-dock textarea') || [...document.querySelectorAll('.wz-link-dock p, .wz-link-dock li, .wz-link-dock h3, .wz-link-dock div')].find((x) => !x.children.length && x.textContent.trim()); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(20, r.width / 2), y: r.top + r.height / 2 }; })()");
      if (inCard) await press(inCard.x, inCard.y);
      const left = await ev("!getSelection().anchorNode || !document.querySelector('.forward-only-editor').contains(getSelection().anchorNode)");
      await ev(`(() => { const all = ${controls}; all[${back ? 0 : 'all.length - 1'}]?.focus(); })()`);
      const from = await at();
      const was = String(await text());
      const tabs = await tabHome(back);
      for (const c of 'zz') await app.typeKeys(c);
      await sleep(500);
      const now = await text();
      ok(`${whose} Card [successor]: ${dir} leaves it, and on her Page she stands in her sentence where she was`, n > 0 && !!inCard && left && from.inMenu && tabs > 0 && now === was.slice(0, AT) + 'zz' + was.slice(AT), { tabs, left, inCard: !!inCard, now: String(now).slice(0, 90) });
    }
  }
  // A SCRIPT: Tab from a menu brings her back to the line she was in, where she stood in it (only the line she is in is a field)
  const scene = { id: 'h1', heading: { id: 'h1', t: 'scene', text: 'EXT. RIVER - NIGHT' }, body: [{ id: 'l1', t: 'action', text: 'The river rises.' }, { id: 'l2', t: 'action', text: 'Nobody sleeps tonight.' }, { id: 'l3', t: 'action', text: 'Morning comes.' }] };
  await ev("localStorage.removeItem('wrizo-link-dock'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 30000 });
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'st-s', text: '', pageType: 'script', script: { v: 1, scenes: [${JSON.stringify(scene)}] }, createdAt: '2026-04-02T00:00:00.000Z', source: null, origin: null }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-st-s', 'draft'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/st-s'); })()`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.script-el') && !document.querySelector('.wz-splash')", { label: 'the script', timeout: 30000 }).catch(() => {});
  await sleep(1500);
  const at6 = () => ev(`(() => { const line = [...document.querySelectorAll('.script-el')].find((x) => x.textContent.includes('sleeps tonight')); if (!line) return null; const n = document.createTreeWalker(line, NodeFilter.SHOW_TEXT).nextNode(); const r = document.createRange(); r.setStart(n, 6); r.setEnd(n, 6); const b = r.getBoundingClientRect(); return { x: b.left + 0.5, y: b.top + b.height / 2 }; })()`);
  let spot = await at6();
  if (spot) { await press(spot.x, spot.y); await sleep(500); spot = await at6(); if (spot) await press(spot.x, spot.y); }
  const lineNow = () => ev("[...document.querySelectorAll('.script-el')].map((x) => x.textContent).find((x) => x.includes('sleeps tonight')) || null");
  await ev("document.querySelector('[data-reorg-rail] button')?.focus()");
  const onScript = () => ev("!!document.activeElement?.closest('.script-el-active')");
  let came = 0;
  for (let i = 1; i <= 90 && !came; i += 1) { await tab(false); await sleep(60); if (await onScript()) came = i; }
  await sleep(300);
  for (const c of 'zz') await app.typeKeys(c);
  await sleep(500);
  const lines = await lineNow();
  ok('A script: Tab from a menu brings her back to her line, where she stood in it', !!spot && came > 0 && lines === 'Nobodyzz sleeps tonight.', { came, lines, spot: !!spot });
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nSOURCE-TAB-STAYS VERIFY: ${failed ? 'FAIL' : 'PASS'} - ${failed ? `${failed}/${checks.length} failed ${JSON.stringify(checks.filter((c) => !c.pass)).slice(0, 900)}` : `(${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
