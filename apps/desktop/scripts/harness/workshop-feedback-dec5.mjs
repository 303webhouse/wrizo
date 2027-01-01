// FEEDBACK IN WORKSHOP (Nick, Dec 5: "the Workshop tab should change the Tutor AI/Feedback tab options"; Fable, Dec 5, 6:10 pm: build TUTOR-B's plan). In Workshop, with or without a circle, Revise's
// lenses give way to two, A Reader and Before Sending, plus Ask Your Own; under them, with no AI, the two counts of what is not ready (said in Sections). With No AI on the lenses and the box go and
// the counts stay. Her side of Workshop covers the Back menu while it stands, so Feedback is read once she has shut it. RED FIRST.
//   W0  (control) in Draft the lenses are Structure, Tone, Consistency
//   W1  in Workshop: two lenses, A Reader and Before Sending, closed; Ask Your Own below; no other lens
//   W2  each opens to its three prompts, word for word
//   W3  a pressed prompt stands in the box and nothing is sent
//   W4  the counts: the Plan row on no Section, the Section with no words
//   W5  Draft pressed: Draft's three lenses are back and the counts are gone
//   W6  (control) Revise still has its six
//   W7  words typed into the empty Section take its count away, and the Plan row's stays
//   W8  No AI on: the Feedback tab stays, with no lens and no box; the counts stand under "Before Sending"
//   R   every press landed on what she can see and reach
// W0 to W5 and W8 are read in Arbor (by day), Flux and Machina, each read back. THE REAL APP, trusted pointer and keys; no AI is called. Writing is made up.
// Run (from apps/desktop): node scripts/harness/workshop-feedback-dec5.mjs   (dist-web built)
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const { menuAt, openFoot } = await import('../menu-at.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

// SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
//> const NAMES = ['A Reader', 'Before Sending'];
const NAMES = ['Reader', 'Before Sending'];
const PROMPTS = {
  reader: ['What would a first reader ask?', 'Where might a reader stop?', 'What would a reader think this is about?'],
  sending: ['What should I ask my readers?', 'What must a reader know first?', 'What still looks unfinished?'],
};
const COUNTS = ['1 Plan row with no Section', '1 Section with no words'];
const THEMES = ['plateau', 'flux', 'machina'];

await withHarness(async (app) => {
  const read = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await read("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateProject === 'function'", { label: 'the Desk', timeout: 20000 });
  await read(`(() => {
    const p = window.wrizoCreateProject('The Mill', 'fiction');
    const page = (id, text, n) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (n + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: n });
    page('wf-a', 'The ferry was late and the coat stayed on the seat.', 0);
    page('wf-b', '', 1);
    window.wrizoCreateJournalPage({ id: 'wf-plan', text: 'Plan', pageType: 'board', boxes: [{ id: 'wf-row', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'The harbour at night' }], createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
    window.wrizoPatchEntry('wf-a', { planBoardId: 'wf-plan' });
    window.wrizoPatchEntry('wf-b', { planBoardId: 'wf-plan' });
    window.wrizoFlushNow();
    return true;
  })()`);
  const { press, unreached } = presser(app, sleep);

  const open = async (theme, id, mode) => {
    await app.goto('/');
    await sleep(500);
    await read(`window.wrizoTheme.set(${q(theme)}); localStorage.setItem('wrizo-mode-page-${id}', ${q(mode)}); history.replaceState(null, '', '/?reorg=1&workshop=1&arbor2room=day#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-tab') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: `${theme}: the page`, timeout: 20000 });
    await sleep(1000);
  };
  const tab = (key) => `.reorg-top .desk-mode-tab[data-mode-key="${key}"]`;
  const feedback = async () => {
    //> if (!(await read("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.desk-frame-host .wz-tutor-grip', 900);
    await menuAt(app, 'right', 'tutor');
    if (await read("!!document.getElementById('wz-tutor-tab-tutor') && document.getElementById('wz-tutor-tab-tutor').getAttribute('aria-selected') !== 'true'")) await press('#wz-tutor-tab-tutor', 700);
    await openFoot(app, ['checks']);   // (the lenses and the counts stand under Checks since the menus of Dec 25)
  };
  const workshop = async () => {
    await press(tab('workshop'), 900);
    if (await read("!!document.querySelector('[data-workshop-close]')")) await press('[data-workshop-close]', 900);
    await feedback();
  };
  const state = () => read(`(() => { const panel = document.querySelector('.wz-tutor-panel'); const n = (e) => (e?.textContent || '').replace(/[\\u25B8\\u25BE]/g, '').replace(/\\s+/g, ' ').trim();
    const all = (s) => [...(panel?.querySelectorAll(s) || [])];
    return { worn: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'),
      tab: !!document.getElementById('wz-tutor-tab-tutor'),
      lenses: all('[data-lens]').map((s) => ({ id: s.getAttribute('data-lens'), name: n(s.querySelector('.wz-lens-head')), open: s.querySelector('.wz-lens-head')?.getAttribute('aria-expanded'), prompts: [...s.querySelectorAll('.wz-lens-prompt')].map(n) })),
      own: n(panel?.querySelector('.wz-tutor-convo > .wz-tutor-h')), box: panel?.querySelector('.wz-tutor-convo-input')?.value ?? null,
      turns: all('.wz-tutor-convo-log .wz-tutor-msg').length,
      counts: all('[data-ws-counts] [data-ws-count]').map(n), head: n(panel?.querySelector('[data-ws-counts] .wz-tutor-h')) }; })()`);
  const watch = () => read("window.__reqs = 0; if (!window.__watched) { window.__watched = true; const f = window.fetch; window.fetch = function (u, ...a) { if (String(u?.url ?? u).includes('/api/tutor')) window.__reqs += 1; return f.call(this, u, ...a); }; } null");

  const seen = [];
  for (const theme of THEMES) {
    await open(theme, 'wf-a', 'drafting');
    await feedback();
    const draft = await state();
    await workshop();
    await watch();
    const ws = await state();
    for (const id of ['reader', 'sending']) await press(`.wz-tutor-panel [data-lens="${id}"] .wz-lens-head`, 400);
    const opened = await state();
    await press('.wz-tutor-panel [data-lens="reader"] .wz-lens-prompt', 600);
    const staged = await state();
    const reqs = await read('window.__reqs');
    await press(tab('draft'), 900);
    await feedback();
    const back = await state();
    seen.push({ theme, draft, ws, opened, staged, reqs, back });
  }
  const readBack = seen.every((s) => s.ws.worn === s.theme && (s.theme !== 'plateau' || s.ws.room === 'day'));
  const each = (f) => seen.map((s) => ({ theme: s.theme, ...f(s) }));
  const ids = (st) => st.lenses.map((l) => l.id).join();
  ok('W0 (control) in Draft the lenses are Structure, Tone, Consistency', readBack && seen.every((s) => ids(s.draft) === 'structure,tone,consistency'), each((s) => ({ worn: s.ws.worn, room: s.ws.room, draft: ids(s.draft) })));
  // PARKED (menus of Dec 25: a lens head carries its arrow, and the Ask box stands above with no "Ask Your Own" heading). As it stood:
  //> ok('W1 in Workshop: two lenses, A Reader and Before Sending, closed; Ask Your Own below; no other lens', readBack && seen.every((s) => ids(s.ws) === 'reader,sending' && s.ws.lenses.map((l) => l.name).join() === NAMES.join() && s.ws.lenses.every((l) => l.open === 'false') && s.ws.own.toLowerCase() === 'ask your own'), each((s) => ({ lenses: s.ws.lenses.map((l) => `${l.name}:${l.open}`), own: s.ws.own })));
  ok('W1 [successor] in Workshop: two lenses, A Reader and Before Sending, closed; the Ask box stands; no other lens', readBack && seen.every((s) => ids(s.ws) === 'reader,sending' && s.ws.lenses.map((l) => l.name.replace(/\s*›$/, '')).join() === NAMES.join() && s.ws.lenses.every((l) => l.open === 'false') && s.ws.box !== null), each((s) => ({ lenses: s.ws.lenses.map((l) => `${l.name}:${l.open}`), own: s.ws.own })));
  ok('W2 each opens to its three prompts, word for word', seen.every((s) => ids(s.opened) === 'reader,sending' && s.opened.lenses.every((l) => l.prompts.join('|') === PROMPTS[l.id].join('|'))), each((s) => ({ prompts: s.opened.lenses.map((l) => l.prompts) })));
  ok('W3 a pressed prompt stands in the box and nothing is sent', seen.every((s) => s.staged.box === PROMPTS.reader[0] && s.reqs === 0 && s.staged.turns === s.ws.turns), each((s) => ({ box: s.staged.box, reqs: s.reqs, turns: [s.ws.turns, s.staged.turns] })));
  ok('W4 the counts: the Plan row on no Section, the Section with no words', seen.every((s) => s.ws.counts.join('|') === COUNTS.join('|')), each((s) => ({ counts: s.ws.counts })));
  ok('W5 Draft pressed: Draft\'s three lenses are back and the counts are gone', seen.every((s) => ids(s.back) === 'structure,tone,consistency' && s.back.counts.length === 0), each((s) => ({ back: ids(s.back), counts: s.back.counts })));

  await open('machina', 'wf-a', 'revise');
  await feedback();
  const revise = await state();
  ok('W6 (control) Revise still has its six', ids(revise) === 'usage,punctuation,citations,structure,tone,consistency' && revise.counts.length === 0, { revise: ids(revise), counts: revise.counts });

  await open('machina', 'wf-b', 'drafting');
  await workshop();
  const empty = await state();
  await press('.desk-frame-stage .forward-only-editor', 500);
  await app.cdp('Input.insertText', { text: 'The harbour lights came on one at a time.' });
  await sleep(1200);
  await feedback();
  const typed = await state();
  ok('W7 words typed into the empty Section take its count away, and the Plan row\'s stays', empty.counts.join('|') === COUNTS.join('|') && typed.counts.join('|') === COUNTS[0], { empty: empty.counts, typed: typed.counts });
  // off the page, put the Section back to empty for what follows (an open editor would write its words back), then turn No AI on: a fact is stamped (reorg/prefsSaved.ts drops one without `at`)
  await app.goto('/');
  await sleep(800);
  await read("window.wrizoPatchEntry('wf-b', { text: '' }); window.wrizoFlushNow(); null");
  await read("(() => { const v = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); v.noAi = { on: true, at: new Date().toISOString() }; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(v)); return null; })()");
  await app.reload();
  const off = [];
  for (const theme of THEMES) {
    await open(theme, 'wf-a', 'drafting');
    await workshop();
    off.push({ theme, ...(await state()) });
  }
  ok('W8 No AI on: the Feedback tab stays, with no lens and no box; the counts stand under "Before Sending"', off.every((s) => s.worn === s.theme && s.tab && s.lenses.length === 0 && s.box === null && s.head === 'Before Sending' && s.counts.join('|') === COUNTS.join('|')), off.map((s) => ({ theme: s.theme, worn: s.worn, tab: s.tab, lenses: s.lenses.length, box: s.box, head: s.head, counts: s.counts })));
  ok('R every press landed on what she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nWORKSHOP-FEEDBACK VERIFY: ${checks.length === 10 && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length === 10 && !failed ? 0 : 1);
