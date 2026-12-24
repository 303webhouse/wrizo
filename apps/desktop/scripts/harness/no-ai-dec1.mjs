// THE "NO AI" SWITCH, IN THE BROWSER (TUTOR-B; PANEL D6, Nick's yes Dec 1, 2:10 pm: "the 'No AI' switch in Settings, saved with the account. When it's on, no text of hers goes to any AI, and every
// AI door (the Tutor, prompts, the walk's questions) is gone, not greyed"). Real Settings press; the live defaults in Arbor, Flux and Machina at 1366 x 768. The page's own fetch is stood in, so
// NO AI IS CALLED, and every request to /api/tutor/ is counted. The switch is the preference fact `noAi` (users.prefs; browserless half: no-ai-server.mjs).
//   C1  CONTROL, the switch off: a Page's Back menu has its Feedback tab and the composer; the walk offers its AI panel and its tab
//   N1  Settings holds the switch, off to begin with; one press turns it on, and the saved fact (`noAi.on`) is in the browser's record
//   N2  on: a Page's Back menu keeps its Feedback tab (Dec 23: it holds her Marks), and nowhere in the panel is a composer, Send, lens, roster, log or notes section: gone, not greyed (the line as it was is parked at the check)
//   N3  on: the walk shows no AI panel and no AI tab, and no question to ask
//   N4  on: not one request to /api/tutor/ in all of it (opening the menu, the tabs, the walk)
//   N5  on, after a reload: it is still on (saved) and the doors are still gone
//   N6  on: a Journal page's writing prompt is the local deck's (not AI): the press draws one and sends nothing
//   N7  off again: one press, and the Feedback tab, the composer and the walk's AI panel are back
//   N8  the step "?" popover's "more" door (StepHelp) and the staged-ask listener ask the switch (the source reads it)
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/no-ai-dec1.mjs
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js', './guide-walk/page.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const WORDS = 'The train was late and the coat stayed on the seat.';
const THREE = ['Opening', 'Inciting Incident', 'First Turning Point', 'Rising Complications', 'Midpoint', 'Crisis', 'Second Turning Point', 'Climax', 'Resolution'];
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

// the stand-in for the server: counts every request to the Tutor's two model doors (chat, sprint prompt), answers like a configured one
const SPY = `(() => {
  window.__tutorAsks = [];
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  window.fetch = async (u, o) => {
    if (!String(u).includes('/api/tutor/')) return real(u, o);
    // her notes' own screen is not a door to a model: it answers like an empty list and is not counted
    if (String(u).includes('/api/tutor/notes')) return new Response(JSON.stringify({ notes: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    window.__tutorAsks.push(String(u));
    return new Response(JSON.stringify({ configured: true, reply: 'REPLY', prompt: 'Write about a door.' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
})()`;
const injectPages = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(SPY); };
const TABS = "[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => e.id.replace('wz-tutor-tab-', ''))";
const PANEL = `(() => { const p = document.querySelector('#wz-tutor-panel') || document.querySelector('.wz-tutor-panel'); if (!p) return null; const n = (s) => p.querySelectorAll(s).length;
  return { composer: n('.wz-tutor-convo-input'), send: n('.wz-tutor-convo-send'), convo: n('.wz-tutor-convo'), lenses: n('.wz-lens, [data-lens]'), fwRoster: n('.wz-tutor-fw-preset'), log: n('.wz-tutor-convo-log'), notes: n('.wz-tutor-notes, [data-tutor-notes]') }; })()`;
const gone = (b) => !!b && Object.values(b).every((v) => v === 0);
const asks = (app) => read(app, 'window.__tutorAsks.length');
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);
const walkState = (app) => read(app, `({ panel: !!document.querySelector('[data-walk-ai]'), tab: !!document.querySelector('[data-walk-ai-tab]'), ask: document.querySelectorAll('[data-walk-ask]').length, card: !!document.querySelector('[data-walk-card]') })`);

