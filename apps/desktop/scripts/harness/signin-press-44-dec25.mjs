// HER THUMB ON SIGN IN (TRUST; Fable, Dec 25, 3:16 pm, on MOBILE-B's find 9: "Your 9 is TRUST's: 16 px is too small for a thumb." On a phone the box's "← back" and "Forgot your password?" were
// 16 px tall.) Under 600 px every link button of the front door's box is pressable across 44 px or more, tall and wide, and no two share a point. Read live at 390 x 844, signed out, in Arbor, Machina
// and Flux. The press area is MEASURED: from the link's middle, how many pixels still land on that link (document.elementFromPoint).
//
//   S1  Sign In: every link is 44 px tall and wide or more, and Sign In's own button is still its own
//   S2  Sign In: a press at the top edge of Forgot's area opens Forgot
//   S3  Forgot: "← back" is 44 px or more; a press at its bottom edge goes back to Sign In
//   S4  Create Account (the box offers it here): "← back" is 44 px or more
//   S5  a short window (her keyboard up, 390 x 430): the email, the password and Sign In can still be reached
//   S6  at 600 px nothing changes: the links keep their height (under 30 px)
//
// Run (the Actions harness, or a box turn):  node apps/desktop/scripts/harness/signin-press-44-dec25.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ANON: '1', WS_INTAKE: '0' });
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'signin-press-44-dec25');
fs.mkdirSync(FRAMES, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

const DOORS = {
  plateau: '.arbor2-front-doors .arbor2-door',
  machina: '.wz-arrival-doors:not(.wz-arrival-doors-ghost) button',
  flux: '.wz-flux5 [data-flux-door]',
};
const BOX = (face) => `.wz-arrival .wz-popout[data-popout="${face}"]`;
// every link button she can see in the box, and how far its press reaches from its middle
const LINKS = (face) => `(() => { const own = (b, h) => !!h && (h === b || b.contains(h));
  return [...document.querySelectorAll(${J(`${BOX(face)} button.wz-link`)})].filter((b) => b.getBoundingClientRect().width > 2).map((b) => { b.scrollIntoView({ block: 'nearest' });
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const mid = own(b, document.elementFromPoint(x, y));
    let up = 0, down = 0, left = 0, right = 0;
    if (mid) { while (up < 60 && own(b, document.elementFromPoint(x, y - up - 1))) up++; while (down < 60 && own(b, document.elementFromPoint(x, y + down + 1))) down++;
      while (left < 200 && own(b, document.elementFromPoint(x - left - 1, y))) left++; while (right < 200 && own(b, document.elementFromPoint(x + right + 1, y))) right++; }
    return { cls: b.className.replace('wz-link ', ''), word: (b.textContent || '').trim(), mid, up, down, tall: mid ? up + down + 1 : 0, wide: mid ? left + right + 1 : 0, x, y, box: Math.round(r.height) }; }); })()`;
const OWN = (sel) => `(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); })()`;
const big = (list) => list.length > 0 && list.every((l) => l.mid && l.tall >= 44 && l.wide >= 44);

for (const theme of Object.keys(DOORS)) {
  const tag = `[${theme}]`;
  const doors = `[...document.querySelectorAll(${J(DOORS[theme])})].filter((b) => b.getBoundingClientRect().width > 2 && getComputedStyle(b).visibility !== 'hidden')`;
  try {
    await withHarness(async (app) => {
      const pressAt = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
      const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${theme}-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
      const shows = (face) => waitSoft(app, `!!document.querySelector(${J(BOX(face))})`, { label: face, timeout: 10000 });
      const signIn = async (w, h) => {
        await app.emulateDpr(1, w, h);
        await app.goto('/');
        await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
        await app.reload();
        await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
        await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
        await app.reload();
        await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 30000 });
        await waitSoft(app, `(() => { const bs = ${doors}; return bs.length >= 2 && !bs.some((b) => b.disabled || b.hasAttribute('data-wait')); })()`, { label: 'the doors', timeout: 30000 });
        await sleep(1200);
        const p = await app.evalJs(`(() => { const b = ${doors}[1]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
        if (p) await pressAt(p.x, p.y);
        const there = await shows('signin'); await sleep(900);
        return there;
      };

      const there = await signIn(390, 844);
      const s1 = there ? await app.evalJs(LINKS('signin')) : [];
      await shot('390-signin');
      const submit = there && await app.evalJs(OWN(`${BOX('signin')} button[type="submit"]`));
      console.log(`SIGNIN-PRESS ${tag} ` + J(s1.map((l) => ({ word: l.word, tall: l.tall, wide: l.wide }))));
      ok(`S1 ${tag} 390: Sign In: every link is 44 px tall and wide or more, and Sign In's own button is still its own`, there && s1.length >= 2 && big(s1) && submit, { s1, submit });

      const fg = s1.find((l) => l.cls.includes('wz-popout-forgot'));
      if (fg) await pressAt(fg.x, fg.y - fg.up + 1);
      const onForgot = !!fg && await shows('forgot');
      ok(`S2 ${tag} 390: a press at the top edge of Forgot's area opens Forgot`, onForgot && fg.tall >= 44, { fg, onForgot });
      await sleep(700);
      const s3 = onForgot ? await app.evalJs(LINKS('forgot')) : [];
      await shot('390-forgot');
      const back = s3.find((l) => l.cls.includes('wz-popout-back'));
      if (back) await pressAt(back.x, back.y + back.down - 1);
      const returned = !!back && await shows('signin');
      ok(`S3 ${tag} 390: Forgot's "← back" is 44 px or more, and a press at its bottom edge goes back to Sign In`, big(s3) && returned, { s3, returned });
      await sleep(700);

      const sw = (returned ? await app.evalJs(LINKS('signin')) : []).find((l) => l.cls.includes('wz-popout-switch'));
      if (sw) await pressAt(sw.x, sw.y);
      const onAccount = !!sw && await shows('account'); await sleep(900);
      const s4 = onAccount ? await app.evalJs(LINKS('account')) : [];
      await shot('390-account');
      ok(`S4 ${tag} 390: Create Account: "← back" is 44 px or more`, onAccount && big(s4), { sw, s4 });

      const again = await signIn(390, 844);
      await app.emulateDpr(1, 390, 430); await sleep(900);
      const reach = again ? [await app.evalJs(OWN(`${BOX('signin')} input[type="email"]`)), await app.evalJs(OWN(`${BOX('signin')} input[type="password"]`)), await app.evalJs(OWN(`${BOX('signin')} button[type="submit"]`))] : [];
      await shot('390x430-signin');
      ok(`S5 ${tag} 390 x 430 (her keyboard up): the email, the password and Sign In can still be reached`, reach.length === 3 && reach.every(Boolean), reach);

      const wide = await signIn(600, 800);
      const s6 = wide ? await app.evalJs(LINKS('signin')) : [];
      ok(`S6 ${tag} 600: nothing changes: the links keep their height (under 30 px)`, s6.length >= 2 && s6.every((l) => l.box < 30), s6.map((l) => ({ word: l.word, box: l.box })));
    }, { label: `signin-press ${theme}` });
  } catch (e) {
    ok(`RUN ${tag}`, false, String(e && e.message ? e.message : e).slice(0, 300));
  }
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log('');
console.log(failed ? `SIGNIN-PRESS-44-DEC25 VERIFY: FAIL - ${failed}/${checks.length} failed` : `SIGNIN-PRESS-44-DEC25 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
