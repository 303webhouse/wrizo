// PLANS AND MY PRESETS, ON FOR EVERYONE IN MACHINA (PRESETS-B; Fable, Dec 16, 6:20 pm, on Nick's standing rule that what is decided goes live; store/plansGate.ts). Red first.
// Four things are read, each at its own door: "My Presets" under the New Page doors, the empty Plan's three ways to begin, the "Session Notes" preset in a Section's list of presets, and the Game answer
// (Tabletop Campaign) in the Projects guide. The last two are tables the switch adds to, so they are read in the other themes too: they must not arrive there with the default.
//   M1..M4  Machina, a device that asked for nothing: all four are there
//   M5      and nothing was written to the device for it
//   A, F, N Arbor, Flux and Nomad, a device that asked for nothing (all three have Plans now: Dec 17, Dec 22, Dec 22): the My Presets door, the Session Notes row and the Game answer; Nomad at the Session Notes row
//   A1, F1, N1 the same three on a device that once opened ?plans=1: still none
//   Z1      ?plans=0 in Machina: all four are gone
//   Z2      and they stay gone at the next open, with nothing in the address (the way back)
//   Z3      ?plans=1 brings them back
// Seeding goes through the app's seams. Run (the Actions harness):  node apps/desktop/scripts/harness/plans-live-default.mjs
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): the Pages pop-out is the one list and its door cards give way to + New (the one window): Blank and each kind are tiles, a kind's presets
// under its mark, My Presets at its foot. Each old line is kept verbatim (//>) with its successor.

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const PAGE = 'pl-page';

