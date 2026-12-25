// walk-machina-dec23.mjs - WHAT THE WALK FOUND IN MACHINA'S OWN SHEETS (VISUAL-B; Fable, Dec 23, 11:00 am: "one shape of button; a fill and no outline where a fill already makes the edge; words at 4.5 to 1").
// In Machina, night and day, at 2560 x 1250 and 1366 x 768, in the new look:
//   M1  sign-in: its links have 12 px of air where they share a line, and none is broken in two (they ran together), signed out on a device that knew her and as a first visitor
//   M2  Publish's row: every button, All and None with them, is a fill with no line, and its words are 4.5 to 1 or better (white boxes with a line by night)
//   M3  the delete question: "Trash" is 4.5 to 1 or better on its own ground (1.97 by day)
//   M4  the "Run Strip On" line wears the room's tone (a night box stood in the day room), its words 4.5, and "Turn Off" is a fill with no line
//   M5  Find, at the Front menu's foot, is a fill with no line, as its neighbours are
// Verdict: `WALK-MACHINA-DEC23 VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { pageAct } from './one-list/doors.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const PARKED = process.env.HARNESS_PARKED === '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

// in the page: colours, what is drawn, and the ground under a thing (every see-through layer laid over the first solid one)
const LIB = `window.vw = (() => {
  const nums = (c) => { const m = (c.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); return /^color\\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0] || 0, m[1] || 0, m[2] || 0, m[3] ?? 1]; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const contrast = (a, b) => { const p = lum(a), q = lum(b); return Math.round(100 * (Math.max(p, q) + .05) / (Math.min(p, q) + .05)) / 100; };
  const ground = (e) => { const layers = []; for (let x = e; x; x = x.parentElement) { const c = nums(getComputedStyle(x).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= .97) break; } let b = layers.length && layers[layers.length - 1][3] >= .97 ? layers.pop() : [255, 255, 255, 1]; for (const c of layers.reverse()) b = over(c, b); return b; };
  const shown = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const line = (e) => { const s = getComputedStyle(e), under = ground(e.parentElement); return ['Top', 'Right', 'Bottom', 'Left'].every((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && nums(s['border' + k + 'Color'])[3] > .08 && contrast(over(nums(s['border' + k + 'Color']), under), under) > 1.15); };
  const fill = (e) => { const c = nums(getComputedStyle(e).backgroundColor), under = ground(e.parentElement); return c[3] > .03 && contrast(over(c, under), under) > 1.04; };
  const ratio = (e) => { const b = ground(e); return contrast(over(nums(getComputedStyle(e).color), b), b); };
  return { shown, line, fill, ratio, light: (e) => lum(ground(e)), all: (sel) => [...document.querySelectorAll(sel)].filter(shown) };
})(); true`;

