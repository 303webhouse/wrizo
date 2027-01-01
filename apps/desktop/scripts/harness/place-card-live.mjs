// THE PLACE CARD, LIVE (PRESETS-B; Fable, Dec 22; Nick, 8:16 pm; place-card-brief-dec22.md sections 2 and 3). Machina. Real presses.
//   L   Tools → "From a Preset" → the Story door: "Places" stands beside People and Houses; a press closes the menu, adds the one kind and no Card, and says so; pressed again it says the Board has it
//   F [size]  at 2560 and 1366: a Card set to Place shows its initial in a face wider than tall (208 at 2560, 112 at 1366); its fields stand as Also Called, Size, Condition, Terrain, Weather, History
//   S   a House's Seat lists that Place
//   A   People and Houses gives a Person "Also Called", the first line under her words
//   W   a new Worldbuilding Project has a Places Board with the one kind and no Card
// Run:  node apps/desktop/scripts/harness/place-card-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 6;

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
const card = (id, text, x) => ({ id, kind: 'text', x, y: 0.08, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT });
const BOXES = [card('a', 'Varn', 0.04), card('b', 'Maren Oake', 0.28), card('h', 'Oake', 0.52), card('p', '', 0.76), META];
// SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
//> const PANEL = '.deck-wizard-dialog';
const PANEL = '[data-new-window][data-view="board"]';
const PLACES = `${PANEL} [data-kinds-preset="places"]`;
const PEOPLE = `${PANEL} [data-kinds-preset="people-and-houses"]`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  // a REAL pointer: the control is seen and nothing covers its middle
  const press = async (sel, wait = 500) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };

  const boot = async (theme, { size = [1366, 768], room = null, noAi = false } = {}) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');`
      + (noAi ? ` localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ noAi: { on: true, at: '${AT}' } }));` : '') + ' null');
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'pl-board', text: 'People of Corrow', createdAt: AT, source: 'page', origin: 'loose', pageType: 'board', boxes: BOXES })}); window.wrizoCreateJournalPage(${J({ id: 'pg-1', text: 'A page', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/pl-board'); null`);
    await app.reload();
    // PARKED (PRESETS-B, Dec 22: the same: a Nomad Board may stand with its points and no handle). The former line, verbatim:
    //>await soft("!!document.querySelector('.board-canvas [data-box-id=\"h\"]') && !!document.querySelector('.wz-sliver-grip')", 20000);
    // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
    //> await soft("!!document.querySelector('.board-canvas [data-box-id=\"h\"]') && !!document.querySelector('.wz-sliver-grip, .nomad-door[data-side=\"left\"]')", 20000);
    await soft("!!document.querySelector('.board-canvas [data-box-id=\"h\"]') && !!document.querySelector('[data-board-strip]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); null`);
    await sleep(800);
    return ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-room'), w: innerWidth, h: innerHeight })");
  };
  const toolsOpen = () => ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'");
  const openPresets = async () => {
    // PARKED (PRESETS-B, Dec 22: Nomad's wide Board has no handle; the menu opens from its left point). The handle where there is one, the point where there is not. The former line, verbatim:
    //>if (!(await toolsOpen())) await press('.wz-sliver-grip', 700);
    // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
    //> if (!(await toolsOpen()) && !(await press('.wz-sliver-grip', 700))) await press(".nomad-door[data-side='left']", 900);
    //> const before = await toolsOpen();
    //> const found = await ev("(() => { document.querySelectorAll('[data-pp-door]').forEach((e) => e.removeAttribute('data-pp-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); if (b) b.setAttribute('data-pp-door', ''); return !!b; })()");
    //> const pressed = found && await press('[data-pp-door]', 900);
    const before = await toolsOpen();
    const found = await press('[data-board-edge="preset"]', 900);
    const pressed = found;
    const panel = await soft(`!!document.querySelector('${PANEL}')`, 8000);
    return { before, pressed, panel, after: await toolsOpen() };
  };
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
  //> const storyDoor = async () => { if ((await ev(`document.querySelector('${PANEL} [data-door="story"]')?.getAttribute('aria-expanded')`)) !== 'true') await press(`${PANEL} [data-door="story"]`, 700); };
  const storyDoor = async () => {};
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
  //> const offered = () => ev(`(() => { const c = document.querySelector('${PEOPLE}'); if (!c) return null; const t = (s) => (c.querySelector(s)?.textContent || '').trim(); return { name: t('.wz-bp-name'), line: t('.wz-bp-line'), makes: t('.wz-bp-makes'), map: c.querySelector('.wz-bp-map')?.childElementCount || 0 }; })()`);
  const offered = () => ev(`(() => { const c = document.querySelector('${PEOPLE}'); if (!c) return null; return { name: c.textContent.trim(), makes: c.title }; })()`);
  // the Board saves 2 s after the last change (AUTOSAVE_MS): the store is read after it
  const openCard = async (id) => {
    const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (at) { await app.doubleClick(at.x, at.y); await sleep(900); }
    return soft("!!document.querySelector('.board-popup')", 6000);
  };
  const closeCard = async () => { await press('.board-popup-done', 900); };
  const choose = async (sel, label) => { const done = await ev(`(() => { const s = document.querySelector(${J(sel)}); if (!s) return false; const o = [...s.options].find((x) => x.textContent === ${J(label)}); if (!o) return [...s.options].map((x) => x.textContent); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(700); return done; };
  // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list): the helper that stands for choose('[data-card-kind]', ...)
  const isA = async (kind) => { await press('.board-popup [data-note-tab="settings"]'); const did = await ev(`(() => { const b = document.querySelector('.board-popup [data-note-is="${kind}"]'); if (!b) return false; b.click(); return true; })()`); await sleep(500); await press('.board-popup [data-note-tab="settings"]'); return did; };
  const toast = () => ev("(() => { const e = document.querySelector('.action-toast[data-shown=\"true\"]'); return e ? e.textContent.trim() : null; })()");
  const kinds = (boxes) => boxes.filter((b) => b.cardKindDef).map((b) => `${b.cardKindDef.id}:${b.cardKindDef.name}:${b.cardKindDef.fields.length}`).sort();
  const saved = async () => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'pl-board') || {}).boxes || []; })()`); };
  const take = async (sel) => { await openPresets(); await storyDoor(); await press(sel, 800); return toast(); };
  const rowsNow = () => ev("[...document.querySelectorAll('.board-popup [data-card-field]')].map((r) => (r.querySelector('dt')?.textContent || r.querySelector('dt input')?.value || '').trim())");

  let first = true;
  for (const size of [[2560, 1250], [1366, 768]]) {
    await boot('machina', { size, room: 'night' });
    // a picture on the Board, through the app's own store (a data address stands in for a file: the face draws what the Card holds)
    await openPresets();
    await storyDoor();
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
    //> const offered = await ev(`(() => { const c = document.querySelector('${PLACES}'); const q = (s) => (c?.querySelector(s)?.textContent || '').trim(); return { there: !!c, beside: !!document.querySelector('${PEOPLE}'), name: q('.wz-bp-name'), line: q('.wz-bp-line'), makes: q('.wz-bp-makes') }; })()`);
    // SUCCESSOR (FIX, Jan 1: L137's preset tiles hold the name in its own line over what it is for). The old line:
    //> const offered = await ev(`(() => { const c = document.querySelector('${PLACES}'); return { there: !!c, beside: !!document.querySelector('${PEOPLE}'), name: (c?.textContent || '').trim(), makes: c?.title ?? '' }; })()`);
    const offered = await ev(`(() => { const c = document.querySelector('${PLACES}'); return { there: !!c, beside: !!document.querySelector('${PEOPLE}'), name: (c?.querySelector('b')?.textContent || '').trim(), makes: c?.title ?? '' }; })()`);
    await press(PLACES, 800);
    const said = await toast();
    const boxes = await saved();
    if (first) {
      const again = await take(PLACES);
      const after = await saved();
      ok('L: "Places" stands beside People and Houses; a press adds the one kind and no Card and says so; pressed again it says the Board has it',
        // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
        //> offered.there && offered.beside && offered.name === 'Places' && offered.makes === 'Adds a kind of Card' && said === 'Place is ready: open a Card and choose its Kind.' && J(kinds(boxes)) === J(['studio-place:Place:7'])
        offered.there && offered.beside && offered.name === 'Places' && offered.makes === 'Adds a kind of Note' && said === 'Place is ready: open a Note and choose what it is.' && J(kinds(boxes)) === J(['studio-place:Place:7'])
        && boxes.filter((b) => b.kind === 'text').length === 4 && again === 'This Board already has Place.' && J(kinds(after)) === J(kinds(boxes)), { offered, said, kinds: kinds(boxes), again });
    }
    await openCard('a');
    // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list). The old line:
    //> await choose('[data-card-kind]', 'Place');
    await isA('place');
    const rows = await rowsNow();
    const face = await ev("(() => { const f = document.querySelector('.board-popup [data-card-face]'); if (!f) return null; const b = f.querySelector('.wz-cf-face-open').getBoundingClientRect(); return { kind: f.dataset.faceKind, initial: f.textContent.trim(), w: Math.round(b.width), h: Math.round(b.height), faces: document.querySelectorAll('.board-popup [data-card-face]').length }; })()");
    // SUCCESSOR (FIX, Jan 1: L137 stands a place's picture by its name, as a person's portrait). The old line:
    //> ok(`F [${size[0]}]: a Place Card shows its initial in a face wider than tall, and Also Called, Size, Condition, Terrain, Weather, History`,
    ok(`F [${size[0]}]: a Place Card shows its initial in a portrait by its name, and Also Called, Size, Condition, Terrain, Weather, History`,
      // SUCCESSOR (FIX, Jan 1: L137 stands a place's picture by its name, as a person's portrait). The old line:
      //> !!face && face.kind === 'place' && face.initial === 'V' && face.faces === 1 && face.w === (size[0] >= 2560 ? 208 : 112) && face.h === Math.round(face.w * 3 / 4) && J(rows) === J(['Also Called', 'Size', 'Condition', 'Terrain', 'Weather', 'History']), { face, rows });
      !!face && face.kind === 'place' && face.initial === 'V' && face.faces === 1 && face.w === 112 && face.h === 134 && J(rows) === J(['Also Called', 'Size', 'Condition', 'Terrain', 'Weather', 'History']), { face, rows });
    await closeCard();
    if (!first) continue;
    first = false;

    await take(PEOPLE);
    await openCard('h');
    // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list). The old line:
    //> await choose('[data-card-kind]', 'House');
    await isA('house');
    const seat = await ev("[...(document.querySelector('.board-popup [data-card-place-pick]')?.options || [])].map((o) => o.textContent)");
    await closeCard();
    ok('S: a House’s Seat lists that Place', J(seat).includes('"Varn"'), seat);
    await openCard('b');
    // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list). The old line:
    //> await choose('[data-card-kind]', 'Person');
    await isA('person');
    const person = await rowsNow();
    await closeCard();
    ok('A: a Person shows Also Called first under her words', person[0] === 'Also Called' && person[1] === 'Parent', person);
  }

  await boot('machina');
  await ev("history.replaceState(null, '', '/?reorg=1#/page/pg-1'); null");
  await app.reload();
  await soft("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", 20000);
  await sleep(900);
  const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
  if (!(await ev("!!document.querySelector('.wz-reorg-projects')"))) await click('[data-reorg-rail] [data-category=reorg-projects]', 800);
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
  //> await click('[data-new=project]', 800);
  await click('[data-new=project]', 800); await click('[data-project-guide]', 600);
  await click('[data-guide] [data-guide-option=worldbuilding]', 600);
  await click('[data-guide] [data-guide-start]', 2200);
  const made = await ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board' && e.origin === 'project').map((e) => ({ name: e.text, cards: (e.boxes || []).filter((b) => b.kind === 'text').length, kinds: (e.boxes || []).filter((b) => b.cardKindDef).map((b) => b.cardKindDef.id).sort() })); })()");
  const places = made.find((b) => b.name === 'Places');
  ok('W: a new Worldbuilding Project has a Places Board with the one kind and no Card', !!places && places.cards === 0 && J(places.kinds) === J(['studio-place']), made);
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPLACE-CARD-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPLACE-CARD-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
