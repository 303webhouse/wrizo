// PRESETS-B - THE BOARDS TAB'S PRESETS ARE THE SAME DOORS AND CARDS (Fable, Dec 4, 8:32 pm: "the Boards tab's Presets list becomes this component"). The pop-out is narrow, so the doors stand three across and a card takes a row.
// Every press is a real pointer on a control first seen to be reachable; the keys are real keys. 1366 x 768; each look is read back, Arbor in both of its rooms, each chosen here.
//   T1 [t]  under "Presets": a search field and the doors Story, Script, Paper, Work, Visual, Guide, each reachable; no preset card yet; none of the former rows
//   T2 [t]  a door opens its cards in place, one door at a time, the doors unmoved; the first card is brought into view; each card has a name, a line and what it makes; nothing is wider than the pop-out
//   T3 [t]  the Board behind does not move when a door opens
//   T4 [t]  every door holds what it draws: nothing of a door hangs outside its box
//   T5 [t]  from the head of the pop-out, opening a door scrolls it only as far as the first card needs
//   M1 [t]  resting on a card shows "It Makes"
//   S1 [t]  the search narrows to matching cards; clearing it returns to the doors
//   H1 [t]  the Guide's door opens the Guide; Esc shuts it and the pop-out stays
//   K1      the keys are the panel's only while focus is inside it: from the Board they are not taken; on a door the arrows walk, Enter opens, Esc shuts the door and the pop-out stays
//   A1      a press on Three-Act does what its row did: a new Board in her place, asking the deck's question
//   G1      the Pages pop-out keeps its four shapes
//   P0      every press above was one a pointer could make
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/boards-tab-presets.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const DOORS = ['story', 'script', 'paper', 'work', 'visual', 'guide'];
const LOOKS = [['plateau', 'night'], ['plateau', 'day'], ['flux', null], ['machina', null]];
const POP = '.wz-sections[data-kind=boards]';
const HERS = { id: 'bt-card', kind: 'text', x: 0.08, y: 0.06, w: 0.22, h: 0.1, z: 1, text: 'Hers' };

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.emulateDpr(1, 1366, 768);
  await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id: 'bt-used', text: 'Board used', pageType: 'board', boxes: [HERS], strokes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })});
    window.wrizoCreateJournalPage(${JSON.stringify({ id: 'bt-page', text: 'A page of hers', createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow();`);
  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const KEYS = { Escape: 27, Enter: 13, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
  const key = async (name, ms = 350) => {
    const base = { key: name, code: name, windowsVirtualKeyCode: KEYS[name], ...(name === 'Enter' ? { text: '\r' } : {}) };
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...base });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name, windowsVirtualKeyCode: KEYS[name] });
    await sleep(ms);
  };
  const worn = () => run(app, "const r = document.documentElement; return { theme: r.getAttribute('data-theme'), room: r.getAttribute('data-arbor2-room') };");
  const choose = async (room) => { if (!room) return; await run(app, `document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')});`); await sleep(500); };
  // the Boards pop-out of one of her Boards, in one look
  const popout = async (theme, room) => {
    await run(app, `window.wrizoTheme.set(${JSON.stringify(theme)}); location.hash = '#/';`);
    await sleep(600);
    await run(app, "location.hash = '#/page/bt-used';");
    await wait("!!document.querySelector('.board-canvas')", 12000);
    await sleep(1400);
    await choose(room);
    // a pop-out left over from the look before may be on its way out: wait, then open it only if it is not there
    await sleep(700);
    if (!await run(app, `return !!document.querySelector('${POP}');`)) await press('.wz-strip [data-category="plan"]', 900);
    await wait(`!!document.querySelector('${POP}')`, 6000);
    await choose(room);
  };
  const door = (id) => `${POP} [data-door="${id}"]`;
  const state = () => run(app, `const p = document.querySelector('${POP}'); if (!p) return { pop: false };
    const panel = p.querySelector('[data-board-presets]');
    const old = p.querySelectorAll('.wz-sections-preset, .wz-help-door').length;
    if (!panel) return { pop: true, panel: false, old };
    const doors = [...panel.querySelectorAll('[data-door]')];
    const seen = (e) => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 0 && r.height > 0 && !!hit && (hit === e || e.contains(hit)); };
    const doorsSeen = doors.length > 0 && doors.every(seen);
    const base = panel.getBoundingClientRect();
    const heading = (panel.closest('.wz-sections-presets')?.querySelector('.wz-sections-heading')?.textContent || '').trim();
    const search = !!panel.querySelector('input[type=search]');
    return { pop: true, panel: true, old, heading, search, doors: doors.map((d) => d.getAttribute('data-door')), doorsSeen,
      open: doors.filter((d) => d.getAttribute('aria-expanded') === 'true').map((d) => d.getAttribute('data-door')),
      at: doors.map((d) => { const r = d.getBoundingClientRect(); return Math.round(r.left - base.left) + ',' + Math.round(r.top - base.top); }),
      cards: panel.querySelectorAll('.wz-bp-card').length };`);
  // read at once after a door's press, before anything else scrolls: is its first card in view?
  const shown = () => run(app, `const c = document.querySelector('${POP} .wz-bp-card'); if (!c) return false; const r = c.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 12); return !!hit && c.contains(hit);`);
  const cards = () => run(app, `const p = document.querySelector('${POP}'); const w = p.getBoundingClientRect();
    return [...p.querySelectorAll('.wz-bp-card')].map((c) => { const r = c.getBoundingClientRect(); return { name: (c.querySelector('.wz-bp-name')?.textContent || '').trim(), line: (c.querySelector('.wz-bp-line')?.textContent || '').trim(),
      makes: (c.querySelector('.wz-bp-makes')?.textContent || '').trim(), left: Math.round(r.left), inside: r.left >= w.left - 1 && r.right <= w.right + 1 && c.scrollWidth <= c.clientWidth + 1 }; });`);
  const cardsGood = (list, n) => list.length === n && list.every((c) => !!c.name && /[.?]$/.test(c.line) && !!c.makes && c.inside) && new Set(list.map((c) => c.left)).size === 1;
  const board = () => run(app, "const r = document.querySelector('.board-canvas')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null;");
  const spot = (sel) => run(app, `const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];`);

  for (const [theme, room] of LOOKS) {
    const tag = room ? `${theme}, ${room}` : theme;
    await popout(theme, room);
    const w = await worn();
    const dressed = w.theme === theme && (!room || w.room === room);

    const at0 = await board();
    const s0 = await state();
    ok(`T1 [${tag}] under "Presets": the search and the six doors, no card yet, none of the former rows`, dressed && s0.panel && s0.old === 0 && /^presets$/i.test(s0.heading) && s0.search && same(s0.doors, DOORS) && s0.doorsSeen && s0.cards === 0, { w, s0 });

    await press(door('story'), 800);
    const first = await shown();
    const story = await cards();
    const s1 = await state();
    await press(door('paper'), 800);
    const paper = await cards();
    const s2 = await state();
    ok(`T2 [${tag}] a door opens its cards in place, one door at a time, the doors unmoved and the first card in view`,
      dressed && same(s1.open, ['story']) && first && cardsGood(story, 12) && same(s2.open, ['paper']) && cardsGood(paper, 5) && same(s1.at, s0.at) && same(s2.at, s0.at), { first, story: story.slice(0, 2), n: [story.length, paper.length], s1: s1.open, s2: s2.open });
    ok(`T3 [${tag}] the Board behind does not move`, dressed && !!at0 && same(at0, await board()), { at0, now: await board() });

    const spill = await run(app, `return [...document.querySelectorAll('${POP} [data-door]')].map((d) => { const b = d.getBoundingClientRect();
      const out = [...d.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.top < b.top - 1 || r.bottom > b.bottom + 1 || r.left < b.left - 1 || r.right > b.right + 1); }).map((e) => e.getAttribute('class') || e.tagName);
      return { door: d.getAttribute('data-door'), out }; }).filter((x) => x.out.length);`);
    ok(`T4 [${tag}] every door holds what it draws`, dressed && s2.doors.length === 6 && spill.length === 0, { spill: spill.slice(0, 3) });

    // from the head of the pop-out, every door shut: open Story and see how far the pop-out went
    const went = await run(app, `const p = document.querySelector('${POP}'); const open = p.querySelector('[data-door][aria-expanded="true"]'); if (open) open.click(); await new Promise((r) => setTimeout(r, 400));
      let list = p.querySelector('[data-board-presets]').parentElement; while (list && !/(auto|scroll)/.test(getComputedStyle(list).overflowY)) list = list.parentElement; if (!list) return null;
      list.scrollTop = 0; await new Promise((r) => setTimeout(r, 200)); p.querySelector('[data-door="story"]').click(); await new Promise((r) => setTimeout(r, 600));
      const card = p.querySelector('.wz-bp-card').getBoundingClientRect(); const room = list.getBoundingClientRect();
      const got = { scrolled: Math.round(list.scrollTop), under: Math.round(room.bottom - card.bottom) }; p.querySelector('[data-door="story"]').click(); await new Promise((r) => setTimeout(r, 400)); return got;`);
    ok(`T5 [${tag}] opening a door scrolls the pop-out only as far as the first card needs`, dressed && !!went && went.under >= -1 && (went.scrolled === 0 || went.under <= 12), { went });

    await press(door('story'), 800);
    await app.mouseMove(40, 750);
    await sleep(300);
    const card = await spot(`${POP} [data-deck-id="three-act"]`);
    if (card) await app.mouseMove(card[0], card[1]);
    await sleep(700);
    const plate = await run(app, "const n = document.querySelector('[data-it-makes]'); if (!n) return null; const b = n.getBoundingClientRect(); return { id: n.getAttribute('data-it-makes'), inside: b.width > 0 && b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight };");
    ok(`M1 [${tag}] resting on a card shows "It Makes"`, dressed && plate?.id === 'three-act' && plate.inside, { plate });
    await app.mouseMove(40, 750);

    await press(`${POP} input[type=search]`, 200);
    await app.cdp('Input.insertText', { text: 'source' });
    await sleep(500);
    const found = await cards();
    await run(app, `const i = document.querySelector('${POP} input[type=search]'); if (i) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); }`);
    await sleep(500);
    const s3 = await state();
    ok(`S1 [${tag}] the search narrows to matching cards; cleared, the doors stand as before`, dressed && found.length >= 1 && found.length < 11 && found.some((c) => /source/i.test(c.name + c.line)) && same(s3.doors, DOORS), { found: found.map((c) => c.name), s3: s3.cards });

    await press(door('guide'), 900);
    const guide = await run(app, "return !!document.querySelector('.help-panel');");
    await key('Escape', 700);
    const after = await run(app, `return { guide: !!document.querySelector('.help-panel'), pop: !!document.querySelector('${POP}') };`);
    ok(`H1 [${tag}] the Guide's door opens the Guide; Esc shuts it and the pop-out stays`, dressed && guide && !after.guide && after.pop, { guide, after });
  }

  // ---- K1: whose keys ----
  await popout('plateau', 'night');
  await run(app, "document.activeElement?.blur?.();");
  const had = await run(app, `return !!document.querySelector('${POP}');`);
  await key('ArrowDown');
  const free = await run(app, `const a = document.activeElement; return { inPanel: !!a && !!a.closest('[data-board-presets]'), pop: !!document.querySelector('${POP}') };`);
  free.had = had;
  await press(door('story'), 700);
  await press(door('story'), 700);   // shut again, focus left on the door
  await run(app, `document.querySelector('${POP} [data-door="story"]')?.focus();`);
  await key('ArrowRight');
  const walked = await run(app, "return document.activeElement?.getAttribute('data-door') || '';");
  await key('Enter', 800);
  const opened = await state();
  await key('Escape', 700);
  const shut = await state();
  ok('K1 the keys are the panel\'s only while focus is inside it: arrows walk, Enter opens, Esc shuts the door and the pop-out stays',
    free.had && free.pop && free.inPanel === false && walked === 'script' && same(opened.open, ['script']) && shut.pop && same(shut.open, []), { free, walked, opened: opened.open, shut: [shut.pop, shut.open] });

  // ---- A1: a press does what the row did ----
  await popout('machina');
  await press(door('story'), 800);
  await press(`${POP} [data-deck-id="three-act"]`, 1600);
  const went = await run(app, "return { hash: location.hash, asking: !!document.querySelector('.deck-wizard-dialog .deck-wizard-question') };");
  ok('A1 a press on Three-Act: a new Board in her place, asking the deck\'s question', /kind=board/.test(went.hash) && /deck=three-act/.test(went.hash) && went.asking, went);

  // ---- G1: the Pages pop-out ----
  await run(app, "window.wrizoTheme.set('plateau'); location.hash = '#/';");
  await sleep(600);
  await run(app, "location.hash = '#/page/bt-page';");
  await sleep(2000);
  // a Page that opens writing draws no rail (#149): its pop-outs are read in Draft
  await run(app, "if (document.documentElement.hasAttribute('data-wz-write')) document.querySelector('[data-mode-key=\"draft\"]')?.click();");
  await sleep(900);
  if (!await run(app, "return !!document.querySelector('.wz-sections[data-kind=pages]');")) await press('.wz-strip [data-category="page"]', 900);
  const shapes = await run(app, "return [...document.querySelectorAll('.wz-sections[data-kind=pages] .wz-sections-preset[data-preset]')].map((b) => b.getAttribute('data-preset'));");
  ok('G1 the Pages pop-out keeps its four shapes', shapes.length === 4, { shapes });

  ok('P0 every press above was one a pointer could make', unreached.length === 0, { unreached: unreached.slice(0, 6) });
});

const bad = checks.filter((c) => !c.pass).length;
console.log(`BOARDS-TAB-PRESETS VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
