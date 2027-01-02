// walk-menus-dec23.mjs - THE RAIL'S POP-OUTS AND THEIR ROWS, FROM THE WALK (VISUAL-B; Fable, Dec 23, 1:11 pm: rows 2, 6 and 7). In Machina (night and day, 2560 x 1250 and 1366 x 768), Arbor and Flux (2560):
//   R1  a Page row's menu says the act alone ("Open", "Pin", "Move…", "Copy To…", "Trash"), never the Page's title, and the menu itself is named by the row
//   R2  on the Shelf the title has the whole row (two lines if it needs them) and the date stays on one line
//   R3  the row's boxes take no line at rest, wake under the pointer and on keyboard focus, and can then be pressed
//   R4  every pop-out of the rail: its buttons and fields are fills with no line (the preset tiles, the theme pictures, the switches and the × are not buttons of this kind)
//   R5  the field she is in shows the orange line under it, and a choice in force keeps its mark
//   R6  a Shelf title longer than two lines ends at a whole word with … (it stopped at sixty letters, mid-word) (Fable, 1:39 pm)
//   R7  where a title is one line the boxes stand on the date's line, never on the title's words (Nomad's row was short)
//   R8  "Order" in Boards and the "#" in Search Notes are not outlines, and a field's hint reads on its own fill (Arbor's Search Presets)
// Verdict: `WALK-MENUS-DEC23 VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E - the Shelf and Pages pop-outs are the one list: a row's acts are in its ⋯). Each old line is kept verbatim (//>) with its successor.
import { unfoldTo } from './one-list/doors.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const PARKED = process.env.HARNESS_PARKED === '1';
const TITLE = 'The tide went out farther than anyone in Corrow had seen it go';
const LONG = 'Everything the tide tables in every kitchen in Corrow say about the night the causeway came up out of the sea and nobody would say who had built it';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const LIB = `window.vw = (() => {
  const nums = (c) => { const m = (c.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); return /^color\\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0] || 0, m[1] || 0, m[2] || 0, m[3] ?? 1]; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const contrast = (a, b) => { const p = lum(a), q = lum(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); };
  const ground = (e) => { const layers = []; for (let x = e; x; x = x.parentElement) { const c = nums(getComputedStyle(x).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= .97) break; } let b = layers.length && layers[layers.length - 1][3] >= .97 ? layers.pop() : [0, 0, 0, 1]; for (const c of layers.reverse()) b = over(c, b); return b; };
  const shown = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  // a line drawn all round: four sides with width, a colour that shows against what is behind it
  const line = (e) => { const s = getComputedStyle(e), under = ground(e.parentElement); return ['Top', 'Right', 'Bottom', 'Left'].every((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && nums(s['border' + k + 'Color'])[3] > .08 && contrast(over(nums(s['border' + k + 'Color']), under), under) > 1.15); };
  return { shown, line, all: (sel) => [...document.querySelectorAll(sel)].filter(shown) };
})(); true`;

