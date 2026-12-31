import { pressFindKey } from '../find-door.mjs';
// THE SIZE TABLES, S4: BUTTONS AND FIELDS, THE ICON IN A BUTTON, A FIELD FILLS ITS COLUMN, THE SMALLEST PRESS, HOVER WORDS (POLISH, Dec 20; Fable's 9:47 am GO: "S4: buttons and fields (28 to 36), the icon inside a button (14 to 18), a field fills its column,
// the smallest press, tips, and the floor check"; "S4 does the same [names its three themes], and the S4 check carries a line that proves Nomad's column is as NOMAD left it").
// The tables' rows (size-tables-dec18.md, Machina and Flux; Arbor's words are a pixel or two above): buttons and fields 28 -> 36 high, words 12 -> 15 (Arbor 16), the icon in a button 14 -> 18, the smallest press 24 -> 28, hover words 12 -> 13.5.
// Every number is the one rule (a straight line by the window's width, 1366..2560) and every rule reads max(what the screen drew at 1366 before S4, the table): nothing shrinks.
//   B  a button's words and height  F  a field's words, its height and that it fills its column  I  the icon in a button  T  the hover words  P  the smallest press (a hit area, the look unchanged)  N  Nomad's column is as it was
//   C  THE FLOOR, a census: every visible word on the Page (both menus open) and the Notes home under the table's floor for that width (11 at 1366 to 13 at 2560; the rail's own 10 to 11 is a named exception and is listed too), printed by selector (ROW lines); it judges nothing and the count goes to the report (S4b lifts them, with frames)
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/size-s4-dec20.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const T = (W) => Math.max(0, Math.min(1, (W - 1366) / (2560 - 1366)));
const V = (W, lo, hi, step) => Math.round((lo + (hi - lo) * T(W)) / step) * step;
const WIDTHS = [[1366, 768], [1680, 945], [1920, 1080], [2560, 1250]];
const THEMES = [{ id: 'plateau', name: 'arbor' }, { id: 'machina', name: 'machina' }, { id: 'flux', name: 'flux' }];
// the tokens (52-size-tokens.css): Arbor's words are 16 at the wide end
const words = (W, arbor) => V(W, 12, arbor ? 16 : 15, 0.5);
const height = (W) => V(W, 28, 36, 1);
const icon = (W) => V(W, 14, 18, 1);
const press = (W) => V(W, 24, 28, 1);
const tip = (W) => V(W, 12, 13.5, 0.5);
// what each control drew at 1366 before S4 (the floor): [key, selector, where it is drawn, its words, its height (null: auto), whether it is a field of its column]
const PROBES = [
  ['style-btn', '.reorg-v2-style-btn', 'page', 12, 28, false],
  ['setup-text', '.wz-page-setup-text', 'page', 12, 25, true],
  ['find-input', '.reorg-search-field input', 'page', 13, null, false],
  ['find-field', '.reorg-search-field', 'page', null, null, true],
  // Fable's 3:46 pm: the Font box ("Source Sans 3") stood about 160 wide in a column of about 235 at 2560, so "a field fills its column" did not hold there and this check could not see it. Its box and the size stepper are probes now; the add box is read below, with the list open.
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): her face and its size share one line, so neither fills the column alone (checked together below)). As the lines stood, verbatim:
  //   ['font-box', '.reorg-v2-fontbox', 'page', null, null, true],
  //   ['type-size', '.wz-type-size', 'page', null, null, true],
  ['font-box', '.reorg-v2-fontbox', 'page', null, null, false],
  ['type-size', '.wz-type-size', 'page', null, null, false],
  // the paragraph pick stands where the style button stood (the Text menu's five Aa's); Nomad keeps the button, so 'style-btn' stays above for it
  ['aa-pick', '[data-text-menu] [data-para-pick="para"]', 'page', null, 28, false],
  ['add-input', '.wz-type-addinput', 'page', null, null, true],
  ['home-view-btn', '.wz-noteshome-views button', 'home', null, 26, false],
  ['bar-btn', '.wz-tagview-bar > button[data-view-act]', 'bar', null, 30, false],
];
// the small presses (a hit area under 24 today): [key, selector, the width it draws today]
const SMALLS = [['note-btn', '.wz-drawer-note-btn', 15], ['dock-btn', '.wz-tutor-dock-btn', 18], ['assets-add', '.wz-assets-add', null], ['plan-btn', '.wz-back-plan-btn', null], ['pin-view', '.wz-reorg-pin-view-btn', null]];
const READ = (probes) => `(() => { const out = {}; for (const [key, sel] of ${JSON.stringify(probes)}) { const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().height > 0); if (!e) { out[key] = null; continue; }
  const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); const p = e.parentElement; const pcs = getComputedStyle(p); const pr = p.getBoundingClientRect();
  const inner = pr.width - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight) - parseFloat(cs.marginLeft) - parseFloat(cs.marginRight); const sv = e.querySelector('svg'); const sr = sv && sv.getBoundingClientRect();
  out[key] = { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, fs: parseFloat(cs.fontSize), col: Math.round(inner * 10) / 10, shut: !!e.closest('.wz-sliver[data-open="false"], .wz-tutor-panel[data-open="false"]'), svg: sr ? Math.round(sr.width * 10) / 10 : null }; } return out; })()`;
