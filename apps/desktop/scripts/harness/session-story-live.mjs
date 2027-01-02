// SESSION TO STORY (build step 3, slices S2 and S3; Nick, Dec 9, 1:32 pm; tabletop-build-brief-dec7.md T2; mockups C12 and C13). Behind ?plans=1, Machina, 1366 x 768.
//
//   PRESET  "Session Notes" is a Pages preset: picked on an empty Page it makes "Session 1" and the Page's kind is session-notes; with the switch off the row is not offered
//   TYPE    the Tabletop Campaign's Session Notes Page arrives with that kind; its other Pages have none
//   NOTE    the preset has its "?" with the brief's two sentences
//   SCREEN  on a screenplay Project the preset is not offered
//   OLD     a copy which does not know the value shows a plain Page and loses nothing: switch off, the value and a value no build knows are both kept through typing, a new Section and a rename
//   BUTTON  on a Session Notes Section in Draft: an icon that names itself in a pop-up, reached by the pointer, clear of her words
//   ONLY    no button on another Page, in Free Write, with the switch off, in Arbor or in Flux
//   LOOK    the box says the five lines and saves nothing; Cancel and Escape leave storage as it was
//   KEYS    Tab and Enter inside the box leave the side panel behind it open
//   MAKE    one press makes one Page beside the notes, empty, its Plan of five questions, the connection; opens it in Draft; the notes are unchanged and none of their words are copied
//   PLAN    The Plan shows the five rows with their grey lines, the chip "From Session 7" and one Undo
//   CHIP    the chip opens the notes beside
//   STILL   the Plan tab does not redraw while she types
//   WRITTEN Undo after she has written sends the Page to the Trash with her words, and takes the connection back
//   MENU    the Section menu has the same icon; a Section with another name gives "Chapter · {name}"
//   UNNUMBERED  a session with no number: the Plan is named for the chapter's first words
//   TWICE   Make Chapter twice makes two Pages
//   BACK    Undo of a Page still exactly as made leaves nothing, not in the Trash either
//   TRASHED-SECTION, TRASHED-CARD  a Section, or a Card, she added and sent to the Trash before Undo counts as hers: Undo trashes the chapter and destroys nothing
//
// Every press is a real pointer on a control first shown to be seen and reached. Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/session-story-live.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const J = (v) => JSON.stringify(v);

const QUESTIONS = ['Whose eyes is this chapter in?', 'What did the table decide that a reader must feel as a choice?', 'What happens off the dice?', "What does the reader know that the characters don’t?", 'Where does the chapter end?'];
// SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
//> const QUESTIONS = ['Whose eyes is this chapter in?', 'What did the table decide that a reader must feel as a choice?', 'What happens off the dice?', "What does the reader know that the characters don't?", 'Where does the chapter end?'];
const HINTS = ['One of the party, someone they met, or someone watching?', 'Name the decision, and what it cost.', 'What did no one roll for that the chapter still needs?', '', 'Where the session ended, or earlier?'];
const SESSION = 'Session 7 · The Bridge at Kell';
const CHAPTER = 'Chapter 7 · The Bridge at Kell';
const NOTES = 'The party reached the Kell bridge at dusk and Tamsin cut the ropes while Brannoc was still crossing.';

const STORE = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); return { drawers: g('writer-studio-drawers').filter((d) => !d.deletedAt), sets: g('writer-studio-projects').filter((p) => !p.deletedAt), allSets: g('writer-studio-projects'), entries: g('writer-studio-journal-entries').filter((e) => !e.deletedAt), all: g('writer-studio-journal-entries') }; })()";

