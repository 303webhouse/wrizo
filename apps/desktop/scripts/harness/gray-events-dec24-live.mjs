// GRAY, NOT WRITTEN (PRESETS-B; Fable, Dec 24, 9:38 am, the first ten minutes' item 5: "a new Worldbuilding Project's Timeline arrives with one Event Card, empty, with your gray 'What happened here?'"; the same
// for any of ours that puts numbered words on a Card). Machina; the Projects guide, real clicks.
//   E1  Worldbuilding: the Timeline Board has one Card, an Event, with no words of the app's on it and the gray question
//   E2  Investigation: its Source Map, Timeline and Fact Check Cards are empty with their gray questions; no Card of the new Project says "(1)"
//   E3  on the Board the Card shows the gray question
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/gray-events-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 3;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
  const all = () => ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt); })()");
  const boot = async () => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
    await ev("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/pg-1'); window.wrizoFlushNow(); null");
    await app.reload();
    await soft("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  const make = async (...path) => {
    if (!(await ev("!!document.querySelector('.wz-reorg-projects')"))) await click('[data-reorg-rail] [data-category=reorg-projects]', 800);
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> await click('[data-new=project]', 800);
    await click('[data-new=project]', 800); await click('[data-project-guide]', 600);
    for (const id of path) await click(`[data-guide] [data-guide-option=${id}]`, 600);
    await click('[data-guide] [data-guide-start]', 2200);
    return (await all()).filter((e) => e.pageType === 'board' && e.projectId && !(e.boxes ?? []).some((b) => b.kind === 'board-meta' && b.systemKind));
  };
  const cards = (b) => (b?.boxes ?? []).filter((x) => x.kind === 'text' && !x.deletedAt);

  await boot();
  const world = await make('worldbuilding');
  const timeline = world.find((b) => b.text === 'Timeline');
  const one = cards(timeline);
  ok('E1: Worldbuilding’s Timeline has one Card, an Event, with no words of the app’s on it and the gray question',
    !!timeline && one.length === 1 && one[0].text === '' && one[0].prompt === 'What happened here?' && one[0].cardKind === 'event' && !world.some((b) => cards(b).some((c) => /\(\d+\)/.test(c.text))),
    { boards: world.map((b) => b.text), one: one.map((c) => ({ text: c.text, prompt: c.prompt, kind: c.cardKind })) });

  await ev(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${timeline?.id}'); null`);
  await app.reload();
  // successor (Fable, Dec 26): a Board of events opens on its line (reorg/timeline/TimelineView.tsx); the question is asked there, and on the Card in Cards as before
  await soft("!!document.querySelector('[data-timeline-event]')", 15000);
  await sleep(900);
  const line = await ev("[...document.querySelectorAll('[data-timeline-event]')].map((e) => ({ asks: e.querySelector('.wz-tl-asks')?.textContent.trim() ?? '', words: e.querySelector('.wz-tl-words')?.textContent.trim() ?? '' }))");
  await click('.show-as-btn[data-view="open"]', 900);
  await soft("!!document.querySelector('.board-canvas [data-box-id]')", 15000);
  const face = await ev("(() => { const t = document.querySelector('.board-canvas .board-text[data-prompt]'); return t ? { prompt: t.getAttribute('data-prompt'), words: t.textContent.trim() } : null; })()");

  await boot();
  const inquiry = await make('research', 'reporting');
  const made = inquiry.flatMap((b) => cards(b));
  ok('E2: Investigation’s numbered Cards are empty with their gray questions; no Card of the new Project says "(1)"',
    made.length >= 6 && made.every((c) => !/\(\d+\)/.test(c.text)) && made.filter((c) => c.text === '' && !!c.prompt).length >= 6, { boards: inquiry.map((b) => [b.text, cards(b).map((c) => (c.text || `gray: ${c.prompt}`).slice(0, 40))]) });
  //> ok('E3: on the Board the Card shows the gray question', face?.prompt === 'What happened here?' && face.words === '', face);
  ok('E3: on the Board the line and the Card both show the gray question', line.length === 1 && line[0].asks === 'What happened here?' && line[0].words === '' && face?.prompt === 'What happened here?' && face.words === '', { line, face });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nGRAY-EVENTS VERIFY: PASS (${checks.length} checks)` : `\nGRAY-EVENTS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
