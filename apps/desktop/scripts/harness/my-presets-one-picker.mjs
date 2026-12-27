// MY PRESETS AS ONE PICKER (PRESETS-B, Dec 15; Fable, 2:16 pm, item 2 on Nick's "Defaults for all": "Match the A1 mockup he approved: the built-in doors down the left, 'My Presets' under them, in one picker,
// behind ?plans=1, Machina first"). This slice is the New Page picker. Behind ?plans=1, Machina.
//
// The fixture, through the app's own seams: one loose Page and one preset saved from it.
//
//   OPEN    P1 the box opens on My Presets, her one card in it
//   DOOR    P2 pressing Story in the column keeps the box open and shows Story's presets as cards, the rail door's five first and in its order; Story is the one marked
//           P3 a built-in card says what it is and how many Sections; the foot says the chosen one's Sections and "None of your writing."; no New Preset, Edit or Delete here
//   SEARCH  P4 search narrows the door's cards by name, and says so when none has it
//   BACK    P5 "My Presets" in the column brings her own cards back, with her count and New Preset
//   QUIET   P6 all of that wrote nothing
//   MAKE    P7 Make Page on Novel closes the box and makes what the rail's own Novel row makes: the same Sections, and she is on the first
//   AS WAS  P8 Blank Page and Guide still go where they went: the box closes, a blank Page opens; the box closes, the Guide opens
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/my-presets-one-picker.mjs
process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, shutNew } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);
const MINE = 'Weekly Column';

const ALL = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()";
const DOCS = "!!document.querySelector('.desk-frame-cascade-anchor .wz-reorg-docs')";

async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit && hit.className) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(600);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(20); } };
async function open(app, id) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina')");
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
const openDocs = async (app) => { if (!await app.evalJs(DOCS)) { await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(800); } return app.evalJs(DOCS); };
//> const openBox = async (app) => { await openDocs(app); if (!await has(app, '[data-my-presets]')) await press(app, '[data-new-kind="mine"]'); return has(app, '[data-my-presets]'); };
const openBox = async (app) => { await openDocs(app); if (!await has(app, '[data-my-presets]')) await newMine(app); return has(app, '[data-my-presets]'); };
const look = (app) => app.evalJs(`(() => { const d = document.querySelector('[data-my-presets]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
  return { current: [...d.querySelectorAll('.wz-mine-doors [aria-current="true"]')].map((e) => e.getAttribute('data-mine-door') || (e.hasAttribute('data-mine-here') ? 'mine' : '?')),
    head: t(d.querySelector('.wz-mine-main .wz-pfs-colhead')),
    cards: [...d.querySelectorAll('.wz-mine-card')].map((c) => ({ name: t(c.querySelector('.wz-mine-name')), kind: t(c.querySelector('[data-mine-kind]')), on: c.getAttribute('aria-pressed'), line: getComputedStyle(c).borderTopColor, anim: c.getAnimations().map((x) => x.transitionProperty || x.animationName).join(','), bars: c.querySelectorAll('.wz-mine-bar').length, map: c.querySelector('.wz-mine-map')?.textContent })),
    sum: t(d.querySelector('[data-mine-sum]')), use: t(d.querySelector('[data-mine-use]')), none: t(d.querySelector('[data-mine-none]')),
    add: !!d.querySelector('[data-mine-new]'), acts: d.querySelectorAll('.wz-mine-act').length }; })()`);
