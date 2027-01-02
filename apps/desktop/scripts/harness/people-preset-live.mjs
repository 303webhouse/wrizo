// PEOPLE AND HOUSES ON A BOARD, LIVE (PRESETS-B; Fable, Dec 22, 12:50 pm: "go on B1", "With B1, one small fault: the Board's first menu closes when Presets opens, in every theme, as Nomad does"). Real presses.
// Machina at 2560 x 1250 and 1366 x 768, night and day (size and room set here and read back):
//   L [size room]  Tools → "From a Preset": the Board's menu closes; People and Houses is in the Story door with its words; pressing it adds the two kinds and no Card, and the line after says so
// In the first of those, with the network off and No AI on:
//   C1  a House Card shows History only (Crest and Seat wait for their pickers); a Person Card shows Parent, Other Parent, Partner, House, Born, Bio
//   C2  House and Parent are set from the pickers and saved as links to Cards on this Board
//   C3  picked a second time it adds nothing and says the Board has them
//   C4  searching "family" finds it
// Then:
//   O [theme]      Flux, Arbor, Nomad: the menu closes under Presets, and there is no People and Houses
//   W1  a new Worldbuilding Project in Machina has a fourth Board, People, with the two kinds and no Card; its room says what it is for
//   W2  the same Project made in Flux has its three Boards and no People Board
//
// Run:  node apps/desktop/scripts/harness/people-preset-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';
import { oldSign } from '../menu-at.mjs';
const { hasPresetSquare } = await import('./presets-b/board-door.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 13;

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
const card = (id, text, x) => ({ id, kind: 'text', x, y: 0.08, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT });
const BOXES = [card('a', 'Ser Odren', 0.04), card('b', 'Ilse Varro', 0.28), card('h', 'Oake', 0.52), META];
// SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
//> const PANEL = '.deck-wizard-dialog';
const PANEL = '[data-new-window][data-view="board"]';
const PEOPLE = `${PANEL} [data-kinds-preset="people-and-houses"]`;
// PARKED (PRESETS-B, Dec 22: Also Called is the Person's first field now). The former line, verbatim:
//>const PERSON_ROWS = ['Parent', 'Other Parent', 'Partner', 'House', 'Born', 'Bio'];
const PERSON_ROWS = ['Also Called', 'Parent', 'Other Parent', 'Partner', 'House', 'Born', 'Bio'];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  // a REAL pointer: the control is seen and nothing covers its middle
  const press = async (sel, wait = 500) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };

  // SUPERSEDED (PRESETS-B, Dec 25: the other looks are read as she gets them; with their old looks asked for, a Board has neither squares nor a handle). As it stood:
  //> const boot = async (theme, { size = [1366, 768], room = null, noAi = false } = {}) => {
  const boot = async (theme, { size = [1366, 768], room = null, noAi = false, asSheGets = false } = {}) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');`
      + (noAi ? ` localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ noAi: { on: true, at: '${AT}' } }));` : '') + ' null');
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'pp-board', text: 'People of Corrow', createdAt: AT, source: 'page', origin: 'loose', pageType: 'board', boxes: BOXES })}); window.wrizoCreateJournalPage(${J({ id: 'pg-1', text: 'A page', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    // SUPERSEDED (PRESETS-B, Dec 25: the other looks are read as she gets them; with their old looks asked for, a Board has neither squares nor a handle). As it stood:
    //> await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/pp-board'); null`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1${asSheGets ? '' : '&arbor2=0&flux3=0'}&plans=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/pp-board'); null`);
    await app.reload();
    // PARKED (PRESETS-B, Dec 22: the same: a Nomad Board may stand with its points and no handle). The former line, verbatim:
    //>await soft("!!document.querySelector('.board-canvas [data-box-id=\"h\"]') && !!document.querySelector('.wz-sliver-grip')", 20000);
    await soft("!!document.querySelector('.board-canvas [data-box-id=\"h\"]') && !!document.querySelector('.wz-sliver-grip, .nomad-door[data-side=\"left\"]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); null`);
    await sleep(800);
    return ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-room'), w: innerWidth, h: innerHeight })");
  };
  const toolsOpen = () => ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'");
  const openPresets = async () => {
    // PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first: the press on the square, with no Tools under it (o.edge says which door it was)
    if (await hasPresetSquare(app)) { const pressed = await press('[data-board-edge="preset"]', 900); const panel = await soft(`!!document.querySelector('${PANEL}')`, 8000); return { before: false, edge: true, pressed, panel, after: await toolsOpen() }; }
    // PARKED (PRESETS-B, Dec 22: Nomad's wide Board has no handle; the menu opens from its left point). The handle where there is one, the point where there is not. The former line, verbatim:
    //>if (!(await toolsOpen())) await press('.wz-sliver-grip', 700);
    if (!(await toolsOpen()) && !(await press('.wz-sliver-grip', 700))) await press(".nomad-door[data-side='left']", 900);
    const before = await toolsOpen();
    const found = await ev("(() => { document.querySelectorAll('[data-pp-door]').forEach((e) => e.removeAttribute('data-pp-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); if (b) b.setAttribute('data-pp-door', ''); return !!b; })()");
    const pressed = found && await press('[data-pp-door]', 900);
    const panel = await soft(`!!document.querySelector('${PANEL}')`, 8000);
    return { before, pressed, panel, after: await toolsOpen() };
  };
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
  //> const storyDoor = async () => { if ((await ev(`document.querySelector('${PANEL} [data-door="story"]')?.getAttribute('aria-expanded')`)) !== 'true') await press(`${PANEL} [data-door="story"]`, 700); };
  const storyDoor = async () => {};
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
  //> const offered = () => ev(`(() => { const c = document.querySelector('${PEOPLE}'); if (!c) return null; const t = (s) => (c.querySelector(s)?.textContent || '').trim(); return { name: t('.wz-bp-name'), line: t('.wz-bp-line'), makes: t('.wz-bp-makes'), map: c.querySelector('.wz-bp-map')?.childElementCount || 0 }; })()`);
  // SUCCESSOR (FIX, Jan 1: L137's preset tiles hold the name in its own line over what it is for). The old line:
  //> const offered = () => ev(`(() => { const c = document.querySelector('${PEOPLE}'); if (!c) return null; return { name: c.textContent.trim(), makes: c.title }; })()`);
  const offered = () => ev(`(() => { const c = document.querySelector('${PEOPLE}'); if (!c) return null; return { name: c.querySelector('b')?.textContent.trim(), makes: c.title }; })()`);
  // the Board saves 2 s after the last change (AUTOSAVE_MS): the store is read after it
  const saved = async () => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'pp-board') || {}).boxes || []; })()`); };
  const kinds = (boxes) => boxes.filter((b) => b.cardKindDef).map((b) => `${b.cardKindDef.id}:${b.cardKindDef.name}:${b.cardKindDef.fields.length}`).sort();
  const toast = () => ev("(() => { const e = document.querySelector('.action-toast[data-shown=\"true\"]'); return e ? e.textContent.trim() : null; })()");
  const cardsShown = () => ev("document.querySelectorAll('.board-canvas [data-box-id]').length");
  const takeIt = async () => { await press(PEOPLE, 700); return { line: await toast(), shut: !(await ev(`!!document.querySelector('${PANEL}')`)) }; };

  const openCard = async (id) => {
    const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (at) { await app.doubleClick(at.x, at.y); await sleep(900); }
    return soft("!!document.querySelector('.board-popup')", 6000);
  };
  const closeCard = async () => { await press('.board-popup-done', 900); };
  const choose = async (sel, label) => { const done = await ev(`(() => { const s = document.querySelector(${J(sel)}); if (!s) return false; const o = [...s.options].find((x) => x.textContent === ${J(label)}); if (!o) return [...s.options].map((x) => x.textContent); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(700); return done; };
  // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list): the helper that stands for choose('[data-card-kind]', ...)
  const isA = async (kind) => { await press('.board-popup [data-note-tab="settings"]'); const did = await ev(`(() => { const b = document.querySelector('.board-popup [data-note-is="${kind}"]'); if (!b) return false; b.click(); return true; })()`); await sleep(500); await press('.board-popup [data-note-tab="settings"]'); return did; };
  const rows = () => ev("[...document.querySelectorAll('.board-popup [data-card-field] dt')].map((dt) => (dt.querySelector('input') ? dt.querySelector('input').placeholder : dt.textContent).trim())");

  let first = true;
  for (const size of [[2560, 1250], [1366, 768]]) {
    for (const room of ['night', 'day']) {
      const tag = `${size[0]} ${room}`;
      const worn = await boot('machina', { size, room, noAi: first });
      if (first) { await app.cdp('Network.enable'); await app.cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); }
      const was = await cardsShown();
      const o = await openPresets();
      await storyDoor();
      const c = await offered();
      const did = await takeIt();
      const boxes = await saved();
      ok(`L [${tag}] the Board's menu closes under Presets; People and Houses stands in the Story door; pressing it adds the two kinds and no Card, and says so`,
        // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
        //> worn.theme === 'machina' && worn.room === (room === 'day' ? 'light' : 'dark') && worn.w === size[0] && o.before && o.pressed && o.panel && !o.after
        worn.theme === 'machina' && worn.room === (room === 'day' ? 'light' : 'dark') && worn.w === size[0] && (o.before || o.edge) && o.pressed && o.panel && !o.after
        // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
        //> && !!c && c.name === 'People and Houses' && c.line === 'A Person Card and a House Card, linked into a family.' && c.makes === 'Adds two kinds of Card' && c.map === 5
        // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
        //> && !!c && c.name === 'People and Houses' && c.makes === 'Adds two kinds of Card'
        && !!c && c.name === 'People and Houses' && c.makes === 'Adds two kinds of Note'
        // PARKED (PRESETS-B, Dec 22: a Person has eight fields with Also Called). The former line, verbatim:
        //>&& did.shut && did.line === 'Person and House are ready: open a Card and choose its Kind.' && J(kinds(boxes)) === J(['house:House:3', 'person:Person:7']) && boxes.filter((b) => b.kind === 'text').length === 3 && (await cardsShown()) === was,
        // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
        //> && did.shut && did.line === 'Person and House are ready: open a Card and choose its Kind.' && J(kinds(boxes)) === J(['house:House:3', 'person:Person:8']) && boxes.filter((b) => b.kind === 'text').length === 3 && (await cardsShown()) === was,
        && did.shut && did.line === 'Person and House are ready: open a Note and choose what it is.' && J(kinds(boxes)) === J(['house:House:3', 'person:Person:8']) && boxes.filter((b) => b.kind === 'text').length === 3 && (await cardsShown()) === was,
        { worn, o, c, did, kinds: kinds(boxes), was });
      if (!first) continue;
      first = false;

      await openCard('h');
      // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list). The old line:
      //> const picked = await choose('[data-card-kind]', 'House');
      const picked = await isA('house');
      const house = await rows();
      await closeCard();
      await openCard('b');
      // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list). The old line:
      //> await choose('[data-card-kind]', 'Person');
      await isA('person');
      await closeCard();
      await openCard('a');
      // SUCCESSOR (FIX, Jan 1: L137 says what a note is under its Settings tab; the window has no Kind list). The old line:
      //> await choose('[data-card-kind]', 'Person');
      await isA('person');
      const person = await rows();
      // PARKED (PRESETS-B, B2, Dec 22: the pickers are built, so Portrait, Crest and Seat are drawn). The former line, verbatim:
      //>ok('C1: a House Card shows History only; a Person Card shows Parent, Other Parent, Partner, House, Born, Bio', picked === true && J(house) === J(['History']) && J(person) === J(PERSON_ROWS), { picked, house, person });
      // PARKED (PRESETS-B, Dec 22, the face: Portrait and Crest left the rows). The former line, verbatim:
      //>ok('C1 [B2 successor]: a House Card shows Crest, History and Seat; a Person Card shows Parent, Other Parent, Partner, House, Born, Portrait, Bio', picked === true && J(house) === J(['Crest', 'History', 'Seat']) && J(person) === J(['Parent', 'Other Parent', 'Partner', 'House', 'Born', 'Portrait', 'Bio']), { picked, house, person });
      ok('C1 [face successor]: the crest and the portrait are the face now: a House Card shows History and Seat in rows, a Person Card shows Parent, Other Parent, Partner, House, Born, Bio', picked === true && J(house) === J(['History', 'Seat']) && J(person) === J(PERSON_ROWS), { picked, house, person });

      const setHouse = await choose('.board-popup select[data-card-link-pick][aria-label="House"]', 'Oake');
      const setParent = await choose('.board-popup select[data-card-link-pick][aria-label="Parent"]', 'Ilse Varro');
      const links = await ev("[...document.querySelectorAll('.board-popup [data-card-link]')].map((e) => e.textContent.trim())");
      await closeCard();
      const set = await saved();
      const a = set.find((x) => x.id === 'a');
      ok('C2: House and Parent are set from the pickers and saved as links to Cards on this Board', setHouse === true && setParent === true && J(links) === J(['Ilse Varro', 'Oake']) && J(a?.fields?.house) === J({ e: 'pp-board', b: 'h' }) && J(a?.fields?.parent) === J({ e: 'pp-board', b: 'b' }),
        { setHouse, setParent, links, fields: a?.fields });

      const defsBefore = J(set.filter((b) => b.cardKindDef));
      await openPresets();
      await storyDoor();
      const again = await takeIt();
      const after = await saved();
      ok('C3: picked a second time it adds nothing and says the Board has them', again.shut && again.line === 'This Board already has Person and House.' && J(after.filter((b) => b.cardKindDef)) === defsBefore, { again, kinds: kinds(after) });

      await openPresets();
      await press(`${PANEL} input[type=search]`, 200);
      await app.cdp('Input.insertText', { text: 'family' });
      await sleep(600);
      // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
      //> const found = await ev(`({ people: !!document.querySelector('${PEOPLE}'), line: (document.querySelector('${PANEL} .wz-more-count')?.textContent || '').trim(), cards: document.querySelectorAll('${PANEL} .wz-bp-card').length })`);
      const found = await ev(`({ people: !!document.querySelector('${PEOPLE}'), cards: document.querySelectorAll('${PANEL} [data-new-found] li button').length })`);
      // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
      //> ok('C4: searching "family" finds it, and the count includes it', found.people && found.line.startsWith(String(found.cards)), found);
      ok('C4: searching "family" finds it', found.people && found.cards >= 1, found);
      await app.cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    }
  }

  for (const theme of ['flux', 'plateau', 'nomad']) {
    // SUPERSEDED (PRESETS-B, Dec 25: the other looks are read as she gets them; with their old looks asked for, a Board has neither squares nor a handle). As it stood:
    //> const worn = await boot(theme);
    const worn = await boot(theme, { asSheGets: true });
    const o = await openPresets();
    await storyDoor();
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
    //> const n = await ev(`({ cards: document.querySelectorAll('${PANEL} .wz-bp-card').length, people: !!document.querySelector('${PANEL} [data-kinds-preset]') })`);
    const n = await ev(`({ cards: document.querySelectorAll('${PANEL} [data-deck-id]').length, people: !!document.querySelector('${PANEL} [data-kinds-preset]') })`);
    // PARKED (PRESETS-B, Dec 22: Flux and Arbor have Plans now, so People and Houses stands there too; this holds once Plans' dresses and B1 are on one tree). The former line, verbatim:
    //>ok(`O [${theme}] the Board's menu closes under Presets, and there is no People and Houses`, worn.theme === theme && o.before && o.panel && !o.after && n.cards >= 8 && !n.people, { worn: worn.theme, o, n });
    // PARKED (PRESETS-B, Dec 22: Nomad has Plans now). The former line, verbatim:
    //>ok(`O [${theme}] [successor] the Board's menu closes under Presets; People and Houses stands where Plans does (Flux and Arbor), and not in Nomad`, worn.theme === theme && o.before && o.panel && !o.after && n.cards >= 8 && n.people === (theme !== 'nomad'), { worn: worn.theme, o, n });
    // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
    //> ok(`O [${theme}] [Nomad successor] the Board's menu closes under Presets; People and Houses stands where Plans does (Flux, Arbor, and Nomad since Plans came to it)`, worn.theme === theme && o.before && o.panel && !o.after && n.cards >= 8 && n.people === true, { worn: worn.theme, o, n });
    ok(`O [${theme}] [Nomad successor] the Board's menu closes under Presets; People and Houses stands where Plans does (Flux, Arbor, and Nomad since Plans came to it)`, worn.theme === theme && (o.before || o.edge) && o.panel && !o.after && n.cards >= 8 && n.people === true, { worn: worn.theme, o, n });
  }

  const project = async (theme) => {
    await boot(theme);
    // opened the way the older Project check opens it (reorg-projects-live): the boot address pins the older rail looks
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
    const makes = await ev("[...document.querySelectorAll('[data-guide] [data-makes=board]')].map((e) => e.textContent.trim())");
    await click('[data-guide] [data-guide-start]', 2200);
    const said = await ev("document.body.innerText.includes('Your people and their Houses, linked into a family')");
    const boards = await ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board' && e.origin === 'project').map((e) => ({ name: e.text, cards: (e.boxes || []).filter((b) => b.kind === 'text').length, kinds: (e.boxes || []).filter((b) => b.cardKindDef).map((b) => b.cardKindDef.id).sort() })); })()");
    const why = await ev("({ theme: document.documentElement.getAttribute('data-theme'), rail: !!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]'), panel: !!document.querySelector('.wz-reorg-projects'), guide: !!document.querySelector('[data-guide]') })");
    return { makes, said, boards, why };
  };
  const w1 = await project('machina');
  const people = w1.boards.find((b) => b.name === 'People');
  ok('W1: a new Worldbuilding Project in Machina has a fourth Board, People, with the two kinds and no Card; its room says what it is for',
    // PARKED (PRESETS-B, Dec 22: a Places Board stands beside People). The former line, verbatim:
    //>J(w1.makes) === J(['Worldbuilding', 'Character Study', 'Timeline', 'People']) && w1.boards.length === 4 && !!people && people.cards === 0 && J(people.kinds) === J(['house', 'person']) && w1.said, w1);
    J(w1.makes) === J(['Worldbuilding', 'Character Study', 'Timeline', 'People', 'Places']) && w1.boards.length === 5 && !!people && people.cards === 0 && J(people.kinds) === J(['house', 'person']) && w1.said, w1);
  const w2 = await project('flux');
  // PARKED (PRESETS-B, Dec 22: Flux has Plans now, so its Worldbuilding Project has the People Board too). The former line, verbatim:
  //>ok('W2: the same Project made in Flux has its three Boards and no People Board', J(w2.makes) === J(['Worldbuilding', 'Character Study', 'Timeline']) && w2.boards.length === 3 && !w2.boards.some((b) => b.name === 'People') && !w2.said, w2);
  // PARKED (PRESETS-B, Dec 22: the Places Board). The former line, verbatim:
  //>ok('W2 [successor]: the same Project made in Flux has the same four Boards, the People Board with its two kinds and no Card', J(w2.makes) === J(['Worldbuilding', 'Character Study', 'Timeline', 'People']) && w2.boards.length === 4 && w2.boards.some((b) => b.name === 'People' && b.cards === 0 && J(b.kinds) === J(['house', 'person'])) && w2.said, w2);
  ok('W2 [Places successor]: the same Project made in Flux has the same five Boards, the People Board with its two kinds and no Card', J(w2.makes) === J(['Worldbuilding', 'Character Study', 'Timeline', 'People', 'Places']) && w2.boards.length === 5 && w2.boards.some((b) => b.name === 'People' && b.cards === 0 && J(b.kinds) === J(['house', 'person'])) && w2.said, w2);
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPEOPLE-PRESET-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPEOPLE-PRESET-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
