// walk-read-dec23.mjs - WORDS THAT COULD NOT BE READ (VISUAL-B; Fable, Dec 23, 6:02 pm: rows 1 and 2 of the Arbor and Flux table, and New Project's title by day). At 2560 x 1250, by day, by night and with a light page in a dark room:
//   N1  Flux, a light page: Publish's "All", "None", the Sections count, "Export" and the sheet's own label are 4.5 to 1 or better (they read 1.05, 1.47 and paler)
//   N2  Arbor: "Trash" in the delete question is 4.5 to 1 or better on its own ground (1.6 by day)
//   N3  New Project: "What are you writing?" is 4.5 to 1 or better in Arbor, Machina and Flux, day and night (it could not be seen by day)
// Verdict: `WALK-READ-DEC23 VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { pageAct } from './one-list/doors.mjs';

Object.assign(process.env, { WS_REORG: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const PARKED = process.env.HARNESS_PARKED === '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const LIB = `window.vr = (() => {
  const nums = (c) => { const m = (c.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); return /^color\\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0] || 0, m[1] || 0, m[2] || 0, m[3] ?? 1]; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const contrast = (a, b) => { const p = lum(a), q = lum(b); return Math.round(100 * (Math.max(p, q) + .05) / (Math.min(p, q) + .05)) / 100; };
  // the ground under a word: every see-through layer over the first solid one; where a picture is the ground (no solid colour), the day is read as white and the night as black
  const ground = (e, day) => { const layers = []; for (let x = e; x; x = x.parentElement) { const c = nums(getComputedStyle(x).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= .97) break; } let b = layers.length && layers[layers.length - 1][3] >= .97 ? layers.pop() : (day ? [255, 255, 255, 1] : [0, 0, 0, 1]); for (const c of layers.reverse()) b = over(c, b); return b; };
  const faded = (e) => { let o = 1; for (let x = e; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; };
  return { ratio: (sel, day) => { const e = document.querySelector(sel); if (!e) return null; const b = ground(e, day), c = nums(getComputedStyle(e).color); return contrast(over([c[0], c[1], c[2], c[3] * faded(e)], b), b); } };
})(); true`;

if (PARKED) {
  console.log('WALK-READ-DEC23 PARKED: PASS (0 records)');
} else {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const load = async (route, room, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${route}'); null`);
      await app.reload();
      await soft("!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000);
      await soft(`!!document.querySelector(${J(wait)})`);
      await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
      await sleep(1300);
      await ev(LIB);
    };
    const run = async (theme, room, page) => {
      const o = { tag: `${theme} ${room === 'dark' ? 'night' : 'day'}, ${page} page`, theme, day: room === 'light', light: page === 'light' };
      await app.emulateDpr(1, 2560, 1250); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); true`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
      await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'); W.wrizoCreateJournalPage(${J({ id: 'rd-1', text: 'The tide went out.', createdAt: AT, source: 'page', origin: 'project', pageType: 'chapter' }).slice(0, -1)}, projectId: p.id, orderIndex: 0 }); W.wrizoCreateJournalPage(${J({ id: 'rd-2', text: 'The guild met.', createdAt: AT, source: 'page', origin: 'project', pageType: 'chapter' }).slice(0, -1)}, projectId: p.id, orderIndex: 1 }); W.wrizoFlushNow(); return true; })()`);
      await sleep(400);
      await load('/page/rd-1', room, '.forward-only-editor');
      o.got = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-page')]");
      await ev(`document.querySelector('[data-mode-key="publish"]')?.click(); true`); await sleep(1700); await ev(LIB);
      // PARKED, NOT DELETED (Fable, Dec 24): where the Export window is, one button named Export stands in the place of the row and its word. The line as it stood, verbatim:
      //>o.pub = await ev(`({ all: vr.ratio('[data-pub-all]', ${o.light}), none: vr.ratio('[data-pub-none]', ${o.light}), count: vr.ratio('[data-pub-count]', ${o.light}), label: vr.ratio('.reorg-pub-label', ${o.light}), exportWord: vr.ratio('[data-pub-exportlabel]', ${o.light}) })`);
      o.pub = await ev(`({ all: vr.ratio('[data-pub-all]', ${o.light}), none: vr.ratio('[data-pub-none]', ${o.light}), count: vr.ratio('[data-pub-count]', ${o.light}), label: vr.ratio('.reorg-pub-label', ${o.light}), exportWord: vr.ratio('[data-pub-window]', ${o.light}) ?? vr.ratio('[data-pub-exportlabel]', ${o.light}) })`);
      await load('/page/rd-1', room, '.forward-only-editor');
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-docs"]')?.click(); true`); await sleep(1000);
      //> await ev(`[...document.querySelectorAll('.wz-cascade-panel button')].find((b) => /Trash|Delete/i.test((b.getAttribute('aria-label') || '') + b.textContent) && b.getBoundingClientRect().width > 0)?.click(); true`); await sleep(900); await ev(LIB);
      await pageAct(app, 'trash'); await sleep(900); await ev(LIB);
      o.trash = await ev(`vr.ratio('.wz-delete-go', ${o.day})`);
      await load('/project/new', room, '.cp-title');
      o.title = await ev(`vr.ratio('.cp-title', ${o.day})`);
      return o;
    };
    const S = [];
    for (const [theme, room, page] of [['plateau', 'light', 'light'], ['plateau', 'dark', 'dark'], ['plateau', 'dark', 'light'], ['flux', 'light', 'light'], ['flux', 'dark', 'dark'], ['flux', 'dark', 'light'], ['machina', 'light', 'light'], ['machina', 'dark', 'dark']]) S.push(await run(theme, room, page));
    const say = (list, f) => J(list.map((s) => [s.tag, f(s)])), all = (list, f) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } });
    ok('N0 the screens under test: the theme and the page asked for, in all eight passes', all(S, (s) => s.got[0] === s.theme && s.got[1] === (s.light ? 'light' : 'dark')), say(S, (s) => s.got));
    const lit = S.filter((s) => s.theme === 'flux' && s.light);
    ok("N1 Flux, a light page: Publish's All, None, count, Export and label 4.5 to 1 or better", lit.length === 2 && all(lit, (s) => Object.values(s.pub).every((r) => r >= 4.5)), say(lit, (s) => s.pub));
    const arbor = S.filter((s) => s.theme === 'plateau');
    ok('N2 Arbor: "Trash" in the delete question 4.5 to 1 or better', all(arbor, (s) => s.trash >= 4.5), say(arbor, (s) => s.trash));
    ok('N3 New Project: the title 4.5 to 1 or better, every theme, day and night', all(S, (s) => s.title >= 4.5), say(S, (s) => s.title));
  });

  for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
  const failed = checks.filter((c) => !c.pass).length + (checks.length === 4 ? 0 : 1);
  console.log(failed ? `WALK-READ-DEC23 VERIFY: FAIL (${failed} of ${checks.length})` : `WALK-READ-DEC23 VERIFY: PASS (${checks.length} checks)`);
  process.exitCode = failed ? 1 : 0;
}