if (PARKED) {
  console.log('WALK-MACHINA-DEC23 PARKED: PASS (0 records)');
} else {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const tap = (sel, words = '') => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getBoundingClientRect().width > 0 && (!${J(words)} || new RegExp(${J(words)}, 'i').test((x.textContent || '') + ' ' + (x.getAttribute('aria-label') || ''))))[0]; if (!e) return false; e.click(); return true; })()`);
    const load = async (route, tone, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${route}'); null`);
      await app.reload();
      await soft("!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000);
      if (wait) await soft(`!!document.querySelector(${J(wait)})`);
      await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
      await sleep(1300);
      await ev(LIB);
    };
    const run = async (size, tone) => {
      const o = { tag: `${size[0]} ${tone === 'dark' ? 'night' : 'day'}` };
      await app.emulateDpr(1, size[0], size[1]); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-theme', 'machina'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: tone, fade: 'on' }))}); true`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
      await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'); W.wrizoCreateJournalPage(${J({ id: 'wm-1', text: 'The tide went out farther than anyone had seen it go.', createdAt: AT, source: 'page', origin: 'project', pageType: 'chapter' }).slice(0, -1)}, projectId: p.id, orderIndex: 0 }); W.wrizoCreateJournalPage(${J({ id: 'wm-2', text: 'The guild met on Tuesdays.', createdAt: AT, source: 'page', origin: 'project', pageType: 'chapter' }).slice(0, -1)}, projectId: p.id, orderIndex: 1 }); W.wrizoFlushNow(); return true; })()`);
      await sleep(400);

      await load('/page/wm-1', tone, '.forward-only-editor');
      o.theme = await ev("document.documentElement.getAttribute('data-theme')");
      o.room = await ev("document.documentElement.getAttribute('data-machina2-room')");
      o.strip = await ev(`(() => { const n = vw.all('.wz-mode-notice')[0]; if (!n) return null; const b = n.querySelector('button'); return { light: Math.round(vw.light(n) * 100) / 100, words: vw.ratio(n), button: !!b && vw.fill(b) && !vw.line(b), ratio: b ? vw.ratio(b) : 0 }; })()`);
      await tap('.wz-sliver-grip'); await sleep(900);
      // SUPERSEDED (MOBILE-B, Dec 25, for NOMAD's row: Fable, 1:58 am: "the Front menu's magnifier goes"). The line as it stood, verbatim:
      //> o.find = await ev(`(() => { const f = vw.all('.wz-sliver-panel button.wz-front-find')[0]; return f ? { fill: vw.fill(f), line: vw.line(f), ratio: vw.ratio(f) } : null; })()`);
      o.find = await ev(`(() => { const m = vw.all('.wz-sliver[data-open="true"] .wz-sliver-panel')[0]; return m ? { magnifier: m.querySelectorAll('button.wz-front-find').length } : null; })()`);

      await load('/page/wm-1', tone, '.forward-only-editor');
      await tap('[data-mode-key="publish"]'); await sleep(1600); await ev(LIB);
      o.pub = await ev(`(() => { const b = vw.all('.reorg-pub-btn'); return { n: b.length, filled: b.filter((x) => vw.fill(x) && !vw.line(x)).length, low: b.length ? Math.min(...b.filter((x) => !x.disabled).map(vw.ratio)) : 0 }; })()`);

      await load('/page/wm-1', tone, '.forward-only-editor');
      await tap('[data-reorg-rail] [data-category="reorg-docs"]'); await sleep(900);
      //> o.asked = await tap('.wz-cascade-panel button', 'Trash|Delete'); await sleep(900); await ev(LIB);
      o.asked = await pageAct(app, 'trash'); await sleep(900); await ev(LIB);
      o.del = await ev(`(() => { const g = vw.all('.wz-delete-go')[0]; return g ? { ratio: vw.ratio(g) } : null; })()`);

      // the signed-out front door, then its sign-in face: on the device that knew her, and as a first visitor (the links differ)
      const face = async () => {
        await load('/', tone);
        await soft("!!document.querySelector('.wz-arrival')");
        await sleep(1500);
        if (!(await ev("!!document.querySelector('.wz-popout-forgot')"))) { await tap('.wz-arrival button', 'continue|sign in'); await sleep(1200); }
        await ev(LIB);
        return ev(`(() => { const box = document.querySelector('.wz-popout'); if (!box) return null; const edge = box.getBoundingClientRect();
          const links = vw.all('.wz-popout-links button').map((e) => { const g = document.createRange(); g.selectNodeContents(e); const rs = [...g.getClientRects()].filter((r) => r.width > 0); return { l: Math.min(...rs.map((r) => r.left)), r: Math.max(...rs.map((r) => r.right)), t: Math.min(...rs.map((r) => r.top)), b: Math.max(...rs.map((r) => r.bottom)), h: Math.max(...rs.map((r) => r.height)), words: e.textContent.trim().slice(0, 12) }; });
          const gaps = []; for (let i = 0; i < links.length; i += 1) for (let j = i + 1; j < links.length; j += 1) { const p = links[i], q = links[j]; if (Math.min(p.b, q.b) - Math.max(p.t, q.t) > 2) gaps.push(Math.round(Math.max(q.l - p.r, p.l - q.r))); }
          return { n: links.length, gaps, broken: links.filter((q) => q.b - q.t > q.h * 1.5).map((q) => q.words), inside: links.every((q) => q.l >= edge.left && q.r <= edge.right + 1 && q.b <= edge.bottom + 1) }; })()`);
      };
      process.env.WS_ANON = '1';
      try {
        await ev("localStorage.removeItem('wrizo-first-run-complete'); null");
        const knew = await face();
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-theme', 'machina'); null");
        const first = await face();
        o.sign = [knew, first];
      } finally { delete process.env.WS_ANON; }
      return o;
    };

    const S = [];
    for (const size of [[2560, 1250], [1366, 768]]) for (const tone of ['dark', 'light']) S.push(await run(size, tone));
    const all = (f) => S.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => [s.tag, f(s)]));
    ok('M0 the screens under test: Machina, and the room asked for, in all four passes', all((s) => s.theme === 'machina' && s.room === (s.tag.endsWith('night') ? 'dark' : 'light')), say((s) => [s.theme, s.room]));
    ok('M1 sign-in: links that share a line have 12 px between them, none is broken in two, all inside the box, on both ways in', all((s) => s.sign.every((f) => f.n >= 2 && f.gaps.every((g) => g >= 12) && f.broken.length === 0 && f.inside)), say((s) => s.sign));
    // PARKED (EXPORT, Dec 25; Fable's way out: where the window is, Publish's two Copies stand in it, so its row holds four buttons). The line as it stood, verbatim:
    // ok("M2 Publish's row: every button a fill with no line, its words 4.5 or better", all((s) => s.pub.n >= 6 && s.pub.filled === s.pub.n && s.pub.low >= 4.5), say((s) => s.pub));
    ok("M2 Publish's row: every button a fill with no line, its words 4.5 or better", all((s) => s.pub.n >= 4 && s.pub.filled === s.pub.n && s.pub.low >= 4.5), say((s) => s.pub));
    ok('M3 the delete question: "Trash" 4.5 to 1 or better on its own ground', all((s) => s.asked && s.del.ratio >= 4.5), say((s) => s.del));
    ok("M4 the Run Strip line wears the room's tone, words 4.5, \"Turn Off\" a fill with no line", all((s) => (s.tag.endsWith('night') ? s.strip.light < .2 : s.strip.light > .6) && s.strip.words >= 4.5 && s.strip.button && s.strip.ratio >= 4.5), say((s) => s.strip));
    // SUPERSEDED (MOBILE-B, Dec 25: the button is gone). The line as it stood, verbatim:
    //>ok('M5 Find at the Front menu\'s foot: a fill with no line, 4.5', all((s) => s.find.fill && !s.find.line && s.find.ratio >= 4.5), say((s) => s.find));
    ok('M5 [successor] the Front menu is open and holds no magnifier where the Edge stands (Search is in the top row and on Ctrl + F)', all((s) => !!s.find && s.find.magnifier === 0), say((s) => s.find));
  });

  for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
  const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
  console.log(failed ? `WALK-MACHINA-DEC23 VERIFY: FAIL (${failed} of ${checks.length})` : `WALK-MACHINA-DEC23 VERIFY: PASS (${checks.length} checks)`);
  process.exitCode = failed ? 1 : 0;
}
