// STUDIO'S DICE ON A BOARD, THE SCREEN (TUTOR-B; Fable, Dec 22, 12:05 pm: "Nick said yes to STUDIO's first slice, so the door is yours": one small dice mark at the foot of every Board, laid over the canvas as the zoom bar is
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
// and clear of it; a tray with Roll, Room and Names; shut at every visit, nothing remembered; not in the Feedback tab, and "No AI" leaves it alone). The real app, a real pointer. The D numbers are the plan's.
//   D7   no press makes a request of its own: fetch, XHR and beacons are recorded across every press; the only ones allowed are the app's own save and settings calls (it makes them with no tray at all), and none of
//        those carries a rolled name she did not press. A probe the check sends itself proves the record sees a request
//   D8   with No AI on the mark and the tray are there and work; the Board keeps its Feedback tab (Fable, Dec 25, 9:44 pm; it was gone before)
//   D9   rolling and forging write nothing: the browser's storage is the same, key for key, and so no rolled word is anywhere a request could read it from (D10)
//   D11  the tray's file is not loaded until the mark is first pressed, then exactly one new file is; a Page opened cold loads none
//   D12  nothing in the tray can be selected or dragged, so no rolled word can be carried to a Page
//   D14  the Board does not move, resize or remount as the tray opens and shuts
//   D15  a pressed name: into an empty selected Card as its first line, else a new Card of her own (no kind, no marker), seen above the tray; a Card of hers with words is never written over; Undo takes back exactly that
//   D16  a pressed rolled word fills the selected Card's empty field of that name, and only then; a filled field and a Card without the field leave the word only to read; Undo clears it
//   D25  on a Person Card, Role, Manner and Want are only to read: a press writes nothing, even into a field of that name she added herself (Fable, Dec 22, 8:18 pm; the Place Card brief, case 14)
//   D17  at 1366 and 2560 the mark is clear of the zoom bar and the resize corner, and the open tray is clear of the zoom bar and inside the Board's frame
//   D18  the tray is shut at every visit
//   D19  Roll: a locked line keeps its word and every other line changes; a person and the room have their own lines
//   D20  typing in the tray never reaches the Board's keys: Backspace keeps the selected Card, Escape shuts the tray
//   D21  no dashes and no edge on what was rolled: a name and a rolled line stand on a quiet fill (Fable, Dec 22, 12:52 pm)
//   D22  in Nomad the mark, the tray and everything in it have square corners
//   D23  the Board's own Undo, up from an earlier move, is put away by a dice press: it must not take back the move for the name (Fable, 1:52 pm)
//   D26  by day, in Machina and Arbor, the tray stands on the dark bar (the top bar's own ground) and its words and its green read 4.5 to 1 or better on it (the Wrizors' world-a-05; Fable, Dec 22, 8:58 pm)
//   D24  the helping green reads, 4.5 to 1 or better, in every theme by day and by night, wherever Studio writes with it: the tray's tag, the Tutor's "Asked" tag, the Board's "Not Placed Yet" 
// RED on the tree without the build. Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/studio-dice-screen.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const SAMPLES = 'Varn Orrin Kettle Maren Hallow';
const TRAY = '[data-dice-tray]';

