// A QUOTE IS A QUOTE, CURLED OR NOT (Fable, Dec 26). A draft brought in from Word says “don’t” with a curled mark; her keyboard has a straight one, and Search, Find or Do and Replace went by the letter: "don't" found nothing in it.
//   SQ1  Ctrl + F and a word with a straight quote finds the curled ones on her Page, and lights each
//   SQ2  a speech with its opening mark, typed straight, is found where it stands curled
//   SQ3  the other way too: a curled mark finds her straight ones
//   SQ4  Find or Do finds it in her work and shows her own words, the marks as she has them; Enter goes there
//   SQ5  Replace All takes them all, a capital kept, and touches nothing else; one Undo puts them back as they were
//   SQ6  a word with no quote in it finds what it did
// Red without it: SQ1..SQ5. Run: node scripts/harness/search-quotes-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const CURLED = '\u201cI don\u2019t know,\u201d she said.\n\n\u201cHe didn\u2019t say. Don\u2019t ask him.\u201d\n\nNobody asked.', STRAIGHT = 'He wrote "don\'t" on the wall, and nobody took it down.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, code, vk, mod = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mod }); await sleep(250); };
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }); };
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-mode-page-sq-c', 'drafting'); localStorage.setItem('wrizo-mode-page-sq-s', 'drafting'); null"); await ready();
    await ev(`(() => { for (const [id, text] of [['sq-c', ${J(CURLED)}], ['sq-s', ${J(STRAIGHT)}]]) window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'manuscript' }); window.wrizoFlushNow(); return null; })()`); await sleep(2500); await ready();
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000); await sleep(1300); await ev("document.querySelector('.forward-only-editor').focus(); null"); };
    const look = async (word) => { await key('f', 'KeyF', 70, 2); await soft("!!document.querySelector('[data-search-q]')"); await ev("(() => { const f = document.querySelector('[data-search-q]'); f.focus(); f.select(); return null; })()"); await app.cdp('Input.insertText', { text: word }); await sleep(700);
      return ev("({ rows: document.querySelectorAll('[data-search-hit]').length, lit: [...CSS.highlights.entries()].filter(([k]) => k.startsWith('wz-search')).reduce((n, [, v]) => n + v.size, 0) })"); };
    const shut = async () => { await key('Escape', 'Escape', 27); await sleep(400); };
    const said = () => ev("(() => { window.wrizoFlushNow?.(); return window.wrizoPublish?.read('sq-c')?.parts?.[0]?.md ?? document.querySelector('.forward-only-editor').innerText; })()");

    await go('sq-c');
    const one = await look("don't"); ok('SQ1 a straight quote finds the curled ones on her Page and lights each', one.rows === 2 && one.lit >= 2, one);
    const two = await look('"I don\'t'); ok('SQ2 a speech with its opening mark, typed straight, is found', two.rows === 1, two);
    const know = await look('know'), asked = await look('ask');
    ok('SQ6 a word with no quote finds what it did', know.rows === 1 && asked.rows === 2, { know, asked });
    await shut(); await go('sq-s');
    const back = await look('don\u2019t'); ok('SQ3 a curled mark finds her straight one', back.rows === 1, back); await shut();

    await key('k', 'KeyK', 75, 2); await soft("!!document.querySelector('[data-find-q]')"); await app.cdp('Input.insertText', { text: "don't know" }); await sleep(500);
    const row = await ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.querySelector('.wz-find-label').textContent)"); await key('Enter', 'Enter', 13); const there = await soft("location.hash.startsWith('#/page/sq-c')", 5000);
    ok('SQ4 Find or Do finds it in her work, in her own words, and Enter goes there', row.length >= 1 && row[0].includes('I don\u2019t know') && there, { row, at: await ev('location.hash') });
    await sleep(1200); await key('Escape', 'Escape', 27); await go('sq-c');

    await key('h', 'KeyH', 72, 2); await soft("!!document.querySelector('[data-search-q]')"); await ev("(() => { const f = document.querySelector('[data-search-q]'); f.focus(); f.select(); return null; })()"); await app.cdp('Input.insertText', { text: "don't" }); await sleep(600);
    await ev("(() => { const t = document.querySelector('[data-replace-toggle]'); if (t && t.getAttribute('aria-expanded') === 'false') t.click(); return null; })()"); await sleep(300);
    const into = await ev("(() => { const f = document.querySelector('[data-replace-with]'); f?.focus(); f?.select(); return !!f; })()"); if (into) await app.cdp('Input.insertText', { text: 'do not' }); await sleep(500);
    await ev("document.querySelector('[data-replace-all]')?.click(); null"); await sleep(2700); const after = await said();
    await ev("document.querySelector('[data-replace-undo]')?.click(); null"); await sleep(2700); const undone = await said();
    ok('SQ5 Replace All takes them all, a capital kept, and nothing else; one Undo gives them back', after.includes('\u201cI do not know,\u201d') && after.includes('Do not ask him.\u201d') && after.includes('didn\u2019t say') && undone.trim() === CURLED, { after, undone });
  });
} catch (e) { ok('the run ended before its end', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(!fails && count === EXPECTED ? `\nSEARCH-QUOTES-DEC26 VERIFY: PASS (${count} checks)` : `\nSEARCH-QUOTES-DEC26 VERIFY: FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
