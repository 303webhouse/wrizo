// THE WAY IN AT A WIDE SCREEN (Fable, Dec 25; Nick, Dec 17: "I want this size screen as the baseline", 2560 x 1250). The hundred words' screen, its notice, the five themes and the account box stood at a laptop's size in the
// middle of his window; they grow with it now, as the desk does (--wz-t, store/sizeT.ts), and at 1366 nothing has moved. THE REAL APP, signed out (WS_ANON), real pointer, real keys.
//   W1 [size]  the two lines over the Page and the count under it: the size for that window, wholly off the Page, nothing past the window
//   W2 [size]  the notice at word 100: the size for that window, in the middle, inside the window
//   W3 [size]  the five themes: the size for that window, in one row, in the middle, nothing to scroll
//   W4 [size]  the account box: the size for that window, its middle the window's (a pixel at most), its top on a whole pixel, all of it in sight
//   W5 [look]  the box she signs in with, at 2560 and at 1366, in three looks: the same
// Run through the box or the Actions harness:  node apps/desktop/scripts/harness/way-in-sizes-dec25.mjs
process.env.WS_REORG = '1'; process.env.WS_ANON = '1'; process.env.WS_ARBOR2 = 'default'; process.env.WS_MACHINA2 = 'default'; process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 900)}`}`); };
const near = (a, b, by) => Math.abs(a - b) <= by;
const ED = '.wz-intake .forward-only-editor';
const words = (n) => Array.from({ length: n }, (_, i) => ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][i % 10]).join(' ');
const BOX = "(() => { const e = document.querySelector('.wz-arrival .wz-popout'); if (!e) return null; const r = e.getBoundingClientRect(), f = e.querySelector('.wz-field'), z = r.height / e.offsetHeight; return { x: r.left, y: r.top, w: r.width, h: r.height, right: innerWidth - r.right, foot: innerHeight - r.bottom, field: parseFloat(getComputedStyle(f).fontSize) * z, scrolls: e.scrollHeight > e.clientHeight + 1 }; })()";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel) => {
    for (let i = 0; i < 30; i += 1) {
      const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)) ? { x, y } : null; })()`);
      if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200); return true; }
      await sleep(400);
    }
    return false;
  };
  const front = async (theme) => {
    await ev("location.hash = '#/'; null"); await sleep(700);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?intake=1&arbor2room=day#/'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000); await sleep(900);
  };
  await app.emulateDpr(1, 1366, 768); await app.goto('/');

  for (const [w, h, t] of (process.env.WAY_LOOKS ? [] : [[1366, 768, 0], [1920, 970, 0.464], [2560, 1250, 1]])) {   // WAY_LOOKS=nomad: only that look's box
    const S = `[${w}]`;
    await app.emulateDpr(1, w, h); await front('plateau');
    await press('.wz-arrival-write'); await soft(`!!document.querySelector('${ED}')`); await sleep(1300);
    const one = await ev("(() => { const q = (s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, size: parseFloat(getComputedStyle(e).fontSize), all: e.scrollWidth <= e.clientWidth + 1 }; }; return { line: q('.wz-intake-line'), sub: q('.wz-intake-sub'), foot: q('.wz-intake-foot'), page: q('.wz-intake .mode-stage') }; })()");
    ok(`W1 ${S} her two lines and the count: their size for this window, off the Page, inside the window`, near(one.line.size, 16 + 8 * t, 0.3) && near(one.sub.size, 12 + 4 * t, 0.3) && near(one.foot.size, 13 + 3 * t, 0.3) && one.sub.bottom <= one.page.top + 0.5 && one.foot.top >= one.page.bottom - 0.5 && one.foot.bottom <= h && one.line.all && one.sub.all, one);
    await ev(`document.querySelector('${ED}')?.focus(); null`); await app.typeKeys(`${words(99)} river.`);
    await soft("!!document.querySelector('.wz-intake-pick')"); await sleep(2000);
    const two = await ev("(() => { const e = document.querySelector('.wz-intake-notice'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: r.width, mid: (r.left + r.right) / 2, top: r.top, bottom: r.bottom, of: e.offsetWidth }; })()");
    ok(`W2 ${S} the notice at word 100: its size for this window, in the middle, inside it`, !!two && near(two.w / two.of, 1 + 0.4 * t, 0.02) && near(two.mid, w / 2, 1) && two.top > 0 && two.bottom < h, two);
    await press('.wz-intake-pick'); await soft("!!document.querySelector('.wz-tile')"); await sleep(900);
    const three = await ev("(() => { const l = document.querySelector('.wz-intake-tiles-layer'), all = [...document.querySelectorAll('.wz-tile')].map((e) => e.getBoundingClientRect()); if (!l || !all.length) return null; return { n: all.length, w: all[0].width, tops: new Set(all.map((r) => Math.round(r.top))).size, left: all[0].left, right: innerWidth - all[all.length - 1].right, scrolls: l.scrollHeight > l.clientHeight + 1 || l.scrollWidth > l.clientWidth + 1 }; })()");
    ok(`W3 ${S} the five themes: their size for this window, one row, in the middle, nothing to scroll`, !!three && three.n === 5 && near(three.w, 206 * (1 + 0.4 * t), 3) && three.tops === 1 && near(three.left, three.right, 2) && !three.scrolls, three);
    await press('.wz-tile[data-tile="plateau"], .wz-tile[data-tile="arbor"]'); await soft("!!document.querySelector('.wz-arrival .wz-popout .wz-field')"); await sleep(1200);
    const four = await ev(BOX);
    ok(`W4 ${S} the account box: its size for this window, in the middle of it, its top on a whole pixel, all of it in sight`, !!four && near(four.w, 400 * (1 + 0.35 * t), 3) && near(four.field, 14.4 * (1 + 0.35 * t), 0.4) && near(four.x, four.right, 1.5) && near(four.y, four.foot, 2.5) && near(four.y, Math.round(four.y), 0.06) && !four.scrolls, four);
  }

  for (const theme of (process.env.WAY_LOOKS || 'plateau machina nomad').split(' ')) {
    const got = [];
    for (const [w, h, t] of [[1366, 768, 0], [2560, 1250, 1]]) {
      await app.emulateDpr(1, w, h); await front(theme);
      await press(theme === 'nomad' ? '.nomad-front [data-nomad-door="signin"] button.hit' : '.wz-arrival-signin'); await soft("!!document.querySelector('.wz-arrival .wz-popout .wz-field')", 9000); await sleep(1100);
      const b = await ev(BOX);
      got.push({ w, b, good: !!b && near(b.field, 14.4 * (1 + 0.35 * t), 0.4) && near(b.x, b.right, 1.5) && near(b.y, b.foot, 2.5) && near(b.y, Math.round(b.y), 0.06) && !b.scrolls });
    }
    ok(`W5 [${theme}] the box she signs in with: a laptop's at 1366, a third larger at 2560, in the middle, whole`, got.every((g) => g.good), got);
  }
});
console.log(`WAY-IN-SIZES-DEC25 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exitCode = fails ? 1 : 0;
