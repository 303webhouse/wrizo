// walk-settings-dec23.mjs - SETTINGS AS ONE COLUMN OF ROWS IN GROUPS (VISUAL-B; Fable, Dec 23: the walk's row 9, then 1:57 pm). In Machina (night and day), Arbor, Flux and Nomad, at 2560 x 1250:
//   S1  every door is one fill the width of the column, its words at the left, no line and no underline (they wore four shapes); in Arbor its corners are square, as every other fill in its menus is (Fable, 2:19 pm)
//   S2  the groups, by name and in this order, air between: the look of things; what she lets happen; the two folds; her writing and account; the two legal pages; Sign Out; Delete My Account, alone
//   S3  a fold's mark stands at the right end of its row
//   S4  a setting's own name is in fuller ink than the small print under it
// Verdict: `WALK-SETTINGS-DEC23 VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const PARKED = process.env.HARNESS_PARKED === '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
// what names each row, in the groups' order; a row a signed-in stand-in does not have (Send This to Wrizo, the staff list, the totals, the Alpha switch) is not asked for
// PARKED (Fable, Dec 24, L115: Settings gained one switch, the offer of a Card's name as she types). The line as it stood, verbatim:
//> const GROUPS = [['turnSound', 'fade', 'railNames'], ['askDelete', 'noAi'], ['defaults', 'session'], ['fullScreen', 'download'], ['privacy', 'terms'], ['signOut'], ['delete']];
// SUPERSEDED (MOBILE-B, Dec 25: piece O, the rail's foot: one row, one switch, no box; three headings and Your Account). The line as it stood, verbatim:
//> const GROUPS = [['turnSound', 'fade', 'offerNames', 'railNames'], ['askDelete', 'noAi'], ['defaults', 'session'], ['fullScreen', 'download'], ['privacy', 'terms'], ['signOut'], ['delete']];
// SUCCESSOR (Dec 26, Fable l124-fable-1: Writing gained one switch, the Section Questions). As it stood, verbatim:
//> const GROUPS = [['fade', 'railNames', 'turnSound', 'offerNames', 'noErasing', 'askDelete'], ['noAi'], ['defaults', 'session', 'fullScreen'], ['download', 'privacy', 'terms', 'signOut', 'delete']];
// SUPERSEDED (Fable, Dec 31: Goal and Timer is the first row of Settings). The line as it stood, verbatim:
//> const GROUPS = [['fade', 'railNames', 'turnSound', 'offerNames', 'sectionQuestions', 'noErasing', 'askDelete'], ['noAi'], ['defaults', 'session', 'fullScreen'], ['download', 'privacy', 'terms', 'signOut', 'delete']];
const GROUPS = [['session', 'fade', 'railNames', 'turnSound', 'offerNames', 'sectionQuestions', 'noErasing', 'askDelete'], ['noAi'], ['defaults', 'fullScreen'], ['download', 'privacy', 'terms', 'signOut', 'delete']];

