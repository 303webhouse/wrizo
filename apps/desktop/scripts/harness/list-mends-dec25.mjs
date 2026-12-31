// THE ONE LIST, TWO FAULTS OF ITS OWN (Fable, Dec 25, found by using it):
//   T1  a Page she sends to the Trash stands in the list's Trash tab, by its name (the tab read the live Pages alone, so it was empty whatever she had thrown away)
//   T2  its row opens the Trash
//   S1  a Shelf of 240 long titles opens with a handful of layouts, not one or more for every row (each title was written and measured by itself: 400 rows took seven seconds)
//   S2  a title too long for its two lines ends at a whole word with an ellipsis, and one that fits is whole
//   S3  with the window narrower and wide again, the titles fit again, still at whole words
// Run: node scripts/harness/list-mends-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux'], ['nomad', 'Nomad']];
const LONG = 'the harbor was empty before the bell and nobody in the street would say so aloud until the ninth boat had been counted twice and the number written down in the second column of the ledger';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const layouts = async () => (await app.cdp('Performance.getMetrics')).metrics.find((m) => m.name === 'LayoutCount').value;
    const TITLES = `[...document.querySelectorAll('.wz-onelist [data-title-words]')].map((e) => { const b = e.parentElement; return { t: e.textContent, over: b.scrollHeight > b.clientHeight + 1 }; }).filter((r) => /^[0-9]/.test(r.t))`;
    const wholeWords = (rows) => rows.every((r) => !r.over && (/^\d+ /.test(r.t)) && (r.t.endsWith('…') ? `${/^\d+/.exec(r.t)[0]} ${LONG}`.startsWith(r.t.slice(0, -1)) && [' ', undefined].includes(`${/^\d+/.exec(r.t)[0]} ${LONG}`[r.t.length - 1]) : true));
    await app.cdp('Performance.enable');

    for (const [theme, name] of THEMES) {
      const tag = `[${name}]`;
      await app.emulateDpr(1, 1366, 768);
      await ev("location.hash = '#/'; true"); await sleep(300);
      //> (POLISH, Dec 25: these are the app's own switches, not a collection; written one by one, by name, so the seed guard can read that. The same keys and values as the loop that stood here.)
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { for (let i = 0; i < 240; i++) window.wrizoCreateJournalPage({ id: 'lm-' + i, text: i + ' ' + (i % 3 ? ${J(LONG)} : 'short'), createdAt: new Date(1770000000000 + i * 60000).toISOString(), origin: 'loose', source: 'page' }); window.wrizoCreateJournalPage({ id: 'lm-gone', text: 'The one she throws away', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); window.wrizoFlushNow(); location.hash = '#/page/lm-1'; return true; })()`);
      await soft("!!document.querySelector('.forward-only-editor')", 20000);
      await soft("!document.querySelector('.wz-splash')");
      await sleep(2500);

      const before = await layouts();
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-unfiled"]').click(); true`);
      const stood = await soft("document.querySelectorAll('.wz-onelist [data-title-words]').length > 200", 30000);
      await sleep(700);
      const took = await layouts() - before;
      ok(`${tag} S1 a Shelf of 240 opens with a handful of layouts`, stood && took <= 90, { stood, took });
      const rows = await ev(TITLES);
      ok(`${tag} S2 a long title ends at a whole word with an ellipsis, a short one is whole`, rows.filter((r) => r.t.endsWith('…')).length >= 100 && rows.some((r) => / short$/.test(r.t)) && wholeWords(rows), rows.filter((r) => r.over || !wholeWords([r])).slice(0, 3));
      await app.emulateDpr(1, 1180, 768); await sleep(900);
      const narrow = await ev(TITLES);
      await app.emulateDpr(1, 1920, 970); await sleep(900);
      const wide = await ev(TITLES);
      await app.emulateDpr(1, 1366, 768); await sleep(600);
      ok(`${tag} S3 the window narrower, then wide: every title fits again at a whole word`, narrow.length > 200 && wide.length > 200 && wholeWords(narrow) && wholeWords(wide), { rows: [narrow.length, wide.length], narrow: narrow.filter((r) => !wholeWords([r])).slice(0, 2), wide: wide.filter((r) => !wholeWords([r])).slice(0, 2) });

      // by her own hand: the row's menu, Trash
      await ev(`(() => { const r = document.querySelector('.wz-onelist [data-entry-id="lm-gone"]'); r.scrollIntoView({ block: 'center' }); const q = r.getBoundingClientRect(); r.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: q.left + 30, clientY: q.top + 10 })); return true; })()`);
      await soft("[...document.querySelectorAll('[role=menuitem]')].some((m) => m.innerText.trim().startsWith('Trash'))", 6000);
      await ev("[...document.querySelectorAll('[role=menuitem]')].find((m) => m.innerText.trim().startsWith('Trash'))?.click(); true");
      await sleep(500);
      // (Fable, Dec 30: since Dec 27 Flux's small windows draw their presses in capitals, and innerText reads what is drawn; the old line, verbatim:)
      //> await ev("[...document.querySelectorAll('.wz-delete-dialog button, [role=dialog] button')].find((b) => /^(Trash|Delete)/.test(b.innerText.trim()))?.click(); true");
      await ev("[...document.querySelectorAll('.wz-delete-dialog button, [role=dialog] button')].find((b) => /^(Trash|Delete)/i.test(b.innerText.trim()))?.click(); true");
      const left = await soft("!document.querySelector('.wz-onelist [data-entry-id=\"lm-gone\"]')", 6000);
      await ev(`document.querySelector('[data-reorg-rail] [data-category="trash"]').click(); true`);
      await soft("document.querySelector('.wz-onelist')?.getAttribute('data-onelist') === 'trash'");
      await sleep(500);
      const trash = await ev(`[...document.querySelectorAll('.wz-onelist .wz-one-row')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())`);
      ok(`${tag} T1 what she threw away stands in the list's Trash tab, by its name`, trash.length === 1 && trash[0].startsWith('The one she throws away') && /In the Trash, /i.test(trash[0]), { left, trash });
      await ev("document.querySelector('.wz-onelist .wz-one-row .wz-one-open')?.click(); true");
      const opened = await soft("/trash/i.test((document.querySelector('.reorg-top') || document.body).innerText) && !!document.querySelector('.board-canvas, .board-corkboard, [data-board-id], .board-box')", 8000);
      ok(`${tag} T2 its row opens the Trash`, opened, await ev("location.hash"));
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 20;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nLIST-MENDS-DEC25 VERIFY: PASS (${count} checks)` : `\nLIST-MENDS-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
