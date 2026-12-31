// VERSE-SWITCH-SECTIONS-DEC24. A poem's line numbers, switched on by her own hand (Nick, Dec 24, 5:12 pm: yes; store/verse.ts, reorg/pageSetupScope.ts writeLineNumbers). verse-live-dec24 reads the numbers; this is the switch.
//   W1  Page Settings of a poem has the row, off; a story's has none   W2  a press shows the numbers, and what is kept is one yes on every Section of her Page, nothing else
//   W3  a Section she adds later is numbered too   W4  a second press takes the yes off every Section and leaves nothing behind; her words were never touched
// Run: node scripts/harness/verse-switch-sections-dec24.mjs   (from apps/desktop, built)
process.env.WS_REORG = '1'; process.env.WS_MACHINA2 = 'default';
if (process.env.HARNESS_PARKED === '1') { console.log('VERSE-SWITCH-SECTIONS-DEC24 PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${J(detail)}`); };
const LINES = ['The harbor keeps a list of hours', 'and reads it to the boats at night,', 'the low water, the high water,', 'the minute when the stones show through.', '', 'My mother kept it on a nail', 'beside the door, above the coats.'];
const POEM = LINES.join('\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  await app.emulateDpr(1, 1920, 1000);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", 'the seams');
  // two poems in one Page, and a story
  await ev(`(() => { const W = window; const set = W.wrizoCreateProject('Tide Tables', 'creative'); window.__set = set.id;
    for (const id of ['vs-one', 'vs-two']) { W.wrizoCreateJournalPage({ id, text: ${J(POEM)}, projectId: set.id, origin: 'project', source: 'page', pageType: 'manuscript', createdAt: ${J(AT)} }); W.wrizoPatchEntry(id, { pageSettings: { menuType: 'poem' } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }
    W.wrizoCreateJournalPage({ id: 'vs-story', text: ${J(POEM)}, projectId: null, origin: 'loose', source: 'page', pageType: 'manuscript', createdAt: ${J(AT)} }); W.wrizoPatchEntry('vs-story', { pageSettings: { menuType: 'story' } }); localStorage.setItem('wrizo-mode-page-vs-story', 'drafting');
    W.wrizoFlushNow(); return null; })()`);
  const open = async (id) => {
    await ev(`location.hash = '#/page/${id}'; null`);
    await until("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", `page ${id}`, 60000); await sleep(1200);
    if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await ev("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(800); }
    // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
    await ev("document.querySelector('#wz-sliver-tab-text:not([aria-selected=\"true\"])')?.click(); null"); await sleep(400);
    // PARKED (EXPORT, Dec 25: Page Settings is a row at the Text menu's foot now, piece B). As it stood, verbatim:
    //   if (!(await ev("[...document.querySelectorAll('.wz-page-setup')].some((e) => e.getClientRects().length > 0)"))) { await ev("[...document.querySelectorAll('.reorg-v2-setup button')].find((b) => b.getAttribute('aria-expanded') === 'false')?.click(); null"); await sleep(500); }
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: Page Settings, Section Settings and Saved Copies stand under one drop-down, Settings). The old line, verbatim:
    //> if (!(await ev("[...document.querySelectorAll('.wz-page-setup')].some((e) => e.getClientRects().length > 0)"))) { await ev("document.querySelector('.wz-sliver [data-text-fold=\"pagesetup\"][aria-expanded=\"false\"]')?.click(); null"); await sleep(600); }
    if (!(await ev("!!document.querySelector('.wz-sliver [data-text-fold=\"pagesetup\"]')"))) { await ev("document.querySelector('.wz-sliver [data-text-fold=\"settings\"][aria-expanded=\"false\"]')?.click(); null"); await sleep(600); }
    if (!(await ev("[...document.querySelectorAll('.wz-page-setup')].some((e) => e.getClientRects().length > 0)"))) { await ev("document.querySelector('.wz-sliver [data-text-fold=\"pagesetup\"][aria-expanded=\"false\"]')?.click(); null"); await sleep(600); }
  };
  const row = () => ev("(() => { const b = [...document.querySelectorAll('[data-switch=\"lineNumbers\"]')].find((e) => e.getClientRects().length > 0); return b ? { on: b.getAttribute('aria-checked') } : null; })()");
  const setup = () => ev("[...document.querySelectorAll('.wz-page-setup')].some((e) => e.getClientRects().length > 0)");
  const press = async () => {
    const at = await ev("(() => { const b = [...document.querySelectorAll('[data-switch=\"lineNumbers\"]')].find((e) => e.getClientRects().length > 0); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.right - 12, y: r.top + r.height / 2 }; })()");
    if (at) { await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(700); }
  };
  const marks = () => ev("[...document.querySelectorAll('.forward-only-editor .wz-row')].filter((r) => r.dataset.verse).map((r) => r.dataset.verse + ':' + r.textContent.trim())");
  const kept = () => ev("(() => { window.wrizoFlushNow(); return Object.fromEntries(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.id.startsWith('vs-')).map((e) => [e.id, { has: 'lineNumbers' in (e.pageSettings || {}), v: e.pageSettings?.lineNumbers ?? null, text: e.text }])); })()");

  await open('vs-story');
  const story = { setup: await setup(), row: await row() };
  await open('vs-one');
  const poem = { setup: await setup(), row: await row(), marks: await marks() };
  ok('W1 a poem\'s Page Settings has the row, off; a story\'s has none', story.setup && story.row === null && poem.setup && poem.row?.on === 'false' && poem.marks.length === 0, { story, poem });

  await press();
  const on = { row: await row(), marks: await marks(), kept: await kept() };
  ok('W2 a press shows the numbers; what is kept is one yes on every Section of her Page', on.row?.on === 'true' && J(on.marks) === J([`5:${LINES[5]}`]) && on.kept['vs-one'].v === true && on.kept['vs-two'].v === true && !on.kept['vs-story'].has, { row: on.row, marks: on.marks, kept: Object.fromEntries(Object.entries(on.kept).map(([k, v]) => [k, v.v])) });

  await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'vs-three', text: ${J(POEM)}, projectId: window.__set, origin: 'project', source: 'page', pageType: 'manuscript', createdAt: '2026-04-02T00:00:00.000Z' }); W.wrizoPatchEntry('vs-three', { pageSettings: { menuType: 'poem' } }); localStorage.setItem('wrizo-mode-page-vs-three', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await open('vs-three');
  const later = { row: await row(), marks: await marks() };
  ok('W3 a Section she adds later is numbered as the others are', later.row?.on === 'true' && J(later.marks) === J([`5:${LINES[5]}`]), later);

  await press();
  const off = { row: await row(), marks: await marks(), kept: await kept() };
  ok('W4 a second press takes the yes off every Section and leaves nothing behind; her words were never touched', off.row?.on === 'false' && off.marks.length === 0 && Object.values(off.kept).every((k) => !k.has && k.text === POEM), { row: off.row, marks: off.marks, kept: Object.fromEntries(Object.entries(off.kept).map(([k, v]) => [k, [v.has, v.text === POEM]])) });
});
const failed = checks.filter((p) => !p).length + (checks.length === 4 ? 0 : 1);
console.log(`\nVERSE-SWITCH-SECTIONS-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length}` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
