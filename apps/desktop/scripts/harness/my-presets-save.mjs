// SAVE AS PRESET (PRESETS-B, My Presets P1; Fable, Dec 9, 1:39 pm: "your storage plan is accepted. Build P1 (Save as Preset) ... behind ?plans=1, Machina first ... Your two guards against her words slipping in are required, each with
// a check, red first"; mockup A2; Nick's rulings of Nov 23 and Dec 6 on what a preset of hers keeps).
//
// The fixture, through the app's own seams (never raw storage): a Doc in a drawer with five Sections -
//   S0 "Act One · The Ordinary Tide" (1,204 words; colour b; narrow margins and a header with words in it)
//   S1 "The Stone Road" (level 1; a hex colour)
//   S2 UNNAMED, its first line "Marigold waited at the sluice gate for her brother"   (it SHOWS as its first six words and "...")
//   S3 UNNAMED, "Quiet harbour bells"                                                  (it shows as those three words)
//   S4 "Bibliography" (a Bibliography Section, empty)
// the Doc's style guide Chicago, and a Plan on S0 made by the app: From My Sections (so two rows are the unnamed Sections' own first words), a built-in structure (rows with questions), a row she types, a colour on one
// row's Card and a note under another row's name.
//
// OFF  O1 switch off: the Presets list has no "Save as Preset"
// ONLY M1 Arbor and Flux with the switch on: no "Save as Preset"
// BOX  D1 the door is the last thing in the Presets list and opens the box of mockup A2: its words, Kept, Left Behind, What It Will Make; Save Preset waits for a name; the × names itself
//      D2 looking, Cancel and Escape save nothing
//      D4 typing in the box does not close the side panel behind it: the Undo line is there to press
//      D3 a name typed with real keys and Save Preset: one preset, the line "... saved to My Presets." with Undo
// KEPT K1 Sections: her typed names, levels, colours and which kind each is, in order
//      K2 page setup (header on, its text left out) and the style guide
//      K3 Plan rows: names and levels in order, the question under each, the Card's colour, the position of its Section
// HERS (G3 also: she names the Section afterwards)
//      G1 GUARD ONE: an unnamed Section is saved with no name - none of its words are in the preset
//      G2 GUARD TWO: a Plan row that still reads as an unnamed Section's first words is left out, from the preset and from What It Will Make
//      G3 GUARD TWO, later: she rewrites that Section's first line; the row that holds the old words is still left out
//      G4 no header text, no text under a row's name, no word of any Section's text
//      G5 a preset points at nothing of hers: no id of the Doc, a Section, the board, a card or a link
//      G6 a loose Page with no name of its own: its one Section is saved unnamed
// SAVE A1 the account fact `presets`, each preset under its own stamp
//      A2 saving changes no Page, Section or board
//      A3 it stays in the account's facts under another theme with the switch off
//      A4 Undo removes it and leaves its mark (null, with a later stamp)
// CAP  C1 presets keep to 64 KB: the next save is refused, the box says so, nothing is added
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/my-presets-save.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const S0 = 'Act One · The Ordinary Tide';
const FIRST2 = 'Marigold waited at the sluice gate for her brother';
const TEXTS = [Array(1204).fill('word').join(' '), 'three small words', `${FIRST2}\nsecond line secret`, 'Quiet harbour bells', ''];   // S4 is EMPTY: an empty Section once stopped the box from drawing
const HERS = ['Marigold', 'Quiet harbour', 'second line secret', 'HEADWORDS', 'My secret note', 'word word', 'three small words'];
const NAME = 'Fantasy Three Acts';

function entryJs(id) { return `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === ${J(id)}) || null; })()`; }
// the account's facts as this device keeps them: the one stored record that has a `presets` fact
const FACT = "(() => { for (let i = 0; i < localStorage.length; i += 1) { try { const v = JSON.parse(localStorage.getItem(localStorage.key(i))); if (v && v.presets && v.presets.at) return v.presets; } catch { /* not JSON */ } } return null; })()";
function listJs() { return '(() => (window.wrizoMyPresets ? window.wrizoMyPresets.list() : null))()'; }