const READ = `(() => {
  const nums = (c) => { const m = (c.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); return /^color\\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0] || 0, m[1] || 0, m[2] || 0, m[3] ?? 1]; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const contrast = (a, b) => { const p = lum(a), q = lum(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); };
  const body = document.querySelector('.wz-cascade-panel[data-category="settings"] .wz-cascade-panel-body'); if (!body) return null;
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).display !== 'none'; };
  // PARKED (Fable, Dec 24, L115: Settings gained one switch, the offer of a Card's name as she types). The line as it stood, verbatim:
  //> const named = (e) => e.matches('[data-turn-sound-option], .wz-cascade-turnsound .wz-cascade-switch, [data-switch="turnSound"]') ? 'turnSound' : e.matches('[data-fade-menus]') ? 'fade' : e.matches('[data-rail-names-switch]') ? 'railNames' : e.matches('[data-no-ai]') ? 'noAi'
  const named = (e) => e.matches('[data-turn-sound-option], .wz-cascade-turnsound .wz-cascade-switch, [data-switch="turnSound"]') ? 'turnSound' : e.matches('[data-fade-menus]') ? 'fade' : e.matches('[data-rail-names-switch]') ? 'railNames' : e.matches('[data-no-ai]') ? 'noAi' : e.matches('[data-offer-names]') ? 'offerNames'
    : e.matches('[data-defaults-fold]') ? 'defaults' : e.matches('.wz-reorg-session-fold') ? 'session' : e.matches('.wz-fullscreen-toggle') ? 'fullScreen' : e.matches('[data-download-everything]') ? 'download' : e.matches('a[href="#/privacy"]') ? 'privacy' : e.matches('a[href="#/terms"]') ? 'terms'
    // SUCCESSOR (Dec 26: the Section Questions switch is not the ask before a delete). As it stood, verbatim:
    //> : e.matches('[data-delete-open]') ? 'delete' : e.matches('button.wz-cascade-action:not([data-cast-option]):not([data-support-copy])') && /sign out|log out/i.test(e.textContent || '') ? 'signOut' : e.matches('[data-no-erasing]') ? 'noErasing' : e.matches('.wz-cascade-switch[role="switch"]:not([data-share-doors]):not([data-totals-out])') ? 'askDelete' : null;
    : e.matches('[data-delete-open]') ? 'delete' : e.matches('button.wz-cascade-action:not([data-cast-option]):not([data-support-copy])') && /sign out|log out/i.test(e.textContent || '') ? 'signOut' : e.matches('[data-no-erasing]') ? 'noErasing' : e.matches('[data-section-questions]') ? 'sectionQuestions' : e.matches('.wz-cascade-switch[role="switch"]:not([data-share-doors]):not([data-totals-out])') ? 'askDelete' : null;
  const groups = [[]], seen = new Set();
  for (const e of body.querySelectorAll('*')) { if (e.matches('.wz-settings-gap, .wz-set-head, .wz-set-foot')) { if (groups[groups.length - 1].length) groups.push([]); continue; } const n = shown(e) ? named(e) : null; if (n && !seen.has(n)) { seen.add(n); groups[groups.length - 1].push(n); } }
  const column = body.getBoundingClientRect().width - parseFloat(getComputedStyle(body).paddingLeft) - parseFloat(getComputedStyle(body).paddingRight);
  const doors = [...body.querySelectorAll('.wz-fullscreen-toggle, [data-download-everything], a[href="#/privacy"], a[href="#/terms"], [data-delete-open], .wz-reorg-session-fold, button.wz-cascade-action:not([data-cast-option]):not([data-turn-sound-option])')].filter(shown).map((e) => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(e); const words = [...g.getClientRects()].filter((q) => q.width > 0);
    return { who: named(e) || e.textContent.trim().slice(0, 20), width: Math.round(100 * r.width / column), left: words.length ? Math.round(Math.min(...words.map((q) => q.left)) - r.left) : -1, line: ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && nums(s['border' + k + 'Color'])[3] > .08), fill: nums(s.backgroundColor)[3] > .03, underline: s.textDecorationLine.includes('underline'), corner: parseFloat(s.borderTopLeftRadius) || 0 };
  });
  const folds = [...body.querySelectorAll('.wz-reorg-session-fold')].filter(shown).map((e) => { const s = getComputedStyle(e), span = e.querySelector('span'); return { spread: s.justifyContent, room: Math.round(e.getBoundingClientRect().right - span.getBoundingClientRect().right), mark: getComputedStyle(e, '::after').content }; });
  let b = null; for (let x = body; x; x = x.parentElement) { const c = nums(getComputedStyle(x).backgroundColor); if (c[3] >= .97) { b = c; break; } }
  const name = body.querySelector('[data-no-ai] > span'), note = [...body.querySelectorAll('.wz-cascade-download-note')].find((e) => shown(e) && (e.textContent || '').trim().length > 30);
  return { groups, doors, folds, name: name && b ? Math.round(100 * contrast(nums(getComputedStyle(name).color), b)) / 100 : null, note: note && b ? Math.round(100 * contrast(nums(getComputedStyle(note).color), b)) / 100 : null };
})()`;

