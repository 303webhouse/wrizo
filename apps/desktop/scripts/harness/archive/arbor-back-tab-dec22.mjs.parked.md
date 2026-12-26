# Parked whole: arbor-back-tab-dec22.mjs (NOMAD, Dec 26, 2026; the known reds of L121's pair)

RETIRED, NOT DELETED. Every line of it asked whether a word standing on its side fits between the slanted ends of a tall tab of Arbor's Back menu. By Nick's menu drawing, live with L120, there is no such tab in any look: a menu's tabs are square icons on the Page's edge, with an upright word under them where names are on, and its word is the menu's head.
What holds now is `page-edge-dec25.mjs`: E3 (each icon its menu's word at the head, 22 px), E10 (names on the icons, 13 px, in squares of 72 by 66 and 64 by 54) and E14 (every mark reads at 4.5), at 2560 and 1366 [successor]. The file as it stood, VERBATIM:

```js
// ARBOR'S BACK TABS HOLD THEIR WORDS (Fable, Dec 22, 7:32 pm: "at 2560 it is 98 px tall for a word of 94, so its slanted ends cut the F and the K. Plan and Notes fit; so does everything at 1366 and 1920.
// By my eye it wants about 24 more"). Arbor, the Back menu open, on a Page:
//   F   every Back tab's word stands clear of its slanted ends (at least 10 px each end), at 2560, 1920 and 1366
//   S   at 1366 the tabs are 108 px (the open one 116)
//   G   a script's two long words stand clear too (Fable, 8:58 pm: STORY BIBLE is 112 long at 2560, 79 at 1366), put in each tab in turn
//   Q   each tab's "?" stands beside its own tab
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const READ = `(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const tabs = [...document.querySelectorAll('.arbor2-c2--right .wz-drawer-tab')].filter(vis).map((t) => { const r = t.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(t); const w = [...rg.getClientRects()].filter((x) => x.width > 0 && x.height > 0);
    const top = Math.min(...w.map((x) => x.top)), bottom = Math.max(...w.map((x) => x.bottom)); return { word: t.textContent.trim(), on: t.getAttribute('data-on') === 'true', h: Math.round(r.height), above: Math.round(top - r.top), below: Math.round(r.bottom - bottom), mid: r.top + r.height / 2, top: r.top, bottom: r.bottom }; });
  const notes = [...document.querySelectorAll('.arbor2-c2--right .wz-drawer-tabnote-cell')].map((c) => { const q = c.querySelector('button'); if (!q || !vis(q)) return null; const r = q.getBoundingClientRect(); return r.top + r.height / 2; }).filter((v) => v !== null);
  return { tabs, notes }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    for (const [W, H] of [[2560, 1250], [1920, 1080], [1366, 768]]) {
      await app.emulateDpr(1, W, H);
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
      await ev(`(() => { const Wn = window; Wn.wrizoTheme.set('plateau'); const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
        Wn.wrizoCreateJournalPage({ id: 'ab-1', text: 'Chapter 1\\nThe harbour was full of boats.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 0 });
        localStorage.setItem('wrizo-mode-page-ab-1', 'drafting'); Wn.wrizoFlushNow(); return true; })()`);
      await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ab-1'); null");
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(1800);
      await ev("document.querySelector('.wz-tutor-grip')?.click(); null");
      await sleep(1500);
      const got = await ev(READ);
      ok(`F [${W}] every Back tab's word stands clear of its slanted ends`, got.tabs.length >= 2 && got.tabs.every((t) => t.above >= 10 && t.below >= 10), got.tabs.map((t) => [t.word, t.h, t.above, t.below]));
      // SUPERSEDED (Fable, Dec 22, 8:58 pm: "108 on a laptop (116)"). As it stood: if (W === 1366) ok('S [1366] the tabs are as before (98, the open one 106)', got.tabs.every((t) => Math.abs(t.h - (t.on ? 106 : 98)) <= 1), ...)
      if (W === 1366) ok('S [1366] the tabs are 108, the open one 116', got.tabs.every((t) => Math.abs(t.h - (t.on ? 116 : 108)) <= 1), got.tabs.map((t) => [t.word, t.on, t.h]));
      ok(`Q [${W}] each "?" stands beside its own tab`, got.notes.every((y) => got.tabs.some((t) => y > t.top && y < t.bottom)), { notes: got.notes.map(Math.round), tabs: got.tabs.map((t) => [Math.round(t.top), Math.round(t.bottom)]) });
      for (const word of ['Story Bible', 'Structure']) {
        await ev(`document.querySelectorAll('.arbor2-c2--right .wz-drawer-tab').forEach((t) => { t.textContent = ${JSON.stringify(word)}; }); null`);
        await sleep(300);
        const long = await ev(READ);
        ok(`G [${W}] "${word}" stands clear of the slanted ends in every tab`, long.tabs.length >= 2 && long.tabs.every((t) => t.above >= 10 && t.below >= 10), long.tabs.map((t) => [t.h, t.above, t.below]));
      }
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1000));
}
console.log(fails ? `ARBOR-BACK-TAB-DEC22 VERIFY: FAIL - ${fails}/${count}` : `ARBOR-BACK-TAB-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
```
