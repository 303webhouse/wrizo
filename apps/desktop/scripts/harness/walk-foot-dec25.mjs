// THE WALK (PRESETS-B; Fable, Dec 25, 1:38 pm). In Free Write, when the pointer brought the buttons up, the Dictate microphone lay over the word count: "129 words" read as "9 words" with a picture across it
// (Arbor, at 1366 and at 2560). The mic stands clear of the count and of the bar now, with the look's own tracker and with the plain one (the look's tracker turned off). CHECK FIRST. A real pointer; an empty account.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const WORDS = 'I do not know what to write yet, so I will write about not knowing. The morning is grey and the kettle is slow. I keep opening drawers looking for something to say and finding rubber bands, a dead battery, a key that fits nothing I own. My grandmother kept every key. She said one of them would matter some day, and I laughed at her for it, and now I have her tin of them on the shelf and no door I know of. Maybe the story is the keys. Maybe it is the laughing. I do not have to decide yet.';
// every look, both sizes, the look's own tracker and the plain one; and in Arbor, whose count stands at the left, a long page too (a four-figure count is wider)
const CASES = [];
for (const [theme, name] of [['plateau', 'arbor'], ['flux', 'flux'], ['machina', 'machina']]) for (const [W, H] of [[1366, 768], [2560, 1250]]) for (const own of [true, false]) CASES.push([theme, name, W, H, own, WORDS, own ? '' : ' plain']);
for (const [W, H] of [[1366, 768], [2560, 1250]]) CASES.push(['plateau', 'arbor', W, H, true, Array(12).fill(WORDS).join(' '), ' long']);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    for (const [theme, name, W, H, own, words, say] of CASES) {
      const tag = `[${name} ${W}${say}]`;
      await app.emulateDpr(1, W, H);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${own ? '' : `localStorage.setItem('wrizo-writing-settings', ${J(JSON.stringify({ instrumentsOn: true, progress: 'words', themeTracker: false }))});`} true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 25000 });
      // a page she is free writing on
      const id = await ev(`(() => { const p = window.wrizoCreateJournalPage({ text: ${J(words)}, origin: 'loose' }); localStorage.setItem('wrizo-mode-page-' + p.id, 'journal'); window.wrizoFlushNow(); return p.id; })()`);
      await ev(`location.hash = '#/page/${id}'; true`);
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 });
      await sleep(1200);
      for (let k = 0; k < 6; k += 1) { await app.mouseMove(W / 2 + k * 14, H - 160 + k * 6); await sleep(90); }
      await sleep(1600);
      const seen = await ev(`(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
        const mic = document.querySelector('[data-dictate-button]');
        // the foot's words: the instrument's (the bar's label), and Machina's own count under its strip
        const words = [...document.querySelectorAll('.desk-frame-instrument *, .machina-run-count, .machina-run-count *, .plain-tracker *')].filter((e) => !e.children.length && e.textContent.trim() && e.getClientRects().length).map((e) => [e.textContent.trim().slice(0, 24), box(e)]);
        const bar = [...document.querySelectorAll('.desk-frame-instrument .mode-progress, .desk-frame-instrument [role="progressbar"], .plain-tracker-track')].filter((e) => e.getClientRects().length).map((e) => box(e));
        const plain = !!document.querySelector('.plain-tracker');
        const ring = mic?.querySelector('circle');
        return { mic: mic ? box(mic) : null, ring: ring ? box(ring) : null, words, bar, plain, w: innerWidth, h: innerHeight };
      })()`);
      if (!own) ok(`${tag} F0 the plain tracker is the one drawn`, seen.plain, seen);
      const over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      const m = seen.mic;
      ok(`${tag} F1 the microphone is there, inside the window`, !!m && m[0] >= 0 && m[1] >= 0 && m[2] <= seen.w && m[3] <= seen.h, seen.mic);
      // SUCCESSOR (FIX, Jan 1: the microphone is a round button in the corner now; its press area's box reaches 1 px into the bar's box, its drawn ring stands 3 px below it). The old line:
      //> ok(`${tag} F2 it lies over none of the foot's words, and not over its bar`, !!m && seen.words.length > 0 && !seen.words.some(([, b]) => over(m, b)) && !seen.bar.some((b) => over(m, b)), seen);
      ok(`${tag} F2 it lies over none of the foot's words, and what is drawn of it not over its bar`, !!m && !!seen.ring && seen.words.length > 0 && !seen.words.some(([, b]) => over(m, b)) && !seen.bar.some((b) => over(seen.ring, b)), seen);
    }
  }, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
} catch (e) { fails += 1; console.log('FAIL  the run: ' + (e?.stack || e)); }
console.log(`VERIFY: ${fails || !count ? 'FAIL' : 'PASS'} (${count - fails}/${count})`);
process.exitCode = fails || !count ? 1 : 0;
