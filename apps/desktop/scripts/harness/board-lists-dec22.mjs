// board-lists-dec22.mjs - A BOARD'S STORYBOARD AND OUTLINE ON A WIDE WINDOW, EVERY THEME (Fable, Dec 22, 8:58 pm: "Storyboard's columns are 240 wide on a screen of 2,560, and a Card's name is cut after nine letters. Let them
// grow to 400, and put the lane's picker under the name. Outline's arrows stand 2,300 px from the words: the list is 1,100 at most"). Read off the screen in Arbor, Machina, Flux and Nomad at 2560 x 1250 and 1366 x 768:
//   L1  the lanes share the width, 240 at least and 400 at most, and at 2560 they are 400; with more lanes than fit they keep 240 and the row scrolls (L4)
//   L2  a Card's name of forty letters is whole; its lane's picker and its arrows are not seen at rest (Fable, Dec 23, 1:11 pm: "the lane chooser wakes under the pointer or on focus"), and stand on its lower edge, clear of the name
//       (it was: they stand under the name, inside the Card)
//   L3  the Outline is 1100 at most, and each row's arrows end inside it
//   L4  ten lanes: each 240 or more, and the row scrolls inside the Board
//   L5  the picker still moves a Card to another lane, by a real change of the control, and opening either view saves nothing
// Run: node scripts/harness/board-lists-dec22.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1'; process.env.WS_ARBOR2 = 'default'; process.env.WS_MACHINA2 = 'default'; process.env.WS_FLUX3 = 'default';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900)}]`}`); };
const J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z', THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux'], ['nomad', 'Nomad']], SIZES = [[2560, 1250], [1366, 768]];
const EXPECTED = THEMES.length * (SIZES.length * 3 + 2);
const NAME = 'The bell rings at low water and nobody owns', T = (id, laneId, seq, text = NAME) => ({ id, kind: 'text', x: 0.05, y: 0.1 * seq, w: 0.2, h: 0.08, z: seq, text, updatedAt: AT, laneId, seq });
const board = (n) => [...Array.from({ length: n }, (_, i) => T(`c${i}`, `l${i}`, 1)), T('c-b', 'l0', 2, 'Mara counts the steps'), { id: 'bmeta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', lanes: Array.from({ length: n }, (_, i) => ({ id: `l${i}`, title: `Lane ${i + 1}` })), updatedAt: AT }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const saved = (id) => ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return JSON.stringify(e.boxes); })()`);
  const show = async (id, view) => {
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await soft("!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000); await soft("!!document.querySelector('.show-as [data-board-mode-tab]')"); await sleep(900);
    // PARKED, NOT DELETED (NOMAD, Dec 25: some views stand under More). It stood as
    //> await ev(`document.querySelector('.show-as [data-board-mode-tab="${view}"]')?.click(); null`); await soft(view === 'outline' ? "!!document.querySelector('.board-outline-row')" : "!!document.querySelector('.board-lane')"); await sleep(700);
    await ev(`(() => { const q = '[data-board-mode-tab="${view}"]'; if (!document.querySelector(q)) document.querySelector('[data-board-more]')?.click(); return null; })()`); await sleep(350); await ev(`document.querySelector('[data-board-mode-tab="${view}"]')?.click(); null`); await soft(view === 'outline' ? "!!document.querySelector('.board-outline-row')" : "!!document.querySelector('.board-lane')"); await sleep(700);
  };
  for (const [theme, name] of THEMES) {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'", 20000);
    await ev(`for (const [id, boxes] of [['bl-3', ${J(board(3))}], ['bl-10', ${J(board(10))}]]) window.wrizoCreateJournalPage({ id, text: 'The Crossing', pageType: 'board', boxes, createdAt: ${J(AT)}, origin: null, source: null }); window.wrizoFlushNow(); null`);
    const before = await saved('bl-3');
    for (const size of SIZES) {
      const tag = ` [${name}, ${size[0]}]`; await app.emulateDpr(1, size[0], size[1]); await show('bl-3', 'storyboard');
      const worn = await ev("document.documentElement.getAttribute('data-theme')");
      const s = await ev("(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width }; }; return { lanes: [...document.querySelectorAll('.board-lane')].map((e) => Math.round(R(e).w)), cards: [...document.querySelectorAll('.board-sb-card')].map((e) => { const n = e.querySelector('.board-sb-card-label'), c = e.querySelector('.board-sb-card-ctl'), k = R(e), a = R(n), b = c && R(c); return { cut: n.scrollWidth - n.clientWidth, under: !!b && b.t >= a.b - 6, inside: !!b && b.l >= k.l && b.r <= k.r + 1 && b.b <= k.b + 18, rest: !!c && getComputedStyle(c).opacity === '0' }; }) }; })()");
      // SUCCESSOR (FIX, Jan 1: L137 draws the Storyboard as rows, each the Board's width, with its controls inside the frame). The old line:
      //> ok(`L1 the lanes are 240 to 400 wide${size[0] === 2560 ? ', and 400 here' : ''}${tag}`, worn === theme && s.lanes.length >= 3 && s.lanes.every((w) => w >= 239 && w <= 401 && (size[0] === 1366 || w >= 399)), { worn, lanes: s.lanes });
      ok(`L1 each row takes the Board's width${tag}`, worn === theme && s.lanes.length >= 3 && s.lanes.every((w) => w >= size[0] * 0.75) && Math.max(...s.lanes) - Math.min(...s.lanes) <= 1, { worn, lanes: s.lanes });
      //> ok(`L2 a Card's name is whole, its picker and arrows at rest on its lower edge${tag}`, s.cards.length >= 4 && s.cards.every((c) => (size[0] === 1366 || c.cut <= 0) && c.under && c.inside && c.rest), s.cards);
      ok(`L2 a Note's name is whole, its picker and arrows inside the frame and unseen at rest${tag}`, s.cards.length >= 4 && s.cards.every((c) => (size[0] === 1366 || c.cut <= 0) && c.inside && c.rest), s.cards);
      await show('bl-3', 'outline');
      const o = await ev("(() => { const e = document.querySelector('.board-outline'), r = e.getBoundingClientRect(); return { w: Math.round(r.width), ends: [...document.querySelectorAll('.board-outline-ctl')].map((c) => Math.round(r.right - c.getBoundingClientRect().right)) }; })()");
      // SUCCESSOR (FIX, Jan 1: Fable, Jan 1: the Plan is as wide as its sheet may be, 900 at 1366 and 1320 at 2560). The old line:
      //> ok(`L3 the Outline is 1100 at most, its arrows inside it${tag}`, o.w <= 1101 && o.w > 500 && o.ends.length >= 4 && o.ends.every((d) => d >= -1 && d < 60), o);
      ok(`L3 the Plan is as wide as its sheet may be (900, or 1320 on a large screen), its arrows inside it${tag}`, o.w <= (size[0] === 1366 ? 901 : 1321) && o.w > 500 && o.ends.length >= 4 && o.ends.every((d) => d >= -1 && d < 60), o);
    }
    await app.emulateDpr(1, 1366, 768); await show('bl-10', 'storyboard');
    // SUCCESSOR (FIX, Jan 1: L137 draws the Storyboard as rows down the Board, with no row of lanes to scroll sideways). The old line:
    //> const many = await ev("(() => { const l = document.querySelector('.board-lanes'), r = l.getBoundingClientRect(); return { lanes: [...document.querySelectorAll('.board-lane')].map((e) => Math.round(e.getBoundingClientRect().width)), scrolls: l.scrollWidth > l.clientWidth + 10, right: r.right, vw: innerWidth }; })()");
    const many = await ev("(() => { const l = document.querySelector('.wz-srow'), r = l.getBoundingClientRect(); return { lanes: [...document.querySelectorAll('.board-lane')].map((e) => Math.round(e.getBoundingClientRect().width)), scrolls: l.scrollWidth > l.clientWidth + 10, right: r.right, vw: innerWidth }; })()");
    // SUCCESSOR (FIX, Jan 1: the same). The old line:
    //> ok(`L4 ten lanes keep their width and the row scrolls inside the Board [${name}]`, many.lanes.length >= 10 && many.lanes.every((w) => w >= 239) && many.scrolls && many.right <= many.vw + 1, many);
    ok(`L4 ten rows stand across the Board, with nothing to scroll sideways [${name}]`, many.lanes.length >= 10 && many.lanes.every((w) => w >= 239) && !many.scrolls && many.right <= many.vw + 1, many);
    const quiet = before === await saved('bl-3'); await show('bl-3', 'storyboard');
    const moved = await ev("(() => { const c = document.querySelector('[data-sb-card=\"c-b\"] select'); if (!c) return null; const o = [...c.options].find((x) => /Lane 2/.test(x.textContent)); c.value = o.value; c.dispatchEvent(new Event('change', { bubbles: true })); return o.value; })()"); await sleep(3200);   // the Board saves two seconds after her last act (AUTOSAVE_MS)
    ok(`L5 opening saves nothing, and the picker moves a Card [${name}]`, quiet && !!moved && JSON.parse(await saved('bl-3')).find((b) => b.id === 'c-b').laneId === 'l1', { quiet, moved });
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `\nBOARD-LISTS-DEC22 VERIFY: FAIL - ${failed} of ${checks.length} failed (${EXPECTED} expected)` : `\nBOARD-LISTS-DEC22 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== EXPECTED ? 1 : 0);
