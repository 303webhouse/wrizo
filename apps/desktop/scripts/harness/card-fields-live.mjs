// KINDS AND FIELDS ON AN OPENED CARD (PRESETS-B; Fable, Dec 9, 9:36 pm: "build the first slice (kinds and fields on a Card, per G22a) behind ?plans=1, Machina"). Red first: before the screen exists the F, L and P
// lines fail. Seeded through the app's own seams, never raw storage. A Board "People of Corrow": Ser Odren, Ilse Varro, Corrow.
//   O1  switch off: an opened Card is today's box, also when the Board holds a kind and the Card a value; O2 Arbor with the switch on: today's box
//   F1  on: "Card · People of Corrow", Kind "None", no field list
//   F2  New Kind… + name + Enter: the definition is saved as a connection with no ends; "Fields for Person" appears; Escape in the name box keeps the Card open
//   F3  Add a Field (text): a row on the Card; typing keeps the caret there; the value is saved and the Card's words and updatedAt are untouched
//   F4  a link field "to Place": she picks a Card of that kind; the value is { e, b } and shows that Card's name; the name follows a rename
//   F5  every Card of the kind has the same fields: Ilse given Person shows Role and Home, empty
//   F6  rename and move in the field list: names and order change, no value changes
//   F7  remove: the row goes, the value stays saved
//   F8  the paste wall stands in a field
//   F9  it is all there after a reload
//   F10 a value whose definition is missing shows under "Field"; naming it saves the definition again under the same ids
//   F11 a link to a Card in the Trash shows its name, grey
//   P1  at 1366×768 the box is inside the screen, the field list is beside the words and covers none of them
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/card-fields-live.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
const card = (id, text, x, extra = {}) => ({ id, kind: 'text', x, y: 0.08, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT, ...extra });   // side by side, so each one is on the screen
const PLAIN = [card('a', 'Ser Odren', 0.04), card('b', 'Ilse Varro', 0.28), card('c', 'Corrow', 0.52), META];
const HELD = [card('a', 'Ser Odren', 0.04, { cardKind: 'k1', fields: { f1: 'Guild captain' } }), META, { id: 'kind-k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'k1', name: 'Person', fields: [{ id: 'f1', name: 'Role', type: 'text' }] } }];
const LOST = [card('a', 'Ser Odren', 0.04, { cardKind: 'gone', fields: { lost: 'Guild captain', home: { e: 'cf-lost', b: 'd' } } }), card('d', 'Greyholm', 0.28, { deletedAt: '2026-05-01T00:00:00.000Z' }), META];

function boxesJs(id) { return `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}) || {}).boxes || []; })()`; }
// SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
//> const SCREEN = "(() => { const d = document.querySelector('.board-popup'); if (!d) return null; const t = (e) => (e ? (e.textContent || '').trim() : null); return { cls: d.className, eyebrow: t(d.querySelector('.board-popup-eyebrow')), facts: !!d.querySelector('[data-card-facts]'), panel: t(d.querySelector('.wz-cf-head')), note: t(d.querySelector('.wz-cf-note')), kind: d.querySelector('[data-card-kind]') ? d.querySelector('[data-card-kind]').selectedOptions[0].textContent : null, rows: [...d.querySelectorAll('[data-card-field]')].map((r) => { const dt = r.querySelector('dt'); const i = r.querySelector('dd input'); const l = r.querySelector('[data-card-link]'); return { name: dt.querySelector('input') ? dt.querySelector('input').placeholder : t(dt), value: i ? i.value : (l ? t(l) : null), gone: l ? l.hasAttribute('data-gone') : false }; }), list: [...d.querySelectorAll('[data-kind-field]')].map((li) => [li.querySelector('.wz-cf-name').value, t(li.querySelector('.wz-cf-type'))]) }; })()";
const SCREEN = "(() => { const d = document.querySelector('.board-popup'); if (!d) return null; const t = (e) => (e ? (e.textContent || '').trim() : null); return { cls: d.className, eyebrow: t(d.querySelector('.board-popup-eyebrow')), where: t(d.querySelector('.wz-nw-where')), facts: !!d.querySelector('[data-card-facts]'), panel: t(d.querySelector('.wz-cf-head')), note: t(d.querySelector('.wz-cf-note')), kind: t(d.querySelector('[data-note-is][aria-checked=true], [data-note-is-own][aria-checked=true]')), rows: [...d.querySelectorAll('[data-card-field]')].map((r) => { const dt = r.querySelector('dt'); const i = r.querySelector('dd input'); const l = r.querySelector('[data-card-link]'); return { name: dt.querySelector('input') ? dt.querySelector('input').placeholder : t(dt), value: i ? i.value : (l ? t(l) : null), gone: l ? l.hasAttribute('data-gone') : false }; }), list: [...d.querySelectorAll('[data-kind-field]')].map((li) => [li.querySelector('.wz-cf-name').value, t(li.querySelector('.wz-cf-type'))]) }; })()";
const screen = async (app) => (await app.evalJs(SCREEN)) || { closed: true, rows: [], list: [] };
// the Board saves 2 s after the last change (AUTOSAVE_MS): the store is read after it
const saved = async (app, id) => { await sleep(2600); return app.evalJs(boxesJs(id)); };

async function open(app, id, { plans = 1, theme = 'machina' } = {}) {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-box-id]')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await sleep(1000);
}
// a REAL pointer: the control is seen and nothing covers its middle
async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit && hit.className) }; })()`);
  if (!at || at.why) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(400);
  return true;
}
async function openCard(app, id) {
  if (await app.evalJs("!!document.querySelector('.board-popup')")) { ok(`a Card box was still open before "${id}"`, false); await app.key('Escape'); await sleep(900); }
  const at = await app.evalJs(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return { why: 'no card' }; const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return { x, y, hit: hit ? (hit.closest('[data-box-id]') ? hit.closest('[data-box-id]').getAttribute('data-box-id') : String(hit.className)) : null }; })()`);
  if (at && !at.why) { await app.doubleClick(at.x, at.y); await sleep(900); }
  if (!(await app.evalJs("!!document.querySelector('.board-popup')"))) ok(`the Card "${id}" did not open`, false, J(at));
}
// SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
//> const closeCard = async (app) => { await press(app, '.board-popup-done'); await sleep(900); };
const closeCard = async (app) => { await press(app, '[data-note-save]'); await sleep(900); };
// SUCCESSOR (FIX, Jan 1: L137's note window asks what a note is in its Settings). Fable's names, 4:57.
const settings = async (app) => { if (!(await app.evalJs("!!document.querySelector('.wz-nw-set')"))) await press(app, '[data-note-tab="settings"]'); };
const yourOwn = async (app) => { await settings(app); await press(app, '[data-note-is-new]'); };
const pickIs = async (app, sel) => { await settings(app); await press(app, sel); await sleep(700); };
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(25); } await sleep(350); };
const choose = async (app, sel, label) => { const done = await app.evalJs(`(() => { const s = document.querySelector(${J(sel)}); if (!s) return false; const o = [...s.options].find((x) => x.textContent === ${J(label)}); if (!o) return [...s.options].map((x) => x.textContent); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(500); return done; };
const clear = async (app, sel) => { await press(app, sel); await app.evalJs(`document.querySelector(${J(sel)})?.select(); null`); };
const kindOf = (boxes, name) => boxes.find((b) => b.cardKindDef && b.cardKindDef.name === name);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => { const B = ${J({ 'cf-off': HELD, 'cf-main': PLAIN, 'cf-lost': LOST })}; for (const id of Object.keys(B)) window.wrizoCreateJournalPage({ id, text: 'People of Corrow', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: B[id] }); window.wrizoFlushNow(); return null; })()`);

  await open(app, 'cf-off', { plans: 0 });
  await openCard(app, 'a');
  const off = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137, a note opens in its own window (.wz-nw), which has no eyebrow line). The old line:
  //> ok('O1: switch off: today\'s box, though the Board holds a kind and the Card a value', !!off && off.cls === 'board-popup' && off.eyebrow === 'Card' && !off.facts && off.panel === null, J(off));
  ok('O1: switch off: the note\'s window, though the Board holds a kind and the Card a value', !!off && off.cls === 'board-popup wz-nw' && off.eyebrow === null && !off.facts && off.panel === null, J(off));
  await open(app, 'cf-off', { theme: 'plateau' });   // Arbor
  await openCard(app, 'a');
  // SUCCESSOR (VISUAL-B, Dec 26; Fable: a kind's set-up stands behind a press now): "Fields" under the last field opens the list; pressed only where it is shut.
  await app.evalJs(`(() => { document.querySelector('.board-popup [data-kind-setup] button[aria-expanded="false"]')?.click(); return null; })()`); await sleep(900);
  const arbor = await screen(app);
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor opens a Card with its fields). The former line, verbatim:
  //>ok('O2: Arbor with the switch on: today\'s box', !!arbor && arbor.cls === 'board-popup' && !arbor.facts && arbor.panel === null && (await app.evalJs('document.documentElement.getAttribute("data-theme")')) !== 'machina', J(arbor));
  // SUCCESSOR (FIX, Jan 1: L137 holds the blanks in the window's own width, with no class of their own). The old line:
  //> ok('O2 [successor]: Arbor with the switch on: a Card opens with its fields, as in Machina', !!arbor && /board-popup--fields/.test(arbor.cls) && arbor.facts === true && arbor.panel === 'Fields for Person' && (await app.evalJs('document.documentElement.getAttribute("data-theme")')) === 'plateau', J(arbor));
  ok('O2 [successor]: Arbor with the switch on: a Card opens with its fields, as in Machina', !!arbor && /wz-nw/.test(arbor.cls) && arbor.facts === true && arbor.panel === 'Fields for Person' && (await app.evalJs('document.documentElement.getAttribute("data-theme")')) === 'plateau', J(arbor));

  await open(app, 'cf-main');
  await openCard(app, 'a');
  const first = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
  //> ok('F1: "Card · People of Corrow", Kind "None", no field list', !!first && first.eyebrow === 'Card · People of Corrow' && first.kind === 'None' && first.panel === null && first.rows.length === 0, J(first));
  ok('F1: its foot says where it is, no kind is asked on its face, and no field list', !!first && first.where === 'People of Corrow' && first.kind === null && first.panel === null && first.rows.length === 0, J(first));

  // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
  //> await choose(app, '[data-card-kind]', 'New Kind…');
  await yourOwn(app);
  await type(app, 'zz');
  await app.key('Escape'); await sleep(500);
  const kept = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
  //> await choose(app, '[data-card-kind]', 'New Kind…');
  await yourOwn(app);
  await type(app, 'Person');
  await app.key('Enter'); await sleep(900);
  const named = await screen(app);
  let boxes = await saved(app, 'cf-main');
  const person = kindOf(boxes, 'Person');
  ok('F2: Escape in the name box keeps the Card open and makes nothing; Enter saves the kind as a connection with no ends and shows its field list',
    // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
    //> !!kept && kept.kind === 'None' && !!person && person.kind === 'connection' && !person.connA && !person.connB && boxes.filter((b) => b.cardKindDef).length === 1 && boxes.find((b) => b.id === 'a').cardKind === person.cardKindDef.id
    !!kept && kept.kind === 'Plain Note' && !!person && person.kind === 'connection' && !person.connA && !person.connB && boxes.filter((b) => b.cardKindDef).length === 1 && boxes.find((b) => b.id === 'a').cardKind === person.cardKindDef.id
    && !!named && named.panel === 'Fields for Person' && named.note === 'Every Person on this Board has these. Add or rename them once for all.' && named.kind === 'Person', J({ kept, named, person }));

  const addField = async (name, typeLabel) => {
    if (!(await app.evalJs("!!document.querySelector('[data-kind-field-name]')"))) await press(app, '[data-kind-field-add]');
    await press(app, '[data-kind-field-name]');
    await type(app, name);
    if (typeLabel) await choose(app, '[data-kind-field-type]', typeLabel);
    await press(app, '[data-kind-field-keep]'); await sleep(700);
  };
  await addField('Role');
  const valueSel = '.board-popup [data-card-field] dd input';
  await press(app, valueSel);
  await type(app, 'Guild captain');
  const caretStays = await app.evalJs(`document.activeElement === document.querySelector(${J(valueSel)})`);
  await sleep(900);
  boxes = await saved(app, 'cf-main');
  const a = boxes.find((b) => b.id === 'a');
  ok('F3: a text field: typing keeps the caret in it, the value is saved, the Card\'s words and updatedAt are untouched', caretStays && Object.values(a.fields || {}).includes('Guild captain') && a.text === 'Ser Odren' && a.updatedAt === AT, J({ caretStays, a }));

  await closeCard(app);
  await openCard(app, 'c');
  // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
  //> await choose(app, '[data-card-kind]', 'New Kind…');
  await yourOwn(app);
  await type(app, 'Place');
  await app.key('Enter'); await sleep(900);
  await closeCard(app);
  await openCard(app, 'a');
  await addField('Home', 'link · Place');
  const offered = await choose(app, '[data-card-link-pick]', 'Corrow');
  await sleep(900);
  const linked = await screen(app);
  boxes = await saved(app, 'cf-main');
  const link = Object.values(boxes.find((b) => b.id === 'a').fields || {}).find((v) => typeof v === 'object');
  ok('F4: a link field to Place: she picks Corrow; it is saved as { e, b } and shows the name', offered === true && J(link) === J({ e: 'cf-main', b: 'c' }) && J(linked.rows.map((r) => [r.name, r.value])) === J([['Role', 'Guild captain'], ['Home', 'Corrow']]) && J(linked.list) === J([['Role', 'text'], ['Home', 'link · Place']]), J({ offered, link, linked }));

  const geo = await app.evalJs("(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; }; return { box: r('.board-popup'), words: r('.board-popup-editor'), facts: r('[data-card-facts]'), panel: r('[data-card-kind-panel]') }; })()");
  // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
  //> ok('P1: at 1366×768 the box is inside the screen; the field list is beside the words and the facts and covers neither; the facts are above the words', !!geo.panel && geo.box.l >= 0 && geo.box.r <= 1366 && geo.box.t >= 0 && geo.box.b <= 768 && geo.panel.l >= geo.words.r - 1 && geo.panel.l >= geo.facts.r - 1 && geo.facts.b <= geo.words.t + 1, J(geo));
  ok('P1: at 1366×768 the window is inside the screen\'s width; the field list stands under the blanks, in the note\'s own width', !!geo.panel && geo.box.l >= 0 && geo.box.r <= 1366 && geo.panel.l >= geo.box.l && geo.panel.r <= geo.box.r && geo.panel.t >= geo.facts.b - 1, J(geo));

  await closeCard(app);
  await openCard(app, 'b');
  // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
  //> await choose(app, '[data-card-kind]', 'Person');
  await pickIs(app, '[data-note-is="person"]');
  const second = await screen(app);
  ok('F5: another Person has the same fields, empty', J(second.rows.map((r) => [r.name, r.value])) === J([['Role', ''], ['Home', null]]), J(second.rows));
  await closeCard(app);

  await openCard(app, 'c');
  // SUCCESSOR (FIX, Jan 1: L137 puts a note's name in its own field). The old line:
  //> await press(app, '.board-popup-editor');
  await press(app, '[data-note-name]');
  await app.key('End'); await type(app, ' Town');
  await closeCard(app);
  await openCard(app, 'a');
  const followed = await screen(app);
  await clear(app, '[data-kind-field] .wz-cf-name');
  await type(app, 'Rank');
  await app.evalJs("document.querySelector('[data-kind-field] .wz-cf-grip')?.focus(); null");
  await app.key('ArrowDown'); await sleep(900);
  const moved = await screen(app);
  boxes = await saved(app, 'cf-main');
  ok('F6: the link\'s name follows a rename of its Card; renaming and moving a field changes the list and the rows and no value', followed.rows[1]?.value === 'Corrow Town' && J(moved.list.map((x) => x[0])) === J(['Home', 'Rank']) && J(moved.rows.map((r) => [r.name, r.value])) === J([['Home', 'Corrow Town'], ['Rank', 'Guild captain']]) && Object.values(boxes.find((b) => b.id === 'a').fields || {}).includes('Guild captain'), J({ followed: followed.rows, moved }));

  await press(app, '[data-kind-field]:nth-child(2) [data-kind-field-remove]');
  await sleep(900);
  const removed = await screen(app);
  boxes = await saved(app, 'cf-main');
  ok('F7: removing a field takes its row away and keeps the value saved', J(removed.rows.map((r) => r.name)) === J(['Home']) && Object.values(boxes.find((b) => b.id === 'a').fields || {}).includes('Guild captain'), J({ rows: removed.rows, a: boxes.find((b) => b.id === 'a').fields }));

  await addField('Wants');
  const walled = await app.evalJs("(() => { const i = document.querySelector('[data-card-field] dd input'); if (!i) return null; const d = new DataTransfer(); d.setData('text/plain', 'words from somewhere else'); const ev = new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true }); i.dispatchEvent(ev); return ev.defaultPrevented; })()");
  ok('F8: the paste wall stands in a field', walled === true, J(walled));
  await sleep(600);

  await open(app, 'cf-main');
  await openCard(app, 'a');
  // SUCCESSOR (FIX, Jan 1: L137 opens a note in its own window). The old line:
  //> const reloaded = await screen(app);
  await settings(app); const reloaded = await screen(app);
  ok('F9: it is all there after a reload', !!reloaded && reloaded.kind === 'Person' && J(reloaded.rows.map((r) => [r.name, r.value])) === J([['Home', 'Corrow Town'], ['Wants', '']]), J(reloaded));

  await open(app, 'cf-lost');
  await openCard(app, 'a');
  const lost = await screen(app);
  ok('F11: a link to a Card in the Trash shows its name, grey', !!lost && lost.rows.some((r) => r.value === 'Greyholm' && r.gone), J(lost && lost.rows));
  await press(app, '[data-card-field="lost"] dt input');
  await type(app, 'Role');
  await press(app, '.board-popup-editor'); await sleep(1200);
  const found = await screen(app);
  boxes = await saved(app, 'cf-lost');
  const again = boxes.find((b) => b.cardKindDef && b.cardKindDef.id === 'gone');
  ok('F10: a value with no definition shows under "Field"; naming it saves the definition again under the same ids', !!lost && lost.rows.some((r) => r.name === 'Field' && r.value === 'Guild captain') && !!again && again.cardKindDef.fields.some((f) => f.id === 'lost' && f.name === 'Role') && !!found && found.rows.some((r) => r.name === 'Role' && r.value === 'Guild captain'), J({ lost: lost && lost.rows, again, found: found && found.rows }));
}).catch((e) => ok('the run did not finish', false, String((e && e.stack) || e)));

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nCARD-FIELDS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nCARD-FIELDS-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