async function run(app, part) {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const press = async (sel, wait = 400) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + Math.min(r.height / 2, 14)); const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : { covered: h ? h.tagName + '.' + h.className : 'nothing' }; })()`);
    if (!at || at.covered) { unreached.push(sel + ': ' + (at ? 'covered by ' + at.covered : 'not there')); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(wait);
    return true;
  };
  const card = (id) => `.board-box[data-box-id="${id}"]`;
  const stored = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'dc-b'); return (e?.boxes ?? []).filter((b) => b.kind === 'text').map((b) => ({ id: b.id, text: b.text ?? '', kind: b.cardKind ?? null, fields: b.fields ?? null, gone: !!b.deletedAt })); })()");
  const storage = () => ev("JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])))");
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; })()`);
  const apart = (a, b) => !!a && !!b && (a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);
  const loaded = () => ev("performance.getEntriesByType('resource').map((e) => e.name.split('/').pop()).filter((n) => /studioDice/i.test(n))");
  const trayOpen = () => ev(`(() => { const t = document.querySelector(${J(TRAY)}); return !!t && !t.hidden && t.getBoundingClientRect().height > 0; })()`);
  const names = () => ev("[...document.querySelectorAll('[data-dice-name]')].map((e) => e.textContent.trim())");
  const lines = () => ev("Object.fromEntries([...document.querySelectorAll('[data-dice-line]')].map((l) => [l.getAttribute('data-dice-line'), l.getAttribute('data-word')]))");
  const fillable = () => ev("[...document.querySelectorAll('button[data-dice-word]')].map((b) => b.getAttribute('data-dice-word'))");
  const typeIn = async (text) => { await press('[data-dice-samples]', 200); await app.cdp('Input.insertText', { text }); await sleep(250); };
  const SPY = `(() => { window.__calls = []; const note = (url, body) => window.__calls.push({ url: String(url), body: typeof body === 'string' ? body : '' });
    const f = window.fetch; window.fetch = (u, o) => { note(u?.url ?? u, o?.body); return f(u, o); };
    const open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.open = function (m, u) { this.__u = u; return open.apply(this, arguments); }; XMLHttpRequest.prototype.send = function (d) { note(this.__u, d); return send.apply(this, arguments); };
    const b = navigator.sendBeacon?.bind(navigator); if (b) navigator.sendBeacon = (u, d) => { note(u, d); return b(u, d); }; null; })()`;
  // the app's own: it saves and reads her settings by these with or without the tray (the run of this check on the tree with no dice saw all three)
  const OWN = ['/api/sync', '/api/prefs', '/api/rail'];
  const calls = () => ev('window.__calls.slice()');
  const others = (list) => list.map((c) => c.url.replace(/^https?:\/\/[^/]+/, '').split('?')[0]).filter((u) => !OWN.includes(u));

  const seed = async ({ noAi = false, width = 1366, height = 768 } = {}) => {
    await app.emulateDpr(1, width, height);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null`);
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await ev(`(() => { const at = '2026-04-01T00:00:00.000Z';
      window.wrizoCreateJournalPage({ id: 'dc-p', text: 'A Page\\nIts words.', origin: 'loose', source: 'page', createdAt: at });
      window.wrizoCreateJournalPage({ id: 'dc-b', text: 'Salt road', pageType: 'board', origin: 'loose', source: 'page', createdAt: at, boxes: [
        { id: 'kind-k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, cardKindDef: { id: 'k1', name: 'Place', fields: [{ id: 'f-size', name: 'Size', type: 'text' }, { id: 'f-cond', name: 'Condition', type: 'text' }] } },
        { id: 'dc-varn', kind: 'text', text: 'Varn\\nA harbour town.', x: 0.03, y: 0.03, w: 0.2, h: 0.1, z: 1 },
        { id: 'dc-empty', kind: 'text', text: '', x: 0.28, y: 0.03, w: 0.2, h: 0.08, z: 2 },
        { id: 'dc-port', kind: 'text', text: 'Port Ash', x: 0.53, y: 0.03, w: 0.2, h: 0.1, z: 3, cardKind: 'k1', fields: { 'f-cond': 'very old' } },
      ] });
      ${noAi ? "window.wrizoPrefs.set('noAi', { on: true });" : ''}
      window.wrizoFlushNow(); return null; })()`);
  };
  const openBoard = async () => {
    await ev("location.hash = '#/page/dc-b'");
    await until(`!!document.querySelector(${J(card('dc-varn'))}) && !document.querySelector('.wz-splash')`, 'the Board');
    await sleep(1500);
  };

  if (part === 'load') {
    await seed();
    await openBoard();
    await ev(`(() => { const c = document.querySelector('.board-canvas'); c.__dice = 1; return null; })()`);
    const before = { files: await loaded(), canvas: await rect('.board-canvas-wrap'), mark: await rect('[data-dice-mark]'), zoom: await rect('.board-zoom'), corner: await rect('.board-canvas-resize-handle'), tray: await trayOpen() };
    ok('D14a a Board has one small dice mark at its foot, and the tray is shut', !!before.mark && before.mark.w <= 44 && before.mark.h <= 44 && before.tray === false, before);
    ok('D17a at 1366 the mark is clear of the zoom bar and the resize corner', apart(before.mark, before.zoom) && apart(before.mark, before.corner), before);
    ok('D11a before the mark is pressed, the tray\'s file is not loaded', before.files.length === 0, before.files);
    await press('[data-dice-mark]', 1500);
    const after = { files: await loaded(), canvas: await rect('.board-canvas-wrap'), same: await ev("document.querySelector('.board-canvas')?.__dice === 1"), tray: await rect(TRAY), open: await trayOpen(), zoom: await rect('.board-zoom'), frame: await rect('.board-canvas-wrap'), tools: await ev("[...document.querySelectorAll('[data-dice-tool]')].map((b) => b.getAttribute('data-dice-tool') + ':' + b.textContent.trim())") };
    ok('D11b the press loads exactly one new file for the tray', after.files.filter((f) => f.endsWith('.js')).length === 1, after.files);
    // PARKED (the Wrizors' marks, Dec 22: icons without words, the word on hover; Fable 12:52 pm item 4, put in when Nick has answered), the old line verbatim:
    //   ok('D14b the tray opens with three marks, Roll, Room and Names, and no mark that does nothing', after.open && J(after.tools) === J(['roll:Roll', 'room:Room', 'names:Names']), after);
    const named = await ev("[...document.querySelectorAll('[data-dice-tool]')].map((b) => b.getAttribute('data-dice-tool') + ':' + b.getAttribute('title') + ':' + b.textContent.trim() + ':' + (b.querySelector('svg') ? 'mark' : ''))");
    // PARKED (INK, Dec 27: Faces has its own mark beside the Silhouettes'; Fable, Dec 26, 8:12 pm, both stand until Nick says), the old line verbatim:
    //   ok('D14b the tray opens with four marks, Roll, Room, Names and Silhouettes (the fifth, Terrain, is a tab of a Map Board only), each an icon with its word on hover, and no mark that does nothing', after.open && J(named) === J(['roll:Roll::mark', 'room:Room::mark', 'names:Names::mark', 'people:Silhouettes::mark']), named);
    ok('D14b the tray opens with five marks, Roll, Room, Names, Silhouettes and Faces (Terrain is a tab of a Map Board only), each an icon with its word on hover, and no mark that does nothing', after.open && J(named) === J(['roll:Roll::mark', 'room:Room::mark', 'names:Names::mark', 'people:Silhouettes::mark', 'faces:Faces::mark']), named);
    ok('D14c the Board neither moves nor resizes nor remounts when the tray opens', J(after.canvas) === J(before.canvas) && after.same === true, { before: before.canvas, after: after.canvas, same: after.same });
    ok('D17b at 1366 the open tray is clear of the zoom bar and inside the Board\'s frame', apart(after.tray, after.zoom) && !!after.tray && after.tray.l >= after.frame.l && after.tray.r <= after.frame.r && after.tray.t >= after.frame.t, after);
    const sel = await ev(`(() => { const t = document.querySelector(${J(TRAY)}); return { select: getComputedStyle(t).userSelect, drag: t.querySelectorAll('[draggable="true"]').length }; })()`);
    ok('D12 nothing in the tray can be selected or dragged', sel.select === 'none' && sel.drag === 0, sel);
    await press('[data-dice-mark]');
    ok('D14d a second press of the mark shuts it, and the Board is where it was', (await trayOpen()) === false && J(await rect('.board-canvas-wrap')) === J(before.canvas), await rect('.board-canvas-wrap'));
    await press('[data-dice-mark]');
    await ev("location.hash = '#/page/dc-p'"); await sleep(1500);
    await openBoard();
    ok('D18 the tray is shut at every visit', (await trayOpen()) === false, await trayOpen());
    await ev("location.hash = '#/page/dc-p'"); await app.reload(); await sleep(2500);
    ok('D11c a Page opened cold loads none of the tray', (await loaded()).length === 0 && !(await ev("!!document.querySelector('[data-dice-mark]')")), await loaded());
    ok('D0a every control pressed was reached by a real pointer', unreached.length === 0, unreached);
    return;
  }

  if (part === 'wide') {
    await seed({ width: 2560, height: 1250 });
    await openBoard();
    const w = { mark: await rect('[data-dice-mark]'), zoom: await rect('.board-zoom'), corner: await rect('.board-canvas-resize-handle') };
    await press('[data-dice-mark]', 1500);
    w.tray = await rect(TRAY); w.frame = await rect('.board-canvas-wrap');
    ok('D17c at 2560 the mark is clear of the zoom bar and the resize corner, and the tray is clear of the zoom bar and inside the frame', apart(w.mark, w.zoom) && apart(w.mark, w.corner) && apart(w.tray, w.zoom) && !!w.tray && w.tray.l >= w.frame.l && w.tray.r <= w.frame.r, w);
    ok('D0b every control pressed was reached by a real pointer', unreached.length === 0, unreached);
    return;
  }

  if (part === 'person') {
    await seed();
    await ev(`(() => { const at = '2026-04-01T00:00:00.000Z';
      window.wrizoCreateJournalPage({ id: 'dc-w', text: 'Who', pageType: 'board', origin: 'loose', source: 'page', createdAt: at, boxes: [
        { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'born', name: 'Born', type: 'text' }, { id: 'f-want', name: 'Want', type: 'text' }] } },
        { id: 'dw-maren', kind: 'text', text: 'Maren', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, cardKind: 'person' },
      ] }); window.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/dc-w'");
    await until(`!!document.querySelector(${J(card('dw-maren'))}) && !document.querySelector('.wz-splash')`, 'the People Board');
    await sleep(1500);
    await press('[data-dice-mark]', 1500);
    await press('[data-dice-tool="roll"]'); await press('[data-dice-set="person"]'); await press(card('dw-maren'), 600); await press('[data-dice-go]');
    const rolled = await lines();
    const can = await fillable();
    await sleep(2600);
    const kept = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'dc-w').boxes.find((b) => b.id === 'dw-maren').fields ?? null");
    ok('D25 on a Person Card, Role, Manner and Want are only to read: none can be pressed, not even her own Want field, and nothing is written', J(Object.keys(rolled)) === J(['role', 'manner', 'want']) && can.length === 0 && kept === null, { rolled, can, kept });
    ok('D0e every control pressed was reached by a real pointer', unreached.length === 0, unreached);
    return;
  }

  // ---- the presses (with No AI on for part 'noai') ----
  await seed({ noAi: part === 'noai' });
  await openBoard();
  await press('[data-dice-mark]', 1500);
  await ev(SPY);

  if (part === 'noai') {
    await press('[data-dice-tool="names"]');
    await typeIn(SAMPLES);
    await press('[data-dice-go]', 500);
    const got = await names();
    const tab = await ev("!!document.querySelector('[data-board-edge=\"feedback\"], #wz-tutor-tab-tutor')");   // a Board's way in is its own square
    // PARKED, NOT DELETED (Fable, Dec 25, 9:44 pm: with No AI on a Board keeps its Feedback). It stood as
    //> ok('D8 with No AI on: the mark and the tray work (twenty names), and the Board has no Feedback tab, as before', got.length === 20 && tab === false, { got: got.length, tab });
    ok('D8 [successor] with No AI on: the mark and the tray work (twenty names), and the Board keeps its Feedback tab', got.length === 20 && tab === true, { got: got.length, tab });
    ok('D7b with No AI on no press made a request of its own', others(await calls()).length === 0, others(await calls()));
    ok('D0c every control pressed was reached by a real pointer', unreached.length === 0, unreached);
    return;
  }

  // D9: roll everything, press no word and no name
  await sleep(2500);
  const s0 = await storage();
  await press('[data-dice-tool="roll"]'); await press('[data-dice-go]');
  const place = await lines();
  await press('[data-dice-lock="size"]'); await press('[data-dice-go]');
  const again = await lines();
  // PARKED (Fable, Dec 22, 8:18 pm: "Age" becomes "Condition"), the old line verbatim:
  //  ok('D19a Roll, a place: size, age, terrain, weather; the locked line keeps its word and every other line changes', J(Object.keys(place)) === J(['size', 'age', 'terrain', 'weather']) && again.size === place.size && again.age !== place.age && again.terrain !== place.terrain && again.weather !== place.weather, { place, again });
  ok('D19a Roll, a place: size, condition, terrain, weather; the locked line keeps its word and every other line changes', J(Object.keys(place)) === J(['size', 'condition', 'terrain', 'weather']) && again.size === place.size && again.condition !== place.condition && again.terrain !== place.terrain && again.weather !== place.weather, { place, again });
  const tag = await ev(`(() => { const e = document.querySelector('[data-dice-rolled]'); return e ? e.textContent.trim() : null; })()`);
  ok('D19b what was rolled is tagged "rolled" in words', /rolled/i.test(tag || ''), tag);
  await press('[data-dice-set="person"]'); await press('[data-dice-go]');
  const person = await lines();
  await press('[data-dice-tool="room"]'); await press('[data-dice-go]');
  const room = await lines();
  ok('D19c a person has role, manner, want; the room has time, weather, light, ways out', J(Object.keys(person)) === J(['role', 'manner', 'want']) && J(Object.keys(room)) === J(['time', 'weather', 'light', 'ways']), { person, room });
  await press('[data-dice-tool="names"]');
  const empty = await ev(`({ names: document.querySelectorAll('[data-dice-name]').length })`);
  await typeIn(SAMPLES);
  await press('[data-dice-go]', 500);
  const first = await names();
  await press('[data-dice-go]', 500);
  const second = await names();
  ok('D19d Names: nothing appears before her press; then twenty, none one of hers, and a second press is a new twenty', empty.names === 0 && first.length === 20 && second.length === 20 && J(first) !== J(second) && !first.some((n) => SAMPLES.split(' ').includes(n)), { first, second });
  await sleep(2500);
  const s1 = await storage();
  const differ = Object.keys(JSON.parse(s1)).concat(Object.keys(JSON.parse(s0))).filter((k, i, all) => all.indexOf(k) === i && JSON.parse(s0)[k] !== JSON.parse(s1)[k]);
  ok('D9 rolling and forging wrote nothing: the browser\'s storage is the same key for key', s0 === s1, differ);
  ok('D10 and no rolled name is anywhere in it, so nothing that reads her saved work can send one', !second.concat(first).some((n) => new RegExp('\\b' + n + '\\b').test(s1)), '');

  // D20: the tray's keys stay in the tray
  await press(card('dc-empty'), 500);
  await press('[data-dice-samples]', 200);
  await app.key('Backspace'); await sleep(300);
  const kept = await ev(`!!document.querySelector(${J(card('dc-empty'))})`);
  await app.key('Escape'); await sleep(400);
  ok('D20 Backspace in the tray keeps the selected Card; Escape shuts the tray and keeps it too', kept && (await trayOpen()) === false && (await ev(`!!document.querySelector(${J(card('dc-empty'))})`)), { kept, open: await trayOpen() });
  await press('[data-dice-mark]', 600);
  const back = await names();
  ok('D18b shut and opened again on the same Board, her twenty are still in the tray', J(back) === J(second), back.length);

  // D15a: into the empty selected Card
  await press(card('dc-empty'), 500);
  await press('[data-dice-name]:nth-of-type(1)', 300);
  await sleep(2600);
  let now = await stored();
  ok('D15a a name pressed with an empty Card selected becomes its first line, and no Card is made', now.find((c) => c.id === 'dc-empty')?.text === second[0] && now.filter((c) => !c.gone).length === 3, now);
  await press('[data-dice-undo]', 300); await sleep(2600);
  now = await stored();
  ok('D15b Undo empties it again, and nothing else changed', now.find((c) => c.id === 'dc-empty')?.text === '' && now.find((c) => c.id === 'dc-varn')?.text === 'Varn\nA harbour town.' && now.filter((c) => !c.gone).length === 3, now);
  // D15c: a Card with words is never written over: a new Card of her own
  await press(card('dc-varn'), 500);
  await press('[data-dice-name]:nth-of-type(2)', 300);
  await sleep(2600);
  now = await stored();
  const made = now.filter((c) => !c.gone && !['dc-varn', 'dc-empty', 'dc-port'].includes(c.id));
  const seen = made.length ? { card: await rect(card(made[0].id)), tray: await rect(TRAY), frame: await rect('.board-canvas-wrap') } : {};
  ok('D15c with a Card of hers selected, the name makes a new Card (its first line; no kind, no field) and hers is untouched', made.length === 1 && made[0].text === second[1] && made[0].kind === null && made[0].fields === null && now.find((c) => c.id === 'dc-varn')?.text === 'Varn\nA harbour town.', { made, now });
  ok('D15d she can see the new Card: it stands in the frame, above the tray, over none of her Cards', !!seen.card && seen.card.t >= seen.frame.t && seen.card.b <= seen.tray.t && apart(seen.card, await rect(card('dc-varn'))) && apart(seen.card, await rect(card('dc-port'))), seen);
  await press('[data-dice-undo]', 300); await sleep(2600);
  now = await stored();
  ok('D15e Undo takes exactly that Card off', now.filter((c) => !c.gone).map((c) => c.id).sort().join() === 'dc-empty,dc-port,dc-varn', now);

  // D16: a rolled word into the selected Card's empty field of that name
  await press('[data-dice-tool="roll"]');
  await press('[data-dice-set="place"]');
  await press(card('dc-varn'), 500);
  await press('[data-dice-go]');
  ok('D16a with a Card that has no such field selected, the words are only to read', (await fillable()).length === 0, await fillable());
  await press(card('dc-port'), 600);
  const can = await fillable();
  // PARKED (Fable, Dec 22, 8:18 pm: "Age" becomes "Condition"), the old line verbatim:
  //  ok('D16b with Port Ash selected (an empty Size, a filled Age), only Size can be pressed', J(can) === J(['size']), can);
  ok('D16b with Port Ash selected (an empty Size, a filled Condition), only Size can be pressed', J(can) === J(['size']), can);
  const word = (await lines()).size;
  await press('button[data-dice-word="size"]', 300); await sleep(2600);
  now = await stored();
  const port = now.find((c) => c.id === 'dc-port');
  // PARKED (Fable, Dec 22, 8:18 pm: "Age" becomes "Condition"), the old line verbatim:
  //  ok('D16c pressing it fills Size with the word; Age and her words are as they were', port?.fields?.['f-size'] === word && port?.fields?.['f-age'] === 'very old' && port?.text === 'Port Ash', { word, port });
  ok('D16c pressing it fills Size with the word; Condition and her words are as they were', port?.fields?.['f-size'] === word && port?.fields?.['f-cond'] === 'very old' && port?.text === 'Port Ash', { word, port });
  await press('[data-dice-undo]', 300); await sleep(2600);
  now = await stored();
  // PARKED (Fable, Dec 22, 8:18 pm: "Age" becomes "Condition"), the old line verbatim:
  //  ok('D16d Undo clears Size and leaves Age', !now.find((c) => c.id === 'dc-port')?.fields?.['f-size'] && now.find((c) => c.id === 'dc-port')?.fields?.['f-age'] === 'very old', now.find((c) => c.id === 'dc-port'));
  ok('D16d Undo clears Size and leaves Condition', !now.find((c) => c.id === 'dc-port')?.fields?.['f-size'] && now.find((c) => c.id === 'dc-port')?.fields?.['f-cond'] === 'very old', now.find((c) => c.id === 'dc-port'));
  const all = await calls();
  ok('D7a no press made a request of its own: nothing but the app\'s save and settings calls', others(all).length === 0, others(all));
  const pressed = [second[0], second[1]];   // the two she pressed are her Cards now
  const leaked = first.concat(second).filter((n) => !pressed.includes(n) && all.some((c) => new RegExp('\\b' + n + '\\b').test(c.body)));
  ok('D7c and none of those calls carries a rolled name she did not press', second.length === 20 && leaked.length === 0, leaked);
  await ev("fetch('/api/dice-probe').catch(() => {}); null"); await sleep(300);
  ok('D7d control: a request the check sends itself is seen and counted', J(others(await calls())) === J(['/api/dice-probe']), others(await calls()));
  ok('D0d every control pressed was reached by a real pointer', unreached.length === 0, unreached);
}

