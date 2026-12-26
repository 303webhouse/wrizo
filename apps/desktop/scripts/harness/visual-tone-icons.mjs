// THE THEMES PANEL'S TONES AS PICTURES (Nick, Dec 4: icons before words; Fable, 8:32 pm: "Themes' Light · Dark · Automatic as a sun, a moon and a clock (Page and Room); Machina's Cool · Neutral as
// two swatches"). RED FIRST.
//   T   each visit wears its theme, and Arbor the room it asked for
//   P1  Page: two pictures and no word, named Light and Dark (Flux, Machina, Arbor by night), the chosen one marked
//   P2  a real press on the other turns her page
//   M1  Room: three pictures and no word - Light, Dark and the clock (Machina "Automatic", Arbor "By the clock"), the chosen one marked
//   M2  a pointer resting on one names it in a pop-up under it; moved away, the pop-up goes
//   M3  a real press, and the keyboard (Tab, then Space), choose the room; the keyboard's focus names the one it stands on
//   S1  Machina's Shade in Themes: two swatches, each painted its own colour, named Cool and Warm, and a press takes
//   S2  Machina's Cast in Settings: the same two swatches, named Cool and Neutral, and a press takes
//   W   the rows' own labels stay words
//   R   every press and hover landed on what she can see and reach
// THE REAL APP, trusted pointer and key events. Run (from apps/desktop): node scripts/harness/visual-tone-icons.mjs   (dist-web built)
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