// a REAL pointer press, after showing the control is seen and reached: it has a box, nothing covers its middle
async function press(app, sel, wait = 500) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
async function open(app, plans, page, { theme = 'machina', mode = 'drafting' } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); window.wrizoTheme.set(${q(theme)}); localStorage.setItem('wrizo-mode-page-' + ${q(page)}, ${q(mode)}); history.replaceState(null, '', '/?reorg=1&plans=${plans}#/page/' + ${q(page)}); null`);
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoParts && !!document.querySelector('.forward-only-editor')", { label: `the page ${page}`, timeout: 20000 }).catch(() => {});
  await sleep(1100);
}
const worn = (app) => app.evalJs("document.documentElement.getAttribute('data-theme')");
async function openSections(app) {
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-sliver-grip', 800);
  await press(app, '#wz-sliver-tab-parts', 600);
}
async function openPresets(app) {
  await openSections(app);
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const a = await press(app, '.wz-sliver [data-reorg-parts] [data-doc-kind]', 400);
  await press(app, '.wz-sliver [data-doc-menu-item="special"]', 300);
  const a = await press(app, '.wz-sliver [data-doc-kind]', 400);
  // SUPERSEDED (Fable, Dec 22: the kind box is gone; the Presets button opens its list at once). As it stood: const b = await press(app, '[data-doc-menu] [data-doc-menu-item=presets]', 500);
  const b = { pressed: await app.evalJs("!!document.querySelector('[data-doc-menu] [data-doc-sub=presets]')") };
  return [a, b];
}
const BUTTON = (id) => `(() => { const b = document.querySelector('[data-story-open=' + ${q(q(id))} + ']'); if (!b) return null; const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const ed = document.querySelector('.forward-only-editor'); const e = ed ? ed.getBoundingClientRect() : null; return { words: b.textContent.trim(), label: b.getAttribute('aria-label'), tip: b.getAttribute('data-tip'), seen: !!hit && b.contains(hit), clear: !!e && (r.bottom <= e.top + 1 || r.top >= e.bottom - 1 || r.left >= e.right - 1), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) }; })()`;
const BOX = "(() => { const b = document.querySelector('[data-story-box]'); if (!b) return null; const t = (s) => b.querySelector(s)?.textContent.trim() ?? null; return { title: t('[data-story-title]'), line: t('[data-story-line]'), note: t('[data-story-note]'), make: t('[data-story-make]'), cancel: t('[data-story-cancel]') }; })()";
const PLAN = "(() => { const p = document.querySelector('[data-back-plan]'); if (!p) return null; const rows = [...p.querySelectorAll('li[data-plan-row]')]; const chip = p.querySelector('[data-story-from]'); const undo = p.querySelector('[data-story-undo]'); const seen = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && e.contains(hit); }; return { text: rows.map((r) => { const n = r.querySelector('[data-plan-name]'); return n ? (n.value ?? n.textContent) : ''; }), hints: rows.map((r) => r.querySelector('[data-plan-hint]')?.textContent.trim() ?? ''), chip: chip ? chip.textContent.trim() : null, chipFrom: chip ? chip.dataset.storyFrom : null, chipSeen: seen(chip), undoSeen: seen(undo), board: p.querySelector('[data-plan-board-name]')?.textContent.trim() ?? null, whole: rows.map((r) => { const n = r.querySelector('[data-plan-name]'); return !!n && n.clientWidth > 0 && n.scrollWidth <= n.clientWidth + 1 && n.scrollHeight <= n.clientHeight + 1; }) }; })()";
const BOX_LINE = (name) => `A new Page, “${name}”, with a Plan of questions to ask these notes.`;
// SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
//> const BOX_LINE = (name) => `A new Page, "${name}", with a Plan of questions to ask these notes.`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  // (inside the run, after the seams are up: item141, the settle guard)
  const RAW = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return ['writer-studio-drawers', 'writer-studio-projects', 'writer-studio-journal-entries'].map((k) => localStorage.getItem(k) || ''); })()";
  await app.evalJs("for (const id of ['pg-1', 'pg-2']) window.wrizoCreateJournalPage({ id, text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  // ---------------------------------------------------------------- PRESET
  await open(app, '1', 'pg-1');
  const on = await openPresets(app);
  const picked = await press(app, '[data-doc-menu] [data-preset-pick=session-notes]', 1000);
  const p1 = await app.evalJs(STORE);
  const e1 = p1.entries.find((e) => e.id === 'pg-1') || {};
  const set1 = p1.sets.find((s) => s.id === e1.projectId) || {};
  const names1 = await app.evalJs(`window.wrizoParts.partsOfDoc(${q(set1.id || 'none')}).map((p) => p.name)`);
  await open(app, '0', 'pg-2');
  const off = await openPresets(app);
  const offRows = await app.evalJs("(() => ({ rows: document.querySelectorAll('[data-doc-menu] [data-preset-pick]').length, mine: !!document.querySelector('[data-preset-pick=session-notes]') }))()");
  ok('PRESET picked on an empty Page, "Session Notes" makes "Session 1" and the Page\'s kind is session-notes; with the switch off the row is not offered',
    on.every((x) => x.pressed) && !!picked.pressed && set1.kind === 'session-notes' && J(names1) === J(['Session 1']) && off.every((x) => x.pressed) && offRows.rows > 40 && !offRows.mine, { on, picked, kind: set1.kind, names1, off, offRows });

  // ---------------------------------------------------------------- NOTE (Fable, Dec 9, 5:26 pm: the preset gets its "?" before the switch comes off)
  await open(app, '1', 'pg-2');
  const nMenu = await openPresets(app);
  const nBtn = await press(app, '[data-doc-menu] [data-preset-note=session-notes] .wz-drawer-note-btn', 600);
  const nPop = await app.evalJs("(() => { const n = document.querySelector('[data-preset-note=session-notes] [role=note]'); if (!n) return null; const t = (k) => n.querySelector('[data-note-part=' + k + ']')?.textContent.trim() ?? null; return { line: t('line'), does: t('does') }; })()");
  ok('NOTE "Session Notes" has its "?", reached by the pointer, with the brief\'s two sentences',
    nMenu.every((x) => x.pressed) && !!nBtn.pressed && !!nPop && nPop.line === 'One Section per session, dated' && nPop.does === 'When a session is worth telling, open it in Session Notes and use Session to Story.', { nMenu, nBtn, nPop });

  // ---------------------------------------------------------------- SCREEN (Fable, Dec 9, 2:59 pm: a screenplay whose kind became session-notes would stop being one)
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-sp', text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); null");
  const spSet = (await app.evalJs("window.wrizoParts.ensureDoc('pg-sp')")).docId;
  await app.evalJs(`window.wrizoPatchProject(${q(spSet)}, { kind: 'screenplay' }); window.wrizoFlushNow(); null`);
  await open(app, '1', 'pg-sp');
  const spMenu = await openPresets(app);
  const sp = await app.evalJs("(() => ({ rows: document.querySelectorAll('[data-doc-menu] [data-preset-pick]').length, mine: !!document.querySelector('[data-preset-pick=session-notes]') }))()");
  const spKind = ((await app.evalJs(STORE)).sets.find((x) => x.id === spSet) || {}).kind;
  ok('SCREEN on a screenplay Project "Session Notes" is not offered, and the Project stays a screenplay', spMenu.every((x) => x.pressed) && sp.rows > 40 && !sp.mine && spKind === 'screenplay', { spMenu, sp, spKind });

  // ---------------------------------------------------------------- TYPE
  await open(app, '1', 'pg-2');
  const steps = [];
  steps.push(await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800));
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
  //> for (const sel of ['[data-new=project]', '[data-guide] [data-guide-more]', '[data-guide] [data-guide-option=game]']) steps.push(await press(app, sel, 800));
  for (const sel of ['[data-new=project]', '[data-project-guide]', '[data-guide] [data-guide-more]', '[data-guide] [data-guide-option=game]']) steps.push(await press(app, sel, 800));
  steps.push(await press(app, '[data-guide] [data-guide-start]', 2800));
  const s = await app.evalJs(STORE);
  const drawer = s.drawers.find((d) => d.name === 'Tabletop Campaign') || { id: 'none' };
  const sets = s.sets.filter((p) => p.drawerId === drawer.id);
  const setOf = (title) => sets.find((p) => p.title === title) || { id: 'none' };
  ok('TYPE the Tabletop Campaign\'s Session Notes Page arrives with the kind session-notes; its other three Pages have none',
    steps.every((x) => x.pressed) && setOf('Session Notes').kind === 'session-notes' && ['Campaign Bible', 'House Rules', 'Player Handout'].every((t) => setOf(t).id !== 'none' && setOf(t).kind === undefined), { steps, kinds: sets.map((p) => [p.title, p.kind ?? null]) });

  const notesSet = setOf('Session Notes').id;
  const sessionId = (await app.evalJs(`window.wrizoParts.partsOfDoc(${q(notesSet)}).map((p) => p.id)`))[0] || 'none';
  const bibleId = (await app.evalJs(`window.wrizoParts.partsOfDoc(${q(setOf('Campaign Bible').id)}).map((p) => p.id)`))[0] || 'none';
  await app.evalJs(`window.wrizoParts.renamePart(${q(sessionId)}, ${q(SESSION)}); window.wrizoPatchEntry(${q(sessionId)}, { text: ${q(NOTES)} }); window.wrizoFlushNow(); null`);

  // ---------------------------------------------------------------- OLD (a copy which does not know the value: the switch off, and a value no build knows)
  await app.evalJs("window.wrizoCreateBinder && null; window.wrizoCreateJournalPage({ id: 'pg-new', text: 'Words under a newer kind.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' }); null");
  const newSet = (await app.evalJs("window.wrizoParts.ensureDoc('pg-new')")).docId;
  await app.evalJs(`window.wrizoPatchProject(${q(newSet)}, { kind: 'zz-newer-kind' }); window.wrizoFlushNow(); null`);
  const old = [];
  for (const [id, docId, kind, words] of [[sessionId, notesSet, 'session-notes', NOTES], ['pg-new', newSet, 'zz-newer-kind', 'Words under a newer kind.']]) {
    await open(app, '0', id);
    const seen = await app.evalJs("(() => ({ editor: document.querySelector('.forward-only-editor')?.textContent ?? '', story: !!document.querySelector('[data-story-open]') }))()");
    await openSections(app);
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> const word = await app.evalJs("document.querySelector('.wz-sliver [data-reorg-parts] [data-doc-kind]')?.textContent.trim() ?? null");
    await app.evalJs("document.querySelector('.wz-sliver [data-doc-menu-item=special]')?.click(); null"); await sleep(300);
    const word = await app.evalJs("document.querySelector('.wz-sliver [data-doc-kind]')?.textContent.trim() ?? null");
    await app.evalJs("document.querySelector('.wz-sliver [data-doc-menu-item=special]')?.click(); null"); await sleep(200);
    await press(app, '.forward-only-editor', 400);
    await app.key('End'); await app.typeKeys(' later'); await sleep(1500);
    await app.evalJs(`window.wrizoParts.newPart(${q(docId)}, { afterId: ${q(id)}, name: 'Another' }); window.wrizoParts.renamePart(${q(id)}, ${q(id === sessionId ? SESSION : 'Renamed')}); window.wrizoFlushNow(); null`);
    await app.reload(); await sleep(1200);
    const after = await app.evalJs(STORE);
    const set = after.sets.find((p) => p.id === docId) || {};
    const text = after.entries.find((e) => e.id === id)?.text ?? '';
    // SUPERSEDED (Fable, Dec 22: the box that wore the Doc's kind is gone; the door reads Presets on every Page). As it stood: old.push({ kind, seen, word, kept: set.kind, text, pass: seen.editor.includes(words.slice(0, 20)) && !seen.story && word !== null && /Standard/.test(word) && set.kind === kind && text.includes(words.slice(0, -1)) && /later/.test(text) });
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> old.push({ kind, seen, word, kept: set.kind, text, pass: seen.editor.includes(words.slice(0, 20)) && !seen.story && word !== null && /^Presets/.test(word) && set.kind === kind && text.includes(words.slice(0, -1)) && /later/.test(text) });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> old.push({ kind, seen, word, kept: set.kind, text, pass: seen.editor.includes(words.slice(0, 20)) && !seen.story && word !== null && /^From a Preset/.test(word) && set.kind === kind && text.includes(words.slice(0, -1)) && /later/.test(text) });
    old.push({ kind, seen, word, kept: set.kind, text, pass: seen.editor.includes(words.slice(0, 20)) && !seen.story && word !== null && /^From Preset/.test(word) && set.kind === kind && text.includes(words.slice(0, -1)) && /later/.test(text) });
  }
  ok('OLD with the switch off the value, and a value no build knows, open as a plain Page and are kept, with every word, through typing, a new Section and a rename', old.length === 2 && old.every((o) => o.pass), old);
  await app.waitFor('!!window.wrizoPatchEntry', { label: 'the entry seam' });
  await app.evalJs(`window.wrizoPatchEntry(${q(sessionId)}, { text: ${q(NOTES)} }); window.wrizoFlushNow(); null`);

  // ---------------------------------------------------------------- BUTTON
  await open(app, '1', sessionId);
  const b = await app.evalJs(BUTTON(sessionId));
  if (b) { await app.mouseMove(b.x, b.y); await sleep(900); }
  const tip = await app.evalJs("(() => [...document.querySelectorAll('.wz-rail-tip')].map((t) => t.textContent.trim()))()");
  ok('BUTTON on a Session Notes Section in Draft, an icon named "Session to Story" in a pop-up, reached by the pointer and clear of her words',
    !!b && b.words === '' && b.label === 'Session to Story' && b.tip === b.label && b.seen && b.clear && b.w >= 28 && b.h >= 28 && tip.includes('Session to Story'), { b, tip });

  // ---------------------------------------------------------------- ONLY
  const none = {};
  const gone = () => app.evalJs("!document.querySelector('[data-story-open]') && !!document.querySelector('.forward-only-editor')");
  await open(app, '1', bibleId); none.bible = await gone();
  await open(app, '1', sessionId, { mode: 'journal' }); none.freewrite = await gone();
  await open(app, '0', sessionId); none.off = await gone();
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: the Session Notes Page has the button in Arbor too). The former line, verbatim:
  //>await open(app, '1', sessionId, { theme: 'plateau' }); none.arbor = (await worn(app)) === 'plateau' && await gone();
  await open(app, '1', sessionId, { theme: 'plateau' }); none.arbor = (await worn(app)) === 'plateau' && !!(await app.evalJs("!!document.querySelector('[data-story-open]')"));   // the button, read back in Arbor
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>await open(app, '1', sessionId, { theme: 'flux' }); none.flux = (await worn(app)) === 'flux' && await gone();
  await open(app, '1', sessionId, { theme: 'flux' }); none.flux = (await worn(app)) === 'flux' && !!(await app.evalJs("!!document.querySelector('[data-story-open]')"));
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor has the button on the Session Notes Page). The former line, verbatim:
  //>ok('ONLY no button on another Page, in Free Write, with the switch off, in Arbor or in Flux', !!b && Object.values(none).every(Boolean), none);
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>ok('ONLY [successor] no button on another Page, in Free Write, with the switch off or in Flux; in Arbor the Session Notes Page has it (Dec 17)', !!b && none.bible && none.freewrite && none.off && none.flux && none.arbor === true, none);
  ok('ONLY [flux successor] no button on another Page, in Free Write or with the switch off; in Arbor (Dec 17) and Flux (Dec 22) the Session Notes Page has it', !!b && none.bible && none.freewrite && none.off && none.flux && none.arbor === true, none);

  // ---------------------------------------------------------------- LOOK
  await open(app, '1', sessionId);
  const raw0 = await app.evalJs(RAW);
  const o1 = await press(app, `[data-story-open=${q(sessionId)}]`, 600);
  const box = await app.evalJs(BOX);
  const c1 = await press(app, '[data-story-box] [data-story-cancel]', 500);
  const closed1 = await app.evalJs(BOX);
  await press(app, `[data-story-open=${q(sessionId)}]`, 600);
  const again = await app.evalJs(BOX);
  await app.key('Escape'); await sleep(500);
  const closed2 = await app.evalJs(BOX);
  const raw1 = await app.evalJs(RAW);
  ok('LOOK the box says its title, the new Page\'s name and that nothing moves, with Make Chapter and Cancel; looking saves nothing',
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> !!o1.pressed && !!box && box.title === 'Make a chapter from this session' && box.line === BOX_LINE(CHAPTER) && box.note === 'Moves nothing. Writes nothing for you. Your notes stay here.' && box.make === 'Make Chapter' && box.cancel === 'Cancel'
    !!o1.pressed && !!box && box.title === 'Make chapter from this session' && box.line === BOX_LINE(CHAPTER) && box.note === 'Moves nothing. Writes nothing for you. Your notes stay here.' && box.make === 'Make Chapter' && box.cancel === 'Cancel'
      && !!c1.pressed && closed1 === null && !!again && closed2 === null && J(raw0) === J(raw1), { o1, box, c1, closed1, again: !!again, closed2, same: J(raw0) === J(raw1) });

  // ---------------------------------------------------------------- KEYS
  const panelOpen = "document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'";
  await open(app, '1', sessionId);
  const grip = await press(app, '.wz-tutor-grip', 900);
  const k0 = await app.evalJs(panelOpen);
  const ko = await press(app, `[data-story-open=${q(sessionId)}]`, 600);
  const kBox = await app.evalJs(BOX);
  await app.key('Tab'); await sleep(500);
  const k1 = await app.evalJs(panelOpen);
  await app.key('Enter'); await sleep(500);
  const k2 = await app.evalJs(panelOpen);
  await app.key('Escape'); await sleep(500);
  ok('KEYS Tab and Enter inside the box leave the side panel behind it open', !!grip.pressed && k0 === true && !!ko.pressed && !!kBox && k1 === true && k2 === true, { grip, k0, ko, box: !!kBox, k1, k2 });

  // ---------------------------------------------------------------- MAKE
  const make = async (from = sessionId) => {
    const before = (await app.evalJs(STORE)).allSets.map((p) => p.id);
    const a = await press(app, `[data-story-open=${q(from)}]`, 600);
    const m = await press(app, '[data-story-box] [data-story-make]', 2200);
    const after = await app.evalJs(STORE);
    const made = after.sets.filter((p) => !before.includes(p.id));
    const parts = made.length === 1 ? after.entries.filter((e) => e.projectId === made[0].id && e.pageType !== 'board') : [];
    return { a, m, made, parts, store: after };
  };
  const sessionBefore = (await app.evalJs(STORE)).entries.find((e) => e.id === sessionId);
  const first = await make();
  const part = first.parts[0] || { id: 'none' };
  const planId = first.store.entries.find((e) => e.id === part.id)?.planBoardId || 'none';
  const plan = first.store.entries.find((e) => e.id === planId);
  const cards = (plan?.boxes || []).filter((x) => x.kind === 'text' && !x.deletedAt).sort((x, y) => (x.seq ?? 0) - (y.seq ?? 0));
  const links = (first.store.entries.find((e) => e.id === part.id)?.pageLinks || []).filter((l) => !l.deletedAt && l.bEntryId === sessionId);
  const sessionAfter = first.store.entries.find((e) => e.id === sessionId);
  const hash = await app.evalJs('location.hash');
  const mode = await app.evalJs(`localStorage.getItem('wrizo-mode-page-' + ${q(part.id)})`);
  const made = JSON.stringify([first.store.entries.find((e) => e.id === part.id), plan]);
  ok('MAKE one press makes "Chapter 7 · The Bridge at Kell" in the same Project, one empty Section, five questions with their grey lines, connected to the notes, open in Draft; the notes are unchanged and none of their words are copied',
    !!first.a.pressed && !!first.m.pressed && first.made.length === 1 && first.made[0].title === CHAPTER && first.made[0].drawerId === drawer.id && first.made[0].kind === undefined
      && first.parts.length === 1 && (part.text || '') === '' && J(cards.map((c) => c.text)) === J(QUESTIONS) && J(cards.map((c) => c.planHint ?? '')) === J(HINTS) && links.length === 1
      && hash.includes(part.id) && mode === 'drafting' && !!sessionAfter && sessionAfter.text === sessionBefore.text && J(sessionAfter.pageSettings) === J(sessionBefore.pageSettings) && !made.includes('Brannoc'),
    { a: first.a, m: first.m, made: first.made.map((p) => [p.title, p.kind ?? null]), parts: first.parts.length, cards: cards.map((c) => [c.text, c.planHint ?? '']), links: links.length, hash, mode });

  // ---------------------------------------------------------------- PLAN
  const view = await app.evalJs(PLAN);
  ok('PLAN The Plan is open on the new Page: its Plan named in the short form "Chapter 7 · Questions" (Fable, Dec 9: the card cuts the long one), the five rows, each question readable whole, with their grey lines, the chip "From Session 7" and one Undo',
    !!view && J(view.text) === J(QUESTIONS) && J(view.hints) === J(HINTS) && view.chip === 'From Session 7' && view.chipFrom === sessionId && view.board === 'Chapter 7 · Questions' && view.chipSeen && view.undoSeen && view.whole.length === 5 && view.whole.every(Boolean), view);

  // ---------------------------------------------------------------- CHIP
  const c = await press(app, '[data-back-plan] [data-story-from]', 1500);
  await app.waitFor('!!window.wrizoSplit', { label: 'the split seam' }).catch(() => {});
  const split = await app.evalJs("(() => { const s = window.wrizoSplit?.get(); return s ? JSON.stringify(s) : null; })()");
  ok('CHIP the chip opens the session\'s notes beside the new Page', !!c.pressed && !!split && split.includes(sessionId) && (await app.evalJs('location.hash')).includes(part.id), { c, split });
  await app.evalJs('window.wrizoSplit?.close(); null'); await sleep(900);

  // ---------------------------------------------------------------- STILL, then WRITTEN
  await open(app, '1', part.id);
  const second = await make();   // (no button here: this Page is not Session Notes)
  await open(app, '1', sessionId);
  const w = await make();
  const wPart = w.parts[0] || { id: 'none' };
  const planShown = await app.evalJs(PLAN);
  const ed = await press(app, '.forward-only-editor', 600);
  await app.waitFor('!!window.wrizoPlanRenders', { label: 'the render count' }).catch(() => {});
  const n0 = await app.evalJs('window.wrizoPlanRenders ? window.wrizoPlanRenders() : null');
  await app.typeKeys('The ropes sang before they broke.'); await sleep(1800);
  const n1 = await app.evalJs('window.wrizoPlanRenders ? window.wrizoPlanRenders() : null');
  const stillUp = await app.evalJs(PLAN);
  ok('STILL the Plan tab does not redraw while she types in the new Page', !!planShown && !!ed.pressed && n0 !== null && n1 === n0 && !!stillUp, { n0, n1, up: !!stillUp });
  // her typing puts the Back menu away and fades the screen's edges (the app's own rules): her pointer moving brings the tab back, she opens the menu again, and the Undo is still there
  await app.mouseMove(700, 420); await app.mouseMove(900, 440); await sleep(900);
  const reopen = [];
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { reopen.push(await press(app, '.wz-tutor-grip', 900)); reopen.push(await press(app, '#wz-tutor-tab-plan', 600)); }
  const u = await press(app, '[data-back-plan] [data-story-undo]', 1500);
  const wa = await app.evalJs(STORE);
  const trashed = wa.all.find((e) => e.id === wPart.id);
  const wlinks = (trashed?.pageLinks || []).filter((l) => !l.deletedAt && l.bEntryId === sessionId);
  ok('WRITTEN Undo after she has written sends the Page to the Trash with her words, takes the connection back and returns her to the notes',
    !!u.pressed && !!trashed && !!trashed.deletedAt && !trashed.purgedAt && /ropes sang/.test(trashed.text || '') && wlinks.length === 0 && (await app.evalJs('location.hash')).includes(sessionId),
    { reopen, u, trashed: trashed && { deleted: !!trashed.deletedAt, purged: !!trashed.purgedAt, text: trashed.text }, links: wlinks.length });

  // ---------------------------------------------------------------- MENU
  await app.waitFor('!!window.wrizoParts', { label: 'the parts seam' });
  const aside = await app.evalJs(`window.wrizoParts.newPart(${q(notesSet)}, { afterId: ${q(sessionId)}, name: 'The Aftermath' })`);
  await open(app, '1', sessionId);
  await openSections(app);
  const more = await press(app, `.wz-sliver [data-part-more=${q(aside)}]`, 600);
  // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
  //>const row = await app.evalJs("(() => { const b = document.querySelector('[data-part-menu] [data-part-act=story]'); return b ? { words: b.textContent.trim(), label: b.getAttribute('aria-label'), tip: b.getAttribute('data-tip') } : null; })()");
  const row = await app.evalJs("(() => { const b = document.querySelector('[data-part-menu] [data-part-act=story]'); return b ? { words: b.textContent.trim(), sign: !!b.querySelector('svg') } : null; })()");
  const pressRow = await press(app, '[data-part-menu] [data-part-act=story]', 700);
  const mbox = await app.evalJs(BOX);
  await app.key('Escape'); await sleep(500);
  ok('MENU the Section menu has the same icon; a Section with another name gives "Chapter · The Aftermath"',
    // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
    //>!!more.pressed && !!row && row.words === '' && row.label === 'Session to Story' && row.tip === row.label && !!pressRow.pressed && !!mbox && mbox.line === BOX_LINE('Chapter · The Aftermath'), { more, row, pressRow, mbox });
    !!more.pressed && !!row && row.words === 'Session to Story' && row.sign && !!pressRow.pressed && !!mbox && mbox.line === BOX_LINE('Chapter · The Aftermath'), { more, row, pressRow, mbox });

  // ---------------------------------------------------------------- UNNUMBERED (Fable, Dec 9, 5:26 pm: two chapters from unnumbered sessions must not share a Plan's name)
  await app.waitFor('!!window.wrizoParts', { label: 'the parts seam' });
  const longPart = await app.evalJs(`window.wrizoParts.newPart(${q(notesSet)}, { afterId: ${q(aside)}, name: 'After the Bridge Fell at Night' })`);
  const planNameFrom = async (from) => {
    await open(app, '1', from);
    const m = await make(from);
    const part = m.parts[0] || { id: 'none' };
    const plan = m.store.entries.find((e) => e.id === part.id)?.planBoardId;
    return { title: m.made[0]?.title ?? null, plan: (m.store.entries.find((e) => e.id === plan)?.text || '').split('\n')[0] };
  };
  const u1 = await planNameFrom(aside), u2 = await planNameFrom(longPart);
  ok('UNNUMBERED a chapter from a session with no number names its Plan for its own first words (whole words, up to 20 characters), not "Chapter"',
    u1.title === 'Chapter · The Aftermath' && u1.plan === 'The Aftermath · Questions' && u2.plan === 'After the Bridge · Questions', { u1, u2 });

  // ---------------------------------------------------------------- TWICE and BACK
  await open(app, '1', sessionId);
  const t1 = await make();
  await open(app, '1', sessionId);
  const t2 = await make();
  const both = (await app.evalJs(STORE)).sets.filter((p) => p.drawerId === drawer.id && p.title === CHAPTER);
  ok('TWICE Make Chapter twice makes two Pages', t1.made.length === 1 && t2.made.length === 1 && t1.made[0].id !== t2.made[0].id && both.length >= 2 && second.made.length === 0, { both: both.length, t1: t1.made.length, t2: t2.made.length, second: second.made.length });
  const last = t2.parts[0] || { id: 'none' };
  const lastPlan = t2.store.entries.find((e) => e.id === last.id)?.planBoardId || 'none';
  await app.waitFor('!!window.wrizoPatchEntry', { label: 'the entry seam' });
  await app.evalJs(`window.wrizoPatchEntry(${q(lastPlan)}, { text: 'My own name for it' }); window.wrizoFlushNow(); null`); await sleep(500);
  const back = await press(app, '[data-back-plan] [data-story-undo]', 1500);
  const ba = await app.evalJs(STORE);
  const inTrash = ba.all.filter((e) => [last.id, lastPlan].includes(e.id) && !e.purgedAt);
  ok('BACK Undo of a Page still as made (its Plan renamed by her) leaves nothing of it, in the Trash either, and returns her to the notes',
    !!back.pressed && last.id !== 'none' && inTrash.length === 0 && !ba.sets.some((p) => p.id === t2.made[0]?.id) && (await app.evalJs('location.hash')).includes(sessionId), { back, inTrash: inTrash.map((e) => [e.id, !!e.deletedAt]) });
  // ---------------------------------------------------------------- TRASHED: what she added and has already sent to the Trash is still hers
  const undoAfter = async (seed) => {
    await open(app, '1', sessionId);
    const m = await make();
    const part = m.parts[0] || { id: 'none' };
    const plan = m.store.entries.find((e) => e.id === part.id)?.planBoardId || 'none';
    await app.waitFor('!!window.wrizoPatchEntry && !!window.wrizoParts', { label: 'the seams' });
    const own = await seed(m, part, plan);
    await sleep(600);
    const undo = await press(app, '[data-back-plan] [data-story-undo]', 1500);
    const s = await app.evalJs(STORE);
    const trashed = [part.id, plan].map((id) => { const e = s.all.find((x) => x.id === id); return !!e && !!e.deletedAt && !e.purgedAt; });
    return { made: part.id !== 'none', undo, trashed, set: s.allSets.find((x) => x.id === m.made[0]?.id), all: s.all, own, plan };
  };
  const ts = await undoAfter(async (m, part) => {
    const id = await app.evalJs(`window.wrizoParts.newPart(${q(m.made[0]?.id || 'none')}, { afterId: ${q(part.id)}, name: 'Aside' })`);
    await app.evalJs(`window.wrizoPatchEntry(${q(id)}, { text: 'The captain lied about the toll.' }); window.wrizoPatchEntry(${q(id)}, { deletedAt: new Date().toISOString() }); window.wrizoFlushNow(); null`);
    return id;
  });
  const aside2 = ts.all.find((e) => e.id === ts.own);
  ok('TRASHED-SECTION a Section she wrote and sent to the Trash counts as hers: Undo sends the chapter to the Trash, destroys nothing, and her words are still there',
    ts.made && !!ts.undo.pressed && ts.trashed.every(Boolean) && !!ts.set && !ts.set.purgedAt && !!aside2 && !!aside2.deletedAt && !aside2.purgedAt && aside2.text === 'The captain lied about the toll.',
    { undo: ts.undo, trashed: ts.trashed, setPurged: !!ts.set?.purgedAt, aside: aside2 && [!!aside2.deletedAt, !!aside2.purgedAt, aside2.text] });
  const tc = await undoAfter(async (m, part, plan) => {
    const boxes = m.store.entries.find((e) => e.id === plan)?.boxes || [];
    const now = new Date().toISOString();
    const mine = { ...(boxes.find((b) => b.planHint) || {}), id: 'my-own-card', text: 'Ask Dev about the rope', planHint: undefined, deletedAt: now, updatedAt: now };
    await app.evalJs(`window.wrizoPatchEntry(${q(plan)}, { boxes: ${J([...boxes, mine])} }); window.wrizoFlushNow(); null`);
    return mine.id;
  });
  const board = tc.all.find((e) => e.id === tc.plan);
  const mineKept = (board?.boxes || []).find((b) => b.id === tc.own);
  ok('TRASHED-CARD a Card she added to the Plan and sent to the Trash counts as hers: Undo sends the chapter to the Trash and the Card keeps her words',
    tc.made && !!tc.undo.pressed && tc.trashed.every(Boolean) && !!mineKept && mineKept.text === 'Ask Dev about the rope', { undo: tc.undo, trashed: tc.trashed, card: mineKept && mineKept.text });
});

const bad = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  [' + c.detail.slice(0, 900) + ']'}`);
console.log(bad.length ? `SESSION-STORY-LIVE VERIFY: FAIL - ${bad.length}/${checks.length} failed` : `SESSION-STORY-LIVE VERIFY: PASS (${checks.length} checks)`);
process.exit(bad.length ? 1 : 0);