if (PARKED) {
  console.log('WALK-MENUS-DEC23 PARKED: PASS (0 records)');
} else {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const tap = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getBoundingClientRect().width > 0)[0]; if (!e) return false; e.click(); return true; })()`);
    const run = async (theme, size, tone) => {
      const o = { tag: `${theme} ${size[0]} ${tone === 'dark' ? 'night' : 'day'}` };
      await app.emulateDpr(1, size[0], size[1]); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: tone, fade: 'on' }))}); if (${J(theme)} === 'nomad') { localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); } true`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
      await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'); W.wrizoCreateJournalPage(${J({ id: 'mn-1', text: 'The guild met on Tuesdays.', createdAt: AT, source: 'page', origin: 'project', pageType: 'chapter' }).slice(0, -1)}, projectId: p.id }); W.wrizoCreateJournalPage(${J({ id: 'mn-2', text: TITLE + '.\n\nShe went down to look.', createdAt: AT, source: 'page', origin: 'loose' })}); W.wrizoCreateJournalPage(${J({ id: 'mn-3', text: 'Harbour.', createdAt: AT, source: 'page', origin: 'loose' })}); W.wrizoCreateJournalPage(${J({ id: 'mn-4', text: LONG, createdAt: AT, source: 'page', origin: 'loose' })}); W.wrizoFlushNow(); return true; })()`);
      // SUCCESSOR (TRUST, Dec 26: the Notes pop-out has a field only once she has a note (Fable, Dec 26), and R5 reads that field)
      await ev("window.wrizoNotes.add('Ring the guild on Tuesday.'); null");
      await sleep(400);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/mn-1'); null");
      await app.reload();
      await soft("!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000);
      await soft("!!document.querySelector('.forward-only-editor')");
      await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
      await sleep(1200);
      o.theme = await ev("document.documentElement.getAttribute('data-theme')");
      await ev(LIB);
      const rail = async (id) => { await tap(`[data-reorg-rail] [data-category="${id}"]`); await sleep(900); await ev(LIB); };
      const items = () => ev(`(() => { const m = document.querySelector('.wz-ctx'); return m ? { named: m.getAttribute('aria-label') || '', words: [...m.querySelectorAll('.wz-ctx-item')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()) } : null; })()`);
      const closeMenu = async () => { await ev("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null"); await sleep(250); };

      // the Shelf's row. What a finger sees is read first, on a screen only a finger works (the browser's own touch setting), then the row as every other screen draws it.
      // It was, until Dec 23, 7:20 pm: the rules sat in (hover: hover), false on a runner, and were lifted out of it by hand (Fable, Dec 23, 2:28 pm: "change every one of them at once").
      await rail('reorg-unfiled');
      const finger = async (on) => { await app.cdp('Emulation.setTouchEmulationEnabled', on ? { enabled: true, maxTouchPoints: 5 } : { enabled: false }); await app.cdp('Emulation.setEmulatedMedia', { features: on ? [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] : [] }); };   // the touch switch is what the two questions answer to
      await finger(true); await sleep(300);
      o.finger = await ev(`(() => { const li = document.querySelector('.wz-cascade-panel [data-entry-id="mn-2"]'); if (!li) return null; return { touch: matchMedia('(hover: none) and (pointer: coarse)').matches, seen: [...li.querySelectorAll('[data-row-more], [data-unfiled-file], [data-unfiled-trash]')].filter((b) => +getComputedStyle(b).opacity > .9).length }; })()`);
      await finger(false);
      o.lifted = await ev("(() => { let n = 0; for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; } for (const r of rules) if (r.media && /^not all and \\(hover:\\s*none\\) and \\(pointer:\\s*coarse\\)$/.test(r.media.mediaText) && /wz-reorg-unfiled-row/.test(r.cssText)) n += 1; } return n; })()");
      await sleep(700);   // the boxes fade from what the finger saw: asked once that has ended (Fable, Dec 23)
      o.row = await ev(`(() => { const li = document.querySelector('.wz-cascade-panel [data-entry-id="mn-2"]'); if (!li) return null; const t = li.querySelector('.wz-reorg-list-title'), m = li.querySelector('.wz-reorg-row-meta'), r = li.getBoundingClientRect(), tr = t.getBoundingClientRect(), lh = parseFloat(getComputedStyle(t).lineHeight) || parseFloat(getComputedStyle(t).fontSize) * 1.3, mh = parseFloat(getComputedStyle(m).lineHeight) || parseFloat(getComputedStyle(m).fontSize) * 1.3;
        const boxes = [...li.querySelectorAll('[data-row-more], [data-unfiled-file], [data-unfiled-trash]')];
        return { share: Math.round(100 * tr.width / r.width), titleLines: Math.round(tr.height / lh), dateLines: (() => { const g = document.createRange(); g.selectNodeContents(m); return new Set([...g.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top / 4))).size; })(), boxes: boxes.length, atRest: boxes.filter((b) => +getComputedStyle(b).opacity > .05).length }; })()`);
      o.long = await ev(`(() => { const t = document.querySelector('.wz-cascade-panel [data-entry-id="mn-4"] .wz-reorg-list-title'); if (!t) return null; const shown = (t.textContent || '').trim(), source = ${J(LONG)}, stem = shown.replace(/…$/, ''); const lh = parseFloat(getComputedStyle(t).lineHeight) || parseFloat(getComputedStyle(t).fontSize) * 1.3; return { ends: shown.endsWith('…'), wholeWord: source.startsWith(stem) && source[stem.length] === ' ', letters: stem.length, lines: Math.round(t.getBoundingClientRect().height / lh), spills: t.scrollHeight > t.clientHeight + 1 }; })()`);
      o.short = await ev(`(() => { const li = document.querySelector('.wz-cascade-panel [data-entry-id="mn-3"]'); if (!li) return null; const t = li.querySelector('.wz-reorg-list-title'), g = document.createRange(); g.selectNodeContents(t); const words = [...g.getClientRects()].filter((r) => r.width > 0); const boxes = [...li.querySelectorAll('[data-row-more], [data-unfiled-file], [data-unfiled-trash]')].map((x) => x.getBoundingClientRect()); const hits = boxes.filter((q) => words.some((r) => q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1)).length; const row = li.getBoundingClientRect(); return { boxes: boxes.length, onWords: hits, inside: boxes.every((q) => q.top >= row.top - 1 && q.bottom <= row.bottom + 1) }; })()`);
      const at = await ev(`(() => { const li = document.querySelector('.wz-cascade-panel [data-entry-id="mn-2"]'); if (!li) return null; const r = li.getBoundingClientRect(); return { x: Math.round(r.left + 40), y: Math.round(r.top + r.height / 2) }; })()`);
      if (at) { await app.mouseMove(at.x, at.y); await sleep(350); }
      o.hover = await ev(`(() => { const li = document.querySelector('.wz-cascade-panel [data-entry-id="mn-2"]'); if (!li) return null; const boxes = [...li.querySelectorAll('[data-row-more], [data-unfiled-file], [data-unfiled-trash]')]; return { awake: boxes.filter((b) => +getComputedStyle(b).opacity > .9).length, pressable: boxes.filter((b) => { const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h === b || b.contains(h); }).length }; })()`);
      await app.mouseMove(Math.round(size[0] * 0.7), Math.round(size[1] * 0.6)); await sleep(350);
      //> o.focus = await ev(`(() => { const li = document.querySelector('.wz-cascade-panel [data-entry-id="mn-2"]'); if (!li) return null; const b = li.querySelector('[data-unfiled-trash]'); b.focus({ focusVisible: true }); return +getComputedStyle(b).opacity; })()`);
      o.focus = await ev(`(() => { const li = document.querySelector('.wz-cascade-panel [data-entry-id="mn-2"]'); if (!li) return null; const b = li.querySelector('[data-row-more]'); b.focus({ focusVisible: true }); return +getComputedStyle(b).opacity; })()`);
      await ev('document.activeElement?.blur(); null');
      await tap('.wz-cascade-panel [data-entry-id="mn-2"] [data-row-more]'); await sleep(450);
      o.shelfMenu = await items(); await closeMenu();

      // the Pages pop-out's row menu
      await rail('reorg-docs');
      //> await tap('.wz-cascade-panel [data-reorg-group="recent"] [data-row-more="mn-2"]'); await sleep(450);
      await unfoldTo(app, '[data-row-more="mn-2"]'); await tap('.wz-cascade-panel [data-onelist] [data-row-more="mn-2"], .wz-cascade-panel [data-row-more="mn-2"]'); await sleep(450);
      o.pagesMenu = await items(); await closeMenu();

      // every pop-out: what still wears a line
      o.lined = {}; o.field = null; o.chosen = null;
      for (const id of ['reorg-unfiled', 'reorg-projects', 'reorg-docs', 'plan', 'journal', 'theme', 'settings']) {
        await ev("(() => { const x = document.querySelector('.wz-cascade-dock-btn'); if (x) x.click(); return true; })()"); await sleep(400);
        await rail(id);
        o.lined[id] = await ev(`(() => { const p = vw.all('.wz-cascade-panel')[0]; if (!p) return 'no panel'; return [...p.querySelectorAll('button, a[href], input:not([type="range"]):not([type="checkbox"]):not([type="color"]), select')].filter(vw.shown).filter((e) => !e.matches('.wz-door, .wz-theme-card, [role="switch"], .wz-cascade-dock-btn, .wz-tc-switch, .reorg-part-swatch, [class*="swatch"]') && !e.closest('.wz-door, .wz-theme-card')).filter(vw.line).map((e) => String(e.className).split(' ').slice(0, 2).join('.') || e.tagName).slice(0, 6); })()`);
        if (id === 'plan') o.plan = await ev(`(() => { const s = vw.all('.wz-cascade-panel .wz-sections-sort')[0], i = vw.all('.wz-cascade-panel input')[0]; const n = (c) => { const m = (c.match(/-?[\\d.]+/g) || []).map(Number); return /^color\\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255] : m; }; const L = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }; let hint = null; if (i && i.placeholder) { const a = L(n(getComputedStyle(i, '::placeholder').color)), b = L(n(getComputedStyle(i).backgroundColor)); hint = Math.round(100 * (Math.max(a, b) + .05) / (Math.min(a, b) + .05)) / 100; } return { order: s ? vw.line(s) : null, hint }; })()`);
        if (id === 'journal') o.hash = await ev(`(() => { const h = vw.all('.wz-cascade-panel .wz-notes-search-hint')[0]; return h ? vw.line(h) : null; })()`);
        if (id === 'journal') o.field = await ev(`(() => { const i = vw.all('.wz-cascade-panel input')[0]; if (!i) return null; i.focus(); const s = getComputedStyle(i).boxShadow; i.blur(); return s; })()`);
        // SUPERSEDED (MOBILE-B, Dec 25: piece O: Settings' choices are round switches). The line as it stood, verbatim:
        //> if (id === 'settings') o.chosen = await ev(`(() => { const c = vw.all('.wz-cascade-panel .wz-cascade-action').filter((e) => e.getAttribute('aria-pressed') === 'true')[0]; return c ? getComputedStyle(c).boxShadow : null; })()`);
        if (id === 'settings') o.chosen = await ev(`(() => { const t = vw.all('.wz-cascade-panel .wz-cascade-switch[aria-checked="true"] .wz-cascade-switch-track')[0]; return t ? getComputedStyle(t).borderTopColor : null; })()`);
      }
      return o;
    };

    const S = [];
    for (const [theme, size, tone] of [['machina', [2560, 1250], 'dark'], ['machina', [2560, 1250], 'light'], ['machina', [1366, 768], 'dark'], ['machina', [1366, 768], 'light'], ['plateau', [2560, 1250], 'dark'], ['flux', [2560, 1250], 'dark'], ['nomad', [2560, 1250], 'dark']]) S.push(await run(theme, size, tone));
    const all = (f) => S.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => [s.tag, f(s)]));
    const alone = (m, want) => !!m && m.words.length >= want.length && m.words.every((w) => !w.includes('tide went') && w.length <= 24) && want.every((w) => m.words.includes(w)) && m.named.startsWith('The tide went');
    ok('R0 the screens under test: the theme asked for, in all seven passes', all((s) => s.theme === s.tag.split(' ')[0]), say((s) => s.theme));
    // SUPERSEDED (Fable, Dec 26: a Page in no Project is added to one, and is not also moved; both lists are the one list, reorg/panels/RowMenu.tsx rowLines), verbatim:
    //> ok("R1 a row's menu says the act alone, on the Shelf and among the Pages, and is named by the row", all((s) => alone(s.shelfMenu, ['Open', 'Pin', 'Add to a Project…', 'Trash']) && alone(s.pagesMenu, ['Open', 'Pin', 'Move…', 'Copy To…', 'Trash'])), say((s) => [s.shelfMenu, s.pagesMenu]));
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok("R1 [successor] a row's menu says the act alone, on the Shelf and among the Pages, and is named by the row", all((s) => (s.tag.startsWith('nomad') ? alone(s.shelfMenu, ['Open', 'Pin', 'Add to a Project…', 'Trash']) && alone(s.pagesMenu, ['Open', 'Pin', 'Move…', 'Copy To…', 'Trash'])   // (this file's Nomad stands with the old lists)
    ok("R1 [successor] a row's menu says the act alone, on the Shelf and among the Pages, and is named by the row", all((s) => (s.tag.startsWith('nomad') ? alone(s.shelfMenu, ['Open', 'Pin', 'Add to Project…', 'Trash']) && alone(s.pagesMenu, ['Open', 'Pin', 'Move…', 'Copy To…', 'Trash'])   // (this file's Nomad stands with the old lists)
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> : [s.shelfMenu, s.pagesMenu].every((m) => alone(m, ['Open', 'Pin', 'Add to a Project…', 'Copy To…', 'Trash']) && !m.words.includes('Move…')))), say((s) => [s.shelfMenu, s.pagesMenu]));
      : [s.shelfMenu, s.pagesMenu].every((m) => alone(m, ['Open', 'Pin', 'Add to Project…', 'Copy To…', 'Trash']) && !m.words.includes('Move…')))), say((s) => [s.shelfMenu, s.pagesMenu]));
    //> ok('R2 the Shelf: the title has the row, two lines at most, and the date keeps one', all((s) => s.row.share >= 80 && s.row.titleLines <= 2 && s.row.titleLines >= 1 && s.row.dateLines === 1), say((s) => s.row));
    ok('R2 [successor] the Shelf: the title has the row beside its mark and its ⋯ (7 in 10 and more), two lines at most, and the date keeps one', all((s) => s.row.share >= 70 && s.row.titleLines <= 2 && s.row.titleLines >= 1 && s.row.dateLines === 1), say((s) => s.row));
    // PARKED, NOT DELETED (one rule everywhere, Fable, Dec 23, 2:28 pm). As it stood, verbatim:
    //>ok("R3 with a pointer the row's boxes rest unseen, wake under it and on keyboard focus, and can be pressed; a finger finds all three as before; the rule sits in (hover: hover)", all((s) => s.lifted >= 1 && (s.finger.pointer || s.finger.seen === 3) && s.row.boxes === 3 && s.row.atRest === 0 && s.hover.awake === 3 && s.hover.pressable === 3 && s.focus > .9), say((s) => [s.lifted, s.finger, s.row, s.hover, s.focus]));
    // SUPERSEDED (FIX, Dec 25: the menu review's piece E; the brief: "The ⋯ on every row, always faintly there"): a Shelf row holds one box, its ⋯, faintly there at rest. The line as it stood, verbatim:
    //> ok("R3 the row's boxes rest unseen, wake under a pointer and on keyboard focus, and can be pressed; a screen only a finger works shows all three; the rule is the one rule", all((s) => s.lifted >= 1 && s.finger.touch && s.finger.seen === 3 && s.row.boxes === 3 && s.row.atRest === 0 && s.hover.awake === 3 && s.hover.pressable === 3 && s.focus > .9), say((s) => [s.lifted, s.finger, s.row, s.hover, s.focus]));
    ok("R3 [successor] the row's one box is faintly there at rest, whole under a pointer and on keyboard focus, and can be pressed; a screen only a finger works shows it whole", all((s) => (s.tag.startsWith('nomad') ? s.finger.touch && s.finger.seen === 3 && s.row.boxes === 3 && s.row.atRest === 0 && s.hover.awake === 3 && s.hover.pressable === 3 : s.finger.touch && s.finger.seen === 1 && s.row.boxes === 1 && s.row.atRest === 1 && s.hover.awake === 1 && s.hover.pressable === 1) && (s.tag.startsWith('nomad') || s.focus > .9)), say((s) => [s.finger, s.row, s.hover, s.focus]));
    ok('R4 the seven pop-outs: no button or field with a line round it', all((s) => Object.values(s.lined).length === 7 && Object.values(s.lined).every((v) => Array.isArray(v) && v.length === 0)), say((s) => s.lined));
    // SUPERSEDED (MOBILE-B, Dec 25: piece O). The line as it stood, verbatim:
    //>ok('R5 the field she is in shows its line under it, and the choice in force keeps a mark', all((s) => /inset/.test(s.field || '') && (s.tag.startsWith('machina') ? /inset/.test(s.chosen || '') : true)), say((s) => [s.field, s.chosen]));
    ok('R5 [successor] the field she is in shows its line under it, and in Machina a switch that is on is orange', all((s) => /inset/.test(s.field || '') && (s.tag.startsWith('machina') ? /rgb\((255, 152, 0|201, 111, 0)\)/.test(s.chosen || '') : true)), say((s) => [s.field, s.chosen]));
    ok('R6 a long Shelf title ends at a whole word with …, two lines, more than sixty letters of it', all((s) => s.long.ends && s.long.wholeWord && s.long.letters > 60 && s.long.lines <= 2 && !s.long.spills), say((s) => s.long));
    //> ok("R7 where a title is one line, the boxes stand on the date's line and on none of her words", all((s) => s.short.boxes === 3 && s.short.onWords === 0 && s.short.inside), say((s) => s.short));
    ok("R7 [successor] where a title is one line, the row's one box stands on none of her words", all((s) => s.short.boxes === (s.tag.startsWith('nomad') ? 3 : 1) && s.short.onWords === 0 && s.short.inside), say((s) => s.short));
    ok('R8 "Order" and the "#" are no outlines, and the Boards search hint reads on its fill (3 to 1 or better)', all((s) => s.plan.order !== true && s.hash !== true && s.plan.hint >= 3), say((s) => [s.plan, s.hash]));
  });

  for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
  const failed = checks.filter((c) => !c.pass).length + (checks.length === 9 ? 0 : 1);
  console.log(failed ? `WALK-MENUS-DEC23 VERIFY: FAIL (${failed} of ${checks.length})` : `WALK-MENUS-DEC23 VERIFY: PASS (${checks.length} checks)`);
  process.exitCode = failed ? 1 : 0;
}
