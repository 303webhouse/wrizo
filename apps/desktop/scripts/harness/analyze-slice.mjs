// ANALYZE MY PROJECT, THE FIRST SLICE (build step 5; Fable's GO, Dec 10, 7:31 am; drawings F18 and F19). Behind ?plans=1, Machina, on a Project's document. NO AI IS CALLED: the page's fetch is stood in
// and every request to /api/tutor/ is counted.
//   O1  switch OFF: no card in Feedback, and with No AI on the Feedback tab stays and holds her Marks, with nothing in it that asks the AI (Dec 23)
//   O2  a loose page (no Project): no card
//   D1  the card is at the top of Feedback; a press opens the drawer beside the Back menu; the writing page does not move
//   D2  eight levels; Sentences, Format and Citations, and Surface are locked in Draft, and the line says so
//   S1  Structure's four counts are the Project's own
//   S2  its two questions, as F19 words them
//   S3  "go to" names the first bare row, the first stray Section, and Open Plan
//   S4  go to stays on one line, nothing is under the fold at 1366 x 768, and the card is clear of the panel's own dock button
//   L1  another level has its name and Your Question and nothing of ours
//   L2  Next Level walks and ticks the level left
//   A1  AI on: Ask lays her words in Feedback's composer, unsent; nothing is sent
//   C1  × closes it and she is back at her caret
//   C2  Escape closes it too
//   K1  her question and the ticks are there when she opens it again
//   R1  in Revise the last three levels are open
//   N1  No AI on: the card is still there; the button is Copy My Question, with the line about her circle; no composer and no lens
//   N2  a press copies her question and sends nothing
//   G1  go to the Section opens it; go to the row shows the Plan
//   V1  nothing of hers is changed or saved by any of it
//   M1  switch ON in Arbor, Flux and Nomad: Feedback is there and has no card (this slice is drawn for Machina alone)
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/analyze-slice.mjs
import { withHarness } from '../runtime-verify.mjs';
import { presser } from './visual-ink/press.mjs';
import { menuAt, openFoot } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const EDITOR = "(() => { const r = document.querySelector('.forward-only-editor')?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map(Math.round) : null; })()";
const CARET = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); return { inEditor: !!ed && (document.activeElement === ed || ed.contains(document.activeElement)), offset: s.rangeCount && ed && ed.contains(s.anchorNode) ? s.anchorOffset : null }; })()";
const CARD = "(() => { const c = document.querySelector('[data-analyze-card]'); if (!c) return null; const p = c.closest('.wz-tutor-panel'); return { text: c.textContent.trim(), inPanel: !!p }; })()";
const DRAWER = `(() => { const d = document.querySelector('[data-analyze]'); if (!d) return null; const t = (s) => (d.querySelector(s)?.textContent || '').trim(); const all = (s) => [...d.querySelectorAll(s)];
  const r = d.getBoundingClientRect(), p = document.querySelector('.wz-tutor-panel').getBoundingClientRect();
  return { besideMenu: Math.round(r.right) <= Math.round(p.left) + 1 && r.width > 300, level: d.getAttribute('data-analyze-level'), of: t('[data-an-of]'), head: t('[data-an-head]'),
    levels: all('[data-an-level]').map((b) => [(b.querySelector('[data-an-name]')?.textContent || '').trim(), b.disabled ? 'locked' : b.getAttribute('aria-current') === 'step' ? 'here' : b.hasAttribute('data-an-walked') ? 'ticked' : 'open']),
    note: t('[data-an-locked]'), counts: all('[data-an-count]').map((c) => [c.getAttribute('data-an-count'), (c.querySelector('b')?.textContent || '').trim(), (c.querySelector('span')?.textContent || '').trim()]),
    qhead: t('[data-an-qhead]'), questions: all('[data-an-q]').map((q) => q.textContent.trim()), yours: t('[data-an-yours]'), says: t('[data-an-says]'), field: d.querySelector('[data-an-field]')?.value ?? null,
    button: t('[data-an-send]'), off: !!d.querySelector('[data-an-send]')?.disabled, go: all('[data-an-go]').map((b) => b.textContent.trim()), next: t('[data-an-next]') }; })()`;
