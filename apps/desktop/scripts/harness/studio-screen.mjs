// STUDIO · THE FIRST PAIR, THE SCREEN (TUTOR-B; Fable, Dec 14, 2:28 am; STUDIO's frames of Dec 13 and test list). The real app, a real pointer, the Machina theme; the two Studio addresses are stood in (SPY) so NO AI IS CALLED, and every
// request to them is counted. The world is STUDIO's made up one (SEED in apps/server/scripts/tutor-eval/studio.mjs): a World Bible, Chapter 2, and a Board of two Cards in a Project.
//   SC1  OFF (this device said ?studio=0): the Board's Feedback tab has no Studio line, no button, and not one Studio request is made
//   SC1b EVERYONE (a device that has said nothing; Nick, Dec 16, 6:18 pm): the two buttons are there, and drawing them makes no Studio request
//   SC2  ON but "No AI" on (NA7): nothing drawn, no request; the Not Placed Yet band stays when Cards wait there (point 8)
//   SC3  ON: the two buttons; a press shows "Read Which Pages?" with her Pages and their word counts; the Page the Board is linked to starts ticked, the others do not (rule c)
//   SC4  she has not agreed (the version she saw is before 5): Find sends nothing and the agreement shows (TutorAgree); after "I Agree" one press sends one request, with ONLY the ticked Page (SK1)
//   SC5  the list: seven places on paper, each with her sentence and the Page; Varn is "On This Board" and cannot be ticked; every row starts UNTICKED and "Add to Board" says 0 and is off (d)
//   SC6  three ticks and Add to Board: three Cards stand on the Board beside hers (stored with the link to their Page), the page's bounding rect did not change, and the Board did not reload (PAGE IS PRIMARY)
//   SC7  Undo takes exactly those three Cards off the Board, the Board's own two Cards stay; the places are offered again
//   SC8  the Pages' ticks are not saved: a new visit to the Board starts again with only the linked Page ticked (rule c); nothing of the press is in the browser's storage but the Cards
//   SC9  both Pages ticked: the app asks, in its own line, with her two sentences side by side, and the Salt Marsh, ticked, waits in the Not Placed Yet band (rule d); Cards with a stated direction stand where her sentence says
//   SC10 What's Missing?: five questions, each tagged Asked and none stored; "Not kept."; the request carries the ticked Pages and this Board's Cards and no more (SK2)
//   SC11 a request that fails or is refused says so in a line and changes nothing
//   SC12 the north mark (Fable, Dec 14, 3:39 pm, c): none before a placed Place Card, drawn at the top of the Board while one stands, gone again after Undo, nothing of it stored
//   SC13 a waiting Card she MOVES stops waiting by itself (d, SP5): the marker field goes, its link stays, the band goes; Ctrl+Z puts it back where it was and waiting
//   SC15 the OPENED waiting Card, with no ?plans=1: its kind Place, From (her Page) and Where stand above her words, and Where clears by hand there; a Card of hers shows none of it
//   SC14 every question dropped (WM6): the app's own line, not an empty list
//   SC16 no Card Studio places covers another, as DRAWN on the real Board (Fable, Dec 15, 2:02 pm, mend 1)
//   SC17 the north mark is one size on screen whatever the Board's zoom (mend 2)
//   SC18 a Place Card's face shows the chip of the Page it came from; it is drawing only: nothing stored, and a press on it drags and opens the Card (mend 3)
//   SC19 under the list of Pages stand TRUST's two lines, which name who the Pages go to (Nick's yes to sentence 12), one for each button
//   SC20 at 2560 the list's names, sentences and headings take the size table's sizes (Fable, Dec 24, 8:15 am)
//   SC21 File It files people and dated events on their own Boards, made where there are none, and one Undo takes the press back (Dec 24)
//   SC22 "has a Card already" asks the app's one rule for names; a part of a Card's name is offered last, with a line (Dec 24)
//   SC0  every control pressed was reached by a real pointer
// Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/studio-screen.mjs
import { pathToFileURL } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { SEED } = await import(pathToFileURL(new URL('../../../server/scripts/tutor-eval/studio.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')).href);

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const S = SEED.worldBible;
const WB = S.join('\n');
const C2 = SEED.chapter2;
const PLACES = [
  ['Varn', S[0]], ["Orrin's Ford", S[1]], ['Glass Abbey', S[2]], ['Kettle Pass', S[3]], ['Salt Marsh', S[4]], ['Low Hallow', S[5]], ['Tern Light', S[6]],
].map(([name, sentence]) => ({ name, sentence, pageId: 'st-wb' }));
const RELS = [
  { a: "Orrin's Ford", b: 'Varn', sentence: S[1], pageId: 'st-wb' }, { a: 'Glass Abbey', b: 'Varn', sentence: S[2], pageId: 'st-wb' },
  { a: 'Kettle Pass', b: "Orrin's Ford", sentence: S[3], pageId: 'st-wb' }, { a: 'Salt Marsh', b: 'Varn', sentence: S[4], pageId: 'st-wb' },
];
const REL_C2 = { a: 'Varn', b: 'Salt Marsh', sentence: C2, pageId: 'st-c2' };
const QUESTIONS = ['What lies in the three days between Varn and the Salt Marsh?', 'What does the only crossing on the Ash mean for Varn?', 'What lies east of Varn?', 'Why does nobody go to Low Hallow anymore?', 'Where does the road go after Kettle Pass?'];

// the two Studio addresses are stood in and counted; nothing else is touched
const SPY = `(() => {
  window.__studio = [];
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.__mode = window.__mode || 'ok';
  window.fetch = async (u, o) => {
    const url = String(u);
    if (url.includes('/api/tutor/notes')) return json({ notes: [] });
    if (url.includes('/api/tutor/studio-find') || url.includes('/api/tutor/studio-missing')) {
      const body = JSON.parse((o && o.body) || '{}');
      window.__studio.push({ url: url.split('/').pop(), keys: Object.keys(body).sort(), pages: (body.pages || []).map((p) => p.id), cards: (body.cards || []).map((c) => c.title) });
      if (window.__mode === 'fail') return json({ error: 'x' }, 502);
      if (window.__mode === 'limit') return json({ error: 'Daily Tutor limit reached' }, 429);
      if (url.includes('studio-find')) return json({ configured: true, places: window.__places, relations: window.__rels, people: window.__people || [], events: window.__events || [], read: [] });
      return json({ configured: true, questions: window.__questions, read: [] });
    }
    if (url.includes('/api/tutor/')) { window.__studio.push({ url: 'OTHER ' + url, keys: [], pages: [], cards: [] }); return json({ configured: false }); }
    return real(u, o);
  };
  null;
})()`;