const boot = async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await injectPages(app);
};
const planPage = async (app, theme) => {
  const s = await run(app, `return await window.__gw.setup(${J(theme)}, ${J(WORDS)});`);
  const boxes = THREE.map((n, i) => ({ id: `na-${i}`, kind: 'text', x: 0.05, y: 0.05 + i * 0.1, w: 0.4, h: 0.08, z: i + 1, text: n, seq: i }));
  await run(app, `window.wrizoPatchEntry(${J(s.board)}, { boxes: ${J(boxes)} }); window.wrizoFlushNow(); await window.__vi.sleep(900);`);
  return s;
};
/** Open the page again (a fresh load), with the helpers back in it. */
const openPage = async (app, id) => {
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&sprint=deck#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-tutor-grip')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await sleep(1200);
  await injectPages(app);
};
const openMenu = async (app) => {
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-tutor-grip'); await sleep(900); }
};
/** The Settings switch on the Desk: its state, or one press of it. */
const settings = async (app, press, id) => {
  // the rail's strip stands on a page: open the page, then its Settings pop-out
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.desk-frame-strip [data-category=\"settings\"]')", { label: 'the strip', timeout: 20000 }).catch(() => {});
  await sleep(800);
  const opened = await click(app, '.desk-frame-strip [data-category="settings"], .wz-strip-item[data-category=settings]');
  await sleep(500);
  const before = await read(app, "document.querySelector('.wz-cascade-switch[data-no-ai]')?.getAttribute('aria-checked') ?? null");
  if (press) { await click(app, '.wz-cascade-switch[data-no-ai]'); await sleep(900); }
  const after = await read(app, "document.querySelector('.wz-cascade-switch[data-no-ai]')?.getAttribute('aria-checked') ?? null");
  const saved = await read(app, "(() => { try { return JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').noAi?.on ?? null; } catch { return 'unreadable'; } })()");
  return { opened, before, after, saved };
};
const withFeedbackOpen = async (app) => {
  await openMenu(app);
  const tabs = await read(app, TABS);
  if (tabs.includes('tutor')) { await click(app, '#wz-tutor-tab-tutor'); await sleep(600); }
  return { tabs, panel: await read(app, PANEL), marks: await read(app, "!!document.querySelector('[data-marks]')") };
};
const walkOpen = async (app) => {
  await run(app, 'await window.__gw.toDoor(); await window.__vi.sleep(500);');
  await read(app, 'await window.__gw.openWalk()');
  await sleep(500);
  await click(app, '[data-walk-row="na-0"]');
  await sleep(800);
  return walkState(app);
};

