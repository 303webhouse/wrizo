// PARKED (POLISH, Dec 13: the button reads "Sign Out" now, Title Case): the lines below pressed it as  app.click('Sign out')  (twice).
// SIGN-IN SCREEN — screenshots for Nick's review. Authored, NOT run: it needs a box
// turn. Run with WS_ANON=1 so the double answers "signed out" (the doors then show
// Write / Open / Sign in).
//
// Batch 10's ship gate also needs the LOGOUT SHEET on screen, since that batch restyles it: logout-sheet (the first step,
// "Stay signed in" with focus on it), logout-confirm (the second step, after "Sign out anyway") and signing-out (a page whose
// header button reads "Signing out…"). They come from an AUTHED boot, with sync stubbed in the page: failing, so a page
// stays unsaved and the sheet appears; then stalled, so the button sits on "Signing out…".
//
// Captures, for dark and light, at desktop and phone size:
//   doors, signin, account, and signedout (after a sign-out: the flag set, the
//   app reloaded, the writer lands on the sign-in screen).
//
// Light: the app's own light page is `:root[data-theme='flux'][data-page='light']`.
// .wz-home sets its own warm-dark palette, so the Arrival screens may look the same
// in both; the PNGs are the evidence for that, and it is reported, not assumed.
//
// Output: the scratchpad folder below (outside the repo).
//
// Run: WS_ANON=1 WS_BOX_TURN=<token> node scripts/captures/arrival-signin-capture.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

// The doors and the sign-in screen are the SIGNED-OUT screens, so the test double must answer /auth/me "signed out": WS_ANON=1 (header). The suite launches this file with no
// WS_ANON, which left it on a signed-in boot with no doors to shoot (NOVERDICT, 2 s). Default it here; a caller's own value still wins, and the authed steps below flip it themselves.
process.env.WS_ANON ??= '1';   // (logout-flush F3 anchors on the exact text of the later assignment, so this default is written the other way)

// The PNGs are evidence and stay local: docs/evidence/ is gitignored except box-logs/ (Fable, Nov 1). The manifest beside them is a
// .log.txt (a *.log file is gitignored) recording, for every frame, the settled state and the email check.
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, '..', '..', '..', '..', 'docs', 'evidence', 'arrival-signin');
fs.mkdirSync(OUT, { recursive: true });
const manifest = [];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VIEWPORTS = [
  { name: 'desktop', dpr: 1, width: 1280, height: 800 },
  { name: 'phone', dpr: 2, width: 390, height: 844 },
];
const THEMES = [
  { name: 'dark', setup: `document.documentElement.removeAttribute('data-theme'); document.documentElement.removeAttribute('data-page'); true;` },
  { name: 'light', setup: `document.documentElement.setAttribute('data-theme','flux'); document.documentElement.setAttribute('data-page','light'); true;` },
];

// Sync, in the page: failing (so whatever is written stays unsaved), or — once __stall is set — never answering (so the
// sign-out's push is still waiting and the button sits on "Signing out…"). Installed per page: a reload clears it.
const LOGOUT_STUB = `(() => {
  const real = window.fetch.bind(window);
  window.fetch = (u, o) => {
    if (String(u).includes('/api/sync')) {
      return window.__stall ? new Promise(() => {}) : Promise.reject(new Error('offline (capture)'));
    }
    return real(u, o);
  };
  return true;
})()`;

// A diagnostic, installed for the logout phase only: log every programmatic focus() with its caller's stack, so a frame whose
// focus is NOT where the sheet put it can say who moved it. It calls the real focus() unchanged.
const FOCUS_TRACE = `(() => {
  window.__focusLog = [];
  const real = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (...a) {
    window.__focusLog.push({ t: Math.round(performance.now()), el: this.tagName + '.' + String(this.className).slice(0, 40) + '|' + (this.textContent || '').slice(0, 20),
      stack: (new Error().stack || '').split('\\n').slice(2, 7).map((s) => s.trim().slice(0, 130)) });
    return real.apply(this, a);
  };
  return true;
})()`;

