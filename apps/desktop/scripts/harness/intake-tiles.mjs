// THE FIRST-TIME INTAKE: THE THEME TILES AND THE DOORS' CREATE LINK (FIX, piece E; Fable, Dec 6, 2:52 am: "place them between 'Pick Your Theme ›' and the account box, behind the gate: a press on Arbor or Machina keeps the pick
// on the intake's record and goes on to the account box; a greyed tile does nothing" and "Arbor's 'Create Account' link under the doors: take it out behind the gate"). The tiles here were a stand-in; since the join (Fable, Dec 6, 4:55 am) they are VISUAL-B's ThemeTiles, in a layer over the whole window.
// THE REAL APP, signed out (WS_ANON), 1366 x 768 (and 1024 x 768 for the wrap), Arbor's day room (read back). Every control is pressed by a real pointer on a spot it can be reached at; words are real key events.
//
//   T1  "Pick Your Theme ›" shows five tiles (Arbor, Machina, Flux, Nomad, Fugue) in place of the notice, and the Page does not move: the same editor element, the same rect, before and after
//       (the join: the tiles are the whole window, the espresso ground with the heading, the row and the foot line; the stopped Page stays mounted behind, out of the keyboard's and a screen reader's reach)
//   T2  Arbor and Machina are open ("Start in Arbor ›", "Start in Machina ›", Machina marked "Just unlocked"); Flux, Nomad and Fugue are greyed, and a real press on one does nothing (still the tiles, no account box, the record's theme unchanged)
//   T3  pointed at, a greyed tile tells its count: "Flux · At 1,500 words", "Nomad · At 5,000 words", "Fugue · At 20,000 words"; at rest they tell nothing
//   T4  pressing Arbor keeps 'plateau' on the intake's record and opens the account box; pressing Machina keeps 'machina' (the record, read back from storage) and opens the account box
//   T5  the tiles are 206 x 150 with a gap of 22: one row at 1366, three and two at 1024
//   T6  the doors' "Create Account" link is not drawn with the intake on, and is drawn with ?intake=0
//   T7  the first open tile takes the keyboard a moment after the row appears (not at once, so a key still held cannot press it), and letters typed with the tiles showing add nothing to the stopped Page
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-tiles.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const words = (n) => Array.from({ length: n }, (_, i) => ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][i % 10]).join(' ');
const HUNDRED = `${words(99)} river.`;
const ED = '.wz-intake .forward-only-editor';
//> const TILE = (id) => `.wz-intake-tile[data-intake-tile="${id}"]`;   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
const TILE = (id) => `.wz-tile[data-tile="${id}"]`;