async function perTheme(app, theme, name) {
  const tag = ` [${name}]`;
  await boot(app);
  const s = await planPage(app, theme);

  // C1 - the control: the doors are there
  const c = await withFeedbackOpen(app);
  const w0 = await walkOpen(app);
  ok('C1: with the switch off, the Back menu has its Feedback tab and composer, and the walk offers its AI panel and tab' + tag,
    c.tabs.includes('tutor') && !!c.panel && c.panel.composer >= 1 && w0.panel && w0.tab && w0.ask >= 1, { tabs: c.tabs, panel: c.panel, w0 });
  await app.key('Escape');
  await sleep(500);

  // N1 - the Settings switch
  const sw = await settings(app, true, s.id);
  ok('N1: Settings holds the switch, off to begin with; one press turns it on and saves the fact (noAi.on) in the browser\'s record' + tag, sw.opened && sw.before === 'false' && sw.after === 'true' && sw.saved === true, sw);

  // N2..N4 - on
  await openPage(app, s.id);
  const on = await withFeedbackOpen(app);
// PARKED 2026-12-23 (Fable, Dec 23 12:53 pm: Marks live in the Feedback tab, so with No AI on the tab stays and holds her Marks, and nothing in it asks the AI). The line as it stood, verbatim; live successor below:
//   ok('N2: on, the Back menu has no Feedback tab (Plan and Sources remain) and the panel holds no composer, Send, lens, roster, log or notes: gone, not greyed' + tag,
//     !on.tabs.includes('tutor') && on.tabs.includes('plan') && on.tabs.includes('links') && gone(on.panel), on);
  ok('N2: on, the Back menu keeps its Feedback tab (Plan and Sources remain), it holds her Marks, and nothing in it asks the AI: no composer, Send, lens, roster, log or notes (gone, not greyed)' + tag,
    on.tabs.includes('tutor') && on.tabs.includes('plan') && on.tabs.includes('links') && gone(on.panel) && on.marks === true, on);
  const w1 = await walkOpen(app);
  ok('N3: on, the walk shows no AI panel, no AI tab and no question to ask (the walk itself still opens)' + tag, w1.card && !w1.panel && !w1.tab && w1.ask === 0, w1);
  ok('N4: on, not one request to /api/tutor/ (the menu, the tabs and the walk)' + tag, (await asks(app)) === 0, await asks(app));
  await app.key('Escape');
  await sleep(500);

  // N5 - saved: still on after a reload
  await openPage(app, s.id);
  const again = await withFeedbackOpen(app);
  const savedAfter = await read(app, "(() => { try { return JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').noAi?.on ?? null; } catch { return 'unreadable'; } })()");
// PARKED 2026-12-23 (Fable, Dec 23 12:53 pm: Marks live in the Feedback tab, so with No AI on the tab stays and holds her Marks, and nothing in it asks the AI). The line as it stood, verbatim; live successor below:
//   ok('N5: after a reload it is still on, and the doors are still gone' + tag, savedAfter === true && !again.tabs.includes('tutor') && gone(again.panel), { savedAfter, again });
  ok('N5: after a reload it is still on, the Feedback tab still holds her Marks, and the doors to the AI are still gone' + tag, savedAfter === true && again.tabs.includes('tutor') && again.marks === true && gone(again.panel), { savedAfter, again });

  // N6 - a Journal page's writing prompt is the deck's, not AI
  await run(app, "window.wrizoCreateJournalPage({ id: 'na-j', text: 'A journal page.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'journal' }); window.wrizoFlushNow(); return true;");
  await app.evalJs("localStorage.setItem('wrizo-mode-page-na-j', 'drafting'); null");
  await openPage(app, 'na-j');
  await click(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(800);
  await openMenu(app);
  const hadPress = await read(app, "document.querySelectorAll('.wz-sprint-press').length");
  await click(app, '.wz-sprint-press');
  await sleep(700);
  const drawn = await read(app, "(document.querySelector('.wz-sprint-prompt[data-drawn]') || {}).textContent || null");
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> ok('N6: on, a Journal page\'s writing prompt still comes from the local deck: one press draws one and sends nothing' + tag, hadPress === 1 && typeof drawn === 'string' && drawn.length > 3 && (await asks(app)) === 0, { hadPress, drawn, asks: await asks(app) });
  ok('N6 [Notes successor]: on, a Page born in the Journal is a loose Page: it has no writing-prompt press of its own, and nothing is sent' + tag, hadPress === 0 && drawn === null && (await asks(app)) === 0, { hadPress, drawn, asks: await asks(app) });

  // N7 - off again: the doors are back
  const sw2 = await settings(app, true, s.id);
  await openPage(app, s.id);
  const back = await withFeedbackOpen(app);
  const w2 = await walkOpen(app);
  ok('N7: off again, one press brings back the Feedback tab, the composer and the walk\'s AI panel' + tag,
    sw2.before === 'true' && sw2.after === 'false' && back.tabs.includes('tutor') && back.panel.composer >= 1 && w2.panel && w2.tab, { sw2, back, w2 });
}

await withHarness(async (app) => {
  for (const [theme, name] of THEMES) {
    if (process.env.NO_AI_ONLY && process.env.NO_AI_ONLY !== name) continue;
    try { await perTheme(app, theme, name); }
    catch (e) { ok(`RUN [${name}]: the scenario ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

// N8 - the source: the two other doors ask the switch
const src = (f) => fs.readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8');
const stepHelp = src('components/StepHelp.tsx');
const tutor = src('components/Tutor.tsx');
ok('N8: the step "?" popover hides "more" when the switch is on, and the Tutor ignores a staged ask then',
  /useNoAi/.test(stepHelp) && /board-step-pop-more/.test(stepHelp) && /noAi/.test(tutor.slice(tutor.indexOf('TUTOR_STAGE_EVENT, onStage') - 900, tutor.indexOf('TUTOR_STAGE_EVENT, onStage') + 100)), {});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nNO-AI VERIFY: PASS (${checks.length} checks)` : `\nNO-AI VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