const shots = [];
// The hero fades out over .8 s and the form fades in over 1 s. A shot taken inside that window shows a ghost of the
// logo behind the form — a mid-transition frame, not the settled screen. Wait for the SETTLED state, and record
// the hero's computed opacity as evidence that it is gone.
async function settle(app, screen) {
  if (screen === 'logout-sheet') {
    // SUPERSEDED by the word diet (the sheet says "changes haven't saved yet", not "...to your account yet" - arrival-signin-walk's W1 successor reads the same). Kept verbatim:
    // await app.waitFor(`/ha(ven|sn).t saved to your account yet/.test(document.querySelector('.wz-logout-sheet-body')?.textContent || '')`, { timeout: 8000, label: 'logout sheet with its sentence' });
    await app.waitFor(`/haven.t saved yet|hasn.t saved yet/.test(document.querySelector('.wz-logout-sheet-body')?.textContent || '')`, { timeout: 8000, label: 'logout sheet with its sentence' });
    try {
      await app.waitFor(`document.activeElement?.textContent === 'Stay signed in'`, { timeout: 8000, label: 'focus on "Stay signed in"' });
    } catch (e) {
      // Say what DOES hold focus: a stolen focus and a never-moved focus are different defects.
      const who = await app.evalJs(`(() => { const a = document.activeElement; return JSON.stringify({ tag: a && a.tagName, cls: a && String(a.className).slice(0, 60), text: a && (a.textContent || '').slice(0, 40), insideSheet: !!(a && a.closest && a.closest('.wz-logout-sheet')), theme: document.documentElement.getAttribute('data-theme'), page: document.documentElement.getAttribute('data-page') }); })()`);
      const trace = await app.evalJs(`JSON.stringify((window.__focusLog || []).slice(-8))`);
      throw new Error('focus is NOT on "Stay signed in"; activeElement = ' + who + ' | FOCUS TRACE (last 8 focus() calls) = ' + trace + ' | ' + e.message.slice(0, 80));
    }
    return 'sheet open (first step), focus on "Stay signed in"';
  }
  if (screen === 'logout-confirm') {
    await app.waitFor(`!!document.querySelector('.wz-logout-confirm')`, { timeout: 8000, label: 'the confirm step' });
    return 'sheet open (second step), the confirm shown';
  }
  if (screen === 'signing-out') {
    await app.waitFor(`[...document.querySelectorAll('button')].some((b) => b.textContent === 'Signing out…' && b.disabled)`, { timeout: 8000, label: 'a button reading "Signing out…"' });
    return 'a page, its sign-out button reading "Signing out…" and disabled';
  }
  if (screen === 'doors') {
    await app.waitFor(`getComputedStyle(document.querySelector('.wz-hero')).opacity === '1'`, { label: 'hero settled (doors)' });
    return 'hero opacity 1';
  }
  await app.waitFor(`getComputedStyle(document.querySelector('.wz-hero')).opacity === '0'`, { timeout: 8000, label: 'hero hidden (' + screen + ')' });
  await app.waitFor(`getComputedStyle(document.querySelector('.wz-screen')).opacity === '1'`, { timeout: 8000, label: 'form shown (' + screen + ')' });
  return 'hero opacity 0, form opacity 1';
}
async function save(app, vp, theme, screen) {
  const state = await settle(app, screen);
  // No real email may show. These screens render nothing but placeholders: every input must be EMPTY, and the visible
  // text (which excludes placeholder text) must contain no "@". A failure here stops the capture rather than commit it.
  const probe = await app.evalJs(`JSON.stringify({
    values: [...document.querySelectorAll('input')].map((i) => i.value),
    atInText: /@/.test(document.body.innerText),
  })`);
  const { values, atInText } = JSON.parse(probe);
  if (values.some((v) => v !== '') || atInText) {
    throw new Error('capture refused: ' + screen + '-' + theme + '-' + vp + ' shows a value or an "@" in its visible text: ' + probe);
  }
  const line = screen + '-' + theme + '-' + vp + ' — ' + state + ' — inputs empty (' + values.length + '), no "@" in visible text';
  console.log('  settled: ' + line); // eslint-disable-line no-console
  manifest.push(line);
  const b64 = await app.screenshot();
  const file = path.join(OUT, `${screen}-${theme}-${vp}.png`);
  fs.writeFileSync(file, Buffer.from(b64, 'base64'));
  shots.push(file);
}