const cardNamed = async (app, name) => {
  const ok2 = await app.evalJs(`(() => { const c = [...document.querySelectorAll('.wz-mine-card')].find((e) => e.querySelector('.wz-mine-name')?.textContent.trim() === ${J(name)}); if (!c) return false; c.setAttribute('data-check-target', ''); return true; })()`);
  if (!ok2) return { why: 'no card named ' + name };
  const r = await press(app, '.wz-mine-card[data-check-target]');
  await app.evalJs("document.querySelectorAll('[data-check-target]').forEach((e) => e.removeAttribute('data-check-target')); null");
  return r;
};
const sectionsBorn = async (app, idsBefore) => {
  const born = (await app.evalJs(ALL)).filter((e) => !idsBefore.includes(e.id) && e.pageType !== 'board');
  const doc = born.find((e) => e.projectId)?.projectId;
  if (!doc) return { born: born.length, sections: [] };
  return { born: born.length, sections: await app.evalJs(`window.wrizoParts.partsOfDoc(${J(doc)}).map((p) => ({ id: p.id, name: p.name }))`), hash: await app.evalJs('location.hash') };
};

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await app.evalJs("(() => { window.wrizoCreateJournalPage({ id: 'op-loose', text: 'A loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return null; })()");
  await open(app, 'op-loose');
  await app.evalJs(`window.wrizoMyPresets && window.wrizoMyPresets.save('op-loose', ${J(MINE)}); null`);
  await sleep(400);

  // the rail's own Story list, to compare the box against
  await openDocs(app);
  //> await press(app, '[data-new-doors] [data-door="story"]');
  await press(app, '[data-onelist] [data-new="window"]'); await press(app, '[data-new-window] [data-new-more="story"]');
  //> const rail = await app.evalJs("[...document.querySelectorAll('[data-door-list=\"story\"] .wz-door-pick-name')].map((e) => e.textContent.trim())");
  const rail = (await app.evalJs("[...document.querySelectorAll('[data-new-list=\"story\"] [data-new-preset]')].map((e) => e.textContent.trim())")).slice(0, 5); await shutNew(app);
  const before = J(await app.evalJs(ALL));

  await openBox(app);
  const a = await look(app);
  ok('P1: the box opens on My Presets, her one card in it', !!a && J(a.current) === J(['mine']) && J(a.cards.map((c) => c.name)) === J([MINE]) && a.add, J(a));

  const hit = await press(app, '[data-mine-door="story"]');
  const s = await look(app);
  ok('P2: Story in the column keeps the box open and shows Story\'s presets as cards, the rail door\'s five first and in its order; Story is the one marked',
    // SUPERSEDED (PRESETS-B, Dec 25: Poem leaves Story's own list in the New window (Fable, Dec 25, 5:01 am)). As it stood:
    //> hit.pressed && !!s && J(s.current) === J(['story']) && s.head === 'Story' && rail.length === 5 && J(s.cards.slice(0, 5).map((c) => c.name)) === J(rail), J({ rail, hit, s }));
    // SUPERSEDED (PRESETS-B, Dec 26: Fan Fiction is offered in Story's list, before More…; the everyday ten). As it stood:
    //> hit.pressed && !!s && J(s.current) === J(['story']) && s.head === 'Story' && rail.length === 4 && J(s.cards.map((c) => c.name).filter((n) => n !== 'Poem').slice(0, 4)) === J(rail), J({ rail, hit, s }));   // Poem has its own door in New and left Story's list there
    hit.pressed && !!s && J(s.current) === J(['story']) && s.head === 'Story' && rail.length === 5 && J(s.cards.map((c) => c.name).filter((n) => n !== 'Poem').slice(0, 5)) === J(rail), J({ rail, hit, s }));   // Poem has its own door in New and left Story's list there
  ok('P3: a built-in card says what it is and how many Sections and draws them as bars; the chosen one wears the line her own chosen card wears; the foot says the chosen one\'s Sections and that none of it is her writing; no New Preset, Edit or Delete here',
    !!s && s.cards.length >= 5 && s.cards.every((c) => /^Page · (1 Section|\d+ Sections)$/.test(c.kind || '') && c.bars >= 1 && c.map === '') && s.cards[0].on === 'true'
    && s.cards[0].line === a.cards[0].line && s.cards[0].line !== s.cards[1].line && s.sum === `${rail[0]}: ${(s.cards[0].kind || '').replace('Page · ', '')}. None of your writing.` && s.use === 'Make Page' && !s.add && s.acts === 0, J(s));

  let narrowed = null, nothing = null;
  if (s) {
    await app.evalJs("document.querySelector('[data-mine-search]')?.focus(); null"); await sleep(150);
    await type(app, 'Novel'); await sleep(400);
    narrowed = await look(app);
    await type(app, 'qzqzqz'); await sleep(400);
    nothing = await look(app);
  }
  ok('P4: search narrows the door\'s cards by name, and says so when none has it',
    !!narrowed && narrowed.cards.length >= 1 && narrowed.cards.length < s.cards.length && narrowed.cards.every((c) => c.name.toLowerCase().includes('novel'))
    && !!nothing && nothing.cards.length === 0 && nothing.none === 'No preset by that name.', J({ narrowed, nothing }));

  const back = await press(app, '[data-mine-back]');
  const m = await look(app);
  ok('P5: "My Presets" in the column brings her own cards back, with New Preset, and the search empty',
    back.pressed && !!m && J(m.current) === J(['mine']) && J(m.cards.map((c) => c.name)) === J([MINE]) && m.add, J({ back, m }));

  await app.key('Escape'); await sleep(500);
  ok('P6: opening, choosing a door, searching and coming back wrote nothing', J(await app.evalJs(ALL)) === before);

  // ---- Make Page, against the rail's own row
  let ids = (await app.evalJs(ALL)).map((e) => e.id);
  await openBox(app);
  await press(app, '[data-mine-door="story"]');
  const chose = await cardNamed(app, 'Novel');
  const made = await press(app, '[data-mine-use]');
  await sleep(1500);
  const closed = !await has(app, '[data-my-presets]');
  const fromBox = await sectionsBorn(app, ids);
  await open(app, 'op-loose');
  await openDocs(app);
  ids = (await app.evalJs(ALL)).map((e) => e.id);
  //> if (!await has(app, '[data-door-list="story"]')) await press(app, '[data-new-doors] [data-door="story"]');
  await press(app, '[data-onelist] [data-new="window"]'); await press(app, '[data-new-window] [data-new-more="story"]');
  //> const rowPress = await press(app, '[data-door-list="story"] [data-door-preset="novel"]');
  const rowPress = await press(app, '[data-new-list="story"] [data-new-preset="novel"]');
  await sleep(1500);
  const fromRail = await sectionsBorn(app, ids);
  // SUCCESSOR (from the walks, L121: a preset opens where she writes, so she stands on Chapter 1, not the front matter).
  //> ok('P7: Make Page on Novel closes the box and makes what the rail\'s own Novel row makes: the same Sections, and she is on the first',
  const where = (x) => x.sections.find((s) => !!x.hash && x.hash.includes(s.id))?.name ?? null;
  ok('P7: Make Page on Novel closes the box and makes what the rail\'s own Novel row makes: the same Sections, and she is on the one she writes in first, as from the rail',
    chose.pressed && made.pressed && closed && rowPress.pressed && fromRail.sections.length > 0
    //> && J(fromBox.sections.map((x) => x.name)) === J(fromRail.sections.map((x) => x.name)) && !!fromBox.hash && fromBox.hash.includes(fromBox.sections[0]?.id), J({ chose, made, closed, fromBox, fromRail, rowPress }));
    && J(fromBox.sections.map((x) => x.name)) === J(fromRail.sections.map((x) => x.name)) && where(fromBox) === 'Chapter 1' && where(fromRail) === 'Chapter 1', J({ chose, made, closed, fromBox, fromRail, rowPress }));

  // ---- as it was
  await open(app, 'op-loose');
  await openBox(app);
  const hashWas = await app.evalJs('location.hash');
  await press(app, '[data-mine-door="blank"]');
  await sleep(900);
  const blank = { closed: !await has(app, '[data-my-presets]'), hash: await app.evalJs('location.hash') };
  await open(app, 'op-loose');
  await openBox(app);
  await press(app, '[data-mine-door="guide"]');
  await sleep(500);
  const guide = { closed: !await has(app, '[data-my-presets]'), open: await has(app, '.guide-backdrop') };
  //> ok('P8: Blank Page and Guide still go where they went', blank.closed && blank.hash !== hashWas && guide.closed && guide.open, J({ blank, guide }));
  // SUPERSEDED (FIX, Dec 25: the menu review's piece F - the box stands in the New window; a door in its column brings the window's tiles back, where Blank and the Guide are)
  // SUCCESSOR (340ee1217: in the box, Blank makes a page and the Guide opens the Guide, as before the box moved).
  //> ok('P8 [successor]: the Blank Page and Guide doors in the box bring back the New window\'s tiles, and nothing is made', blank.closed && guide.closed && !guide.open && blank.hash === hashWas && await has(app, '[data-new-window] [data-new-tile="blank"]'), J({ blank, guide }));
  ok('P8 [successor, generation 2]: Blank Page and Guide still go where they went', blank.closed && blank.hash !== hashWas && guide.closed && guide.open, J({ blank, guide }));

  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(checks.length && passed === checks.length ? `\nMY-PRESETS-ONE-PICKER VERIFY: PASS (${checks.length} checks)` : `\nMY-PRESETS-ONE-PICKER VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(checks.length && passed === checks.length ? 0 : 1);
