// W4 "HELP ME CHOOSE" - THE DOM HALF (a box turn). The logic - the 26-row pick table, determinism, nothing stored, Q3's landing, the why lines - is help-choose-census.mjs's, browserless. This drives the real app:
//   DOOR   D1  it NEVER opens without a press (the Boards pop-out open, no panel in the DOM, no dialog)
//          D2  ONE row at the top of the Presets list, first after the heading; Arbor "Ask the librarian", Flux "RUN DIAGNOSTIC", Machina "Intake"
//   FLOW   F1  Q2's answers depend on Q1 (a novel -> 5, a screenplay -> 2, poems -> straight to Q3)
//          F2  the result is the table's: short story / events and pressure -> Three-Act (Short story) + Scene-Sequel; novel / events -> Three-Act + Fifteen Beats (Novel)
//          F3  Q3's three answers never change the pick, and the panel says nothing of a Walk (was: "all land the same while the Walk is not shipped" - parked in the body, TOOLS #9)
//          L4  Q3 "everything" -> the dealt board opens as Open (no Walk)      L5  Q3 "a little" -> the Walk, with the first step's "?" popover already open (once: not again after Esc and a reload of the view); "the shape" -> the Walk, "?" closed
//   LAWS   L1  Esc closes it and focus returns to the door; L2 nothing is stored: localStorage is byte-identical after a full pass to the result; L3 the answers slide in <= 300 ms, and are CUTS at Ambiance 0
//   DEAL   B1  "Begin" opens the unborn board in the writer's CURRENT place (the same place params a preset carries) and DEALS the pick: short story -> Three-Act with the 6 cards of its short form, no question asked
//          B2  a pick whose deck still has a question (novel -> Three-Act) opens the wizard on that question; "Browse the shelves" opens the full library
//   DRESS  S1  Arbor: the olive panel, square, no blurred shadow; hover is brass         S2  Flux: bracket corners, the lime line fills by thirds, the orange bar on the result line
//          S3  Machina: a square panel in the theme's own tokens (Intake) - its variant is `intake` since TOOLS #9 (was `plain`, parked in the body); machina-intake.mjs owns the form
//
// Run (repo root; needs a box turn - node apps/desktop/scripts/box-take.mjs take <lane> <token>):  node scripts/harness/help-choose.mjs      HC_FRAMES=<dir> saves frames
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
import { openDoorFor } from './presets-b/board-door.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.HC_FRAMES || null;
const frame = async (app, name) => { if (!FRAMES) return; mkdirSync(FRAMES, { recursive: true }); writeFileSync(join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
const ED = '.forward-only-editor';

const boot = async (app, { theme = 'plateau', page = 'dark', dial = 50 } = {}) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');
    localStorage.setItem('wrizo-ambiance-dial', '${dial}'); localStorage.setItem('wrizo-theme', '${theme}');`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.evalJs(`window.wrizoTheme.set('${theme}'); window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${page}' })`);
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'hc-page', text: 'A first line to stand on.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(500);
  await app.evalJs("location.hash = '#/page/hc-page'");
  await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'the page', timeout: 12000 }).catch(() => {});
  await sleep(700);
  // SUPERSEDED (#149, FIX, Nov 28: a page that opens writing draws no rail - in Flux that is Wire In - so the Presets list is read in Draft)
  await app.evalJs("document.documentElement.hasAttribute('data-wz-write') && document.querySelector('[data-mode-key=\"draft\"]')?.click(); null");
  await sleep(700);
};
const openBoards = async (app) => {
  await app.evalJs(`(() => { const b = document.querySelector('.wz-strip [data-category="plan"]'); if (b) b.click(); })()`);
  await app.waitFor("!!document.querySelector('.wz-sections[data-kind=\"boards\"]')", { label: 'the Boards pop-out', timeout: 8000 }).catch(() => {});
  await sleep(300);
};
const door = (app) => app.evalJs(`(() => { const d = document.querySelector('[data-preset="help-me-choose"]'); if (!d) return null; const wrap = d.parentElement; const kids = [...wrap.children]; return { text: d.textContent.trim(), indexInPresets: kids.indexOf(d), firstAfterHeading: kids[1] === d, before: kids.length }; })()`);
// PRESETS-B successor: the Guide is the last door of the panel under "Presets"
const guideDoor = (app) => app.evalJs(`(() => { const d = document.querySelector('.wz-sections .wz-bp [data-preset="help-me-choose"]'); if (!d) return null; const doors = [...d.closest('.wz-bp').querySelectorAll('[data-door]')]; return { word: (d.querySelector('.wz-door-word')?.textContent || '').trim(), last: doors[doors.length - 1] === d, doors: doors.map((e) => e.getAttribute('data-door')), heading: (d.closest('.wz-sections-presets')?.querySelector('.wz-sections-heading')?.textContent || '').trim() }; })()`);
const isGuide = (g) => !!g && g.word === 'Guide' && g.last && g.doors.filter((d) => d === 'guide').length === 1;
const press = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`);
const option = (app, id) => press(app, `.help-panel [data-help-option="${id}"]`);
const panelState = (app) => app.evalJs(`(() => { const p = document.querySelector('.help-panel'); if (!p) return null; return { variant: p.dataset.helpTheme, options: [...p.querySelectorAll('[data-help-option]')].map((o) => o.dataset.helpOption), text: p.innerText.replace(/\\s+/g, ' ').slice(0, 400), hasBegin: !!p.querySelector('[data-help-begin]'), hasAlt: !!p.querySelector('[data-help-alt]'), focus: document.activeElement ? document.activeElement.className + '|' + (document.activeElement.dataset.preset || '') : null, kids: p.querySelectorAll('.help-step').length }; })()`);
const store = (app) => app.evalJs("JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]))");
const resultNames = (app) => app.evalJs(`(() => { const p = document.querySelector('.help-panel'); if (!p) return null; const b = p.querySelector('.help-book-title, .help-rline span, .help-q'); const al = p.querySelector('[data-help-alt]'); return { pick: (p.querySelector('.help-book-title') || p.querySelector('.help-rline span') || p.querySelector('.help-q') || {}).textContent || null, alt: al ? al.textContent.replace(/\\s+/g, ' ').trim() : null }; })()`);

// CONTRAST (Fable, W4 review): every TEXT in the olive alcove clears 4.5:1 against its own ground - the nearest opaque background, or, on the panel's gradient, its LIGHTEST stop (the worst case for light text).
// Brass is a ring / emblem colour here, never a text colour (brass on the tile measured 3.79:1, on the panel 2.4-2.9).
const SCAN = `(() => { const p = document.querySelector('.help-panel'); if (!p) return null;
  const rgb = (c) => { const m = /rgba?\\(([^)]+)\\)/.exec(c || ''); if (!m) return null; const v = m[1].split(',').map((x) => parseFloat(x)); return { c: v.slice(0, 3), a: v.length > 3 ? v[3] : 1 }; };
  const lum = ([r, g, b]) => { const f = (x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const lightest = (() => { const m = [...(getComputedStyle(p).backgroundImage.match(/rgba?\\([^)]+\\)/g) || [])].map((x) => rgb(x).c); return m.sort((a, b) => lum(b) - lum(a))[0] || [0, 0, 0]; })();
  const groundOf = (el) => { for (let n = el; n && n !== document.body; n = n.parentElement) { const bg = rgb(getComputedStyle(n).backgroundColor); if (bg && bg.a > 0.5) return bg.c; } return lightest; };
  const rows = []; const probe = document.createElement('i'); probe.style.color = 'var(--brass)'; document.body.appendChild(probe); const brass = rgb(getComputedStyle(probe).color).c; probe.remove();
  for (const el of p.querySelectorAll('*')) { if (el.closest('svg')) continue; const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own) continue; const col = rgb(getComputedStyle(el).color); if (!col) continue;
    rows.push({ el: el.className || el.tagName, ratio: Math.round(ratio(col.c, groundOf(el)) * 100) / 100, brassText: col.c.join() === brass.join() }); }
  return { n: rows.length, min: rows.reduce((m, r) => Math.min(m, r.ratio), 99), worst: rows.sort((a, b) => a.ratio - b.ratio).slice(0, 3), brassText: rows.filter((r) => r.brassText).length }; })()`;

await withHarness(async (app) => {
  // ======================================================= ARBOR - the door, the flow, the laws
  await boot(app, { theme: 'plateau', page: 'dark' });
  await openBoards(app);
  const noPanel = await app.evalJs("({ panel: !!document.querySelector('.help-panel'), dialogs: document.querySelectorAll('[role=\"dialog\"]').length })");
  ok('D1: it never opens without a press - the Boards pop-out is open and no help panel (nor any dialog) is in the DOM', !noPanel.panel && noPanel.dialogs === 0, JSON.stringify(noPanel));
  const d0 = await door(app);
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>ok('D2 [Arbor]: ONE row at the top of the Presets list - first after the heading - reading "Ask the librarian"', !!d0 && d0.firstAfterHeading && d0.text === 'Ask the librarian', JSON.stringify(d0));
  const g0 = await guideDoor(app);
  ok('D2 [Arbor] [PRESETS-B successor]: the Guide is one door of the Boards tab\'s panel, the last in its row, reading "Guide"', isGuide(g0), JSON.stringify({ d0, g0 }));
  const storeBefore = await store(app);

  await press(app, '[data-preset="help-me-choose"]');
  await app.waitFor("!!document.querySelector('.help-panel')", { label: 'the librarian', timeout: 6000 }).catch(() => {});
  await sleep(350);
  const q1s = await panelState(app);
  ok('F1 [Q1]: the first question offers the ten things you might be making', !!q1s && q1s.variant === 'librarian' && q1s.options.length === 10 && /What are you making/.test(q1s.text), JSON.stringify(q1s));
  await frame(app, 'arbor-dark-q1');
  await option(app, 'novel'); await sleep(350);
  const q2n = await panelState(app);
  await frame(app, 'arbor-dark-q2');
  await app.evalJs("document.querySelector('.help-back')?.click()"); await sleep(300);
  await option(app, 'screenplay'); await sleep(350);
  const q2s = await panelState(app);
  await app.evalJs("document.querySelector('.help-back')?.click()"); await sleep(300);
  await option(app, 'poems'); await sleep(350);
  const q2p = await panelState(app);
  ok('F1 [Q2 depends on Q1]: a novel -> 5 answers; a screenplay -> 2; poems have no second question (straight to "how much do you want to know")',
    !!q2n && q2n.options.length === 5 && !!q2s && q2s.options.length === 2 && !!q2p && q2p.options.length === 3 && /How much do you want to know/.test(q2p.text), JSON.stringify({ novel: q2n && q2n.options, screenplay: q2s && q2s.options, poems: q2p && q2p.options }));

  // novel -> events and pressure -> the shape
  await app.evalJs("document.querySelector('.help-back')?.click()"); await sleep(300);
  await app.evalJs("document.querySelector('.help-back')?.click()"); await sleep(300);
  await option(app, 'novel'); await sleep(300); await option(app, 'events-pressure'); await sleep(300);
  const q3 = await panelState(app);
  await frame(app, 'arbor-dark-q3');
  await option(app, 'shape'); await sleep(450);
  const r1 = await resultNames(app);
  await frame(app, 'arbor-dark-result');
  ok('F2 [novel / events and pressure]: the pick is Three-Act, the alternative the Fifteen Beats (Novel) - the table\'s row, each one press from dealing', !!r1 && /Three-Act/i.test(r1.pick || '') && /Fifteen|Feature/i.test(r1.alt || '') && (await panelState(app)).hasBegin && (await panelState(app)).hasAlt, JSON.stringify(r1));
  const storeDuring = await store(app);
  ok('L2: nothing is stored - localStorage is byte-identical after a full pass to the result (no key added, none changed)', storeBefore === storeDuring, storeBefore === storeDuring ? '' : 'differs');
  const stepAnim = await app.evalJs("(() => { const s = document.querySelector('.help-step'); return s ? { name: getComputedStyle(s).animationName, dur: getComputedStyle(s).animationDuration } : null; })()");
  ok('L3: the answers slide in <= 300 ms (the swipe grammar)', !!stepAnim && stepAnim.name === 'help-slide' && parseFloat(stepAnim.dur) <= 0.3, JSON.stringify(stepAnim));
  const dressA = await app.evalJs(`(() => { const p = document.querySelector('.help-panel'); const cs = getComputedStyle(p); const blurs = [...cs.boxShadow.matchAll(/(?:rgba?\\([^)]*\\)|#[0-9a-f]+)\\s+(-?[\\d.]+)px\\s+(-?[\\d.]+)px\\s+([\\d.]+)px/g)].map((m) => parseFloat(m[3])); return { bg: cs.backgroundImage.slice(0, 120), radius: cs.borderRadius, blurs, shadow: cs.boxShadow }; })()`);
  ok('S1 [Arbor]: the olive alcove - an olive gradient ground, square edges, and no blurred shadow (flat 1px edges only)', /rgb\(105, 115, 61\)/.test(dressA.bg) && parseFloat(dressA.radius) === 0 && dressA.blurs.every((b) => b === 0), JSON.stringify(dressA));

  const scanResult = await app.evalJs(SCAN);
  ok('C1 [Arbor result]: every text in the olive alcove clears 4.5:1 against its own ground (the lightest gradient stop on the panel) and NONE is brass - '+(scanResult ? scanResult.n : 0)+' texts, min '+(scanResult ? scanResult.min : '?'), !!scanResult && scanResult.n >= 8 && scanResult.min >= 4.5 && scanResult.brassText === 0, JSON.stringify(scanResult));

  // Q3 changes WHERE the pick lands (L4/L5 below), never WHAT is picked: all three answers show the same result
  const landings = [];
  for (const a of ['little', 'everything']) {
    await app.evalJs("document.querySelector('.help-back')?.click()"); await sleep(300);
    await option(app, a); await sleep(400);
    landings.push({ a, r: await resultNames(app), text: (await panelState(app)).text });
  }
  // ORIGINAL (parked, W1-absent era): ok('F3: Q3\'s answers all land the same while the Walk is not shipped - "a little", "the shape" and "everything" each give the same pick and nothing mentions a Walk', landings.every((l) => l.r && l.r.pick === r1.pick && !/walk/i.test(l.text)), JSON.stringify(landings.map((l) => l.r)));
  // SUCCESSOR (TOOLS #9, W1 live): the sense that still holds is "Q3 never changes the pick, and the panel never talks about a Walk" - where each answer LANDS is L4/L5's.
  ok('F3 [W1-live successor]: Q3\'s answers never change the pick - "a little", "the shape" and "everything" each show the same result, and the panel says nothing of a Walk (the landing is the board\'s, L4 / L5)', landings.every((l) => l.r && l.r.pick === r1.pick && !/walk/i.test(l.text)), JSON.stringify(landings.map((l) => l.r)));

  // L1: Esc closes it and focus returns to the door
  await app.key('Escape').catch(() => {});
  await sleep(350);
  const afterEsc = await app.evalJs("({ panel: !!document.querySelector('.help-panel'), focus: document.activeElement ? (document.activeElement.dataset.preset || document.activeElement.className) : null })");
  ok('L1: Esc closes the panel and focus returns to the door that opened it', !afterEsc.panel && afterEsc.focus === 'help-me-choose', JSON.stringify(afterEsc));

  // ---- B1: short story / events and pressure -> "Begin" deals Three-Act (Short story) in the CURRENT place, asking nothing
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>const presetUrl = await (async () => { await press(app, '.wz-sections-preset[data-preset="three-act"]'); await sleep(900); const h = await app.evalJs('location.hash'); await app.evalJs("location.hash = '#/page/hc-page'"); await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'back', timeout: 8000 }).catch(() => {}); await sleep(500); await openBoards(app); return h; })();
  const presetUrl = await (async () => { await app.evalJs(openDoorFor('three-act')); await press(app, '.wz-sections [data-deck-id="three-act"]'); await sleep(900); const h = await app.evalJs('location.hash'); await app.evalJs("location.hash = '#/page/hc-page'"); await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'back', timeout: 8000 }).catch(() => {}); await sleep(500); await openBoards(app); return h; })();
  await press(app, '[data-preset="help-me-choose"]'); await sleep(450);
  await option(app, 'short-story'); await sleep(300); await option(app, 'events-pressure'); await sleep(300); await option(app, 'shape'); await sleep(450);
  await press(app, '[data-help-begin]');
  await sleep(1800);
  const wizardOpen = await app.evalJs("!!document.querySelector('.deck-wizard-dialog')");
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()'); await sleep(500);
  // the dealt board, read from storage: the newest board whose cards carry a Three-Act step (the address - deck=three-act&da=format:short-story - is spent the moment the deal births the board)
  const born = await app.evalJs(`(() => { const found = []; for (const k of Object.keys(localStorage)) { let v; try { v = JSON.parse(localStorage.getItem(k)); } catch { continue; } if (!Array.isArray(v)) continue;
    for (const e of v) if (e && e.pageType === 'board' && Array.isArray(e.boxes) && e.boxes.some((b) => b && b.deckStep && b.deckStep.deck === 'three-act')) found.push({ origin: e.origin || null, projectId: e.projectId || null, steps: e.boxes.filter((b) => b && b.deckStep && b.deckStep.deck === 'three-act').length, last: String(e.createdAt || '') }); }
    return found; })()`);
  const presetOrigin = (String(presetUrl).match(/origin=(\w+)/) || [])[1] || null;
  const presetBinder = (String(presetUrl).match(/binder=([\w-]+)/) || [])[1] || null;
  const dealt = born.find((b) => b.steps === 6) || null;
  ok('B1: "Begin" on short story / events and pressure DEALS Three-Act (Short story) - its 6 cards, no wizard asked (it deals at once) - in the writer\'s CURRENT place (the same origin / set a preset carries)',
    !!dealt && !wizardOpen && dealt.origin === presetOrigin && (dealt.projectId || null) === presetBinder, JSON.stringify({ born, presetUrl, wizardOpen, presetOrigin, presetBinder }));
  await frame(app, 'arbor-dark-dealt-short-story');

  // ---- B2: novel / events -> Three-Act still asks Novel vs Novella; Browse opens the library
  await app.evalJs("location.hash = '#/page/hc-page'"); await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'back', timeout: 8000 }).catch(() => {}); await sleep(500);
  await openBoards(app);
  await press(app, '[data-preset="help-me-choose"]'); await sleep(450);
  await option(app, 'novel'); await sleep(300); await option(app, 'events-pressure'); await sleep(300); await option(app, 'little'); await sleep(450);
  await press(app, '[data-help-begin]'); await sleep(1500);
  const asks = await app.evalJs("({ dialog: !!document.querySelector('.deck-wizard-dialog'), opts: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.dataset.optionId), url: location.hash })");
  ok('B2: a pick whose deck still has a question (novel -> Three-Act) opens the wizard on THAT question (novel / novella / short story) - the deck asks its own', asks.dialog && asks.opts.join(',') === 'novel,novella,short-story' && /deck=three-act/.test(asks.url) && !/da=/.test(asks.url), JSON.stringify(asks));
  await app.evalJs("location.hash = '#/page/hc-page'"); await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'back', timeout: 8000 }).catch(() => {}); await sleep(500);
  await openBoards(app);
  await press(app, '[data-preset="help-me-choose"]'); await sleep(450);
  await press(app, '[data-help-browse]'); await sleep(1500);
  // PARKED (PRESETS-B, Dec 4: the full library is a search, the doors and cards; Fable, Dec 4, 5:05 pm), verbatim:
  //>const lib = await app.evalJs("({ dialog: !!document.querySelector('.deck-wizard-dialog'), rows: document.querySelectorAll('.deck-wizard-deck-row').length })");
  //>ok('B2: "Browse the shelves" opens the full library (the deck wizard on its list of decks)', lib.dialog && lib.rows >= 10, JSON.stringify(lib));
  // SUCCESSOR (TUTOR-B, Dec 26: a Board's Presets door opens New's own view (presets-b/board-every; Fable, Dec 25, 7:49 am)). As it stood:
  //>const lib = await app.evalJs("({ dialog: !!document.querySelector('.deck-wizard-dialog'), doors: document.querySelectorAll('.wz-bp [data-door]').length, search: !!document.querySelector('.wz-bp [data-bp-search]') })");
  //>ok('B2 [PRESETS successor]: "All Presets" opens the full library (the deck wizard on its search and its doors)', lib.dialog && lib.doors >= 5 && lib.search, JSON.stringify(lib));
  const lib = await app.evalJs("({ view: !!document.querySelector('[data-new-window][data-view=\"board\"]'), families: document.querySelectorAll('[data-new-window] [data-new-group]').length, search: !!document.querySelector('[data-new-window] [data-new-search]') })");
  ok('B2 [New successor]: "All Presets" opens New\'s view of every preset (its families by name, and its search)', lib.view && lib.families >= 5 && lib.search, JSON.stringify(lib));

  // ---- L4 / L5: Q3's landing is honoured by the host (TOOLS #9). short story / events and pressure deals at once (no deck question), so each answer lands straight on the dealt board.
  const landAs = async (q3) => {
    await app.evalJs("location.hash = '#/page/hc-page'"); await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'back', timeout: 8000 }).catch(() => {}); await sleep(500);
    await openBoards(app);
    await press(app, '[data-preset="help-me-choose"]'); await sleep(450);
    await option(app, 'short-story'); await sleep(300); await option(app, 'events-pressure'); await sleep(300); await option(app, q3); await sleep(450);
    await press(app, '[data-help-begin]'); await sleep(2000);
    return app.evalJs(`({ walk: !!document.querySelector('[data-walk]'), pop: !!document.querySelector('.board-step-pop'), popTitle: (document.querySelector('.board-step-pop .board-step-pop-k') || {}).textContent || null, openTab: (document.querySelector('[data-board-mode-tab][aria-pressed="true"]') || {}).dataset ? document.querySelector('[data-board-mode-tab][aria-pressed="true"]').dataset.view : null, cards: document.querySelectorAll('.board-card, [data-box-id]').length })`);
  };
  const everything = await landAs('everything');
  ok('L4: Q3 "everything" - the dealt board opens as Open, all cards at once, no Walk, no "?" popover', !everything.walk && !everything.pop && everything.openTab === 'open', JSON.stringify(everything));
  const little = await landAs('little');
  await frame(app, 'arbor-dark-little-walk');
  ok('L5: Q3 "a little" - the dealt board opens in the Walk with the first step\'s "?" popover already open', little.walk && little.pop && !!little.popTitle, JSON.stringify(little));
  await app.key('Escape').catch(() => {}); await sleep(300);
  const littleShut = await app.evalJs("({ walk: !!document.querySelector('[data-walk]'), pop: !!document.querySelector('.board-step-pop') })");
  ok('L5: the "?" is a ONE-SHOT - Esc closes it, the Walk stays, and it does not open itself again', littleShut.walk && !littleShut.pop, JSON.stringify(littleShut));
  const shape = await landAs('shape');
  ok('L5: Q3 "the shape" - the Walk, "?" closed', shape.walk && !shape.pop, JSON.stringify(shape));

  // ---- Ambiance 0: the slide is a cut
  await boot(app, { theme: 'plateau', page: 'dark', dial: 0 });
  await openBoards(app);
  await press(app, '[data-preset="help-me-choose"]'); await sleep(400);
  await option(app, 'novel'); await sleep(300);
  const still = await app.evalJs("(() => { const s = document.querySelector('.help-step'); return s ? { name: getComputedStyle(s).animationName, still: s.dataset.still } : null; })()");
  ok('L3 [Ambiance 0]: the answers CUT - no slide (animation none, the still state)', !!still && still.name === 'none' && still.still === 'true', JSON.stringify(still));

  // ---- Arbor light, both states (frames) + hover brass
  await boot(app, { theme: 'plateau', page: 'light' });
  await openBoards(app);
  await press(app, '[data-preset="help-me-choose"]'); await sleep(450);
  await option(app, 'novel'); await sleep(450);
  const tileRect = await app.evalJs("(() => { const r = document.querySelector('.help-panel [data-help-option=\"world-system\"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  await app.mouseMove(tileRect.x, tileRect.y); await sleep(450);
  const brass = await app.evalJs(`(() => { const t = document.querySelector('.help-panel [data-help-option="world-system"]'); const probe = document.createElement('i'); probe.style.color = 'var(--brass)'; document.body.appendChild(probe); const want = getComputedStyle(probe).color; probe.remove(); return { want, hovered: t.matches(':hover'), shadow: getComputedStyle(t).boxShadow, color: getComputedStyle(t).color, emblem: getComputedStyle(t.querySelector('.help-emblem')).color }; })()`);
  ok('S1 [Arbor]: a tile under a REAL pointer wears brass on its RING and its line EMBLEM - and its label stays cream (brass text on olive is under 4.5:1)', brass.hovered && brass.shadow.includes(brass.want) && brass.emblem === brass.want && brass.color !== brass.want, JSON.stringify(brass));
  const scanQ = await app.evalJs(SCAN);
  ok('C1 [Arbor question, a tile under the pointer]: every text clears 4.5:1 and none is brass - the hovered tile label stays cream (the ring and the emblem carry the brass) - '+(scanQ ? scanQ.n : 0)+' texts, min '+(scanQ ? scanQ.min : '?'), !!scanQ && scanQ.n >= 10 && scanQ.min >= 4.5 && scanQ.brassText === 0, JSON.stringify(scanQ));
  await frame(app, 'arbor-light-q2');
  await option(app, 'world-system'); await sleep(350); await option(app, 'shape'); await sleep(450);
  await frame(app, 'arbor-light-result');

  // ======================================================= FLUX - RUN DIAGNOSTIC
  for (const page of ['dark', 'light']) {
    await boot(app, { theme: 'flux', page });
    await openBoards(app);
    const df = await door(app);
    // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
    //>if (page === 'dark') ok('D2 [Flux]: the top row of the Presets list reads "RUN DIAGNOSTIC"', !!df && df.firstAfterHeading && df.text === 'RUN DIAGNOSTIC', JSON.stringify(df));
    const gf = await guideDoor(app);
    if (page === 'dark') ok('D2 [Flux] [PRESETS-B successor]: the last door of the panel is the Guide', isGuide(gf), JSON.stringify({ df, gf }));
    await press(app, '[data-preset="help-me-choose"]'); await sleep(450);
    const prog = [];
    const bars = () => app.evalJs("[...document.querySelectorAll('.help-progress i')].map((i) => i.dataset.on)");
    prog.push((await bars()).filter((v) => v === 'true').length);
    await frame(app, `flux-${page}-q1`);
    await option(app, 'novel'); await sleep(350); prog.push((await bars()).filter((v) => v === 'true').length);
    await option(app, 'events-pressure'); await sleep(350); prog.push((await bars()).filter((v) => v === 'true').length);
    await frame(app, `flux-${page}-q3`);
    await option(app, 'shape'); await sleep(450); prog.push((await bars()).filter((v) => v === 'true').length);
    await frame(app, `flux-${page}-result`);
    const fx = await app.evalJs(`(() => { const p = document.querySelector('.help-panel'); const cs = getComputedStyle(p); const rl = document.querySelector('.help-resultlines'); const probe = document.createElement('i'); probe.style.color = 'var(--orange)'; document.body.appendChild(probe); const orange = getComputedStyle(probe).color; probe.remove();
      return { corners: p.querySelectorAll('.help-br').length, radius: cs.borderRadius, shadow: cs.boxShadow, bar: rl ? getComputedStyle(rl).borderLeftColor + ' ' + getComputedStyle(rl).borderLeftWidth : null, orange, load: [...p.querySelectorAll('.help-load')].map((b) => b.textContent.trim()), browse: (p.querySelector('.help-browse') || {}).textContent, kicker: (p.querySelector('.help-kicker') || {}).textContent }; })()`);
    // PARKED (PRESETS-B, Dec 4: [LOAD], "BROWSE ALL STACKS" and "DIAGNOSTIC" go as words, the dress stays; Fable, Dec 4, 5:05 and 6:26 pm), verbatim:
    //>ok(`S2 [Flux ${page}]: the terminal panel - four bracket corners, square, no shadow; "DIAGNOSTIC v1"; [LOAD] on the result and the alt; "BROWSE ALL STACKS"; the thin ORANGE bar on the result line`,
    //>fx.corners === 4 && parseFloat(fx.radius) === 0 && fx.shadow === 'none' && fx.bar === `${fx.orange} 2px` && fx.load.join('|') === '[LOAD]|[LOAD]' && /BROWSE ALL STACKS/i.test(fx.browse || '') && /DIAGNOSTIC v1/i.test(fx.kicker || ''), JSON.stringify(fx));
    ok(`S2 [Flux ${page}] [PRESETS successor]: the terminal panel - four bracket corners, square, no shadow; "Guide"; "Use This Preset" on the result and the alt; "All Presets"; the thin ORANGE bar on the result line`,
      fx.corners === 4 && parseFloat(fx.radius) === 0 && fx.shadow === 'none' && fx.bar === `${fx.orange} 2px` && fx.load.join('|') === 'Use This Preset|Use This Preset' && /All Presets/i.test(fx.browse || '') && /^\s*Guide\s*$/i.test(fx.kicker || ''), JSON.stringify(fx));
    ok(`S2 [Flux ${page}]: the lime progress line fills by THIRDS - 0, 1, 2, 3 segments as the three answers land`, prog.join(',') === '0,1,2,3', prog.join(','));
  }

  // ======================================================= MACHINA - Intake (plain)
  await boot(app, { theme: 'machina', page: 'dark' });
  await openBoards(app);
  const dm = await door(app);
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>ok('D2 [Machina]: the top row of the Presets list reads "Intake"', !!dm && dm.firstAfterHeading && dm.text === 'Intake', JSON.stringify(dm));
  const gm = await guideDoor(app);
  ok('D2 [Machina] [PRESETS-B successor]: the last door of the panel is the Guide', isGuide(gm), JSON.stringify({ dm, gm }));
  await press(app, '[data-preset="help-me-choose"]'); await sleep(450);
  await frame(app, 'machina-q1');
  await option(app, 'proposal'); await sleep(350); await option(app, 'problem-solution'); await sleep(350); await option(app, 'everything'); await sleep(450);
  await frame(app, 'machina-result');
  const pm = await app.evalJs(`(() => { const p = document.querySelector('.help-panel'); const cs = getComputedStyle(p); const probe = document.createElement('i'); probe.style.color = 'var(--chrome-surface)'; document.body.appendChild(probe); const chrome = getComputedStyle(probe).backgroundColor; const c = getComputedStyle(probe).color; probe.remove(); return { variant: p.dataset.helpTheme, bg: cs.backgroundColor, chrome: c, radius: cs.borderRadius, shadow: cs.boxShadow, text: p.innerText.replace(/\\s+/g, ' ').slice(0, 200) }; })()`);
  // ORIGINAL (parked, pre-Intake): ok('S3 [Machina]: a plain square panel in the theme\'s own tokens (the chrome surface), no shadow - the same questions; the result is the table\'s Business Proposal', pm.variant === 'plain' && pm.bg === pm.chrome && parseFloat(pm.radius) === 0 && pm.shadow === 'none' && /Business Proposal/i.test(pm.text), JSON.stringify(pm));
  // SUPERSEDED (TOOLS #9, Oct 26 - Machina Intake, frames m5 / m6): Machina's panel is no longer the plain variant but its own `intake` form (three fields at once). The sense is unchanged and is what the successor pins: a square panel in the
  // theme's own tokens (the chrome surface), no shadow, the same table - the result is Business Proposal. The Intake's own dress, form and floors are machina-intake.mjs's.
  ok('S3 [Machina successor]: Intake is a square panel in the theme\'s own tokens (the chrome surface), no shadow - the same table; the result is Business Proposal', pm.variant === 'intake' && pm.bg === pm.chrome && parseFloat(pm.radius) === 0 && pm.shadow === 'none' && /Business Proposal/i.test(pm.text), JSON.stringify(pm));
  ok('S3 [parked record]: the ORIGINAL (variant "plain") now fails ONLY because Machina\'s panel became "intake"', pm.variant !== 'plain' && pm.variant === 'intake', pm.variant);
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 420)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nHELP-CHOOSE VERIFY: PASS (${checks.length} checks)` : `\nHELP-CHOOSE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