const WORDS = 'The morning light came in low across the table, and she began to write.';
const AT = '2026-04-01T00:00:00.000Z';
const ago = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();
const note = (id, y, text, madeAt) => ({ id, kind: 'text', text, x: 0.05, y, w: 0.3, h: 0.08, z: 1, madeAt, updatedAt: madeAt, fromPage: 'w-ch1' });
const NOTES = [
  note('w-a', 0.0, "Odren's coat: salt dried white on the shoulders. #ch3 #odren", ago(1)),
  note('w-b', 0.1, 'What if the Warden was a diver from Corrow, once? #idea #warden', ago(3)),
  note('w-c', 0.2, 'Bell tower scene needs the night tide. #ch3', ago(27)),
  note('w-d', 0.3, 'Ilse cannot swim. Nobody in Corrow knows. #ilse #idea', ago(30)),
];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); };
    const census = {}; const baseSmall = {};
    const seen = {};
    const up = async (theme, W, H, hash) => {
      await app.emulateDpr(1, W, H);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-notes-journal-told','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const Wn = window; if (${q(theme.id)} !== 'nomad') Wn.wrizoTheme.set(${q(theme.id)}); const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
        Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1 \\n${WORDS}', createdAt: '${AT}', source: 'page', origin: 'project', projectId: m.id, orderIndex: 0 });
        Wn.wrizoCreateJournalPage({ id: 'w-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'w-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' }, ...${JSON.stringify(NOTES)}] });
        localStorage.setItem('wrizo-mode-page-w-ch1', 'drafting'); Wn.wrizoFlushNow(); return true; })()`);
      if (theme.id === 'nomad') await ev(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); null`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme.id === 'nomad' ? '&nomad=1' : ''}#${hash}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('[data-reorg-rail], .forward-only-editor')", { label: hash, timeout: 25000 }).catch(() => {});
      await sleep(2000);
    };
    const censusOf = async (tag, W) => {
      const rows = await ev(`(() => { const floor = ${V(W, 11, 13, 0.5)}; const by = {}; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e || e.closest('script,style')) continue;
        const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || !e.getClientRects().length) continue; const fs = parseFloat(cs.fontSize); if (fs < floor) { const k = (e.className && e.className.baseVal === undefined ? '.' + String(e.className).trim().split(/\\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase()) + ' ' + fs; by[k] = (by[k] || 0) + 1; } } return by; })()`);
      for (const [k, v] of Object.entries(rows || {})) census[`${tag} ${k}`] = v;
    };
    for (const theme of [...THEMES, { id: 'nomad', name: 'nomad' }]) {
      for (const [W, H] of WIDTHS) {
        if (theme.id === 'nomad' && W !== 1366 && W !== 2560) continue;
        const arbor = theme.id === 'plateau';
        const tag = `${theme.name}@${W}`;
        // the Page: the Front menu (Text tab) and the Back menu open, the headers' text field on
        await up(theme, W, H, '/page/w-ch1');
        if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
        // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
        await click('#wz-sliver-tab-text:not([aria-selected="true"])', 600);
        // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). Page Settings stands under Settings and the Aa's under Headings, both shut as the menu comes: both are opened first, as she would. As it stood, verbatim:
        //> await ev(`(() => { const body = document.querySelector('[data-text-fold-body="pagesetup"]'); if (!body || !body.getClientRects().length) { const f = document.querySelector('[data-text-fold-wrap="pagesetup"] .reorg-text-fold-btn'); if (f) f.click(); } return true; })()`);
        await ev(`(() => { for (const k of ['settings', 'headings']) { const b = document.querySelector('[data-text-fold="' + k + '"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); } return true; })()`); await sleep(400);
        await ev(`(() => { const body = document.querySelector('[data-text-fold-body="pagesetup"]'); if (!body || !body.getClientRects().length) { const f = document.querySelector('[data-text-fold-wrap="pagesetup"] .reorg-text-fold-btn'); if (f) f.click(); } return true; })()`);
        await sleep(500);
        await ev(`(() => { const c = document.querySelector('[data-text-fold-body="pagesetup"] [data-switch="headers"][aria-checked="false"]'); if (c) c.click(); return !!c; })()`);
        await sleep(500);
        await click('.wz-tutor-grip', 900);
        // PARKED (EXPORT, Dec 25: the fields in the menus are gone (piece J); Search is the one box, and the old panel opens by its "Find and Replace"). As it stood, verbatim:
        //   await click('.reorg-search-door input', 700);
        // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
        //> await click('.reorg-top [data-top-search]', 700);
        // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
        //> await click('.wz-reorg-rail [data-rail-search]', 700);
        await pressFindKey(app); await new Promise((r) => setTimeout(r, 700));
        await ev("(() => { const i = document.querySelector('[data-find-q]'); if (i) i.focus(); return !!i; })()");
        await app.cdp('Input.insertText', { text: 'replace' }); await sleep(500);
        await click('[data-find-or-do] [data-find-row="replace"]', 900);
        await ev("(() => { const t = document.querySelector('[data-search-menu] [data-replace-toggle]'); if (t && t.getAttribute('aria-expanded') === 'true') t.click(); return true; })()"); await sleep(300);
        const page0 = await ev(READ(PROBES.filter((p) => p[2] === 'page' && true).map((p) => [p[0], p[1]])));
        // the add box lives in the face list: open the list, press "Add a font", read the box, shut it again (the page and the other reads are as they were)
        await click('.wz-type-face', 500); await click('.wz-type-add', 500);
        const addBox = await ev(READ([['add-input', '.wz-type-addinput']]));
        await click('.wz-type-face', 400);
        const page = { ...page0, ...addBox };
        // [EXPORT, Dec 25] the Text menu's own small presses: the two rows of glyphs and the size's - and +
        // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
        //> const glyphs = await ev(`[...document.querySelectorAll('[data-text-menu] [data-aa-row] button, [data-text-menu] [data-eight] button, [data-text-menu] [data-font-line] .wz-type-step')].filter((b) => b.getBoundingClientRect().width > 0).map((b) => { const r = b.getBoundingClientRect(); return [(b.getAttribute('aria-label') || b.title || b.textContent).split(' (')[0], Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; })`);
        const glyphs = await ev(`[...document.querySelectorAll('[data-text-menu] [data-aa-row] button, [data-text-menu] [data-row] button, [data-text-menu] [data-font-line] .wz-type-step')].filter((b) => b.getBoundingClientRect().width > 0).map((b) => { const r = b.getBoundingClientRect(); return [(b.getAttribute('aria-label') || b.title || b.textContent).split(' (')[0], Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; })`);
        // the small presses she meets on these screens: the first of each that is drawn
        const readSmalls = () => ev(`(() => { const out = {}; for (const [k, sel, w0] of ${JSON.stringify(SMALLS)}) { const pressable = (x) => { const r0 = x.getBoundingClientRect(); if (!(r0.width > 0)) return false; const e = document.elementFromPoint(r0.left + r0.width / 2, r0.top + r0.height / 2); return !!e && (e === x || x.contains(e)); };
          const all = [...document.querySelectorAll(sel)].filter((x) => x.getBoundingClientRect().width > 0); const b = all.find(pressable) || all[0]; if (!b) { out[k] = null; continue; }   /* a control under the page (at 1366 the Front menu's edge is) is read by its pseudo-element instead */
          const pre = getComputedStyle(b, '::before'); const preW = parseFloat(pre.width) || 0, preH = parseFloat(pre.height) || 0; const reachable = pressable(b);   /* the first one she can reach: a control under the page is not one */
          const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const h = ${press(W)} / 2 - 1; const hit = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (e === b || b.contains(e)); };
          const who = (x, y) => { const e = document.elementFromPoint(x, y); return e ? e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal === undefined ? e.className : '').trim().split(/\\s+/).slice(0, 2).join('.') : null; };
          out[k] = { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, w0, at: [Math.round(cx), Math.round(cy)], reach: [hit(cx - h, cy), hit(cx + h, cy), hit(cx, cy - h), hit(cx, cy + h)], mid: hit(cx, cy), reachable, pre: [Math.round(preW), Math.round(preH)], saw: [who(cx - h, cy), who(cx, cy)], in: (b.closest('[class]') || b).parentElement ? b.parentElement.className : '' }; } return out; })()`);
        let smalls = await readSmalls();
        // at 1366 both menus cannot stand beside the page (the page yields to one): a control under the page is not one she can reach, so the Back menu is shut and they are read again
        await click('.wz-tutor-grip', 700);
        { const again = await readSmalls(); for (const k of Object.keys(again)) if (!smalls[k] && again[k]) smalls[k] = again[k]; }
        // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
        //> const topIcon = await ev(`(() => { const s = document.querySelector('.reorg-top-search svg'); if (!s) return null; return Math.round(s.getBoundingClientRect().width * 10) / 10; })()`);
        // the drawn mark: the svg, or, where a look draws its own sign in place of it (Nomad), that sign
        // SUCCESSOR (FIX; Fable, Dec 30, 12:53: vw1 takes a whole-set read written [...all].filter / .map; the same items are read). The old line, verbatim:
        //> const topIcon = await ev(`(() => { const mark = (item) => { const s = item.querySelector('.wz-strip-glyph svg'), r = s ? s.getBoundingClientRect().width : 0; if (r) return Math.round(r * 10) / 10; const g = item.querySelector('.wz-strip-glyph'), b = g && getComputedStyle(g, '::before'); return b && b.content !== 'none' ? Math.round(parseFloat(b.width) * (parseFloat(b.scale) || 1) * 10) / 10 : 0; }; const s = document.querySelector('.wz-reorg-rail [data-rail-search]'), o = [...document.querySelectorAll('.wz-reorg-rail .wz-strip-item[data-category]')].find((e) => e.getBoundingClientRect().width > 0); if (!s || !o) return null; return { search: mark(s), rail: mark(o) }; })()`);
        const topIcon = await ev(`(() => { const mark = (item) => { const s = item.querySelector('.wz-strip-glyph svg'), r = s ? s.getBoundingClientRect().width : 0; if (r) return Math.round(r * 10) / 10; const g = item.querySelector('.wz-strip-glyph'), b = g && getComputedStyle(g, '::before'); return b && b.content !== 'none' ? Math.round(parseFloat(b.width) * (parseFloat(b.scale) || 1) * 10) / 10 : 0; }; const s = document.querySelector('.wz-reorg-rail [data-rail-search]'), o = [...document.querySelectorAll('.wz-reorg-rail .wz-strip-item')].filter((e) => e.dataset.category !== undefined && e.getBoundingClientRect().width > 0)[0]; if (!s || !o) return null; return { search: mark(s), rail: mark(o) }; })()`);
        const tipSeen = await ev(`(() => { const i = document.querySelector('.wz-reorg-rail .wz-strip-item[data-category="reorg-projects"]'); if (!i) return null; i.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); return true; })()`);
        await sleep(500);
        // SUCCESSOR (FIX; Fable, Dec 30, 12:15; Nick, 6:53 am: Nomad draws no word beside a mark until the pointer has rested on it for two seconds (.nomad-word, nomad-one-sign.css: 13, and 14 from 1900 wide)). The old line, verbatim:
        //> const tipFs = await ev("(() => { const t = document.querySelector('.wz-rail-tip'); return t ? parseFloat(getComputedStyle(t).fontSize) : null; })()");
        if (theme.id === 'nomad') await sleep(2000);
        const tipFs = await ev("(() => { const t = document.querySelector('" + (theme.id === 'nomad' ? '.nomad-word[data-nomad-tip]' : '.wz-rail-tip') + "'); return t ? parseFloat(getComputedStyle(t).fontSize) : null; })()");
        await censusOf(`${tag} page`, W);
        // the Notes home with two notes picked
        await ev(`location.hash = '#/page/w-notes'; null`);
        await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home', timeout: 20000 }).catch(() => {});
        await sleep(1500);
        const home0 = await ev(READ(PROBES.filter((p) => p[2] === 'home').map((p) => [p[0], p[1]])));
        await ev(`(() => { [...document.querySelectorAll('[data-note-card]')].slice(0, 2).forEach((e) => e.click()); return true; })()`);
        await sleep(700);
        const bar = await ev(READ(PROBES.filter((p) => p[2] === 'bar').map((p) => [p[0], p[1]])));
        await censusOf(`${tag} notes`, W);
        const got = { ...page, ...home0, ...bar };
        seen[tag] = got;
        if (theme.id === 'nomad') { seen[tag + ' extra'] = { topIcon, tipFs }; continue; }
        // B, F, I: words, height, icon, a field fills its column
        for (const [key, , , wToday, hToday, isField] of PROBES) {
          const g = got[key];
          // [EXPORT, Dec 25] the three themes' Text tab has no style button now: its probe is Nomad's alone, and 'aa-pick' stands for it here
          if (key === 'style-btn') continue;
          ok(`[${theme.name}, ${W}] ${key} is drawn`, !!g);
          if (!g) continue;
          if (wToday !== null) { const want = Math.max(wToday, words(W, arbor)); ok(`[${theme.name}, ${W}] B ${key} words are max(${wToday}, the table's ${words(W, arbor)}) = ${want}`, g.fs === want, g.fs); }
          if (hToday !== null) { const want = Math.max(hToday, height(W)); ok(`[${theme.name}, ${W}] B ${key} is at least max(${hToday}, the table's ${height(W)}) = ${want} high`, g.h >= want - 0.5, g.h); }
          //> (FIX; Fable, Dec 26, 11:20 pm, asked whether 5 px of air or the check's tolerance: neither. At 1366 the Front menu is shut by then (one menu at a time) and the check read a field in the shut
          //> menu, whose box is its margin's 53 px at a middle size, not 160. In the open menu the field fills its column. As it stood:) if (isField) ok(`[${theme.name}, ${W}] F ${key} fills its column (${g.col})`, Math.abs(g.w - g.col) <= 1, [g.w, g.col]);
          if (isField && !g.shut) ok(`[${theme.name}, ${W}] F ${key} fills its column (${g.col})`, Math.abs(g.w - g.col) <= 1, [g.w, g.col]);
        }
        { const f = got['font-box'], n = got['type-size'];   // [EXPORT, Dec 25] her face and its size: together they fill one line, or, in the narrow menu, the face fills its own
          if (f && n) ok(`[${theme.name}, ${W}] F her face and its size fill their line (${f.col})`, f.col === n.col && (Math.abs(f.w + 8 + n.w - f.col) <= 1.5 || Math.abs(f.w - f.col) <= 1), [f.w, n.w, f.col]); }
        if (got['home-view-btn']) { const want = Math.max(16, icon(W)); ok(`[${theme.name}, ${W}] I the icon in the Notes home's view button is max(16, the table's ${icon(W)}) = ${want}`, got['home-view-btn'].svg === want, got['home-view-btn'].svg); }
        // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
        //> { const want = Math.max(14, icon(W)); ok(`[${theme.name}, ${W}] I the top bar's search icon is max(14, the table's ${icon(W)}) = ${want}`, topIcon === want, topIcon); }
        // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
        //> ok(`[${theme.name}, ${W}] I Search's icon in the rail is the size of the rail's other icons`, !!topIcon && topIcon.search > 0 && Math.abs(topIcon.search - topIcon.rail) <= 0.5, topIcon);
        ok(`[${theme.name}, ${W}] I no Search sign stands in the rail`, topIcon === null, topIcon);
        // T: the hover words (a rail name: 13 today; the table 12 -> 13.5; Arbor's wooden ones 11 today)
        ok(`[${theme.name}, ${W}] T a rail name is drawn on hover`, tipFs !== null && tipSeen === true, tipFs);
        if (tipFs !== null) { const today = arbor ? 11 : 13; const want = Math.max(today, tip(W)); ok(`[${theme.name}, ${W}] T the hover words are max(${today}, the table's ${tip(W)}) = ${want}`, tipFs === want, tipFs); }
        // P: the smallest press: every small control drawn takes a press 1 px inside the table's smallest on each side, and is drawn as it was
        const drawn = Object.entries(smalls).filter(([, v]) => v);
        // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): the "?" beside Page Setup went with the old fold (its foot rows carry none), so no small control may be left on this screen). As the lines stood, verbatim:
        //   ok(`[${theme.name}, ${W}] P at least one small control is drawn (${drawn.map(([k]) => k).join(', ')})`, drawn.length >= 1, Object.keys(smalls));
        // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
        //> ok(`[${theme.name}, ${W}] P the Text menu's own glyphs are each at least the table's ${press(W)} square (${glyphs.length})`, glyphs.length >= 14 && glyphs.every(([, w, h]) => w >= press(W) - 0.5 && h >= press(W) - 0.5), glyphs.filter(([, w, h]) => w < press(W) - 0.5 || h < press(W) - 0.5));
        ok(`[${theme.name}, ${W}] P the Text menu's own glyphs are each at least the table's ${press(W)} square (${glyphs.length})`, glyphs.length >= 20 && glyphs.every(([, w, h]) => w >= press(W) - 0.5 && h >= press(W) - 0.5), glyphs.filter(([, w, h]) => w < press(W) - 0.5 || h < press(W) - 0.5));
        for (const [k, v] of drawn) {
          if (v.reachable) ok(`[${theme.name}, ${W}] P ${k}: a press ${press(W) / 2 - 1} px from its middle, on each side, lands on it (the smallest press is ${press(W)})`, v.reach.every(Boolean) || Math.min(v.w, v.h) >= press(W), v);
          ok(`[${theme.name}, ${W}] P ${k}: its ${v.reachable ? '' : '(covered by the page on this screen) '}hit area is at least the table's ${press(W)} square (the control ${v.w} x ${v.h}, its ::before ${v.pre[0]} x ${v.pre[1]})`, Math.max(v.w, v.pre[0]) >= press(W) && Math.max(v.h, v.pre[1]) >= press(W), v);
          const base = (baseSmall[theme.id] = baseSmall[theme.id] || {}); if (base[k] === undefined) base[k] = v.w;
          ok(`[${theme.name}, ${W}] P ${k} is drawn as it was (${v.w0 === null ? 'as at 1366: ' + base[k] : v.w0} wide)`, v.w === (v.w0 === null ? base[k] : v.w0), v);
        }
      }
    }
    // N: NOMAD's column is as NOMAD left it: at 2560 each control Nomad draws is what it is at 1366 (S4 names three themes)
    for (const key of PROBES.map((p) => p[0])) {
      const a = seen['nomad@1366'] && seen['nomad@1366'][key], b = seen['nomad@2560'] && seen['nomad@2560'][key];
      if (!a || !b) { console.log(`ROW  nomad ${key} is not drawn on this screen`); continue; }
      // (the style button's WORDS are S2b's reach into Nomad, reported to Fable on Dec 20 (.wz-page-setup-row, .reorg-v2-style-btn read the menus' tokens in every theme): S4 does not add to it, and its line here is the height)
      // PARKED, NOT DELETED (NOMAD, Dec 22, N3b: Nomad's Notes home is picture 08a's now, four notes across and its own sizes; Fable, Dec 22, 7:19 pm: "right". nomad-notes-home reads it whole). The former, verbatim:
      //>ok(`[nomad] N ${key}: height ${a.h} at 1366 is the same at 2560${key === 'style-btn' ? '' : ' and so are its words'}`, (key === 'style-btn' || a.fs === b.fs) && Math.abs(a.h - b.h) <= 0.5, [a, b]);
      // the Notes home's bar is words in Nomad now, 13 at 1366 and 14.5 at 2560; every other control stands as it did
      const ownWords = key === 'bar-btn' && a.fs === 13 && b.fs === 14.5;
      // SUPERSEDED for setup-text and font-box (Fable, Dec 22: the drawn look wears Nomad's own table in its menus, its words 13 at 1366 and 15.5 at 2560). As it stood: ok(`[nomad] N ${key}: height ${a.h} at 1366 is the same at 2560${key === 'style-btn' ? '' : ' and so are its words'}`, (key === 'style-btn' || a.fs === b.fs) && Math.abs(a.h - b.h) <= 0.5, [a, b]);
      const drawnWords = key === 'setup-text' || key === 'font-box' || key === 'add-input' || key === 'aa-pick';   // the fourth from L120: Nomad has the Text menu every look has, in its own table's sizes
        // the third since L105: "Add a Font"'s box wears that look too (Fable, Dec 23)
      ok(`[nomad] N ${key}: height ${a.h} at 1366 is the same at 2560${key === 'style-btn' ? '' : key === 'bar-btn' ? ', its words 13 and 14.5 [08a successor]' : drawnWords ? ', its words Nomad\'s table (13, 15.5)' : ' and so are its words'}`, (key === 'style-btn' || (key === 'bar-btn' ? ownWords : drawnWords ? a.fs === 13 && b.fs === 15.5 : a.fs === b.fs)) && Math.abs(a.h - b.h) <= 0.5, [a, b]);
    }
    { const a = seen['nomad@1366 extra'], b = seen['nomad@2560 extra']; if (a && b) {
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> ok(`[nomad] N the top bar's search icon is as it was`, a.topIcon === b.topIcon, [a.topIcon, b.topIcon]);
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> ok(`[nomad] N Search's icon is the size of the rail's other icons at 1366 and at 2560`, [a, b].every((x) => !!x.topIcon && x.topIcon.search > 0 && Math.abs(x.topIcon.search - x.topIcon.rail) <= 0.5), [a.topIcon, b.topIcon]);
      ok(`[nomad] N no Search sign stands in the rail at 1366 or at 2560`, [a, b].every((x) => x.topIcon === null), [a.topIcon, b.topIcon]);
      // PARKED (Fable, Dec 21, 9:23 pm; out of date since L99's Nomad expression in nomad-v1.css scales a rail name 13 -> 15.5 by Nomad's own rule):
      // ok(`[nomad] N a rail name's words are as they were`, a.tipFs === b.tipFs, [a.tipFs, b.tipFs]);
      // SUCCESSOR (FIX; Fable, Dec 30, 12:15; Nick, 6:53 am: Nomad draws no word beside a mark until the pointer has rested on it for two seconds (.nomad-word, nomad-one-sign.css: 13, and 14 from 1900 wide)). The old line, verbatim:
      //> ok('[nomad] N a rail name\'s words are Nomad\'s own, 13 at 1366 and 15.5 at 2560 (nomad-v1.css, live since L99; S4 names three themes and does not reach them)', a.tipFs === 13 && b.tipFs === 15.5, [a.tipFs, b.tipFs]);
      ok('[nomad] N a rail name\'s words are Nomad\'s own, after a rest of two seconds, 13 at 1366 and 14 at 2560 (nomad-one-sign.css; S4 names three themes and does not reach them)', a.tipFs === 13 && b.tipFs === 14, [a.tipFs, b.tipFs]);
    } }
    // C: the census
    for (const [k, v] of Object.entries(census).sort()) console.log(`ROW  C  ${k}  x${v}`);
    ok('C the floor census ran', true);
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nSIZE-S4-DEC20: PASS (${count} checks)` : `\nSIZE-S4-DEC20: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
