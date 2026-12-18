// TRUST: FRAMES OF THE NOTICE AND THE TERMS AFTER THE MEND, 2560 x 1250 then 1366 x 768 (Fable, Dec 18, 3:01 pm: the legal pages stand alone). A camera, not a check of the app (legal-bare-dec18.mjs is the check).
// privacy-<in|out>-<theme>-<day|night>-<w>.png and terms-..., four themes, signed in and out, at both widths. Run on Actions; not for a train.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const SIZES = [[2560, 1250], [1366, 768]];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-legal-2560-dec18-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(FRAMES, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    const room = (theme, label) => ev(theme === 'flux' ? `window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${label}' }); true` : `document.documentElement.setAttribute('data-room', '${label}'); true`);
    for (const [w, h] of SIZES) {
      await app.emulateDpr(1, w, h);
      for (const [theme, name] of THEMES) {
        for (const [label, read] of ROOMS) {
          for (const signedIn of [false, true]) {
            for (const kind of ['privacy', 'terms']) {
              const tag = `${kind}-${signedIn ? 'in' : 'out'}-${name}-${label}-${w}`;
              process.env.WS_ANON = signedIn ? '' : '1';
              await app.goto('/');
              await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} history.replaceState(null, '', '/${theme === 'nomad' ? '?nomad=1' : ''}#/${kind}'); true`);
              await app.reload();
              await sleep(3000);
              await room(theme, read);
              await app.mouseMove(w - 60, h - 50);
              await sleep(900);
              const n = await ev(`(document.querySelector('[data-legal]') || document.body).innerText.length`);
              await shot(`${tag}.png`);
              ok(`[${tag}] the ${kind} page is on screen`, n > 400, n);
            }
          }
        }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 64;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTRUST-FRAMES-LEGAL-2560-DEC18 VERIFY: PASS (${count} checks)` : `\nTRUST-FRAMES-LEGAL-2560-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
