// A BOARD'S PRESETS IS NEW'S OWN EVERY PRESET (PRESETS-B; Fable, Dec 25, 7:49 am: "The star on a Board opens the old Presets window... It should be New's own Every Preset, showing what makes a Board,
// with Not Sure? for the Guide. One window for presets, everywhere"). Machina, real presses.
//   E1  the preset square opens New's window: "Every Preset", "Not Sure?", what makes a Board by family, My Presets and Save as Preset; the old window is not there
//   E2  the Board's right-click "From a Preset" opens the same window
//   E3  a preset with no question is laid on the Board and the window is gone
//   E4  a preset with a question asks it; Back from the first question is this window again, not the old list
//   E5  "Not Sure?" opens the Guide; Esc comes back to this window, the next Esc shuts it
//   E6  the search finds a drawn sheet by what it makes ("comic")
//   E7  Save as Preset opens the save box
//   E8  behind the Guide no empty box stands (Arbor, Flux)
//   E9  [old look] the Boards pop-out's "All Presets" stands the list of presets
//   E10 a Preset pressed on a Board just made takes the blank Card's place
//   C0  every page and control was reached
// Run: node apps/desktop/scripts/harness/board-every-dec25.mjs (a box turn, or Actions)
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('BOARD-EVERY-DEC25 PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'C0'];
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const card = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.1, z: 1, text, updatedAt: AT, sizedByHand: true });
const WIN = '[data-new-window][data-view="board"]';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 9000) => { try { await app.waitFor(e, { label: label ?? e.slice(0, 60), timeout }); return true; } catch { unreached.push(label ?? e.slice(0, 80)); return false; } };
  const centre = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null; })()`);
  const at = async (x, y, wait = 500) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); };
  const press = async (sel, label, wait = 600) => { const c = await centre(sel); if (!c) { unreached.push(label ?? sel); return false; } await at(c.x, c.y, wait); return true; };
  const esc = async () => { await app.key('Escape'); await sleep(450); };
  const see = () => ev(`(() => { const w = document.querySelector(${J(WIN)}); const t = (e) => (e?.textContent || '').trim(); return {
    open: !!w, head: t(w?.querySelector('h2')), guide: t(w?.querySelector('[data-preset="help-me-choose"]')), groups: [...(w?.querySelectorAll('[data-new-group]') || [])].map((s) => s.getAttribute('data-new-group')),
    mine: !!w?.querySelector('[data-bp-mine]'), save: !!w?.querySelector('[data-bp-save]'), search: document.activeElement === w?.querySelector('[data-new-search]'),
    decks: w?.querySelectorAll('[data-deck-id]').length || 0, visual: w?.querySelectorAll('[data-visual-id]').length || 0, old: !!document.querySelector('.deck-wizard-dialog') }; })()`);
  const boxes = async () => { await sleep(2400); await ev('window.wrizoFlushNow(); null'); await sleep(100); return ev("window.wrizoStoredBoxes('be-board').filter((b) => !b.deletedAt && b.kind === 'text').length"); };
  const open = async () => { await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/be-board'; null"); await soft("!!document.querySelector('.board-canvas [data-box-id]') && !!document.querySelector('[data-board-edge=\"preset\"]')", 'the Board and its squares'); await sleep(1200); };
  const openWin = async () => { await press('[data-board-edge="preset"]', 'Preset', 700); return soft(`!!document.querySelector(${J(WIN)})`, 'the window'); };

  await app.emulateDpr(1, 1600, 900); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'be-board', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: ${J(AT)}, boxes: ${J([card('one', 'The Ninth Boat', 0.08, 0.06)])} }); window.wrizoFlushNow(); return null; })()`);

  await open();
  await openWin();
  const e1 = await see();
  ok('E1 the preset square opens Every Preset with what makes a Board, Not Sure?, My Presets and Save as Preset; the old window is not there',
    // SUCCESSOR (FIX, Jan 1: L137 groups a Board's presets by what she needs). The old line:
    //> e1.open && e1.head === 'Every Preset' && e1.guide === 'Not Sure?' && J(e1.groups) === J(['story', 'script', 'paper', 'work', 'visual']) && e1.mine && e1.save && e1.search && e1.decks > 15 && e1.visual >= 4 && !e1.old, e1);
    e1.open && e1.head === 'Every Preset' && e1.guide === 'Not Sure?' && J(e1.groups) === J(['start', 'shape', 'people', 'world', 'case', 'win', 'sort', 'draw']) && e1.mine && e1.save && e1.search && e1.decks > 15 && e1.visual >= 4 && !e1.old, e1);
  await esc();

  const spot = await ev("(() => { const b = document.querySelector('.board-canvas').getBoundingClientRect(); return { x: b.left + b.width * 0.6, y: b.top + b.height * 0.7 }; })()");
  await app.mouseMove(spot.x, spot.y);
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 });
  await sleep(600);
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> const marked = await ev("(() => { const b = [...document.querySelectorAll('[role=\"menuitem\"], .context-menu button')].find((x) => /From a Preset/.test(x.textContent || '')); if (b) b.setAttribute('data-be-item', ''); return !!b; })()");
  const marked = await ev("(() => { const b = [...document.querySelectorAll('[role=\"menuitem\"], .context-menu button')].find((x) => /From Preset/.test(x.textContent || '')); if (b) b.setAttribute('data-be-item', ''); return !!b; })()");
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> if (marked) await press('[data-be-item]', 'From a Preset', 700);
  if (marked) await press('[data-be-item]', 'From Preset', 700);
  const e2 = await see();
  ok('E2 the Board\'s right-click "From a Preset" opens the same window', marked && e2.open && !e2.old, { marked, ...e2 });
  await esc();

  const had = await boxes();
  await openWin();
  await press(`${WIN} [data-deck-id="story-circle"]`, 'Story Circle', 900);
  const after = await boxes();
  const e3 = await see();
  ok('E3 a preset with no question is laid on the Board and the window is gone', after === had + 8 && !e3.open && !e3.old, { had, after, open: e3.open, old: e3.old });

  await openWin();
  await press(`${WIN} [data-deck-id="three-act"]`, 'Three Acts', 900);
  const q = await ev("(document.querySelector('.deck-wizard-question')?.textContent || '').trim()");
  await press('.deck-wizard-back', 'Back', 900);
  const e4 = await see();
  ok('E4 a preset with a question asks it, and Back from the first question is this window again', !!q && e4.open && !e4.old, { q, open: e4.open, old: e4.old });

  await press(`${WIN} [data-preset="help-me-choose"]`, 'Not Sure?', 900);
  const guide = await ev("(() => ({ open: !document.querySelector('[data-new-window]'), asks: !!document.querySelector('.deck-wizard-backdrop') }))()");
  await esc();
  const back = await see();
  await esc();
  const gone = await see();
  ok('E5 Not Sure? opens the Guide; Esc comes back to this window, and the next Esc shuts it', guide.open && guide.asks && back.open && !back.old && !gone.open && !gone.old, { guide, back: { open: back.open, old: back.old }, gone: { open: gone.open, old: gone.old } });
  // Jan 1 (FIX, Fable's line): the keyboard is in the window again once the Guide is shut.
  await openWin();
  await press(`${WIN} [data-preset="help-me-choose"]`, 'Not Sure?', 900);
  await esc();
  await app.typeKeys('pl'); await sleep(300);
  const typed = await ev("document.querySelector('[data-bp-search]')?.value ?? null");
  ok('E5b what she types after the Guide is shut lands in the search', typed === 'pl', { typed });
  await app.key('Backspace'); await app.key('Backspace'); await sleep(200);
  await esc();

  await openWin();
  await app.cdp('Input.insertText', { text: 'comic' });
  await sleep(500);
  const found = await ev(`[...document.querySelectorAll('${WIN} [data-visual-id]')].map((b) => b.getAttribute('data-visual-id'))`);
  ok('E6 the search finds a drawn sheet by what it makes', found.includes('visual-comic') && found.length >= 2, found);
  await esc();

  await openWin();
  await press(`${WIN} [data-bp-save]`, 'Save as Preset', 900);
  const saveBox = await ev("(() => ({ gone: !document.querySelector('[data-new-window]'), box: !!document.querySelector('[role=\"dialog\"] input') }))()");
  ok('E7 Save as Preset opens the save box', saveBox.gone && saveBox.box, saveBox);

  // E8 (Dec 26): where the Guide is a layer of its own (Arbor, Flux) "Not Sure?" left an empty box standing behind it
  const behind = [];
  for (const theme of ['plateau', 'flux']) {
    await ev(`(() => { window.wrizoTheme.set('${theme}'); return null; })()`);
    await open(); await openWin();
    await press(`${WIN} [data-preset="help-me-choose"]`, `Not Sure? in ${theme}`, 900);
    behind.push(await ev("(() => { const d = document.querySelector('.deck-wizard-dialog'); const r = d?.getBoundingClientRect(); return { guide: !!document.querySelector('.help-panel'), box: d ? { inside: d.children.length, w: Math.round(r.width), h: Math.round(r.height) } : null }; })()"));
    await esc(); await esc();
  }
  ok('E8 behind the Guide no empty box stands, in Arbor and in Flux', behind.length === 2 && behind.every((b) => b.guide && (!b.box || b.box.inside > 0)), behind);

  // E9 (Dec 26): the old look's Boards pop-out. Its Guide's "All Presets" asks for the list itself (the address says deck=library), and New's window does not stand in for it there
  await ev("localStorage.setItem('wrizo-theme', 'plateau'); history.replaceState(null, '', '/?reorg=0'); location.hash = '#/'; null");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 30000);
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'be-page', text: 'A first line to stand on.', createdAt: ${J(AT)}, origin: 'loose', source: 'page' }); window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/be-page'; null");
  await soft("!!document.querySelector('.forward-only-editor')", 'the page', 15000);
  await sleep(700);
  await ev("document.documentElement.hasAttribute('data-wz-write') && document.querySelector('[data-mode-key=\"draft\"]')?.click(); null");
  await sleep(700);
  await ev("document.querySelector('.wz-strip [data-category=\"plan\"]')?.click(); null");
  await soft("!!document.querySelector('.wz-sections[data-kind=\"boards\"]')", 'the old Boards pop-out');
  await ev("document.querySelector('.wz-sections [data-preset=\"help-me-choose\"]')?.click(); null");
  await soft("!!document.querySelector('[data-help-browse]')", 'the Guide from the pop-out');
  await ev("document.querySelector('[data-help-browse]')?.click(); null");
  await sleep(1600);
  const list = await ev("(() => { const d = document.querySelector('.deck-wizard-dialog'); return { hash: location.hash, box: !!d, inside: d ? d.children.length : 0, search: !!d?.querySelector('[data-bp-search]'), doors: d ? d.querySelectorAll('.wz-bp [data-door]').length : 0 }; })()");
  ok('E9 [old look] the Boards pop-out\'s "All Presets" stands the list of presets with its search, not an empty box', /deck=library/.test(list.hash) && list.search && list.doors >= 5, list);

  // E10 (Dec 26): a Board just made opens with one blank Card standing on it. A Preset pressed there takes its place: no empty Card stays, and it starts where it does on a bare Board (the address's way)
  await ev("localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); location.hash = '#/'; null");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams a third time', 30000);
  const born = async (byAddress) => {
    const stored = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board')";
    await ev("location.hash = '#/'; null"); await sleep(600);
    const had = await ev(`${stored}.map((e) => e.id)`);
    await ev(`location.hash = ${J(byAddress ? '#/page/new?kind=board&deck=three-act' : '#/page/new?kind=board')}; null`);
    if (!byAddress) {
      await soft("!!document.querySelector('.board-canvas [data-box-id]')", 'the blank Card'); await sleep(700);
      await openWin();
      await press(`${WIN} [data-new-group] [data-deck-id="three-act"]`, 'Three-Act', 900);
    }
    await soft("!!document.querySelector('.deck-wizard-option-btn')", 'the question');
    await press('.deck-wizard-option-btn', 'the first answer', 1500);
    await sleep(2000); await ev('window.wrizoFlushNow(); null'); await sleep(200);
    return ev(`${stored}.filter((e) => !${J(had)}.includes(e.id)).map((e) => (e.boxes || []).filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => ({ words: (b.text || '').trim().slice(0, 30), y: Math.round(b.y * 1000) / 1000 })))`);
  };
  const bare = await born(true), fresh = await born(false);
  const top = (m) => Math.min(...(m[0] ?? []).map((c) => c.y));
  ok('E10 a Preset pressed on a Board just made takes the blank Card\'s place: no empty Card stays, and it starts as high as on a bare Board',
    bare.length === 1 && fresh.length === 1 && bare[0].length >= 6 && fresh[0].length === bare[0].length && fresh[0].every((c) => c.words) && Math.abs(top(fresh) - top(bare)) < 0.005,
    { bare: [bare.length, bare[0]?.length, top(bare)], fresh: [fresh.length, fresh[0]?.length, top(fresh), fresh[0]?.filter((c) => !c.words)] });

  ok('C0 every page and control was reached', unreached.length === 0, unreached.slice(0, 8));
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

for (const name of NAMES) if (!checks.some((c) => c.name.startsWith(`${name} `))) ok(`${name} (the run stopped before it)`, false, 'not run');
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 600)}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`BOARD-EVERY-DEC25 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length}/${checks.length})`}`);
process.exit(failed ? 1 : 0);