const RECORD = `(() => { try { return JSON.parse(localStorage.getItem('wz.intake') || 'null'); } catch { return 'unreadable'; } })()`;
//> const TILES = `(() => [...document.querySelectorAll('.wz-intake-tile')].map((t) => { const r = t.getBoundingClientRect(); return { id: t.getAttribute('data-intake-tile'), open: t.getAttribute('data-open'), text: t.textContent, name: t.querySelector('.wz-intake-tile-name')?.textContent ?? null, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), label: (() => { const l = t.querySelector('.wz-intake-tile-label'); return l ? { text: l.textContent, opacity: Number(getComputedStyle(l).opacity) } : null; })(), fresh: t.querySelector('.wz-intake-tile-fresh')?.textContent ?? null }; }))()`;   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
const TILES = `(() => [...document.querySelectorAll('.wz-tile')].map((t) => { const r = t.getBoundingClientRect(); const pic = t.querySelector('.wz-tile-pic').getBoundingClientRect(); const disp = (sel) => { const e = t.querySelector(sel); return e ? getComputedStyle(e).display : null; }; return { id: t.getAttribute('data-tile'), open: t.getAttribute('data-open'), disabled: t.getAttribute('aria-disabled'), name: t.querySelector('.wz-tile-name')?.textContent ?? null, count: t.querySelector('.wz-tile-count')?.textContent ?? null, countDisplay: disp('.wz-tile-count'), secH: t.querySelector('.wz-tile-sec-h')?.textContent ?? null, secHDisplay: disp('.wz-tile-sec-h'), secTDisplay: disp('.wz-tile-sec-t'), picW: Math.round(pic.width), picH: Math.round(pic.height), w: Math.round(r.width), x: Math.round(r.left), y: Math.round(r.top), fresh: t.querySelector('.wz-tile-tag')?.textContent ?? null }; }))()`;
//> const ROOM = `(() => ({ theme: document.documentElement.getAttribute('data-theme'), hash: location.hash, intake: !!document.querySelector('.wz-intake'), box: !!document.querySelector('.wz-popout'), face: document.querySelector('.wz-popout')?.getAttribute('data-popout') ?? null, notice: !!document.querySelector('.wz-intake-notice'), tiles: document.querySelectorAll('.wz-intake-tile').length }))()`;   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
const ROOM = `(() => ({ theme: document.documentElement.getAttribute('data-theme'), hash: location.hash, intake: !!document.querySelector('.wz-intake'), box: !!document.querySelector('.wz-popout'), face: document.querySelector('.wz-popout')?.getAttribute('data-popout') ?? null, notice: !!document.querySelector('.wz-intake-notice'), tiles: document.querySelectorAll('.wz-tile').length }))()`;
// the layer: the whole window, on its own dark ground, with the heading, the row and the foot line; the Page behind it inert
const LAYER = `(() => { const l = document.querySelector('.wz-intake-tiles-layer'); if (!l) return null; const r = l.getBoundingClientRect(); const host = document.querySelector('.wz-intake'); const behind = host ? [host] : [];   // the layer is drawn into the document body; the whole intake screen stands behind it const ed = document.querySelector(${J(ED)}); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight, ground: getComputedStyle(l).backgroundColor, head: document.querySelector('.wz-tiles-head')?.textContent ?? '', foot: document.querySelector('.wz-tiles-foot')?.textContent ?? '', behind: behind.length, inert: behind.every((c) => c.hasAttribute('inert') && c.getAttribute('aria-hidden') === 'true'), edInert: !!(ed && ed.closest('[inert]')) }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || (e.disabled)) return null; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return top && (top === e || e.contains(top)) ? { x, y } : null; })()`);
  const press = async (sel) => {
    let p = null;
    for (let i = 0; i < 30 && !p; i += 1) { await sleep(500); p = await spot(sel); }
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200); return true;
  };
  const front = async (query = '?intake=1&arbor2room=day') => {
    await ev("location.hash = '#/'; null"); await sleep(1000);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', ${J('/' + query + '#/')}); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000);
    await sleep(900);
  };
  // the hundred words, to the notice and its button
  const toNotice = async () => {
    await press('.wz-arrival-write');
    await soft(`!!document.querySelector('${ED}')`);
    await sleep(1500);
    await ev(`document.querySelector('${ED}')?.focus(); null`);
    await app.typeKeys(HUNDRED);
    await soft("!!document.querySelector('.wz-intake-pick')", 15000);
    await sleep(2200);
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  // T1, T2, T3, T5 (wide)
  await front();
  await toNotice();
  const room0 = await ev(ROOM);
  await ev(`window.__ed = document.querySelector('${ED}'); null`);
  const rectBefore = await ev(`(() => { const r = document.querySelector('${ED}')?.getBoundingClientRect(); return r ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null; })()`);
  const pressedPick = await press('.wz-intake-pick');
  //> //> //> await soft("document.querySelectorAll('.wz-intake-tile').length > 0", 8000);   // SUPERSEDED (the join), kept verbatim
  await soft("document.querySelectorAll('.wz-tile').length > 0", 8000);   // SUPERSEDED (the join), kept verbatim
  await soft("document.querySelectorAll('.wz-tile').length > 0", 8000);   // SUPERSEDED (the join), kept verbatim
  await soft("document.querySelectorAll('.wz-tile').length > 0", 8000);
  await sleep(900);
  const tiles = await ev(TILES);
  const layer = await ev(LAYER);
  const room1 = await ev(ROOM);
  const same = await ev(`window.__ed === document.querySelector('${ED}') && document.body.contains(window.__ed)`);
  const rectAfter = await ev(`(() => { const r = document.querySelector('${ED}')?.getBoundingClientRect(); return r ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null; })()`);
  ok('T1 "Pick Your Theme ›" shows five tiles (Arbor, Machina, Flux, Nomad, Fugue) in place of the notice, and the Page does not move: the same editor element, the same rect',
//>     room0.theme === 'plateau' && room0.intake && pressedPick && tiles.map((t) => t.id).join() === 'plateau,machina,flux,nomad,volant' && !room1.notice && same && JSON.stringify(rectBefore) === JSON.stringify(rectAfter),   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
    room0.theme === 'plateau' && room0.intake && pressedPick && tiles.map((t) => t.id).join() === 'plateau,machina,flux,nomad,volant' && !room1.notice && same && JSON.stringify(rectBefore) === JSON.stringify(rectAfter)
      && !!layer && layer.x === 0 && layer.y === 0 && layer.w === layer.vw && layer.h === layer.vh && layer.ground === 'rgb(27, 18, 12)' && layer.head.trim().length > 0 && layer.foot.trim().length > 0 && layer.behind > 0 && layer.inert && layer.edInert,
    { room0, pressedPick, ids: tiles.map((t) => t.id), notice: room1.notice, same, rectBefore, rectAfter, layer });
  const byId = Object.fromEntries(tiles.map((t) => [t.id, t]));
  const rec0 = await ev(RECORD);
  const pressedFlux = await press(TILE('flux'));
  const pressedNomad = await press(TILE('nomad'));
  const pressedFugue = await press(TILE('volant'));
  const roomGrey = await ev(ROOM);
  const rec1 = await ev(RECORD);
  ok('T2 Arbor and Machina are open ("Start in Arbor ›", "Start in Machina ›", Machina "Just unlocked"); Flux, Nomad and Fugue are greyed, and a real press on one does nothing',
//>     byId.plateau?.open === 'true' && byId.machina?.open === 'true' && /Start in Arbor ›/.test(byId.plateau?.text ?? '') && /Start in Machina ›/.test(byId.machina?.text ?? '') && byId.machina?.fresh === 'Just unlocked' && !byId.plateau?.fresh   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
    byId.plateau?.open === 'true' && byId.machina?.open === 'true' && byId.plateau?.name === 'Start in Arbor ›' && byId.machina?.name === 'Start in Machina ›' && byId.machina?.fresh === 'Just unlocked' && !byId.plateau?.fresh
//>       && ['flux', 'nomad', 'volant'].every((k) => byId[k]?.open === 'false') && pressedFlux   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
      && ['flux', 'nomad', 'volant'].every((k) => byId[k]?.open === 'false' && byId[k]?.disabled === 'true') && pressedFlux && pressedNomad && pressedFugue && roomGrey.intake && !roomGrey.box && roomGrey.tiles === 5 && JSON.stringify(rec0) === JSON.stringify(rec1),
//>     { byId: Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, { open: v.open, text: v.text }])), pressedFlux,   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
    { byId: Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, { open: v.open, name: v.name, fresh: v.fresh }])), pressedFlux, pressedNomad, pressedFugue, roomGrey, rec0theme: rec0?.theme, rec1theme: rec1?.theme });
  // T3: at rest nothing is told; pointed at, the count
  await app.mouseMove(5, 5);   // the pointer rests off the tiles (the last press left it on Fugue's)
  await sleep(500);
  const rest = await ev(TILES);
  const told = {};
  for (const id of ['flux', 'nomad', 'volant']) {
    const p = await spot(TILE(id));
    if (p) { await app.mouseMove(p.x, p.y); await sleep(500); }
    const now = await ev(TILES);
//>     told[id] = now.find((t) => t.id === id)?.label;   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
    told[id] = now.find((t) => t.id === id);
  }
  await app.mouseMove(5, 5);
  ok('T3 pointed at, a greyed tile tells its count ("Flux · At 1,500 words", "Nomad · At 5,000 words", "Fugue · At 20,000 words"); at rest they tell nothing',
//>     ['flux', 'nomad', 'volant'].every((id) => rest.find((t) => t.id === id)?.label?.opacity === 0)   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
    ['flux', 'nomad'].every((id) => rest.find((t) => t.id === id)?.countDisplay === 'none') && rest.find((t) => t.id === 'volant')?.secHDisplay === 'none' && rest.find((t) => t.id === 'volant')?.secTDisplay === 'none'
//>       && told.flux?.opacity === 1 && told.flux?.text === 'Flux · At 1,500 words' && told.nomad?.opacity === 1 && told.nomad?.text === 'Nomad · At 5,000 words' && told.volant?.opacity === 1 && told.volant?.text === 'Fugue · At 20,000 words',   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
      && told.flux?.countDisplay !== 'none' && `${told.flux?.name}${told.flux?.count}` === 'Flux · At 1,500 words' && told.nomad?.countDisplay !== 'none' && `${told.nomad?.name}${told.nomad?.count}` === 'Nomad · At 5,000 words' && told.volant?.secHDisplay !== 'none' && told.volant?.secH === 'Fugue · At 20,000 words',
//>     { rest: rest.filter((t) => t.label).map((t) => [t.id, t.label.opacity]), told });   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
    { rest: rest.filter((t) => ['flux', 'nomad', 'volant'].includes(t.id)).map((t) => [t.id, t.countDisplay, t.secHDisplay]), told: Object.fromEntries(Object.entries(told).map(([k, v]) => [k, v && { name: v.name, count: v.count, secH: v.secH, countDisplay: v.countDisplay, secHDisplay: v.secHDisplay }])) });
  // T5 wide: one row, 206 x 150, gap 22
  const row = tiles.map((t) => t.y);
  const gaps = tiles.slice(1).map((t, i) => t.x - (tiles[i].x + tiles[i].w));
  //> const wide = { oneRow: new Set(row).size === 1, sizes: tiles.every((t) => t.w === 206 && t.h === 150), gaps };   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