async function moved(app) {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const centre = (sel, dy) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + (${dy || 0} || Math.min(r.height / 2, 14))) } : null; })()`);
  const press = async (sel, wait = 450) => { const at = await centre(sel); if (!at) return false; await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait); return true; };
  const drag = async (sel, dx, dy) => {
    const p = await centre(sel, 40); if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y);
    for (let i = 1; i <= 10; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + (dx * i) / 10, y: p.y + (dy * i) / 10, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
    await app.mouseUp(p.x + dx, p.y + dy); await sleep(900); return true;
  };
  const card = (id) => `.board-box[data-box-id="${id}"]`;
  const boardUndo = () => ev("[...document.querySelectorAll('button.btn-quiet')].some((b) => b.textContent.trim() === 'Undo' && !b.closest('[data-dice-tray]'))");
  const where = (id) => ev(`(() => { const e = document.querySelector(${J(card(id))}); return e ? e.style.left + ',' + e.style.top : null; })()`);
  const ctrlZ = () => ev("(() => { document.activeElement?.blur?.(); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); return null; })()");
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null`);
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  await ev(`(() => { const at = '2026-04-01T00:00:00.000Z';
    window.wrizoCreateJournalPage({ id: 'du-b', text: 'Salt road', pageType: 'board', origin: 'loose', source: 'page', createdAt: at, boxes: [
      { id: 'kind-k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, cardKindDef: { id: 'k1', name: 'Place', fields: [{ id: 'f-size', name: 'Size', type: 'text' }] } },
      { id: 'du-varn', kind: 'text', text: 'Varn', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1 },
      { id: 'du-empty', kind: 'text', text: '', x: 0.35, y: 0.05, w: 0.2, h: 0.1, z: 2 },
      { id: 'du-port', kind: 'text', text: 'Port Ash', x: 0.65, y: 0.05, w: 0.2, h: 0.1, z: 3, cardKind: 'k1' },
    ] }); window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/du-b'");
  await until(`!!document.querySelector(${J(card('du-varn'))}) && !document.querySelector('.wz-splash')`, 'the Board');
  await sleep(1500);
  await press('[data-dice-mark]', 1500);
  await press('[data-dice-samples]', 200); await app.cdp('Input.insertText', { text: SAMPLES }); await sleep(250);
  await press('[data-dice-go]', 500);

  const start = await where('du-varn');
  await drag(card('du-varn'), 40, 60);
  const after = await where('du-varn');
  const up = await boardUndo();
  await press(card('du-empty'), 500);
  await press('[data-dice-name]:nth-of-type(1)', 600);
  const gone = !(await boardUndo());
  await ctrlZ(); await sleep(900);
  const stays = await where('du-varn');
  const words = await ev(`document.querySelector(${J(card('du-empty'))})?.textContent.trim()`);
  ok('D23a a move puts the Board\'s Undo up; a name pressed puts it away, and Ctrl+Z then moves nothing back', start !== after && up && gone && stays === after && !!words, { start, after, up, gone, stays, words });

  await drag(card('du-varn'), 40, 40);
  const after2 = await where('du-varn');
  const up2 = await boardUndo();
  await press('[data-dice-tool="roll"]'); await press(card('du-port'), 600); await press('[data-dice-go]');
  const pressed = await press('button[data-dice-word="size"]', 600);
  const gone2 = !(await boardUndo());
  await ctrlZ(); await sleep(900);
  ok('D23b the same for a rolled word put into a field', up2 && pressed && gone2 && (await where('du-varn')) === after2, { up2, pressed, gone2, after2, now: await where('du-varn') });
}

// what a line of text reads at against what it sits on: every background up the tree, composited, and the text over that
const MEASURE = `window.__ratio = (el, ground, stopAt) => {
  if (!el) return null;
  const parse = (s) => { let m = /rgba?\\(([^)]+)\\)/.exec(s); if (m) { const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    m = /color\\(srgb ([\\d.e-]+) ([\\d.e-]+) ([\\d.e-]+)(?: \\/ ([\\d.e-]+))?\\)/.exec(s); return m ? [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : Number(m[4])] : [0, 0, 0, 0]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const stack = []; for (let e = el; e && !(stopAt && e.matches(stopAt)); e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] >= 1) break; }
  let bg = ground ? [...ground, 1] : [255, 255, 255, 1]; for (let i = stack.length - 1; i >= 0; i -= 1) bg = over(stack[i], bg);
  const fg = over(parse(getComputedStyle(el).color), bg);
  const lum = (c) => [0, 1, 2].map((i) => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return { ratio: Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100, fg: fg.slice(0, 3).map(Math.round).join(' '), bg: bg.slice(0, 3).map(Math.round).join(' ') };
}; null`;

// [theme, the room she picks, the page's tone]; Flux has no day room, so only its page's tone turns
const LOOKS = [['machina', 'light', 'light'], ['machina', 'dark', 'dark'], ['machina', 'dark', 'light'], ['plateau', 'light', 'light'], ['plateau', 'dark', 'dark'], ['plateau', 'dark', 'light'],
  ['flux', null, 'light'], ['flux', null, 'dark'], ['nomad', 'light', 'light'], ['nomad', 'dark', 'dark']];

async function dress(app) {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 400) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 14)) } : null; })()`); if (!at) return false; await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait); return true; };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); null`);
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'dd-b', text: 'Salt road', pageType: 'board', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z', boxes: [{ id: 'dd-varn', kind: 'text', text: 'Varn', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1 }] }); window.wrizoFlushNow(); return null; })()`);
  const reads = []; const edged = []; const round = [], marks = []; const bar = [];
  for (const [theme, room, page] of LOOKS) {
    const tag = `${theme} ${room ?? '-'} page ${page}`;
    await ev(`localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); location.hash = '#/page/dd-b'; null`);
    await app.reload();
    await until("!!document.querySelector('.board-box[data-box-id=\"dd-varn\"]') && !document.querySelector('.wz-splash')", 'the Board');
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
    await sleep(2500);
    const worn = await ev("(() => { const r = document.documentElement; return { theme: r.getAttribute('data-theme'), page: r.getAttribute('data-page'), room: r.getAttribute('data-machina2-room') || r.getAttribute('data-arbor2-room') || r.getAttribute('data-nomad-room') || null }; })()");
    await press('[data-dice-mark]', 1800);
    await press('[data-dice-samples]', 200); await app.cdp('Input.insertText', { text: SAMPLES }); await sleep(250);
    await press('[data-dice-go]', 500);
    await ev(MEASURE);
    // the paper as her eye has it: a picture of a bare spot of the Board (Flux paints its ground on a layer of its own, under a clear canvas, so no computed background says what is there)
    const spot = await ev("(() => { const r = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.55), y: Math.round(r.top + r.height * 0.45) }; })()");
    const shot = (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: spot.x, y: spot.y, width: 40, height: 40, scale: 1 } })).data;
    const ground = await ev(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${shot}'; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data; const med = (k) => { const v = []; for (let i = k; i < d.length; i += 4) v.push(d[i]); v.sort((a, b) => a - b); return v[v.length >> 1]; }; return [med(0), med(1), med(2)]; })()`);
    const name = await ev("(() => { const e = document.querySelector('[data-dice-name]'); if (!e) return null; const c = getComputedStyle(e); return { edge: c.borderTopStyle === 'none' ? 0 : parseFloat(c.borderTopWidth), fill: c.backgroundColor, read: window.__ratio(e) }; })()");
    const trayTag = await ev("window.__ratio(document.querySelector('[data-dice-rolled]'))");
    await press('[data-dice-tool="roll"]'); await press('[data-dice-go]', 500);
    if (room === 'light' && (theme === 'machina' || theme === 'plateau')) {
      const day = await ev(`(() => { const top = document.querySelector('.chrome-top.sprint-nav') || document.querySelector('.desk-rail'); const tray = document.querySelector('[data-dice-tray]'); const words = [...tray.querySelectorAll('.wz-dice-label, .wz-dice-word, .wz-dice-tag, [data-dice-set], [data-dice-go] span, [data-dice-tool]')];
        return { bar: top ? getComputedStyle(top).backgroundColor : null, tray: getComputedStyle(tray).backgroundColor, low: words.map((e) => [e.getAttribute('data-dice-tool') || e.className || e.tagName, window.__ratio(e)?.ratio]).filter(([, r]) => !(r >= 4.5)).slice(0, 6), words: words.length }; })()`);
      if (!(day.bar && day.tray === day.bar && day.words > 8 && day.low.length === 0)) bar.push({ look: tag, ...day });
    }
    // PARKED (the Wrizors' drawing, world-a-01, settled by Fable Dec 22, 4:21 pm: the fill is on the rolled word, its label stands outside), the old line verbatim:
    //   const line = await ev("(() => { const e = document.querySelector('[data-dice-line]'); if (!e) return null; const c = getComputedStyle(e); return { edge: c.borderTopStyle === 'none' ? 0 : parseFloat(c.borderTopWidth), fill: c.backgroundColor }; })()");
    const line = await ev("(() => { const e = document.querySelector('[data-dice-line] .wz-dice-word'); if (!e) return null; const c = getComputedStyle(e); return { edge: c.borderTopStyle === 'none' ? 0 : parseFloat(c.borderTopWidth), fill: c.backgroundColor }; })()");
    // Studio's two other green words, stood where Studio draws them: the Tutor's "Asked" tag in the panel and the Board's "Not Placed Yet" on the paper
    const asked = await ev("(() => { const host = document.querySelector('.wz-tutor-body') || document.querySelector('.wz-tutor-panel'); if (!host) return null; const s = document.createElement('span'); s.className = 'wz-studio-tag'; s.textContent = 'Asked'; host.appendChild(s); const r = window.__ratio(s); s.remove(); return r; })()");
    const waiting = await ev("(() => { const host = document.querySelector('.board-canvas'); if (!host) return null; const b = document.createElement('div'); b.className = 'wz-studio-band'; b.innerHTML = '<span class=\"wz-studio-band-label\">Not Placed Yet</span>'; host.appendChild(b); const r = window.__ratio(b.firstChild, " + J(ground) + ", '.board-canvas'); b.remove(); return r; })()");
    for (const [what, r] of [['the tray tag', trayTag], ['Asked', asked], ['Not Placed Yet', waiting]]) reads.push({ look: tag, what, ...(r ?? { ratio: 0 }), worn });
    for (const [what, d] of [['a name', name], ['a line', line]]) if (!d || d.edge > 0 || /rgba\(0, 0, 0, 0\)|transparent/.test(d.fill)) edged.push({ look: tag, what, ...(d ?? {}) });
    // the mark left this list: it is a circle in Nomad (Fable, Dec 23, 12:44 am, 3: "The die at the foot of a Board is a lined square: a circle, as his glyphs have"; read below). It was: '.wz-dice-mark, .wz-dice-tray, .wz-dice-tray *'
    if (theme === 'nomad') marks.push(await ev("(() => { const e = document.querySelector('.wz-dice-mark'), r = e && e.getBoundingClientRect(); return !!e && Math.abs(r.width - r.height) <= 1 && getComputedStyle(e).borderTopLeftRadius === '50%'; })()"));
    if (theme === 'nomad') round.push(...(await ev(`[...document.querySelectorAll('.wz-dice-tray, .wz-dice-tray *')].filter((e) => e instanceof HTMLElement && !e.closest('.wz-dice-go, .wz-dice-tool, [data-dice-undo]') && getComputedStyle(e).borderTopLeftRadius !== '0px').map((e) => e.className || e.tagName).slice(0, 8)`)).map((c) => tag + ': ' + c));
  }
  const rooms = reads.every((r) => r.worn.theme === r.look.split(' ')[0]);
  const low = reads.filter((r) => !(r.ratio >= 4.5)).map((r) => `${r.look} · ${r.what} ${r.ratio} (${r.fg} on ${r.bg})`);
  console.log('READS ' + reads.map((r) => `${r.look}|${r.what}|${r.ratio}`).join(' ; '));
  ok('D24 the helping green reads 4.5 to 1 or better: every theme, day and night, the tray\'s tag, the Asked tag and Not Placed Yet', rooms && reads.length === LOOKS.length * 3 && low.length === 0, low);
  ok('D21 what was rolled stands on a quiet fill with no edge and no dashes, in every theme, day and night', edged.length === 0, edged);
  // PARKED, NOT DELETED: ok('D22 in Nomad the mark, the tray and everything in it have square corners', round.length === 0, round);
  ok('D22 in Nomad the mark is a circle, and the tray and everything in it but its buttons (Fable, Dec 23, 3:16 am) have square corners', round.length === 0 && marks.length > 0 && marks.every(Boolean), { round, marks });
  ok('D26 by day in Machina and Arbor the tray stands on the dark bar, and its words and its green read 4.5 to 1 or better on it', bar.length === 0, bar);
}

for (const part of ['load', 'wide', 'press', 'noai', 'person', 'undo', 'dress']) {
  try { await withHarness((app) => (part === 'undo' ? moved(app) : part === 'dress' ? dress(app) : run(app, part))); } catch (e) { ok(`RUN ${part}: the scenario ran to its end`, false, String(e?.stack || e).slice(0, 600)); }
}
let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 ? `\nSTUDIO-DICE VERIFY: PASS (${checks.length} checks)` : `\nSTUDIO-DICE VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
