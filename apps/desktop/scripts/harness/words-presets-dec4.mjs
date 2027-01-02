// ONE SET OF WORDS, THE LAST OF THE OLD NAMES OUTSIDE THE BOARD'S PICKER (Fable, Dec 4, 5:41 pm and 6:26 pm; Nick's Nov 30 ruling). A Preset is a Preset, the Guide is the Guide,
// a Card is a Card, and the empty Board's third button says Connect, as the top bar does. Every surface is opened in each theme (read back; Arbor in its day room) by a real pointer.
// The Board's Presets picker and its Guide are PRESETS-B's, and are not read here.
// PLACE (Fable, Dec 4, 8:32 pm): putting chosen Pages on a Board as Cards is "Place" - the empty Board's third button, the Front menu's door and a Step's Card door; "Connect Page" is the top bar's alone.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): the Pages pop-out is the one list and its door cards give way to + New: the Guide is "Not Sure?" there, the presets' search is
// Every Preset's. Each old line is kept verbatim (//>) with its successor.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'words-presets');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

for (const theme of ['plateau', 'flux', 'machina']) {
  const T = theme;
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const look = (find) => `(() => { const el = (${find}); if (!el) return null; el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y);
      return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)) }; })()`;
    const press = async (find) => {
      let at = null;
      for (let i = 0; i < 8; i += 1) { at = await ev(look(find)); if (at && at.seen) break; await sleep(300); }
      if (!at || !at.seen) return false;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
      for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
      await sleep(900);
      return true;
    };
    const q = (s) => `[...document.querySelectorAll(${J(s)})].find((e) => e.getClientRects().length)`;
    // what she reads in an element: its own words, without the "?" beside them
    const words = (find) => ev(`(() => { const el = (${find}); if (!el) return null; const c = el.cloneNode(true); c.querySelectorAll('.wz-help, svg, [aria-hidden="true"]').forEach((n) => n.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); })()`);
    const shot = async (id) => fs.writeFileSync(path.join(FRAMES, `${T}-${id}.png`), Buffer.from(await app.screenshot(), 'base64'));

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const W = window;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
      const card = (id, x, extra) => ({ id, kind: 'text', x, y: .08, w: .2, h: .12, z: 0, text: 'The flood', ...extra });
      const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      page('wp-1', 'Chapter One\\nThe rain had not stopped for three days.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
      page('wp-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [card('c1', .08)] });
      page('wp-d', 'Three acts', { origin: 'loose', pageType: 'board', boxes: [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'walk' },
        card('d1', .08, { text: '', title: 'Setup', deckStep: { deck: 'three-act', step: 'setup' } }), card('d2', .4, { text: '', title: 'Midpoint', deckStep: { deck: 'three-act', step: 'midpoint' } })] });
      page('wp-e', 'Empty board', { origin: 'loose', pageType: 'board', boxes: [] });
      W.wrizoFlushNow(); return true; })()`);

    const visit = async (hash, ready = '.desk-frame-stage') => {
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-wp-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#${hash}'); true`);
      await app.reload();
      await app.waitFor(`!!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, { label: hash, timeout: 25000 }).catch(() => {});
      // Arbor's room is chosen, never the hour's
      if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'light'); true");
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      await sleep(1500);
    };
    const front = async (tab) => {
      if (!(await ev(`!!document.querySelector('.wz-sliver[data-open="true"]')`)) && !(await press(`document.querySelector('.wz-sliver-grip')`))) return false;
      if (tab && !(await press(q(`#wz-sliver-tab-${tab}`)))) return false;
      return true;
    };

    // ---- the Front menu's Text heading, and Sections' drop-down ----
    await visit('/page/wp-1');
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`W0 [${T}] the page wears the theme asked for${theme === 'plateau' ? ', in its day room' : ''}`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day'), worn);
    const opened = await front('text');
    const head = await words(q('.wz-sliver-templates .wz-sliver-h'));
    const helpName = await ev(`(${q('.wz-sliver-templates .wz-sliver-h .wz-help')})?.getAttribute('aria-label') ?? null`);
    await shot('front-text');
    // Arbor and Flux keep no templates section on Text (reorg/frontTabs.ts frontKindHead): only Machina does
    // SUPERSEDED (Fable, Dec 22, 8:26 pm: the kind box is gone and the old Presets list left the foot of Text for every Page). As it stood:
    // if (theme !== 'machina') ok(`W1 [${T}] the Text tab has no templates section of its own`, opened && head === null, { opened, head });
    // else ok(`W1 [${T}] the Text tab's heading reads "Presets", and its "?" names Presets`, opened && head === 'Presets' && /Presets/.test(helpName || '') && !/Forms/.test(helpName || ''), { opened, head, helpName });
    ok(`W1 [${T}] the Text tab has no templates section of its own`, opened && head === null, { opened, head, helpName });

    await visit('/page/wp-1');
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> const kind = (await front('parts')) && await press(q('.wz-sliver [data-doc-kind]'));
    const kind = (await front('parts')) && await press(q('.wz-sliver [data-doc-menu-item="special"]')) && await press(q('.wz-sliver [data-doc-kind]'));
    const items = await ev("[...document.querySelectorAll('[data-doc-menu] [data-doc-menu-item]')].map((b) => b.textContent.replace(/[▸▾]/g, '').trim())");
    // SUPERSEDED (Fable, Dec 22, 8:26 pm: the kind box is gone and the old Presets list left the foot of Text for every Page). As it stood:
    // const presetsOpen = kind && await press(q('[data-doc-menu] [data-doc-menu-item="presets"]'));
    const presetsOpen = !!kind && await ev("!!document.querySelector('[data-doc-menu] [data-doc-sub=presets]')");
    const shapes = await ev(`[...document.querySelectorAll('[data-doc-sub="presets"] [data-template]')].map((b) => b.getAttribute('data-template'))`);
    await shot('sections-presets');
    // SUCCESSOR (POLISH, Dec 19; Fable's order of 5:02 pm, item 2): the fourth row was the kind menu's Page Setup, which the one-place ruling moved to the Text tab's Page Settings fold (Nick, Dec 18, 11:03 am). Three rows, and no Page Setup row. As it stood:
    // ok(`W2 [${T}] Sections' drop-down has one "Presets" row and no "Templates" row`, presetsOpen && items.filter((w) => w === 'Presets').length === 1 && !items.includes('Templates') && items.length === 4, { kind, items });
    const setupRow = await ev("!!document.querySelector('[data-doc-menu] [data-doc-menu-item=\"setup\"]')");
    // SUPERSEDED (Fable, Dec 22, 8:26 pm: the kind box is gone and the old Presets list left the foot of Text for every Page). As it stood:
    // ok(`W2 [${T}] Sections' drop-down has one "Presets" row and no "Templates" row, and (one place) three rows with no Page Setup row`, presetsOpen && items.filter((w) => w === 'Presets').length === 1 && !items.includes('Templates') && items.length === 3 && setupRow === false, { kind, items, setupRow });
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> const presetsDoor = await ev("(document.querySelector('.wz-sliver [data-doc-kind]')?.textContent || '').trim()");
    const presetsDoor = await ev("(document.querySelector('.wz-sliver [data-doc-kind] span')?.textContent || '').trim()");
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> ok(`W2 [${T}] Sections' head has a "Presets" button that opens its list at once, with no "Templates" row and no Page Setup row`, presetsOpen && presetsDoor === 'Presets' && !items.includes('Templates') && setupRow === false, { kind, presetsDoor, items, setupRow });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok(`W2 [successor] [${T}] "From a Preset", behind the one + beside New Section, opens its list, with no "Templates" row and no Page Setup row`, presetsOpen && presetsDoor === 'From a Preset' && !items.includes('Templates') && setupRow === false, { kind, presetsDoor, items, setupRow });
    ok(`W2 [successor] [${T}] "From a Preset", behind the one + beside New Section, opens its list, with no "Templates" row and no Page Setup row`, presetsOpen && presetsDoor === 'From Preset' && !items.includes('Templates') && setupRow === false, { kind, presetsDoor, items, setupRow });
    // SUPERSEDED (Fable, Dec 22, 8:26 pm: the kind box is gone and the old Presets list left the foot of Text for every Page). Every theme now holds the four page shapes in its Presets list. As it stood: if (theme === 'plateau' || theme === 'flux') {   // Flux too (Fable, Dec 4, 8:32 pm: "give Flux Arbor's place") ... } else ok(`W2b [${T}] [successor] its Presets list holds no page-shape rows (Machina keeps them on Text)`, presetsOpen && shapes.length === 0, { shapes });
    {
      const reach = [];
      for (const k of ['blank', 'outline', 'title', 'bibliography']) { const at = await ev(look(q(`[data-doc-sub="presets"] [data-template="${k}"]`))); reach.push(!!at && at.seen); }
      ok(`W2b [${T}] her four page shapes are inside that Presets list, each reachable`, J(shapes) === J(['blank', 'outline', 'title', 'bibliography']) && reach.every(Boolean), { shapes, reach });
    }

    // ---- a Board: its Front menu, the empty Board's third button ----
    await visit('/page/wp-b', '.board-canvas');
    await front(null);
    const deckDoor = await ev("[...document.querySelectorAll('.wz-sliver-item-btn')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim())");
    await shot('board-front');
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok(`W3 [${T}] a Board's Front menu reads "From a Preset…"`, deckDoor.includes('From a Preset…') && !deckDoor.some((w) => /deck/i.test(w)), deckDoor);
    ok(`W3 [${T}] a Board's Front menu reads "From a Preset…"`, deckDoor.includes('From Preset…') && !deckDoor.some((w) => /deck/i.test(w)), deckDoor);
    ok(`W11 [${T}] a Board's Front menu door to her Pages reads "Place Pages…"`, deckDoor.includes('Place Pages…') && !deckDoor.some((w) => /Existing|Filed/.test(w)), deckDoor);

    await visit('/page/wp-e', '.board-canvas');
    const doors = await ev("[...document.querySelectorAll('.wz-beginning-label')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim())");
    const topWord = await words(q('[data-top-connect]'));
    await shot('empty-board');
    // PARKED (Fable, Dec 4, 8:32 pm: that button does a different thing from the top bar's, so it reads "Place Pages"). The line, verbatim:
    //  ok(`W10 [${T}] the empty Board's third button says Connect, as the top bar does`, doors[2] === 'Connect Pages' && /^Connect Pages?$/.test(topWord || ''), { doors, topWord });
    ok(`W10 [${T}] [successor] the empty Board's third button reads "Place Pages"; Connect stays the top bar's alone`, doors[2] === 'Place Pages' && /^Connect Pages?$/.test(topWord || ''), { doors, topWord });

    // the sheet that door (and the Front menu's) opens (Fable, Dec 4, 10:41 pm)
    await visit('/page/wp-e', '.board-canvas');
    const third = await press(`[...document.querySelectorAll('.wz-beginning-label')].filter((b) => b.getClientRects().length)[2]?.closest('button')`);
    const sheet = await ev("(() => { const d = document.querySelector('.board-sheet'); return d ? [d.getAttribute('aria-label'), d.querySelector('.board-sheet-title')?.textContent.trim()] : null; })()");
    await shot('place-sheet');
    // SUCCESSOR (Fable, Dec 30: the small windows are one family since Dec 27, and this one is headed by what it does), verbatim:
    //> ok(`W13 [${T}] the sheet "Place Pages" opens is headed "Place Pages"`, third && J(sheet) === J(['Place Pages', 'Place Pages']), { third, sheet });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok(`W13 [${T}] [successor] the sheet "Place Pages" opens is headed "Add a Page", for the eye and for a reader`, third && J(sheet) === J(['Add a Page', 'Add a Page']), { third, sheet });
    ok(`W13 [${T}] [successor] the sheet "Place Pages" opens is headed "Add a Page", for the eye and for a reader`, third && J(sheet) === J(['Add Page', 'Add Page']), { third, sheet });

    // ---- the Plan pop-out ----
    await visit('/page/wp-b', '.board-canvas');
    // SUPERSEDED (PRESETS-B, Dec 25: the rail’s Plan pop-out gave way to the one list; the Presets a Board takes stand in its own window, by the square on its edge). As it stood:
    //> const pop = await press(q('.wz-strip [data-category="plan"]'));
    //> const popHead = await ev("[...document.querySelectorAll('.wz-sections[data-kind=boards] .wz-sections-heading')].map((e) => e.textContent.trim())");
    //> const facts = await ev("[...document.querySelectorAll('.wz-sections[data-kind=boards] .wz-thumb-fact')].map((e) => e.textContent.trim())");
    //> await shot('plan-popout');
    //> ok(`W5a [${T}] the Plan pop-out heads its list "Presets"`, pop && popHead.includes('Presets') && !popHead.includes('Forms'), { pop, popHead });
    // PARKED (CHAT 1, Dec 5; Fable, 3:12 am, cleared ahead: PRESETS-B's Boards tab draws the Guide as one of its doors, so `.wz-help-door` is gone from it). The two lines, verbatim (the read stood above):
    //    const helpDoor = await words(q('.wz-sections[data-kind=boards] .wz-help-door'));
    //    ok(`W5b [${T}] its Guide door reads "Guide"`, /^Guide( ?[›→▸])?$/.test(helpDoor || ''), helpDoor);
    //> const guideWord = await words(q('.wz-sections[data-kind=boards] .wz-bp-guide .wz-door-word'));
    //> ok(`W5b [${T}] [successor] its Guide door reads "Guide"`, guideWord === 'Guide', guideWord);
    //> ok(`W5c [${T}] a Preset's line counts its Cards and names no other thing`, facts.length === 1 && /\d/.test(facts[0]) && !/Agenda|Deck/i.test(facts[0]), facts);
    const pop = await press(q('[data-board-edge="preset"]'));
    // SUCCESSOR (TUTOR-B, Dec 26: a Board's Presets door opens New's own view (presets-b/board-every; Fable, Dec 25, 7:49 am)). As it stood:
    //>const popHead = await ev("[...document.querySelectorAll('.deck-wizard-eyebrow')].map((e) => e.textContent.trim())");
    //>await press(q('.deck-wizard-dialog [data-door="story"]'));
    //>const facts = await ev("[...document.querySelectorAll('.deck-wizard-dialog .wz-bp-makes')].map((e) => e.textContent.trim())");
    //>await shot('plan-popout');
    //>ok(`W5a [${T}] a Board’s Presets window heads its list "Presets"`, pop && popHead.includes('Presets') && !popHead.includes('Forms'), { pop, popHead });
    //>const guideWord = await words(q('.deck-wizard-dialog .wz-bp-guide .wz-door-word'));
    //>ok(`W5b [${T}] [successor] its Guide door reads "Guide"`, guideWord === 'Guide', guideWord);
    //>ok(`W5c [${T}] a Preset's line counts its Cards and names no other thing`, facts.length >= 1 && facts.every((x) => /Card/.test(x) && !/Agenda|Deck/i.test(x)), facts);
    const popHead = await ev("[...document.querySelectorAll('[data-new-window] h2')].map((e) => e.textContent.trim())");
    // SUCCESSOR (FIX, Jan 1: L137 groups presets by what she needs: Three-Act and its like stand under Shape). The old line:
    //> const facts = await ev("[...document.querySelectorAll('[data-new-window] [data-new-group=\"story\"] [data-deck-id]')].map((e) => e.getAttribute('title') || '')");
    const facts = await ev("[...document.querySelectorAll('[data-new-window] [data-new-group=\"shape\"] [data-deck-id]')].map((e) => e.getAttribute('title') || '')");
    await shot('plan-popout');
    ok(`W5a [successor] [${T}] a Board’s Presets view is headed "Every Preset"`, pop && popHead.includes('Every Preset') && !popHead.includes('Forms'), { pop, popHead });
    const guideWord = await words(q('[data-new-window] [data-preset="help-me-choose"]'));
    ok(`W5b [successor] [${T}] its Guide is offered as "Not Sure?"`, guideWord === 'Not Sure?', guideWord);
    // (New's view counts nothing: a row's tip names the Cards it makes, "It Makes: …"). As it stood:
    //>ok(`W5c [successor] [${T}] what a Preset makes counts its Cards and names no other thing`, facts.length >= 1 && facts.every((x) => /Card/.test(x) && !/Agenda|Deck/i.test(x)), facts);
    ok(`W5c [successor 2] [${T}] a Preset says what it makes, by name, and says neither Deck nor Agenda`, facts.length >= 1 && facts.every((x) => /^It makes: \S/i.test(x) && !/\bDecks?\b|\bAgendas?\b/.test(x)), facts);
    await app.key('Escape'); await sleep(300); await app.key('Escape'); await sleep(300);

    // ---- the Guide, and the New search ----
    await visit('/page/wp-1');
    const rail = () => press(q('.desk-frame-strip [data-category="reorg-docs"]'));
    //> const g = (await rail()) && await press(q('[data-new-kind="guide"]'));
    const g = (await rail()) && await press(q('[data-onelist] [data-new="window"]')) && await press(q('[data-new-tile="unsure"]'));
    const guideName = await ev("document.querySelector('[data-guide-head] .guide-top-name')?.textContent.trim() ?? null");
    await shot('guide');
    // SUPERSEDED (PRESETS-B, Dec 25: the window that "Not Sure?" opens is headed "Not Sure?", one name for one thing (Fable, 11:09 am)). As it stood:
    //> ok(`W6 [${T}] the Guide is headed "Guide"`, g && guideName === 'Guide', { g, guideName });
    ok(`W6 [${T}] the Guide is headed "Not Sure?"`, g && guideName === 'Not Sure?', { g, guideName });
    await visit('/page/wp-1');
    //> const more = (await rail()) && await press(q('[data-new-kind="more"]'));
    const more = (await rail()) && await press(q('[data-onelist] [data-new="window"]')) && await press(q('[data-new-every]'));
    //> const search = await ev("(() => { const i = document.querySelector('[data-more-search]'); return i ? [i.getAttribute('placeholder'), i.getAttribute('aria-label')] : null; })()");
    const search = await ev("(() => { const i = document.querySelector('[data-new-search]'); return i ? [i.getAttribute('placeholder'), i.getAttribute('aria-label')] : null; })()");
    await shot('search');
    //> ok(`W7 [${T}] the New search reads "Search Presets…"`, more && J(search) === J(['Search Presets…', 'Search Presets…']), { more, search });
    ok(`W7 [successor] [${T}] the New window's search reads "Search every preset"`, more && J(search) === J(['Search every preset', 'Search every preset']), { more, search });

    // ---- the new-project door ----
    await visit('/project/new', 'button');
    const starts = await ev("[...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim()).filter((w) => /^Start from/.test(w))");
    await shot('new-project');
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok(`W4 [${T}] the new-project door reads "Start from a Preset…"`, starts.includes('Start from a Preset…') && !starts.some((w) => /deck/i.test(w)), starts);
    ok(`W4 [${T}] the new-project door reads "Start from a Preset…"`, starts.includes('Start from Preset…') && !starts.some((w) => /deck/i.test(w)), starts);

    // ---- a Step's Card: the door to a Page ----
    await visit('/page/wp-d', '[data-walk]');
    const door = await ev(look(q('.walk-door[data-door="place"]')));
    const doorWord = await words(q('.walk-door[data-door="place"]'));
    const cut = await ev(`(() => { const b = (${q('.walk-door[data-door="place"]')}); return b ? b.scrollWidth > b.clientWidth + 1 : null; })()`);
    await shot('step-doors');
    // Flux keeps its own bracketed command (not named in the ruling)
    // PARKED (Fable, Dec 4, 10:41 pm: Flux keeps its brackets, the act keeps its one word). The line, verbatim:
    //  const wanted = theme === 'flux' ? '[INPUT PAGE]' : 'Place a Page…';
    // SUCCESSOR (L137: a note's doors on the Walk have one set of words in every theme). The old line, verbatim:
    //> const wanted = theme === 'flux' ? '[PLACE PAGE]' : 'Place a Page…';
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> const wanted = 'Place a Page…';
    const wanted = 'Place Page…';
    ok(`W12 [${T}] a Step's Card door reads "${wanted}", whole and reachable`, !!door && door.seen && cut === false && doorWord === wanted, { door, doorWord, cut });

    // ---- Machina's Step readout; Flux's foot and its Board hint ----
    if (theme === 'machina') {
      await visit('/page/wp-d', '[data-walk]');
      const name = await ev("document.querySelector('.walk-readout-name')?.textContent.trim() ?? null");
      await shot('step');
      ok(`W8 [${T}] the Step readout names a Preset`, /^Preset · /i.test(name || ''), name);
    }
    if (theme === 'flux') {
      await visit('/page/wp-b', '.board-canvas');
      const foot = await ev("[...document.querySelectorAll('.flux3-tele > span')].map((e) => e.textContent.replace(/\\s+/g, ' ').trim())");
      const hint = await ev("document.querySelector('.flux-board-frame .flux-readout-hint')?.textContent.trim() ?? null");
      await shot('flux-foot');
      // SUCCESSOR (Nick, Dec 31: what stands on a Board is a Note; Fable, Jan 2: in Flux's hint and foot too). The old line, verbatim:
      //> ok(`W9 [${T}] the Board's foot counts Cards, and its hint names a Card`, foot.some((w) => /^Cards 1$/i.test(w)) && !foot.some((w) => /node/i.test(w)) && hint === 'DRAG A CARD ▪ DRAG ITS SOURCE TO CONNECT', { foot, hint });
      ok(`W9 [${T}] the Board's foot counts Notes, and its hint names a Note`, foot.some((w) => /^Notes 1$/i.test(w)) && !foot.some((w) => /node|card/i.test(w)) && hint === 'DRAG A NOTE ▪ DRAG ITS SOURCE TO CONNECT', { foot, hint });
    }
  }); } catch (e) { ok(`HARNESS [${T}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`\nWORDS-PRESETS-DEC4 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
