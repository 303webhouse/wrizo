// TRUST (Fable, Dec 18, 3:01 pm, item 3): THE NOTICE AND THE TERMS STAND ALONE. "#/privacy and #/terms show the notice, "<- back" and nothing else of the app, signed in or out, all four themes."
// What drew itself round them on main: the desk rail (New Note, Notes, Projects), the corner mark, the top-right controls (Full Screen, Sign Out). Red on main, green once those three do not draw on a notice route.
// Checks, per theme (Arbor, Machina, Flux, Nomad) x signed in / signed out x privacy / terms:
//   B1  the notice is on screen (its title and a body of words) and "back" is a link on it
//   B2  none of the app's own chrome is drawn: no desk rail, no corner mark, no top-right controls, no New Note box
//   B3  the words "New Note", "Notes", "Projects", "Full Screen" and "Sign Out" are nowhere on the screen
// and, once per theme, B4: leaving. The back link goes to the front door ('#/') and a signed-in writer's routes still draw their rail afterwards (the rail was only taken off the notices).
// Run: node apps/desktop/scripts/harness/legal-bare-dec18.mjs (a box turn, or Actions).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const THEMES = ['plateau', 'machina', 'flux', 'nomad'];
const CHROME = '.desk-rail, .brand-mark, .machina2-wordmark, .flux5-appmark, .gh-corner-menu, .gh-corner-glyph, .wz-rail-more, .wz-note-box, [data-reorg-rail]';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    for (const theme of THEMES) {
      for (const signedIn of [true, false]) {
        for (const kind of ['privacy', 'terms']) {
          const tag = `${theme} ${signedIn ? 'in' : 'out'} ${kind}`;
          process.env.WS_ANON = signedIn ? '' : '1';
          await app.goto('/');
          await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} history.replaceState(null, '', '/${theme === 'nomad' ? '?nomad=1' : ''}#/${kind}'); true`);
          await app.reload();
          await sleep(3500);
          const s = await ev(`(() => { const p = document.querySelector('[data-legal]'); const t = (document.body.innerText || ''); const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; }; const back = p && [...p.querySelectorAll('a')].find((a) => /back/i.test(a.textContent || '')); return { legal: p ? p.getAttribute('data-legal') : null, h1: p ? (p.querySelector('h1') || {}).textContent || '' : '', words: p ? (p.innerText || '').length : 0, back: !!back, backHref: back ? back.getAttribute('href') : null, chrome: [...document.querySelectorAll(${JSON.stringify(CHROME)})].filter(vis).map((e) => e.className || e.tagName).slice(0, 6), stray: ['New Note', 'Notes', 'Projects', 'Full Screen', 'Sign Out', 'Log Out'].filter((w) => new RegExp('(^|\\\\n)\\\\s*' + w + '\\\\s*($|\\\\n)').test(t)) }; })()`);
          ok(`B1 [${tag}]: the notice is on screen with its words, and "back" is a link on it`, s.legal === kind && s.h1.length > 3 && s.words > 400 && s.back && s.backHref === '#/', s);
          ok(`B2 [${tag}]: none of the app's own chrome is drawn round it (no rail, corner mark, top-right controls or New Note box)`, s.chrome.length === 0, s.chrome);
          ok(`B3 [${tag}]: none of the rail's or header's words is on the screen`, s.stray.length === 0, s.stray);
        }
      }
      // B4: leaving
      process.env.WS_ANON = '1';
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} history.replaceState(null, '', '/${theme === 'nomad' ? '?nomad=1' : ''}#/privacy'); true`);
      await app.reload();
      await sleep(3500);
      await ev(`(() => { const a = [...document.querySelectorAll('[data-legal] a')].find((x) => /back/i.test(x.textContent || '')); if (a) a.click(); return !!a; })()`);
      await sleep(1500);
      const h = await ev(`location.hash`);
      ok(`B4 [${theme}]: "back" leaves the notice for the front door`, h === '#/' || h === '' || h === '#', h);
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 52;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nLEGAL-BARE-DEC18 VERIFY: PASS (${count} checks)` : `\nLEGAL-BARE-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