// a REAL pointer press, after showing the control is seen and reached
const trace = [];   // every press asked for, and why one was refused (printed with D3)
async function press(app, sel) { const r = await pressed(app, sel); trace.push([sel, r?.why ?? 'pressed']); return r; }
async function pressed(app, sel) {
  // the pointer first (NOMAD, Dec 25): the right menu stays while she types now, faded with the rest, and comes back when the pointer moves; a control looked for before that was "covered"
  const to = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (to) { await app.mouseMove(to.x, to.y - 3); await sleep(60); await app.mouseMove(to.x, to.y); await sleep(320); }
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit && hit.className) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(500);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(20); } };

async function openPlan(app, id, { plans = null, theme = 'machina' } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}')`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}${theme === 'flux' ? '' : '&flux3=0'}${plans === null ? '' : `&plans=${plans}`}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
  // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
  //> if (!await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'")) { await press(app, '.wz-tutor-grip'); await sleep(700); }
  //> await press(app, '#wz-tutor-tab-plan');
  await menuAt(app, 'right', 'plan');
  await app.waitFor("!!document.querySelector('[data-back-plan]')", { label: 'the Plan tab', timeout: 10000 }).catch(() => {});
  await sleep(500);
}
const openList = async (app) => { if (!await has(app, '[data-plan-preset-list]')) await press(app, '[data-plan-presets]'); await sleep(300); };
const openBox = async (app) => { await openList(app); const p = await press(app, '[data-plan-save-preset]'); await sleep(400); return p; };
const saveNamed = async (app, name) => { await openBox(app); await type(app, name); await press(app, '[data-save-preset-save]'); await sleep(600); };

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoPatchEntry === 'function' && typeof window.wrizoCreateDrawer === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  return app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Preset drawer').id;
    const doc = W.wrizoCreateBinder('The Doc', 'book', drawer).id;
    const texts = ${J(TEXTS)};
    const parts = [];
    for (let i = 0; i < texts.length; i += 1) { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: texts[i] }); parts.push(id); }
    P.renamePart(parts[0], ${J(S0)}); P.renamePart(parts[1], 'The Stone Road'); P.renamePart(parts[4], 'Bibliography');
    P.setPartLevel(doc, parts[1], 1); P.setPartColor(parts[0], 'b'); P.setPartColor(parts[1], '#AA3344'); P.setPartTemplate(parts[4], 'bibliography');
    const was = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === parts[0]).pageSettings || {};
    W.wrizoPatchEntry(parts[0], { pageSettings: Object.assign({}, was, { margins: 'narrow', lineSpacing: 2, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: true, text: 'HEADWORDS' }, footers: { on: false, text: 'HEADWORDS' } }) });
    W.wrizoCreateJournalPage({ id: 'mp-loose', text: 'Marigold alone on a loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return { doc, parts };
  })()`);
}

await withHarness(async (app) => {
  const { doc, parts } = await seed(app);
  const p0 = parts[0];

  // ---------------------------------------------------------------- OFF
  await openPlan(app, p0, { plans: '0' });
  await openList(app);
  ok('O1: switch OFF - the Presets list opens and has no "Save as Preset"', await has(app, '[data-plan-preset-list]') && !await has(app, '[data-plan-save-preset]'));

  // ---------------------------------------------------------------- the Plan, made by the app
  await openPlan(app, p0, { plans: '1' });
  await app.evalJs(`window.wrizoDocSettings.set(${J(p0)}, { styleGuide: 'chicago' })`);
  await openList(app); await press(app, '[data-plan-from-sections="presets"]'); await press(app, '[data-plan-sections-make]'); await sleep(600);
  await openList(app); await press(app, '[data-plan-preset="stasis"]'); await sleep(500); await press(app, '[data-meet-go]'); await sleep(700);
  await app.evalJs("document.querySelector('[data-plan-add]')?.focus()"); await sleep(150);
  await type(app, 'Every Clue in Plain Sight'); await app.key('Enter'); await sleep(700);
  const page = await app.evalJs(entryJs(p0));
  const boardId = page && page.planBoardId;
  const rowNames = await app.evalJs(`(() => { const b = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === ${J(boardId)}); return (b?.boxes || []).filter((x) => x.kind === 'text' && !x.deletedAt).sort((a, c) => a.seq - c.seq).map((x) => x.text.split('\\n')[0]); })()`);
  // a colour on her typed row's Card, and a note under the first row's name
  await app.evalJs(`(() => { const b = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === ${J(boardId)}); const boxes = b.boxes.map((x) => x.text === 'Every Clue in Plain Sight' ? Object.assign({}, x, { color: 'c' }) : x.text === ${J(S0)} ? Object.assign({}, x, { text: x.text + '\\nMy secret note' }) : x); window.wrizoPatchEntry(${J(boardId)}, { boxes }); window.wrizoFlushNow(); return null; })()`);
  ok('FIXTURE: the app made the Plan - five rows from the Sections (two of them the unnamed Sections\' own first words), the structure\'s rows and the one she typed; the style guide is Chicago',
    rowNames.length === 13 && rowNames[2] === 'Marigold waited at the sluice gate...' && rowNames[3] === 'Quiet harbour bells' && rowNames[12] === 'Every Clue in Plain Sight' && await app.evalJs(`window.wrizoDocSettings.styleGuideOf(${J(p0)}) === 'chicago'`), J(rowNames));

  // ---------------------------------------------------------------- the box
  await openPlan(app, p0, { plans: '1' });
  const stored = async () => J(await Promise.all([...parts, boardId].map((id) => app.evalJs(entryJs(id)))));
  const before = await stored();
  await openList(app);
  const door = await app.evalJs("(() => { const items = [...document.querySelectorAll('[data-plan-preset-list] button')]; const e = items[items.length - 1]; return e ? { last: e.hasAttribute('data-plan-save-preset'), word: e.textContent.trim() } : null; })()");
  await openBox(app);
  const box = await app.evalJs(`(() => { const d = document.querySelector('[data-save-preset]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
    return { title: t(d.querySelector('.wz-pfs-title')), heads: [...d.querySelectorAll('.wz-pfs-colhead')].map(t), kind: t(d.querySelector('[data-sap-kind]')),
      kept: [...d.querySelectorAll('[data-sap-kept] [data-sap-item]')].map((e) => [t(e.querySelector('.wz-sap-what')), t(e.querySelector('.wz-sap-sub'))]),
      behind: [...d.querySelectorAll('[data-sap-behind] [data-sap-item]')].map((e) => [t(e.querySelector('.wz-sap-what')), t(e.querySelector('.wz-sap-sub'))]),
      lines: [...d.querySelectorAll('[data-sap-make] .wz-pfs-name')].map(t), foot: t(d.querySelector('[data-sap-foot]')), saveOff: d.querySelector('[data-save-preset-save]').disabled,
      focus: document.activeElement === d.querySelector('[data-sap-name]'), x: [d.querySelector('[data-save-preset-close]').getAttribute('aria-label'), d.querySelector('[data-save-preset-close]').getAttribute('data-tip')],
      all: d.textContent }; })()`);
  ok('D1: "Save as Preset" is the last thing in the Presets list and opens the box of mockup A2 - its words, five Kept, three Left Behind; the name has the caret, Save Preset waits for it, the × names itself',
    !!door && door.last && door.word === 'Save as Preset' && !!box && box.title === 'Save as Preset' && J(box.heads) === J(['NAME', 'KIND', 'WHAT IT WILL MAKE', 'KEPT', 'LEFT BEHIND']) && box.kind === 'Page'
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> && J(box.kept) === J([['Section names, order and levels', `5 Sections · ${S0} to Bibliography`], ['Section colours', null], ['Page setup and style guide', 'US Letter · Chicago'], ['Plan row names and levels', '11 rows'], ['Notes and questions you write for the preset', 'The text under a row, never text from your Pages']])
    && J(box.kept) === J([['Section names, order and levels', `5 Sections · ${S0} to Bibliography`], ['Section colors', null], ['Page setup and style guide', 'US Letter · Chicago'], ['Plan row names and levels', '11 rows'], ['Notes and questions you write for the preset', 'The text under a row, never text from your Pages']])
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
    //> && J(box.behind) === J([['Your words in every Section', '1,222 words stay on this Page only'], ['Sources and Cards', null], ['Feedback and its history', null]])
    && J(box.behind) === J([['Your words in every Section', '1,222 words stay on this Page only'], ['Sources and Notes', null], ['Feedback and its history', null]])
    // SUCCESSOR (FIX, Dec 31; the name comes filled in since Dec 27, so Save Preset is ready at once). The old line, verbatim:
//>     && box.lines.length === 11 && box.foot === 'Lands in My Presets. Private to you.' && box.saveOff === true && box.focus === true && box.x[0] === 'Cancel' && box.x[1] === 'Cancel', J({ door, box: box && { ...box, all: undefined } }));
    && box.lines.length === 11 && box.foot === 'Lands in My Presets. Private to you.' && box.saveOff === false && box.focus === true && box.x[0] === 'Cancel' && box.x[1] === 'Cancel', J({ door, box: box && { ...box, all: undefined } }));
  await press(app, '[data-save-preset-cancel]');
  await openBox(app); trace.push(['box', await has(app, '[data-save-preset]')]); await type(app, 'not kept'); await app.key('Escape'); await sleep(500);
  ok('D2: looking, Cancel and Escape save nothing', !await has(app, '[data-save-preset]') && (await app.evalJs(FACT)) === null && J(await app.evalJs(listJs())) === '[]', J(await app.evalJs(listJs())));

  await saveNamed(app, NAME);
  const list = (await app.evalJs(listJs())) || [];
  const line = await app.evalJs("(() => { const u = document.querySelector('[data-graft-undo]'); return u ? [u.querySelector('span')?.textContent.trim(), u.querySelector('button')?.textContent.trim()] : []; })()");
  ok('D3: a name typed with real keys and Save Preset - one preset of that name, and the Plan says so with Undo', list.length === 1 && list[0].preset.name === NAME && list[0].preset.kind === 'page' && !await has(app, '[data-save-preset]') && line.includes(`“${NAME}” saved to My Presets.`) && line.includes('Undo'), J({ n: list.length, line, trace: trace.slice(-8), menu: await app.evalJs("({ open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), list: !!document.querySelector('[data-plan-preset-list]'), box: !!document.querySelector('[data-save-preset]'), on: document.activeElement?.className ?? null })") }));
  const seenUndo = await app.evalJs("(() => { const open = document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'; const b = document.querySelector('[data-graft-undo] button'); if (!b) return { open, why: 'no button' }; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)); return { open, reached: !!r.width && hit === b }; })()");
  ok('D4: she typed a name and the side panel is still open behind the box, so the Undo line is seen and can be pressed', !!seenUndo && seenUndo.open === true && seenUndo.reached === true, J(seenUndo));
  const preset = list[0] ? list[0].preset : { sections: [], rows: [] };
  const json = J(preset);

  ok('K1: her Sections - the names she typed, the levels, colours and kind of each, in order', J(preset.sections) === J([{ name: S0, level: 0, colour: 'b' }, { name: 'The Stone Road', level: 1, colour: '#AA3344' }, { level: 0 }, { level: 0 }, { name: 'Bibliography', level: 0, form: 'bibliography' }]), J(preset.sections));
  ok('K2: the page setup - header on and footer off with neither one\'s text - and the style guide', preset.style === 'chicago' && !!preset.setup && preset.setup.margins === 'narrow' && preset.setup.lineSpacing === 2 && J(preset.setup.pageNumbers) === J({ on: true, placement: 'top-right' }) && J(preset.setup.headers) === J({ on: true }) && J(preset.setup.footers) === J({ on: false }), J({ style: preset.style, setup: preset.setup }));
  const names = (preset.rows || []).map((r) => r.name);
  const asked = (preset.rows || []).filter((r) => r.ask);
  const typed = (preset.rows || []).find((r) => r.name === 'Every Clue in Plain Sight');
  ok('K3: her Plan rows in order with levels, the structure\'s questions under its rows, the Card\'s colour, and the position of each row\'s Section',
    names.length === 11 && J(names.slice(0, 3)) === J([S0, 'The Stone Road', 'Bibliography']) && asked.length === 7 && !!typed && typed.colour === 'c' && typed.level === 0 && typed.section === undefined
    && J((preset.rows || []).slice(0, 3).map((r) => r.section)) === J([0, 1, 4]), J(preset.rows));

  ok('G1 (GUARD ONE): an unnamed Section is saved with no name - none of its first words are in its place', preset.sections.length === 5 && !('name' in preset.sections[2]) && !('name' in preset.sections[3]), J(preset.sections.slice(2, 4)));
  ok('G2 (GUARD TWO): the rows that still read as an unnamed Section\'s first words are left out, of the preset and of What It Will Make',
    names.length > 0 && !names.some((n) => /Marigold|Quiet harbour/.test(n)) && !!box && !/Marigold|Quiet harbour/.test(box.lines.join('|')), J({ names, lines: box && box.lines }));
  await app.evalJs(`window.wrizoPatchEntry(${J(parts[2])}, { text: 'A new opening entirely, written the week after' }); window.wrizoFlushNow()`);
  await app.evalJs(`window.wrizoMyPresets && window.wrizoMyPresets.save(${J(p0)}, 'Later')`);
  const later = ((await app.evalJs(listJs())) || []).find((x) => x.preset.name === 'Later');
  ok('G3 (GUARD TWO, later): she rewrites that Section\'s first line; the row still holding the old words is left out, and the new words are not taken either', !!later && !/Marigold|new opening/.test(J(later.preset)), J(later && later.preset.rows.map((r) => r.name)));
  await app.evalJs(`window.wrizoParts.renamePart(${J(parts[2])}, 'The Sluice')`);
  await app.evalJs(`window.wrizoMyPresets && window.wrizoMyPresets.save(${J(p0)}, 'Named since')`);
  const since = ((await app.evalJs(listJs())) || []).find((x) => x.preset.name === 'Named since');
  ok('G3b (GUARD TWO, named since): she names that Section; the row holding its old first words is still left out, and the Section\'s new name is kept', !!since && !/Marigold/.test(J(since.preset)) && since.preset.sections[2].name === 'The Sluice', J(since && since.preset.rows.map((r) => r.name)));
  await app.evalJs(`window.wrizoParts.renamePart(${J(parts[2])}, '')`);
  ok('G4: no header text, no text under a row\'s name, no word of any Section\'s text is in the preset', json.length > 100 && !HERS.some((w) => json.includes(w)), J(HERS.filter((w) => json.includes(w))));
  const board = await app.evalJs(entryJs(boardId));
  const ids = [doc, ...parts, boardId, ...((board && board.boxes) || []).map((b) => b.id), ...((board && board.pageLinks) || []).map((l) => l.id)];
  ok('G5: a preset points at nothing of hers - no id of the Doc, a Section, the board, a card or a link record', json.length > 100 && ids.length > 20 && !ids.some((id) => json.includes(id)), J(ids.filter((id) => json.includes(id))));
  const loose = await app.evalJs(`(() => window.wrizoMyPresets ? window.wrizoMyPresets.shape('mp-loose') : null)()`);
  ok('G6: a loose Page with no name of its own - its one Section is saved unnamed, and none of its words', !!loose && J(loose.sections) === J([{ level: 0 }]) && !J(loose).includes('Marigold'), J(loose));

  const fact = await app.evalJs(FACT);
  const id = list[0] && list[0].id;
  ok('A1: the account fact `presets` holds it under its own key with its own stamp, so two devices\' presets are both kept', !!fact && !!id && !!fact[id] && !!fact.fieldAt && typeof fact.fieldAt[id] === 'string' && !Number.isNaN(Date.parse(fact.fieldAt[id])), J(fact && Object.keys(fact)));
  const after = await app.evalJs(`(() => { window.wrizoPatchEntry(${J(parts[2])}, { text: ${J(TEXTS[2])} }); window.wrizoFlushNow(); return null; })()`);
  void after;
  const strip = (s) => s.replace(/"updatedAt":"[^"]+"/g, '');
  const now = await stored();
  ok('A2: saving a preset changed no Section and no board (the Page\'s stored rows read as before)', strip(JSON.stringify(JSON.parse(now).filter((e, i) => i !== 2))) === strip(JSON.stringify(JSON.parse(before).filter((e, i) => i !== 2))));

  await openPlan(app, p0, { plans: '1' });
  await saveNamed(app, 'To undo');
  const two = (await app.evalJs(listJs())) || [];
  const gone = two.find((x) => x.preset.name === 'To undo');
  await app.evalJs("(() => { const b = document.querySelector('[data-graft-undo] button'); b && b.click(); return !!b; })()");
  await sleep(500);
  const f2 = await app.evalJs(FACT);
  ok('A4: Undo removes the preset just saved and no other, and leaves its mark (null, with a later stamp), so another device cannot bring it back',
    !!gone && !((await app.evalJs(listJs())) || []).some((x) => x.id === gone.id) && ((await app.evalJs(listJs())) || []).length === two.length - 1 && !!f2 && f2[gone.id] === null && f2.fieldAt[gone.id] > gone.preset.made, J({ mark: f2 && gone && f2[gone.id], two: two.length }));

  // ---------------------------------------------------------------- other themes
  for (const theme of ['plateau', 'flux']) {
    await openPlan(app, p0, { plans: '1', theme });
    await openList(app);
    // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor has Save as Preset; Flux does not yet). The former line, verbatim:
    //>ok(`M1 [${theme}]: with the switch ON the Presets list has no "Save as Preset" here (Machina first)`, await has(app, '[data-plan-preset-list]') && !await has(app, '[data-plan-save-preset]'));
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>ok(`M1 [${theme}] [successor]: with the switch ON the Presets list ${theme === 'plateau' ? 'has' : 'has no'} "Save as Preset" here (Arbor has it, Dec 17; Flux waits)`, await has(app, '[data-plan-preset-list]') && (await has(app, '[data-plan-save-preset]')) === (theme === 'plateau'));
    ok(`M1 [${theme}] [flux successor]: with the switch ON the Presets list has "Save as Preset" here (Arbor, Dec 17; Flux, Dec 22)`, await has(app, '[data-plan-preset-list]') && (await has(app, '[data-plan-save-preset]')) === true);
  }
  await openPlan(app, p0, { plans: '0', theme: 'flux' });
  const kept = await app.evalJs(FACT);
  ok('A3: under another theme with the switch off the account facts still hold her presets', !!kept && !!id && !!kept[id], J(kept && Object.keys(kept)));

  // ---------------------------------------------------------------- the cap
  await openPlan(app, p0, { plans: '1' });
  const filled = await app.evalJs(`(() => { const W = window.wrizoMyPresets; if (!W) return null; let n = 0, last = null; for (; n < 200; n += 1) { last = W.save(${J(p0)}, 'Filler ' + n); if (!last || !last.ok) break; } return { n, last, bytes: W.bytes(), count: W.list().length }; })()`);
  await saveNamed(app, 'One too many');
  const full = await app.evalJs(`(() => ({ open: !!document.querySelector('[data-save-preset]'), foot: document.querySelector('[data-sap-foot]')?.textContent.trim(), count: window.wrizoMyPresets?.list().length }))()`);
  ok('C1: presets keep to 64 KB - the next save is refused, the box stays and says so, nothing is added',
    !!filled && filled.n > 5 && filled.n < 200 && filled.last.why === 'full' && filled.bytes <= 65536 && full.open === true && full.foot === 'My Presets is full, so this preset was not saved. Delete one to make room.' && full.count === filled.count, J({ filled, full }));
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nMY-PRESETS-SAVE VERIFY: PASS (${checks.length} checks)` : `\nMY-PRESETS-SAVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
