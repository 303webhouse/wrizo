Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = [{ id: 'plateau', name: 'arbor' }, { id: 'machina', name: 'machina' }, { id: 'flux', name: 'flux' }];
const SIZES = [[1366, 768], [1680, 945], [1920, 1080], [2560, 1250]];
const ROOMS = [['day', 'light']];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week. '.repeat(10);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-s2b-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

// S2b (POLISH, Dec 19; Fable's 7:01 pm GO). The menus' type and rows, the rail, the top bar and Flux's rail words follow the size tables (store/sizeAt.ts, styles/52-size-tokens.css, styles/53-size-s2b.css); the two --paper-scale steps are out.
// Every expected number is computed here from the table's two ends and the window's width (the same line the app draws: t = (W - 1366) / 1194, a straight line, rounded to the row's step), with the floor of what the screen drew at 1366 before
// (a word never shrinks to meet a table's low end). At 1366 each reads exactly what it read before S2b (Flux's rail words are the one that moves: the table sets them 10 from 1366).
const T = (W) => Math.max(0, Math.min(1, (W - 1366) / (2560 - 1366)));
const V = (W, lo, hi, step) => Math.round((lo + (hi - lo) * T(W)) / step) * step;
const near = (a, b, tol = 0.01) => typeof a === 'number' && Math.abs(a - b) <= tol;
// SUCCESSOR (FIX; Nick, Dec 30: the Text menu laid anew; Headings is a shut row under her marks, not a small head). Inside the reading below, its line as it was, verbatim:
//> heads: [...document.querySelectorAll('[data-text-menu] .wz-sliver-h')].filter((e) => e.getClientRects().length).map((e) => (e.textContent || '').trim()).join('|'),
const MEASURE = `(() => {
  const first = (sel) => [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length);
  const fs = (sel) => { const e = first(sel); return e ? parseFloat(getComputedStyle(e).fontSize) : null; };
  const rect = (sel) => { const e = first(sel); return e ? e.getBoundingClientRect() : null; };
  const tabs = [...document.querySelectorAll('.wz-drawer-tab')].filter((e) => e.getClientRects().length).map((e) => parseFloat(getComputedStyle(e).fontSize));
  const strip = rect('.desk-frame-strip'); const glyph = rect('.wz-reorg-rail .wz-strip-glyph svg'); const fold = rect('.reorg-text-fold-btn'); const btn = rect('.reorg-top-search');
  return { tab: tabs[0], backTab: tabs[tabs.length - 1], style: fs('.reorg-v2-style-btn'), head: fs('.wz-sliver-h'), word: fs('.wz-template-word'), chip: fs('.wz-page-setup-chip'), mark: fs('.reorg-text-fold-mark'),
    // [EXPORT, Dec 25] the Text menu's own rows, and the drawn look's two sizes as this menu resolves them
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> textMenu: !!first('[data-text-menu]'), footWord: fs('.reorg-foot-word'), footMark: fs('.reorg-foot-mark'), footH: rect('.reorg-foot-row')?.height ?? null,
    textMenu: !!first('[data-text-menu]'), footWord: fs('.reorg-foot-word'), footMark: fs('.reorg-foot-mark'), footH: rect('.reorg-foot-row')?.height ?? null,
    heads: [...document.querySelectorAll('[data-text-menu] .wz-sliver-h')].filter((e) => e.getClientRects().length).map((e) => (e.textContent || '').trim()).join('|'), headingsRow: (() => { const b = first('[data-text-menu] [data-text-fold="headings"] .reorg-foot-word'); return b ? parseFloat(getComputedStyle(b).fontSize) : null; })(),
    railSearch: (() => { const s = rect('.wz-reorg-rail [data-rail-search]'), g = rect('.wz-reorg-rail [data-rail-search] svg'), o = [...document.querySelectorAll('.wz-reorg-rail [data-category] .wz-strip-glyph svg')].find((e) => e.getClientRects().length); return s && g && o ? { h: s.height, glyph: g.width, other: o.getBoundingClientRect().width } : null; })(),
    dw: (() => { const m = first('[data-text-menu]'); if (!m) return null; const d = document.createElement('div'); d.style.cssText = 'font-size:var(--drawn-words);height:var(--drawn-h)'; m.appendChild(d); const cs = getComputedStyle(d), out = [parseFloat(cs.fontSize), parseFloat(cs.height)]; d.remove(); return out; })(),
    foldH: fold && fold.height, stripW: strip && strip.width, glyphW: glyph && glyph.width, barTab: fs('.desk-mode-tab'), btnW: btn && btn.width, rail: fs('.wz-reorg-rail .wz-strip-label'),
    paper: getComputedStyle(document.documentElement).getPropertyValue('--paper-scale').trim() };
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(OUT, { recursive: true });
    const up = async (theme, size) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Chapter ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
    };
    for (const size of SIZES) {
      const W = size[0];
      for (const theme of THEMES) {
        const at = `${theme.name} ${W}x${size[1]}`;
        const arbor = theme.id === 'plateau';
        try {
          await up(theme, size);
          // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
          if (await ev("!document.querySelector('.wz-sliver[data-open=\"true\"]')")) await click('.wz-sliver-grip', 1300);
          await click('#wz-sliver-tab-text:not([aria-selected="true"])', 600);
          // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). Page Settings and Section Settings stand under Settings: it is opened first, as she would. As it stood, verbatim:
          //> for (const f of ['[data-text-fold="pagesetup"]', '[data-text-fold="sectionsetup"]']) await click(f, 400);
          for (const f of ['[data-text-fold="settings"]', '[data-text-fold="pagesetup"]', '[data-text-fold="sectionsetup"]']) await click(f, 400);
          await click('.wz-tutor-grip', 1300);
          const m = await ev(MEASURE);
          const wide = W > 1366;
          const tabE = Math.max(arbor ? 12 : 11, arbor ? V(W, 13, 17, 0.5) : V(W, 11, 13, 0.5));
          const labelTok = arbor ? V(W, 13, 17, 0.5) : V(W, 11, 13, 0.5);
          // PARKED (TRUST, Dec 25; the Edge, Nick, Dec 25, 5:39 am: a menu's tabs are squares on the Edge, their names 13 at every size), the old lines verbatim:
          //>ok(`[${at}] the Front menu's tabs follow the table (${wide ? tabE : 'as before'})`, near(m.tab, wide ? tabE : (arbor ? 12 : 11)), m.tab);
          //>ok(`[${at}] the Back menu's tabs follow the table`, near(m.backTab, wide ? tabE : (arbor ? 12 : 11)), m.backTab);
          ok(`[${at}] the Front menu's names on the Edge are 13`, near(m.tab, 13), m.tab);
          ok(`[${at}] the Back menu's names on the Edge are 13`, near(m.backTab, 13), m.backTab);
          // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): no heads, and its rows take the drawn look's sizes (--drawn-words, --drawn-h)). As the lines stood, verbatim:
          //   ok(`[${at}] the menu's heads follow the table`, near(m.head, wide ? Math.max(arbor ? 12 : 11, labelTok) : (arbor ? 12 : 11)), m.head);
          // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
          //> ok(`[${at}] the Text menu draws no heads`, m.textMenu === true && m.head === null, m.head);
          // SUCCESSOR (FIX; Nick, Dec 30: the Text menu laid anew; Headings is a shut row under her marks, not a small head). The old line, verbatim:
          //> ok(`[${at}] the Text menu draws one head, Headings, at the foot rows' size`, m.textMenu === true && !!m.dw && m.head !== null && near(m.head, m.dw[0], 0.5) && m.heads === 'Headings', [m.head, m.heads, m.dw]);
          ok(`[${at}] the Text menu draws no small head; Headings is one of its rows, at the foot rows' size`, m.textMenu === true && !!m.dw && m.heads === '' && m.head === null && near(m.headingsRow, m.dw[0], 0.5), [m.head, m.heads, m.headingsRow, m.dw]);
          // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): no heads, and its rows take the drawn look's sizes (--drawn-words, --drawn-h)). As the lines stood, verbatim:
          //   ok(`[${at}] the row words follow the table`, near(m.style, wide ? Math.max(12, arbor ? V(W, 12, 16, 0.5) : V(W, 12, 15, 0.5)) : 12), m.style);
          ok(`[${at}] the foot rows' words take the drawn look's size`, !!m.dw && near(m.footWord, m.dw[0], 0.5) && m.footWord >= 12, [m.footWord, m.dw]);
          if (theme.id === 'machina') {
            // SUPERSEDED (Fable, Dec 22, 8:26 pm: the old Presets list at the foot of Text goes for every Page; Presets is a button on the Sections heading). As it stood: ok(`[${at}] the preset rows' words follow the table`, near(m.word, wide ? Math.max(13, V(W, 12, 15, 0.5)) : 13), m.word);
            ok(`[${at}] the old Presets list is gone from the Text tab`, m.word === null, m.word);
            // SUPERSEDED (S4b; Fable, Dec 22, 5:32 pm: "the three margin words take the button's"). This line's selector reads Page Setup's first chip, a margin word, not a Page Kind chip. The original, verbatim:
            // ok(`[${at}] the Page kind chips follow the table`, near(m.chip, wide ? Math.max(11, labelTok) : 11), m.chip);
            ok(`[${at}] the margin words (Page Setup's first chip) take the button's row`, near(m.chip, wide ? Math.max(11, V(W, 12, 15, 0.5)) : 12), m.chip);
          }
          // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): no heads, and its rows take the drawn look's sizes (--drawn-words, --drawn-h)). As the lines stood, verbatim:
          //   ok(`[${at}] the fold arrows follow the table`, near(m.mark, wide ? Math.max(10, V(W, 11, 14, 0.5)) : 10), m.mark);
          ok(`[${at}] the foot rows' arrows take the same size`, !!m.dw && near(m.footMark, m.dw[0], 0.5), [m.footMark, m.dw]);
          // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): no heads, and its rows take the drawn look's sizes (--drawn-words, --drawn-h)). As the lines stood, verbatim:
          //   ok(`[${at}] a fold's row is at least the table's row height${wide ? ` (${V(W, 28, 36, 1)})` : ''}`, wide ? m.foldH >= V(W, 28, 36, 1) - 0.5 : m.foldH < 28, m.foldH);
          ok(`[${at}] a foot row is at least the drawn row height (${V(W, 28, 36, 1)})`, !!m.dw && m.footH >= V(W, 28, 36, 1) - 0.5 && m.footH >= m.dw[1] - 0.5, [m.footH, m.dw]);
          ok(`[${at}] the rail's track follows the table`, near(m.stripW, wide ? Math.max(84, V(W, 84, 104, 1)) : 84, 1), m.stripW);
          // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). The rail's marks are a fifth larger (Nick, Dec 30, 6:49 am; 77-marks-larger.css): the drawn size is the table's times 1.2. As it stood, verbatim:
          //> if (!arbor) ok(`[${at}] the rail's icons follow the table`, near(m.glyphW, wide ? Math.max(21.6, V(W, 20, 24, 1)) : 21.6, 0.1), m.glyphW);
          if (!arbor) ok(`[${at}] the rail's icons follow the table, a fifth larger`, near(m.glyphW, 1.2 * (wide ? Math.max(21.6, V(W, 20, 24, 1)) : 21.6), 0.15), m.glyphW);
          ok(`[${at}] the top bar's words follow the table`, near(m.barTab, wide ? Math.max(arbor ? 12 : 11, arbor ? V(W, 11, 14, 0.5) : V(W, 11, 13, 0.5)) : (arbor ? 12 : 11)), m.barTab);
          // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
          //> ok(`[${at}] the top bar's search button follows the table`, near(m.btnW, wide ? Math.max(28, V(W, 28, 36, 1)) : 28, 0.5), m.btnW);
          // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
          //> ok(`[${at}] Search stands in the rail, its icon the size of the rail's other icons, its press at least 28 high`, !!m.railSearch && Math.abs(m.railSearch.glyph - m.railSearch.other) <= 0.5 && m.railSearch.h >= 27.5, m.railSearch);
          ok(`[${at}] no Search sign stands in the rail`, !m.railSearch, m.railSearch);
          ok(`[${at}] --paper-scale is 1: no step multiplies the page a second time`, m.paper === '1', m.paper);
          if (theme.id === 'flux') ok(`[${at}] Flux's rail words follow the table (${V(W, 10, 11, 0.5)})`, near(m.rail, V(W, 10, 11, 0.5)), m.rail);
          const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(OUT, `${theme.name}-${W}.png`), Buffer.from(s.data, 'base64'));
        } catch (e) { ok(`[${at}] measured`, false, String(e && e.message).slice(0, 200)); }
      }
    }
    // R (POLISH, Dec 20; Fable's 11:46 am, after L98's pair: Flux at 1536 x 706 had the rail's foot 24 px below the screen): a short or a middling-high window with her pins standing keeps the rail whole - it does not scroll and its foot is on the
    // screen - in all three themes, at 706 and 768 high, once the table has grown the rail (1536 wide) and at 1366 (where the table's rows are as they were).
    for (const size of [[1536, 706], [1536, 768], [1366, 706]]) {
      for (const theme of THEMES) {
        const at = `${theme.name} ${size[0]}x${size[1]}`;
        try {
          await up(theme, size);
          await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(700);
          for (let i = 0; i < 3; i += 1) {
            if ((await ev("document.querySelectorAll('[data-reorg-rail] [data-reorg-pin]').length")) >= 3) break;
            await click('[data-reorg-rail] [data-category="reorg-docs"]', 700);
            await ev("document.querySelector('.wz-cascade-panel .wz-reorg-row-pin[aria-pressed=\"false\"]')?.click(); null"); await sleep(500);
            await click('[data-reorg-rail] [data-category="reorg-docs"]', 500);
          }
          await app.mouseMove(size[0] - 6, size[1] - 6); await sleep(700);
          const r = await ev(`(() => { const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null; const foot = rail.querySelector('.wz-strip-foot'); return { inner: innerHeight, pins: rail.querySelectorAll('[data-reorg-pin]').length, over: rail.scrollHeight - rail.clientHeight, foot: foot ? Math.round(foot.getBoundingClientRect().bottom * 10) / 10 : null, theme: document.documentElement.getAttribute('data-theme') }; })()`);
          ok(`[${at}] R: with her pins standing the rail does not scroll and its foot is on the screen`, !!r && r.theme === theme.id && r.pins >= 1 && (theme.id === 'plateau' || r.over <= 1) && r.foot !== null && r.foot <= r.inner + 0.5, r);   // Arbor's rail scrolls inside at 706 with three pins at 1366 too (its diamonds are fixed, machina-foot-names-dec2 F2: nothing can be moved): its line is the foot on the screen
        } catch (e) { ok(`[${at}] R measured`, false, String(e && e.message).slice(0, 200)); }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 4 * (10 + 13 + 12) + 9;   // + the R lines: 3 sizes x 3 themes
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSIZE-S2B-DEC19 VERIFY: PASS (${count} checks)` : `\nSIZE-S2B-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