let unreached = [];
async function run(app, part) {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel) => {
    const spot = () => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    await ev(`document.querySelector(${J(sel)})?.scrollIntoView({ block: 'nearest' }); null`);
    const first = await spot();
    if (!first) { unreached.push(sel + ': not there, or off'); return false; }
    await app.mouseMove(first.x, first.y);
    await sleep(350);
    const at = (await spot()) || first;
    const why = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return 'gone'; const hit = document.elementFromPoint(${at.x}, ${at.y}); return hit && (e === hit || e.contains(hit)) ? null : 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'); })()`);
    if (why) { unreached.push(sel + ': ' + why); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(500);
    return true;
  };
  const studio = () => ev('window.__studio.slice()');
  const stored = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'st-b'); return e || null; })()");
  const storedCards = async (live = true) => ((await stored())?.boxes ?? []).filter((b) => b.kind === 'text' && (live ? !b.deletedAt : !!b.deletedAt)).map((b) => ({ id: b.id, name: (b.text || '').split('\n')[0], text: b.text, fields: b.fields, kind: b.cardKind, x: b.x, y: b.y }));
  const onBoard = () => ev("[...document.querySelectorAll('.board-canvas .board-box[data-kind=\"text\"]')].map((e) => (e.textContent || '').trim().slice(0, 40))");
  const pageRect = () => ev("(() => { const r = document.querySelector('.board-canvas-wrap')?.getBoundingClientRect() ?? document.querySelector('.board-canvas')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null; })()");
  const studioDom = () => ev(`(() => { const s = document.querySelector('[data-studio]'); if (!s) return null; return { view: s.getAttribute('data-studio-view'), text: s.innerText.replace(/\\s+/g, ' ').trim(), buttons: [...s.querySelectorAll('button')].map((b) => b.textContent.trim()), ticks: [...s.querySelectorAll('input[type=checkbox]')].map((i) => ({ k: i.getAttribute('data-studio-page') || i.getAttribute('data-studio-row'), on: i.checked })) }; })()`);
  const band = () => ev("(() => { const b = document.querySelector('[data-studio-band]'); return b ? { n: Number(b.getAttribute('data-count')), text: b.textContent.trim() } : null; })()");
  const northMark = () => ev("(() => { const n = document.querySelector('.board-canvas [data-studio-north]'); if (!n) return null; const r = n.getBoundingClientRect(), c = document.querySelector('.board-canvas').getBoundingClientRect(); return { text: n.textContent.trim(), label: n.getAttribute('aria-label'), top: Math.round(r.top - c.top), events: getComputedStyle(n).pointerEvents }; })()");
  const dragCard = async (name, dx, dy) => {
    const p = await ev(`(() => { const b = [...document.querySelectorAll('.board-canvas .board-box[data-kind="text"]')].find((e) => (e.textContent || '').trim().startsWith(${J(name)})); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + 14; const h = document.elementFromPoint(x, y); return h && b.contains(h) ? { x, y } : null; })()`);
    if (!p) { unreached.push('drag ' + name); return false; }
    await sleep(300);
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y);
    for (let i = 1; i <= 12; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + (dx * i) / 12, y: p.y + (dy * i) / 12, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
    await app.mouseUp(p.x + dx, p.y + dy);
    await sleep(3200);   // past the Board's own save
    return true;
  };
  const keyed = (d, prefix) => Object.fromEntries((d?.ticks ?? []).filter((t) => t.k).map((t) => [t.k, t.on]));

  const seed = async ({ studioOn, saidOff = false, noAi = false, seen = '5' }) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', ${J(seen)}); ${studioOn ? "localStorage.setItem('wrizo-studio','1');" : saidOff ? "localStorage.setItem('wrizo-studio','0');" : ''} null`);
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    // Case > Saltwater: two Pages, and a Board of two Cards that is linked to the World Bible
    await ev(`(() => { const d = window.wrizoCreateDrawer('Case'); const p = window.wrizoCreateProject('Saltwater'); window.wrizoSetProjectDrawer(p.id, d.id);
      const at = '2026-04-01T00:00:00.000Z';
      window.wrizoCreateJournalPage({ id: 'st-wb', text: ${J(`World Bible\n${WB}`)}, projectId: p.id, pageType: 'manuscript', origin: 'project', source: 'page', createdAt: at });
      window.wrizoCreateJournalPage({ id: 'st-c2', text: ${J(`Chapter 2\n${C2}`)}, projectId: p.id, pageType: 'manuscript', origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' });
      // the 'st-kind' row below: File It files places on her Places Board, the one that holds the Place kind, and this is hers; no Card of hers takes the kind, so what the checks count of her two Cards stands
      window.wrizoCreateJournalPage({ id: 'st-b', text: 'Saltwater board', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z',
        boxes: [{ id: 'st-kind', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'studio-place', name: 'Place', fields: [] } }, { id: 'st-varn', kind: 'text', text: 'Varn\\nA harbour town. Tide tables in every kitchen.', x: 0.42, y: 0.4, w: 0.2, h: 0.12, z: 1 }, { id: 'st-tax', kind: 'text', text: 'Who taxes the harbour?', x: 0.7, y: 0.1, w: 0.2, h: 0.08, z: 2 }],
      });
      window.wrizoPatchEntry('st-b', { pageLinks: [{ id: 'st-l1', aEntryId: 'st-b', bEntryId: 'st-wb', createdAt: at, updatedAt: at }] });
      ${noAi ? "window.wrizoPrefs.set('noAi', { on: true });" : ''}
      window.wrizoFlushNow(); return null; })()`);
    await ev(`window.__places = ${J(PLACES)}; window.__rels = ${J([...RELS, REL_C2])}; window.__questions = ${J(QUESTIONS)}; null`);
  };
  const openBoard = async () => {
    await ev("location.hash = '#/page/st-b'");
    await until("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", 'the Board and its Tutor');
    await sleep(1500);
    await ev(SPY);
    await ev(`window.__places = ${J(PLACES)}; window.__rels = ${J([...RELS, REL_C2])}; window.__questions = ${J(QUESTIONS)}; null`);
    // (menus, Dec 25: a Board opens its menus from its own strip)
    // (a Board with No AI on has no Feedback door today, so there is nothing to press)
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) {
      const door = (await ev("!!document.querySelector('[data-board-edge=feedback]')")) ? '[data-board-edge="feedback"]' : (await ev("(() => { const g = document.querySelector('.wz-tutor-grip'); return !!g && !g.disabled && g.getBoundingClientRect().width > 0; })()")) ? '.wz-tutor-grip' : null;
      if (door) { await press(door); await sleep(900); }
    }
    if (await ev("!!document.querySelector('#wz-tutor-tab-tutor')")) { await press('#wz-tutor-tab-tutor'); await sleep(500); }
  };
  const tick = async (sel) => { await press(sel); await sleep(250); };

  // ---- SC1 OFF ----
  if (part === 'off') {
  // PARKED (TUTOR-B, Dec 16; Studio is on for everyone, so a device with nothing said is SC1b's and "off" is a device that said so), verbatim:
  //   await seed({ studioOn: false });
  await seed({ studioOn: false, saidOff: true });
  await openBoard();
  const off = { dom: await studioDom(), calls: await studio(), words: await ev("/Find Places|What’s Missing\\?/.test(document.querySelector('.wz-tutor-panel')?.innerText ?? '')") };
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: the words outside the lexicon are curly too). As it stood:
  //> const off = { dom: await studioDom(), calls: await studio(), words: await ev("/Find Places|What's Missing\\?/.test(document.querySelector('.wz-tutor-panel')?.innerText ?? '')") };
  ok('SC1 OFF: no Studio line or button on the Board\'s Feedback tab, and not one Studio request', off.dom === null && off.words === false && off.calls.length === 0, off);

  return; }

  // ---- SC1b EVERYONE ----
  if (part === 'everyone') {
  await seed({ studioOn: false });
  await openBoard();
  const all = { kept: await ev("localStorage.getItem('wrizo-studio')"), dom: await studioDom(), calls: await studio() };
  // SUCCESSOR (TUTOR-B, Dec 24; File It): the button is File It now. The old line, verbatim:
  // PARKED: ok('SC1b EVERYONE: on a device that has said nothing, Find Places and What\'s Missing? are on the Board\'s Feedback tab, and drawing them makes no Studio request', all.kept === null && !!all.dom && all.dom.buttons.includes('Find Places') && all.dom.buttons.includes("What's Missing?") && all.calls.length === 0, all);
  ok('SC1b [successor] EVERYONE: on a device that has said nothing, File It and What\'s Missing? are on the Board\'s Feedback tab, and drawing them makes no Studio request', all.kept === null && !!all.dom && all.dom.buttons.includes('File It') && all.dom.buttons.includes("What’s Missing?") && all.calls.length === 0, all);
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: the words outside the lexicon are curly too). As it stood:
  //> ok('SC1b [successor] EVERYONE: on a device that has said nothing, File It and What\'s Missing? are on the Board\'s Feedback tab, and drawing them makes no Studio request', all.kept === null && !!all.dom && all.dom.buttons.includes('File It') && all.dom.buttons.includes("What's Missing?") && all.calls.length === 0, all);

  return; }

  // ---- SC2 ON, but No AI ----
  if (part === 'noai') {
  await seed({ studioOn: true, noAi: true });
  await openBoard();
  const na = { dom: await studioDom(), calls: await studio() };
  ok('SC2a ON with No AI on: nothing drawn, no request (NA7)', na.dom === null && na.calls.length === 0, na);
  // a Card that waits stays in its band with No AI on
  await ev(`window.wrizoPatchEntry('st-b', { boxes: [{ id: 'st-varn', kind: 'text', text: 'Varn\\nA harbour town.', x: 0.42, y: 0.4, w: 0.2, h: 0.12, z: 1 },
    { id: 'st-wait', kind: 'text', text: 'Low Hallow\\nNobody goes to Low Hallow anymore.', x: 0.05, y: 0.6, w: 0.2, h: 0.12, z: 2, cardKind: 'studio-place', fields: { 'studio-from': { e: 'st-wb' }, 'studio-where': 'Not placed yet' } }] }); window.wrizoFlushNow(); null`);
  await app.reload();
  await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board again');
  await sleep(1500);
  const held = await band();
  ok('SC2b with No AI on the Not Placed Yet band stays while it holds a Card (point 8) and the Card stays', !!held && held.n === 1 && /Not Placed Yet/.test(held.text) && (await onBoard()).some((t) => /^Low Hallow/.test(t)), { held, board: await onBoard() });

  return; }

  // ---- SC16b her own Card is DRAWN taller than its stored height ----
  if (part === 'drawn') {
  // PARKED (Fable, Dec 25: the agreement is version 8 once the three that only ask are open, store/tutorDisclosure.ts; whoever agreed before is asked again), here and twice below: seen: '7'
  await seed({ studioOn: true, seen: '8' });   // she has agreed to File It's words (its consent is SC4's own)
  await ev(`window.wrizoPatchEntry('st-b', { boxes: [{ id: 'st-kind', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'studio-place', name: 'Place', fields: [] } }, { id: 'st-varn', kind: 'text', text: 'Varn\\nA harbour town. Tide tables in every kitchen. The fish market opens before light. Three bells for a boat that is late, and nobody sleeps until the last one is in.', x: 0.42, y: 0.3, w: 0.2, h: 0.05, z: 1 }] }); window.wrizoFlushNow(); null`);
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again');
  await openBoard();
  await press('[data-studio-find]'); await press('[data-studio-go]'); await sleep(1300);
  await tick('[data-studio-row="Glass Abbey"]');
  await press('[data-studio-add]'); await sleep(1800);
  const d = await ev("(() => { const f = (p) => [...document.querySelectorAll('.board-canvas .board-box[data-kind=\"text\"]')].find((e) => (e.textContent || '').trim().startsWith(p)); const v = f('Varn'), a = f('Glass Abbey'); if (!v || !a) return null; const rv = v.getBoundingClientRect(), ra = a.getBoundingClientRect(); return { varnBottom: Math.round(rv.top + Math.max(rv.height, v.querySelector('.board-text').scrollHeight)), abbeyTop: Math.round(ra.top), varnDrawn: Math.round(rv.height), canvas: Math.round(document.querySelector('.board-canvas').getBoundingClientRect().width) }; })()");
  ok('SC16b her own Varn is stored short and drawn tall: the Glass Abbey starts at the drawn bottom edge, not over her words', !!d && d.varnDrawn > 0.05 * d.canvas + 20 && Math.abs(d.abbeyTop - d.varnBottom) <= 4, { d });

  return; }

  // ---- SC3..SC11 ON ----
  await seed({ studioOn: true, seen: '4' });
  await openBoard();
  const rect0 = await pageRect();
  const north0 = await northMark();
  const d0 = await studioDom();
  // SUCCESSOR (TUTOR-B, Dec 24; File It, Nick's yes of 1:54 pm): the button is File It now. The old line, verbatim:
  // PARKED: ok('SC3a ON: the two buttons stand under the Feedback tab\'s own lines', !!d0 && d0.view === 'idle' && J(d0.buttons) === J(['Find Places', "What's Missing?"]), d0);
  ok('SC3a [successor] ON: the two buttons stand under the Feedback tab\'s own lines', !!d0 && d0.view === 'idle' && J(d0.buttons) === J(['File It', "What’s Missing?"]), d0);
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: the words outside the lexicon are curly too). As it stood:
  //> ok('SC3a [successor] ON: the two buttons stand under the Feedback tab\'s own lines', !!d0 && d0.view === 'idle' && J(d0.buttons) === J(['File It', "What's Missing?"]), d0);
  await press('[data-studio-find]');
  const d1 = await studioDom();
  const k1 = keyed(d1);
  ok('SC3b "Read Which Pages?" lists her Pages with their word counts; only the linked World Bible starts ticked (rule c)', !!d1 && d1.view === 'pick' && /Read Which Pages\?/i.test(d1.text) && /World Bible/i.test(d1.text) && /Chapter 2/i.test(d1.text) && /words/i.test(d1.text) && k1['st-wb'] === true && k1['st-c2'] === false && !('st-b' in k1), { d1, k1 });
  const travels = () => ev("document.querySelector('[data-studio-travels]')?.textContent.trim() ?? null");
  const tFind = await travels();
  await press('[data-studio] .wz-studio-btn:not(.wz-studio-go)');   // Cancel
  await press('[data-studio-missing]');
  const tMissing = await travels();
  await press('[data-studio] .wz-studio-btn:not(.wz-studio-go)');
  await press('[data-studio-find]');
  // SUCCESSOR (TUTOR-B, Dec 24; File It, Nick's yes of 1:54 pm): the line names the button as it is called now. The old line, verbatim:
  // PARKED: ok('SC19 under the list of Pages, each button says who the Pages go to and what is kept', tFind === 'The Pages you tick go to DeepSeek, a company in China, when you press Find. Only the Cards you add are kept.' && tMissing === "These Pages and this Board's Cards go to DeepSeek, a company in China, when you press What's Missing? Only the Cards you add are kept.", { tFind, tMissing });
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 8:57 pm: the notice names the button as it reads, with curly marks). As it stood:
  //> ok('SC19 [successor] under the list of Pages, each button says who the Pages go to and what is kept', tFind === 'The Pages you tick go to DeepSeek, a company in China, when you press File It. Only the Cards you add are kept.' && tMissing === "These Pages and this Board's Cards go to DeepSeek, a company in China, when you press What's Missing? Only the Cards you add are kept.", { tFind, tMissing });
  // SUCCESSOR (FIX, Jan 1: what she calls a card is a Note). The old line:
  //> ok('SC19 [successor] under the list of Pages, each button says who the Pages go to and what is kept', tFind === 'The Pages you tick go to DeepSeek, a company in China, when you press File It. Only the Cards you add are kept.' && tMissing === "These Pages and this Board’s Cards go to DeepSeek, a company in China, when you press What’s Missing? Only the Cards you add are kept.", { tFind, tMissing });
  ok('SC19 [successor] under the list of Pages, each button says who the Pages go to and what is kept', tFind === 'The Pages you tick go to DeepSeek, a company in China, when you press File It. Only the Notes you add are kept.' && tMissing === "These Pages and this Board’s Notes go to DeepSeek, a company in China, when you press What’s Missing? Only the Notes you add are kept.", { tFind, tMissing });
  // SC4: not agreed yet
  await press('[data-studio-go]');
  await sleep(600);
  const noAgree = { agree: await ev("!!document.querySelector('[data-studio] [data-tutor-agree]')"), calls: await studio() };
  ok('SC4a she has not agreed: Find sends nothing and the agreement shows', noAgree.agree === true && noAgree.calls.length === 0, noAgree);
  await press('[data-studio] [data-tutor-agree-yes]');
  await press('[data-studio-go]');
  await sleep(1200);
  const c1 = await studio();
  ok('SC4b after "I Agree" one press sends one request to Find, with ONLY the ticked Page and only the key "pages" (SK1)', c1.length === 1 && c1[0].url === 'studio-find' && J(c1[0].keys) === J(['pages']) && J(c1[0].pages) === J(['st-wb']), c1);
  // SC5
  const d2 = await studioDom();
  const rows = await ev("[...document.querySelectorAll('[data-studio] .wz-studio-row')].map((r) => ({ name: r.querySelector('.wz-studio-slip-name')?.textContent, on: r.getAttribute('data-on-board') === 'true', text: r.querySelector('.wz-studio-slip-text')?.textContent }))");
  const k2 = keyed(d2);
  // SUCCESSOR (TUTOR-B, Dec 24; File It, Nick's yes of 1:54 pm): a name with a Card is no longer offered. The old line, verbatim:
  // PARKED: ok('SC5a seven places on paper with her whole sentence each; Varn is On This Board and cannot be ticked', rows.length === 7 && rows.every((r) => S.includes(r.text)) && rows.find((r) => r.name === 'Varn')?.on === true && !('Varn' in k2) && /On This Board/i.test(d2.text), { rows, k2 });
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('SC5a [successor] six places to file, each with her whole sentence; Varn has a Card already, is not offered and is counted', rows.length === 6 && rows.every((r) => S.includes(r.text)) && !rows.some((r) => r.name === 'Varn') && /1 already has a Card\./.test(d2.text), { rows, text: d2.text });
  ok('SC5a [successor] six places to file, each with her whole sentence; Varn has a Note already, is not offered and is counted', rows.length === 6 && rows.every((r) => S.includes(r.text)) && !rows.some((r) => r.name === 'Varn') && /1 already has a Note\./.test(d2.text), { rows, text: d2.text });
  // SUCCESSOR (TUTOR-B, Dec 24; File It, Nick's yes of 1:54 pm): the button says Add Cards, each to its own Board. The old line, verbatim:
  // PARKED: ok('SC5b every row starts UNTICKED, and "Add to Board" says 0 and is off (rule d)', Object.values(k2).length === 6 && Object.values(k2).every((v) => v === false) && (await ev("document.querySelector('[data-studio-add]')?.disabled === true")) && /Add to Board · 0/.test(d2.text), { k2 });
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('SC5b [successor] every row starts UNTICKED, and "Add to Board" says 0 and is off (rule d)', Object.values(k2).length === 6 && Object.values(k2).every((v) => v === false) && (await ev("document.querySelector('[data-studio-add]')?.disabled === true")) && /Add Cards · 0/.test(d2.text), { k2 });
  ok('SC5b [successor] every row starts UNTICKED, and "Add to Board" says 0 and is off (rule d)', Object.values(k2).length === 6 && Object.values(k2).every((v) => v === false) && (await ev("document.querySelector('[data-studio-add]')?.disabled === true")) && /Add Notes · 0/.test(d2.text), { k2 });
  // SC20: on a large screen the list takes the size table's sizes, as Where Did I Say That? does beside it
  await app.emulateDpr(1, 2560, 1250); await sleep(900);
  const big = await ev("(() => { const box = document.querySelector('[data-studio]'); if (!box) return null; const px = (s) => { const e = box.querySelector(s); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; }; return { words: parseFloat(getComputedStyle(box).getPropertyValue('--sz-menu-row-words')) || 0, name: px('.wz-studio-slip-name'), slip: px('.wz-studio-slip'), head: px('.wz-studio-h') || px('.wz-studio-over') }; })()");
  ok('SC20 at 2560 the names, the sentences and the headings take the size table\'s sizes', !!big && big.slip >= 14.5 && big.name >= 14.5 && big.head >= 12.5, big);
  await app.emulateDpr(1, 1366, 768); await sleep(900);
  // SC6
  const before = await onBoard();
  for (const n of ["Orrin's Ford", 'Glass Abbey', 'Kettle Pass']) await tick(`[data-studio-row="${n.replace(/'/g, "\\'")}"]`);
  const d3 = await studioDom();
  await press('[data-studio-add]');
  await sleep(1500);
  const after = await onBoard();
  const cards = await storedCards();
  const rect1 = await pageRect();
  const mine = cards.filter((c) => c.kind === 'studio-place');
  // SUCCESSOR (TUTOR-B, Dec 24; File It, Nick's yes of 1:54 pm): the button says Add Cards. The old line, verbatim:
  // PARKED: ok('SC6a three ticks and Add to Board: three Cards stand beside hers, drawn on the Board and stored, each with its name and her sentence and the link to its Page', /Add to Board · 3/.test(d3.text) && mine.length === 3 && ["Orrin's Ford", 'Glass Abbey', 'Kettle Pass'].every((n) => mine.some((c) => c.name === n && S.includes(c.text.split('\n')[1]) && c.fields?.['studio-from']?.e === 'st-wb')) && after.length === before.length + 3 && cards.length === 5, { before, after, mine });
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('SC6a [successor] three ticks and Add to Board: three Cards stand beside hers, drawn on the Board and stored, each with its name and her sentence and the link to its Page', /Add Cards · 3/.test(d3.text) && mine.length === 3 && ["Orrin's Ford", 'Glass Abbey', 'Kettle Pass'].every((n) => mine.some((c) => c.name === n && S.includes(c.text.split('\n')[1]) && c.fields?.['studio-from']?.e === 'st-wb')) && after.length === before.length + 3 && cards.length === 5, { before, after, mine });
  ok('SC6a [successor] three ticks and Add to Board: three Notes stand beside hers, drawn on the Board and stored, each with its name and her sentence and the link to its Page', /Add Notes · 3/.test(d3.text) && mine.length === 3 && ["Orrin's Ford", 'Glass Abbey', 'Kettle Pass'].every((n) => mine.some((c) => c.name === n && S.includes(c.text.split('\n')[1]) && c.fields?.['studio-from']?.e === 'st-wb')) && after.length === before.length + 3 && cards.length === 5, { before, after, mine });
  ok('SC6b PAGE IS PRIMARY: the Board\'s own rect did not change when the panel added them', J(rect0) === J(rect1) && !!rect0, { rect0, rect1 });
  // the Cards as drawn, in the canvas's own px
  const drawnCards = () => ev("(() => [...document.querySelectorAll('.board-canvas .board-box[data-kind=\"text\"]')].map((b) => { const r = b.getBoundingClientRect(); const t = b.querySelector('.board-text'); return { id: b.dataset.boxId, name: (t?.textContent || '').trim().slice(0, 14), l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.top + Math.max(r.height, t ? t.scrollHeight : 0)) }; }))()");
  const drawn1 = await drawnCards();
  const placeIds = new Set(mine.map((c) => c.id));
  const covered = [];
  for (let i = 0; i < drawn1.length; i += 1) for (let j = i + 1; j < drawn1.length; j += 1) {
    const p = drawn1[i], q = drawn1[j];
    if ((placeIds.has(p.id) || placeIds.has(q.id)) && p.l < q.r - 1 && q.l < p.r - 1 && p.t < q.b - 1 && q.t < p.b - 1) covered.push(`${p.name} / ${q.name}`);
  }
  const varnD = drawn1.find((c) => c.id === 'st-varn'); const abbeyD = drawn1.find((c) => c.name.startsWith('Glass Abbey'));
  ok('SC16 as drawn, no Card Studio placed covers another Card, hers included, and the Glass Abbey starts at the bottom edge of her Varn', drawn1.length === 5 && covered.length === 0 && !!varnD && !!abbeyD && Math.abs(abbeyD.t - varnD.b) <= 4, { covered, varnD, abbeyD, drawn1 });
  // the chip
  const chips = () => ev("[...document.querySelectorAll('.board-canvas .board-box[data-kind=\"text\"]')].map((b) => { const t = b.querySelector('.board-text'); const c = getComputedStyle(t, '::after'); return { id: b.dataset.boxId, attr: t.getAttribute('data-studio-from'), content: c.content, display: c.display, fits: t.scrollHeight <= t.clientHeight + 2 }; })");
  const chip1 = await chips();
  ok('SC18a each Place Card\'s face shows its Page, "World Bible", inside the Card with room for it; her own two Cards show none; nothing of it is stored', chip1.length === 5 && chip1.every((c) => (placeIds.has(c.id) ? c.attr === 'World Bible' && c.content === '"World Bible"' && c.display === 'block' && c.fits : c.attr === null)) && mine.every((c) => !c.text.includes('World Bible')), { chip1 });
  const west = mine.find((c) => c.name === "Orrin's Ford"); const north = mine.find((c) => c.name === 'Kettle Pass'); const inside = mine.find((c) => c.name === 'Glass Abbey');
  // PARKED (Fable, Dec 15, 2:02 pm, mend 1: "inside" no longer tucks over her Card), verbatim:
  // ok('SC6c Orrin\'s Ford stands west of Varn, Kettle Pass north of Orrin\'s Ford, the Glass Abbey tucks inside Varn (her sentences say so)', west.x < 0.42 && Math.abs(west.y - 0.4) < 0.02 && north.y < west.y && Math.abs(north.x - west.x) < 0.02 && inside.x >= 0.42 && inside.x < 0.62 && inside.y > 0.4 && inside.y < 0.52, { west, north, inside });
  ok('SC6c [successor] Orrin\'s Ford stands west of Varn, Kettle Pass north of Orrin\'s Ford, the Glass Abbey under Varn\'s bottom edge (her sentences say so)', west.x < 0.42 && Math.abs(west.y - 0.4) < 0.02 && north.y < west.y && Math.abs(north.x - west.x) < 0.02 && inside.x >= 0.42 && inside.x < 0.62 && inside.y >= 0.5195, { west, north, inside });
  const added = await ev("document.querySelector('[data-studio-added]')?.textContent.replace(/\\s+/g, ' ').trim() ?? null");
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('SC6d the panel says "3 Cards added · Undo"', /^3 Cards added · Undo$/.test(added ?? ''), added);
  ok('SC6d the panel says "3 Notes added · Undo"', /^3 Notes added · Undo$/.test(added ?? ''), added);
  const north1 = await northMark();
  // SC17 the north mark at another zoom
  const northSize = () => ev("(() => { const n = document.querySelector('.board-canvas [data-studio-north]'); if (!n) return null; const r = n.getBoundingClientRect(); return { h: Math.round(r.height * 10) / 10, w: Math.round(r.width * 10) / 10, zoom: Number(document.querySelector('.board-canvas').style.getPropertyValue('--f3-zoom') || 1) }; })()");
  const size1 = await northSize();
  await ev('document.activeElement && document.activeElement.blur(); null');
  for (let k = 0; k < 3; k += 1) { await app.keyCombo('-', { ctrl: true }); await sleep(700); }
  const size2 = await northSize();
  await app.keyCombo('0', { ctrl: true }); await sleep(900);
  const size3 = await northSize();
  ok('SC17 the north mark is one readable size on screen, at true size, with the Board zoomed out and back again', !!size1 && !!size2 && !!size3 && size1.zoom === 1 && size2.zoom < 0.75 && size3.zoom === 1 && size1.h >= 20 && Math.abs(size2.h - size1.h) <= 1.5 && Math.abs(size2.w - size1.w) <= 1.5, { size1, size2, size3 });
  if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press((await ev("!!document.querySelector('[data-board-edge=feedback]')")) ? '[data-board-edge="feedback"]' : '.wz-tutor-grip'); await sleep(900); }
  // SC7 Undo
  await press('[data-studio-undo]');
  await sleep(1500);
  const afterUndo = await onBoard();
  const live = await storedCards();
  const gone = await storedCards(false);
  ok('SC7a Undo takes exactly those three Cards off the Board (drawn and stored as deleted); her two Cards stay', J(afterUndo) === J(before) && live.length === 2 && gone.length === 3 && gone.every((c) => c.kind === 'studio-place'), { afterUndo, live, gone });
  const north2 = await northMark();
  ok('SC12 the north mark: none on a Board with no Place Card, "N" at the top of the Board while placed Cards stand (it takes no pointer and is not stored), none again after Undo', north0 === null && !!north1 && /^N/.test(north1.text) && north1.label === 'North is up' && north1.top >= 0 && north1.top < 60 && north1.events === 'none' && north2 === null && !/studio-north|North is up/.test(J(await stored())), { north0, north1, north2 });
  await press('[data-studio-find]'); await press('[data-studio-go]'); await sleep(1000);
  const d4 = await studioDom();
  const k4 = keyed(d4);
  ok('SC7b after Undo the three places are offered again (not On This Board)', Object.keys(k4).length === 6 && d4.view === 'find', { k4 });

  // ---- SC8 a new visit: nothing kept ----
  await tick('[data-studio-row="Salt Marsh"]');
  await ev("location.hash = '#/'"); await sleep(1500);
  await ev("location.hash = '#/page/st-b'");
  await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board again'); await sleep(1500);
  if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press((await ev("!!document.querySelector('[data-board-edge=feedback]')")) ? '[data-board-edge="feedback"]' : '.wz-tutor-grip'); await sleep(900); }
  await press('[data-studio-find]');
  const k5 = keyed(await studioDom());
  const keysOfStorage = await ev("Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])");
  const leaks = keysOfStorage.filter(([k, v]) => k !== 'writer-studio-journal-entries' && /Salt Marsh|Orrin|asked/i.test(v)).map(([k]) => k);
  ok('SC8 a new visit starts again with only the linked Page ticked; nothing of the press (list, rows, ticks) is in the browser\'s storage but the Cards', k5['st-wb'] === true && k5['st-c2'] === false && leaks.length === 0, { k5, leaks });
  await press('[data-studio] .wz-studio-btn:not(.wz-studio-go)');   // Cancel

  // ---- SC9 both Pages ticked: the Pages disagree ----
  await press('[data-studio-find]');
  await tick('[data-studio-page="st-c2"]');
  await press('[data-studio-go]'); await sleep(1200);
  const asked = await ev("(() => { const a = document.querySelector('[data-studio-asked]'); return a ? { text: a.innerText.replace(/\\s+/g, ' ').trim(), slips: [...a.querySelectorAll('.wz-studio-slip')].map((s) => s.textContent.trim()) } : null; })()");
  ok('SC9a the Pages disagree about the Salt Marsh: the app asks in its own line, tagged Asked, with her two sentences side by side, and picks neither (FP11)', !!asked && /Asked/i.test(asked.text) && /Salt Marsh is north of Varn in World Bible and south of Varn in Chapter 2\. Which is right\?/.test(asked.text) && asked.slips.length === 2 && asked.slips.some((x) => x.includes(S[4])) && asked.slips.some((x) => x.includes(C2)), asked);
  await tick('[data-studio-row="Salt Marsh"]'); await tick('[data-studio-row="Kettle Pass"]'); await tick('[data-studio-row="Orrin\'s Ford"]');
  const foot = await ev("document.querySelector('[data-studio] .wz-studio-foot .wz-studio-line')?.textContent ?? null");
  await press('[data-studio-add]'); await sleep(1500);
  const cards2 = (await storedCards()).filter((c) => c.kind === 'studio-place');
  const marsh = cards2.find((c) => c.name === 'Salt Marsh');
  const waitBand = await band();
  ok('SC9b the Salt Marsh waits in Not Placed Yet (a field says so, it stands in the band below the others) while Orrin\'s Ford and Kettle Pass are placed; the footer says so', /Salt Marsh waits in Not Placed Yet until your Pages agree\./.test(foot ?? '') && marsh?.fields?.['studio-where'] === 'Not placed yet' && marsh.y > 0.5 && !!waitBand && waitBand.n === 1 && cards2.length === 3 && cards2.filter((c) => c.fields?.['studio-where']).length === 1, { foot, marsh, waitBand, n: cards2.length });
  // the Card in the band survives No AI
  await ev("window.wrizoPrefs.set('noAi', { on: true }); null"); await sleep(800);
  const afterNoAi = { dom: await studioDom(), band: await band(), board: await onBoard() };
  ok('SC9c turning No AI on takes the buttons away at once; the Cards stay and so does the band', afterNoAi.dom === null && afterNoAi.band?.n === 1 && afterNoAi.board.some((t) => /^Salt Marsh/.test(t)), afterNoAi);
  await ev("window.wrizoPrefs.set('noAi', { on: false }); null"); await sleep(800);

  // ---- SC13 she moves the Card that waits ----
  await sleep(3200);
  const w0 = (await storedCards()).find((c) => c.name === 'Salt Marsh');
  const moved = await dragCard('Salt Marsh', 140, -90);
  const w1 = (await storedCards()).find((c) => c.name === 'Salt Marsh');
  const bandAfterMove = await band();
  ok('SC13a she moves the waiting Salt Marsh: it stays where she put it, the "Not placed yet" marker is gone by itself, its link to the Page stays, and the band goes with its last Card (SP5)', moved && w0?.fields?.['studio-where'] === 'Not placed yet' && (w1.x !== w0.x || w1.y !== w0.y) && !('studio-where' in (w1.fields || {})) && w1.fields?.['studio-from']?.e === w0.fields?.['studio-from']?.e && !!w1.fields?.['studio-from'] && bandAfterMove === null, { moved, w0, w1, bandAfterMove });
  await ev('document.activeElement && document.activeElement.blur(); null');
  await app.keyCombo('z');
  await sleep(3200);
  const w2 = (await storedCards()).find((c) => c.name === 'Salt Marsh');
  const bandAfterUndo = await band();
  ok('SC13b Ctrl+Z puts it back where it was, waiting, and the band is back', w2?.x === w0.x && w2?.y === w0.y && w2?.fields?.['studio-where'] === 'Not placed yet' && bandAfterUndo?.n === 1, { w0, w2, bandAfterUndo });

  // ---- SC15 the opened Card ----
  const openCard = async (name) => {
    const p = await ev(`(() => { const b = [...document.querySelectorAll('.board-canvas .board-box[data-kind="text"]')].find((e) => (e.textContent || '').trim().startsWith(${J(name)})); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 14 }; })()`);
    if (!p) { unreached.push('open ' + name); return false; }
    await sleep(400);
    await app.mouseMove(p.x, p.y);
    for (const n of [1, 2]) {
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: n, pointerType: 'mouse' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: n, pointerType: 'mouse' });
    }
    return until("!!document.querySelector('.board-popup-done')", 'the opened Card', 8000);
  };
  const facts = () => ev("(() => { const f = document.querySelector('[data-studio-facts]'); return f ? [...f.querySelectorAll('[data-studio-fact]')].map((r) => `${r.querySelector('dt')?.textContent.trim()}: ${r.querySelector('dd [data-studio-value]')?.textContent.trim()}`) : null; })()");
  const openedW = await openCard('Salt Marsh');
  const f1 = openedW ? await facts() : null;
  const cleared = openedW && await press('[data-studio-where-clear]');
  const f2 = openedW ? await facts() : null;
  if (openedW) { await press('.board-popup-done'); await sleep(3200); }
  const w3 = (await storedCards()).find((c) => c.name === 'Salt Marsh');
  ok('SC15a the opened waiting Card shows Place, From her Page and Where, with no ?plans=1; Where clears by hand there: the marker goes, the link stays, the Card stays where it stood, the band goes', J(f1) === J(['Kind: Place', 'From: World Bible', 'Where: Not placed yet']) && cleared && J(f2) === J(['Kind: Place', 'From: World Bible']) && !!w3 && !('studio-where' in (w3.fields || {})) && w3.fields?.['studio-from']?.e === 'st-wb' && w3.x === w0.x && w3.y === w0.y && (await band()) === null, { openedW, f1, cleared, f2, w3, w0 });
  // SC18b the chip is the Card's own face: a press on it drags and opens the Card
  const onChip = () => ev("(() => { const b = [...document.querySelectorAll('.board-canvas .board-box[data-kind=\"text\"]')].find((e) => (e.textContent || '').trim().startsWith('Salt Marsh')); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = r.left + 40, y = r.bottom - 14; const h = document.elementFromPoint(x, y); return { x, y, face: !!h && h === b.querySelector('.board-text') }; })()");
  const c0 = await onChip();
  if (c0) {
    await sleep(300);
    await app.mouseMove(c0.x, c0.y);
    for (const n of [1, 2]) {
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: c0.x, y: c0.y, button: 'left', buttons: 1, clickCount: n, pointerType: 'mouse' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c0.x, y: c0.y, button: 'left', buttons: 0, clickCount: n, pointerType: 'mouse' });
    }
  }
  const chipOpened = !!c0 && await until("!!document.querySelector('.board-popup-done')", 'the Card opened from its chip', 8000);
  if (chipOpened) { await press('.board-popup-done'); await sleep(3200); }
  const g0 = (await storedCards()).find((c) => c.name === 'Salt Marsh');
  const c1b = await onChip();
  if (c1b) {
    await sleep(300);
    await app.mouseMove(c1b.x, c1b.y); await app.mouseDown(c1b.x, c1b.y);
    for (let i = 1; i <= 12; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c1b.x + (60 * i) / 12, y: c1b.y + (40 * i) / 12, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
    await app.mouseUp(c1b.x + 60, c1b.y + 40);
    await sleep(3200);
  }
  const g1 = (await storedCards()).find((c) => c.name === 'Salt Marsh');
  ok('SC18b a press on the chip is a press on the Card: a double press opens it and a drag moves it', !!c0 && c0.face && chipOpened && !!g0 && !!g1 && (g1.x !== g0.x || g1.y !== g0.y), { c0, chipOpened, g0, g1 });
  const openedHers = await openCard('Varn');
  const f3 = openedHers ? await facts() : 'not opened';
  if (openedHers) { await press('.board-popup-done'); await sleep(900); }
  ok('SC15b a Card of her own, opened, shows none of it', openedHers && f3 === null, { openedHers, f3 });

  if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press((await ev("!!document.querySelector('[data-board-edge=feedback]')")) ? '[data-board-edge="feedback"]' : '.wz-tutor-grip'); await sleep(900); }   // a drag on the Board shuts the menu; she opens it again
  // ---- SC10 What's Missing? ----
  const callsBefore = (await studio()).length;
  await press('[data-studio-missing]');
  await press('[data-studio-go]'); await sleep(1300);
  const m = await studio();
  const q = await ev("[...document.querySelectorAll('[data-studio-question]')].map((e) => e.textContent.replace(/\\s+/g, ' ').trim())");
  const mdom = await studioDom();
  const store2 = await ev("Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])");
  const stored2 = store2.filter(([, v]) => QUESTIONS.some((x) => v.includes(x))).map(([k]) => k);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('SC10a What\'s Missing? shows five questions tagged Asked, with "Not kept."; none is stored anywhere', q.length === 5 && q.every((t, i) => t.includes(QUESTIONS[i]) && /^Asked/i.test(t)) && /Not kept\. Answer on a Card or a Page of your own\./.test(mdom.text) && stored2.length === 0, { q, stored2 });
  ok('SC10a What\'s Missing? shows five questions tagged Asked, with "Not kept."; none is stored anywhere', q.length === 5 && q.every((t, i) => t.includes(QUESTIONS[i]) && /^Asked/i.test(t)) && /Not kept\. Answer on a Note or a Page of your own\./.test(mdom.text) && stored2.length === 0, { q, stored2 });
  const last = m[m.length - 1];
  ok('SC10b the request is to What\'s Missing? with the keys "cards" and "pages" only: the ticked Pages and this Board\'s Cards, by name, and nothing else (SK2)', m.length === callsBefore + 1 && last.url === 'studio-missing' && J(last.keys) === J(['cards', 'pages']) && J(last.pages) === J(['st-wb']) && last.cards.includes('Varn') && last.cards.includes('Who taxes the harbour?'), last);

  // ---- SC14 every question dropped ----
  await ev("window.__questions = []; null");
  await press('[data-studio-again]'); await press('[data-studio-go]'); await sleep(1100);
  const empty = await studioDom();
  ok('SC14 every question dropped: the app says so in its own line, with Ask Again still there, and no count of nothing (WM6)', empty?.view === 'missing' && /No questions for those Pages\./.test(empty.text) && !/0 questions/.test(empty.text) && empty.buttons.includes('Ask Again'), empty);

  // ---- SC11 a failure ----
  await ev("window.__mode = 'fail'; null");
  await press('[data-studio-again]'); await press('[data-studio-go]'); await sleep(1000);
  const failed = await studioDom();
  const cardsAfterFail = (await storedCards()).length;
  ok('SC11a a request that fails says so in a line and changes nothing', failed.view === 'note' && /could not answer/i.test(failed.text) && cardsAfterFail === cards2.length + 2, { failed, cardsAfterFail });
  await ev("window.__mode = 'limit'; null");
  await press('[data-studio] .wz-studio-btn'); await press('[data-studio-missing]'); await press('[data-studio-go]'); await sleep(1000);
  const limited = await studioDom();
  ok('SC11b the Tutor\'s daily limit is a line of its own', limited.view === 'note' && /limit/i.test(limited.text), limited);

  // ---- SC21 File It: people and dates too, each on its own Board, and one Undo ----
  await seed({ studioOn: true, seen: '8' });
  await ev(`window.__people = [{ name: 'Orrin', sentence: ${J(S[1])}, pageId: 'st-wb' }]; window.__events = [{ when: 'On clear nights', sentence: ${J(S[6])}, pageId: 'st-wb' }]; null`);
  // and this Board holds no Place kind: a Places Board is made for the place
  await ev("window.wrizoPatchEntry('st-b', { boxes: JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'st-b').boxes.filter((b) => b.id !== 'st-kind') }); window.wrizoFlushNow(); null");
  await openBoard();
  await press('[data-studio-find]'); await press('[data-studio-go]'); await sleep(1300);
  const groups = await ev("[...document.querySelectorAll('[data-studio-group]')].map((g) => g.dataset.studioGroup + ':' + g.querySelectorAll('.wz-studio-row').length)");
  await tick('[data-studio-row="Orrin"]'); await tick('[data-studio-row="On clear nights"]'); await tick('[data-studio-row="Tern Light"]');
  await press('[data-studio-add]'); await sleep(1800);
  const all = () => ev("(() => { window.wrizoFlushNow?.(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').map((e) => ({ id: e.id, name: e.text, gone: !!e.deletedAt, cards: (e.boxes || []).filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => ({ text: b.text, kind: b.cardKind, fields: b.fields })) })); })()");
  const after21 = await all();
  const person = after21.find((b) => b.cards.some((c) => c.kind === 'person' && c.text.startsWith('Orrin\n')));
  const time = after21.find((b) => b.cards.some((c) => c.text === S[6] && Object.values(c.fields || {}).includes('On clear nights')));
  const placesBoard = after21.find((b) => b.name === 'Places' && b.cards.some((c) => c.text.startsWith('Tern Light\n')));
  ok('SC21c a place goes on a Places Board, made where the Project has none', !!placesBoard && placesBoard.id !== 'st-b', { after21 });
  ok('SC21a one list in three groups; a person is filed on a People Board and a dated event on a Timeline Board, both made where the Project had none, each in her words', J(groups) === J(['places:6', 'people:1', 'timeline:1']) && !!person && !!time && person.id !== 'st-b' && time.id !== 'st-b' && person.id !== time.id, { groups, after21 });
  await press('[data-studio-undo]'); await sleep(1500);
  const undone21 = await all();
  ok('SC21b one Undo takes the whole press back, the Boards it made with it', !!person && !!time && undone21.filter((b) => b.id === person.id || b.id === time.id).every((b) => b.gone), { undone21 });

  // ---- SC22 "has a Card already" by the app's one rule for names (Fable, Dec 24, 3:16 pm) ----
  await seed({ studioOn: true, seen: '8' });
  await ev(`window.wrizoPatchEntry('st-b', { boxes: [...JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'st-b').boxes,
    { id: 'st-abbey', kind: 'text', text: 'the glass abbey', x: 0.05, y: 0.05, w: 0.2, h: 0.08, z: 8 }, { id: 'st-orrin', kind: 'text', text: 'Orrin Vale', x: 0.05, y: 0.2, w: 0.2, h: 0.08, z: 9 }] }); window.wrizoFlushNow(); null`);
  await ev(`window.__people = [{ name: 'Orrin', sentence: ${J(S[1])}, pageId: 'st-wb' }, { name: 'Ash', sentence: ${J(S[0])}, pageId: 'st-wb' }]; window.__events = []; null`);
  await openBoard();
  await press('[data-studio-find]'); await press('[data-studio-go]'); await sleep(1300);
  const list22 = await ev("({ names: [...document.querySelectorAll('[data-studio] .wz-studio-row .wz-studio-slip-name')].map((e) => e.textContent), people: [...document.querySelectorAll('[data-studio-group=people] .wz-studio-slip-name')].map((e) => e.textContent), near: [...document.querySelectorAll('[data-studio-near]')].map((e) => e.textContent), had: document.querySelector('[data-studio-had]')?.textContent.trim() ?? '' })");
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('SC22 a Card of hers names a place by the app\'s rule ("the glass abbey" is the Glass Abbey); a name that is one word of a Card\'s is offered last and says so', !list22.names.includes('Glass Abbey') && list22.had === '2 already have a Card.' && J(list22.people) === J(['Ash', 'Orrin']) && J(list22.near) === J(['Orrin Vale has a Card.']), list22);
  ok('SC22 a Card of hers names a place by the app\'s rule ("the glass abbey" is the Glass Abbey); a name that is one word of a Card\'s is offered last and says so', !list22.names.includes('Glass Abbey') && list22.had === '2 already have a Note.' && J(list22.people) === J(['Ash', 'Orrin']) && J(list22.near) === J(['Orrin Vale has a Note.']), list22);

  ok('SC0 every control pressed was reached by a real pointer', unreached.length === 0, unreached);
}

for (const part of ['off', 'everyone', 'noai', 'drawn', 'on']) {
  try { await withHarness((app) => run(app, part)); } catch (e) { ok(`RUN ${part}: the scenario ran to its end`, false, String(e?.stack || e).slice(0, 500)); }
}
let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 700)}]`}`); }
console.log(fails === 0 ? `\nSTUDIO-SCREEN VERIFY: PASS (${checks.length} checks)` : `\nSTUDIO-SCREEN VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