await withHarness(async (app) => {
  // withHarness injects the in-page helpers (__click, __diag) ONCE, straight after connecting, and swallows a failure. If
  // the page is still loading at that moment they are lost, and the first app.click throws "__click is not defined" (seen
  // on the first box run of Batch 10; the same code passed on another tree, so it is a race, not the product). Wait for the
  // document, then inject them again — and again after each goto, which is cheap and idempotent.
  await app.waitFor(`document.readyState === 'complete'`, { label: 'document loaded' });
  await app.injectHelpers();
  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      await app.emulateDpr(vp.dpr, vp.width, vp.height);
      await app.goto('/');
      await app.injectHelpers();
      await app.evalJs(theme.setup);
      await sleep(600);

      // doors — the signed-out door with a visible Sign in
      await app.waitFor(`!!document.querySelector('.wz-arrival-doors')`, { label: 'doors' });
      await save(app, vp.name, theme.name, 'doors');

      // signin — through the visible Sign in
      // PARKED 2026-12-06 (POLISH, door-press sweep: the front doors read "Start Writing" and "Resume Writing" since piece B, L57; signed out the one sign-in door reads Resume Writing). As it stood, verbatim; live successor below:
      //   await app.click('Sign in');
      await app.click('Resume Writing');
      await app.waitFor(`!!document.querySelector('.wz-arrival input.wz-field')`, { label: 'signin' });
      await sleep(400);
      await save(app, vp.name, theme.name, 'signin');

      // account — through "Create an account"
      await app.click('New here? Create an account');
      await app.waitFor(`!!document.querySelector('.wz-arrival .wz-sub')`, { label: 'account' });
      await sleep(400);
      await save(app, vp.name, theme.name, 'account');

      // The logout sheet and "Signing out…" — an AUTHED boot (there is a session to sign out of; the double reads WS_ANON per
      // request, in this process), a page to sign out of, sync failing so one record stays unsaved.
      process.env.WS_ANON = '0';
      await app.reload();
      await app.waitFor(`!!document.querySelector('.wz-arrival')`, { label: 'authed arrival (logout phase)' });
      await app.evalJs(theme.setup); // a reload clears the theme attributes the capture sets
      await app.evalJs(LOGOUT_STUB);
      await app.evalJs(FOCUS_TRACE);
      // #13 step 12a: QuickSprint (/sprint) is deleted, and it was the last unframed writing surface: a framed page at 1280 px folds the
      // corner cluster (Sign out with it) behind its glyph. The logout phase now signs out from the Desk, which keeps the corner cluster.
      // Was: await app.goto('/sprint'); + a wait for '.forward-only-editor, textarea' ("a page to sign out of").
      await app.goto('/');
      await app.waitFor(`!!document.querySelector('.wz-arrival')`, { label: 'the Desk to sign out from' });
      // The page re-applies its caret (applyCaret, which focuses the editor) several times in the ~600 ms after it mounts. A
      // sheet opened inside that window loses its focus to the editor — the focus trace caught exactly that (the sheet took
      // focus at 426 ms, applyCaret took it back at 431 ms). A person never presses Sign out that fast, so wait for the
      // restore to go quiet: no focus() call for 800 ms. (An overlay opened AUTOMATICALLY that soon after mount, like the
      // guest claim sheet, does meet this; it has its own focus guard.)
      await sleep(300);
      await app.waitFor(`performance.now() - (window.__focusLog.length ? window.__focusLog[window.__focusLog.length - 1].t : 0) > 800`, { timeout: 8000, label: 'the page\'s caret restore to go quiet' });
      await app.evalJs(`window.wrizoCreateJournalPage({ text: 'words that have not reached the account' }); true;`);

      await app.click('Sign Out');
      await app.waitFor(`!!document.querySelector('.wz-logout-sheet')`, { timeout: 12000, label: 'the logout sheet' });
      await save(app, vp.name, theme.name, 'logout-sheet');

      // ITEM word-diet: "Sign out anyway (...)" -> "Sign out and lose ... changes" (logoutAnyway/logoutAnywayOne).
      await app.click('Sign out and lose');
      await save(app, vp.name, theme.name, 'logout-confirm');

      // Esc is "Stay signed in". Then make the push stall, press Sign out again, and shoot while the button says so.
      await app.key('Escape');
      await app.waitFor(`!document.querySelector('.wz-logout-sheet')`, { label: 'the sheet dismissed' });
      await app.evalJs(`window.__stall = true; true;`);
      await app.click('Sign Out');
      await save(app, vp.name, theme.name, 'signing-out');
      process.env.WS_ANON = '1';
      await app.goto('/');

      // signedout — the flag a sign-out leaves behind; the app opens on sign-in
      await app.evalJs(`localStorage.setItem('wz.signedOutHere', '1'); true;`);
      await app.reload();
      await app.waitFor(`!!document.querySelector('.wz-arrival input.wz-field')`, { label: 'signed-out lands on sign-in' });
      await sleep(400);
      await save(app, vp.name, theme.name, 'signedout');
      await app.evalJs(`localStorage.removeItem('wz.signedOutHere'); true;`);
      // Arrival mounted on the sign-in stage because the flag was set; clearing the flag does not move it back.
      // Reload so the next pass starts on the doors, as a fresh visit would.
      await app.reload();
    }
  }
});

// eslint-disable-next-line no-console
fs.writeFileSync(path.join(OUT, 'manifest.log.txt'), manifest.join('\n') + '\n');
console.log(`ARRIVAL-SIGNIN CAPTURE: wrote ${shots.length} screenshots to ${OUT}`);
for (const f of shots) console.log(f); // eslint-disable-line no-console