await withHarness(async (app) => {
  const run = (js) => app.evalJs(`(async () => { ${js} })()`);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'vt-a', text: 'The coat stayed on the seat.', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); true");
  await app.emulateDpr(1, 1366, 768);
  const { press, unreached } = presser(app, sleep);

  // a visit: the theme through the app's seam, Arbor's room chosen by the pin (read as the app loads), never left to the hour
  const visit = async (theme, room) => {
    await app.evalJs(`window.wrizoTheme.set(${q(theme)}); history.replaceState(null, '', '/?arbor2room=${room}#/page/vt-a'); null`);
    await sleep(500);
    await app.reload();
    await app.waitFor("!!document.querySelector(\".wz-strip-item[data-category='theme']\") && !!document.querySelector('.mode-page') && !document.querySelector('.wz-splash')", { label: `the page (${theme} ${room})`, timeout: 20000 });
    await sleep(1200);
    return run("return { theme: document.documentElement.getAttribute('data-theme'), arbor: document.documentElement.getAttribute('data-arbor2-room') };");
  };
  const openThemes = async () => { if (!(await run("return !!document.querySelector('.wz-theme-picker');"))) await press(".wz-strip-item[data-category='theme']", 900); };
  // mark a row's buttons so a real pointer can be sent to each: the row is found by its own label, as she finds it
  const tag = (label) => run(`const row = [...document.querySelectorAll('.wz-theme-picker-field .mode-crow')].find((r) => r.querySelector(':scope > span')?.textContent.trim() === ${q(label)});
    const list = row ? [...row.querySelectorAll('.mode-seg button')] : []; list.forEach((b, i) => b.setAttribute('data-vt', ${q(label)} + i)); return list.length;`);
  // what she sees of each: its words, its picture or swatch, its names, whether it is marked
  const look = (sel) => run(`return [...document.querySelectorAll(${q(sel)})].map((e) => { const s = e.querySelector('svg'), w = e.querySelector('[data-swatch-cast]'), g = (s || w)?.getBoundingClientRect();
    return { name: e.getAttribute('aria-label'), words: e.textContent.trim(), w: g ? Math.round(g.width) : 0, h: g ? Math.round(g.height) : 0, drawing: s ? s.innerHTML : '', fill: w ? getComputedStyle(w).backgroundColor + ' ' + getComputedStyle(w).backgroundImage : '', pressed: e.getAttribute('aria-pressed') }; });`);
  const pictures = (list, names) => list.length === names.length && list.every((b, i) => b.name === names[i] && b.words === '' && b.w >= 10 && b.h >= 10) && new Set(list.map((b) => b.drawing)).size === names.length;
  const swatches = (list, names) => list.length === names.length && list.every((b, i) => b.name === names[i] && b.words === '' && b.w >= 10 && b.h >= 10 && b.fill && !/rgba\(0, 0, 0, 0\) none/.test(b.fill)) && new Set(list.map((b) => b.fill)).size === names.length;
  const oneMarked = (list) => list.filter((b) => b.pressed === 'true').length === 1 && list.every((b) => b.pressed === 'true' || b.pressed === 'false');
  const brief = (list) => list.map(({ drawing, ...rest }) => rest);

  const popNow = () => run("const p = document.querySelector('[data-ink-pop]'); if (!p) return null; const r = p.getBoundingClientRect(), s = getComputedStyle(p); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { text: p.textContent.trim(), seen: r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && s.visibility !== 'hidden' && Number(s.opacity) > 0.5, top: r.top, z: s.zIndex };");
  const move = (x, y) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0, pointerType: 'mouse' });
  const hover = async (sel) => {
    const at = await run(`const e = document.querySelector(${q(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, bottom: r.bottom, mine: !!hit && (hit === e || e.contains(hit)), name: e.getAttribute('aria-label') };`);
    if (!at || !at.mine) { unreached.push({ selector: sel, why: at ? 'covered' : 'not there' }); return { name: at?.name ?? null, on: null, off: null }; }
    await move(at.x - 2, at.y); await move(at.x, at.y); await sleep(400);
    const on = await popNow();
    await move(900, 740); await sleep(300);
    return { name: at.name, bottom: at.bottom, on, off: await popNow() };
  };
  const key = async (k, code, vk, text) => {
    await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, ...(text ? { text } : {}) });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(450);
  };
  const state = () => run("const r = document.documentElement; return { page: r.getAttribute('data-page'), room: r.getAttribute('data-room'), cast: r.getAttribute('data-cast') };");

  const visits = [], pages = [], turns = [], rooms = [], pops = [], chosen = [], labels = [];

  for (const [theme, room] of [['flux', 'day'], ['machina', 'day'], ['plateau', 'night'], ['plateau', 'day']]) {
    const worn = await visit(theme, room);
    visits.push({ theme, room, ...worn });
    await openThemes();
    labels.push({ theme, room, rows: await run("return [...document.querySelectorAll('.wz-theme-picker-field .mode-crow > span:first-child')].map((s) => s.textContent.trim());") });

    // PAGE (Arbor's day room offers none: her page is light there)
    if (!(theme === 'plateau' && room === 'day')) {
      await tag('Page');
      const two = await look('[data-vt^="Page"]');
      pages.push({ theme, pass: pictures(two, ['Light', 'Dark']) && oneMarked(two), two: brief(two) });
      const before = (await state()).page;
      const other = two.findIndex((b) => b.pressed !== 'true');
      await press(`[data-vt="Page${other < 0 ? 0 : other}"]`, 800);
      const after = (await state()).page;
      await openThemes(); await tag('Page');
      const now = await look('[data-vt^="Page"]');
      turns.push({ theme, before, after, pass: before !== after && now[other]?.pressed === 'true' });
      await press(`[data-vt="Page${1 - other}"]`, 800);
    }

    // ROOM (Machina and Arbor)
    if (theme !== 'flux' && room !== 'night') {
      const clock = 'Automatic';
      await openThemes(); await tag('Room');
      const three = await look('[data-vt^="Room"]');
      // PARKED 2026-12-25 (MOBILE-B, piece O: the build brief; the "?" is gone; its words are the tip of the pictures). As it stood, verbatim; the live successor below:
      //> const help = await run("return document.querySelector('.arbor2-theme-room .arbor2-room-help')?.getAttribute('aria-label') ?? null;");   // Arbor's "?" names the same word
      const help = await run("return document.querySelector('.arbor2-theme-room .arbor2-theme-room-right')?.getAttribute('title') ?? null;");
      rooms.push({ theme, pass: pictures(three, ['Light', 'Dark', clock]) && oneMarked(three) && (theme !== 'plateau' || help === 'Automatic: day 07:00–19:00'), help, three: brief(three) });
      const h = [];
      for (let i = 0; i < 3; i++) h.push(await hover(`[data-vt="Room${i}"]`));
      pops.push({ theme, pass: h.every((x) => x.name && x.on && x.on.seen && x.on.text === x.name && x.on.top >= x.bottom - 1 && x.off === null) && h.map((x) => x.on?.text).join() === ['Light', 'Dark', clock].join(), h: h.map((x) => ({ name: x.name, pop: x.on?.text ?? null, seen: x.on?.seen ?? null, left: x.off?.text ?? null })) });

      await openThemes(); await tag('Room');
      await press('[data-vt="Room1"]', 800);
      const pointed = (await state()).room;
      await openThemes(); await tag('Room');
      await press('[data-vt="Room0"]', 800);
      await openThemes(); await tag('Room');
      await key('Tab', 'Tab', 9);
      const focus = await run("return document.activeElement?.getAttribute('data-vt') ?? null;");
      const focusPop = (await popNow())?.text ?? null;
      await key(' ', 'Space', 32, ' ');
      const keyed = (await state()).room;
      await openThemes(); await tag('Room');
      const after = await look('[data-vt^="Room"]');
      chosen.push({ theme, pass: pointed === 'dark' && focus === 'Room1' && focusPop === 'Dark' && keyed === 'dark' && after[1]?.pressed === 'true', pointed, focus, focusPop, keyed, marked: after.map((b) => b.pressed) });
      await openThemes(); await tag('Room');
      await press('[data-vt="Room2"]', 800);
    }
  }

  ok('T each visit wears its theme, and Arbor the room it asked for', visits.every((v) => v.theme && (v.theme !== 'plateau' || v.arbor === v.room)), visits);
  ok('P1 Page: two pictures and no word, named Light and Dark, the chosen one marked', pages.length === 3 && pages.every((p) => p.pass), pages);
  ok('P2 a real press on the other turns her page', turns.length === 3 && turns.every((t) => t.pass), turns);
  ok('M1 Room: a sun, a moon and a clock, no word, each named, the chosen one marked', rooms.length === 2 && rooms.every((r) => r.pass), rooms);
  ok('M2 a pointer resting on one names it in a pop-up under it; moved away, the pop-up goes', pops.length === 2 && pops.every((p) => p.pass), pops);
  ok('M3 a real press, and the keyboard (Tab, Space), choose the room; the focus names where it stands', chosen.length === 2 && chosen.every((c) => c.pass), chosen);

  // MACHINA'S SHADE, in Themes and in Settings: one choice, one name
  const worn = await visit('machina', 'day');
  await openThemes();
  if (!(await run("return !!document.querySelector('.wz-theme-picker [data-tc-row=\"shade\"]')?.getBoundingClientRect().height;"))) await press('.wz-theme-picker [data-tc-fold]', 900);
  const shade = '.wz-theme-picker [data-tc-row="shade"] button[data-pick]';
  const sh = await look(shade);
  const shPop = await hover('.wz-theme-picker [data-tc-row="shade"] button[data-pick="neutral"]');
  await press('.wz-theme-picker [data-tc-row="shade"] button[data-pick="neutral"]', 900);
  const warm = (await state()).cast;
  ok('S1 Machina\'s Shade: two swatches, each its own colour, named Cool and Warm, and a press takes', worn.theme === 'machina' && swatches(sh, ['Cool', 'Warm']) && oneMarked(sh) && shPop.on?.text === 'Warm' && shPop.on?.seen && warm === 'neutral', { shade: brief(sh), pop: shPop.on?.text ?? null, warm });

  await visit('machina', 'day');
  await press(".wz-strip-item[data-category='settings']", 900);
  // PARKED 2026-12-25 (MOBILE-B, piece O: the build brief moved Shade into Themes' Customize, where S1 asks for it). As it stood, verbatim; the live successor below:
  //> const cast = '[data-cast-option]';
  //> const ca = await look(cast);
  //> const caRow = await run("const r = document.querySelector('.wz-cascade-cast'); return r ? [r.querySelector('span')?.textContent ?? null, r.getAttribute('aria-label')] : null;");
  //> const caPop = await hover('[data-cast-option="cool"]');
  //> await press('[data-cast-option="cool"]', 900);
  //> const cool = (await state()).cast;
  //> ok('S2 Machina\'s Settings carries the same row under the same words: Shade, Cool and Warm, as the same two swatches, and a press takes', swatches(ca, ['Cool', 'Warm']) && oneMarked(ca) && caRow?.join() === 'Shade,Shade' && caPop.on?.text === 'Cool' && caPop.on?.seen && cool !== 'neutral', { cast: brief(ca), row: caRow, pop: caPop.on?.text ?? null, cool });
  const inSettings = await run("return { row: !!document.querySelector('.wz-cascade-cast'), picks: document.querySelectorAll('[data-cast-option]').length, panel: !!document.querySelector('.wz-cascade-panel[data-category=\"settings\"]') };");
  ok('S2 Machina\'s Settings carries no Shade row any more: it stands in Themes\' Customize alone', inSettings.panel && !inSettings.row && inSettings.picks === 0, inSettings);

  const has = (theme, room, name) => labels.find((l) => l.theme === theme && l.room === room)?.rows.includes(name);
  ok('W the rows\' own labels stay words', !!has('flux', 'day', 'Page') && !!has('machina', 'day', 'Page') && !!has('machina', 'day', 'Room') && !!has('plateau', 'day', 'Room') && !!has('plateau', 'night', 'Page'), labels);
  ok('R every press and hover landed on what she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-TONE-ICONS VERIFY: ${checks.length === 10 && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length === 10 && !failed ? 0 : 1);
