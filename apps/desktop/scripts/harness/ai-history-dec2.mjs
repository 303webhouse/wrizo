// THE AI'S HISTORY, IN THE BROWSER (TUTOR-B; Nick, Dec 1, 3:26 pm: "Kept: formal feedback about her text ... Not kept by default: the general talk with the AI while she writes. She can save any conversation
// with one press, into her Page's world: to The Plan, to Sources ... Nothing is saved without her press, except formal feedback"; placed by Fable, Dec 2, 5:03 am). The live defaults in Arbor, Flux and
// Machina at 1366 x 768, a real mouse-free click on the real controls; the page's own fetch is stood in, so NO AI IS CALLED. The unit half (what is kept, in what order, how a delete pairs) is ai-history-unit.mjs.
//   H1  a lens prompt pressed and sent: the ask and its reply are KEPT in the Page's record, both marked kind 'feedback' with the lens, and drawn as kept (a mark and a delete on the ask)
//   H2  a general question and its reply are drawn, and NOT written: the stored thread still holds the two kept messages and nothing else
//   H3  closing the Tutor's side and opening it again in the same visit keeps the general talk
//   H4  leaving the Page and coming back: the kept feedback is there, the general talk is gone (and was never in storage)
//   H5  "Save this talk" to the Plan: one text card on the Page's own Plan Board holds the exchange, her words and the Tutor's, in order; nothing else on the board changed
//   H6  "Save this talk" to Sources: a new Source (a Board, so the Tutor's words are never page text, which the server counts toward her totals) holds the exchange on one card and is linked to this Page
//   H7  one press of the delete on a kept ask takes it and its reply out of the record, and nothing else
//   H8  with No AI on, kept feedback is still readable and deletable (the tab stays, with no composer); with none kept the tab still stays for her Marks (Dec 23), with no composer
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/ai-history-dec2.mjs
import fs from 'node:fs';
import { menuAt, openFoot } from '../menu-at.mjs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (app, js) => app.evalJs(`(async () => { return ${js}; })()`);
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);

// the stand-in server: counts asks and answers like a configured one; her notes' screen answers an empty list
const SPY = `(() => {
  window.__asks = 0;
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  window.fetch = async (u, o) => {
    if (String(u).includes('/api/tutor/notes')) return new Response(JSON.stringify({ notes: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (!String(u).includes('/api/tutor/chat')) return real(u, o);
    window.__asks += 1;
    return new Response(JSON.stringify({ configured: true, reply: 'REPLY ' + window.__asks }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
})()`;
const STORED = (id) => `(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return e || null; })()`;
const THREAD = (id) => `(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return ((e && e.tutor && e.tutor.messages) || []).map((m) => [m.role, m.text, m.kind || null, m.lens || null]); })()`;
const LOG = "[...document.querySelectorAll('.wz-tutor-convo-log .wz-tutor-msg')].map((e) => [e.className.includes('writer') ? 'writer' : 'tutor', e.getAttribute('data-kept') || null, (e.firstChild && e.firstChild.textContent) || ''])";
const TABS = "[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => e.id.replace('wz-tutor-tab-', ''))";

