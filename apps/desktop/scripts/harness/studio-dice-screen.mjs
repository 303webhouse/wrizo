// STUDIO'S DICE ON A BOARD, THE SCREEN (TUTOR-B; Fable, Dec 22, 12:05 pm: "Nick said yes to STUDIO's first slice, so the door is yours": one small dice mark at the foot of every Board, laid over the canvas as the zoom bar is
// and clear of it; a tray with Roll, Room and Names; shut at every visit, nothing remembered; not in the Feedback tab, and "No AI" leaves it alone). The real app, a real pointer. The D numbers are the plan's.
//   D7   no press makes a request of its own: fetch, XHR and beacons are recorded across every press; the only ones allowed are the app's own save and settings calls (it makes them with no tray at all), and none of
//        those carries a rolled name she did not press. A probe the check sends itself proves the record sees a request
//   D8   with No AI on the mark and the tray are there and work, and the Board's Feedback tab is as it was (gone)
//   D9   rolling and forging write nothing: the browser's storage is the same, key for key, and so no rolled word is anywhere a request could read it from (D10)
//   D11  the tray's file is not loaded until the mark is first pressed, then exactly one new file is; a Page opened cold loads none
//   D12  nothing in the tray can be selected or dragged, so no rolled word can be carried to a Page
//   D14  the Board does not move, resize or remount as the tray opens and shuts
//   D15  a pressed name: into an empty selected Card as its first line, else a new Card of her own (no kind, no marker), seen above the tray; a Card of hers with words is never written over; Undo takes back exactly that
//   D16  a pressed rolled word fills the selected Card's empty field of that name, and only then; a filled field and a Card without the field leave the word only to read; Undo clears it
//   D17  at 1366 and 2560 the mark is clear of the zoom bar and the resize corner, and the open tray is clear of the zoom bar and inside the Board's frame
//   D18  the tray is shut at every visit
//   D19  Roll: a locked line keeps its word and every other line changes; a person and the room have their own lines
//   D20  typing in the tray never reaches the Board's keys: Backspace keeps the selected Card, Escape shuts the tray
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
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null`);
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await ev(`(() => { const at = '2026-04-01T00:00:00.000Z';
      window.wrizoCreateJournalPage({ id: 'dc-p', text: 'A Page\\nIts words.', origin: 'loose', source: 'page', createdAt: at });
      window.wrizoCreateJournalPage({ id: 'dc-b', text: 'Salt road', pageType: 'board', origin: 'loose', source: 'page', createdAt: at, boxes: [
        { id: 'kind-k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, cardKindDef: { id: 'k1', name: 'Place', fields: [{ id: 'f-size', name: 'Size', type: 'text' }, { id: 'f-age', name: 'Age', type: 'text' }] } },
        { id: 'dc-varn', kind: 'text', text: 'Varn\\nA harbour town.', x: 0.03, y: 0.03, w: 0.2, h: 0.1, z: 1 },
        { id: 'dc-empty', kind: 'text', text: '', x: 0.28, y: 0.03, w: 0.2, h: 0.08, z: 2 },
        { id: 'dc-port', kind: 'text', text: 'Port Ash', x: 0.53, y: 0.03, w: 0.2, h: 0.1, z: 3, cardKind: 'k1', fields: { 'f-age': 'very old' } },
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
    ok('D14b the tray opens with three marks, Roll, Room and Names, and no mark that does nothing', after.open && J(after.tools) === J(['roll:Roll', 'room:Room', 'names:Names']), after);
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
    const tab = await ev("!!document.querySelector('#wz-tutor-tab-tutor')");
    ok('D8 with No AI on: the mark and the tray work (twenty names), and the Board has no Feedback tab, as before', got.length === 20 && tab === false, { got: got.length, tab });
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
  ok('D19a Roll, a place: size, age, terrain, weather; the locked line keeps its word and every other line changes', J(Object.keys(place)) === J(['size', 'age', 'terrain', 'weather']) && again.size === place.size && again.age !== place.age && again.terrain !== place.terrain && again.weather !== place.weather, { place, again });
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
  ok('D16b with Port Ash selected (an empty Size, a filled Age), only Size can be pressed', J(can) === J(['size']), can);
  const word = (await lines()).size;
  await press('button[data-dice-word="size"]', 300); await sleep(2600);
  now = await stored();
  const port = now.find((c) => c.id === 'dc-port');
  ok('D16c pressing it fills Size with the word; Age and her words are as they were', port?.fields?.['f-size'] === word && port?.fields?.['f-age'] === 'very old' && port?.text === 'Port Ash', { word, port });
  await press('[data-dice-undo]', 300); await sleep(2600);
  now = await stored();
  ok('D16d Undo clears Size and leaves Age', !now.find((c) => c.id === 'dc-port')?.fields?.['f-size'] && now.find((c) => c.id === 'dc-port')?.fields?.['f-age'] === 'very old', now.find((c) => c.id === 'dc-port'));
  const all = await calls();
  ok('D7a no press made a request of its own: nothing but the app\'s save and settings calls', others(all).length === 0, others(all));
  const pressed = [second[0], second[1]];   // the two she pressed are her Cards now
  const leaked = first.concat(second).filter((n) => !pressed.includes(n) && all.some((c) => new RegExp('\\b' + n + '\\b').test(c.body)));
  ok('D7c and none of those calls carries a rolled name she did not press', second.length === 20 && leaked.length === 0, leaked);
  await ev("fetch('/api/dice-probe').catch(() => {}); null"); await sleep(300);
  ok('D7d control: a request the check sends itself is seen and counted', J(others(await calls())) === J(['/api/dice-probe']), others(await calls()));
  ok('D0d every control pressed was reached by a real pointer', unreached.length === 0, unreached);
}

for (const part of ['load', 'wide', 'press', 'noai']) {
  try { await withHarness((app) => run(app, part)); } catch (e) { ok(`RUN ${part}: the scenario ran to its end`, false, String(e?.stack || e).slice(0, 600)); }
}
let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 ? `\nSTUDIO-DICE VERIFY: PASS (${checks.length} checks)` : `\nSTUDIO-DICE VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
