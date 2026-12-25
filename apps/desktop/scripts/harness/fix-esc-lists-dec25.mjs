// ESCAPE SHUTS THE LISTS (FIX; Fable, Dec 25, 10:59: after Pages, Projects, Boards or Shelf on the rail, Escape left the list standing). A menu or a box open inside the list takes the first
// Escape, then the words in Find, then the list; her place goes back as it does for Settings.
//   E1  each of the five doors, pressed on the rail with the pointer: one Escape shuts the list and the keyboard is back on her Page
//   E2  with a row's ⋯ menu open: the first Escape shuts the menu alone, the next the list
//   E3  with words in Find: the first Escape clears them, the list stands; the next shuts it
//   E4  with Box Settings open in the list: the first Escape shuts the box, the next the list
//   E5  from a tab inside the list: one Escape shuts it
// Machina, Arbor, Flux at 1920. Run: node scripts/harness/fix-esc-lists-dec25.mjs   (the Actions harness, or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const DOORS = ['reorg-docs', 'reorg-projects', 'plan', 'reorg-unfiled', 'trash'];

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (sel, wait = 800) => {
      const p = await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
      return true;
    };
    const click = async (sel, wait = 500) => { const hit = await js(`(() => { const e = document.querySelector(${J(sel)}); if (e) e.click(); return !!e; })()`); await sleep(wait); return hit; };
    const esc = async () => { await app.key('Escape'); await sleep(700); };
    const state = () => js("(() => ({ list: !!document.querySelector('.wz-cascade-panel:not([data-leaving]) [data-onelist]'), menu: !!document.querySelector('.wz-ctx'), box: !!document.querySelector('[data-onelist] [data-box-settings]'), find: document.querySelector('[data-onelist] [data-one-find]')?.value ?? null, editor: !!document.activeElement?.closest?.('.forward-only-editor') }))()");
    const RAIL = (c) => `[data-reorg-rail] [data-category="${c}"]`;
    // each line starts with no list standing (a door pressed again would shut the one a failed line left open)
    const shut = async () => { if (await js("!!document.querySelector('.wz-cascade-panel:not([data-leaving])')")) await click('.wz-cascade-panel:not([data-leaving]) .wz-cascade-dock-btn', 600); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road').id; const p = W.wrizoCreateBinder('The Ninth Boat', 'book', d).id;
      W.wrizoCreateJournalPage({ id: 'esc-a', text: 'The water had been in the kitchen.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p, orderIndex: 0 }); W.wrizoFlushNow(); return null; })()`);
    for (const theme of ['machina', 'plateau', 'flux']) {
      const T = `[${theme}]`;
      const open = async () => {
        await js(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1#/page/esc-a'); null`);
        await app.reload();
        await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 });
        await sleep(900);
        await press('.forward-only-editor', 300);
      };
      await open();
      const seen = [];
      for (const door of DOORS) {
        await shut();
        await press('.forward-only-editor', 300);
        await press(RAIL(door), 900);
        const up = await state();
        await esc();
        const after = await state();
        seen.push([door, up.list, !after.list, after.editor]);
      }
      ok(`E1 ${T} each of the five doors: one Escape shuts the list and the keyboard is back on her Page`, seen.every(([, up, shut, back]) => up && shut && back), seen);

      await shut(); await press(RAIL('reorg-docs'), 900);
      await click('[data-onelist] [data-row-more]', 500);
      const m0 = await state(); await esc(); const m1 = await state(); await esc(); const m2 = await state();
      ok(`E2 ${T} with a row's menu open: the first Escape shuts the menu alone, the next the list`, m0.menu && !m1.menu && m1.list && !m2.list, { m0, m1, m2 });

      await shut(); await press(RAIL('reorg-docs'), 900);
      await app.setText('kit', '[data-onelist] [data-one-find]'); await sleep(500);
      const f0 = await state(); await esc(); const f1 = await state(); await esc(); const f2 = await state();
      ok(`E3 ${T} with words in Find: the first Escape clears them and the list stands; the next shuts it`, f0.find === 'kit' && f1.list && f1.find === '' && !f2.list, { f0, f1, f2 });

      await shut(); await press(RAIL('reorg-docs'), 900);
      await click('[data-onelist] .wz-one-project [data-row-more]', 500);
      await js("(() => { [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Box Settings')?.click(); return null; })()"); await sleep(700);
      const b0 = await state(); await esc(); const b1 = await state(); await esc(); const b2 = await state();
      ok(`E4 ${T} with Box Settings open: the first Escape shuts the box, the next the list`, b0.box && b1.list && !b1.box && !b2.list, { b0, b1, b2 });

      await shut(); await press(RAIL('reorg-docs'), 900);
      await press('[data-onelist] [data-tab="projects"]', 900);
      const t0 = await state(); await esc(); const t1 = await state();
      ok(`E5 ${T} from a tab inside the list: one Escape shuts it`, t0.list && !t1.list, { t0, t1 });
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 15;
console.log(!fails && count === EXPECTED ? `\nFIX-ESC-LISTS VERIFY: PASS (${count} checks)` : `\nFIX-ESC-LISTS VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