const SPY = `(() => { window.__asks = []; const real = window.fetch; window.fetch = async (u, o) => { if (!String(u).includes('/api/tutor/')) return real(u, o);
  if (String(u).includes('/api/tutor/notes')) return new Response(JSON.stringify({ notes: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  window.__asks.push(String(u)); return new Response(JSON.stringify({ configured: true, reply: 'REPLY' }), { status: 200, headers: { 'Content-Type': 'application/json' } }); }; })()`;
const TABS = "[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => e.id.replace('wz-tutor-tab-', ''))";

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }

  // one Project: three Sections (two with words), a Plan of four rows, two of them attached
  const ids = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Analyze drawer').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const names = ['Low Water', 'The Crossing', 'What the Warden Said'], texts = ['one two three four five', 'six seven eight', ''];
    const parts = names.map((n, i) => { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: texts[i] }); P.renamePart(id, n); return id; });
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    W.wrizoCreateJournalPage({ id: 'an-plan', text: 'The Plan', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [row('r1', 'Opening', 0), row('r2', 'The Stone Road', 1), row('r3', 'Act Two, where the bargain is struck at last', 2), row('r4', 'The Warden', 3)] });
    W.wrizoPairing.pair('an-plan', parts[0]);
    W.wrizoAddPageLink('an-plan', { aBoxId: 'r1', bEntryId: parts[0] });
    W.wrizoAddPageLink('an-plan', { aBoxId: 'r2', bEntryId: parts[1] });
    W.wrizoCreateJournalPage({ id: 'an-loose', text: 'A loose page', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return { parts };
  })()`);
  const first = ids.parts[0];
  const SAVED = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return ['writer-studio-journal-entries', 'writer-studio-projects', 'wrizo-reorg-prefs'].map((k) => localStorage.getItem(k) || ''); })()";

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const open = async (id, { plans = '1', mode = 'drafting', noAi = false, tab = true } = {}) => {
    await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow()`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}#/page/${id}')`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await app.evalJs(SPY);
    // her No AI switch is a saved preference: set through the app's own seam, which is there once the reorg page is up
    await wait('!!window.wrizoPrefs', 15000);
    await app.evalJs(`window.wrizoPrefs.set('noAi', { on: ${noAi} })`);
    await sleep(900);
    // (menus of Dec 25: the lenses, the counts and Analyze stand under Checks at the menu's foot, her Facts and notes under What the AI Keeps; the menu opens at its tab)
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> if (tab && (await app.evalJs(TABS)).includes('tutor')) await press('#wz-tutor-tab-tutor', 400);
    if (tab && (await app.evalJs(TABS)).includes('tutor')) { await menuAt(app, 'right', 'tutor'); await sleep(400); await openFoot(app, ['checks']); }
    else if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    await sleep(400);
  };
  const caretAt = async (n) => app.evalJs(`(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const node = w.nextNode(); if (!node) return; getSelection().collapse(node, Math.min(${n}, node.length)); })()`);
  const openDrawer = async () => { await press('[data-analyze-card]', 500); };
  const level = async (id) => { await press(`[data-an-level="${id}"]`, 350); };
  const type = async (text) => { await press('[data-an-field]', 200); await app.cdp('Input.insertText', { text }); await sleep(250); };
  const escape = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(450); };

  // ---------------------------------------------------------------- switch off
  await open(first, { plans: '0' });
  const o1a = await app.evalJs(CARD);
  await open(first, { plans: '0', noAi: true });
  const o1b = await app.evalJs(TABS);
