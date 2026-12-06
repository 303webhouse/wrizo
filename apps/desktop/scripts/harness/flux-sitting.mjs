// FLUX FOR ONE SITTING (FIX D10; Nick, Dec 1; Fable's ruling of Dec 2, 12:56 pm). A newcomer may open Flux before 1,000 words for one sitting: this tab's session. The device remembers it was used.
// On a later open with under 1,000 words she is back on her earlier theme, Flux shows its count, and one plain line says "Flux opens for good at 1,000 words". Nothing is on the account.
// Real app, the live defaults, 1366 x 768. The unlock read is answered by the page-side stand-in visual-2-tiles uses (the test server has no such route); "a later open" is a reload with the tab's session emptied.
//
//   K1  before the sitting: Flux's tile is shut as before, and under the tiles stand "Try Flux for one sitting" and the line
//   K2  pressing it puts her in Flux; the device remembers, with the theme she came from
//   K3  the same sitting: a reload keeps Flux; from Machina the button takes her back
//   K4  a later open, 450 words: she is on her earlier theme; Flux is shut with "550 more words to open Flux", the line stands, no button
//   K5  a later open once she has 1,000 words: Flux is hers (she is in it), no button, no line, and a still later open with no answer from the server leaves it
//   K6  a writer who already has Flux and never took a sitting sees neither
//   K7  not a word of her page changed
//
// SUCCESSOR (FIX, Dec 5; Nick: Flux opens at 1,500 words and there is no one-sitting trial): the lines above are the retired offer. Now: no button and no line anywhere (K1, K1b); a device that took
// its sitting before the change is still put back, or keeps Flux once earned (K3-K5); K6 and K7 as before.
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/flux-sitting.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const TRY = 'Try Flux for one sitting';
const LINE = 'Flux opens for good at 1,000 words';
const UNLOCK = `(() => { const orig = window.fetch.bind(window); window.fetch = (u, i) => { if (String((u && u.url) || u).includes('/api/theme-unlock')) { const s = localStorage.getItem('vt-unlock'); if (s) return Promise.resolve(new Response(s, { status: 200, headers: { 'content-type': 'application/json' } })); } return orig(u, i); }; })();`;
//> const TH = { machina: 100, flux: 1000 };
const TH = { machina: 0, flux: 1500 };
const FEW = { wordsWritten: 450, themesOpened: {}, thresholds: TH, open: { plateau: true, machina: true, flux: false } };
//> const MANY = { wordsWritten: 1200, (as below, at 1,200)
const MANY = { wordsWritten: 1600, themesOpened: {}, thresholds: TH, open: { plateau: true, machina: true, flux: true } };

