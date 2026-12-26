// A SCRIPT FROM THE ONE BOX (NOMAD's screenplay from the keyboard, Dec 26). In an empty account Ctrl + K found nothing for "script" or "new script", and for "screenplay" a Board only; on a script it found nothing for "check this script". Machina and Nomad, no mouse.
//   F1  "script", "new script", "screenplay": New Script stands first in What You Can Do
//   F2  Enter there, and she is in a new script, her caret in its first line; what she types is in it
//   F3  on a script "check this script" opens Feedback with its button lit and nothing changed in her words
//   F5  "stage play" and "one-act play" find the play's own preset first, never a screenplay; "play" alone finds the plays, and "lock" no longer finds Free Write by "writers block"
//   F4  control: "new page" still finds New Page first, "new board" New Board, and on a Page of prose the script's check is not offered
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 800)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout }); return true; } catch { return false; } };
    const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(450); };
    const ask = async (q) => { await app.keyCombo('k'); await sleep(800); await app.typeKeys(q); await sleep(500); return ev("[...document.querySelectorAll('[data-find-row]')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())"); };
    const words = () => ev("[...document.querySelectorAll('.script-el[data-doc-index]')].map((e) => e.textContent.replace(/\\u200b/g, '')).join('|')");
    await app.emulateDpr(1, 1366, 768);
    for (const theme of ['machina', 'nomad']) {
      const tag = `[${theme}]`; await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await sleep(1800);
      const o = {}; for (const q of ['script', 'new script', 'screenplay', 'new page', 'new board', 'stage play', 'one-act play', 'play', 'lock']) { o[q] = await ask(q); await esc(); }
      ok(`${tag} F1 "script", "new script" and "screenplay" find New Script first`, ['script', 'new script', 'screenplay'].every((q) => /^New Script/.test(o[q][0] ?? '')), o);
      ok(`${tag} F5 "stage play" and "one-act play" find a play first`, /^Stage Play/.test(o['stage play'][0] ?? '') && /^One-Act Play/.test(o['one-act play'][0] ?? ''), { a: o['stage play'], c: o['one-act play'] });
      ok(`${tag} F6 a word counts from its beginning: "play" finds the plays, "lock" not Free Write`, /Play/.test(o.play[0] ?? '') && !o.play.some((x) => /^New Script/.test(x)) && !o.lock.some((x) => /^Free Write/.test(x)), { p: o.play, l: o.lock });
      ok(`${tag} F4 control: "new page" and "new board" find their own first`, /^New Page/.test(o['new page'][0] ?? '') && /^New Board/.test(o['new board'][0] ?? ''), o);
      await ask('new script'); await app.key('Enter'); await soft("!!document.querySelector('.script-el-active')"); await sleep(1500); const at = await ev("document.activeElement === document.querySelector('.script-el-active')"); await app.typeKeys('int. bell tower - night\nThe bell rang once.'); await sleep(1200); const w = await words();
      ok(`${tag} F2 Enter opens a new script with her caret in it, and her words are there`, at && /^INT\. BELL TOWER - NIGHT\|The bell rang once\.$/i.test(w), { at, w });
      const r = await ask('check this script'); await app.key('Enter'); await sleep(2200); const lit = await ev("(() => { const b = document.querySelector('[data-script-check-go]'), q = b?.getBoundingClientRect(); return b && { open: !!b.closest('[data-open=\"true\"]'), seen: q.height > 0 && q.bottom <= innerHeight && document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)?.closest('[data-script-check-go]') === b }; })()"), w2 = await words();
      ok(`${tag} F3 "check this script" opens Feedback at its button, her words as they were`, /^Check This Script/i.test(r[0] ?? '') && !!lit?.seen && w2 === w, { r, lit, same: w2 === w });
      await esc(); await ev("window.wrizoCreateJournalPage({ id: 'sf-page', text: 'The bell rang once.', pageType: 'page', origin: 'journal', source: 'page', createdAt: new Date().toISOString() }); window.wrizoFlushNow(); location.hash = '#/page/sf-page'; null"); await soft("!!document.querySelector('.forward-only-editor')"); await sleep(1500); const p = await ask('check this script'); await esc();
      ok(`${tag} F4 control: on a Page of prose it is not offered`, !p.some((x) => /^Check This Script/i.test(x)), p);
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`SCRIPT-FROM-FIND-DEC26 VERIFY: ${fails || count !== 14 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, 14 expected`);
process.exitCode = fails || count !== 14 ? 1 : 0;