const boot = async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.emulateDpr(1, 1366, 768);
};
const openPage = async (app, id, theme) => {
  await app.evalJs(`window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&sprint=deck#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-tutor-grip')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await sleep(1200);
  await app.evalJs(SPY);
};
const openFeedback = async (app) => {
  // (menus of Dec 25: the lenses, the counts and Analyze stand under Checks at the menu's foot, her Facts and notes under What the AI Keeps; the menu opens at its tab)
  //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-tutor-grip'); await sleep(900); }
  //> if ((await read(app, TABS)).includes('tutor')) { await click(app, '#wz-tutor-tab-tutor'); await sleep(600); }
  await menuAt(app, 'right', 'tutor'); await sleep(600);
  await openFoot(app, ['checks']);
};
const until = (app, cond, label) => app.waitFor(cond, { label, timeout: 20000 }).catch(() => {});
const LOGN = "document.querySelectorAll('.wz-tutor-convo-log .wz-tutor-msg').length";
const sendText = async (app, text, expectLines) => {
  await app.evalJs(`(() => { const t = document.querySelector('.wz-tutor-convo-input'); if (!t) return false; const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t), 'value').set; set.call(t, ${J(text)}); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(300);
  await click(app, '.wz-tutor-convo-send');
  await until(app, `${LOGN} >= ${expectLines}`, 'the reply');
  await sleep(700);
};

async function perTheme(app, theme, name) {
  const tag = ` [${name}]`;
  await boot(app);
  await app.evalJs(`(() => { window.wrizoCreateJournalPage({ id: 'ah-p', text: 'The train was late and the coat stayed on the seat. She waited, and the platform emptied.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-ah-p', 'drafting'); null");
  await openPage(app, 'ah-p', theme);
  await until(app, "!!document.querySelector('.reorg-top [data-mode-key=\"draft\"]')", 'the mode strip');
  await click(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(900);
  await openFeedback(app);

  // H1: a lens prompt, staged and sent
  await until(app, "!!document.querySelector('.wz-lens-head')", 'the lenses');
  await click(app, '.wz-lens-head');
  await until(app, "!!document.querySelector('.wz-lens-prompt')", 'a lens prompt');
  await click(app, '.wz-lens-prompt');
  await until(app, "!!(document.querySelector('.wz-tutor-convo-input') || {}).value", 'the staged prompt');
  await click(app, '.wz-tutor-convo-send');
  await until(app, `${LOGN} >= 2`, 'the kept reply');
  await sleep(900);
  const t1 = await read(app, THREAD('ah-p'));
  const l1 = await read(app, LOG);
  ok('H1: a lens prompt sent: the ask and its reply are kept in the record, both marked feedback with the lens, and drawn as kept' + tag,
    t1.length === 2 && t1.every((m) => m[2] === 'feedback' && m[3] === 'structure' || (m[2] === 'feedback' && !!m[3])) && l1.length === 2 && l1.every((m) => m[1] === 'feedback') && (await read(app, "document.querySelectorAll('[data-kept-delete]').length")) === 1, { t1, l1, dbg: await read(app, "({ heads: document.querySelectorAll('.wz-lens-head').length, prompts: document.querySelectorAll('.wz-lens-prompt').length, composer: (document.querySelector('.wz-tutor-convo-input') || {}).value, send: !!document.querySelector('.wz-tutor-convo-send'), tabs: [...document.querySelectorAll('[role=tab]')].map((e) => e.id), mode: [...document.querySelectorAll('.reorg-top [data-mode-key]')].map((e) => e.getAttribute('data-mode-key') + ':' + e.getAttribute('aria-pressed')), asks: window.__asks })") });

  // H2: a general question is drawn and not written
  await sendText(app, 'What should I have for supper?', 4);
  const t2 = await read(app, THREAD('ah-p'));
  const l2 = await read(app, LOG);
  ok('H2: a general question and its reply are drawn, and not written: the stored thread still holds the two kept messages' + tag, l2.length === 4 && l2[2][1] === null && t2.length === 2, { t2, l2 });

  // H3: closing and opening the side keeps the general talk
  await click(app, '.wz-tutor-grip'); await sleep(800);
  await click(app, '.wz-tutor-grip'); await sleep(900);
  const l3 = await read(app, LOG);
  ok('H3: closing the Tutor\'s side and opening it again in the same visit keeps the general talk' + tag, l3.length === 4, l3);

  // H5/H6 while all four lines are here: save to the Plan, then to Sources
  const boardBefore = await read(app, `(() => { const p = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ah-p'); const b = p && p.planBoardId ? JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === p.planBoardId) : null; return b ? (b.boxes || []).length : 0; })()`);
  await click(app, '[data-save-talk="plan"]');
  await sleep(1300);
  const plan = await read(app, `(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const p = all.find((x) => x.id === 'ah-p'); const b = p && p.planBoardId ? all.find((x) => x.id === p.planBoardId) : null; return b ? (b.boxes || []).filter((x) => x.kind === 'text').map((x) => x.text) : null; })()`);
  const planCard = plan && plan[plan.length - 1];
  ok('H5: "Save this talk" to the Plan puts one text card on the Page\'s Plan Board with her words and the Tutor\'s, in order' + tag,
    Array.isArray(plan) && plan.length === boardBefore + 1 && /What should I have for supper\?/.test(planCard || '') && /REPLY 1/.test(planCard || '') && (planCard || '').indexOf('REPLY 1') < (planCard || '').indexOf('What should I have') && (await read(app, "!!document.querySelector('[data-save-talk-done]')")), { plan, boardBefore });
  await click(app, '[data-save-talk="source"]');
  await sleep(1300);
  const src = await read(app, `(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const p = all.find((x) => x.id === 'ah-p'); const links = ((p && p.pageLinks) || []).filter((l) => !l.deletedAt); const doc = links.length ? all.find((x) => x.id === links[links.length - 1].bEntryId) : null; const card = doc && Array.isArray(doc.boxes) ? doc.boxes.find((b) => b.kind === 'text') : null; return { links: links.length, text: card ? card.text : null, pageType: doc ? doc.pageType : null, pageText: doc ? doc.text : null }; })()`);
  ok('H6: "Save this talk" to Sources makes a Source holding the exchange on one card, linked to this Page, with no page text for the server to count' + tag, src.links >= 1 && src.pageType === 'board' && src.pageText === '' && /What should I have for supper\?/.test(src.text || '') && /REPLY 2/.test(src.text || ''), src);

  // H4: leave the Page and come back
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await sleep(500);
  await openPage(app, 'ah-p', theme);
  await openFeedback(app);
  const l4 = await read(app, LOG);
  const t4 = await read(app, THREAD('ah-p'));
  ok('H4: leaving the Page and coming back: the kept feedback is there, the general talk is gone (and was never in storage)' + tag, l4.length === 2 && l4.every((m) => m[1] === 'feedback') && t4.length === 2, { l4, t4 });

  // H8 (No AI on): kept feedback stays readable and deletable; none kept, no tab
  await app.evalJs(`localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ noAi: { on: true, at: '2026-12-02T12:00:00.000Z' } })); null`);
  await openPage(app, 'ah-p', theme);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-tutor-grip'); await sleep(900); }
  const tabsOn = await read(app, TABS);
  if (tabsOn.includes('tutor')) { await click(app, '#wz-tutor-tab-tutor'); await sleep(600); }
  const noAiLog = await read(app, "({ kept: document.querySelectorAll('[data-kept-log] [data-kept=\"feedback\"]').length, composer: document.querySelectorAll('.wz-tutor-convo-input').length, del: document.querySelectorAll('[data-kept-delete]').length })");

  // H7: one delete takes the ask and its reply (here, in the read-only history)
  await click(app, '[data-kept-delete]');
  await sleep(1000);
  const t7 = await read(app, THREAD('ah-p'));
  const tabsAfter = await read(app, TABS);
// PARKED 2026-12-23 (Fable, Dec 23 12:53 pm: Marks live in the Feedback tab, so with No AI on the tab stays and holds her Marks, and nothing in it asks the AI). The line as it stood, verbatim; live successor below:
//   ok('H8: with No AI on, kept feedback stays readable (the tab stays, no composer) and a Page with none kept has no tab' + tag, tabsOn.includes('tutor') && noAiLog.kept === 2 && noAiLog.composer === 0 && noAiLog.del === 1 && !tabsAfter.includes('tutor'), { tabsOn, noAiLog, tabsAfter });
  const composerAfter = await read(app, "document.querySelectorAll('.wz-tutor-convo-input').length");
  ok('H8: with No AI on, kept feedback stays readable and deletable (the tab stays, no composer), and a Page with none kept keeps the tab for her Marks, still with no composer' + tag, tabsOn.includes('tutor') && noAiLog.kept === 2 && noAiLog.composer === 0 && noAiLog.del === 1 && tabsAfter.includes('tutor') && composerAfter === 0, { tabsOn, noAiLog, tabsAfter, composerAfter });
  ok('H7: one press of delete on a kept ask takes it and its reply out of the record, and nothing else' + tag, t7.length === 0 && (await read(app, `!!(${STORED('ah-p')})`)) === true && (await read(app, `(${STORED('ah-p')}).text.startsWith('The train was late')`)) === true, { t7 });
  // leave No AI OFF in the page's own memory as well as in storage: the reload that starts the next theme flushes the page's memory back over the cleared storage, so a stored 'on' would ride into it
  await app.evalJs("localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ noAi: { on: false, at: new Date(Date.now() + 600000).toISOString() } })); null");
  await app.reload();
  await sleep(600);
}

await withHarness(async (app) => {
  for (const [theme, name] of THEMES) {
    if (process.env.AIH_ONLY && process.env.AIH_ONLY !== name) continue;
    try { await perTheme(app, theme, name); }
    catch (e) { ok(`RUN [${name}]: the scenario ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nAI-HISTORY VERIFY: PASS (${checks.length} checks)` : `\nAI-HISTORY VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