const STATE = `(() => {
  const picker = document.querySelector('.wz-theme-picker'), flux = document.querySelector('.wz-theme-card-flux'), text = picker ? picker.textContent : '';
  const button = picker && [...picker.querySelectorAll('button')].find((b) => b.textContent.trim() === ${J(TRY)});
  return { theme: document.documentElement.getAttribute('data-theme'), picker: !!picker, shut: flux ? flux.classList.contains('locked') && flux.disabled : null,
    note: flux ? (flux.querySelector('.wz-theme-note')?.textContent ?? null) : null, button: !!button, line: text.includes(${J(LINE)}), used: localStorage.getItem('wrizo-flux-sitting') };
})()`;
const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => e.source === 'page').map((e) => [e.id, e.text]).sort()";

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: UNLOCK });
  const ev = (js) => app.evalJs(js);
  const soft = async (expr) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout: 9000 }); return true; } catch { return false; } };
  const server = (s) => ev(s ? `localStorage.setItem('vt-unlock', ${J(J(s))}); null` : "localStorage.removeItem('vt-unlock'); null");
  const settle = async () => {
    await soft("!document.querySelector('.wz-splash')");
    await soft("!!document.querySelector('.forward-only-editor')");
    await sleep(1200);
    // a theme whose new page opens in Free Write has no rail there: Draft first
    await ev("(() => { const b = document.querySelector('.reorg-top [data-mode-key=\"draft\"]'); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); })()");
    await sleep(900);
  };
  const reload = async () => { await app.reload(); await settle(); };
  const later = async () => { await ev('sessionStorage.clear(); null'); await reload(); await sleep(800); };
  const picker = async () => {
    if (!(await ev("!!document.querySelector('.wz-theme-cards')"))) await ev("document.querySelector('[data-category=\"theme\"]')?.click(); true");
    await soft("!!document.querySelector('.wz-theme-cards')");
    await sleep(900);
    return ev(STATE);
  };
  //> const press = async (label) => { const hit = await ev(`(() => { const b = [...document.querySelectorAll('.wz-theme-picker button')].find((x) => x.textContent.trim() === ${J(label)}); if (!b) return false; b.click(); return true; })()`); await sleep(1500); return hit; };
  //> const pick = async (cls) => { await ev(`document.querySelector('.wz-theme-card-${cls}')?.click(); true`); await sleep(1500); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  const fresh = async (unlock, theme = 'plateau') => {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
    await server(unlock);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')");
    await ev("window.wrizoCreateJournalPage({ id: 'fs-1', origin: 'loose', source: 'page', text: 'The coat stayed on the seat.' }); localStorage.setItem('wrizo-mode-page-fs-1', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/fs-1'; true");
    await settle();
  };

  // PARKED, NOT DELETED (FIX, Dec 5; Nick: no one-sitting Flux trial, Flux opens at 1,500; Fable, 6:10 pm). The button and the line are gone from Themes; the mechanism (store/fluxSitting.ts) is kept
  // whole, and a device that took its sitting before the change is still put back, or keeps Flux once she has earned it. The old cases, verbatim, then the successors.
  //>  await fresh(null);
  //>  const before = await ev(TEXTS);
  //>  const k1 = await picker();
  //>  ok('K1 before the sitting: Flux is shut as before, and under the tiles stand "Try Flux for one sitting" and the line', k1.shut === true && k1.button === true && k1.line === true && k1.used === null, k1);

  //>  const pressed = await press(TRY);
  //>  const k2 = await ev(STATE);
  //>  ok('K2 pressing it puts her in Flux, and the device remembers it with the theme she came from', pressed && k2.theme === 'flux' && /"from":"plateau"/.test(k2.used || ''), { pressed, ...k2 });

  //>  await reload();
  //>  const kept = await ev(STATE);
  //>  await picker();
  //>  await pick('machina');
  //>  const away = await picker();
  //>  const back = await press(TRY);
  //>  const k3 = await ev(STATE);
  //>  ok('K3 the same sitting: a reload keeps Flux, and from Machina the button takes her back', kept.theme === 'flux' && away.theme === 'machina' && away.shut === true && back && k3.theme === 'flux', { kept: kept.theme, away, back, now: k3.theme });

  //>  await server(FEW);
  //>  await later();
  //>  const k4 = await picker();
  //>  ok('K4 a later open with 450 words: she is on her earlier theme; Flux is shut with its count, the line stands, no button', k4.theme === 'machina' && k4.shut === true && k4.note === '550 more words to open Flux' && k4.line === true && k4.button === false, k4);

  //>  // K5: the sitting taken, then 1,000 words reached before the next open
  //>  await fresh(null);
  //>  await picker();
  //>  await press(TRY);
  //>  await server(MANY);
  //>  await later();
  //>  await sleep(1200);
  //>  const k5 = await picker();
  //>  await server(null);
  //>  await later();
  //>  const still = await ev(STATE);
  //>  ok('K5 once she has 1,000 words Flux is hers: she is in it, with no button and no line, and a later open with no answer leaves it', k5.theme === 'flux' && k5.shut === false && k5.button === false && k5.line === false && still.theme === 'flux', { k5, still: still.theme });

  //>  await fresh(MANY);
  //>  const k6 = await picker();
  //>  ok('K6 a writer who already has Flux and never took a sitting sees neither the button nor the line', k6.shut === false && k6.button === false && k6.line === false && k6.used === null, k6);


  const gone = (k) => k.button === false && k.line === false;
  const wordFor = (k) => k.note === '1,050 more words to open Flux';

  await fresh(FEW);
  const before = await ev(TEXTS);
  const k1 = await picker();
  ok('K1 [no-trial successor] a newcomer: Flux is shut with its count, with no "Try Flux for one sitting" button and no line, and nothing is noted on the device', k1.theme === 'plateau' && k1.picker && k1.shut === true && wordFor(k1) && gone(k1) && k1.used === null, k1);
  ok('K1b [no-trial successor] the retired row is not in the panel at all', (await ev("document.querySelectorAll('.wz-flux-sitting, [data-flux-sitting]').length")) === 0 && k1.picker, k1);

  // K3-K5: a device that took its sitting before the change. Its note is written as the old button wrote it.
  const sitting = async (unlock, running) => {
    await fresh(unlock, 'flux');
    await ev(`localStorage.setItem('wrizo-flux-sitting', '{"from":"machina"}'); localStorage.setItem('wrizo-theme', 'flux'); ${running ? "sessionStorage.setItem('wrizo-flux-sitting-now', '1');" : 'sessionStorage.clear();'} null`);
    await reload();
    await sleep(1200);
  };
  await sitting(FEW, true);
  const k3 = await picker();
  ok('K3 [no-trial successor] a sitting still running at the change: she stays in Flux for that sitting, with no button and no line', k3.theme === 'flux' && k3.picker && gone(k3), k3);

  await later();
  const k4 = await picker();
  ok('K4 [no-trial successor] a later open under the count: she is back on her earlier theme; Flux is shut with its count; no button, no line', k4.theme === 'machina' && k4.shut === true && wordFor(k4) && gone(k4), k4);

  await sitting(MANY, false);
  const k5 = await picker();
  await server(null);
  await later();
  const still = await ev(STATE);
  ok('K5 [no-trial successor] once the server says Flux is hers: she is in it, with no button and no line, and a later open with no answer leaves it', k5.theme === 'flux' && k5.shut === false && gone(k5) && /"forGood":true/.test(k5.used || '') && still.theme === 'flux', { k5, still: still.theme });

  await fresh(MANY);
  const k6 = await picker();
  ok('K6 a writer who already has Flux and never took a sitting sees neither the button nor the line', k6.shut === false && k6.button === false && k6.line === false && k6.used === null, k6);

  const after = await ev(TEXTS);
  ok('K7 not a word of her page changed', J(before) === J(after) && before.length === 1, { before, after });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFLUX-SITTING VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFLUX-SITTING VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
