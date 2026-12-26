// THE PRESETS WINDOW'S OWN BUTTONS IN EVERY VIEW (FIX, Dec 10: the join of board-presets-window-views with PRESETS-B's Board presets). Behind ?plans=1, Machina; 1366 x 768; every press a real pointer.
//   S [view]  on a Storyboard and an Outline, "From a Preset" then "Save as Preset" opens the save box, and the preset is saved
//   M [view]  on the same, "From a Preset" then "My Presets" opens her presets with that Board card
//   T         a Board with a kind of Card, shown as the Table: "From a Preset" opens the window
//   P         every press was one a pointer could make
// Run (the Actions harness):  node apps/desktop/scripts/harness/board-presets-window-plans.mjs
process.env.WS_REORG = '1';
process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${JSON.stringify(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
//> const PANEL = '.deck-wizard-dialog';
const PANEL = '[data-new-window][data-view=board]';

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => {
    const card = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.14, w: 0.28, h: 0.1, z: seq + 1, text, seq });
    for (const [id, name] of [['pp-storyboard', 'Storyboarded'], ['pp-outline', 'Outlined']]) window.wrizoCreateJournalPage({ id, text: name, pageType: 'board', boxes: [card(id + '-1', 'Her first card', 0), card(id + '-2', 'Her second card', 1)], createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    window.wrizoCreateJournalPage({ id: 'pp-table', text: 'Tabled', pageType: 'board', boxes: [{ id: 'kind-p', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-04-01T00:00:00.000Z', cardKindDef: { id: 'p', name: 'Person', fields: [{ id: 'role', name: 'Role', type: 'text' }] } }, { ...card('pt1', 'Ser Odren', 0), cardKind: 'p' }], createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    window.wrizoFlushNow();
    return null;
  })()`);

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const has = (sel) => app.evalJs(`!!document.querySelector(${JSON.stringify(sel)})`);
  const open = async (view) => {
    await app.evalJs(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/pp-${view}'); null`);
    await app.reload();
    await wait("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.show-as-btn')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(700);
    // SUCCESSOR (VISUAL-B, Dec 26; piece H: a view that is not in the top row stands under More, the Table among them), verbatim:
    //> if (await app.evalJs(`document.querySelector('.show-as-btn[aria-pressed="true"]')?.getAttribute('data-view') !== '${view}'`)) await press(`.show-as-btn[data-view="${view}"]`, 600);
    if (await app.evalJs(`document.querySelector('.show-as-btn[aria-pressed="true"]')?.getAttribute('data-view') !== '${view}'`)) { if (!(await has(`.show-as-btn[data-view="${view}"]`)) && await has('[data-board-more]')) await press('[data-board-more]', 500); await press(`.show-as-btn[data-view="${view}"]`, 600); }
  };
  const fromTools = async () => {
    // SUCCESSOR (POLISH, Dec 25: From a Preset is a square at the window's side now, in every view; what stood in the Front menu's Tools is kept below, for a tree without the squares).
    if (await app.evalJs("!!document.querySelector('[data-board-edge=preset]')")) { await press('[data-board-edge=preset]', 900); return true; }
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 600);
    await app.evalJs("(() => { document.querySelectorAll('[data-pp-door]').forEach((e) => e.removeAttribute('data-pp-door')); [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || ''))?.setAttribute('data-pp-door', ''); return null; })()");
    await press('[data-pp-door]', 700);
    return has(PANEL);
  };

  for (const view of ['storyboard', 'outline']) {
    await open(view);
    const win = await fromTools();
    let box = false;
    if (win && (await has(`${PANEL} [data-bp-save]`))) {
      await press(`${PANEL} [data-bp-save]`, 700);
      box = await has('[data-save-board-preset]');
      if (box) {
        await press('[data-save-board-preset] input:not([type="checkbox"])', 300);
        await app.cdp('Input.insertText', { text: ` ${view}` });
        await sleep(300);
        await press('[data-save-preset-save]', 900);
      }
    }
    const saved = await app.evalJs("(() => { window.wrizoFlushNow(); return Object.keys(localStorage).some((k) => (localStorage.getItem(k) || '').includes('boardPresets')); })()");
    ok(`S [${view}] "Save as Preset" from the window opens the save box and saves`, win && box && saved && !(await has('[data-save-board-preset]')), { win, box, saved });

    await open(view);
    const win2 = await fromTools();
    let mine = null;
    if (win2 && (await has(`${PANEL} [data-bp-mine]`))) {
      await press(`${PANEL} [data-bp-mine]`, 900);
      mine = await app.evalJs("(() => { const d = document.querySelector('[data-my-presets]'); return d ? d.querySelectorAll('[data-mine-card]').length : null; })()");
    }
    ok(`M [${view}] "My Presets" from the window opens her presets`, win2 && mine > 0, { win2, mine });
  }

  await open('table');
  // SUCCESSOR (VISUAL-B, Dec 26; L121: the Walk, the Web and the Table stand under More, and each view says what it is on the page), verbatim:
  //> const shown = await app.evalJs("document.querySelector('.show-as-btn[aria-pressed=\\\"true\\\"]')?.getAttribute('data-view') || null");
  const shown = await app.evalJs("document.querySelector('[data-board-projection]')?.getAttribute('data-board-projection') || (document.querySelector('[data-walk]') ? 'walk' : document.querySelector('[data-web]') ? 'web' : document.querySelector('.board-canvas') ? 'open' : null)");
  const winT = shown === 'table' ? await fromTools() : false;
  ok('T the Table: "From a Preset" opens the window', shown === 'table' && winT, { shown, winT });

  ok('P every press was one a pointer could make', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `
BOARD-PRESETS-WINDOW-PLANS VERIFY: FAIL - ${failed}/${checks.length} failed` : `
BOARD-PRESETS-WINDOW-PLANS VERIFY: PASS (${checks.length}/${checks.length})`);
process.exit(failed || !checks.length ? 1 : 0);
