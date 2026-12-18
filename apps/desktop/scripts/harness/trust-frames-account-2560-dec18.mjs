// TRUST: FRAMES OF THE ACCOUNT SCREENS AT 2560 x 1250 (Fable, Dec 18, 12:10 pm: "Still yours: the privacy notice and sign-up at 2560"). A camera, not a check of the app. Signed out (WS_ANON), four themes, day and night:
//   privacy-*  the privacy notice (#/privacy)      terms-*  the terms (#/terms)
//   doors-*    the front door, signed out          create-*  the create-account face, and signin-* the sign-in face
// Run: node apps/desktop/scripts/harness/trust-frames-account-2560-dec18.mjs (Actions; not for a train).
Object.assign(process.env, { WS_ANON: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-account-2560-dec18-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 2560, 1250);
    const room = (theme, label) => ev(theme === 'flux' ? `window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${label}' }); true` : `document.documentElement.setAttribute('data-room', '${label}'); true`);
    const press = (re) => ev(`(() => { const b = [...document.querySelectorAll('button, a')].find((x) => ${re}.test((x.textContent || '').trim())); if (b) { b.click(); return (b.textContent || '').trim(); } return null; })()`);
    for (const [theme, name] of THEMES) {
      for (const [label, read] of ROOMS) {
        const tag = `${name}-${label}`;
        const boot = async (hash) => {
          await app.goto('/');
          await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} history.replaceState(null, '', '/${theme === 'nomad' ? '?nomad=1' : ''}${hash}'); true`);
          await app.reload();
          await sleep(3500);
          await room(theme, read);
          await app.mouseMove(2500, 1200);
          await sleep(1200);
        };
        await boot('#/privacy');
        const p = await ev(`(document.body.innerText || '').length`);
        await shot(`privacy-${tag}.png`);
        ok(`[${tag}] the privacy notice is on screen`, p > 400, p);
        await boot('#/terms');
        const t = await ev(`(document.body.innerText || '').length`);
        await shot(`terms-${tag}.png`);
        ok(`[${tag}] the terms are on screen`, t > 400, t);
        await boot('#/');
        const d = await ev(`(document.body.innerText || '').trim().slice(0, 80)`);
        await shot(`doors-${tag}.png`);
        ok(`[${tag}] the signed-out front door is on screen`, !!d, d);
        // the door's two words are New and Continue; Continue opens the sign-in face, and the create-account face is reached from there
        await press('/^Continue$/i');
        await sleep(1500);
        await app.mouseMove(2500, 1200);
        await shot(`signin-${tag}.png`);
        const c = await press('/create|sign up|register/i');
        await sleep(1500);
        await app.mouseMove(2500, 1200);
        await shot(`create-${tag}.png`);
        const form = await ev(`document.querySelectorAll('form input').length`);
        ok(`[${tag}] the create-account face is on screen`, !!c && form >= 2, { c, form });
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 32;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTRUST-FRAMES-ACCOUNT-2560-DEC18 VERIFY: PASS (${count} checks)` : `\nTRUST-FRAMES-ACCOUNT-2560-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