const wide = { oneRow: new Set(row).size === 1, sizes: tiles.every((t) => t.picW === 206 && t.picH === 150 && t.w === 206), gaps };

  // T4, Arbor
  const pressedArbor = await press(TILE('plateau'));
  await soft("!!document.querySelector('.wz-popout')", 15000);
  await sleep(600);
  const roomA = await ev(ROOM);
  const recA = await ev(RECORD);
  // T4, Machina (a new device)
  await front();
  await toNotice();
  await press('.wz-intake-pick');
  await soft("document.querySelectorAll('.wz-intake-tile').length > 0", 8000);
  const pressedMachina = await press(TILE('machina'));
  await soft("!!document.querySelector('.wz-popout')", 15000);
  await sleep(600);
  const roomM = await ev(ROOM);
  const recM = await ev(RECORD);
  ok('T4 pressing Arbor keeps \'plateau\' on the intake\'s record and opens the account box; pressing Machina keeps \'machina\' and opens the account box',
    pressedArbor && roomA.box && roomA.face === 'account' && recA?.theme === 'plateau' && pressedMachina && roomM.box && roomM.face === 'account' && recM?.theme === 'machina' && /river\.$/.test((recM?.text ?? '').trim()),
    { pressedArbor, roomA, themeA: recA?.theme, pressedMachina, roomM, themeM: recM?.theme });

  // T5 narrow
  await app.emulateDpr(1, 1024, 768);
  await front();
  // her hundred words are kept through the intake's own seam (window.wrizoIntake), so the screen reopens already stopped: the notice comes by itself
  const seamed = await ev(`(() => { try { return !!window.wrizoIntake?.write({ text: ${J(HUNDRED)}, theme: null }); } catch { return false; } })()`);
  await press('.wz-arrival-write');
  await soft("!!document.querySelector('.wz-intake-pick')", 15000);
  await sleep(2200);
  const narrowRoom0 = await ev(ROOM);
  await press('.wz-intake-pick');
  await soft("document.querySelectorAll('.wz-intake-tile').length > 0", 8000);
  await sleep(600);
  const narrow = await ev(TILES);
  const narrowRoom = await ev(ROOM);
  const rows = [...new Set(narrow.map((t) => t.y))].length;
  const perRow = narrow.reduce((m, t) => { m[t.y] = (m[t.y] || 0) + 1; return m; }, {});
  ok('T5 the tiles are 206 x 150 with a gap of 22: one row at 1366, three and two at 1024',
//>     wide.oneRow && wide.sizes && wide.gaps.every((g) => g === 22) && narrow.every((t) => t.w === 206 && t.h === 150) && rows === 2 && Object.values(perRow).sort().join() === '2,3',   // SUPERSEDED (Dec 6, FIX piece E, the join: VISUAL-B's ThemeTiles replace the stand-in), kept verbatim
    wide.oneRow && wide.sizes && wide.gaps.every((g) => g === 22) && narrow.every((t) => t.picW === 206 && t.picH === 150 && t.w === 206) && rows === 2 && Object.values(perRow).sort().join() === '2,3',
    { wide, seamed, narrowRows: rows, perRow, narrowRoom0, narrowRoom });
  await app.emulateDpr(1, 1366, 768);

  // T7: the first open tile takes the keyboard a moment after the row appears; a key typed into the stopped Page behind adds no word
  await front();
  await toNotice();
  const pk = await spot('.wz-intake-pick');
  const wordsBefore = await ev(`(document.querySelector(${J(ED)})?.textContent ?? '').trim().split(/\\s+/).length`);
  const t0 = Date.now();
  if (pk) { await app.mouseMove(pk.x, pk.y); await app.mouseDown(pk.x, pk.y); await app.mouseUp(pk.x, pk.y); }
  let focusAt = null;
  for (let i = 0; i < 40 && focusAt === null; i += 1) {
    await sleep(100);
    if (await ev("!!document.activeElement?.matches?.('.wz-tile[data-open=\"true\"]') && document.activeElement.getAttribute('data-tile') === 'plateau'")) focusAt = Date.now() - t0;
  }
  await app.typeKeys('xyz');   // letters only: a Space or Enter on the focused tile would press it, as it should
  await sleep(500);
  const wordsAfter = await ev(`(document.querySelector(${J(ED)})?.textContent ?? '').trim().split(/\\s+/).length`);
  const roomKeys = await ev(ROOM);
  ok('T7 the first open tile (Arbor\'s) takes the keyboard after the row appears, not at once, and letters typed with the tiles showing add nothing to the stopped Page and press nothing',
    !!pk && focusAt !== null && focusAt >= 500 && focusAt <= 3500 && wordsAfter === wordsBefore && roomKeys.tiles === 5 && !roomKeys.box,
    { pk: !!pk, focusAt, wordsBefore, wordsAfter, roomKeys });

  // T6
  await front('?intake=1&arbor2room=day');
  const linkOn = await ev("!!document.querySelector('.arbor2-door-create')");
  await front('?intake=0&arbor2room=day');
  await sleep(1500);
  const linkOff = await ev("(() => { const e = document.querySelector('.arbor2-door-create'); return !!e && /Create Account/.test(e.textContent); })()");
  ok('T6 the doors\' "Create Account" link is not drawn with the intake on, and is drawn with ?intake=0', linkOn === false && linkOff === true, { linkOn, linkOff });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-TILES VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-TILES VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