// PARKED 2026-12-23 (Fable, Dec 23 12:53 pm: Marks live in the Feedback tab, so with No AI on the tab stays and holds her Marks, and nothing in it asks the AI). The line as it stood, verbatim; live successor below:
//   ok('O1: switch OFF - no card, and No AI takes the Feedback tab away, as today', !o1a && !o1b.includes('tutor') && o1b.length > 0, J({ o1a, o1b }));
  const o1c = await app.evalJs("({ marks: !!document.querySelector('[data-marks]'), composer: document.querySelectorAll('.wz-tutor-convo-input').length, send: document.querySelectorAll('.wz-tutor-convo-send').length })");
  ok('O1: switch OFF - no card, and with No AI on the Feedback tab stays and holds her Marks, with nothing in it that asks the AI (no composer, no Send)', !o1a && o1b.includes('tutor') && o1c.marks === true && o1c.composer === 0 && o1c.send === 0 && o1b.length > 0, J({ o1a, o1b, o1c }));

  await open('an-loose');
  ok('O2: a page in no Project has no card', (await app.evalJs(CARD)) === null && (await app.evalJs("!!document.querySelector('.wz-lens')")), J(await app.evalJs(CARD)));

  // ---------------------------------------------------------------- the drawer, AI on
  await open(first);
  const saved0 = await app.evalJs(SAVED);
  await caretAt(3);
  await sleep(300);
  const caret0 = await app.evalJs(CARET);
  const rect0 = await app.evalJs(EDITOR);
  const card = await app.evalJs(CARD);
  await openDrawer();
  const d1 = await app.evalJs(DRAWER);
  ok('D1: the card is in Feedback; the drawer opens beside the Back menu and the writing page does not move', !!card && card.inPanel && card.text.startsWith('Analyze My Project') && !!d1 && d1.besideMenu && J(await app.evalJs(EDITOR)) === J(rect0), J({ card, d1, rect0 }));
  ok('D2: eight levels, the last three locked in Draft and said so', !!d1 && J(d1.levels.map((l) => l[0])) === J(['Purpose and Reader', 'The Story Question', 'Structure', 'Development', 'Scenes', 'Sentences', 'Format and Citations', 'Surface'])
    && J(d1.levels.map((l) => l[1])) === J(['here', 'open', 'open', 'open', 'open', 'locked', 'locked', 'locked']) && d1.note === 'Sentences, format and surface open in Revise and Publish. You are in Draft.' && d1.of === 'Level 1 of 8', J(d1));
  ok('L1: a level with no text of ours shows its name and Your Question, no counts and no questions', !!d1 && d1.head === 'Purpose and Reader' && d1.counts.length === 0 && d1.questions.length === 0 && d1.yours === 'Your Question' && d1.field === '' && d1.button === 'Ask' && d1.off && d1.go.length === 0, J(d1));
  await press('[data-an-next]', 400);
  const l2 = await app.evalJs(DRAWER);
  ok('L2: Next Level walks on and ticks the level left', !!l2 && l2.level === 'story' && l2.levels[0][1] === 'ticked' && l2.levels[1][1] === 'here' && d1.next === 'Next Level · The Story Question', J(l2));

  await level('structure');
  const s = await app.evalJs(DRAWER);
  ok('S1: the four counts are the Project\'s own', !!s && s.head === 'Structure · Plan against Sections' && J(s.counts) === J([['rows', '4', 'rows in the Plan showing'], ['parts', '3', 'Sections, 2 with words'], ['bare', '2', 'Plan rows with no Section'], ['stray', '1', 'Section with no Plan row']]), J(s));
  ok('S2: the two questions', !!s && s.qhead === "Wrizo’s questions" && J(s.questions) === J(['Two rows in the Plan have no Section yet. Which of them does the book need next?', 'One Section is on no Plan row. Does the Plan need it, or does the book?']), J(s));
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('S2: the two questions', !!s && s.qhead === "Wrizo's questions" && J(s.questions) === J(['Two rows in the Plan have no Section yet. Which of them does the book need next?', 'One Section is on no Plan row. Does the Plan need it, or does the book?']), J(s));
  ok('S3: go to the first bare row, the first stray Section, or the Plan', !!s && J(s.go) === J(['Act Two, where the bargain is struck at last', 'What the Warden Said', 'Open Plan']), J(s));

  const fit = await app.evalJs(`(() => { const d = document.querySelector('[data-analyze]'); const sc = d.querySelector('.wz-an-scroll'); const tops = [...d.querySelectorAll('[data-an-go]')].map((b) => Math.round(b.getBoundingClientRect().top));
    const dock = document.querySelector('.wz-tutor-dock-btn')?.getBoundingClientRect(); const c = document.querySelector('[data-analyze-card]').getBoundingClientRect();
    return { tops, below: sc.scrollHeight - sc.clientHeight, dock: !!dock, over: !!dock && dock.left < c.right && dock.right > c.left && dock.top < c.bottom && dock.bottom > c.top }; })()`);
  // PARKED (menus of Dec 25: the dock button is not drawn). As it stood:
  //> ok('S4: go to is one line, nothing under the fold, the card clear of the dock button', new Set(fit.tops).size === 1 && fit.below <= 0 && fit.dock && !fit.over, J(fit));
  ok('S4 [successor: no dock button since the menus stand at the edge] go to is one line, nothing under the fold, the card clear of the dock button', new Set(fit.tops).size === 1 && fit.below <= 0 && !fit.over, J(fit));

  await type('Does the middle sag?');
  await press('[data-an-send]', 600);
  const a1 = await app.evalJs("(() => ({ drawer: !!document.querySelector('[data-analyze]'), composer: document.querySelector('.wz-tutor-convo-input')?.value ?? null, sent: window.__asks.length, log: document.querySelectorAll('.wz-tutor-msg').length }))()");
  ok('A1: Ask lays her words in the composer, unsent', !a1.drawer && a1.composer === 'Does the middle sag?' && a1.sent === 0 && a1.log === 0, J(a1));

  await openDrawer();
  const k1 = await app.evalJs(DRAWER);
  ok('K1: it opens where she left it, with her question and the tick', !!k1 && k1.level === 'structure' && k1.field === 'Does the middle sag?' && k1.levels[0][1] === 'ticked', J(k1));
  await press('[data-an-close]', 500);
  await caretAt(3);
  await sleep(200);
  await openDrawer();
  await press('[data-an-close]', 500);
  const c1 = { drawer: !!(await app.evalJs(DRAWER)), caret: await app.evalJs(CARET) };
  ok('C1: × closes it and she is back at her caret', !c1.drawer && c1.caret.inEditor && c1.caret.offset === caret0.offset && caret0.offset !== null, J({ c1, caret0 }));
  await openDrawer();
  await type(' again');
  await escape();
  const c2 = { drawer: !!(await app.evalJs(DRAWER)), caret: await app.evalJs(CARET) };
  ok('C2: Escape closes it too', !c2.drawer && c2.caret.inEditor && c2.caret.offset === caret0.offset, J(c2));

  // ---------------------------------------------------------------- Revise
  await open(first, { mode: 'revise' });
  await openDrawer();
  const r1 = await app.evalJs(DRAWER);
  ok('R1: in Revise every level is open, and there is no lock line', !!r1 && r1.levels.every((l) => l[1] !== 'locked') && r1.note === '', J(r1));

  // ---------------------------------------------------------------- No AI
  await open(first, { noAi: true });
  const saved1 = await app.evalJs(SAVED);
  const nCard = await app.evalJs(CARD);
  const nDoors = await app.evalJs("(() => ({ composer: document.querySelectorAll('.wz-tutor-convo-input').length, lenses: document.querySelectorAll('.wz-lens').length }))()");
  await openDrawer();
  await level('structure');
  const n1 = await app.evalJs(DRAWER);
  ok('N1: No AI - the card stays; Copy My Question and the circle line; no composer, no lens', !!nCard && nDoors.composer === 0 && nDoors.lenses === 0 && !!n1 && n1.qhead === "Wrizo’s questions · AI is off" && n1.button === 'Copy My Question' && n1.says === 'Your circle opens in Workshop later.', J({ nDoors, n1 }));
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('N1: No AI - the card stays; Copy My Question and the circle line; no composer, no lens', !!nCard && nDoors.composer === 0 && nDoors.lenses === 0 && !!n1 && n1.qhead === "Wrizo's questions · AI is off" && n1.button === 'Copy My Question' && n1.says === 'Your circle opens in Workshop later.', J({ nDoors, n1 }));
  await type('Is the bargain too early?');
  await press('[data-an-send]', 600);
  const n2 = { copied: await app.evalJs('window.__wzLastCopy ?? null'), sent: await app.evalJs('window.__asks.length'), drawer: await app.evalJs(DRAWER) };
  ok('N2: a press copies her question and sends nothing', n2.copied === 'Is the bargain too early?' && n2.sent === 0 && !!n2.drawer && n2.drawer.button === 'Copied', J(n2));
  const saved2 = await app.evalJs(SAVED);

  // ---------------------------------------------------------------- go to
  await press('[data-an-go="row"]', 900);
  const g1 = await app.evalJs("(() => ({ drawer: !!document.querySelector('[data-analyze]'), plan: !!document.querySelector('[data-back-plan]'), found: document.querySelector('[data-an-found]')?.getAttribute('data-plan-row') ?? null }))()");
  await open(first);
  await openDrawer();
  await level('structure');
  await press('[data-an-go="part"]', 1200);
  const g2 = await app.evalJs("(() => ({ hash: location.hash, drawer: !!document.querySelector('[data-analyze]') }))()");
  ok('G1: go to the row shows it in the Plan; go to the Section opens it', !g1.drawer && g1.plan && g1.found === 'r3' && g2.hash === `#/page/${ids.parts[2]}` && !g2.drawer, J({ g1, g2 }));

  // her question, the ticks and the levels are not saved anywhere: nothing she keeps changed while the drawer was used
  ok('V1: nothing is saved by any of it', J(saved1) === J(saved2) && !J(saved2).includes('Is the bargain too early?') && !J(saved2).includes('Does the middle sag?') && saved0[0].length > 0, J({ same: [0, 1, 2].map((i) => saved1[i] === saved2[i]) }));

  // ---------------------------------------------------------------- the other themes, switch on
  const others = {};
  for (const theme of ['plateau', 'flux', 'nomad']) {
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1&nomad=1#/page/${first}')`);
    await app.reload();
    await wait('!!window.wrizoTheme && !!window.wrizoPrefs', 20000);
    await app.evalJs(`window.wrizoTheme.set('${theme}'); window.wrizoPrefs.set('noAi', { on: false }); localStorage.setItem('wrizo-mode-page-${first}', 'drafting'); window.wrizoFlushNow()`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    await app.evalJs("(() => { if (document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true') document.querySelector('.wz-tutor-grip')?.click(); })()");
    await sleep(700);
    await app.evalJs("document.querySelector('#wz-tutor-tab-tutor')?.click()");
    await sleep(500);
    await openFoot(app, ['checks']);   // (Analyze and the lenses stand under Checks since the menus of Dec 25)
    others[theme] = await app.evalJs("(() => ({ theme: document.documentElement.getAttribute('data-theme'), lenses: document.querySelectorAll('.wz-lens').length, card: !!document.querySelector('[data-analyze-card]') }))()");
  }
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor has the Analyze My Project card now; Flux and Nomad wait for theirs). The former line, verbatim:
  //>ok('M1: switch ON in Arbor, Flux and Nomad - Feedback is there and has no card', Object.entries(others).every(([theme, o]) => o.theme === theme && o.lenses > 0 && !o.card), J(others));
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>ok('M1 [successor]: switch ON: Arbor has the Analyze My Project card (Dec 17); Flux and Nomad have Feedback and no card', Object.entries(others).every(([theme, o]) => o.theme === theme && o.lenses > 0 && o.card === (theme === 'plateau')), J(others));
  // PARKED, NOT DELETED (NOMAD, Dec 22, Plans in Nomad: Nomad has Plans now, as Machina, Arbor and Flux do). The former line, verbatim:
  //>ok('M1 [flux successor]: switch ON: Arbor (Dec 17) and Flux (Dec 22) have the Analyze My Project card; Nomad has Feedback and no card', Object.entries(others).every(([theme, o]) => o.theme === theme && o.lenses > 0 && o.card === (theme === 'plateau' || theme === 'flux')), J(others));
  ok('M1 [nomad successor]: switch ON: Arbor (Dec 17), Flux and Nomad (Dec 22) have Feedback and the Analyze My Project card', Object.entries(others).length === 3 && Object.entries(others).every(([theme, o]) => o.theme === theme && o.lenses > 0 && o.card), J(others));

  ok('P: every press was made by a pointer on a control that could be seen', unreached.length === 0, J(unreached));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(bad ? `
ANALYZE-SLICE VERIFY: FAIL - ${bad}/${checks.length} failed` : `
ANALYZE-SLICE VERIFY: PASS (${checks.length}/${checks.length})`);
process.exit(bad || !checks.length ? 1 : 0);