if (PARKED) {
  console.log('WALK-SETTINGS-DEC23 PARKED: PASS (0 records)');
} else {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const run = async (theme, tone) => {
      const o = { tag: `${theme} ${tone === 'dark' ? 'night' : 'day'}` };
      await app.emulateDpr(1, 2560, 1250); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: tone, fade: 'on' }))}); if (${J(theme)} === 'nomad') { localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); } true`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
      await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); window.wrizoCreateJournalPage(${J({ id: 'ws-1', text: 'The guild met on Tuesdays.', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoFlushNow(); true`);
      await sleep(300);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/ws-1'); null");
      await app.reload();
      await soft("!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000);
      await soft("!!document.querySelector('.forward-only-editor')");
      await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
      await sleep(1200);
      o.theme = await ev("document.documentElement.getAttribute('data-theme')");
      await ev("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')?.click(); true"); await sleep(1100);
      o.read = await ev(READ);
      return o;
    };
    const S = [];
    for (const [theme, tone] of [['machina', 'dark'], ['machina', 'light'], ['plateau', 'light'], ['flux', 'dark'], ['nomad', 'dark']]) S.push(await run(theme, tone));
    const all = (f) => S.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => [s.tag, f(s)]));
    const inOrder = (got) => { const want = GROUPS.map((g) => g.filter((n) => got.flat().includes(n))).filter((g) => g.length); return J(got.filter((g) => g.length)) === J(want) && ['fade', 'noAi', 'defaults', 'fullScreen', 'download', 'privacy', 'terms', 'delete'].every((n) => got.flat().includes(n)); };
    ok('S0 the screens under test: the theme asked for, Settings open, in all five passes', all((s) => s.theme === s.tag.split(' ')[0] && !!s.read), say((s) => s.theme));
    // SUPERSEDED (MOBILE-B, Dec 25: piece O, the rail's foot: one row, one switch, no box; three headings and Your Account). The line as it stood, verbatim:
    //>ok('S1 every door is a fill the width of the column, its words at the left, no line, no underline', all((s) => s.read.doors.length >= 7 && s.read.doors.every((d) => d.width >= 96 && d.left >= 0 && d.left <= 24 && d.fill && !d.line && !d.underline)), say((s) => s.read.doors.filter((d) => !(d.width >= 96 && d.left >= 0 && d.left <= 24 && d.fill && !d.line && !d.underline))));
    ok('S1 [successor] every door is one plain row the width of the column, its words at the left: no box, no line, no underline', all((s) => s.read.doors.length >= 7 && s.read.doors.every((d) => d.width >= 96 && d.left >= 0 && d.left <= 24 && !d.fill && !d.line && !d.underline)), say((s) => s.read.doors.filter((d) => !(d.width >= 96 && d.left >= 0 && d.left <= 24 && !d.fill && !d.line && !d.underline))));
    ok("S1b in Arbor every one of them is square", S.filter((s) => s.theme === 'plateau').length === 1 && all((s) => s.theme !== 'plateau' || s.read.doors.every((d) => d.corner <= 0.5)), say((s) => s.theme === 'plateau' ? s.read.doors.map((d) => d.corner) : 'n/a'));
    ok("S2 the rows stand in Fable's groups, by name and in order, Delete My Account alone and last", all((s) => inOrder(s.read.groups)), say((s) => s.read.groups));
    ok("S3 a fold's mark stands at the right end of its row", all((s) => s.read.folds.length >= 1 && s.read.folds.every((f) => f.spread === 'space-between' && f.room >= 14 && f.mark !== 'none') && s.read.folds.some((f) => f.room > 60)), say((s) => s.read.folds));
    ok("S4 a setting's name is in fuller ink than the small print under it", all((s) => s.read.name > s.read.note && s.read.note >= 3), say((s) => [s.read.name, s.read.note]));
  });

  for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
  const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
  console.log(failed ? `WALK-SETTINGS-DEC23 VERIFY: FAIL (${failed} of ${checks.length})` : `WALK-SETTINGS-DEC23 VERIFY: PASS (${checks.length} checks)`);
  process.exitCode = failed ? 1 : 0;
}