// a REAL pointer press, after showing the control is seen and reached: it has a box, nothing covers its middle
async function press(app, sel, wait = 600) { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (at && at.why) console.log('PROBEC ' + sel + ' ' + JSON.stringify(at) + ' ' + JSON.stringify(await app.evalJs(`(() => { const SEL = ${q(sel)}; ` + "const e = document.querySelector(SEL); if (!e) return null; const R = (n) => { const r = n.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }; const chain = []; let p = e; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.zIndex !== 'auto' || s.overflow !== 'visible' || s.position === 'fixed' || s.position === 'absolute') chain.push([String(p.className).slice(0, 60), s.position, s.zIndex, s.overflow, R(p)]); p = p.parentElement; } return { el: R(e), w: innerWidth, h: innerHeight, chain: chain.slice(0, 9) };" + ' })()')));
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${q(sel)})`);

// a fresh load of the Page in one theme; `plans` is what the address asks ('1', '0', or null: it asks nothing)
async function open(app, theme, plans) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  const nomad = theme === 'nomad';
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); localStorage.setItem('wrizo-theme', ${q(theme)}); ${nomad ? "localStorage.setItem('wrizo-nomad', '1');" : ''} localStorage.setItem('wrizo-mode-page-${PAGE}', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}${theme === 'flux' ? '' : '&flux3=0'}${nomad ? '&nomad=1' : ''}${plans === null ? '' : `&plans=${plans}`}#/page/${PAGE}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `the page in ${theme}`, timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await sleep(1200);
  return app.evalJs("document.documentElement.getAttribute('data-theme')");
}

// "My Presets" under the New Page doors. `doors` is the control: the doors themselves are drawn.
async function mine(app) {
  //> if (!(await has(app, '[data-new-doors] [data-door="story"]'))) await press(app, '[data-reorg-rail] [data-category="reorg-docs"]', 900);
  if (!(await has(app, '[data-new-window]'))) { if (!(await has(app, '[data-onelist]'))) await press(app, '[data-reorg-rail] [data-category="reorg-docs"]', 900); await press(app, '[data-onelist] [data-new="window"]', 900); }
  //> return { doors: await has(app, '[data-new-doors] [data-door="story"]'), mine: await has(app, '[data-new-kind="mine"]') };
  //> const got = { doors: await has(app, '[data-new-window] [data-new-tile="story"]'), mine: await has(app, '[data-new-window] [data-new-mine]') };
  // [successor] My Presets shows in the window once she has one (the menu review, piece F): she saves one through the app's seam before it is looked for
  await app.evalJs("(() => { const id = ((/#\\/page\\/([^/?#]+)/).exec(location.hash) || [])[1]; const M = window.wrizoMyPresets; if (M && id && !(M.list?.() ?? []).length) { M.save(id, 'Seeded'); window.__seeded = true; } return null; })()"); await new Promise((r) => setTimeout(r, 400));
  const got = { doors: await has(app, '[data-new-window] [data-new-tile="story"]'), mine: await has(app, '[data-new-window] [data-new-mine]') };
  await press(app, '[data-new-window] [data-new-close]', 500);
  // (and it is taken away again, so a look with the switch off later finds none of this check's making)
  await app.evalJs("(() => { const M = window.wrizoMyPresets; if (M && window.__seeded) (M.list?.() ?? []).forEach((p) => M.remove(p.id)); window.__seeded = false; return null; })()"); await new Promise((r) => setTimeout(r, 400));
  return got;
}
// the "Session Notes" row in a Section's list of presets. `rows` is the control: the list is open.
async function notes(app) {
  // PARKED, NOT DELETED (NOMAD N2 mend A, Dec 21: in Nomad the handles are hidden and the Front menu opens from his doors). As it stood:
  //>if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-sliver-grip', 800);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { const grip = await press(app, '.wz-sliver-grip', 800); if (grip && grip.why && await has(app, ".nomad-door[data-side='left']")) await press(app, ".nomad-door[data-side='left']", 900); }
  await press(app, '#wz-sliver-tab-parts', 600);
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const a = await press(app, '.wz-sliver [data-reorg-parts] [data-doc-kind]', 500);
  await press(app, '.wz-sliver [data-doc-menu-item="special"]', 400);
  const a = await press(app, '.wz-sliver [data-doc-kind]', 500);
  const b = await press(app, '[data-doc-menu] [data-doc-menu-item=presets]', 600);
  return { a, b, ...(await app.evalJs("({ rows: document.querySelectorAll('[data-doc-menu] [data-preset-pick]').length, notes: !!document.querySelector('[data-preset-pick=session-notes]') })")) };
}
// the Game answer behind "Something Else" in the Projects guide. `tiles` is the control: the guide is open.
async function game(app) {
  if (!(await has(app, '.wz-reorg-projects'))) await press(app, '[data-reorg-rail] [data-category="reorg-projects"]', 900);
  const a = await press(app, '[data-new=project]', 900);
  const b = await press(app, '[data-guide] [data-guide-more]', 600);
  return { a, b, ...(await app.evalJs("(() => { const t = [...document.querySelectorAll('[data-guide][data-guide-kind-of=projects] [data-guide-option]')].map((e) => e.dataset.guideOption); return { tiles: t.length, game: t.includes('game') }; })()")) };
}
// the empty Plan's three ways to begin (Machina's Back menu, the Plan tab)
async function basics(app) {
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-tutor-grip', 800);
  const a = await press(app, '#wz-tutor-tab-plan', 700);
  return { a, tab: await has(app, '[data-back-plan]'), basics: await has(app, '[data-plan-empty-basics]') };
}
// each door is read from a fresh load, so no open menu covers the next one
async function four(app, theme, plans) {
  const worn = await open(app, theme, plans);
  const m = await mine(app);
  await open(app, theme, null);
  const n = await notes(app);
  await open(app, theme, null);
  const g = await game(app);
  let p = null;
  if (theme === 'machina') { await open(app, theme, null); p = await basics(app); }
  return { worn, page: await has(app, '.forward-only-editor'), m, n, g, p };
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await app.evalJs(`window.wrizoCreateJournalPage({ id: '${PAGE}', text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null`);

  const on = await four(app, 'machina', null);
  ok('M1 Machina, a device that asked for nothing: "My Presets" stands under the New Page doors', on.worn === 'machina' && on.m.doors && on.m.mine, on.m);
  ok('M2 Machina, a device that asked for nothing: an empty Plan offers its three ways to begin', !!on.p && on.p.tab && on.p.basics, on.p);
  ok('M3 Machina, a device that asked for nothing: "Session Notes" is in a Section\'s list of presets', on.n.rows > 40 && on.n.notes, on.n);
  ok('M4 Machina, a device that asked for nothing: the Projects guide\'s "Something Else" has the Game answer', on.g.tiles > 6 && on.g.game, on.g);
  const key = await app.evalJs("localStorage.getItem('wrizo-plans')");
  ok('M5 nothing was written to the device for it', key === null, { key });

  // Arbor and Flux are worn as they are live (the redesigns, which have all three doors), so each door is its own control. Nomad is read at the Section's list of presets, which is the door it draws here.
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor is on for a device that asked for nothing, as Machina is, so only Flux and Nomad stay in this loop and Arbor's reading is its own line below). The former line, verbatim:
  //>for (const [code, theme, word, all] of [['A', 'plateau', 'Arbor', true], ['F', 'flux', 'Flux', true], ['N', 'nomad', 'Nomad', false]]) {
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). So only Nomad stays in this loop and Flux is read below. The former line, verbatim:
  //>for (const [code, theme, word, all] of [['F', 'flux', 'Flux', true], ['N', 'nomad', 'Nomad', false]]) {
  for (const [code, theme, word, all] of [['N', 'nomad', 'Nomad', false]]) {
    for (const plans of [null, '1']) {
      await app.evalJs("localStorage.removeItem('wrizo-plans'); null");
      const r = await four(app, theme, plans);
      // PARKED, NOT DELETED (NOMAD, Dec 22, Plans in Nomad: Nomad has Plans now, as Machina, Arbor and Flux do). The former line, verbatim:
      //>ok(`${code}${plans ? '1' : ''} ${word}, a device that ${plans ? 'once opened ?plans=1' : 'asked for nothing'}: no My Presets door, no "Session Notes" row, no Game answer`,
      //>  r.worn === theme && r.page && (!all || (r.m.doors && r.g.tiles > 6)) && !r.m.mine && r.n.rows > 40 && !r.n.notes && !r.g.game, r);
      ok(`${code}${plans ? '1' : ''} ${word} [successor], a device that ${plans ? 'once opened ?plans=1' : 'asked for nothing'}: "Session Notes" is in the Section's list of presets (its My Presets door and Game answer: plans-nomad-live)`,
        r.worn === theme && r.page && r.n.rows > 40 && r.n.notes, r);
    }
  }

  // Arbor (Dec 17): worn as it is live, a device that asked for nothing has all three doors, the Session Notes row and the Game answer, as Machina does
  for (const plans of [null, '1']) {
    await app.evalJs("localStorage.removeItem('wrizo-plans'); null");
    const r = await four(app, 'plateau', plans);
    ok(`A${plans ? '1' : ''} Arbor [successor], a device that ${plans ? 'once opened ?plans=1' : 'asked for nothing'}: the My Presets door, the "Session Notes" row and the Game answer`,
      r.worn === 'plateau' && r.page && r.m.doors && r.m.mine && r.n.notes && r.g.game, r);
  }

  // Flux (Dec 22): as Arbor, a device that asked for nothing has all three doors, the Session Notes row and the Game answer
  for (const plans of [null, '1']) {
    await app.evalJs("localStorage.removeItem('wrizo-plans'); null");
    const r = await four(app, 'flux', plans);
    ok(`F${plans ? '1' : ''} Flux [successor], a device that ${plans ? 'once opened ?plans=1' : 'asked for nothing'}: the My Presets door, the "Session Notes" row and the Game answer`,
      r.worn === 'flux' && r.page && r.m.doors && r.m.mine && r.n.notes && r.g.game, r);
  }

  const off = await four(app, 'machina', '0');
  ok('Z1 Machina, ?plans=0: no My Presets door, today\'s empty Plan, no "Session Notes" row, no Game answer',
    off.m.doors && !off.m.mine && !!off.p && off.p.tab && !off.p.basics && off.n.rows > 40 && !off.n.notes && off.g.tiles > 6 && !off.g.game, off);
  const still = await four(app, 'machina', null);
  ok('Z2 and they stay gone at the next open, with nothing in the address',
    still.m.doors && !still.m.mine && !!still.p && still.p.tab && !still.p.basics && still.n.rows > 40 && !still.n.notes && still.g.tiles > 6 && !still.g.game, still);
  const back = await four(app, 'machina', '1');
  ok('Z3 ?plans=1 brings all four back', back.m.mine && !!back.p && back.p.basics && back.n.notes && back.g.game, back);
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
const TOTAL = 14;
console.log(passed === checks.length && checks.length === TOTAL ? `\nPLANS-LIVE-DEFAULT VERIFY: PASS (${checks.length} checks)` : `\nPLANS-LIVE-DEFAULT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === TOTAL ? 0 : 1);
