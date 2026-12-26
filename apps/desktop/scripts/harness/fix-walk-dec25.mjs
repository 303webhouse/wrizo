// THE WALK'S MENDS, FIX (one who never touches the mouse; Fable, Dec 25, 1:38).
//   K1  in the list, a row's menu lives under the keyboard: Down, Down, Up and Tab move inside it, the menu and the list stand; Escape shuts the menu alone and the keyboard is back on the row's mark
//   K2  after her first words on a new Page, one Escape puts the keyboard on the mode she is in (a Tab there moves on; before, it indented her words)
// Machina, Nomad, Flux at 1366. Run: node scripts/harness/fix-walk-dec25.mjs   (the Actions harness, or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const key = async (k) => { await app.key(k); await sleep(300); };
    const state = () => js("(() => { const a = document.activeElement; return { list: !!document.querySelector('.wz-cascade-panel:not([data-leaving]) [data-onelist]'), menu: !!document.querySelector('.wz-ctx'), inMenu: !!a?.closest?.('.wz-ctx'), onMark: !!a?.matches?.('[data-row-more], .wz-row-more') }; })()");
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road').id; const p = W.wrizoCreateBinder('The Ninth Boat', 'book', d).id;
      W.wrizoCreateJournalPage({ id: 'wk-a', text: 'The water had been in the kitchen.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p, orderIndex: 0 }); W.wrizoFlushNow(); return null; })()`);
    for (const theme of ['machina', 'nomad', 'flux']) {
      const T = `[${theme}]`;
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); history.replaceState(null, '', '/?reorg=1#/page/wk-a'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 });
      await sleep(1200);
      await js("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(1000);
      // the keyboard on the first row's mark, then Enter's own press
      await js("(() => { const b = document.querySelector('[data-onelist] [data-row-more]'); b?.focus(); b?.click(); return null; })()"); await sleep(600);
      const up = await state();
      const walk = [];
      for (const k of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'Tab']) { await key(k); walk.push([k, await state()]); }
      await key('Escape');
      const after = await state();
      ok(`K1 ${T} a row's menu lives under the keyboard: arrows and Tab stay in it, menu and list stand; Escape shuts the menu alone, back on the row's mark`,
        up.list && up.menu && walk.every(([, s]) => s.list && s.menu && s.inMenu) && after.list && !after.menu && after.onMark, { up, walk, after });
      await js("history.replaceState(null, '', '/?reorg=1#/page/new'); null");
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'a new page', timeout: 25000 });
      await sleep(1200);
      await js("document.querySelector('.forward-only-editor').focus(); null");
      await app.cdp('Input.insertText', { text: 'The boats came in. ' }); await sleep(1500);
      await js(`(() => { window.__p = []; const t0 = performance.now(); const o = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (...args) { if (String(this.className).includes('desk-mode-tab')) { const cs = getComputedStyle(this); window.__p.push({ t: Math.round(performance.now() - t0), vis: cs.visibility, disp: cs.display, inert: !!this.closest('[inert]'), off: this.disabled === true }); } return o.apply(this, args); }; window.addEventListener('keydown', (e) => window.__p.push({ key: e.key, t: Math.round(performance.now() - t0), prevented: e.defaultPrevented, on: String(e.target.className).slice(0, 40) })); return null; })()`);
      console.log('MODE before ' + T + ' ' + await js(`JSON.stringify({ tab: document.querySelector('.desk-mode-tab.active')?.textContent?.trim() ?? null, attrs: [...document.documentElement.attributes].map((a) => a.name + '=' + a.value).filter((x) => /writ|quiet|jack/i.test(x)) })`));
      await app.key('Escape'); await sleep(1400);
      console.log('MODE after ' + T + ' ' + await js(`JSON.stringify({ tab: document.querySelector('.desk-mode-tab.active')?.textContent?.trim() ?? null, attrs: [...document.documentElement.attributes].map((a) => a.name + '=' + a.value).filter((x) => /writ|quiet|jack/i.test(x)) })`));
      console.log('TRAP ' + T + ' ' + await js('JSON.stringify(window.__p)'));
      console.log('PROBE ' + T + ' ' + await js(`JSON.stringify({ act: document.activeElement ? document.activeElement.tagName + '.' + String(document.activeElement.className).slice(0, 60) : null, open: [...document.querySelectorAll('[role="dialog"], [role="menu"], .wz-cascade-panel:not([data-leaving]), .wz-tutor-panel[data-open="true"], .wz-sliver-panel[data-open="true"], .wz-beginnings')].filter((e) => !e.closest('[aria-hidden="true"]') && e.getClientRects().length).map((e) => String(e.className).slice(0, 40)), tabs: [...document.querySelectorAll('.desk-mode-tab.active, .mode-tab.active, [role="tab"][aria-selected="true"]')].map((e) => ({ c: String(e.className).slice(0, 40), id: e.id, seen: e.getClientRects().length, off: !!e.closest('[inert], [aria-hidden="true"]'), vis: getComputedStyle(e).visibility })) })`));
      const left = await js("(() => ({ onTab: !!document.activeElement?.matches?.('.desk-mode-tab.active'), words: document.querySelector('.forward-only-editor')?.textContent?.trim() ?? '' }))()");
      ok(`K2 ${T} after her first words on a new Page, one Escape puts the keyboard on the mode she is in, and her words are as she wrote them`, left.onTab && left.words === 'The boats came in.', left);
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 6;
console.log(!fails && count === EXPECTED ? `\nFIX-WALK VERIFY: PASS (${count} checks)` : `\nFIX-WALK VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
