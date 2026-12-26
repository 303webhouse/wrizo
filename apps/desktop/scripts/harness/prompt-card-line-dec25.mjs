// THE PROMPT CARD SAYS WHAT DOES NOT TRAVEL (Fable, Dec 25, 9:44 pm; TUTOR-B's walk, find 4). In Free Write the first press of Writing Prompt shows the notice in a small card.
//   P1  the card says "A press asks the AI for one prompt. Nothing of your page goes with it." above the notice, and nothing has been sent
//   P2  with No AI on, the card holds a prompt of its own and neither line nor notice
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/prompt-card-line-dec25.mjs
import { withHarness } from '../runtime-verify.mjs';

const LINE = 'A press asks the AI for one prompt. Nothing of your page goes with it.';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name: name.slice(0, 40), pass: !!pass, detail: JSON.stringify(detail).slice(0, 400) }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CARD = `(() => { const c = document.querySelector('[data-flux3-prompt-card]'); if (!c) return null; const line = c.querySelector('[data-prompt-travels]'), agree = c.querySelector('.wz-tutor-agree'), text = c.querySelector('[data-prompt-text]');
  return { line: line ? line.textContent.trim() : null, seen: !!line && line.getBoundingClientRect().height > 0, above: !!line && !!agree && line.getBoundingClientRect().bottom <= agree.getBoundingClientRect().top + 1, agree: !!agree, text: text ? text.textContent.trim() : null }; })()`;

await withHarness(async (app) => {
  const run = async (noAi) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 30000 });
    await app.evalJs(`window.wrizoCreateJournalPage({ id: 'pc-p', text: 'The boat was late and the lamp was out.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-pc-p', 'draft'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/pc-p')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the Page', timeout: 30000 });
    await sleep(900);
    if (noAi) {   // by her own switch, in Settings
      await app.evalJs("document.querySelector('.desk-frame-strip [data-category=\"settings\"]')?.click()"); await sleep(900);
      await app.evalJs("document.querySelector('.wz-cascade-switch[data-no-ai]')?.click()"); await sleep(900);
      await app.key('Escape'); await sleep(700);
    }
    await app.evalJs("(() => { window.__sent = []; const f = window.fetch.bind(window); window.fetch = (u, o) => { if (String(u).includes('/api/tutor/')) window.__sent.push(String(u)); return f(u, o); }; })()");
    await app.evalJs("[...document.querySelectorAll('button, [role=tab]')].find((b) => /^free write$/i.test((b.innerText || '').trim()) && b.getBoundingClientRect().width)?.click()");
    await app.waitFor("!!document.querySelector('[data-flux3-prompt]')", { label: 'the prompt button', timeout: 15000 }).catch(() => {});
    await app.evalJs("document.querySelector('[data-flux3-prompt]')?.click()");
    await sleep(1500);
    return { card: await app.evalJs(CARD), sent: await app.evalJs('window.__sent') };
  };
  try {
    const on = await run(false);
    ok('P1 the card says nothing of her page goes, above the notice, and nothing has been sent', !!on.card && on.card.agree && on.card.line === LINE && on.card.seen && on.card.above && on.sent.length === 0, on);
    const off = await run(true);
    ok('P2 with No AI on, the card holds a prompt of its own and neither line nor notice', !!off.card && !off.card.agree && off.card.line === null && !!off.card.text && off.card.text.length > 8 && off.sent.length === 0, off);
  } catch (e) { ok('the run reached its end', false, String(e && e.message || e).slice(0, 400)); }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`PROMPT-CARD-LINE-DEC25 VERIFY: ${failed ? 'FAIL' : 'PASS'} - ${failed ? `${failed}/${checks.length} failed ${JSON.stringify(checks.filter((c) => !c.pass)).slice(0, 700)}` : `(${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
