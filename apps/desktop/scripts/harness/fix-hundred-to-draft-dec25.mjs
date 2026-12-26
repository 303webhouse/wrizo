// AT THE HUNDREDTH WORD THE PAGE GOES OVER INTO DRAFT (FIX; VISUAL-B's walk, 6; Fable, Dec 25, 5:31: "her caret where it is and no key stopped, and the menus are there
// the moment she lifts her hand").
//   H1  before the hundredth word she is in Free Write, the menus shut behind the veil
//   H2  at the hundredth word the Page is in Draft
//   H3  every key she typed is on the Page, in order, none lost
//   H4  her caret is in the Page, at the end of her words: the next word lands there with no press of hers
//   H5  the veil is gone
// Machina, Arbor, Flux, signed out. Run: node scripts/harness/fix-hundred-to-draft-dec25.mjs
Object.assign(process.env, { WS_ANON: '1', WS_INTAKE: '0', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const words = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => `w${a + i}`).join(' ');
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    for (const theme of ['machina', 'plateau', 'flux']) {
      await app.goto('/');
      await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-splash-hold', '50'); null`);
      await app.reload();
      // Flux has its own first screen before the doors ([ ENTER ])
      await app.waitFor("!!document.querySelector('.wz-arrival-write') || [...document.querySelectorAll('button')].some((b) => /ENTER/.test(b.textContent))", { label: `first screen ${theme}`, timeout: 30000 });
      await js("(() => { if (!document.querySelector('.wz-arrival-write')) [...document.querySelectorAll('button')].find((b) => /ENTER/.test(b.textContent))?.click(); })(); null");
      await app.waitFor("!!document.querySelector('.wz-arrival-write') && !document.querySelector('.wz-arrival-write').disabled", { label: `arrival ${theme}`, timeout: 30000 });
      await app.emulateDpr(1, 1400, 900);
      await sleep(600);
      await js("document.querySelector('.wz-arrival-write').click(); null");
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.hb1-gate-banner')", { label: `gate ${theme}`, timeout: 30000 });
      await sleep(600);
      await js("document.querySelector('.forward-only-editor').focus(); null");
      const stage = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo-mode-page-')).map((k) => localStorage.getItem(k)).join(',')");
      const veil = () => js("document.querySelectorAll('[data-veiled=\"true\"]').length");

      await app.typeKeys(words(1, 99) + ' ');
      await sleep(500);
      const before = { stage: await stage(), veil: await veil() };
      ok(`H1 [${theme}] at 99 words: Free Write, the menus behind the veil`, !/drafting/.test(before.stage) && before.veil > 0, before);

      // on through the hundredth word and past it, as fast as keys come
      await app.typeKeys(words(100, 130));
      await sleep(1200);
      const after = await stage();
      ok(`H2 [${theme}] at the hundredth word the Page is in Draft`, /drafting/.test(after), after);
      await app.typeKeys(' and on');
      await sleep(500);
      const got = await js("(() => { window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt && (e.text || '').replace(/\\s+/g, ' ').trim().startsWith('w1 ')); return es.map((e) => e.text); })()");
      const want = `${words(1, 130)} and on`;
      ok(`H3 [${theme}] every key is on the Page, in order`, got.length === 1 && got[0].replace(/\s+/g, ' ').trim() === want, { pages: got.length, tail: (got[0] ?? '').slice(-120), len: (got[0] ?? '').length, want: want.length, keys: got.length ? undefined : await js("Object.keys(localStorage).map((k) => k + ':' + String(localStorage.getItem(k)).slice(0, 40))") });
      const caret = await js("(() => { const ed = document.querySelector('.forward-only-editor'), s = window.getSelection(); if (!ed || !s.rangeCount) return { focus: false }; const r = document.createRange(); r.selectNodeContents(ed); r.setStart(s.focusNode, s.focusOffset); return { focus: document.activeElement === ed, after: r.toString().replace(/\\s+/g, '') }; })()");
      ok(`H4 [${theme}] her caret is in the Page, at the end of her words`, caret.focus && caret.after === '', caret);
      ok(`H5 [${theme}] the veil is gone`, (await veil()) === 0, await veil());
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 15;
console.log(!fails && count === EXPECTED ? `\nFIX-HUNDRED-TO-DRAFT VERIFY: PASS (${count} checks)` : `\nFIX-HUNDRED-TO-DRAFT VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
