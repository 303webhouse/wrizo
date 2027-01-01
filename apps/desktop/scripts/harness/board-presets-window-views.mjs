// A BOARD'S PRESETS WINDOW IN EVERY VIEW (FIX; Fable, Dec 10, 6:25 pm, on PRESETS-B's find: the window was drawn only inside the Open view, so on a Storyboard or an Outline "From a Preset" did nothing).
// No switch; every press is a real pointer on a control that can be seen; 1366 x 768. Nomad, built behind its own switch, is asked for with ?nomad=1.
//   W [theme][view]  every view the Board offers: "From a Preset" in Tools opens the window, and its close button shuts it
//   E [view]         an empty Board's own "Presets" door on a Storyboard and an Outline opens it too
//   A [view]         picking a Preset from a Storyboard or an Outline leaves her in that view with the new Cards showing there, and her own two Cards unchanged
//   K                picking a Preset in the Walk steps her to the first new Card, as Add Card does there (Fable, Dec 10, 7:22 pm); hers unchanged
//   V                picking a Visual Preset from a Storyboard shows the Open view, where its pieces stand (as it does today from the Open view)
//   P                every press was one a pointer could make
// Run (the Actions harness):  node apps/desktop/scripts/harness/board-presets-window-views.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${JSON.stringify(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
// SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
//> const PANEL = '.deck-wizard-dialog';
const PANEL = '[data-new-window][data-view=board]';
const ASK = '.deck-wizard-dialog';   // a preset's own questions

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => {
    const card = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.14, w: 0.28, h: 0.1, z: seq + 1, text, seq });
    const board = (id, name, boxes) => window.wrizoCreateJournalPage({ id, text: name, pageType: 'board', boxes, createdAt: '${AT}', source: 'page', origin: 'loose' });
    board('pw-sb', 'Storyboarded', [card('s1', 'Her first card', 0), card('s2', 'Her second card', 1)]);
    board('pw-ol', 'Outlined', [card('o1', 'Her first card', 0), card('o2', 'Her second card', 1)]);
    board('pw-vis', 'For a picture', [card('v1', 'Her first card', 0)]);
    board('pw-look', 'Looked at', [card('k1', 'Her first card', 0), card('k2', 'Her second card', 1)]);
    board('pw-empty', 'Empty', []);
    board('pw-wk', 'Walked', [card('w1', 'Her first card', 0), card('w2', 'Her second card', 1)]);
    window.wrizoFlushNow();
    return null;
  })()`);

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const has = (sel) => app.evalJs(`!!document.querySelector(${JSON.stringify(sel)})`);
  const open = async (id, theme = 'machina') => {
    const at = `${theme === 'nomad' ? '/?nomad=1' : '/'}#/page/${id}`;
    if (theme === 'nomad') { await app.evalJs(`history.replaceState(null, '', '${at}'); null`); await app.reload(); await wait('!!window.wrizoTheme', 20000); }
    await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '${at}'); null`);
    await app.reload();
    await wait("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.show-as-btn')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(700);
  };
  // SUCCESSOR (POLISH, Dec 25: the other views stand under More, so the view she is in is read from what is drawn, and More is opened for a view the row does not carry). As they stood:
  //> const viewNow = () => app.evalJs("document.querySelector('.show-as-btn[aria-pressed=\"true\"]')?.getAttribute('data-view') || null");
  //> const show = async (view) => { if ((await viewNow()) !== view) { await press(`.show-as-btn[data-view="${view}"]`, 600); } return (await viewNow()) === view; };
  // SUCCESSOR (VISUAL-B, Dec 26; L121: the Walk, the Web and the Table stand under More, and each view says what it is on the page), verbatim:
  //> const viewNow = () => app.evalJs("document.querySelector('[data-board-projection]')?.getAttribute('data-board-projection') || (document.querySelector('.board-canvas') ? 'open' : null)");
  const viewNow = () => app.evalJs("document.querySelector('[data-board-projection]')?.getAttribute('data-board-projection') || (document.querySelector('[data-walk]') ? 'walk' : document.querySelector('[data-web]') ? 'web' : document.querySelector('.board-canvas') ? 'open' : null)");
  const more = () => app.evalJs("(() => { document.querySelector('[data-board-more]')?.click(); return true; })()");
  const show = async (view) => { if ((await viewNow()) !== view) { if (!(await app.evalJs(`!!document.querySelector('.show-as-btn[data-view="${view}"]')`))) { await more(); await new Promise((r) => setTimeout(r, 400)); } await press(`.show-as-btn[data-view="${view}"]`, 600); } return (await viewNow()) === view; };
  // "From a Preset" in Tools: marked, then pressed like any control
  const fromTools = async () => {
    // SUCCESSOR (POLISH, Dec 25: From a Preset is a square at the window's side now, in every view; what stood in the Front menu's Tools is kept below, for a tree without the squares).
    if (await app.evalJs("!!document.querySelector('[data-board-edge=preset]')")) { if ((await oldSign(app, '[data-board-edge=preset]')) === null) await press('[data-board-edge=preset]', 900); return true; }
    // PARKED, NOT DELETED (NOMAD, Dec 23: in Nomad a Board is the window and its menus open from a point of light; a side with no clear place keeps its handle). The former, verbatim:
    //>if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 600);
    const from = await app.evalJs("[...document.querySelectorAll('.wz-sliver-grip')].some((e) => e.getBoundingClientRect().width > 0) ? '.wz-sliver-grip' : \".nomad-door[data-side='left']\"");
    if (from !== '.wz-sliver-grip') await wait(`!!document.querySelector(${JSON.stringify(from)})`, 6000);
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(from, 900);
    const found = await app.evalJs("(() => { document.querySelectorAll('[data-pw-door]').forEach((e) => e.removeAttribute('data-pw-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); b?.setAttribute('data-pw-door', ''); return !!b; })()");
    if (found) await press('[data-pw-door]', 700);
    return found;
  };
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> const shut = async () => { if (await has(PANEL)) await press(`${PANEL} .deck-wizard-close`, 500); return !(await has(PANEL)); };
  const shut = async () => { if (await has(PANEL)) await press(`${PANEL} [data-new-close]`, 500); return !(await has(PANEL)); };

  // ---------------------------------------------------------------- every view, three themes
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await open('pw-look', theme);
    const dressed = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok(`W [${theme}] the theme asked for is the one worn`, dressed === theme, dressed);
    //> const views = await app.evalJs("[...document.querySelectorAll('.show-as-btn[data-view]')].map((b) => b.getAttribute('data-view'))");
    await more(); await new Promise((r) => setTimeout(r, 500));
    const views = await app.evalJs("[...new Set([...document.querySelectorAll('.show-as-btn[data-view]')].map((b) => b.getAttribute('data-view')))]");
    await more();
    ok(`W [${theme}] the Board offers a Storyboard and an Outline`, views.includes('storyboard') && views.includes('outline'), views);
    for (const view of views) {
      await open('pw-look', theme);
      const shown = await show(view);
      const door = await fromTools();
      // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
      //> const window_ = await app.evalJs(`(() => { const p = document.querySelector(${JSON.stringify(PANEL)}); if (!p) return null; const r = p.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 20); return { w: Math.round(r.width), h: Math.round(r.height), onTop: !!hit && p.contains(hit), cards: p.querySelectorAll('[data-door]').length }; })()`);
      const window_ = await app.evalJs(`(() => { const p = document.querySelector(${JSON.stringify(PANEL)}); if (!p) return null; const r = p.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 20); return { w: Math.round(r.width), h: Math.round(r.height), onTop: !!hit && p.contains(hit), cards: p.querySelectorAll('[data-deck-id]').length }; })()`);
      const closed = await shut();
      ok(`W [${theme}][${view}] "From a Preset" in Tools opens the window, and it shuts`, shown && door && !!window_ && window_.onTop && window_.cards > 0 && closed, { shown, door, window: window_, closed });
    }
  }

  // ---------------------------------------------------------------- an empty Board's own door
  for (const view of ['storyboard', 'outline']) {
    await open('pw-empty');
    await show(view);
    const door = '[data-board-projection="' + view + '"] [data-beginning="loadDeck"]';
    const found = await has(door);
    // SUCCESSOR (FIX, Jan 1: L137: the empty Plan and Storyboard have no Presets button of their own (Fable, Jan 1, for the Plan); the star among the tools is the way). The old line:
    //> if (found) await press(door, 700);
    const viaStar = !found && await fromTools();
    const there = await has(PANEL);
    await shut();
    // SUCCESSOR (FIX, Jan 1: L137: the empty Plan and Storyboard have no Presets button of their own (Fable, Jan 1, for the Plan); the star among the tools is the way). The old line:
    //> ok(`E [${view}] an empty Board's own "Presets" door opens the window`, found && there, { found, there });
    ok(`E [${view}] an empty Board has no "Presets" button of its own here, and the star among the tools opens the window`, !found && viaStar && there, { found, viaStar, there });
  }

  // ---------------------------------------------------------------- what picking does
  const cardsOf = (id) => app.evalJs(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${id}'); return (e?.boxes || []).filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => ({ id: b.id, text: b.text || '', x: b.x, y: b.y })); })()`);
  const pickDeck = async () => {
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> await press(`${PANEL} [data-door="story"]`, 500);
    //> await press(`${PANEL} [data-deck-id="three-act"]`, 700);
    //> for (let i = 0; i < 6 && (await has(PANEL)); i++) {
    //> if (await has(`${PANEL} .deck-wizard-option-btn`)) await press(`${PANEL} .deck-wizard-option-btn`, 700);
    //> else if (await has(`${PANEL} .deck-wizard-continue`)) await press(`${PANEL} .deck-wizard-continue`, 700);
    //> else break;
    //> }
    await press(`${PANEL} [data-deck-id="three-act"]`, 700);
    for (let i = 0; i < 6 && (await has(ASK)); i++) {
      if (await has(`${ASK} .deck-wizard-option-btn`)) await press(`${ASK} .deck-wizard-option-btn`, 700);
      else if (await has(`${ASK} .deck-wizard-continue`)) await press(`${ASK} .deck-wizard-continue`, 700);
      else break;
    }
    await sleep(2800);   // the Board saves two seconds after a change (AUTOSAVE_MS)
  };
  for (const [view, id, row] of [['storyboard', 'pw-sb', '[data-sb-card]'], ['outline', 'pw-ol', '[data-outline-row]']]) {
    await open(id);
    await show(view);
    const before = await cardsOf(id);
    const rows0 = await app.evalJs(`document.querySelectorAll('${row}').length`);
    await fromTools();
    if (await has(PANEL)) await pickDeck();
    const after = await cardsOf(id);
    const rows1 = await app.evalJs(`document.querySelectorAll('${row}').length`);
    const hers = (list) => JSON.stringify(list.filter((b) => before.some((o) => o.id === b.id)));
    const stayed = await viewNow();
    ok(`A [${view}] picking a Preset leaves her in the view with the new Cards showing, hers unchanged`,
      // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
      //> !(await has(PANEL)) && stayed === view && after.length > before.length && rows1 === rows0 + (after.length - before.length) && hers(after) === JSON.stringify(before), { stayed, rows0, rows1, before: before.length, after: after.length });
      !(await has(PANEL)) && !(await has(ASK)) && stayed === view && after.length > before.length && rows1 === rows0 + (after.length - before.length) && hers(after) === JSON.stringify(before), { stayed, rows0, rows1, before: before.length, after: after.length });
  }

  await open('pw-wk');
  await show('walk');
  const walkBefore = await cardsOf('pw-wk');
  await fromTools();
  if (await has(PANEL)) await pickDeck();
  const walkAfter = await cardsOf('pw-wk');
  const fresh = walkAfter.filter((b) => !walkBefore.some((o) => o.id === b.id));
  const walkSays = ((await app.evalJs("(document.querySelector('.board-area') || document.querySelector('.board-page'))?.innerText || ''")) || '').replace(/\s+/g, ' ').slice(0, 200);
  const firstNew = String(fresh[0]?.text || '').split(/\r?\n/)[0].toLowerCase();
  ok('K picking a Preset in the Walk steps her to the first new Card; hers unchanged',
    (await viewNow()) === 'walk' && !!firstNew && walkSays.toLowerCase().includes(firstNew) && /\b0?3 \/ /.test(walkSays) && JSON.stringify(walkAfter.slice(0, walkBefore.length)) === JSON.stringify(walkBefore),
    { walkSays, first: firstNew, before: walkBefore.length, after: walkAfter.length });

  await open('pw-vis');
  await show('storyboard');
  await fromTools();
  let vis = null;
  if (await has(PANEL)) {
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions): no door to open first, verbatim:
    //> await press(`${PANEL} [data-door="visual"]`, 500);
    // (parked, Fable, Dec 24, L116: a Map stands first in this door now, and it opens a Board of its own with its doors and no pieces; the pieces are asked of Thumbnails): await press(`${PANEL} [data-visual-id]`, 900);
    await press(`${PANEL} [data-visual-id="visual-thumbnail"]`, 900);
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> for (let i = 0; i < 4 && (await has(PANEL)); i++) {
    //> if (await has(`${PANEL} .deck-wizard-option-btn`)) await press(`${PANEL} .deck-wizard-option-btn`, 700);
    //> else break;
    //> }
    for (let i = 0; i < 4 && (await has(ASK)); i++) {
      if (await has(`${ASK} .deck-wizard-option-btn`)) await press(`${ASK} .deck-wizard-option-btn`, 700);
      else break;
    }
    await sleep(900);
    vis = { window: await has(PANEL), view: await viewNow(), canvas: await has('.board-canvas'), boxes: await app.evalJs("document.querySelectorAll('.board-canvas .board-box').length") };
  }
  ok('V picking a Visual Preset from a Storyboard shows the Open view with its pieces', !!vis && !vis.window && vis.view === 'open' && vis.canvas && vis.boxes > 1, vis);

  ok('P every press was one a pointer could make', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `
BOARD-PRESETS-WINDOW-VIEWS VERIFY: FAIL - ${failed}/${checks.length} failed` : `
BOARD-PRESETS-WINDOW-VIEWS VERIFY: PASS (${checks.length}/${checks.length})`);
process.exit(failed || !checks.length ? 1 : 0);
