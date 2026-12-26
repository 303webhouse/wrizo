// TUTOR-B's walk of Dec 25 (L122): two things met by a writer on a Page, and their mends.
//   W1  with No AI on, Feedback keeps its On This Page dress: the block stands in `.wz-fb-page`, and Read Aloud and the marks stand where they do with the AI on
//   W2  and it holds no Ask box, no ready question and no AI mark
//   W3  a question that found no answer offers no "Save This Talk", and the line that says why stands under her question
//   W4  once a question is answered, the talk is offered for saving
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/walk-tutor-dec25.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const WORDS = 'The boat was late and the lamp was out. Maren stood on the third stair and counted what was floating.';
const LOOK = `(() => {
  const panel = document.querySelector('.wz-tutor-panel');
  if (!panel) return null;
  const top = panel.getBoundingClientRect().top;
  const y = (sel) => { const e = panel.querySelector(sel) || document.querySelector('.wz-tutor-zone ' + sel); return e ? Math.round(e.getBoundingClientRect().top - top) : null; };
  return { dressed: !!panel.querySelector('.wz-fb-page .wz-marks'), marksY: y('.wz-marks'), readY: y('[data-read-aloud]') ?? y('[aria-label="Read Aloud"]'),
    asks: panel.querySelectorAll('[data-ready-asks] button, .wz-tutor-composer, textarea').length, aiMarks: [...panel.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() === 'AI' && e.getBoundingClientRect().width).length };
})()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','99')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'walk-p', text: WORDS, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' })}); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-walk-p', 'draft'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/walk-p')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the Page', timeout: 20000 });
  await app.evalJs(`(() => { const real = window.fetch.bind(window); window.__answer = false;
    window.fetch = async (u, o) => { if (!String(u).includes('/api/tutor/chat')) return real(u, o);
      if (!window.__answer) throw new TypeError('offline');
      return new Response(JSON.stringify({ configured: true, reply: 'Which stair is the third?' }), { status: 200, headers: { 'Content-Type': 'application/json' } }); }; })()`);
  await sleep(900);
  const openFeedback = async () => {
    if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-tutor-grip'); await sleep(700); }
    await app.evalJs("document.getElementById('wz-tutor-tab-tutor')?.click()"); await sleep(600);
  };
  await openFeedback();
  const withAi = await app.evalJs(LOOK);

  // ---- a question that finds no answer, then one that does ----
  const ask = async (text) => {
    await app.evalJs("document.querySelector('.wz-tutor-panel textarea, .wz-tutor-panel .wz-tutor-composer input, .wz-tutor-panel input[type=text]')?.focus()");
    for (const c of text) await app.typeKeys(c);
    await sleep(300); await click(app, '.wz-tutor-convo-send'); await sleep(1500);
  };
  const TALK = "(() => { const log = document.querySelector('.wz-tutor-convo-log'); const st = document.querySelector('.wz-tutor-convo-status'); const mine = log?.querySelector('.wz-tutor-msg-writer'); return { mine: !!mine, save: !!document.querySelector('[data-save-talk-group]'), status: st ? st.textContent.trim() : null, gap: st && mine ? Math.round(st.getBoundingClientRect().top - mine.getBoundingClientRect().bottom) : null }; })()";
  await ask('Where does it drag?');
  const lost = await app.evalJs(TALK);
  ok('W3 a question that found no answer offers no talk to save, and the line that says why stands under her question', lost.mine && !lost.save && !!lost.status && lost.gap !== null && lost.gap < 40, lost);
  await app.evalJs("window.__answer = true");
  await ask('Where is it late?');
  const answered = await app.evalJs(TALK);
  ok('W4 once a question is answered, the talk is offered for saving', answered.save, answered);

  // ---- No AI on, by its own switch ----
  await click(app, '.desk-frame-strip [data-category="settings"]'); await sleep(900);
  await click(app, '.wz-cascade-switch[data-no-ai]'); await sleep(900);
  const on = await app.evalJs("document.querySelector('.wz-cascade-switch[data-no-ai]')?.getAttribute('aria-checked')");
  await app.key('Escape'); await sleep(700);
  await openFeedback();
  const noAi = await app.evalJs(LOOK);
  ok('W1 with No AI on, On This Page wears the same dress: Read Aloud and the marks stand where they did', on === 'true' && !!noAi && noAi.dressed && withAi.dressed && noAi.marksY === withAi.marksY && noAi.readY === withAi.readY, { on, withAi, noAi });
  ok('W2 and there is no Ask box, no ready question and no AI mark', !!noAi && noAi.asks === 0 && noAi.aiMarks === 0, noAi);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nWALK-TUTOR-DEC25 VERIFY: ${failed ? 'FAIL' : 'PASS'} - ${failed ? `${failed}/${checks.length} failed` : `(${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
