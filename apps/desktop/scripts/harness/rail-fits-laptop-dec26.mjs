// THE RAIL ON AN ORDINARY LAPTOP (Fable, Dec 26). A 1366 x 768 screen leaves the app 610 to 657 px once the browser and the taskbar have theirs, and a 1920 x 1080 one at 150% about 590. The rail stopped closing up at 700, so in Machina, Flux and
// Nomad the three dots, then Settings, then Themes stood under the screen's foot with no way to them.
//   RF1..RF4  Machina, Arbor, Flux, Nomad, at 768, 706, 657, 625, 593 and 560, the names off: every square of the rail is whole on the screen, at least 22 px high, and none lies on another
//   RF5..RF8  the same with a name under (or beside) each: and no name is cut by its square
//   RF9  they give way only as far as they must: at 768 a square keeps its 44 px (30 for the World and the dots), in every look that has squares
//   RF10 the three dots answer a press there, and what they open is on the screen
// Red without it: RF1, RF3, RF4 (the foot), RF6..RF8. Run: node scripts/harness/rail-fits-laptop-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_NOMAD: '1', WS_PLACE: '1' });   // (the rail whole: a new writer's own, shorter one is rail-grows-dec25's)
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 10;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const LOOKS = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']], TALL = [768, 706, 657, 625, 593, 560];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', 'machina'); null"); await ready();
    await ev(`(() => { const W = window, dr = W.wrizoCreateDrawer('The Salt Road'), book = W.wrizoCreateProject('The Ninth Boat', 'creative'); W.wrizoSetProjectDrawer(book.id, dr.id);
      ['Low Water', 'The Second Count', 'The Wall'].forEach((name, i) => { W.wrizoCreateJournalPage({ id: 'b' + i, text: 'The water had been in the kitchen before it was in the street.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: book.id, pageType: 'manuscript', orderIndex: i }); W.wrizoPatchEntry('b' + i, { pageSettings: { name } }); localStorage.setItem('wrizo-mode-page-b' + i, 'drafting'); });
      W.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: book.id, pageType: 'board', boxes: [{ id: 't1', kind: 'text', text: 'A thread', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, updatedAt: '2026-04-01T00:00:00.000Z' }] });
      W.wrizoFlushNow(); return null; })()`); await sleep(2500); await ready();
    const page = async () => { await ev("location.hash = '#/page/b0'; null"); await until("!!document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')", 'the rail', 30000); await sleep(900); };
    await page();
    const names = async (on) => { if ((await ev("document.documentElement.getAttribute('data-theme')")) === 'nomad') { await ev(`window.wrizoPrefs.set('nomadWords', { on: ${on} }); null`); await sleep(400); return; }   /* NOMAD, Dec 30: there the words have a switch of their own (Floating Menu Text) */
      if ((await ev("document.querySelector('[data-reorg-rail]').getAttribute('data-rail-names') !== 'off'")) === on) return; await ev("document.querySelector('[data-rail-word=\"Settings\"]').click(); null"); await until("!!document.querySelector('[data-rail-names-switch]')", 'the switch'); await ev("document.querySelector('[data-rail-names-switch]').click(); null"); await sleep(300); await app.key('Escape'); await sleep(500); };
    // every press in the rail (the pins scroll in a run of their own, so only the first of them is asked for): its box, and whether a point in its middle is its own
    const rail = () => ev(`(() => { const r = document.querySelector('[data-reorg-rail]'), wood = r.hasAttribute('data-pergola'), out = []; const all = [...r.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().height > 1 && !e.closest('.wz-reorg-pins') && getComputedStyle(e).visibility !== 'hidden' && !e.classList.contains('wz-reorg-pin-more'));
      for (const e of all) { const b = e.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2), l = e.querySelector('.wz-strip-label'), lb = l && getComputedStyle(l).display !== 'none' && l.getBoundingClientRect(); out.push({ word: e.dataset.railWord || e.getAttribute('aria-label') || e.textContent.trim(), top: Math.round(b.top), foot: Math.round(b.bottom), h: Math.round(b.height), own: !!hit && e.contains(hit), cut: !!lb && !wood && lb.height > 0 && (lb.bottom > b.bottom + 1.5 || lb.top < b.top - 1.5) }); }
      return { n: out.length, wood, bad: out.filter((x) => x.foot > innerHeight || x.top < 0 || x.h < 22 || !x.own || x.cut), low: Math.max(...out.map((x) => x.foot)), squares: out.map((x) => [x.word, x.h]) }; })()`);
    let n = 0; const keep = {};
    for (const on of [false, true]) for (const [theme, look] of LOOKS) {
      await app.emulateDpr(1, 1366, 768); await ev(`window.wrizoTheme.set('${theme}'); null`); await sleep(1300); await page(); await names(on);
      const got = {}; for (const h of TALL) { await app.emulateDpr(1, 1366, h); await sleep(350); got[h] = await rail(); }
      if (!on) keep[theme] = got[768];
      n += 1; ok(`RF${n} ${look}, the names ${on ? 'on' : 'off'}: every square of the rail is whole on the screen from 768 down to 560${on ? ', and no name is cut' : ''}`, TALL.every((h) => got[h].n >= 10 && got[h].bad.length === 0), Object.fromEntries(TALL.map((h) => [h, { n: got[h].n, low: got[h].low, bad: got[h].bad.slice(0, 3) }])));
    }
    ok('RF9 at 768 a square keeps its size, in the looks that have squares', ['machina', 'flux', 'nomad'].every((k) => keep[k].squares.filter(([w]) => ['Projects', 'Pages', 'Boards', 'Notes', 'Shelf', 'Trash', 'Themes', 'Settings'].includes(w)).length === 8 && keep[k].squares.filter(([w]) => ['Projects', 'Pages', 'Boards', 'Notes', 'Shelf', 'Trash', 'Themes', 'Settings'].includes(w)).every(([, h]) => h >= 44)), keep);
    await app.emulateDpr(1, 1366, 768); await ev("window.wrizoTheme.set('machina'); null"); await sleep(1300); await page(); await app.emulateDpr(1, 1280, 593); await sleep(400);
    const dots = await ev("(() => { const e = document.querySelector('[data-reorg-rail] .wz-rail-more'), b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.bottom <= innerHeight]; })()");
    await app.mouseMove(dots[0], dots[1]); await app.mouseDown(dots[0], dots[1]); await app.mouseUp(dots[0], dots[1]); await sleep(600);
    const list = await ev("(() => { const i = [...document.querySelectorAll('[data-rail-more-menu] button, [data-rail-more-menu] a')].filter((e) => e.getBoundingClientRect().height > 4); return i.map((e) => { const b = e.getBoundingClientRect(); return [e.innerText.trim(), b.top >= 0 && b.bottom <= innerHeight]; }); })()");
    ok('RF10 at 1280 by 593 the three dots answer a press, and what they open is on the screen', dots[2] && list.length >= 2 && list.every((x) => x[1]), { dots, list });
  });
} catch (e) { ok('the run ended before its end', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(!fails && count === EXPECTED ? `\nRAIL-FITS-LAPTOP-DEC26 VERIFY: PASS (${count} checks)` : `\nRAIL-FITS-LAPTOP-DEC26 VERIFY: FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
